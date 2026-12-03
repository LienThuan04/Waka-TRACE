"use client";

import { buildLinearGradient, DEFAULT_GRADIENT_STOPS } from "@/lib/waka/colors";
import styles from "./CardStudio.module.css";

export interface GradientPreset {
  label: string;
  stops: readonly string[];
  angle: number;
}

const GRADIENT_PRESETS: readonly GradientPreset[] = [
  { label: "Indigo → Teal", stops: ["#1b1938", "#6d28d9", "#155555"], angle: 135 },
  { label: "Tokyo Night", stops: ["#1a1b26", "#24283b", "#3b4261"], angle: 135 },
  { label: "Dracula Neon", stops: ["#282a36", "#6272a4", "#bd93f9"], angle: 135 },
  { label: "Catppuccin Mocha", stops: ["#181825", "#313244", "#cba6f7"], angle: 135 },
  { label: "Cyber Pink → Cyan", stops: ["#ec4899", "#8b5cf6", "#06b6d4"], angle: 135 },
  { label: "Emerald Forest", stops: ["#064e3b", "#10b981", "#2dd4bf"], angle: 135 },
  { label: "Sunset Coral", stops: ["#fb7185", "#f59e0b"], angle: 135 },
  { label: "Warm Paper → Sky", stops: ["#fafaf8", "#e0e7ff", "#bae6fd"], angle: 135 },
];

export interface GradientControlProps {
  stops: readonly string[];
  angle: number;
  onStopsChange: (nextStops: string[]) => void;
  onAngleChange: (nextAngle: number) => void;
  onReset: () => void;
}

export function GradientControl({
  stops,
  angle,
  onStopsChange,
  onAngleChange,
  onReset,
}: GradientControlProps) {
  const activeStops = stops.length >= 2 ? [...stops] : [...DEFAULT_GRADIENT_STOPS];
  const isDefault = stops.length < 2 && angle === 135;
  const previewCss = buildLinearGradient(activeStops, angle);

  const updateStop = (index: number, hex: string) => {
    const next = [...activeStops];
    next[index] = hex.toLowerCase();
    onStopsChange(next);
  };

  const addStop = () => {
    if (activeStops.length >= 4) return;
    const nextHex = activeStops.length === 2 ? "#2dd4bf" : "#f472b6";
    onStopsChange([...activeStops, nextHex]);
  };

  const removeStop = (index: number) => {
    if (activeStops.length <= 2) return;
    onStopsChange(activeStops.filter((_, i) => i !== index));
  };

  return (
    <div className={`${styles.field} ${styles.fieldFull} ${styles.gradientControl}`}>
      <div className={styles.label}>
        <span>Custom Gradient Range (2–4 colors)</span>
        <div className={styles.colorHeaderMeta}>
          <span className={styles.colorStatePill}>{angle}°</span>
          {!isDefault && (
            <button type="button" className={styles.clearBtn} onClick={onReset}>
              Reset
            </button>
          )}
        </div>
      </div>

      <div
        className={styles.gradientPreviewBar}
        style={{ background: previewCss }}
        aria-label={`Gradient preview at ${angle} degrees`}
      />

      <div className={styles.gradientStopsRow}>
        {activeStops.map((hex, idx) => (
          <div key={`${idx}-${hex}`} className={styles.gradientStopChip}>
            <label className={styles.gradientStopPicker} style={{ backgroundColor: hex }}>
              <span className={styles.srOnly}>Pick gradient stop {idx + 1} color</span>
              <input
                type="color"
                aria-label={`Gradient stop ${idx + 1}`}
                className={styles.nativeColorInput}
                value={hex.slice(0, 7)}
                onChange={(e) => updateStop(idx, e.target.value)}
              />
            </label>
            <span className={styles.gradientStopHex}>{hex.toUpperCase()}</span>
            {activeStops.length > 2 && (
              <button
                type="button"
                className={styles.gradientStopRemove}
                aria-label={`Remove gradient stop ${idx + 1}`}
                onClick={() => removeStop(idx)}
              >
                ×
              </button>
            )}
          </div>
        ))}
        {activeStops.length < 4 && (
          <button type="button" className={styles.clearBtn} onClick={addStop}>
            + Add stop
          </button>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="wt-gradient-angle" className={styles.label}>
          <span>Gradient angle</span>
          <span className={styles.labelMute}>{angle}°</span>
        </label>
        <input
          id="wt-gradient-angle"
          type="range"
          min={0}
          max={360}
          step={15}
          className={styles.rangeInput}
          value={angle}
          onChange={(e) => onAngleChange(Number(e.target.value))}
        />
      </div>

      <div className={styles.gradientPresetGrid} role="group" aria-label="Gradient presets">
        {GRADIENT_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className={styles.colorTile}
            onClick={() => {
              onStopsChange([...preset.stops]);
              onAngleChange(preset.angle);
            }}
          >
            <span
              className={styles.colorTileChip}
              style={{ background: buildLinearGradient(preset.stops, preset.angle) }}
              aria-hidden="true"
            />
            <span className={styles.colorTileLabel}>{preset.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
