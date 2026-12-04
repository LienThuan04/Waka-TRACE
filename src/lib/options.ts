import {
  BORDERS,
  CHART_STYLES,
  FONTS,
  LANG_ICONS,
  PATTERNS,
  type BorderStyle,
  type ChartStyle,
  type FontStyle,
  type LangIconStyle,
  type PatternStyle,
} from "./style-options";
import { normalizeHex } from "./waka/colors";
import type { WakaRange, WakaSource } from "./waka/types";

export const THEME_CHOICES = [
  "editorial",
  "bento",
  "terminal",
  "glass",
  "wave",
  "compact",
  "neon",
  "badge",
  "mesh",
  "blueprint",
  "github",
  "tokyo_night",
  "dracula",
  "catppuccin",
  "nord",
  "gruvbox",
  "monokai",
  "one_dark",
] as const;
export type CardThemeName = (typeof THEME_CHOICES)[number];

export const MODE_CHOICES = ["dark", "light"] as const;
export type CardMode = (typeof MODE_CHOICES)[number];

export const SOURCE_CHOICES: readonly WakaSource[] = ["wakatime", "wakapi"];
export const RANGE_CHOICES: readonly WakaRange[] = [
  "auto",
  "last_7_days",
  "last_30_days",
  "last_6_months",
  "last_year",
  "all_time",
  "today",
];

/** Return WakaTime/Wakapi time ranges accessible for the given provider and owner key state. */
export function getAvailableRanges(
  source: WakaSource,
  isOwnerWithApiKey: boolean,
): readonly WakaRange[] {
  if (source === "wakatime" && isOwnerWithApiKey) {
    return RANGE_CHOICES;
  }
  return RANGE_CHOICES.filter((r) => r !== "today");
}

export const OPTION_NAMES = [
  "theme",
  "mode",
  "range",
  "source",
  "accent",
  "bg",
  "gradient",
  "gradient_angle",
  "radius",
  "width",
  "animated",
  "chart_style",
  "lang_icon",
  "pattern",
  "pattern_color",
  "pattern_opacity",
  "pattern_scale",
  "border",
  "font",
  "max_langs",
  "max_projects",
  "title",
  "display_name",
  "hide_total",
  "hide_daily_avg",
  "hide_best_day",
  "hide_langs",
  "hide_editors",
  "hide_os",
  "hide_projects",
  "hide_categories",
  "hide_header",
  "hide_percent",
  "hide_other",
] as const;

export type OptionName = (typeof OPTION_NAMES)[number];

export interface WakaCardOptions {
  theme: string;
  mode: CardMode;
  range: WakaRange;
  source: WakaSource;
  accent: string | null;
  bg: string | "transparent" | "gradient" | null;
  gradient: string[];
  gradient_angle: number;
  radius: number;
  width: number;
  animated: boolean;
  chart_style: ChartStyle;
  lang_icon: LangIconStyle;
  pattern: PatternStyle;
  pattern_color: string | null;
  pattern_opacity: number;
  pattern_scale: number;
  border: BorderStyle;
  font: FontStyle;
  max_langs: number;
  max_projects: number;
  title: string | null;
  display_name: string | null;
  hide_total: boolean;
  hide_daily_avg: boolean;
  hide_best_day: boolean;
  hide_langs: boolean;
  hide_editors: boolean;
  hide_os: boolean;
  hide_projects: boolean;
  hide_categories: boolean;
  hide_header: boolean;
  hide_percent: boolean;
  hide_other: boolean;
}

export const DEFAULT_OPTIONS: WakaCardOptions = {
  theme: "editorial",
  mode: "dark",
  range: "auto",
  source: "wakatime",
  accent: null,
  bg: null,
  gradient: [],
  gradient_angle: 135,
  radius: 16,
  width: 460,
  animated: true,
  chart_style: "bar",
  lang_icon: "dot",
  pattern: "none",
  pattern_color: null,
  pattern_opacity: 20,
  pattern_scale: 100,
  border: "subtle",
  font: "default",
  max_langs: 5,
  max_projects: 3,
  title: null,
  display_name: null,
  hide_total: false,
  hide_daily_avg: false,
  hide_best_day: false,
  hide_langs: false,
  hide_editors: false,
  hide_os: false,
  hide_projects: true,
  hide_categories: true,
  hide_header: false,
  hide_percent: false,
  hide_other: false,
};

export type QueryInput =
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

function readFirst(input: QueryInput, key: string): string | undefined {
  if (input instanceof URLSearchParams) {
    const val = input.get(key);
    return val === null ? undefined : val;
  }
  const raw = input[key];
  if (Array.isArray(raw)) return raw[0];
  return raw;
}

function parseEnum<T extends string>(
  raw: string | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  if (!raw) return fallback;
  const normalized = raw.trim().toLowerCase() as T;
  return allowed.includes(normalized) ? normalized : fallback;
}

function parseBoolean(raw: string | undefined, fallback: boolean): boolean {
  if (raw === undefined) return fallback;
  const cleaned = raw.trim();
  if (cleaned === "true") return true;
  if (cleaned === "false") return false;
  return fallback;
}

function parseClampedInt(
  raw: string | undefined,
  min: number,
  max: number,
  fallback: number,
): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const num = Number(raw.trim());
  if (!Number.isFinite(num)) return fallback;
  const rounded = Math.round(num);
  return Math.min(max, Math.max(min, rounded));
}

