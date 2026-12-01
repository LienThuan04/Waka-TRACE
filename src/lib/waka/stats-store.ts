import type { WakaCardData, WakaSource } from "./types";

const TTL_SECONDS = 604_800; // 7 days

interface StoreConfig {
  url: string;
  token: string;
}

function isAllowedStoreUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:") return true;
    return parsed.protocol === "http:" && (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
  } catch {
    return false;
  }
}

export type EnvMap = Record<string, string | undefined>;

function getStoreConfig(env: EnvMap = process.env): StoreConfig | null {
  if (env.WAKA_STORE === "off") return null;
  const url = (env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
  const token = (env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  if (!url || !token || !isAllowedStoreUrl(url)) return null;
  return { url, token };
}

function buildKey(source: WakaSource, username: string, range: string): string {
  return `waka-trace:v1:${source}:${username.toLowerCase()}:${range.toLowerCase()}`;
}

export async function readStatsSnapshot(
  source: WakaSource,
  username: string,
  range: string,
  fetchImpl: typeof fetch = fetch,
  env: EnvMap = process.env,
): Promise<WakaCardData | null> {
  const cfg = getStoreConfig(env);
  if (!cfg) return null;

  const key = encodeURIComponent(buildKey(source, username, range));
  try {
    const res = await fetchImpl(`${cfg.url}/get/${key}`, {
      headers: { Authorization: `Bearer ${cfg.token}` },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: unknown };
    if (typeof json.result !== "string") return null;
    const parsed = JSON.parse(json.result) as WakaCardData;
    if (!parsed || typeof parsed.totalSeconds !== "number") return null;
    return { ...parsed, fromCache: true };
  } catch {
    return null;
  }
}

export async function writeStatsSnapshot(
  data: WakaCardData,
  requestedRange: string,
  fetchImpl: typeof fetch = fetch,
  env: EnvMap = process.env,
): Promise<void> {
  const cfg = getStoreConfig(env);
  if (!cfg) return;

  const key = encodeURIComponent(buildKey(data.source, data.username, requestedRange));
  const payload = JSON.stringify({ ...data, fromCache: false });
  try {
    await fetchImpl(`${cfg.url}/set/${key}?EX=${TTL_SECONDS}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        "Content-Type": "text/plain; charset=utf-8",
      },
      body: payload,
      signal: AbortSignal.timeout(1500),
    });
  } catch {
    // Fail-open: cache persistence never breaks card rendering.
  }
}
