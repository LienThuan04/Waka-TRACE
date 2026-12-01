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
          <circle cx="3" cy="3" r="1.25" fill={strokePrimary} />
        </pattern>
      );
    case "grid":
    case "grid_glow":
      return (
        <pattern
          id={ptId}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path d="M 24 0 L 0 0 0 24" stroke={strokePrimary} strokeWidth="1" />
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
            d="M 10 0 L 10 40 M 20 0 L 20 40 M 30 0 L 30 40 M 0 10 L 40 10 M 0 20 L 40 20 M 0 30 L 40 30"
            stroke={strokeSecondary}
            strokeWidth="0.7"
          />
          <path d="M 40 0 L 0 0 0 40" stroke={strokePrimary} strokeWidth="1.1" />
        </pattern>
      );
    case "crosshatch":
      return (
        <pattern
          id={ptId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 8 4.5 L 8 11.5 M 4.5 8 L 11.5 8"
            stroke={strokePrimary}
            strokeWidth="1"
            strokeLinecap="round"
          />
        </pattern>
      );
    case "diagonal":
      return (
        <pattern
          id={ptId}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <line x1="0" y1="0" x2="0" y2="12" stroke={strokePrimary} strokeWidth="1.4" />
        </pattern>
      );
    case "hex":
      return (
        <pattern
          id={ptId}
          width="28"
          height="24"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M 7 0 L 21 0 L 28 12 L 21 24 L 7 24 L 0 12 Z"
            stroke={strokePrimary}
            strokeWidth="0.95"
            fill="none"
          />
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
            d="M 0 14 H 14 L 22 22 H 36 M 24 0 V 10 L 32 18 V 48 M 8 34 H 20 L 28 42 H 48"
            stroke={strokePrimary}
            strokeWidth="1"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="14" r="1.8" fill={strokeSecondary} stroke={strokePrimary} strokeWidth="0.9" />
          <circle cx="36" cy="22" r="1.8" fill={strokeSecondary} stroke={strokePrimary} strokeWidth="0.9" />
          <circle cx="8" cy="34" r="1.8" fill={strokeSecondary} stroke={strokePrimary} strokeWidth="0.9" />
        </pattern>
      );
    case "waves":
      return (
        <pattern
          id={ptId}
          width="40"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform={transform}
        >
          <path
            d="M0 8 Q10 2 20 8 T40 8"
            stroke={strokePrimary}
            strokeWidth="1.15"
            fill="none"
          />
          <path
            d="M0 14 Q10 10 20 14 T40 14"
            stroke={strokeSecondary}
            strokeWidth="0.85"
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
  const strokeAlpha = Math.min(0.85, Math.max(0.03, (options.pattern_opacity / 100) * 0.45));
  const secondaryAlpha = Math.max(0.018, strokeAlpha * 0.45);
  const fallbackRgb = effectiveMode === "dark" ? "255, 255, 255" : "27, 25, 56";

  const strokePrimary = options.pattern_color
    ? hexToRgba(options.pattern_color, strokeAlpha)
    : `rgba(${fallbackRgb}, ${strokeAlpha.toFixed(3)})`;
  const strokeSecondary = options.pattern_color
    ? hexToRgba(options.pattern_color, secondaryAlpha)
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
                      <radialGradient id={maskGradId} cx="50%" cy="46%" r="64%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                        <stop offset="68%" stopColor="#ffffff" stopOpacity="0.82" />
                        <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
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
