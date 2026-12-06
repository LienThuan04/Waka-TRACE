import type { CardMode } from "@/lib/options";
import type { ChartStyle, LangIconStyle } from "@/lib/style-options";
import { ensureColorContrast } from "@/lib/waka/colors";
import type { WakaMetricItem } from "@/lib/waka/types";
import { LanguageMarker } from "./lang-icons";
import type { EditorialPalette } from "./theme-kit";
import { truncateText } from "./theme-kit";

export const LANG_BAR_ROW_HEIGHT = 22;
export const LANG_SEGMENT_ROW_HEIGHT = 20;
export const LANG_LIST_GAP = 6;
export const STACKED_BAR_HEIGHT = 10;
export const STACKED_BAR_GAP = 10;
export const LEGEND_ROW_HEIGHT = 16;
export const PILL_ROW_HEIGHT = 26;
export const PILL_ROW_GAP = 6;
export const RING_MIN_HEIGHT = 96;

export function measureLanguageChart(
  languages: readonly WakaMetricItem[],
  chartStyle: ChartStyle,
): number {
  if (languages.length === 0) return 0;
  const count = languages.length;
  switch (chartStyle) {
    case "stacked": {
      const rows = Math.ceil(count / 2);
      return (
        STACKED_BAR_HEIGHT +
        STACKED_BAR_GAP +
        rows * LEGEND_ROW_HEIGHT +
        Math.max(0, rows - 1) * LANG_LIST_GAP
      );
    }
    case "pills": {
      const rows = Math.ceil(count / 2);
      return rows * PILL_ROW_HEIGHT + Math.max(0, rows - 1) * PILL_ROW_GAP;
    }
    case "ring": {
      return Math.max(
        RING_MIN_HEIGHT,
        count * LEGEND_ROW_HEIGHT + Math.max(0, count - 1) * LANG_LIST_GAP,
      );
    }
    case "blocks":
    case "dots":
      return count * LANG_SEGMENT_ROW_HEIGHT + Math.max(0, count - 1) * LANG_LIST_GAP;
    case "bar":
    default:
      return count * LANG_BAR_ROW_HEIGHT + Math.max(0, count - 1) * LANG_LIST_GAP;
  }
}

export const LANGUAGE_CHART_CSS = `
.wt-lang-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.wt-lang-row {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 4px;
  height: 22px;
}
.wt-lang-segment-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  height: 20px;
  font-size: 12px;
}
.wt-lang-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  line-height: 14px;
  height: 14px;
}
.wt-lang-label {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.wt-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  flex-shrink: 0;
}
.wt-lang-name {
  font-weight: 540;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-lang-value {
  flex-shrink: 0;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.wt-bar-track {
  width: 100%;
  height: 4px;
  border-radius: 9999px;
  overflow: hidden;
}
.wt-bar-fill {
  height: 100%;
  border-radius: 9999px;
}
.wt-lang-stacked {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.wt-stacked-track {
  display: flex;
  width: 100%;
  border-radius: 9999px;
  overflow: hidden;
  gap: 1px;
}
.wt-stacked-legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 12px;
}
.wt-legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 16px;
  font-size: 11px;
  line-height: 16px;
}
.wt-legend-name {
  font-weight: 540;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-legend-val {
  margin-left: auto;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
.wt-segments {
  display: flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}
.wt-seg-block {
  width: 7px;
  height: 7px;
  border-radius: 2px;
}
.wt-seg-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
}
.wt-pills-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}
.wt-lang-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 9px;
  border-radius: 9999px;
  border: 1px solid transparent;
  font-size: 11px;
  line-height: 14px;
  min-width: 0;
}
.wt-ring-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
}
.wt-ring-legend {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
`;

export interface LanguageChartProps {
  languages: readonly WakaMetricItem[];
  chartStyle: ChartStyle;
  langIcon?: LangIconStyle;
  mode?: CardMode;
  seed?: string;
  cardWidth?: number;
  hidePercent: boolean;
  animated: boolean;
  palette: EditorialPalette;
}

