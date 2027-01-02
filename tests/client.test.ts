import { describe, expect, it } from "vitest";
import activeFixture from "./fixtures/wakatime-active.json";
import emptyFixture from "./fixtures/wakatime-empty.json";
import wakapiFixture from "./fixtures/wakapi-active.json";
import { fetchWakaStats, sanitizeUsername } from "@/lib/waka/client";

function mockJsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("sanitizeUsername", () => {
  it("strips leading @ and rejects invalid handles", () => {
    expect(sanitizeUsername("@66e506fe-4593-425e-9957-fefffdd20a83")).toBe(
      "66e506fe-4593-425e-9957-fefffdd20a83",
    );
    expect(sanitizeUsername("  LianHarman  ")).toBe("LianHarman");
    expect(sanitizeUsername("../etc/passwd")).toBeNull();
    expect(sanitizeUsername("")).toBeNull();
  });
});

describe("fetchWakaStats", () => {
  it("uses /users/{username}/stats when range=auto", async () => {
    const requestedUrls: string[] = [];
    const fetchMock: typeof fetch = async (input) => {
      requestedUrls.push(String(input));
      return mockJsonResponse(200, activeFixture);
    };

    const result = await fetchWakaStats("@66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "auto",
      displayName: "LianHarman",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: fetchMock,
      env: {},
    });

    expect(requestedUrls[0]).toBe(
      "https://wakatime.com/api/v1/users/66e506fe-4593-425e-9957-fefffdd20a83/stats",
    );
    expect(result.status).toBe("ok");
    expect(result.complete).toBe(true);
    expect(result.data.displayName).toBe("LianHarman");
  });

  it("falls back to /stats when explicit range returns HTTP 400 range mismatch", async () => {
    const requestedUrls: string[] = [];
    const fetchMock: typeof fetch = async (input) => {
      const url = String(input);
      requestedUrls.push(url);
      if (url.endsWith("/stats/last_7_days")) {
        return mockJsonResponse(400, {
          error: "Time range not matching user's public stats range.",
        });
      }
      return mockJsonResponse(200, activeFixture);
    };

    const result = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "last_7_days",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: fetchMock,
      env: {},
    });

    expect(requestedUrls).toEqual([
      "https://wakatime.com/api/v1/users/66e506fe-4593-425e-9957-fefffdd20a83/stats/last_7_days",
      "https://wakatime.com/api/v1/users/66e506fe-4593-425e-9957-fefffdd20a83/stats",
    ]);
    expect(result.status).toBe("ok");
  });

  it("maps empty, private, compiling, not_found, and invalid usernames cleanly", async () => {
    const emptyRes = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async () => mockJsonResponse(200, emptyFixture),
      env: {},
    });
    expect(emptyRes.status).toBe("empty");
    expect(emptyRes.complete).toBe(false);

    const privateRes = await fetchWakaStats("user1", {
      source: "wakatime",
      range: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async () => mockJsonResponse(403, { error: "Forbidden" }),
      env: {},
    });
    expect(privateRes.status).toBe("private");

    const compilingRes = await fetchWakaStats("user1", {
      source: "wakatime",
      range: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async () => mockJsonResponse(202, { message: "Compiling" }),
      env: {},
    });
    expect(compilingRes.status).toBe("compiling");

    const notFoundRes = await fetchWakaStats("missing", {
      source: "wakatime",
      range: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async () => mockJsonResponse(404, { error: "Not found." }),
      env: {},
    });
    expect(notFoundRes.status).toBe("not_found");

    const badUserRes = await fetchWakaStats("../bad", {
      source: "wakatime",
      range: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async () => mockJsonResponse(200, activeFixture),
      env: {},
    });
    expect(badUserRes.status).toBe("invalid_username");
  });

  it("supports Wakapi compatibility endpoint", async () => {
    const requestedUrls: string[] = [];
    const result = await fetchWakaStats("wakapi-dev", {
      source: "wakapi",
      range: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async (input) => {
        requestedUrls.push(String(input));
        return mockJsonResponse(200, wakapiFixture);
      },
      env: { WAKAPI_API_URL: "https://wakapi.example.org" },
    });

    expect(requestedUrls[0]).toBe(
      "https://wakapi.example.org/api/compat/wakatime/v1/users/wakapi-dev/stats/last_7_days",
    );
    expect(result.status).toBe("ok");
    expect(result.data.languages[0]?.name).toBe("Go");
  });

  it("uses server-only WAKATIME_API_KEY for owner today stats and falls back to Upstash snapshot on 202", async () => {
    const calls: Array<{ url: string; auth?: string }> = [];
    const fetchOwner: typeof fetch = async (input, init) => {
      const headers = init?.headers as Record<string, string> | undefined;
      calls.push({ url: String(input), auth: headers?.Authorization });
      return mockJsonResponse(200, {
        data: {
          grand_total: { total_seconds: 5400, text: "1 hr 30 mins" },
          range: { text: "Today" },
          languages: [{ name: "TypeScript", total_seconds: 5400, percent: 100 }],
        },
      });
    };

    const todayRes = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "today",
      displayName: "LianHarman",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: fetchOwner,
      env: {
        WAKATIME_API_KEY: "waka_secret_test",
        WAKATIME_OWNER_USERNAME: "66e506fe-4593-425e-9957-fefffdd20a83",
      },
    });

    expect(calls[0]?.url).toBe("https://wakatime.com/api/v1/users/current/status_bar/today");
    expect(calls[0]?.auth).toMatch(/^Basic /);
    expect(todayRes.status).toBe("ok");
    expect(todayRes.data.totalText).toBe("1 hr 30 mins");

    const cachedPayload = JSON.stringify(todayRes.data);
    const storeFallback = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "auto",
      displayName: "LianHarman",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async (input) => {
        const url = String(input);
        if (url.startsWith("https://upstash.example.com/get/")) {
          return mockJsonResponse(200, { result: cachedPayload });
        }
        return mockJsonResponse(202, { message: "Compiling" });
      },
      env: {
        KV_REST_API_URL: "https://upstash.example.com",
        KV_REST_API_TOKEN: "token123",
      },
    });

    expect(storeFallback.status).toBe("ok");
    expect(storeFallback.fromStore).toBe(true);
    expect(storeFallback.complete).toBe(false);
    expect(storeFallback.data.fromCache).toBe(true);
  });

  it("uses authenticated /users/current/stats/{range} for owner non-today ranges and keeps projects strictly scoped to the requested range", async () => {
    const calls: Array<{ url: string; auth?: string }> = [];
    const fetchStrictRange: typeof fetch = async (input, init) => {
      const url = String(input);
      const headers = init?.headers as Record<string, string> | undefined;
      calls.push({ url, auth: headers?.Authorization });
      return mockJsonResponse(200, activeFixture);
    };

    const res = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "last_7_days",
      displayName: "LianHarman",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: fetchStrictRange,
      env: {
        WAKATIME_API_KEY: "waka_secret_test",
        WAKATIME_OWNER_USERNAME: "66e506fe-4593-425e-9957-fefffdd20a83",
      },
    });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://wakatime.com/api/v1/users/current/stats/last_7_days");
    expect(calls[0]?.auth).toMatch(/^Basic /);
    expect(res.status).toBe("ok");
    expect(res.data.projects.map((p) => p.name)).toEqual([
      "Waka-TRACE",
      "Discord-PULSE",
      "Spotify-SPARK",
    ]);
  });

  it("authenticates owner auto, last_30_days, and all_time via /users/current/stats, falls back cleanly on auth failure, and never leaks auth for non-owners", async () => {
    const ownerCalls: Array<{ url: string; auth?: string }> = [];
    for (const [range, expectedUrl, rawRange] of [
      ["auto", "https://wakatime.com/api/v1/users/current/stats", "last_7_days"],
      ["last_30_days", "https://wakatime.com/api/v1/users/current/stats/last_30_days", "last_30_days"],
      ["all_time", "https://wakatime.com/api/v1/users/current/stats/all_time", "all_time"],
    ] as const) {
      const res = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
        source: "wakatime",
        range,
        displayName: "LianHarman",
        maxLangs: 5,
        maxProjects: 3,
        hideOther: false,
        fetchImpl: async (input, init) => {
          const headers = init?.headers as Record<string, string> | undefined;
          ownerCalls.push({ url: String(input), auth: headers?.Authorization });
          return mockJsonResponse(200, {
            data: { ...activeFixture.data, range: rawRange },
          });
        },
        env: {
          WAKATIME_API_KEY: "waka_secret_test",
          WAKATIME_OWNER_USERNAME: "66e506fe-4593-425e-9957-fefffdd20a83",
        },
      });
      expect(res.status).toBe("ok");
      expect(res.data.range).toBe(rawRange);
      expect(ownerCalls.at(-1)?.url).toBe(expectedUrl);
      expect(ownerCalls.at(-1)?.auth).toMatch(/^Basic /);
    }

    const fallbackCalls: Array<{ url: string; auth?: string }> = [];
    const fallbackRes = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "last_30_days",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async (input, init) => {
        const url = String(input);
        const headers = init?.headers as Record<string, string> | undefined;
        fallbackCalls.push({ url, auth: headers?.Authorization });
        if (url.includes("/users/current/")) {
          return mockJsonResponse(401, { error: "Unauthorized" });
        }
        return mockJsonResponse(200, {
          data: { ...activeFixture.data, range: "last_30_days" },
        });
      },
      env: {
        WAKATIME_API_KEY: "waka_secret_test",
        WAKATIME_OWNER_USERNAME: "66e506fe-4593-425e-9957-fefffdd20a83",
      },
    });
    expect(fallbackRes.status).toBe("ok");
    expect(fallbackCalls).toEqual([
      { url: "https://wakatime.com/api/v1/users/current/stats/last_30_days", auth: expect.stringMatching(/^Basic /) },
      { url: "https://wakatime.com/api/v1/users/66e506fe-4593-425e-9957-fefffdd20a83/stats/last_30_days", auth: undefined },
    ]);

    const nonOwnerCalls: Array<{ url: string; auth?: string }> = [];
    const nonOwnerRes = await fetchWakaStats("torvalds", {
      source: "wakatime",
      range: "last_7_days",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async (input, init) => {
        const headers = init?.headers as Record<string, string> | undefined;
        nonOwnerCalls.push({ url: String(input), auth: headers?.Authorization });
        return mockJsonResponse(200, activeFixture);
      },
      env: {
        WAKATIME_API_KEY: "waka_secret_test",
        WAKATIME_OWNER_USERNAME: "66e506fe-4593-425e-9957-fefffdd20a83",
      },
    });
    expect(nonOwnerRes.status).toBe("ok");
    expect(nonOwnerCalls).toEqual([
      { url: "https://wakatime.com/api/v1/users/torvalds/stats/last_7_days", auth: undefined },
    ]);
  });

  it("uses Redis today fallback without falling back to historical public /stats when owner today fails", async () => {
    const requestedUrls: string[] = [];
    const writes: string[] = [];
    const cachedToday = JSON.stringify({
      username: "66e506fe-4593-425e-9957-fefffdd20a83",
      displayName: "LianHarman",
      source: "wakatime",
      range: "today",
      rangeLabel: "Today",
      totalSeconds: 3600,
      totalText: "1 hr",
      dailyAvgSeconds: 3600,
      dailyAvgText: "1 hr",
      bestDay: null,
      languages: [{ name: "TypeScript", totalSeconds: 3600, percent: 100, text: "1 hr", digital: "1:00:00", color: "#3178c6" }],
      editors: [],
      operatingSystems: [],
      projects: [],
      categories: [],
      aiModels: [],
      days: [],
      isUpToDate: true,
      isIncludingToday: true,
      fromCache: false,
    });

    const res = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "today",
      displayName: "LianHarman",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async (input) => {
        const url = String(input);
        requestedUrls.push(url);
        if (url.includes("/status_bar/today")) {
          return mockJsonResponse(500, { error: "Upstream down" });
        }
        if (url.startsWith("https://upstash.example.com/get/")) {
          return mockJsonResponse(200, { result: cachedToday });
        }
        if (url.startsWith("https://upstash.example.com")) {
          writes.push(url);
          return mockJsonResponse(200, { result: "OK" });
        }
        throw new Error(`Unexpected public stats call: ${url}`);
      },
      env: {
        WAKATIME_API_KEY: "waka_secret_test",
        WAKATIME_OWNER_USERNAME: "66e506fe-4593-425e-9957-fefffdd20a83",
        KV_REST_API_URL: "https://upstash.example.com",
        KV_REST_API_TOKEN: "token123",
      },
    });

    expect(requestedUrls.some((url) => url.includes("/users/66e506fe-4593-425e-9957-fefffdd20a83/stats"))).toBe(false);
    expect(writes).toEqual([]);
    expect(res.status).toBe("ok");
    expect(res.fromStore).toBe(true);
    expect(res.data.range).toBe("today");

    const errRes = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "today",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async () => {
        throw new Error("Network error");
      },
      env: {
        WAKATIME_API_KEY: "waka_secret_test",
        WAKATIME_OWNER_USERNAME: "66e506fe-4593-425e-9957-fefffdd20a83",
      },
    });
    expect(errRes.status).toBe("upstream_error");
  });

  it("does not overwrite a requested range snapshot in Redis after a 400 range-mismatch fallback", async () => {
    const upstashPosts: unknown[] = [];
    const res = await fetchWakaStats("66e506fe-4593-425e-9957-fefffdd20a83", {
      source: "wakatime",
      range: "last_7_days",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
      fetchImpl: async (input, init) => {
        const url = String(input);
        if (url.endsWith("/stats/last_7_days")) {
          return mockJsonResponse(400, {
            error: "Time range not matching user's public stats range.",
          });
        }
        if (url.startsWith("https://upstash.example.com")) {
          upstashPosts.push(init?.body ? JSON.parse(String(init.body)) : url);
          return mockJsonResponse(200, { result: "OK" });
        }
        return mockJsonResponse(200, {
          data: { ...activeFixture.data, range: "all_time" },
        });
      },
      env: {
        KV_REST_API_URL: "https://upstash.example.com",
        KV_REST_API_TOKEN: "token123",
      },
    });

    expect(res.status).toBe("ok");
    expect(res.data.range).toBe("all_time");
    expect(upstashPosts).toEqual([]);
  });
});

