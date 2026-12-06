import { DOMParser } from "@xmldom/xmldom";
import { renderToStaticMarkup } from "react-dom/server.edge";
import { describe, expect, it } from "vitest";
import activeFixture from "./fixtures/wakatime-active.json";
import { getTheme, THEME_NAMES } from "@/card/theme-registry";
import type { CardError } from "@/card/types";
import { parseOptions } from "@/lib/options";
import { renderSvg } from "@/lib/svg/render";
import { createFallbackCardData, normalizeStats } from "@/lib/waka/normalize";

function assertValidSvg(svg: string, width: number, height: number): void {
  expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  const withoutXmlns = svg
    .replaceAll('xmlns="http://www.w3.org/2000/svg"', "")
    .replaceAll('xmlns="http://www.w3.org/1999/xhtml"', "");
  expect(withoutXmlns).not.toMatch(/https?:\/\//i);
  expect(Buffer.byteLength(svg, "utf8")).toBeLessThan(60_000);

  const errors: string[] = [];
  const doc = new DOMParser({
    onError: (_lvl, msg) => errors.push(msg),
  }).parseFromString(svg, "image/svg+xml");

  expect(errors).toEqual([]);
  expect(doc.documentElement?.tagName).toBe("svg");
  expect(doc.documentElement?.getAttribute("width")).toBe(String(width));
  expect(doc.documentElement?.getAttribute("height")).toBe(String(height));
}

describe("all 8 themes matrix", () => {
  const activeData = normalizeStats(activeFixture.data, {
    username: "66e506fe-4593-425e-9957-fefffdd20a83",
    displayName: "LianHarman",
    source: "wakatime",
    requestedRange: "auto",
    maxLangs: 5,
    maxProjects: 3,
    hideOther: false,
  });

  const longData = normalizeStats(
    {
      ...activeFixture.data,
      languages: [
        { name: "VeryLongCustomLanguageNameForOverflowTesting", total_seconds: 50000, percent: 60 },
        { name: "AnotherExtremelyLongLanguageIdentifier", total_seconds: 30000, percent: 40 },
      ],
      projects: [
        { name: "super-long-enterprise-monorepo-project-name", total_seconds: 50000, percent: 100 },
      ],
    },
    {
      username: "very-long-developer-handle-for-truncation-checks",
      displayName: "LianHarmanWithAnExtraordinaryLongDisplayName",
      source: "wakatime",
      requestedRange: "all_time",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: false,
    },
  );

  const fallbackData = createFallbackCardData(
    "66e506fe-4593-425e-9957-fefffdd20a83",
    "LianHarman",
    "wakatime",
    "auto",
  );

  const errorStates: CardError[] = [
    { status: "empty", title: "No public coding activity yet", message: "Keep coding in your IDE." },
    { status: "private", title: "Profile stats are private", message: "Enable public stats." },
    { status: "compiling", title: "Compiling coding stats", message: "Refresh shortly." },
    { status: "not_found", title: "WakaTime user not found", message: "No matching profile." },
  ];

  for (const themeName of THEME_NAMES) {
    describe(`theme=${themeName}`, () => {
      for (const mode of ["dark", "light"] as const) {
        it(`renders valid XML in ${mode} mode with active data & hide toggles`, () => {
          const def = getTheme(themeName);
          const opts = parseOptions(
            new URLSearchParams({
              theme: themeName,
              mode,
              display_name: "LianHarman",
              hide_projects: "false",
            }),
          );
          const size = def.measure(activeData, opts);
          const svg = renderSvg(activeData, opts);
          assertValidSvg(svg, size.width, size.height);

          const hiddenOpts = parseOptions(
            new URLSearchParams({
              theme: themeName,
              mode,
              hide_total: "true",
              hide_daily_avg: "true",
              hide_best_day: "true",
              hide_langs: "true",
              hide_editors: "true",
              hide_os: "true",
              hide_header: "true",
            }),
          );
          const hiddenSize = def.measure(activeData, hiddenOpts);
          const hiddenSvg = renderSvg(activeData, hiddenOpts);
          assertValidSvg(hiddenSvg, hiddenSize.width, hiddenSize.height);
        });
      }

      it("handles long labels and all fallback/error states cleanly", () => {
        const def = getTheme(themeName);
        const longOpts = parseOptions(
          new URLSearchParams({
            theme: themeName,
            title: "A Very Long Custom Card Title That Should Truncate Safely Without Overflow",
            hide_projects: "false",
          }),
        );
        const longSize = def.measure(longData, longOpts);
        assertValidSvg(renderSvg(longData, longOpts), longSize.width, longSize.height);

        for (const err of errorStates) {
          const opts = parseOptions(new URLSearchParams({ theme: themeName }));
          const errSize = def.measure(fallbackData, opts, err);
          const errSvg = renderSvg(fallbackData, opts, err);
          assertValidSvg(errSvg, errSize.width, errSize.height);
        }
      });
    });
  }

  it("switches wave body text to dark ink (#1b1938) on bright language colors like JavaScript and renders dual 21px wave ribbons that follow accent hue", () => {
    const jsData = normalizeStats(
      {
        ...activeFixture.data,
        languages: [{ name: "JavaScript", total_seconds: 36000, percent: 100 }],
      },
      {
        username: "jsdev",
        displayName: "JS Dev",
        source: "wakatime",
        requestedRange: "auto",
        maxLangs: 5,
        maxProjects: 3,
        hideOther: false,
      },
    );
    const opts = parseOptions(new URLSearchParams({ theme: "wave", mode: "dark" }));
    const svg = renderSvg(jsData, opts);
    expect(svg).toContain("background-color:#f1e05a;color:#1b1938");
    expect(svg).toContain("wt-wave-front-anim");
    expect(svg).toContain("wt-wave-back-anim");
    expect(svg).toContain("data:image/svg+xml;base64,");
    expect(getTheme("wave").measure(activeData, opts).height).toBe(341);

    const pinkOpts = parseOptions(
      new URLSearchParams({ theme: "wave", mode: "dark", accent: "ff6188" }),
    );
    const pinkSvg = renderSvg(activeData, pinkOpts);
    expect(pinkSvg).toContain("background-repeat:repeat-x");
    const matches = [...pinkSvg.matchAll(/data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)/g)];
    expect(matches.length).toBe(2);
    const decodedFront = Buffer.from(matches[0]![1]!, "base64").toString("utf8");
    const decodedBack = Buffer.from(matches[1]![1]!, "base64").toString("utf8");
    expect(decodedFront).toContain('fill="#ff6188"');
    expect(decodedFront).toContain("V22H0Z");
    expect(decodedFront).not.toContain("20.7327");
    expect(decodedBack).toContain('fill="rgba(255, 97, 136, 0.42)"');
  });

  it("never duplicates Waka-TRACE in error footers and grows measure() cleanly for wrapped errors, projects, and 8-lang ring charts", () => {
    const longError: CardError = {
      status: "empty",
      title: "No public coding activity yet",
      message:
        "Public stats aggregate completed days in your configured range. Keep coding in your IDE — cards update once WakaTime publishes the window.",
    };

    for (const themeName of THEME_NAMES) {
      const def = getTheme(themeName);
      const opts300 = parseOptions(new URLSearchParams({ theme: themeName, width: "300" }));
      const opts600 = parseOptions(new URLSearchParams({ theme: themeName, width: "600" }));
      const svg = renderSvg(fallbackData, opts300, longError);
      const wakaTraceMatches = svg.match(/>Waka-TRACE</g) ?? [];
      expect(wakaTraceMatches.length).toBeLessThanOrEqual(1);

      if (themeName !== "compact" && themeName !== "badge") {
        expect(def.measure(fallbackData, opts300, longError).height).toBeGreaterThanOrEqual(
          def.measure(fallbackData, opts600, longError).height,
        );
      }
    }

    const manyProjectsData = normalizeStats(
      {
        ...activeFixture.data,
        languages: Array.from({ length: 8 }, (_, idx) => ({
          name: `Lang${idx + 1}`,
          total_seconds: (10 - idx) * 1000,
          percent: 12.5,
        })),
        projects: Array.from({ length: 5 }, (_, idx) => ({
          name: `proj-${idx + 1}`,
          total_seconds: 1000,
          percent: 20,
        })),
      },
      {
        username: "dev",
        source: "wakatime",
        requestedRange: "auto",
        maxLangs: 8,
        maxProjects: 5,
        hideOther: false,
      },
    );

    const editorialDef = getTheme("editorial");
    const oneProjectOpts = parseOptions(
      new URLSearchParams({ theme: "editorial", hide_projects: "false", max_projects: "1" }),
    );
    const fiveProjectsOpts = parseOptions(
      new URLSearchParams({ theme: "editorial", hide_projects: "false", max_projects: "5" }),
    );
    expect(
      editorialDef.measure(
        { ...manyProjectsData, projects: manyProjectsData.projects.slice(0, 5) },
        fiveProjectsOpts,
      ).height,
    ).toBeGreaterThan(
      editorialDef.measure(
        { ...manyProjectsData, projects: manyProjectsData.projects.slice(0, 1) },
        oneProjectOpts,
      ).height,
    );

    const ringOpts = parseOptions(
      new URLSearchParams({ theme: "editorial", chart_style: "ring", max_langs: "8" }),
    );
    const ringSize = editorialDef.measure(manyProjectsData, ringOpts);
    assertValidSvg(renderSvg(manyProjectsData, ringOpts), ringSize.width, ringSize.height);
    expect(ringSize.height).toBeGreaterThanOrEqual(340);
  });

  it("auto-switches text contrast when light bg is paired with mode=dark or dark bg with mode=light", () => {
    for (const themeName of THEME_NAMES) {
      if (themeName === "badge") continue;
      const lightBgInDarkMode = renderSvg(
        activeData,
        parseOptions(new URLSearchParams({ theme: themeName, mode: "dark", bg: "f6f8fa" })),
      );
      expect(lightBgInDarkMode).toMatch(/color:#(?:292827|1b1938|1e1b2e|0f2347)/i);

      const darkBgInLightMode = renderSvg(
        activeData,
        parseOptions(new URLSearchParams({ theme: themeName, mode: "light", bg: "161b22" })),
      );
      expect(darkBgInLightMode).toMatch(/color:#(?:ffffff|f0f6fc|eef6ff)/i);
    }
  });

  it("renders width=840 and bg=gradient with automatic WCAG contrast for light gradients", () => {
    const wideOpts = parseOptions(new URLSearchParams({ theme: "editorial", width: "840" }));
    const wideSize = getTheme("editorial").measure(activeData, wideOpts);
    assertValidSvg(renderSvg(activeData, wideOpts), 840, wideSize.height);

    const lightGradSvg = renderSvg(
      activeData,
      parseOptions(
        new URLSearchParams({
          theme: "editorial",
          mode: "dark",
          bg: "gradient",
          gradient: "fef08a-bae6fd",
          gradient_angle: "45",
        }),
      ),
    );
    expect(lightGradSvg).toContain("linear-gradient(45deg, #fef08a, #bae6fd)");
    expect(lightGradSvg).toContain("color:#292827");
  });

  it("renders the active IDE header mark on active cards and falls back to TraceMark on errors", () => {
    const activeSvg = renderSvg(
      activeData,
      parseOptions(new URLSearchParams({ theme: "editorial", mode: "dark" })),
    );
    expect(activeSvg).toContain('data-ide="vscode"');

    const errorSvg = renderSvg(
      fallbackData,
      parseOptions(new URLSearchParams({ theme: "editorial", mode: "dark" })),
      errorStates[0],
    );
    expect(errorSvg).not.toContain("data-ide=");
  });

  it("renders SVG language icons with dot fallback for unmapped languages when lang_icon=svg", () => {
    const mixedData = normalizeStats(
      {
        ...activeFixture.data,
        languages: [
          { name: "TypeScript", total_seconds: 50000, percent: 70 },
          { name: "Other", total_seconds: 20000, percent: 30 },
        ],
      },
      {
        username: "66e506fe-4593-425e-9957-fefffdd20a83",
        displayName: "LianHarman",
        source: "wakatime",
        requestedRange: "auto",
        maxLangs: 5,
        maxProjects: 3,
        hideOther: false,
      },
    );

    for (const themeName of THEME_NAMES) {
      const opts = parseOptions(
        new URLSearchParams({ theme: themeName, lang_icon: "svg", max_langs: "5" }),
      );
      const size = getTheme(themeName).measure(mixedData, opts);
      const svg = renderSvg(mixedData, opts);
      assertValidSvg(svg, size.width, size.height);
      expect(svg).toContain('data-lang-icon="typescript"');
      if (themeName !== "badge" && themeName !== "compact") {
        expect(svg).toContain('class="wt-dot"');
      }
    }
  });

  it("places IDE icon and full scalable title on the left of terminal header without 24-char truncation", () => {
    const opts = parseOptions(
      new URLSearchParams({
        theme: "terminal",
        width: "900",
        title: "Today's programming activity",
      }),
    );
    const svg = renderSvg(activeData, opts);
    assertValidSvg(svg, 900, getTheme("terminal").measure(activeData, opts).height);
    expect(svg).toContain('class="wt-term-left"');
    expect(svg).toContain('class="wt-term-title"');
    expect(svg).toContain('class="wt-term-range"');
    expect(svg).toMatch(/Today(?:&#x27;|&apos;|')s programming activity/);
    expect(svg).not.toContain("programming act…");
  });

  it("renders distinct architectural structures for bento, glass, neon, mesh, blueprint, github, and all 7 editor themes", () => {
    const expectations: Array<[string, string]> = [
      ["bento", "wt-bento-hero"],
      ["glass", "wt-glass-split"],
      ["neon", "wt-neon-hud"],
      ["mesh", "wt-mesh-hero"],
      ["blueprint", "wt-bp-titleblock"],
      ["github", "wt-github-contrib-grid"],
      ["tokyo_night", "wt-tokyo-activitybar"],
      ["dracula", "wt-dracula-gutter"],
      ["catppuccin", "wt-catppuccin-traffic"],
      ["nord", "wt-nord-ledger"],
      ["gruvbox", "wt-gruvbox-tui-frame"],
      ["monokai", "wt-monokai-minimap"],
      ["one_dark", "wt-onedark-split"],
    ];

    for (const [themeName, markerClass] of expectations) {
      const opts = parseOptions(new URLSearchParams({ theme: themeName }));
      const size = getTheme(themeName).measure(activeData, opts);
      const svg = renderSvg(activeData, opts);
      assertValidSvg(svg, size.width, size.height);
      expect(svg).toContain(markerClass);
    }
  });

  it("supports gradient/glow borders and dark-mode custom accent contrast on badge", () => {
    const gradBadge = renderSvg(
      activeData,
      parseOptions(new URLSearchParams({ theme: "badge", border: "gradient" })),
    );
    expect(gradBadge).toContain("wt-style-border");
    expect(gradBadge).toContain("<linearGradient");

    const glowBadge = renderSvg(
      activeData,
      parseOptions(new URLSearchParams({ theme: "badge", border: "glow" })),
    );
    expect(glowBadge).toContain("wt-border-glow-ring");

    const lightAccentBadge = renderSvg(
      activeData,
      parseOptions(new URLSearchParams({ theme: "badge", mode: "dark", accent: "fef08a" })),
    );
    expect(lightAccentBadge).toContain("background-color:#fef08a;color:#1b1938");
  });

  it("respects hide_total when hide_langs=true on compact, and omits ambient orbs when bg=transparent on glass/neon", () => {
    const compactHidden = renderSvg(
      activeData,
      parseOptions(new URLSearchParams({ theme: "compact", hide_langs: "true", hide_total: "true" })),
    );
    expect(compactHidden).not.toContain(activeData.totalText);

    for (const themeName of ["glass", "neon"] as const) {
      const transparentSvg = renderSvg(
        activeData,
        parseOptions(new URLSearchParams({ theme: themeName, bg: "transparent" })),
      );
      expect(transparentSvg).not.toContain('class="wt-glass-orb"');
      expect(transparentSvg).not.toContain('class="wt-neon-aura"');
    }
  });

  it("renders full 52-char custom titles cleanly across all title-supporting themes at wide widths", () => {
    const longTitle = "Today programming activity across multiple active workspaces";
    const clipped52 = longTitle.slice(0, 52);
    for (const themeName of THEME_NAMES) {
      if (themeName === "badge") continue;
      const svg = renderSvg(
        activeData,
        parseOptions(new URLSearchParams({ theme: themeName, width: "840", title: clipped52 })),
      );
      expect(svg).toContain(clipped52);
    }
  });

  it("responds to width, font, accent, pattern, border, and chart_style mutations across all 18 themes", () => {
    for (const themeName of THEME_NAMES) {
      const def = getTheme(themeName);
      if (themeName !== "badge") {
        for (const w of [300, 360, 460, 480, 640, 840]) {
          const opts = parseOptions(new URLSearchParams({ theme: themeName, width: String(w) }));
          const size = def.measure(activeData, opts);
          expect(size.width).toBe(w);
          const svg = renderSvg(activeData, opts);
          assertValidSvg(svg, w, size.height);
        }
      }

      if (def.supportedParams.includes("font")) {
        const serifSvg = renderSvg(
          activeData,
          parseOptions(new URLSearchParams({ theme: themeName, font: "serif" })),
        );
        expect(serifSvg).toContain("wt-font-serif");
        expect(serifSvg).toContain("Georgia");
      }

      if (def.supportedParams.includes("accent")) {
        const accentSvg = renderSvg(
          activeData,
          parseOptions(new URLSearchParams({ theme: themeName, accent: "ff6188" })),
        );
        expect(accentSvg.toLowerCase()).toContain("#ff6188");
      }

      if (def.supportedParams.includes("pattern")) {
        const patSvg = renderSvg(
          activeData,
          parseOptions(new URLSearchParams({ theme: themeName, pattern: "circuit" })),
        );
        expect(patSvg).toContain("wt-style-bg");
        expect(patSvg).toContain("wt-pt-circuit");
      }

      if (def.supportedParams.includes("border")) {
        const borderSvg = renderSvg(
          activeData,
          parseOptions(new URLSearchParams({ theme: themeName, border: "dashed" })),
        );
        expect(borderSvg).toContain("dashed");
      }

      if (def.supportedParams.includes("chart_style")) {
        for (const cs of ["bar", "ring", "stacked", "pills", "dots", "blocks"] as const) {
          const chartOpts = parseOptions(
            new URLSearchParams({ theme: themeName, chart_style: cs }),
          );
          const chartSize = def.measure(activeData, chartOpts);
          const chartSvg = renderSvg(activeData, chartOpts);
          assertValidSvg(chartSvg, chartSize.width, chartSize.height);
        }
      }
    }
  });

  it("maintains high-contrast language bars on dark, light, and wave surfaces with exact Web-vs-SVG parity", () => {
    const contrastData = normalizeStats(
      {
        ...activeFixture.data,
        languages: [
          { name: "JSON", total_seconds: 12000, percent: 35 },
          { name: "Markdown", total_seconds: 9000, percent: 25 },
          { name: "Lua", total_seconds: 6000, percent: 18 },
          { name: "PLSQL", total_seconds: 4000, percent: 12 },
          { name: "JavaScript", total_seconds: 3000, percent: 10 },
        ],
      },
      {
        username: "66e506fe-4593-425e-9957-fefffdd20a83",
        displayName: "LianHarman",
        source: "wakatime",
        requestedRange: "auto",
        maxLangs: 5,
        maxProjects: 3,
        hideOther: false,
      },
    );

    const terminalDarkSvg = renderSvg(
      contrastData,
      parseOptions(new URLSearchParams({ theme: "terminal", mode: "dark", bg: "0d1117", pattern: "mesh" })),
    );
    expect(terminalDarkSvg).not.toContain("background-color:#292929");
    expect(terminalDarkSvg).toContain("background-color:#b8b8b8");

    const githubDarkSvg = renderSvg(
      contrastData,
      parseOptions(new URLSearchParams({ theme: "github", mode: "dark" })),
    );
    expect(githubDarkSvg).not.toContain("background-color:#292929");

    const compactDarkSvg = renderSvg(
      contrastData,
      parseOptions(new URLSearchParams({ theme: "compact", mode: "dark" })),
    );
    expect(compactDarkSvg).not.toContain("background-color:#292929");

    const badgeSvg = renderSvg(
      contrastData,
      parseOptions(new URLSearchParams({ theme: "badge", mode: "light" })),
    );
    expect(badgeSvg).not.toContain("background-color:#292929");

    const tsWaveData = normalizeStats(
      {
        ...activeFixture.data,
        languages: [{ name: "TypeScript", total_seconds: 36000, percent: 100 }],
      },
      {
        username: "tsdev",
        displayName: "TS Dev",
        source: "wakatime",
        requestedRange: "auto",
        maxLangs: 5,
        maxProjects: 3,
        hideOther: false,
      },
    );
    const waveSvg = renderSvg(tsWaveData, parseOptions(new URLSearchParams({ theme: "wave", mode: "dark" })));
    expect(waveSvg).toContain("background-color:#3178c6");
    expect(waveSvg).not.toMatch(/wt-bar-fill[^>]*background-color:#3178c6/);

    // Exact Web (target="live") vs SVG (target="svg") root markup parity across sample themes.
    for (const [themeName, mode] of [
      ["terminal", "dark"],
      ["editorial", "light"],
      ["wave", "dark"],
      ["github", "dark"],
    ] as const) {
      const def = getTheme(themeName);
      const opts = parseOptions(
        new URLSearchParams({ theme: themeName, mode, pattern: "mesh", border: "gradient" }),
      );
      const Card = def.Component;
      const liveRoot = renderToStaticMarkup(<Card data={contrastData} options={opts} target="live" />);
      const svgOut = renderSvg(contrastData, opts);
      const svgInnerMatch = svgOut.match(
        /<div xmlns="http:\/\/www\.w3\.org\/1999\/xhtml">([\s\S]*)<\/div><\/foreignObject><\/svg>$/,
      );
      expect(svgInnerMatch?.[1]).toBeTruthy();
      const normalizedSvgInner = svgInnerMatch![1]!.replaceAll(' xmlns="http://www.w3.org/2000/svg"', "");
      expect(liveRoot).toBe(normalizedSvgInner);
    }
  });

  it("scales All Time rangeLabel and project names cleanly with card width across all width-supporting themes and preserves light-mode pill contrast", () => {
    const allTimeData = normalizeStats(
      {
        ...activeFixture.data,
        range: "all_time",
        human_readable_range: "since Dec 1 2026",
        projects: [
          { name: "profileLienThuan04", total_seconds: 12000, percent: 60 },
          { name: "Waka-TRACE", total_seconds: 8000, percent: 40 },
        ],
      },
      {
        username: "66e506fe-4593-425e-9957-fefffdd20a83",
        displayName: "LianHarman",
        source: "wakatime",
        requestedRange: "all_time",
        maxLangs: 5,
        maxProjects: 3,
        hideOther: false,
      },
    );
    expect(allTimeData.rangeLabel).toBe("All Time (since Dec 1 2026)");

    for (const themeName of THEME_NAMES) {
      if (themeName === "badge") continue;
      const def = getTheme(themeName);

      const narrowOpts = parseOptions(new URLSearchParams({ theme: themeName, width: "300" }));
      const narrowSize = def.measure(allTimeData, narrowOpts);
      const narrowSvg = renderSvg(allTimeData, narrowOpts);
      assertValidSvg(narrowSvg, 300, narrowSize.height);
      expect(narrowSvg).toContain("All Time");
      expect(narrowSvg).not.toContain("Dec 1 2…");

      const midWidth = themeName === "bento" ? "640" : "480";
      const midOpts = parseOptions(new URLSearchParams({ theme: themeName, width: midWidth }));
      const midSvg = renderSvg(allTimeData, midOpts);
      expect(midSvg).toContain("All Time (since Dec 1 2026)");

      const wideOpts = parseOptions(
        new URLSearchParams({ theme: themeName, width: "840", hide_projects: "false" }),
      );
      const wideSvg = renderSvg(allTimeData, wideOpts);
      expect(wideSvg).toContain("All Time (since Dec 1 2026)");
      if (def.supportedParams.includes("hide_projects")) {
        expect(wideSvg).toContain("profileLienThuan04");
        expect(wideSvg).not.toContain("profileLienThua…");
      }
    }

    const bentoLightAccent = renderSvg(
      allTimeData,
      parseOptions(new URLSearchParams({ theme: "bento", mode: "light", accent: "fef08a", width: "360" })),
    );
    expect(bentoLightAccent).toContain("background-color:#fef08a;color:#1b1938");

    const monokaiLight = renderSvg(
      allTimeData,
      parseOptions(new URLSearchParams({ theme: "monokai", mode: "light" })),
    );
    expect(monokaiLight).toContain("color:#b57614");
    expect(monokaiLight).not.toMatch(/[;"\s]color:#ffd866/i);
  });
});


