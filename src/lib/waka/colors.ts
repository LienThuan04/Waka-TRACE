const LINGUIST_COLORS: Readonly<Record<string, string>> = {
  typescript: "#3178c6",
  tsx: "#3178c6",
  javascript: "#f1e05a",
  jsx: "#f1e05a",
  python: "#3572a5",
  html: "#e34c26",
  css: "#663399",
  scss: "#c6538c",
  sass: "#a53b70",
  less: "#1d365d",
  "c#": "#178600",
  csharp: "#178600",
  "c++": "#f34b7d",
  c: "#555555",
  java: "#b07219",
  go: "#00add8",
  rust: "#dea584",
  php: "#4f5d95",
  ruby: "#701516",
  swift: "#f05138",
  kotlin: "#a97bff",
  dart: "#00b4ab",
  vue: "#41b883",
  svelte: "#ff3e00",
  astro: "#ff5a03",
  sql: "#e38c00",
  plsql: "#dad8d8",
  tsql: "#e38c00",
  shell: "#89e051",
  bash: "#89e051",
  zsh: "#89e051",
  powershell: "#012456",
  json: "#292929",
  json5: "#267cb9",
  yaml: "#cb171e",
  toml: "#9c4221",
  xml: "#0060ac",
  markdown: "#083fa1",
  mdx: "#fcb32c",
  dockerfile: "#384d54",
  docker: "#384d54",
  prisma: "#2d3748",
  graphql: "#e10098",
  lua: "#000080",
  zig: "#ec915c",
  elixir: "#6e4a7e",
  erlang: "#b83998",
  haskell: "#5e5086",
  scala: "#c22d40",
  clojure: "#db5855",
  r: "#198ce7",
  julia: "#a270ba",
  perl: "#0298c3",
  "objective-c": "#438eff",
  "f#": "#b845fc",
  ocaml: "#ef7a08",
  nim: "#ffc200",
  solidity: "#aa6746",
  terraform: "#5c4ee5",
  hcl: "#844fba",
  nix: "#7e7eff",
  makefile: "#427819",
  cmake: "#da3434",
  svg: "#ff9900",
  regex: "#009688",
  ini: "#d1dbe0",
  dotenv: "#e5d559",
  "vue.js": "#41b883",
  other: "#8b949e",
};

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number): string => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Resolve a GitHub Linguist color for a language, with deterministic HSL fallback. */
export function resolveLanguageColor(name: string): string {
  const key = name.trim().toLowerCase();
  const known = LINGUIST_COLORS[key];
  if (known) return known;

  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hue = Math.abs(hash) % 360;
  return hslToHex(hue, 66, 56);
}

/** Normalize 3/6/8-digit hex strings (with optional leading `#`). */
export function normalizeHex(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const [r, g, b] = cleaned.split("");
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned) || /^[0-9a-fA-F]{8}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return null;
}

export const DEFAULT_GRADIENT_STOPS = ["#1b1938", "#6d28d9", "#155555"] as const;

function linearizeChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.x relative luminance (0..1) from the RGB channels of a hex color. */
export function getRelativeLuminance(hex: string): number {
  const norm = normalizeHex(hex);
  if (!norm) return 0;
  const r = linearizeChannel(parseInt(norm.slice(1, 3), 16));
  const g = linearizeChannel(parseInt(norm.slice(3, 5), 16));
  const b = linearizeChannel(parseInt(norm.slice(5, 7), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Perceived luminance check (opaque RGB portion) for automatic text contrast. */
export function isLightHex(hex: string): boolean {
  const norm = normalizeHex(hex);
  if (!norm) return false;
  return getRelativeLuminance(norm) > 0.36;
}

/** Average WCAG relative luminance check across gradient color stops. */
export function isLightGradient(colors: readonly string[]): boolean {
  const valid = colors.map((c) => normalizeHex(c)).filter((c): c is string => Boolean(c));
  if (valid.length === 0) return false;
  const avg = valid.reduce((sum, hex) => sum + getRelativeLuminance(hex), 0) / valid.length;
  return avg > 0.36;
}

/** Build a CSS linear-gradient string from 2+ color stops and angle in degrees. */
export function buildLinearGradient(stops: readonly string[], angle = 135): string {
  const safeStops = stops.length >= 2 ? stops : [...DEFAULT_GRADIENT_STOPS];
  const clampedAngle = Number.isFinite(angle) ? Math.round(angle) : 135;
  return `linear-gradient(${clampedAngle}deg, ${safeStops.join(", ")})`;
}

function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex) ?? "#000000";
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, Math.round(l * 100)];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

function contrastRatio(lumA: number, lumB: number): number {
  const bright = Math.max(lumA, lumB);
  const dark = Math.min(lumA, lumB);
  return (bright + 0.05) / (dark + 0.05);
}

function colorDistance(hexA: string, hexB: string): number {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db);
}

/**
 * Adjust a language swatch/progress color when it would blend into the card surface or bar track
 * (for example JSON `#292929` on dark terminals or JavaScript `#f1e05a` on its own light `wave` body).
 */
export function ensureColorContrast(
  hex: string,
  surface: string | null | undefined,
  mode: "dark" | "light",
): string {
  const normalized = normalizeHex(hex);
  if (!normalized) return hex;
  const baseHex = normalized.slice(0, 7);

  const surfaceNorm = surface ? normalizeHex(surface) : null;
  const surfaceHex = surfaceNorm
    ? surfaceNorm.slice(0, 7)
    : mode === "light"
      ? "#f6f8fa"
      : "#161b22";

  const bgLum = getRelativeLuminance(surfaceHex);
  const trackLum =
    mode === "dark" ? Math.min(0.28, bgLum + 0.025) : Math.max(0.55, bgLum - 0.11);

  const minSurfaceContrast = mode === "dark" ? 3.0 : 2.6;
  const minTrackContrast = mode === "dark" ? 2.4 : 1.9;
  const minDistance = 135;

  const passes = (candidate: string): boolean => {
    const lum = getRelativeLuminance(candidate);
    return (
      contrastRatio(lum, bgLum) >= minSurfaceContrast &&
      contrastRatio(lum, trackLum) >= minTrackContrast &&
      colorDistance(candidate, surfaceHex) >= minDistance
    );
  };

  const [r, g, b] = hexToRgb(baseHex);
  const [h, rawS, rawL] = rgbToHsl(r, g, b);
  const darkAchromatic = mode === "dark" && rawS < 8 && rawL < 25;

  if (!darkAchromatic && passes(baseHex)) {
    return baseHex;
  }

  const targetS = rawS >= 25 ? Math.max(rawS, 55) : rawS;
  if (mode === "dark") {
    const startL = darkAchromatic ? 72 : Math.max(rawL + 2, 24);
    for (let l = startL; l <= 92; l += 2) {
      const candidate = hslToHex(h, targetS, l);
      if (passes(candidate)) return candidate;
    }
    return "#f0f6fc";
  }

  const startL = Math.min(rawL - 2, 78);
  for (let l = startL; l >= 14; l -= 2) {
    const candidate = hslToHex(h, targetS, l);
    if (passes(candidate)) return candidate;
  }
  return "#1b1938";
}
