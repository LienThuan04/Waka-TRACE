import { describe, expect, it } from "vitest";
import { DEFAULT_OPTIONS, getAvailableRanges, parseOptions } from "@/lib/options";

describe("parseOptions", () => {
  it("returns defaults when query is empty", () => {
    expect(parseOptions(new URLSearchParams())).toEqual(DEFAULT_OPTIONS);
    expect(DEFAULT_OPTIONS.range).toBe("auto");
    expect(DEFAULT_OPTIONS.width).toBe(460);
    expect(DEFAULT_OPTIONS.lang_icon).toBe("dot");
    expect(DEFAULT_OPTIONS.pattern_color).toBeNull();
    expect(DEFAULT_OPTIONS.pattern_opacity).toBe(20);
    expect(DEFAULT_OPTIONS.pattern_scale).toBe(100);
    expect(DEFAULT_OPTIONS.gradient).toEqual([]);
    expect(DEFAULT_OPTIONS.gradient_angle).toBe(135);
    expect(DEFAULT_OPTIONS.hide_projects).toBe(true);
    expect(DEFAULT_OPTIONS.hide_categories).toBe(true);
  });

  it("parses valid options, hex colors, gradient stops, and bounds", () => {
    const opts = parseOptions(
      new URLSearchParams({
        theme: "editorial",
        mode: "light",
        range: "last_30_days",
        source: "wakapi",
        accent: "#abc",
        bg: "gradient",
        gradient: "ec4899-#06b6d4-c9b4fa",
        gradient_angle: "45",
        radius: "24",
        width: "840",
        animated: "false",
        chart_style: "stacked",
        lang_icon: "svg",
        pattern: "grid_glow",
        pattern_color: "#38bdf8",
        pattern_opacity: "65",
        pattern_scale: "140",
        border: "dashed",
        font: "mono",
        max_langs: "7",
        max_projects: "2",
        title: "  My Coding Pulse  ",
        display_name: "  LianHarman  ",
        hide_projects: "false",
        hide_other: "true",
      }),
    );

    expect(opts.mode).toBe("light");
    expect(opts.range).toBe("last_30_days");
    expect(opts.source).toBe("wakapi");
    expect(opts.accent).toBe("#aabbcc");
    expect(opts.bg).toBe("gradient");
    expect(opts.gradient).toEqual(["#ec4899", "#06b6d4", "#c9b4fa"]);
    expect(opts.gradient_angle).toBe(45);
    expect(opts.radius).toBe(24);
    expect(opts.width).toBe(840);
    expect(opts.animated).toBe(false);
    expect(opts.chart_style).toBe("stacked");
    expect(opts.lang_icon).toBe("svg");
    expect(opts.pattern).toBe("grid_glow");
    expect(opts.pattern_color).toBe("#38bdf8");
    expect(opts.pattern_opacity).toBe(65);
    expect(opts.pattern_scale).toBe(140);
    expect(opts.border).toBe("dashed");
    expect(opts.font).toBe("mono");
    expect(opts.max_langs).toBe(7);
    expect(opts.max_projects).toBe(2);
    expect(opts.title).toBe("My Coding Pulse");
    expect(opts.display_name).toBe("LianHarman");
    expect(opts.hide_projects).toBe(false);
    expect(opts.hide_other).toBe(true);
  });

  it("falls back independently for invalid parameters and clamps numeric limits", () => {
    const opts = parseOptions(
      new URLSearchParams({
        mode: "neon",
        range: "century",
        lang_icon: "png",
        accent: "not-a-hex",
        bg: "red",
        radius: "999",
        width: "120",
        animated: "yes",
        max_langs: "99",
        max_projects: "0",
        pattern_opacity: "200",
        pattern_scale: "10",
        title: "A".repeat(80),
        display_name: "B".repeat(70),
        hide_total: "1",
      }),
    );

    expect(opts.mode).toBe(DEFAULT_OPTIONS.mode);
    expect(opts.range).toBe(DEFAULT_OPTIONS.range);
    expect(opts.lang_icon).toBe("dot");
    expect(opts.accent).toBeNull();
    expect(opts.bg).toBeNull();
    expect(opts.radius).toBe(48);
    expect(opts.width).toBe(300);
    expect(opts.animated).toBe(true);
    expect(opts.max_langs).toBe(8);
    expect(opts.max_projects).toBe(1);
    expect(opts.pattern_opacity).toBe(100);
    expect(opts.pattern_scale).toBe(50);
    expect(opts.title?.length).toBe(60);
    expect(opts.display_name?.length).toBe(48);
    expect(opts.hide_total).toBe(false);
  });

  it("uses the first value for repeated record params", () => {
    const opts = parseOptions({
      mode: ["light", "dark"],
      width: ["460", "320"],
    });
    expect(opts.mode).toBe("light");
    expect(opts.width).toBe(460);
  });

  it("gates the today range strictly to WakaTime owner requests with an API key", () => {
    expect(getAvailableRanges("wakatime", true)).toContain("today");
    expect(getAvailableRanges("wakatime", false)).not.toContain("today");
    expect(getAvailableRanges("wakapi", true)).not.toContain("today");
    expect(getAvailableRanges("wakapi", false)).not.toContain("today");
  });
});
