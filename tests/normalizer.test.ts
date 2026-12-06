import { describe, expect, it } from "vitest";
import activeFixture from "./fixtures/wakatime-active.json";
import emptyFixture from "./fixtures/wakatime-empty.json";
import { ensureColorContrast, resolveLanguageColor } from "@/lib/waka/colors";
import {
  formatDuration,
  formatHandleLabel,
  normalizeStats,
} from "@/lib/waka/normalize";

describe("normalizeStats & helpers", () => {
  it("resolves curated Linguist colors and deterministic fallbacks", () => {
    expect(resolveLanguageColor("TypeScript")).toBe("#3178c6");
    expect(resolveLanguageColor("Python")).toBe("#3572a5");
    const customA = resolveLanguageColor("CustomLangXYZ");
    const customB = resolveLanguageColor("CustomLangXYZ");
    expect(customA).toBe(customB);
    expect(customA).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("formats handle labels preferring explicit displayName, then non-UUID username, then shortened UUID", () => {
    const uuid = "66e506fe-4593-425e-9957-fefffdd20a83";
    expect(formatHandleLabel(uuid, null, "LianHarman")).toBe("LianHarman");
    expect(formatHandleLabel(uuid, "LianHarman", undefined)).toBe("LianHarman");
    expect(formatHandleLabel(uuid, null, undefined)).toBe("66e506fe…");
    expect(formatHandleLabel("wakapi-dev", null, undefined)).toBe("wakapi-dev");
  });

  it("normalizes active stats, filters Other when hideOther=true, and caps languages", () => {
    const data = normalizeStats(activeFixture.data, {
      username: "66e506fe-4593-425e-9957-fefffdd20a83",
      displayName: "LianHarman",
      source: "wakatime",
      requestedRange: "auto",
      maxLangs: 5,
      maxProjects: 2,
      hideOther: true,
    });

    expect(data.displayName).toBe("LianHarman");
    expect(data.totalText).toBe("28 hrs 27 mins");
    expect(data.languages.length).toBe(5);
    expect(data.languages.some((l) => l.name === "Other")).toBe(false);
    expect(data.languages[0]?.color).toBe("#3178c6");
    expect(data.projects.length).toBe(2);
    expect(data.bestDay?.text).toBe("6 hrs 42 mins");
  });

  it("handles real empty WakaTime all_time response with null username", () => {
    const data = normalizeStats(emptyFixture.data, {
      username: "66e506fe-4593-425e-9957-fefffdd20a83",
      source: "wakatime",
      requestedRange: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
    });

    expect(data.totalSeconds).toBe(0);
    expect(data.range).toBe("all_time");
    expect(data.rangeLabel).toBe("All Time (since Dec 1 2026)");
    expect(data.displayName).toBe("66e506fe…");
    expect(data.languages).toEqual([]);
  });

  it("formats durations cleanly", () => {
    expect(formatDuration(0)).toBe("0 mins");
    expect(formatDuration(45)).toBe("45 secs");
    expect(formatDuration(3660)).toBe("1 hr 1 min");
    expect(formatDuration(7320)).toBe("2 hrs 2 mins");
  });

  it("derives bestDay from raw.days when raw.best_day is omitted and keeps bestDay null when neither exists", () => {
    const rawWithDays = {
      ...activeFixture.data,
      best_day: null,
      days: [
        { date: "2026-11-27", grand_total: { total_seconds: 7200, text: "2 hrs" } },
        { date: "2026-11-28", grand_total: { total_seconds: 18000, text: "5 hrs" } },
      ],
    };

    const data = normalizeStats(rawWithDays, {
      username: "66e506fe-4593-425e-9957-fefffdd20a83",
      displayName: "LianHarman",
      source: "wakatime",
      requestedRange: "last_7_days",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
    });

    expect(data.bestDay).toEqual({
      date: "2026-11-28",
      totalSeconds: 18000,
      text: "5 hrs",
    });

    const rawWithoutDays = {
      ...activeFixture.data,
      best_day: null,
      days: [],
    };
    const dataNoBest = normalizeStats(rawWithoutDays, {
      username: "66e506fe-4593-425e-9957-fefffdd20a83",
      displayName: "LianHarman",
      source: "wakatime",
      requestedRange: "last_7_days",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
    });
    expect(dataNoBest.bestDay).toBeNull();
  });

  it("lifts dark language swatches like JSON and Markdown on dark surfaces while darkening pale swatches on light and wave surfaces", () => {
    for (const lang of ["JSON", "Markdown", "Lua", "PowerShell", "Ruby", "Prisma", "Dockerfile"]) {
      const lifted = ensureColorContrast(resolveLanguageColor(lang), "#0d1117", "dark");
      expect(lifted).not.toBe(resolveLanguageColor(lang));
      expect(lifted).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(ensureColorContrast("#292929", "#0d1117", "dark")).toBe("#b8b8b8");
    expect(ensureColorContrast("#3178c6", "#0d1117", "dark")).toBe("#3178c6");
    expect(ensureColorContrast("#3572a5", "#0d1117", "dark")).toBe("#3572a5");
    expect(ensureColorContrast("#89e051", "#0d1117", "dark")).toBe("#89e051");

    for (const lang of ["PLSQL", "INI", "JavaScript", "dotenv"]) {
      const darkened = ensureColorContrast(resolveLanguageColor(lang), "#f6f8fa", "light");
      expect(darkened).not.toBe(resolveLanguageColor(lang));
      expect(darkened).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(ensureColorContrast("#3178c6", "#f6f8fa", "light")).toBe("#3178c6");
    expect(ensureColorContrast("#292929", "#f6f8fa", "light")).toBe("#292929");

    // Colored wave surfaces never swallow the #1 language's own progress bar.
    expect(ensureColorContrast("#3178c6", "#3178c6", "dark")).not.toBe("#3178c6");
    expect(ensureColorContrast("#f1e05a", "#f1e05a", "light")).not.toBe("#f1e05a");
  });
});

