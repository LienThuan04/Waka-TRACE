import {
  createFallbackCardData,
  formatHandleLabel,
  normalizeStats,
  normalizeTodayStats,
} from "./normalize";
import { wakaStatsEnvelopeSchema, wakaTodayEnvelopeSchema } from "./schema";
import { readStatsSnapshot, writeStatsSnapshot, type EnvMap } from "./stats-store";
import type { WakaCardData, WakaFetchResult, WakaRange, WakaSource } from "./types";

const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{1,64}$/;
const UPSTREAM_TIMEOUT_MS = 4000;

/** Strip optional leading `@` and validate a WakaTime/Wakapi username or UUID. */
export function sanitizeUsername(input: string): string | null {
  const cleaned = input.trim().replace(/^@+/, "");
  if (!cleaned || !USERNAME_PATTERN.test(cleaned)) return null;
  return cleaned;
}

export interface FetchWakaOptions {
  source: WakaSource;
  range: WakaRange;
  displayName?: string;
  maxLangs: number;
  maxProjects: number;
  hideOther: boolean;
  fetchImpl?: typeof fetch;
  env?: EnvMap;
}

function getBaseUrl(source: WakaSource, env: EnvMap): string {
  if (source === "wakapi") {
    return (env.WAKAPI_API_URL || "https://wakapi.dev").trim().replace(/\/+$/, "");
  }
  return (env.WAKATIME_API_URL || "https://wakatime.com/api/v1").trim().replace(/\/+$/, "");
}

function buildPublicStatsUrl(base: string, source: WakaSource, username: string, range: WakaRange): string {
  const safeUser = encodeURIComponent(username);
  if (source === "wakapi") {
    const wakapiRange = range === "auto" || range === "today" ? "last_7_days" : range;
    return `${base}/api/compat/wakatime/v1/users/${safeUser}/stats/${wakapiRange}`;
  }
  if (range === "auto" || range === "today") {
    return `${base}/users/${safeUser}/stats`;
  }
  return `${base}/users/${safeUser}/stats/${range}`;
}

function buildOwnerStatsUrl(base: string, range: WakaRange): string {
  if (range === "auto") {
    return `${base}/users/current/stats`;
  }
  return `${base}/users/current/stats/${range}`;
}

