import { DOMParser } from "@xmldom/xmldom";
import { describe, expect, it } from "vitest";
import activeFixture from "./fixtures/wakatime-active.json";
import { cardStyle, surfaceStyleParams } from "@/card/styles";
import { getEditorialPalette } from "@/card/parts/theme-kit";
import { editorialTheme } from "@/card/themes/editorial";
import { parseOptions } from "@/lib/options";
import {
  ATMOSPHERIC_ONLY_PATTERNS,
  BORDERS,
  CHART_STYLES,
  FONTS,
  PATTERNS,
} from "@/lib/style-options";
import { renderSvg } from "@/lib/svg/render";
import { normalizeStats } from "@/lib/waka/normalize";

describe("style axes & PatternCraft layers", () => {
  const sampleData = normalizeStats(activeFixture.data, {
    username: "66e506fe-4593-425e-9957-fefffdd20a83",
    displayName: "LianHarman",
    source: "wakatime",
    requestedRange: "auto",
    maxLangs: 5,
    maxProjects: 3,
    hideOther: false,
  });

  it("renders all 6 chart_style modes cleanly as valid XML", () => {
    for (const chartStyle of CHART_STYLES) {
      const opts = parseOptions(new URLSearchParams({ theme: "editorial", chart_style: chartStyle }));
      const size = editorialTheme.measure(sampleData, opts);
      const svg = renderSvg(sampleData, opts);
      const errors: string[] = [];
      const doc = new DOMParser({
        onError: (_lvl, msg) => errors.push(msg),
      }).parseFromString(svg, "image/svg+xml");

      expect(errors).toEqual([]);
      expect(doc.documentElement?.getAttribute("height")).toBe(String(size.height));
    }
  });

  it("keeps measure() unchanged across all 14 patterns, 6 borders, and 5 fonts and emits valid XML", () => {
    const baseOpts = parseOptions(new URLSearchParams({ theme: "editorial" }));
    const baseSize = editorialTheme.measure(sampleData, baseOpts);

    expect(PATTERNS.length).toBe(14);
    expect(BORDERS.length).toBe(6);

    for (const pattern of PATTERNS) {
      const opts = parseOptions(new URLSearchParams({ theme: "editorial", pattern }));
      expect(editorialTheme.measure(sampleData, opts)).toEqual(baseSize);
      const svg = renderSvg(sampleData, opts);
      const errors: string[] = [];
      new DOMParser({ onError: (_lvl, msg) => errors.push(msg) }).parseFromString(
        svg,
        "image/svg+xml",
      );
      expect(errors).toEqual([]);

      if (pattern !== "none") {
        if (ATMOSPHERIC_ONLY_PATTERNS.includes(pattern)) {
          expect(svg).toContain(`wt-pt-${pattern}-wash`);
        } else {
          expect(svg).toContain(`id="wt-pt-${pattern}-66e506fe-4593-425e-9957-`);
        }
      }
    }

    for (const border of BORDERS) {
      const opts = parseOptions(new URLSearchParams({ theme: "editorial", border }));
      expect(editorialTheme.measure(sampleData, opts)).toEqual(baseSize);
      const svg = renderSvg(sampleData, opts);
      if (border === "gradient") {
        expect(svg).toContain(`id="wt-bd-gradient-66e506fe-4593-425e-9957-`);
      }
      if (border === "dashed") {
        expect(svg).toContain("1px dashed");
      }
    }

    for (const font of FONTS) {
      const opts = parseOptions(new URLSearchParams({ theme: "editorial", font }));
      expect(editorialTheme.measure(sampleData, opts)).toEqual(baseSize);
      expect(renderSvg(sampleData, opts)).toContain(`wt-font-${font}`);
    }
  });

  it("emits reduced-motion animation CSS only when animated=true", () => {
    const animOn = renderSvg(sampleData, parseOptions(new URLSearchParams({ animated: "true" })));
    const animOff = renderSvg(sampleData, parseOptions(new URLSearchParams({ animated: "false" })));

    expect(animOn).toContain("@media (prefers-reduced-motion: no-preference)");
    expect(animOff).not.toContain("@media (prefers-reduced-motion: no-preference)");
    expect(animOff).not.toContain("wt-bar-animated");
  });

  it("resets undeclared style axes back to defaults in cardStyle()", () => {
    const raw = parseOptions(
      new URLSearchParams({
        chart_style: "ring",
        pattern: "dots",
        border: "glow",
        font: "mono",
      }),
    );
    const palette = getEditorialPalette(raw.mode, raw.bg, raw.accent);
    const resolved = cardStyle(raw, surfaceStyleParams, palette);

    expect(resolved.options.chart_style).toBe("bar");
    expect(resolved.options.pattern).toBe("dots");
    expect(resolved.options.border).toBe("glow");
    expect(resolved.options.font).toBe("mono");
  });

  it("applies custom gradient stops, pattern_color, pattern_opacity, and pattern_scale", () => {
    const gradBorderSvg = renderSvg(
      sampleData,
      parseOptions(
        new URLSearchParams({
          theme: "editorial",
          border: "gradient",
          gradient: "ec4899-06b6d4",
          gradient_angle: "45",
        }),
      ),
    );
    expect(gradBorderSvg).toContain('stop-color="#ec4899"');
    expect(gradBorderSvg).toContain('stop-color="#06b6d4"');

    const spotlightSvg = renderSvg(
      sampleData,
      parseOptions(
        new URLSearchParams({
          theme: "editorial",
          pattern: "spotlight",
          pattern_color: "38bdf8",
          pattern_opacity: "60",
        }),
      ),
    );
    expect(spotlightSvg).toContain("wt-pt-spotlight-wash");
    expect(spotlightSvg).toContain("rgba(56, 189, 248,");

    const blueprintSvg = renderSvg(
      sampleData,
      parseOptions(
        new URLSearchParams({
          theme: "editorial",
          pattern: "blueprint",
          pattern_color: "2dd4bf",
          pattern_opacity: "50",
          pattern_scale: "150",
        }),
      ),
    );
    expect(blueprintSvg).toContain("scale(1.5)");
    expect(blueprintSvg).toContain("rgba(45, 212, 191,");
  });
});
