import type { CardProps, CardSize, ThemeDefinition } from "@/card/types";
import { IdeMark } from "@/card/parts/ide-icons";
import { LanguageMarker } from "@/card/parts/lang-icons";
import {
  formatResponsiveRangeLabel,
  getEditorialPalette,
  resolveCardBackground,
  resolveEffectiveMode,
  truncateText,
} from "@/card/parts/theme-kit";
import { cardStyle, surfaceStyleParams } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import type { OptionName, WakaCardOptions } from "@/lib/options";
import { ensureColorContrast } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";

const COMPACT_SUPPORTED: readonly OptionName[] = [
  "theme",
  "mode",
  "range",
  "source",
  "accent",
  "bg",
  "radius",
  "width",
  "animated",
  "lang_icon",
  "display_name",
  "title",
  "hide_total",
  "hide_langs",
  "hide_percent",
  "hide_other",
  "hide_header",
  ...surfaceStyleParams,
];

export function compactMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  if (error) {
    return { width, height: options.hide_header ? 60 : 88 };
  }
  const hasHeader = !options.hide_header;
  const hasLangs = !options.hide_langs && data.languages.length > 0;
  const height = hasHeader && hasLangs ? 100 : hasHeader || hasLangs ? 72 : 54;
  return { width, height };
}

export function CompactCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getEditorialPalette(
    rawOptions.mode,
    rawOptions.bg,
    rawOptions.accent,
    rawOptions.gradient,
  );
  const styled = cardStyle(rawOptions, COMPACT_SUPPORTED, palette);
  const options = styled.options;
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const size = compactMeasure(data, options, error);
  const background = resolveCardBackground(
    palette.surface,
    options.bg,
    options.gradient,
    options.gradient_angle,
  );

  const topLangs = data.languages.slice(0, 4).map((lang) => ({
    ...lang,
    color: ensureColorContrast(lang.color, palette.surface, effectiveMode),
  }));
  const totalPct = topLangs.reduce((acc, l) => acc + l.percent, 0) || 1;

  const css = `
${styled.css}
.wt-compact { padding: 14px 16px; display: flex; flex-direction: column; justify-content: space-between; }
.wt-compact-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wt-compact-bar { display: flex; width: 100%; height: 6px; border-radius: 9999px; overflow: hidden; gap: 1px; }
.wt-compact-langs { display: flex; flex-wrap: nowrap; align-items: center; gap: 10px; overflow: hidden; white-space: nowrap; font-size: 11px; line-height: 16px; }
`;

  const headingLabel = options.title
    ? `${truncateText(options.title, 60)} · ${truncateText(data.displayName, 20)}`
    : truncateText(data.displayName, 60);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 255,
    charWidthPx: 6.2,
  });
  const langNameCap = Math.min(28, Math.max(12, Math.floor(size.width / 32)));
  const errorCap = Math.max(48, Math.floor(size.width / 6.5));

  return (
    <div
      className={`${styled.rootClass} wt-compact`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background,
        color: palette.ink,
        borderRadius: `${options.radius}px`,
        border: styled.borderCss,
        fontFamily: styled.fontStack,
      }}
    >
      <style>{css}</style>
      <StyleLayers
        options={options}
        palette={palette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-compact`}
      />
      <div
        className="wt-content-layer"
        style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}
      >
        {!options.hide_header && (
          <div className="wt-compact-top">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, flex: 1 }}>
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                seed={`${data.username}-compact`}
              />
              <span style={{ fontSize: "14px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {headingLabel}
              </span>
              {!error && !options.hide_total && (
                <span style={{ fontSize: "12px", color: palette.inkMute, whiteSpace: "nowrap", flexShrink: 0 }}>
                  · {truncateText(data.totalText, 14)}
                </span>
              )}
            </div>
            <span
              style={{
                flexShrink: 0,
                maxWidth: "52%",
                padding: "3px 9px",
                borderRadius: "9999px",
                backgroundColor: palette.pillBg,
                color: palette.pillText,
                fontSize: "10px",
                fontWeight: 540,
                lineHeight: "14px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {rangeLabel}
            </span>
          </div>
        )}

        {error ? (
          <div style={{ fontSize: "12px", color: palette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {truncateText(`${error.title}: ${error.message}`, errorCap)}
          </div>
        ) : !options.hide_langs && topLangs.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            <div className="wt-compact-bar" style={{ backgroundColor: palette.barTrack }}>
              {topLangs.map((lang) => (
                <div
                  key={lang.name}
                  className={options.animated ? "wt-bar-animated" : undefined}
                  style={{
                    width: `${Math.max(3, (lang.percent / totalPct) * 100).toFixed(2)}%`,
                    backgroundColor: lang.color,
                    height: "100%",
                  }}
                />
              ))}
            </div>
            <div className="wt-compact-langs">
              {topLangs.map((lang) => (
                <span key={lang.name} style={{ display: "inline-flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                  <LanguageMarker
                    name={lang.name}
                    color={lang.color}
                    langIcon={options.lang_icon}
                    mode={effectiveMode}
                    contrastColor={palette.ink}
                    size={12}
                    dotSize={7}
                    seed={`${data.username}-compact-${lang.name}`}
                  />
                  <span style={{ color: palette.ink, fontWeight: 540 }}>{truncateText(lang.name, langNameCap)}</span>
                  {!options.hide_percent && (
                    <span style={{ color: palette.inkMute }}>{lang.percent.toFixed(0)}%</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: "12px", color: palette.inkMute }}>
            {!options.hide_total
              ? `${truncateText(data.totalText, 24)} · Waka-TRACE`
              : `${truncateText(data.displayName, 24)} · Waka-TRACE`}
          </div>
        )}
      </div>
    </div>
  );
}

export const compactTheme: ThemeDefinition = {
  name: "compact",
  label: "Compact",
  supportedParams: COMPACT_SUPPORTED,
  measure: compactMeasure,
  Component: CompactCard,
};