export function LanguageChart({
  languages,
  chartStyle,
  langIcon = "dot",
  mode = "dark",
  seed = "card",
  cardWidth = 460,
  hidePercent,
  animated,
  palette,
}: LanguageChartProps) {
  if (languages.length === 0) return null;
  const items = languages.map((lang) => ({
    ...lang,
    color: ensureColorContrast(lang.color, palette.surface, mode),
  }));
  const animKey = animated ? "anim" : "static";
  const barMaxChars = Math.min(44, Math.max(18, Math.floor((cardWidth - 170) / 6.8)));
  const segMaxChars = Math.min(36, Math.max(14, Math.floor((cardWidth - 220) / 6.8)));
  const ringMaxChars = Math.min(36, Math.max(14, Math.floor((cardWidth - 230) / 6.8)));
  const stackedMaxChars = Math.min(
    32,
    Math.max(14, Math.floor(((cardWidth - 60) / 2 - 86) / 6.8)),
  );
  const pillsMaxChars = Math.min(
    30,
    Math.max(13, Math.floor(((cardWidth - 60) / 2 - 96) / 6.8)),
  );

  if (chartStyle === "stacked") {
    const totalPercent = items.reduce((sum, l) => sum + l.percent, 0) || 1;
    return (
      <div className="wt-lang-stacked">
        <div
          className="wt-stacked-track"
          style={{
            height: `${STACKED_BAR_HEIGHT}px`,
            backgroundColor: palette.barTrack,
          }}
        >
          {items.map((lang) => {
            const widthPct = Math.max(2, (lang.percent / totalPercent) * 100);
            return (
              <div
                key={`${lang.name}-${animKey}`}
                className={animated ? "wt-bar-fill wt-bar-animated" : "wt-bar-fill"}
                style={{
                  width: `${widthPct.toFixed(2)}%`,
                  backgroundColor: lang.color,
                  height: "100%",
                }}
              />
            );
          })}
        </div>
        <div className="wt-stacked-legend">
          {items.map((lang) => (
            <div key={lang.name} className="wt-legend-item">
              <LanguageMarker
                name={lang.name}
                color={lang.color}
                langIcon={langIcon}
                mode={mode}
                contrastColor={palette.ink}
                size={13}
                seed={`${seed}-${lang.name}`}
              />
              <span className="wt-legend-name" style={{ color: palette.ink }}>
                {truncateText(lang.name, stackedMaxChars)}
              </span>
              <span className="wt-legend-val" style={{ color: palette.inkMute }}>
                {hidePercent ? lang.text : `${lang.percent.toFixed(1)}%`}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (chartStyle === "pills") {
    return (
      <div className="wt-pills-grid">
        {items.map((lang) => (
          <div
            key={`${lang.name}-${animKey}`}
            className={animated ? "wt-lang-pill wt-pop-animated" : "wt-lang-pill"}
            style={{
              backgroundColor: palette.surfaceSoft,
              borderColor: palette.hairline,
            }}
          >
            <LanguageMarker
              name={lang.name}
              color={lang.color}
              langIcon={langIcon}
              mode={mode}
              contrastColor={palette.ink}
              size={13}
              seed={`${seed}-${lang.name}`}
            />
            <span className="wt-legend-name" style={{ color: palette.ink }}>
              {truncateText(lang.name, pillsMaxChars)}
            </span>
            <span className="wt-legend-val" style={{ color: palette.inkMute }}>
              {hidePercent ? lang.digital : `${lang.percent.toFixed(0)}%`}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (chartStyle === "ring") {
    const radius = 34;
    const circumference = 2 * Math.PI * radius;
    const totalPercent = items.reduce((sum, l) => sum + l.percent, 0) || 1;
    const segments = items.reduce<
      Array<{ lang: WakaMetricItem; dashArray: string; dashOffset: number; nextOffset: number }>
    >((acc, lang) => {
      const prevOffset = acc.length > 0 ? acc[acc.length - 1]!.nextOffset : 0;
      const frac = lang.percent / totalPercent;
      const segLen = Math.max(2, frac * circumference);
      acc.push({
        lang,
        dashArray: `${segLen.toFixed(2)} ${circumference.toFixed(2)}`,
        dashOffset: -prevOffset,
        nextOffset: prevOffset + segLen,
      });
      return acc;
    }, []);

    return (
      <div className="wt-ring-wrap">
        <svg
          key={animKey}
          className={animated ? "wt-ring-animated" : undefined}
          width="88"
          height="88"
          viewBox="0 0 88 88"
          aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          <circle
            cx="44"
            cy="44"
            r={radius}
            fill="none"
            stroke={palette.barTrack}
            strokeWidth="10"
          />
          {segments.map(({ lang, dashArray, dashOffset }) => (
            <circle
              key={lang.name}
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke={lang.color}
              strokeWidth="10"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset.toFixed(2)}
              transform="rotate(-90 44 44)"
            />
          ))}
        </svg>
        <div className="wt-ring-legend">
          {items.map((lang) => (
            <div key={lang.name} className="wt-legend-item">
              <LanguageMarker
                name={lang.name}
                color={lang.color}
                langIcon={langIcon}
                mode={mode}
                contrastColor={palette.ink}
                size={13}
                seed={`${seed}-${lang.name}`}
              />
              <span className="wt-legend-name" style={{ color: palette.ink }}>
                {truncateText(lang.name, ringMaxChars)}
              </span>
              <span className="wt-legend-val" style={{ color: palette.inkMute }}>
                {hidePercent ? lang.text : `${lang.percent.toFixed(1)}%`}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (chartStyle === "blocks" || chartStyle === "dots") {
    const segClass = chartStyle === "blocks" ? "wt-seg-block" : "wt-seg-dot";
    return (
      <div className="wt-lang-list">
        {items.map((lang) => {
          const litCount = Math.max(1, Math.min(10, Math.round(lang.percent / 10)));
          return (
            <div key={`${lang.name}-${animKey}`} className="wt-lang-segment-row">
              <div className="wt-lang-label">
                <LanguageMarker
                  name={lang.name}
                  color={lang.color}
                  langIcon={langIcon}
                  mode={mode}
                  contrastColor={palette.ink}
                  size={13}
                  seed={`${seed}-${lang.name}`}
                />
                <span className="wt-lang-name" style={{ color: palette.ink }}>
                  {truncateText(lang.name, segMaxChars)}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                <div
                  className={animated ? "wt-segments wt-pop-animated" : "wt-segments"}
                  aria-hidden="true"
                >
                  {Array.from({ length: 10 }, (_, idx) => (
                    <span
                      key={idx}
                      className={segClass}
                      style={{
                        backgroundColor: idx < litCount ? lang.color : palette.barTrack,
                      }}
                    />
                  ))}
                </div>
                <span className="wt-lang-value" style={{ color: palette.inkMute }}>
                  {hidePercent ? lang.digital : `${lang.percent.toFixed(0)}%`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="wt-lang-list">
      {items.map((lang) => {
        const barWidth = Math.max(2, Math.min(100, lang.percent));
        return (
          <div key={lang.name} className="wt-lang-row">
            <div className="wt-lang-meta">
              <div className="wt-lang-label">
                <LanguageMarker
                  name={lang.name}
                  color={lang.color}
                  langIcon={langIcon}
                  mode={mode}
                  contrastColor={palette.ink}
                  size={13}
                  seed={`${seed}-${lang.name}`}
                />
                <span className="wt-lang-name" style={{ color: palette.ink }}>
                  {truncateText(lang.name, barMaxChars)}
                </span>
              </div>
              <span className="wt-lang-value" style={{ color: palette.inkMute }}>
                {lang.text}
                {!hidePercent ? ` · ${lang.percent.toFixed(1)}%` : ""}
              </span>
            </div>
            <div className="wt-bar-track" style={{ backgroundColor: palette.barTrack }}>
              <div
                key={animKey}
                className={animated ? "wt-bar-fill wt-bar-animated" : "wt-bar-fill"}
                style={{
                  width: `${barWidth}%`,
                  backgroundColor: lang.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
