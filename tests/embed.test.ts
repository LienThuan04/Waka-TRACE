import { describe, expect, it } from "vitest";
import {
  buildCardUrl,
  buildEmbed,
  parseCardOptions,
  serializeOptions,
  withOption,
} from "@/lib/embed";

describe("embed builder", () => {
  it("omits defaults, strips # from hex, and filters unsupported params by theme", () => {
    const badgeOpts = parseCardOptions({
      theme: "badge",
      mode: "dark",
      accent: "#c9b4fa",
      chart_style: "ring",
      pattern: "dots",
      hide_projects: "false",
    });

    const params = serializeOptions(badgeOpts);
    expect(params.get("theme")).toBe("badge");
    expect(params.get("accent")).toBe("c9b4fa");
    expect(params.has("mode")).toBe(false);
    expect(params.has("chart_style")).toBe(false);
    expect(params.has("pattern")).toBe(false);
    expect(params.has("hide_projects")).toBe(false);
  });

  it("round-trips options and gradient arrays with withOption()", () => {
    const base = parseCardOptions({ theme: "editorial" });
    const updated = withOption(base, "chart_style", "ring");
    expect(updated.chart_style).toBe("ring");
    expect(updated.theme).toBe("editorial");

    const withGrad = withOption(
      withOption(updated, "bg", "gradient"),
      "gradient",
      "ec4899-06b6d4",
    );
    const params = serializeOptions(withGrad);
    expect(params.get("bg")).toBe("gradient");
    expect(params.get("gradient")).toBe("ec4899-06b6d4");

    const customized = withOption(
      withOption(withOption(withGrad, "pattern", "circuit"), "font", "mono"),
      "width",
      "640",
    );
    const onBadge = withOption(withOption(customized, "theme", "badge"), "accent", "7aa2f7");
    expect(onBadge.theme).toBe("badge");
    expect(onBadge.accent).toBe("#7aa2f7");
    expect(onBadge.pattern).toBe("circuit");
    expect(onBadge.font).toBe("mono");
    expect(onBadge.chart_style).toBe("ring");
    expect(onBadge.width).toBe(640);
  });

  it("builds SVG, live, and stats URLs while stripping leading @ and validating inputs", () => {
    const opts = parseCardOptions({ theme: "wave", display_name: "LianHarman" });
    expect(
      buildCardUrl(
        "https://waka-trace.vercel.app/",
        "@66e506fe-4593-425e-9957-fefffdd20a83",
        opts,
        "svg",
      ),
    ).toBe(
      "https://waka-trace.vercel.app/api/66e506fe-4593-425e-9957-fefffdd20a83?theme=wave&display_name=LianHarman",
    );
    expect(
      buildCardUrl("https://waka-trace.vercel.app", "LianHarman", opts, "live"),
    ).toContain("/live/LianHarman?");
    expect(
      buildCardUrl("https://waka-trace.vercel.app", "LianHarman", opts, "stats"),
    ).toContain("/api/LianHarman/stats?");

    expect(() => buildCardUrl("ftp://bad.host", "LianHarman", opts)).toThrow();
    expect(() => buildCardUrl("https://waka-trace.vercel.app", "../bad", opts)).toThrow();
  });

  it("generates Markdown, HTML, Picture dark/light, Live iframe with wt:height listener, and URLs", () => {
    const opts = parseCardOptions({ theme: "editorial", display_name: "LianHarman" });
    const embed = buildEmbed(
      "https://waka-trace.vercel.app",
      "@66e506fe-4593-425e-9957-fefffdd20a83",
      opts,
      { width: 420, height: 345 },
    );

    expect(embed.markdown).toContain("[![Coding Activity](https://waka-trace.vercel.app/api/66e506fe-4593-425e-9957-fefffdd20a83");
    expect(embed.markdown).toContain("https://wakatime.com/@66e506fe-4593-425e-9957-fefffdd20a83");
    expect(embed.html).toContain('width="420" height="345"');
    expect(embed.picture).toContain("prefers-color-scheme: dark");
    expect(embed.picture).toContain("prefers-color-scheme: light");
    expect(embed.picture).toContain("mode=light");
    expect(embed.iframe).toContain("/live/66e506fe-4593-425e-9957-fefffdd20a83");
    expect(embed.iframe).toContain('type === "wt:height"');
    expect(embed.iframe).toContain("event.origin !== new URL(frame.src).origin");
    expect(embed.jsonUrl).toContain("/api/66e506fe-4593-425e-9957-fefffdd20a83/stats");

    const bentoDefault = parseCardOptions({ theme: "bento" });
    expect(bentoDefault.width).toBe(480);
    expect(serializeOptions(bentoDefault).has("width")).toBe(false);

    const withParens = parseCardOptions({
      theme: "tokyo_night",
      title: "LianHarman(LienThuan04) Coding",
    });
    const parensEmbed = buildEmbed("https://waka-trace.vercel.app", "LianHarman", withParens, {
      width: 480,
      height: 318,
    });
    expect(parensEmbed.markdown).toContain("%28LienThuan04%29");
    expect(parensEmbed.markdown).not.toContain("(LienThuan04)");
  });
});
