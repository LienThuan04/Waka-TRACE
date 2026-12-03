import {
  resolveEffectiveMode,
  safeId,
  type EditorialPalette,
} from "@/card/parts/theme-kit";
import { hexToRgba, resolveGradientStops } from "@/card/styles";
import type { WakaCardOptions } from "@/lib/options";
import { ATMOSPHERIC_ONLY_PATTERNS, type PatternStyle } from "@/lib/style-options";

export interface StyleLayersProps {
  options: WakaCardOptions;
  palette: EditorialPalette;
  width: number;
  height: number;
  seed: string;
}

const SOFT_FADE_MASK_PATTERNS = new Set<PatternStyle>([
  "dots",
  "grid",
  "grid_glow",
  "blueprint",
  "hex",
  "circuit",
]);

function angleToSvgCoords(angleDeg: number): {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
} {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const dx = Math.cos(rad) * 50;
  const dy = Math.sin(rad) * 50;
  return {
    x1: `${Math.round(50 - dx)}%`,
    y1: `${Math.round(50 - dy)}%`,
    x2: `${Math.round(50 + dx)}%`,
    y2: `${Math.round(50 + dy)}%`,
  };
}

function renderPatternDef(
  pattern: PatternStyle,
  ptId: string,
  transform: string | undefined,
  strokePrimary: string,
  strokeSecondary: string,
) {
  switch (pattern) {
    case "dots":
      return (
        <pattern
          id={ptId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <circle cx="4" cy="4" r="1.4" fill={strokePrimary} />
          <circle cx="12" cy="12" r="0.95" fill={strokeSecondary} />
        </pattern>
      );
    case "grid":
      return (
        <pattern
          id={ptId}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 23.5 0 L 0.5 0 0.5 23.5"
            fill="none"
            stroke={strokePrimary}
            strokeWidth="1"
          />
          <circle cx="0.5" cy="0.5" r="1.2" fill={strokeSecondary} />
        </pattern>
      );
    case "grid_glow":
      return (
        <pattern
          id={ptId}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 23.5 0 L 0.5 0 0.5 23.5"
            fill="none"
            stroke={strokePrimary}
            strokeWidth="1.05"
          />
          <circle cx="0.5" cy="0.5" r="1.45" fill={strokePrimary} />
          <circle cx="12.5" cy="12.5" r="0.85" fill={strokeSecondary} />
        </pattern>
      );
    case "blueprint":
      return (
        <pattern
          id={ptId}
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 10 0 V 40 M 20 0 V 40 M 30 0 V 40 M 0 10 H 40 M 0 20 H 40 M 0 30 H 40"
            fill="none"
            stroke={strokeSecondary}
            strokeWidth="0.75"
          />
          <path
            d="M 39.5 0 L 0.5 0 0.5 39.5"
            fill="none"
            stroke={strokePrimary}
            strokeWidth="1.15"
          />
          <path
            d="M 17.5 20 H 22.5 M 20 17.5 V 22.5"
            fill="none"
            stroke={strokePrimary}
            strokeWidth="0.95"
            strokeLinecap="round"
          />
        </pattern>
      );
    case "crosshatch":
      return (
        <pattern
          id={ptId}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 10 0 V 20 M 0 10 H 20"
            fill="none"
            stroke={strokeSecondary}
            strokeWidth="0.65"
            strokeDasharray="2 2"
          />
          <path
            d="M 10 6.5 V 13.5 M 6.5 10 H 13.5"
            fill="none"
            stroke={strokePrimary}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="0.5" cy="0.5" r="0.9" fill={strokeSecondary} />
        </pattern>
      );
    case "diagonal":
      return (
        <pattern
          id={ptId}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <line x1="3.5" y1="0" x2="3.5" y2="14" stroke={strokePrimary} strokeWidth="1.35" />
          <line
            x1="10.5"
            y1="0"
            x2="10.5"
            y2="14"
            stroke={strokeSecondary}
            strokeWidth="0.8"
            strokeDasharray="3 2"
          />
        </pattern>
      );
    case "hex":
      return (
        <pattern
          id={ptId}
          width="28"
          height="48"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 14 0 L 28 8 L 28 24 L 14 32 L 0 24 L 0 8 Z M 14 32 L 14 48"
            stroke={strokePrimary}
            strokeWidth="1.05"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="14" cy="16" r="1.2" fill={strokeSecondary} />
          <circle cx="0" cy="40" r="1.2" fill={strokeSecondary} />
          <circle cx="28" cy="40" r="1.2" fill={strokeSecondary} />
        </pattern>
      );
    case "circuit":
      return (
        <pattern
          id={ptId}
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 0 12 H 12 L 20 20 H 34 M 24 0 V 8 L 32 16 V 36 L 40 44 H 48 M 6 36 H 18 L 26 44 H 32"
            stroke={strokePrimary}
            strokeWidth="1.15"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 0 26 H 10 L 16 32 V 48 M 38 0 V 12 L 44 18 H 48"
            stroke={strokeSecondary}
            strokeWidth="0.85"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="34"
            cy="20"
            r="2.1"
            fill="none"
            stroke={strokePrimary}
            strokeWidth="1.05"
          />
          <circle
            cx="6"
            cy="36"
            r="2.1"
            fill="none"
            stroke={strokePrimary}
            strokeWidth="1.05"
          />
          <circle cx="12" cy="12" r="1.4" fill={strokePrimary} />
          <circle cx="32" cy="36" r="1.4" fill={strokePrimary} />
        </pattern>
      );
    case "waves":
      return (
        <pattern
          id={ptId}
          width="48"
          height="20"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 0 10 C 12 2, 12 2, 24 10 C 36 18, 36 18, 48 10"
            stroke={strokePrimary}
            strokeWidth="1.25"
            fill="none"
          />
          <path
            d="M 0 16 C 12 10, 12 10, 24 16 C 36 22, 36 22, 48 16"
            stroke={strokeSecondary}
            strokeWidth="0.9"
            fill="none"
          />
        </pattern>
      );
    default:
      return null;
  }
}

export function StyleLayers({
  options,
  palette,
  width,
  height,
  seed,
}: StyleLayersProps) {
  const ptId = safeId(`wt-pt-${options.pattern}`, seed);
  const maskId = safeId(`wt-ptm-${options.pattern}`, seed);
  const maskGradId = safeId(`wt-ptmg-${options.pattern}`, seed);
  const gradId = safeId(`wt-bd-${options.border}`, seed);

  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const strokeAlpha = Math.min(0.88, Math.max(0.05, (options.pattern_opacity / 100) * 0.68));
  const secondaryAlpha = Math.max(0.025, strokeAlpha * 0.56);
  const accentTintedPatterns = new Set<PatternStyle>([
    "grid_glow",
    "blueprint",
    "crosshatch",
    "hex",
    "circuit",
    "waves",
  ]);
  const defaultTintHex =
    accentTintedPatterns.has(options.pattern) && /^#[0-9a-f]{6}$/i.test(palette.accent)
      ? palette.accent
      : null;
  const fallbackRgb = effectiveMode === "dark" ? "255, 255, 255" : "27, 25, 56";
  const resolvedPatternHex = options.pattern_color ?? defaultTintHex;

  const strokePrimary = resolvedPatternHex
    ? hexToRgba(resolvedPatternHex, strokeAlpha)
    : `rgba(${fallbackRgb}, ${strokeAlpha.toFixed(3)})`;
  const strokeSecondary = resolvedPatternHex
    ? hexToRgba(resolvedPatternHex, secondaryAlpha)
    : `rgba(${fallbackRgb}, ${secondaryAlpha.toFixed(3)})`;

  const scale = Number((options.pattern_scale / 100).toFixed(2));
  const patternTransform =
    options.pattern === "diagonal"
      ? scale === 1
        ? "rotate(45)"
        : `rotate(45) scale(${scale})`
      : scale === 1
        ? undefined
        : `scale(${scale})`;

  const isAtmosphericOnly = ATMOSPHERIC_ONLY_PATTERNS.includes(options.pattern);
  const useSoftFadeMask = SOFT_FADE_MASK_PATTERNS.has(options.pattern);

  const stops = resolveGradientStops(options, palette);
  const coords = angleToSvgCoords(options.gradient_angle);

  return (
    <>
      {options.pattern !== "none" && (
        <div className="wt-style-bg" aria-hidden="true">
          {isAtmosphericOnly ? (
            <div className={`wt-pt-${options.pattern}-wash`} style={{ width: "100%", height: "100%" }} />
          ) : (
            <>
              {options.pattern === "grid_glow" && <div className="wt-pt-grid_glow-wash" />}
              <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
                <defs>
                  {renderPatternDef(
                    options.pattern,
                    ptId,
                    patternTransform,
                    strokePrimary,
                    strokeSecondary,
                  )}
                  {useSoftFadeMask && (
                    <>
                      <radialGradient id={maskGradId} cx="50%" cy="46%" r="68%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                        <stop offset="72%" stopColor="#ffffff" stopOpacity="0.88" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.28" />
                      </radialGradient>
                      <mask id={maskId}>
                        <rect width={width} height={height} fill={`url(#${maskGradId})`} />
                      </mask>
                    </>
                  )}
                </defs>
                <rect
                  width={width}
                  height={height}
                  fill={`url(#${ptId})`}
                  mask={useSoftFadeMask ? `url(#${maskId})` : undefined}
                />
              </svg>
            </>
          )}
        </div>
      )}

      {options.border === "gradient" && (
        <div className="wt-style-border" aria-hidden="true">
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
            <defs>
              <linearGradient
                id={gradId}
                x1={coords.x1}
                y1={coords.y1}
                x2={coords.x2}
                y2={coords.y2}
              >
                {stops.map((color, idx) => (
                  <stop
                    key={`${color}-${idx}`}
                    offset={`${Math.round((idx / Math.max(1, stops.length - 1)) * 100)}%`}
                    stopColor={color}
                  />
                ))}
              </linearGradient>
            </defs>
            <rect
              x="1"
              y="1"
              width={Math.max(0, width - 2)}
              height={Math.max(0, height - 2)}
              rx={Math.max(0, options.radius - 1)}
              stroke={`url(#${gradId})`}
              strokeWidth="2"
            />
          </svg>
        </div>
      )}

      {options.border === "glow" && (
        <div className="wt-style-border wt-border-glow-ring" aria-hidden="true" />
      )}
    </>
  );
}
