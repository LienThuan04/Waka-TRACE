import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DOMParser } from "@xmldom/xmldom";
import { getTheme, THEME_NAMES, THEME_WIDTHS } from "../src/card/theme-registry";
import type { CardError } from "../src/card/types";
import { parseOptions } from "../src/lib/options";
import { BORDERS, CHART_STYLES, FONTS, PATTERNS } from "../src/lib/style-options";
import { renderSvg } from "../src/lib/svg/render";
import { createFallbackCardData, normalizeStats } from "../src/lib/waka/normalize";
import type { RawWakaStatsData } from "../src/lib/waka/schema";

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT_DIR = path.join(ROOT_DIR, "public", "examples");

export interface ExampleEntry {
  relPath: string;
  label: string;
  theme: string;
  mode: "dark" | "light";
  width: number;
  height: number;
  bytes: number;
  sha256: string;
  svg: string;
}

export interface ExamplesManifest {
  count: number;
  entries: Array<Omit<ExampleEntry, "svg">>;
}

function loadActiveFixture(): RawWakaStatsData {
  const rawPath = path.join(ROOT_DIR, "tests", "fixtures", "wakatime-active.json");
  const parsed = JSON.parse(readFileSync(rawPath, "utf8")) as { data: RawWakaStatsData };
  return parsed.data;
}

function validateSvg(svg: string, relPath: string): void {
  if (!svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
    throw new Error(`Missing XML declaration in ${relPath}`);
  }
  const withoutXmlns = svg
    .replaceAll('xmlns="http://www.w3.org/2000/svg"', "")
    .replaceAll('xmlns="http://www.w3.org/1999/xhtml"', "");
  if (/https?:\/\//i.test(withoutXmlns)) {
    throw new Error(`Unexpected external URL in ${relPath}`);
  }
  const bytes = Buffer.byteLength(svg, "utf8");
  if (bytes >= 100_000) {
    throw new Error(`SVG ${relPath} exceeded 100 KB (${bytes} bytes)`);
  }

  const errors: string[] = [];
  const doc = new DOMParser({
    onError: (_lvl, msg) => errors.push(msg),
  }).parseFromString(svg, "image/svg+xml");

  if (errors.length > 0 || doc.documentElement?.tagName !== "svg") {
    throw new Error(`Invalid SVG XML in ${relPath}: ${errors.join("; ")}`);
  }
}

