export const CHART_STYLES = [
  "bar",
  "stacked",
  "blocks",
  "pills",
  "ring",
  "dots",
] as const;
export type ChartStyle = (typeof CHART_STYLES)[number];

export const LANG_ICONS = ["dot", "svg"] as const;
export type LangIconStyle = (typeof LANG_ICONS)[number];

export const PATTERNS = [
  "none",
  "dots",
  "grid",
  "grid_glow",
  "blueprint",
  "crosshatch",
  "diagonal",
  "hex",
  "circuit",
  "waves",
  "aurora",
  "spotlight",
  "horizon",
  "mesh",
] as const;
export type PatternStyle = (typeof PATTERNS)[number];

export const GEOMETRIC_PATTERNS: readonly PatternStyle[] = [
  "dots",
  "grid",
  "grid_glow",
  "blueprint",
  "crosshatch",
  "diagonal",
  "hex",
  "circuit",
  "waves",
];

export const GRADIENT_PATTERNS: readonly PatternStyle[] = [
  "grid_glow",
  "aurora",
  "spotlight",
  "horizon",
  "mesh",
];

export const ATMOSPHERIC_ONLY_PATTERNS: readonly PatternStyle[] = [
  "aurora",
  "spotlight",
  "horizon",
  "mesh",
];

export const BORDERS = [
  "subtle",
  "none",
  "accent",
  "gradient",
  "glow",
  "dashed",
] as const;
export type BorderStyle = (typeof BORDERS)[number];

export const FONTS = [
  "default",
  "rounded",
  "mono",
  "serif",
  "condensed",
] as const;
export type FontStyle = (typeof FONTS)[number];

export const FONT_STACKS: Readonly<Record<FontStyle, string>> = {
  default:
    'var(--font-inter), "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  rounded:
    '"SF Pro Rounded", "Nunito", "Quicksand", "Segoe UI", system-ui, sans-serif',
  mono:
    'ui-monospace, "SFMono-Regular", "Cascadia Code", Menlo, Consolas, monospace',
  serif: 'Georgia, "Times New Roman", Cambria, serif',
  condensed:
    '"Bahnschrift", "Roboto Condensed", "Arial Narrow", system-ui, sans-serif',
};
