import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import activeFixture from "./fixtures/wakatime-active.json";
import emptyFixture from "./fixtures/wakatime-empty.json";
import { GET } from "@/app/api/[username]/stats/route";
import { PARTIAL_CACHE, SNAPSHOT_CACHE } from "@/lib/cache-policy";

describe("GET /api/[username]/stats", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("returns HTTP 200 JSON with SNAPSHOT_CACHE and CORS header for active profile", async () => {
    globalThis.fetch = vi.fn(async () => {
      return new Response(JSON.stringify(activeFixture), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const req = new NextRequest(
      "https://waka-trace.example.com/api/@66e506fe-4593-425e-9957-fefffdd20a83/stats?display_name=LianHarman",
    );
    const res = await GET(req, {
      params: Promise.resolve({ username: "@66e506fe-4593-425e-9957-fefffdd20a83" }),
    });

    const json = (await res.json()) as {
      status: string;
      complete: boolean;
      data: { displayName: string; totalText: string };
      error: unknown;
    };

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/json; charset=utf-8");
    expect(res.headers.get("cache-control")).toBe(SNAPSHOT_CACHE);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(json.status).toBe("ok");
    expect(json.complete).toBe(true);
    expect(json.error).toBeNull();
    expect(json.data.displayName).toBe("LianHarman");
    expect(json.data.totalText).toBe("29 hrs 27 mins");
  });

  it("returns PARTIAL_CACHE when profile has empty stats", async () => {
    globalThis.fetch = vi.fn(async () => {
      return new Response(JSON.stringify(emptyFixture), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const req = new NextRequest(
      "https://waka-trace.example.com/api/66e506fe-4593-425e-9957-fefffdd20a83/stats",
    );
    const res = await GET(req, {
      params: Promise.resolve({ username: "66e506fe-4593-425e-9957-fefffdd20a83" }),
    });

    const json = (await res.json()) as { status: string; complete: boolean };
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(PARTIAL_CACHE);
    expect(json.status).toBe("empty");
    expect(json.complete).toBe(false);
  });
});