export function generateAllExamples(): {
  entries: ExampleEntry[];
  manifest: ExamplesManifest;
} {
  const activeRaw = loadActiveFixture();
  const activeData = normalizeStats(activeRaw, {
    username: "66e506fe-4593-425e-9957-fefffdd20a83",
    displayName: "LianHarman",
    source: "wakatime",
    requestedRange: "auto",
    maxLangs: 5,
    maxProjects: 3,
    hideOther: true,
  });

  const jsHeavyData = normalizeStats(
    {
      ...activeRaw,
      languages: [
        { name: "JavaScript", total_seconds: 72000, percent: 72, text: "20 hrs" },
        { name: "TypeScript", total_seconds: 18000, percent: 18, text: "5 hrs" },
        { name: "CSS", total_seconds: 10000, percent: 10, text: "2 hrs 46 mins" },
      ],
    },
    {
      username: "66e506fe-4593-425e-9957-fefffdd20a83",
      displayName: "LianHarman",
      source: "wakatime",
      requestedRange: "auto",
      maxLangs: 5,
      maxProjects: 3,
      hideOther: true,
    },
  );

  const fallbackData = createFallbackCardData(
    "66e506fe-4593-425e-9957-fefffdd20a83",
    "LianHarman",
    "wakatime",
    "auto",
  );

  const entries: ExampleEntry[] = [];

  const addSpec = (
    relPath: string,
    label: string,
    query: Record<string, string>,
    data = activeData,
    error?: CardError,
  ) => {
    const options = parseOptions(new URLSearchParams(query));
    const themeDef = getTheme(options.theme);
    const size = themeDef.measure(data, options, error);
    const svg = renderSvg(data, options, error);
    validateSvg(svg, relPath);
    const bytes = Buffer.byteLength(svg, "utf8");
    const sha256 = createHash("sha256").update(svg, "utf8").digest("hex");

    entries.push({
      relPath,
      label,
      theme: themeDef.name,
      mode: options.mode,
      width: size.width,
      height: size.height,
      bytes,
      sha256,
      svg,
    });
  };

  for (const themeName of THEME_NAMES) {
    const width = String(THEME_WIDTHS[themeName].default);
    for (const mode of ["dark", "light"] as const) {
      addSpec(`${themeName}-${mode}.svg`, `${themeName} · ${mode}`, {
        theme: themeName,
        mode,
        width,
        display_name: "LianHarman",
      });
    }
  }

  addSpec(
    "editorial-empty-dark.svg",
    "editorial · empty state",
    { theme: "editorial", mode: "dark" },
    fallbackData,
    {
      status: "empty",
      title: "No public coding activity yet",
      message:
        "Public stats aggregate completed days in your configured range. Keep coding in your IDE — cards update once WakaTime publishes the window.",
    },
  );

  addSpec(
    "editorial-private-dark.svg",
    "editorial · private state",
    { theme: "editorial", mode: "dark" },
    fallbackData,
    {
      status: "private",
      title: "Profile stats are private",
      message:
        'Enable "Display code time publicly" and "Display languages, editors, os, categories publicly" in WakaTime Profile Settings.',
    },
  );

  addSpec(
    "editorial-projects-dark.svg",
    "editorial · with projects",
    { theme: "editorial", mode: "dark", hide_projects: "false" },
  );

  addSpec(
    "wave-js-contrast-dark.svg",
    "wave · bright language contrast",
    { theme: "wave", mode: "dark" },
    jsHeavyData,
  );

  for (const chartStyle of CHART_STYLES) {
    addSpec(`styles/chart-${chartStyle}.svg`, `chart_style=${chartStyle}`, {
      theme: "editorial",
      mode: "dark",
      chart_style: chartStyle,
    });
  }

  addSpec("styles/lang-icon-svg.svg", "lang_icon=svg", {
    theme: "editorial",
    mode: "dark",
    lang_icon: "svg",
  });

  for (const pattern of PATTERNS) {
    addSpec(`styles/pattern-${pattern}.svg`, `pattern=${pattern}`, {
      theme: "editorial",
      mode: "dark",
      pattern,
    });
  }

  for (const border of BORDERS) {
    addSpec(`styles/border-${border}.svg`, `border=${border}`, {
      theme: "editorial",
      mode: "dark",
      border,
    });
  }

  for (const font of FONTS) {
    addSpec(`styles/font-${font}.svg`, `font=${font}`, {
      theme: "editorial",
      mode: "dark",
      font,
    });
  }

  entries.sort((a, b) => a.relPath.localeCompare(b.relPath));

  const manifest: ExamplesManifest = {
    count: entries.length,
    entries: entries.map((entry) => ({
      relPath: entry.relPath,
      label: entry.label,
      theme: entry.theme,
      mode: entry.mode,
      width: entry.width,
      height: entry.height,
      bytes: entry.bytes,
      sha256: entry.sha256,
    })),
  };

  return { entries, manifest };
}

function buildGalleryHtml(entries: readonly ExampleEntry[]): string {
  const cards = entries
    .map(
      (entry) => `<figure style="margin:0;padding:16px;background:#ffffff;border:1px solid #e8e4dd;border-radius:12px;">
  <img src="./${entry.relPath}" alt="${entry.label}" style="max-width:100%;height:auto;display:block;" />
  <figcaption style="margin-top:10px;font-size:13px;color:#292827;">
    <strong>${entry.label}</strong> · ${entry.width}×${entry.height}px · ${(entry.bytes / 1024).toFixed(1)} KB
  </figcaption>
</figure>`,
    )
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Waka-TRACE Offline SVG Gallery</title>
</head>
<body style="margin:0;padding:32px;background:#fafaf8;color:#292827;font-family:system-ui,-apple-system,sans-serif;">
  <h1 style="margin:0 0 8px;color:#1b1938;">Waka-TRACE Offline SVG Gallery (${entries.length} examples)</h1>
  <p style="margin:0 0 24px;color:#73706d;">Deterministic offline snapshots across all ${THEME_NAMES.length} themes, ${PATTERNS.length} PatternCraft patterns, and style axes.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:20px;">
    ${cards}
  </div>
</body>
</html>
`;
}

export function writeAllExamples(outDir = OUTPUT_DIR): ExamplesManifest {
  const { entries, manifest } = generateAllExamples();
  mkdirSync(path.join(outDir, "styles"), { recursive: true });

  for (const entry of entries) {
    const dest = path.join(outDir, entry.relPath);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, entry.svg, "utf8");
  }

  writeFileSync(path.join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  writeFileSync(path.join(outDir, "index.html"), buildGalleryHtml(entries), "utf8");
  return manifest;
}

const isCli =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isCli) {
  const manifest = writeAllExamples();
  console.log(`Generated ${manifest.count} offline SVG examples into public/examples/`);
}
