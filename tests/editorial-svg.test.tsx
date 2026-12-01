import { DOMParser } from "@xmldom/xmldom";
import { describe, expect, it } from "vitest";
import activeFixture from "./fixtures/wakatime-active.json";
import { editorialTheme } from "@/card/themes/editorial";
import { parseOptions } from "@/lib/options";
import { renderSvg } from "@/lib/svg/render";
import { createFallbackCardData, normalizeStats } from "@/lib/waka/normalize";

function assertValidSvgXml(svg: string, expectedWidth: number, expectedHeight: number): void {
  expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  const withoutXmlns = svg
    .replaceAll('xmlns="http://www.w3.org/2000/svg"', "")
    .replaceAll('xmlns="http://www.w3.org/1999/xhtml"', "");
  expect(withoutXmlns).not.toMatch(/https?:\/\//i);
  expect(Buffer.byteLength(svg, "utf8")).toBeLessThan(50_000);

  const parserErrors: string[] = [];
  const doc = new DOMParser({
    onError: (_level, msg) => parserErrors.push(msg),
  }).parseFromString(svg, "image/svg+xml");

  expect(parserErrors).toEqual([]);
  const root = doc.documentElement;
  expect(root?.tagName).toBe("svg");
  expect(root?.getAttribute("width")).toBe(String(expectedWidth));
  expect(root?.getAttribute("height")).toBe(String(expectedHeight));
}

describe("editorial SVG renderer", () => {
  const sampleData = normalizeStats(activeFixture.data, {
    username: "66e506fe-4593-425e-9957-fefffdd20a83",
    displayName: "LianHarman",
    source: "wakatime",
    requestedRange: "auto",
    maxLangs: 5,
    maxProjects: 3,
    hideOther: false,
  });

  it("renders valid dark and light SVG cards matching measure()", () => {
    for (const mode of ["dark", "light"] as const) {
      const options = parseOptions(
        new URLSearchParams({
          mode,
          display_name: "LianHarman",
          hide_projects: "false",
        }),
      );
      const size = editorialTheme.measure(sampleData, options);
      const svg = renderSvg(sampleData, options);

      assertValidSvgXml(svg, size.width, size.height);
      expect(svg).toContain("LianHarman");
      expect(svg).toContain("TypeScript");
      expect(svg).toContain("Waka-TRACE");
    }
  });

  it("renders stacked chart style and respects hide toggles", () => {
    const options = parseOptions(
      new URLSearchParams({
        chart_style: "stacked",
        width: "540",
        hide_total: "true",
        hide_daily_avg: "true",
        hide_best_day: "true",
        hide_editors: "true",
        hide_os: "true",
      }),
    );
    const size = editorialTheme.measure(sampleData, options);
    const svg = renderSvg(sampleData, options);

    assertValidSvgXml(svg, size.width, size.height);
    expect(size.width).toBe(540);
    expect(svg).not.toContain("Total Time");
    expect(svg).not.toContain("IDE:");
  });

  it("renders valid XML for error/empty/private states", () => {
    const fallbackData = createFallbackCardData(
      "66e506fe-4593-425e-9957-fefffdd20a83",
      "LianHarman",
      "wakatime",
      "auto",
    );
    const options = parseOptions(new URLSearchParams());
    const error = {
      status: "empty" as const,
      title: "No public coding activity yet",
      message: "Keep coding in your IDE — stats update after WakaTime publishes the window.",
    };
    const size = editorialTheme.measure(fallbackData, options, error);
    const svg = renderSvg(fallbackData, options, error);

    assertValidSvgXml(svg, size.width, size.height);
    expect(svg).toContain("No public coding activity yet");
  });
});
