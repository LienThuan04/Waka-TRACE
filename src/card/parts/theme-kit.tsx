import type { CardMode, WakaCardOptions } from "@/lib/options";
import {
  buildLinearGradient,
  DEFAULT_GRADIENT_STOPS,
  isLightGradient,
  isLightHex,
} from "@/lib/waka/colors";

export interface EditorialPalette {
  surface: string;
  surfaceSoft: string;
  ink: string;
  inkMute: string;
  inkFaint: string;
  hairline: string;
  accent: string;
  pillBg: string;
  pillText: string;
  barTrack: string;
}

/** Resolve effective contrast polarity from explicit mode + custom bg/gradient luminance. */
export function resolveEffectiveMode(
  mode: CardMode,
  bg: WakaCardOptions["bg"],
  gradient: readonly string[] = [],
): CardMode {
  if (bg === "gradient") {
    const stops = gradient.length >= 2 ? gradient : DEFAULT_GRADIENT_STOPS;
    return isLightGradient(stops) ? "light" : "dark";
  }
  if (bg && bg !== "transparent") {
    return isLightHex(bg) ? "light" : "dark";
  }
  return mode;
}

/** Resolve final CSS `background` value for a card root element. */
export function resolveCardBackground(
  surface: string,
  bg: WakaCardOptions["bg"],
  gradient: readonly string[],
  angle: number,
): string {
  if (bg === "gradient") {
    const stops = gradient.length >= 2 ? gradient : DEFAULT_GRADIENT_STOPS;
    return buildLinearGradient(stops, angle);
  }
  return surface;
}

export function getEditorialPalette(
  mode: CardMode,
  customBg: WakaCardOptions["bg"],
  customAccent: string | null,
  gradient: readonly string[] = [],
): EditorialPalette {
  const effective = resolveEffectiveMode(mode, customBg, gradient);
  const surfaceValue =
    customBg === "gradient"
      ? resolveCardBackground("#1b1938", customBg, gradient, 135)
      : customBg ?? (effective === "light" ? "#ffffff" : "#1b1938");

  if (effective === "light") {
    const hasCustomSurface = Boolean(customBg);
    return {
      surface: surfaceValue,
      surfaceSoft: hasCustomSurface ? "rgba(27, 25, 56, 0.05)" : "#fafaf8",
      ink: "#292827",
      inkMute: "#64615e",
      inkFaint: "#8a8682",
      hairline: hasCustomSurface ? "rgba(27, 25, 56, 0.14)" : "#e8e4dd",
      accent: customAccent ?? "#1b1938",
      pillBg: customAccent ?? "#1b1938",
      pillText: customAccent && isLightHex(customAccent) ? "#1b1938" : "#ffffff",
      barTrack: hasCustomSurface ? "rgba(27, 25, 56, 0.12)" : "#ebe8e2",
    };
  }

  return {
    surface: surfaceValue,
    surfaceSoft: "rgba(255, 255, 255, 0.06)",
    ink: "#ffffff",
    inkMute: "rgba(255, 255, 255, 0.76)",
    inkFaint: "rgba(255, 255, 255, 0.52)",
    hairline: customBg ? "rgba(255, 255, 255, 0.18)" : "#3f3a52",
    accent: customAccent ?? "#c9b4fa",
    pillBg: customAccent ?? "#155555",
    pillText: customAccent && isLightHex(customAccent) ? "#1b1938" : "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.14)",
  };
}

/** Build a safe XML/CSS identifier fragment from arbitrary user input. */
export function safeId(prefix: string, seed: string): string {
  const slug = seed
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 24);
  return `${prefix}-${slug || "user"}`;
}

export function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(1, maxChars - 1))}…`;
}

export interface ResponsiveRangeOptions {
  reservePx?: number;
  charWidthPx?: number;
  minChars?: number;
  maxChars?: number;
}

/** Scale a time-range badge cleanly to `cardWidth`, stripping parenthetical suffixes before slicing words. */
export function formatResponsiveRangeLabel(
  label: string,
  cardWidth: number,
  options: ResponsiveRangeOptions = {},
): string {
  const clean = label.trim();
  const reservePx = options.reservePx ?? 220;
  const charWidthPx = options.charWidthPx ?? 6.4;
  const minChars = options.minChars ?? 16;
  const maxChars = options.maxChars ?? 48;
  const budget = Math.min(
    maxChars,
    Math.max(minChars, Math.floor((cardWidth - reservePx) / charWidthPx)),
  );
  if (clean.length <= budget) return clean;
  const parenMatch = clean.match(/^([^(]+?)\s*\([^)]+\)$/);
  if (parenMatch) {
    const base = parenMatch[1]!.trim();
    return base.length <= budget ? base : truncateText(base, budget);
  }
  return truncateText(clean, budget);
}

/** Inline Chrono Trace dial + rising telemetry trace emblem (zero external assets). */
export function TraceMark({
  color,
  accent,
  size = 20,
}: {
  color: string;
  accent: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, display: "block" }}
    >
      <path
        d="M11.6 3V5.8A6.2 6.2 0 1 0 17.8 12H20.6A9 9 0 1 1 11.6 3Z"
        fill={accent}
      />
      <path
        d="M7 13.5L11.3 9.2L13.7 11.6L16.7 8.6L18.4 10.3L13.7 15L11.3 12.6L8.7 15.2Z"
        fill={color}
      />
      <circle cx="19.2" cy="7.6" r="1.85" fill={color} />
    </svg>
  );
}