async function fetchJsonWithTimeout(
  url: string,
  fetchImpl: typeof fetch,
  headers?: Record<string, string>,
): Promise<{ status: number; body: unknown }> {
  const response = await fetchImpl(url, {
    headers: {
      Accept: "application/json",
      ...headers,
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

function isRangeMismatchError(status: number, body: unknown): boolean {
  if (status !== 400 || !body || typeof body !== "object") return false;
  const err = (body as { error?: unknown }).error;
  return typeof err === "string" && err.toLowerCase().includes("time range");
}

function canUseOwnerKey(username: string, env: EnvMap): string | null {
  const key = env.WAKATIME_API_KEY?.trim();
  const owner = env.WAKATIME_OWNER_USERNAME ? sanitizeUsername(env.WAKATIME_OWNER_USERNAME) : null;
  if (!key || !owner) return null;
  if (username.toLowerCase() !== owner.toLowerCase()) return null;
  return key;
}

async function tryStoreFallback(
  options: FetchWakaOptions,
  cleanUser: string,
  fallbackStatus: "compiling" | "upstream_error",
  title: string,
  message: string,
  fetchImpl: typeof fetch,
  env: EnvMap,
): Promise<WakaFetchResult> {
  const cached = await readStatsSnapshot(options.source, cleanUser, options.range, fetchImpl, env);
  if (cached) {
    return {
      status: "ok",
      data: {
        ...cached,
        displayName: formatHandleLabel(cleanUser, null, options.displayName) || cached.displayName,
        fromCache: true,
      },
      complete: false,
      fromStore: true,
    };
  }
  return {
    status: fallbackStatus,
    data: createFallbackCardData(cleanUser, options.displayName, options.source, options.range),
    error: { status: fallbackStatus, title, message },
    complete: false,
  };
}

export async function fetchWakaStats(
  rawUsername: string,
  options: FetchWakaOptions,
): Promise<WakaFetchResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const env = options.env ?? process.env;
  const cleanUser = sanitizeUsername(rawUsername);

  if (!cleanUser) {
    return {
      status: "invalid_username",
      data: createFallbackCardData("invalid", options.displayName, options.source, options.range),
      error: {
        status: "invalid_username",
        title: "Invalid username",
        message: "Use letters, numbers, dots, underscores, or hyphens (1–64 chars).",
      },
      complete: false,
    };
  }

  const base = getBaseUrl(options.source, env);
  const ownerApiKey = options.source === "wakatime" ? canUseOwnerKey(cleanUser, env) : null;

  // Optional server-only owner paths (never exposed to browser or accepted via query params).
  if (options.source === "wakatime" && ownerApiKey) {
    const authHeader = `Basic ${Buffer.from(ownerApiKey).toString("base64")}`;
    if (options.range === "today") {
      const todayUrl = `${base}/users/current/status_bar/today`;
      try {
        const { status, body } = await fetchJsonWithTimeout(todayUrl, fetchImpl, {
          Authorization: authHeader,
        });
        const parsed = wakaTodayEnvelopeSchema.safeParse(body);
        if (status === 200 && parsed.success && parsed.data.data) {
          const cardData = normalizeTodayStats(parsed.data.data, {
            username: cleanUser,
            displayName: options.displayName,
            source: options.source,
            requestedRange: "today",
            maxLangs: options.maxLangs,
            maxProjects: options.maxProjects,
            hideOther: options.hideOther,
          });
          if (cardData.totalSeconds <= 0) {
            return {
              status: "empty",
              data: cardData,
              error: {
                status: "empty",
                title: "No coding activity today yet",
                message: "Start editing in your IDE with WakaTime enabled to log today's pulse.",
              },
              complete: false,
            };
          }
          await writeStatsSnapshot(cardData, "today", fetchImpl, env);
          return { status: "ok", data: cardData, complete: true };
        }
        // Never fall through to public /stats for range=today; that returns historical
        // all-time metrics and would pollute the "today" Redis snapshot.
        return tryStoreFallback(
          options,
          cleanUser,
          "upstream_error",
          "Today's stats unavailable",
          "Could not reach WakaTime today's status bar endpoint. Please try again shortly.",
          fetchImpl,
          env,
        );
      } catch {
        return tryStoreFallback(
          options,
          cleanUser,
          "upstream_error",
          "Today's stats unavailable",
          "Could not reach WakaTime today's status bar endpoint. Please try again shortly.",
          fetchImpl,
          env,
        );
      }
    } else {
      const ownerStatsUrl = buildOwnerStatsUrl(base, options.range);
      try {
        const { status, body } = await fetchJsonWithTimeout(ownerStatsUrl, fetchImpl, {
          Authorization: authHeader,
        });
        if (status === 202) {
          return tryStoreFallback(
            options,
            cleanUser,
            "compiling",
            "Compiling coding stats",
            "WakaTime is calculating statistics for this profile. Refresh shortly.",
            fetchImpl,
            env,
          );
        }
        const parsed = wakaStatsEnvelopeSchema.safeParse(body);
        if (status === 200 && parsed.success && parsed.data.data) {
          const raw = parsed.data.data;
          if (raw.is_up_to_date === false && (raw.total_seconds ?? 0) === 0 && raw.languages.length === 0) {
            return tryStoreFallback(
              options,
              cleanUser,
              "compiling",
              "Compiling coding stats",
              "WakaTime is preparing public statistics for this account.",
              fetchImpl,
              env,
            );
          }
          const cardData: WakaCardData = normalizeStats(raw, {
            username: cleanUser,
            displayName: options.displayName,
            source: options.source,
            requestedRange: options.range,
            maxLangs: options.maxLangs,
            maxProjects: options.maxProjects,
            hideOther: options.hideOther,
          });
          if (cardData.totalSeconds <= 0 && cardData.languages.length === 0) {
            return {
              status: "empty",
              data: cardData,
              error: {
                status: "empty",
                title: "No coding activity in this range yet",
                message:
                  "Keep coding in your IDE with WakaTime enabled — stats update once WakaTime aggregates the window.",
              },
              complete: false,
            };
          }
          await writeStatsSnapshot(cardData, options.range, fetchImpl, env);
          return { status: "ok", data: cardData, complete: true };
        }
      } catch {
        // Fall through to standard public endpoint / store fallback.
      }
    }
  }

  const primaryUrl = buildPublicStatsUrl(base, options.source, cleanUser, options.range);

  try {
    let response = await fetchJsonWithTimeout(primaryUrl, fetchImpl);

    // WakaTime returns HTTP 400 if the user's public stats range differs from the requested range.
    if (
      options.source === "wakatime" &&
      options.range !== "auto" &&
      isRangeMismatchError(response.status, response.body)
    ) {
      response = await fetchJsonWithTimeout(`${base}/users/${encodeURIComponent(cleanUser)}/stats`, fetchImpl);
    }

    if (response.status === 202) {
      return tryStoreFallback(
        options,
        cleanUser,
        "compiling",
        "Compiling coding stats",
        "WakaTime is calculating statistics for this profile. Refresh shortly.",
        fetchImpl,
        env,
      );
    }

    if (response.status === 401 || response.status === 403) {
      return {
        status: "private",
        data: createFallbackCardData(cleanUser, options.displayName, options.source, options.range),
        error: {
          status: "private",
          title: "Profile stats are private",
          message:
            'Enable "Display code time publicly" and "Display languages, editors, os, categories publicly" in WakaTime Profile Settings.',
        },
        complete: false,
      };
    }

    if (response.status === 404) {
      return {
        status: "not_found",
        data: createFallbackCardData(cleanUser, options.displayName, options.source, options.range),
        error: {
          status: "not_found",
          title: "WakaTime user not found",
          message: `No public profile matched "${cleanUser}" on ${options.source === "wakapi" ? "Wakapi" : "WakaTime"}.`,
        },
        complete: false,
      };
    }

    if (response.status < 200 || response.status >= 300) {
      return tryStoreFallback(
        options,
        cleanUser,
        "upstream_error",
        "Stats service unavailable",
        `Upstream returned HTTP ${response.status}. Please try again shortly.`,
        fetchImpl,
        env,
      );
    }

    const parsed = wakaStatsEnvelopeSchema.safeParse(response.body);
    if (!parsed.success || !parsed.data.data) {
      return tryStoreFallback(
        options,
        cleanUser,
        "upstream_error",
        "Unexpected stats payload",
        "Received an unreadable payload from the stats provider.",
        fetchImpl,
        env,
      );
    }

    const raw = parsed.data.data;

    if (raw.is_coding_activity_visible === false) {
      return {
        status: "private",
        data: createFallbackCardData(cleanUser, options.displayName, options.source, options.range),
        error: {
          status: "private",
          title: "Profile stats are private",
          message:
            'Enable "Display code time publicly" and "Display languages, editors, os, categories publicly" in WakaTime Profile Settings.',
        },
        complete: false,
      };
    }

    if (raw.is_up_to_date === false && (raw.total_seconds ?? 0) === 0 && raw.languages.length === 0) {
      return tryStoreFallback(
        options,
        cleanUser,
        "compiling",
        "Compiling coding stats",
        "WakaTime is preparing public statistics for this account.",
        fetchImpl,
        env,
      );
    }

    const cardData: WakaCardData = normalizeStats(raw, {
      username: cleanUser,
      displayName: options.displayName,
      source: options.source,
      requestedRange: options.range,
      maxLangs: options.maxLangs,
      maxProjects: options.maxProjects,
      hideOther: options.hideOther,
    });

    if (cardData.totalSeconds <= 0 && cardData.languages.length === 0) {
      return {
        status: "empty",
        data: cardData,
        error: {
          status: "empty",
          title: "No public coding activity yet",
          message:
            "Public stats aggregate completed days in your configured range. Keep coding in your IDE — cards update once WakaTime publishes the window.",
        },
        complete: false,
      };
    }

    // Do not overwrite an explicit requested range's Redis key if a 400 mismatch fell back to another window.
    if (options.range === "auto" || cardData.range === options.range) {
      await writeStatsSnapshot(cardData, options.range, fetchImpl, env);
    }
    return { status: "ok", data: cardData, complete: true };
  } catch {
    return tryStoreFallback(
      options,
      cleanUser,
      "upstream_error",
      "Stats service timed out",
      "Could not reach the stats provider within the timeout budget.",
      fetchImpl,
      env,
    );
  }
}
