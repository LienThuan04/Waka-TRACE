import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import activeFixture from "./fixtures/wakatime-active.json";
import emptyFixture from "./fixtures/wakatime-empty.json";
import { GET } from "@/app/api/[username]/route";
import { PARTIAL_CACHE, SNAPSHOT_CACHE } from "@/lib/cache-policy";

describe("GET /api/[username]", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("returns HTTP 200 SVG with SNAPSHOT_CACHE for active profile and display_name", async () => {
    globalThis.fetch = vi.fn(async () => {
      return new Response(JSON.stringify(activeFixture), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const req = new NextRequest(
      "https://waka-trace.example.com/api/@66e506fe-4593-425e-9957-fefffdd20a83?display_name=LianHarman&mode=dark",
    );
    const res = await GET(req, {
      params: Promise.resolve({ username: "@66e506fe-4593-425e-9957-fefffdd20a83" }),
    });

    const body = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/svg+xml; charset=utf-8");
    expect(res.headers.get("cache-control")).toBe(SNAPSHOT_CACHE);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(body).toContain("LianHarman");
    expect(body).toContain("TypeScript");
  });

  it("returns HTTP 200 SVG with PARTIAL_CACHE when profile has no public stats yet", async () => {
    globalThis.fetch = vi.fn(async () => {
      return new Response(JSON.stringify(emptyFixture), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    const req = new NextRequest(
      "https://waka-trace.example.com/api/66e506fe-4593-425e-9957-fefffdd20a83?display_name=LianHarman",
    );
    const res = await GET(req, {
      params: Promise.resolve({ username: "66e506fe-4593-425e-9957-fefffdd20a83" }),
    });

    const body = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(PARTIAL_CACHE);
    expect(body).toContain("No public coding activity yet");
  });
});
