"use client";

import { useState } from "react";
import { normalizeHex } from "@/lib/waka/colors";
import styles from "./CardStudio.module.css";

export interface ColorSwatch {
  label: string;
  value: string;
}

export interface ColorControlProps {
  id: string;
  label: string;
  value: string | "transparent" | "gradient" | null;
  fallbackPickerHex: string;
  allowTransparent?: boolean;
  swatches: readonly ColorSwatch[];
  placeholder: string;
  onChange: (next: string) => void;
}

function formatDisplayValue(value: string | "transparent" | "gradient" | null): string {
  if (!value) return "";
  return value;
}

function formatBadgeText(value: string | "transparent" | "gradient" | null): string {
  if (!value) return "Auto";
  if (value === "transparent") return "Transparent";
  if (value === "gradient") return "Gradient";
  return value.toUpperCase();
}

export function ColorControl({
  id,
  label,
  value,
  fallbackPickerHex,
  allowTransparent = false,
  swatches,
  placeholder,
  onChange,
}: ColorControlProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const formattedValue = formatDisplayValue(value);
  const inputText = isEditing ? draft : formattedValue;
  const pickerHex =
    value && value !== "transparent" && value !== "gradient" && /^#[0-9a-f]{6}/i.test(value)
      ? value.slice(0, 7)
      : fallbackPickerHex;

  const isTransparent = value === "transparent";
  const isGradient = value === "gradient";

  const handleTextChange = (raw: string) => {
    setDraft(raw);
    const trimmed = raw.trim().toLowerCase();
    if (trimmed === "") {
      onChange("");
      return;
    }
    if (allowTransparent && trimmed === "transparent") {
      onChange("transparent");
      return;
    }
    if (allowTransparent && trimmed === "gradient") {
      onChange("gradient");
      return;
    }
    const normalized = normalizeHex(trimmed);
    if (normalized) {
      onChange(normalized);
    }
  };

  return (
    <div className={`${styles.field} ${styles.fieldFull} ${styles.colorControl}`}>
      <div className={styles.label}>
        <label htmlFor={id}>{label}</label>
        <div className={styles.colorHeaderMeta}>
          <span className={styles.colorStatePill}>{formatBadgeText(value)}</span>
          {value !== null && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => {
                setIsEditing(false);
                onChange("");
              }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className={styles.colorInputBar}>
        <label
          className={
            isTransparent
              ? `${styles.nativeColorWrap} ${styles.colorTileChecker}`
              : isGradient
                ? `${styles.nativeColorWrap} ${styles.colorTileGradient}`
                : styles.nativeColorWrap
          }
          title={`Pick ${label.toLowerCase()} color`}
          style={!isTransparent && !isGradient ? { backgroundColor: pickerHex } : undefined}
        >
          <span className={styles.srOnly}>Open visual color picker for {label}</span>
          <input
            type="color"
            aria-label={`${label} color picker`}
            className={styles.nativeColorInput}
            value={pickerHex}
            onChange={(e) => {
              setIsEditing(false);
              onChange(e.target.value);
            }}
          />
        </label>

        <input
          id={id}
          type="text"
          spellCheck={false}
          autoComplete="off"
          className={`${styles.textInput} ${styles.colorHexInput}`}
          value={inputText}
          placeholder={placeholder}
          onFocus={() => {
            setDraft(formattedValue);
            setIsEditing(true);
          }}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={() => setIsEditing(false)}
        />
      </div>

      <div className={styles.colorPaletteGrid} role="group" aria-label={`${label} presets`}>
        {swatches.map((swatch) => {
          const isAuto = swatch.value === "";
          const isSwatchTransparent = swatch.value === "transparent";
          const isSwatchGradient = swatch.value === "gradient";
          const isSelected = isAuto
            ? value === null
            : isSwatchTransparent
              ? value === "transparent"
              : isSwatchGradient
                ? value === "gradient"
                : value?.toLowerCase() === swatch.value.toLowerCase();

          return (
            <button
              key={`${swatch.label}-${swatch.value}`}
              type="button"
              aria-pressed={isSelected}
              title={
                isAuto || isSwatchTransparent || isSwatchGradient
                  ? swatch.label
                  : `${swatch.label} (${swatch.value})`
              }
              onClick={() => {
                setIsEditing(false);
                onChange(swatch.value);
              }}
              className={
                isSelected
                  ? `${styles.colorTile} ${styles.colorTileActive}`
                  : styles.colorTile
              }
            >
              <span
                className={
                  isSwatchTransparent
                    ? `${styles.colorTileChip} ${styles.colorTileChecker}`
                    : isSwatchGradient
                      ? `${styles.colorTileChip} ${styles.colorTileGradient}`
                      : isAuto
                        ? `${styles.colorTileChip} ${styles.colorTileAuto}`
                        : styles.colorTileChip
                }
                style={
                  !isAuto && !isSwatchTransparent && !isSwatchGradient
                    ? { backgroundColor: swatch.value }
                    : undefined
                }
                aria-hidden="true"
              />
              <span className={styles.colorTileLabel}>{swatch.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
