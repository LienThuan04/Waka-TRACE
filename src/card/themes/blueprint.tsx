import type { CardProps, CardSize, ThemeDefinition } from "@/card/types";
import { IdeMark } from "@/card/parts/ide-icons";
import {
  LANGUAGE_CHART_CSS,
  LanguageChart,
  measureLanguageChart,
} from "@/card/parts/language-chart";
import {
  measureProjectsGrid,
  PROJECTS_GRID_CSS,
  ProjectsGrid,
} from "@/card/parts/projects-grid";
import { measureStatusNotice, StatusNotice } from "@/card/parts/status-card";
import {
  type EditorialPalette,
  formatResponsiveRangeLabel,
  resolveCardBackground,
  resolveEffectiveMode,
  safeId,
  truncateText,
} from "@/card/parts/theme-kit";
import { cardStyle } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { FONT_STACKS } from "@/lib/style-options";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 44; // 19px*2 + 2px border + 4px cushion
const TITLE_BLOCK_HEIGHT = 64;
const SECTION_GAP = 12;
const SPEC_TABLE_HEIGHT = 50;
const SCHEMATIC_PAD_Y = 28; // 11px*2 + 2px border + 4px frame-head cushion
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_HEIGHT = 28;

function getBlueprintPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const surface = resolveCardBackground(
    options.bg ?? (effective === "light" ? "#f4f7fc" : "#0b1736"),
    options.bg,
    options.gradient,
    options.gradient_angle,
  );
  if (effective === "light") {
    return {
      surface,
      surfaceSoft: options.bg ? "rgba(255, 255, 255, 0.82)" : "#ffffff",
      ink: "#0f2347",
      inkMute: "#425a84",
      inkFaint: "#677da3",
      hairline: "rgba(37, 99, 235, 0.24)",
      accent: options.accent ?? "#2563eb",
      pillBg: "#0f2347",
      pillText: "#ffffff",
      barTrack: "rgba(37, 99, 235, 0.14)",
    };
  }
  return {
    surface,
    surfaceSoft: "rgba(56, 189, 248, 0.07)",
    ink: "#eef6ff",
    inkMute: "#9ec2ea",
    inkFaint: "#719fd0",
    hairline: "rgba(56, 189, 248, 0.28)",
    accent: options.accent ?? "#38bdf8",
    pillBg: "rgba(56, 189, 248, 0.18)",
    pillText: "#eef6ff",
    barTrack: "rgba(56, 189, 248, 0.16)",
  };
}

