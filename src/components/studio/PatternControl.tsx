"use client";

import {
  GEOMETRIC_PATTERNS,
  PATTERNS,
  type PatternStyle,
} from "@/lib/style-options";
import { ColorControl, type ColorSwatch } from "./ColorControl";
import styles from "./CardStudio.module.css";

const PATTERN_LABELS: Readonly<Record<PatternStyle, string>> = {
  none: "None",
  dots: "Dots Matrix",
  grid: "Soft Grid",
  grid_glow: "Grid Glow",
  blueprint: "Blueprint",
  crosshatch: "Crosshatch",
  diagonal: "Diagonal",
  hex: "Hex Mesh",
  circuit: "Circuit",
  waves: "Waves",
  aurora: "Aurora",
  spotlight: "Spotlight",
  horizon: "Horizon",
  mesh: "Studio Mesh",
};

const PATTERN_COLOR_SWATCHES: readonly ColorSwatch[] = [
  { label: "Auto", value: "" },
  { label: "Soft Violet", value: "#c9b4fa" },
  { label: "Sky Blue", value: "#38bdf8" },
  { label: "Teal Mint", value: "#2dd4bf" },
  { label: "Indigo", value: "#6366f1" },
  { label: "Rose", value: "#f472b6" },
  { label: "Amber", value: "#fbbf24" },
  { label: "Emerald", value: "#34d399" },
  { label: "Slate Ink", value: "#64748b" },
];

export interface PatternControlProps {
  pattern: PatternStyle;
  patternColor: string | null;
  patternOpacity: number;
  patternScale: number;
  onPatternChange: (next: PatternStyle) => void;
  onColorChange: (next: string) => void;
  onOpacityChange: (next: number) => void;
  onScaleChange: (next: number) => void;
  onReset: () => void;
}

function getThumbStyle(pattern: PatternStyle): React.CSSProperties {
  switch (pattern) {
    case "dots":
      return {
        backgroundColor: "#14122b",
        backgroundImage: "radial-gradient(rgba(255,255,255,0.48) 1px, transparent 1px)",
        backgroundSize: "7px 7px",
      };
    case "grid":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
        backgroundSize: "9px 9px",
      };
    case "grid_glow":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 80% 20%, rgba(201,180,250,0.58), transparent 60%), linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 9px 9px, 9px 9px",
      };
    case "blueprint":
      return {
        backgroundColor: "#0b1736",
        backgroundImage:
          "linear-gradient(to right, rgba(56,189,248,0.34) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.34) 1px, transparent 1px)",
        backgroundSize: "12px 12px",
      };
    case "crosshatch":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(rgba(201,180,250,0.55) 0.9px, transparent 0.9px), radial-gradient(rgba(255,255,255,0.25) 0.9px, transparent 0.9px)",
        backgroundSize: "10px 10px",
        backgroundPosition: "0 0, 5px 5px",
      };
    case "diagonal":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 1px, transparent 1px 7px)",
      };
    case "hex":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 50% 50%, transparent 45%, rgba(201,180,250,0.36) 46%, rgba(201,180,250,0.36) 54%, transparent 55%)",
        backgroundSize: "11px 11px",
      };
    case "circuit":
      return {
        backgroundColor: "#111a2c",
        backgroundImage:
          "linear-gradient(135deg, transparent 42%, rgba(45,212,191,0.42) 43%, rgba(45,212,191,0.42) 47%, transparent 48%), radial-gradient(rgba(45,212,191,0.65) 1.3px, transparent 1.3px)",
        backgroundSize: "12px 12px, 12px 12px",
      };
    case "waves":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "repeating-radial-gradient(circle at 50% 130%, transparent 0 5px, rgba(201,180,250,0.32) 5px 6px)",
      };
    case "aurora":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 20% 20%, rgba(201,180,250,0.65), transparent 55%), radial-gradient(circle at 82% 80%, rgba(45,212,191,0.52), transparent 55%)",
      };
    case "spotlight":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(ellipse 90% 65% at 50% 0%, rgba(201,180,250,0.72), transparent 72%)",
      };
    case "horizon":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(ellipse 110% 70% at 50% 105%, rgba(56,189,248,0.7), transparent 70%)",
      };
    case "mesh":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 18% 20%, rgba(244,114,182,0.55), transparent 52%), radial-gradient(circle at 84% 25%, rgba(99,102,241,0.55), transparent 50%), radial-gradient(circle at 75% 85%, rgba(45,212,191,0.52), transparent 52%)",
      };
    case "none":
    default:
      return {
        backgroundColor: "#fafaf8",
      };
  }
}

export function PatternControl({
  pattern,
  patternColor,
  patternOpacity,
  patternScale,
  onPatternChange,
  onColorChange,
  onOpacityChange,
  onScaleChange,
  onReset,
}: PatternControlProps) {
  const isGeometric = GEOMETRIC_PATTERNS.includes(pattern);

  return (
    <div className={`${styles.field} ${styles.fieldFull} ${styles.patternControl}`}>
      <div className={styles.label}>
        <span>Background pattern</span>
        <div className={styles.colorHeaderMeta}>
          <span className={styles.colorStatePill}>{PATTERN_LABELS[pattern]}</span>
          {pattern !== "none" && (
            <button type="button" className={styles.clearBtn} onClick={onReset}>
              Reset
            </button>
          )}
        </div>
      </div>

      <div className={styles.patternGrid} role="group" aria-label="Background pattern presets">
        {PATTERNS.map((item) => {
          const isSelected = pattern === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onPatternChange(item)}
              className={
                isSelected ? `${styles.patternTile} ${styles.patternTileActive}` : styles.patternTile
              }
            >
              <span
                className={
                  item === "none" ? `${styles.patternThumb} ${styles.patternThumbNone}` : styles.patternThumb
                }
                style={getThumbStyle(item)}
                aria-hidden="true"
              />
              <span className={styles.patternLabel}>{PATTERN_LABELS[item]}</span>
            </button>
          );
        })}
      </div>

      {pattern !== "none" && (
        <div className={styles.patternSliders}>
          <div className={styles.field}>
            <label htmlFor="wt-pattern-opacity" className={styles.label}>
              <span>Pattern intensity</span>
              <span className={styles.labelMute}>{patternOpacity}%</span>
            </label>
            <input
              id="wt-pattern-opacity"
              type="range"
              min={5}
              max={100}
              step={5}
              className={styles.rangeInput}
              value={patternOpacity}
              onChange={(e) => onOpacityChange(Number(e.target.value))}
            />
          </div>

          {isGeometric && (
            <div className={styles.field}>
              <label htmlFor="wt-pattern-scale" className={styles.label}>
                <span>Pattern scale</span>
                <span className={styles.labelMute}>{patternScale}%</span>
              </label>
              <input
                id="wt-pattern-scale"
                type="range"
                min={50}
                max={200}
                step={10}
                className={styles.rangeInput}
                value={patternScale}
                onChange={(e) => onScaleChange(Number(e.target.value))}
              />
            </div>
          )}

          <ColorControl
            id="wt-pattern-color"
            label="Pattern tint color"
            value={patternColor}
            fallbackPickerHex="#c9b4fa"
            swatches={PATTERN_COLOR_SWATCHES}
            placeholder="Auto or hex (#c9b4fa)"
            onChange={onColorChange}
          />
        </div>
      )}
    </div>
  );
}