function parseBoundedText(raw: string | undefined, maxLen: number): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function parseBg(raw: string | undefined): string | "transparent" | "gradient" | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === "transparent") return "transparent";
  if (cleaned === "gradient") return "gradient";
  return normalizeHex(cleaned);
}

function parseGradient(raw: string | undefined): string[] {
  if (!raw) return [];
  const stops = raw
    .split(/[-,]/)
    .map((part) => normalizeHex(part))
    .filter((hex): hex is string => Boolean(hex))
    .slice(0, 4);
  return stops.length >= 2 ? stops : [];
}

const THEME_480_SET: ReadonlySet<string> = new Set([
  "bento",
  "terminal",
  "blueprint",
  "github",
  "tokyo_night",
  "dracula",
  "catppuccin",
  "nord",
  "gruvbox",
  "monokai",
  "one_dark",
]);

export function getThemeDefaultWidth(themeName: string): number {
  return THEME_480_SET.has(themeName) ? 480 : DEFAULT_OPTIONS.width;
}

/** Parse query parameters into a safe, clamped `WakaCardOptions` object. */
export function parseOptions(input: QueryInput): WakaCardOptions {
  const themeRaw = readFirst(input, "theme");
  const theme =
    themeRaw && /^[a-z0-9_-]{1,32}$/i.test(themeRaw.trim())
      ? themeRaw.trim().toLowerCase()
      : DEFAULT_OPTIONS.theme;
  const defaultWidth = getThemeDefaultWidth(theme);

  return {
    theme,
    mode: parseEnum(readFirst(input, "mode"), MODE_CHOICES, DEFAULT_OPTIONS.mode),
    range: parseEnum(readFirst(input, "range"), RANGE_CHOICES, DEFAULT_OPTIONS.range),
    source: parseEnum(readFirst(input, "source"), SOURCE_CHOICES, DEFAULT_OPTIONS.source),
    accent: normalizeHex(readFirst(input, "accent")),
    bg: parseBg(readFirst(input, "bg")),
    gradient: parseGradient(readFirst(input, "gradient")),
    gradient_angle: parseClampedInt(
      readFirst(input, "gradient_angle"),
      0,
      360,
      DEFAULT_OPTIONS.gradient_angle,
    ),
    radius: parseClampedInt(readFirst(input, "radius"), 0, 48, DEFAULT_OPTIONS.radius),
    width: parseClampedInt(readFirst(input, "width"), 300, 900, defaultWidth),
    animated: parseBoolean(readFirst(input, "animated"), DEFAULT_OPTIONS.animated),
    chart_style: parseEnum(
      readFirst(input, "chart_style"),
      CHART_STYLES,
      DEFAULT_OPTIONS.chart_style,
    ),
    lang_icon: parseEnum(
      readFirst(input, "lang_icon"),
      LANG_ICONS,
      DEFAULT_OPTIONS.lang_icon,
    ),
    pattern: parseEnum(readFirst(input, "pattern"), PATTERNS, DEFAULT_OPTIONS.pattern),
    pattern_color: normalizeHex(readFirst(input, "pattern_color")),
    pattern_opacity: parseClampedInt(
      readFirst(input, "pattern_opacity"),
      5,
      100,
      DEFAULT_OPTIONS.pattern_opacity,
    ),
    pattern_scale: parseClampedInt(
      readFirst(input, "pattern_scale"),
      50,
      200,
      DEFAULT_OPTIONS.pattern_scale,
    ),
    border: parseEnum(readFirst(input, "border"), BORDERS, DEFAULT_OPTIONS.border),
    font: parseEnum(readFirst(input, "font"), FONTS, DEFAULT_OPTIONS.font),
    max_langs: parseClampedInt(readFirst(input, "max_langs"), 1, 8, DEFAULT_OPTIONS.max_langs),
    max_projects: parseClampedInt(
      readFirst(input, "max_projects"),
      1,
      5,
      DEFAULT_OPTIONS.max_projects,
    ),
    title: parseBoundedText(readFirst(input, "title"), 60),
    display_name: parseBoundedText(readFirst(input, "display_name"), 48),
    hide_total: parseBoolean(readFirst(input, "hide_total"), DEFAULT_OPTIONS.hide_total),
    hide_daily_avg: parseBoolean(
      readFirst(input, "hide_daily_avg"),
      DEFAULT_OPTIONS.hide_daily_avg,
    ),
    hide_best_day: parseBoolean(
      readFirst(input, "hide_best_day"),
      DEFAULT_OPTIONS.hide_best_day,
    ),
    hide_langs: parseBoolean(readFirst(input, "hide_langs"), DEFAULT_OPTIONS.hide_langs),
    hide_editors: parseBoolean(readFirst(input, "hide_editors"), DEFAULT_OPTIONS.hide_editors),
    hide_os: parseBoolean(readFirst(input, "hide_os"), DEFAULT_OPTIONS.hide_os),
    hide_projects: parseBoolean(readFirst(input, "hide_projects"), DEFAULT_OPTIONS.hide_projects),
    hide_categories: parseBoolean(
      readFirst(input, "hide_categories"),
      DEFAULT_OPTIONS.hide_categories,
    ),
    hide_header: parseBoolean(readFirst(input, "hide_header"), DEFAULT_OPTIONS.hide_header),
    hide_percent: parseBoolean(readFirst(input, "hide_percent"), DEFAULT_OPTIONS.hide_percent),
    hide_other: parseBoolean(readFirst(input, "hide_other"), DEFAULT_OPTIONS.hide_other),
  };
}
