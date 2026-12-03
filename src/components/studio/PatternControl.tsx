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
  { label: "Tokyo Blue", value: "#7aa2f7" },
  { label: "Dracula Pink", value: "#ff79c6" },
  { label: "Catppuccin", value: "#cba6f7" },
  { label: "Nord Frost", value: "#88c0d0" },
  { label: "Gruvbox Amber", value: "#fe8019" },
  { label: "Teal Mint", value: "#2dd4bf" },
  { label: "Sky Blue", value: "#38bdf8" },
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
        backgroundImage:
          "radial-gradient(rgba(255,255,255,0.62) 1.2px, transparent 1.2px), radial-gradient(rgba(201,180,250,0.4) 0.9px, transparent 0.9px)",
        backgroundSize: "10px 10px",
        backgroundPosition: "0 0, 5px 5px",
      };
    case "grid":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)",
        backgroundSize: "9px 9px",
      };
    case "grid_glow":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 80% 20%, rgba(201,180,250,0.68), transparent 62%), radial-gradient(circle at 18% 82%, rgba(45,212,191,0.42), transparent 58%), linear-gradient(to right, rgba(201,180,250,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,180,250,0.28) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 100% 100%, 9px 9px, 9px 9px",
      };
    case "blueprint":
      return {
        backgroundColor: "#0b1736",
        backgroundImage:
          "linear-gradient(to right, rgba(56,189,248,0.46) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.46) 1px, transparent 1px), linear-gradient(to right, rgba(56,189,248,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.18) 1px, transparent 1px)",
        backgroundSize: "16px 16px, 16px 16px, 4px 4px, 4px 4px",
      };
    case "crosshatch":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(rgba(201,180,250,0.72) 1.2px, transparent 1.2px), linear-gradient(to right, rgba(201,180,250,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,180,250,0.2) 1px, transparent 1px)",
        backgroundSize: "10px 10px, 10px 10px, 10px 10px",
        backgroundPosition: "5px 5px, 0 0, 0 0",
      };
    case "diagonal":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(255,255,255,0.32) 0 1.2px, transparent 1.2px 6px, rgba(201,180,250,0.18) 6px 7px, transparent 7px 12px)",
      };
    case "hex":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 50% 50%, rgba(201,180,250,0.45) 1px, transparent 1.2px), radial-gradient(circle at 50% 50%, transparent 42%, rgba(201,180,250,0.44) 44%, rgba(201,180,250,0.44) 54%, transparent 56%)",
        backgroundSize: "12px 12px",
      };
    case "circuit":
      return {
        backgroundColor: "#0e1929",
        backgroundImage:
          "linear-gradient(135deg, transparent 42%, rgba(45,212,191,0.5) 43%, rgba(45,212,191,0.5) 48%, transparent 49%), radial-gradient(rgba(45,212,191,0.82) 1.5px, transparent 1.5px)",
        backgroundSize: "12px 12px, 12px 12px",
      };
    case "waves":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "repeating-radial-gradient(circle at 50% 130%, transparent 0 4px, rgba(201,180,250,0.45) 4px 5.2px, transparent 5.2px 8px, rgba(45,212,191,0.28) 8px 9px)",
      };
    case "aurora":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 18% 18%, rgba(201,180,250,0.75), transparent 56%), radial-gradient(circle at 82% 24%, rgba(122,162,247,0.52), transparent 54%), radial-gradient(circle at 76% 84%, rgba(45,212,191,0.62), transparent 58%)",
      };
    case "spotlight":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(ellipse 92% 66% at 50% -4%, rgba(201,180,250,0.82), transparent 72%), radial-gradient(circle at 50% 105%, rgba(45,212,191,0.38), transparent 55%)",
      };
    case "horizon":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(ellipse 115% 72% at 50% 106%, rgba(56,189,248,0.78), transparent 70%), radial-gradient(ellipse 75% 42% at 50% 96%, rgba(201,180,250,0.48), transparent 62%)",
      };
    case "mesh":
      return {
        backgroundColor: "#14122b",
        backgroundImage:
          "radial-gradient(circle at 16% 18%, rgba(244,114,182,0.65), transparent 52%), radial-gradient(circle at 86% 20%, rgba(122,162,247,0.65), transparent 52%), radial-gradient(circle at 78% 86%, rgba(45,212,191,0.6), transparent 54%), radial-gradient(circle at 18% 84%, rgba(201,180,250,0.5), transparent 50%)",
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