export function blueprintMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(TITLE_BLOCK_HEIGHT);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) blocks.push(SPEC_TABLE_HEIGHT);
    if (sec.showLangs) {
      blocks.push(
        SCHEMATIC_PAD_Y + SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        SCHEMATIC_PAD_Y + SECTION_TITLE_HEIGHT + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(FOOTER_HEIGHT);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * SECTION_GAP;
  return { width, height: OUTER_PAD_Y + totalBlocks + gaps };
}

export function BlueprintCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getBlueprintPalette(rawOptions);
  const styled = cardStyle(rawOptions, blueprintTheme.supportedParams, palette);
  const options = styled.options;
  const size = blueprintMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const isDark = effectiveMode === "dark";

  const showNativeBlueprint = options.pattern === "none" && options.bg !== "transparent";
  const bpPatternId = safeId("wt-bp-native", `${data.username}-${effectiveMode}`);
  const bpMaskId = safeId("wt-bp-mask", `${data.username}-${effectiveMode}`);
  const bpMaskGradId = safeId("wt-bp-mgrad", `${data.username}-${effectiveMode}`);

  const majorGrid = isDark ? "rgba(56, 189, 248, 0.13)" : "rgba(37, 99, 235, 0.12)";
  const minorGrid = isDark ? "rgba(56, 189, 248, 0.05)" : "rgba(37, 99, 235, 0.045)";
  const codeFont = options.font === "default" ? FONT_STACKS.mono : styled.fontStack;

  const css = `
${styled.css}
.wt-blueprint { padding: 19px 21px; display: flex; flex-direction: column; }
.wt-bp-inner { display: flex; flex-direction: column; gap: 12px; }
.wt-bp-titleblock {
  height: ${TITLE_BLOCK_HEIGHT}px;
  border: 1px solid transparent;
  border-radius: 2px;
  display: flex;
  flex-direction: column;
}
.wt-bp-strip {
  height: 22px; padding: 0 9px; border-bottom: 1px solid transparent;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-family: ${codeFont}; font-size: 9.5px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.7px;
}
.wt-bp-head-main {
  flex: 1; padding: 0 9px; display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.wt-bp-reticle {
  width: 26px; height: 26px; border: 1px solid transparent; border-radius: 2px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
}
.wt-bp-table {
  height: ${SPEC_TABLE_HEIGHT}px;
  display: grid;
  border: 1px solid transparent;
  border-radius: 2px;
}
.wt-bp-cell {
  padding: 7px 10px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-left: 1px solid transparent;
}
.wt-bp-cell-first { border-left: none; }
.wt-bp-frame {
  padding: 11px 12px;
  border: 1px solid transparent;
  border-radius: 2px;
}
.wt-bp-frame-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  height: 14px; margin-bottom: 6px;
}
.wt-kpi-label {
  font-family: ${codeFont};
  font-size: 9.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.7px;
  line-height: 12px; margin-bottom: 4px;
}
.wt-kpi-value {
  font-family: ${codeFont};
  font-size: 13.5px; font-weight: 600; line-height: 18px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.wt-section-label {
  font-family: ${codeFont};
  line-height: 14px; font-size: 10px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.7px;
}
.wt-bp-footer {
  font-family: ${codeFont};
  height: ${FOOTER_HEIGHT}px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 10px; line-height: 16px; padding-top: 8px; border-top: 1px dashed transparent;
}
.wt-status-box { padding: 12px 14px; border-radius: 2px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  const w = size.width;
  const h = size.height;

  const specCells: Array<{ idx: string; label: string; value: string; accent?: boolean }> = [];
  if (sec.showTotal) specCells.push({ idx: "01", label: "Total", value: data.totalText });
  if (sec.showDailyAvg) specCells.push({ idx: "02", label: "Daily Avg", value: data.dailyAvgText });
  if (sec.showBestDay && data.bestDay) {
    specCells.push({ idx: "03", label: "Peak Day", value: data.bestDay.text, accent: true });
  }

  return (
    <div
      className={`${styled.rootClass} wt-blueprint`}
      style={{
        width: `${w}px`,
        height: `${h}px`,
        background: palette.surface,
        color: palette.ink,
        borderRadius: `${options.radius}px`,
        border: styled.borderCss,
        fontFamily: styled.fontStack,
      }}
    >
      <style>{css}</style>
      {showNativeBlueprint && (
        <div className="wt-style-bg" aria-hidden="true">
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" style={{ display: "block" }}>
            <defs>
              <pattern id={bpPatternId} width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 10 0 L 10 40 M 20 0 L 20 40 M 30 0 L 30 40 M 0 10 L 40 10 M 0 20 L 40 20 M 0 30 L 40 30"
                  stroke={minorGrid}
                  strokeWidth="0.7"
                />
                <path d="M 40 0 L 0 0 0 40" stroke={majorGrid} strokeWidth="1" />
              </pattern>
              <radialGradient id={bpMaskGradId} cx="50%" cy="46%" r="65%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="70%" stopColor="#ffffff" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.22" />
              </radialGradient>
              <mask id={bpMaskId}>
                <rect width={w} height={h} fill={`url(#${bpMaskGradId})`} />
              </mask>
            </defs>
            <rect width={w} height={h} fill={`url(#${bpPatternId})`} mask={`url(#${bpMaskId})`} />
            <path
              d={`M 9 18 V 9 H 18 M ${w - 18} 9 H ${w - 9} V 18 M 9 ${h - 18} V ${h - 9} H 18 M ${w - 18} ${h - 9} H ${w - 9} V ${h - 18}`}
              stroke={palette.accent}
              strokeOpacity="0.52"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      )}
      <StyleLayers
        options={options}
        palette={palette}
        width={w}
        height={h}
        seed={`${data.username}-blueprint`}
      />
      <div className="wt-content-layer wt-bp-inner">
        {sec.showHeader && (
          <header
            className="wt-bp-titleblock"
            style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
          >
            <div className="wt-bp-strip" style={{ borderBottomColor: palette.hairline }}>
              <span
                style={{
                  color: palette.accent,
                  minWidth: 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                DWG WT-01 · SPEC // {data.source.toUpperCase()}
              </span>
              <span
                style={{
                  color: palette.inkMute,
                  flexShrink: 0,
                  maxWidth: "56%",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {formatResponsiveRangeLabel(data.rangeLabel, w, {
                  reservePx: 235,
                  charWidthPx: 6.4,
                })}
              </span>
            </div>
            <div className="wt-bp-head-main">
              <div style={{ display: "flex", alignItems: "center", gap: "9px", minWidth: 0, flex: 1 }}>
                <div className="wt-bp-reticle" style={{ borderColor: palette.hairline }}>
                  <IdeMark
                    editorName={error ? undefined : data.editors[0]?.name}
                    color={palette.ink}
                    accent={palette.accent}
                    mode={effectiveMode}
                    size={16}
                    seed={`${data.username}-blueprint`}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      lineHeight: "17px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {truncateText(options.title ?? "Coding Activity", 60)}
                  </div>
                  <div
                    style={{
                      fontFamily: codeFont,
                      fontSize: "10.5px",
                      lineHeight: "14px",
                      color: palette.inkMute,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    AUTHOR: {truncateText(data.displayName, 32)}
                  </div>
                </div>
              </div>
              <span
                style={{
                  flexShrink: 0,
                  padding: "2px 7px",
                  borderRadius: "2px",
                  border: `1px solid ${palette.hairline}`,
                  fontFamily: codeFont,
                  fontSize: "10px",
                  color: palette.accent,
                }}
              >
                SCALE 1:1
              </span>
            </div>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={w} horizontalInset={72} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div
                className="wt-bp-table"
                style={{
                  gridTemplateColumns: `repeat(${specCells.length}, minmax(0, 1fr))`,
                  backgroundColor: palette.surfaceSoft,
                  borderColor: palette.hairline,
                }}
              >
                {specCells.map((cell, idx) => (
                  <div
                    key={cell.idx}
                    className={idx === 0 ? "wt-bp-cell wt-bp-cell-first" : "wt-bp-cell"}
                    style={idx > 0 ? { borderLeftColor: palette.hairline } : undefined}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>
                      {cell.idx} {cell.label}
                    </div>
                    <div
                      className="wt-kpi-value"
                      style={{ color: cell.accent ? palette.accent : palette.ink }}
                    >
                      {truncateText(cell.value, 18)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {sec.showLangs && (
              <section
                className="wt-bp-frame"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <div className="wt-bp-frame-head">
                  <span className="wt-section-label" style={{ color: palette.inkFaint }}>
                    {"[FIG. 01] LANGUAGE MATRIX"}
                  </span>
                  <span
                    style={{
                      fontFamily: codeFont,
                      fontSize: "9.5px",
                      color: palette.accent,
                    }}
                  >
                    [{data.languages.length} LANGS]
                  </span>
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-blueprint`}
                  cardWidth={w - 20}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section
                className="wt-bp-frame"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <div className="wt-bp-frame-head">
                  <span className="wt-section-label" style={{ color: palette.inkFaint }}>
                    {"[FIG. 02] REPOSITORIES"}
                  </span>
                  <span
                    style={{
                      fontFamily: codeFont,
                      fontSize: "9.5px",
                      color: palette.accent,
                    }}
                  >
                    [{data.projects.length} PROJ]
                  </span>
                </div>
                <ProjectsGrid
                  projects={data.projects}
                  cardWidth={w}
                  palette={palette}
                  chipBg={palette.surface}
                />
              </section>
            )}
          </>
        )}

        {sec.showFooter && (
          <footer className="wt-bp-footer" style={{ borderTopColor: palette.hairline }}>
            <span
              style={{
                minWidth: 0,
                color: palette.inkMute,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {error ? sec.footerItems.join("  ·  ") : `REV 1.0 | ${sec.footerItems.join(" · ")}`}
            </span>
            <span
              style={{
                color: palette.accent,
                flexShrink: 0,
                padding: "1px 6px",
                borderRadius: "2px",
                border: `1px solid ${palette.hairline}`,
              }}
            >
              {data.fromCache ? "CACHE · TRACE" : "Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

export const blueprintTheme: ThemeDefinition = {
  name: "blueprint",
  label: "Blueprint",
  supportedParams: OPTION_NAMES,
  measure: blueprintMeasure,
  Component: BlueprintCard,
};
