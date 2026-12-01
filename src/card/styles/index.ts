import type { EditorialPalette } from "@/card/parts/theme-kit";
import { DEFAULT_OPTIONS, type OptionName, type WakaCardOptions } from "@/lib/options";
import { FONT_STACKS } from "@/lib/style-options";
import { DEFAULT_GRADIENT_STOPS } from "@/lib/waka/colors";

export const allStyleParams: readonly OptionName[] = [
  "chart_style",
  "lang_icon",
  "pattern",
  "pattern_color",
  "pattern_opacity",
  "pattern_scale",
  "border",
  "font",
  "gradient",
  "gradient_angle",
];

export const surfaceStyleParams: readonly OptionName[] = [
  "pattern",
  "pattern_color",
  "pattern_opacity",
  "pattern_scale",
  "border",
  "font",
  "gradient",
  "gradient_angle",
];

export function resolveGradientStops(
  options: WakaCardOptions,
  palette: EditorialPalette,
): string[] {
  if (options.gradient.length >= 2) {
    return options.gradient;
  }
  return [palette.accent, DEFAULT_GRADIENT_STOPS[1], DEFAULT_GRADIENT_STOPS[2]];
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace(/^#/, "");
  if (clean.length < 6) {
    return `rgba(201, 180, 250, ${alpha.toFixed(3)})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

/** Scale 5–100 user opacity into a clean CSS wash alpha while keeping defaults balanced. */
export function resolvePatternWashAlpha(opacityPct: number, baseFactor: number): number {
  const normalized = Math.max(0.05, Math.min(1, opacityPct / 20));
  return Math.min(0.85, Math.max(0.03, baseFactor * normalized));
}

export interface ResolvedCardStyle {
  options: WakaCardOptions;
  fontStack: string;
  borderCss: string;
  rootClass: string;
  css: string;
}

export function cardStyle(
  raw: WakaCardOptions,
  supportedParams: readonly OptionName[],
  palette: EditorialPalette,
  overrideDefaultFont?: string,
): ResolvedCardStyle {
  const allow = new Set<OptionName>(supportedParams);

  const options: WakaCardOptions = {
    ...raw,
    chart_style: allow.has("chart_style") ? raw.chart_style : DEFAULT_OPTIONS.chart_style,
    lang_icon: allow.has("lang_icon") ? raw.lang_icon : DEFAULT_OPTIONS.lang_icon,
    pattern: allow.has("pattern") ? raw.pattern : DEFAULT_OPTIONS.pattern,
    pattern_color: allow.has("pattern_color") ? raw.pattern_color : DEFAULT_OPTIONS.pattern_color,
    pattern_opacity: allow.has("pattern_opacity")
      ? raw.pattern_opacity
      : DEFAULT_OPTIONS.pattern_opacity,
    pattern_scale: allow.has("pattern_scale") ? raw.pattern_scale : DEFAULT_OPTIONS.pattern_scale,
    border: allow.has("border") ? raw.border : DEFAULT_OPTIONS.border,
    font: allow.has("font") ? raw.font : DEFAULT_OPTIONS.font,
  };

  const fontStack =
    options.font === "default" && overrideDefaultFont
      ? overrideDefaultFont
      : FONT_STACKS[options.font];

  let borderCss = `1px solid ${palette.hairline}`;
  if (options.border === "none" || options.border === "gradient") {
    borderCss = "1px solid transparent";
  } else if (options.border === "accent" || options.border === "glow") {
    borderCss = `1px solid ${palette.accent}`;
  } else if (options.border === "dashed") {
    borderCss = `1px dashed ${palette.accent}`;
  }

  const classes = ["wt-root", `wt-font-${options.font}`, `wt-border-${options.border}`];
  if (options.pattern !== "none") classes.push(`wt-pt-${options.pattern}`);

  const cssRules: string[] = [
    `.wt-root { position: relative; overflow: hidden; isolation: isolate; box-sizing: border-box; font-family: ${fontStack}; -webkit-font-smoothing: antialiased; }`,
    `.wt-root *, .wt-root *::before, .wt-root *::after { box-sizing: border-box; }`,
    `.wt-style-bg { position: absolute; inset: 0; z-index: 0; pointer-events: none; }`,
    `.wt-style-border { position: absolute; inset: 0; z-index: 4; pointer-events: none; }`,
    `.wt-content-layer { position: relative; z-index: 2; }`,
  ];

  const gradStops = resolveGradientStops(options, palette);
  const stop0 = options.pattern_color ?? gradStops[0] ?? "#c9b4fa";
  const stop1 = gradStops[1] ?? "#3f2b96";
  const stop2 = gradStops[gradStops.length - 1] ?? "#155555";

  if (options.pattern === "aurora") {
    const a1 = hexToRgba(stop0, resolvePatternWashAlpha(options.pattern_opacity, 0.24));
    const a2 = hexToRgba(stop1, resolvePatternWashAlpha(options.pattern_opacity, 0.16));
    const a3 = hexToRgba(stop2, resolvePatternWashAlpha(options.pattern_opacity, 0.22));
    cssRules.push(
      `.wt-pt-aurora-wash { background: radial-gradient(circle at 18% 12%, ${a1}, transparent 46%), radial-gradient(circle at 52% 48%, ${a2}, transparent 54%), radial-gradient(circle at 86% 84%, ${a3}, transparent 48%); }`,
    );
  } else if (options.pattern === "spotlight") {
    const topBeam = hexToRgba(stop0, resolvePatternWashAlpha(options.pattern_opacity, 0.3));
    const subGlow = hexToRgba(stop2, resolvePatternWashAlpha(options.pattern_opacity, 0.14));
    cssRules.push(
      `.wt-pt-spotlight-wash { background: radial-gradient(ellipse 85% 58% at 50% -6%, ${topBeam}, transparent 68%), radial-gradient(circle at 50% 105%, ${subGlow}, transparent 55%); }`,
    );
  } else if (options.pattern === "horizon") {
    const horizonRim = hexToRgba(stop0, resolvePatternWashAlpha(options.pattern_opacity, 0.34));
    const upperMist = hexToRgba(stop2, resolvePatternWashAlpha(options.pattern_opacity, 0.14));
    cssRules.push(
      `.wt-pt-horizon-wash { background: radial-gradient(ellipse 115% 65% at 50% 108%, ${horizonRim}, transparent 68%), radial-gradient(circle at 14% 12%, ${upperMist}, transparent 48%); }`,
    );
  } else if (options.pattern === "mesh") {
    const m1 = hexToRgba(stop0, resolvePatternWashAlpha(options.pattern_opacity, 0.28));
    const m2 = hexToRgba(stop1, resolvePatternWashAlpha(options.pattern_opacity, 0.24));
    const m3 = hexToRgba(stop2, resolvePatternWashAlpha(options.pattern_opacity, 0.26));
    const m4 = hexToRgba(
      gradStops[Math.min(1, gradStops.length - 1)] ?? stop0,
      resolvePatternWashAlpha(options.pattern_opacity, 0.18),
    );
    cssRules.push(
      `.wt-pt-mesh-wash { background: radial-gradient(circle at 12% 14%, ${m1}, transparent 48%), radial-gradient(circle at 88% 18%, ${m2}, transparent 46%), radial-gradient(circle at 82% 90%, ${m3}, transparent 50%), radial-gradient(circle at 16% 88%, ${m4}, transparent 46%); }`,
    );
  } else if (options.pattern === "grid_glow") {
    const g1 = hexToRgba(stop0, resolvePatternWashAlpha(options.pattern_opacity, 0.26));
    const g2 = hexToRgba(stop2, resolvePatternWashAlpha(options.pattern_opacity, 0.16));
    cssRules.push(
      `.wt-pt-grid_glow-wash { position: absolute; inset: 0; background: radial-gradient(circle 280px at 85% 15%, ${g1}, transparent 72%), radial-gradient(circle 220px at 14% 86%, ${g2}, transparent 72%); }`,
    );
  }

  if (options.border === "glow") {
    const glowColor = hexToRgba(gradStops[0] ?? palette.accent, 0.34);
    cssRules.push(
      `.wt-border-glow-ring { box-shadow: inset 0 0 18px ${glowColor}; border-radius: inherit; }`,
    );
  }

  if (options.animated) {
    cssRules.push(`
@keyframes wtGrow {
  from { transform: scaleX(0); transform-origin: left center; }
  to { transform: scaleX(1); transform-origin: left center; }
}
@media (prefers-reduced-motion: no-preference) {
  .wt-bar-animated {
    animation: wtGrow 550ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
}`);
  }

  return {
    options,
    fontStack,
    borderCss,
    rootClass: classes.join(" "),
    css: cssRules.join("\n"),
  };
}
