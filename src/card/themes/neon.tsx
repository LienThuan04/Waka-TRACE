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
  truncateText,
} from "@/card/parts/theme-kit";
import { cardStyle } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { FONT_STACKS, GRADIENT_PATTERNS } from "@/lib/style-options";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 46; // 20px*2 + 2px border + 4px cushion
const HEADER_HEIGHT = 48;
const SECTION_GAP = 14;
const KPI_STRIP_HEIGHT = 48;
const PANEL_PAD_Y = 26; // 11px*2 + 2px border + 2px cushion
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_HEIGHT = 28;

function getNeonPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const surface = resolveCardBackground(
    options.bg ?? (effective === "light" ? "#f8f7ff" : "#0b0a1a"),
    options.bg,
    options.gradient,
    options.gradient_angle,
  );
  const useTranslucentPanels = Boolean(options.bg) || options.pattern !== "none";
  if (effective === "light") {
    return {
      surface,
      surfaceSoft: useTranslucentPanels ? "rgba(255, 255, 255, 0.74)" : "#ffffff",
      ink: "#1b1938",
      inkMute: "#55506d",
      inkFaint: "#7d7896",
      hairline: options.bg ? "rgba(27, 25, 56, 0.16)" : "#dcd4ff",
      accent: options.accent ?? "#6d28d9",
      pillBg: "#0e3030",
      pillText: "#ffffff",
      barTrack: "#ebe5ff",
    };
  }
  return {
    surface,
    surfaceSoft: useTranslucentPanels ? "rgba(19, 17, 43, 0.56)" : "#13112b",
    ink: "#ffffff",
    inkMute: "rgba(255, 255, 255, 0.78)",
    inkFaint: "#c9b4fa",
    hairline: options.bg ? "rgba(201, 180, 250, 0.25)" : "#3a2d6b",
    accent: options.accent ?? "#2dd4bf",
    pillBg: "#155555",
    pillText: "#ffffff",
    barTrack: "rgba(201, 180, 250, 0.16)",
  };
}

export function neonMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(HEADER_HEIGHT);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) blocks.push(KPI_STRIP_HEIGHT);
    if (sec.showLangs) {
      blocks.push(
        PANEL_PAD_Y + SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        PANEL_PAD_Y + SECTION_TITLE_HEIGHT + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(FOOTER_HEIGHT);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * SECTION_GAP;
  return { width, height: OUTER_PAD_Y + totalBlocks + gaps };
}

export function NeonCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getNeonPalette(rawOptions);
  const styled = cardStyle(rawOptions, neonTheme.supportedParams, palette);
  const options = styled.options;
  const size = neonMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const isDark = effectiveMode === "dark";
  const showNeonAura =
    options.bg !== "transparent" && !GRADIENT_PATTERNS.includes(options.pattern);
  const secondaryGlow = isDark ? "#c9b4fa" : "#06b6d4";
  const codeFont = options.font === "default" ? FONT_STACKS.mono : styled.fontStack;

  const css = `
${styled.css}
.wt-neon { padding: 20px 22px; display: flex; flex-direction: column; }
.wt-neon-beam {
  position: absolute; top: 0; left: 0; right: 0; height: 3px; z-index: 2; pointer-events: none;
  background: linear-gradient(90deg, ${palette.accent}, ${secondaryGlow}, ${palette.accent});
}
.wt-neon-hud-corners {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
}
.wt-neon-aura {
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background: ${
    isDark
      ? "radial-gradient(circle at 12% 10%, rgba(201, 180, 250, 0.22), transparent 46%), radial-gradient(circle at 88% 92%, rgba(45, 212, 191, 0.2), transparent 46%)"
      : "radial-gradient(circle at 12% 10%, rgba(201, 180, 250, 0.32), transparent 46%)"
  };
}
.wt-neon-inner { display: flex; flex-direction: column; gap: 14px; }
.wt-neon-header { height: ${HEADER_HEIGHT}px; display: flex; flex-direction: column; justify-content: space-between; }
.wt-neon-eyebrow {
  font-family: ${codeFont};
  font-size: 9.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;
  line-height: 12px; display: flex; align-items: center; gap: 6px;
}
.wt-neon-dot { width: 6px; height: 6px; border-radius: 9999px; flex-shrink: 0; }
.wt-neon-head-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; height: 32px; }
.wt-neon-readout {
  height: ${KPI_STRIP_HEIGHT}px;
  display: grid;
  gap: 12px;
  align-items: center;
}
.wt-neon-stat {
  border-left: 2px solid transparent;
  padding-left: 10px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 40px;
}
.wt-neon-stat-label {
  font-family: ${codeFont};
  font-size: 9.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.7px;
  line-height: 12px; margin-bottom: 4px;
}
.wt-neon-hero-val {
  font-size: 17px; font-weight: 700; line-height: 20px; letter-spacing: -0.2px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums;
}
.wt-neon-stat-val {
  font-size: 14px; font-weight: 600; line-height: 18px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums;
}
.wt-neon-panel {
  padding: 11px 13px; border-radius: 8px; border: 1px solid transparent;
}
.wt-section-label {
  font-family: ${codeFont};
  height: 14px; line-height: 14px; font-size: 10.5px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 6px;
}
.wt-neon-footer {
  height: 28px; display: flex; align-items: center; justify-content: space-between;
  font-family: ${codeFont};
  font-size: 10.5px; line-height: 16px; padding-top: 10px; border-top: 1px solid transparent;
}
.wt-status-box { padding: 12px 14px; border-radius: 8px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  const w = size.width;
  const h = size.height;

  return (
    <div
      className={`${styled.rootClass} wt-neon wt-neon-hud`}
      style={{
        width: `${w}px`,
        height: `${h}px`,
        background: palette.surface,
        color: palette.ink,
        borderRadius: `${options.radius}px`,
        border: options.border === "subtle" ? `1px solid ${palette.accent}` : styled.borderCss,
        fontFamily: styled.fontStack,
      }}
    >
      <style>{css}</style>
      <div className="wt-neon-beam" aria-hidden="true" />
      <svg
        className="wt-neon-hud-corners"
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d={`M 8 18 V 8 H 18 M ${w - 18} 8 H ${w - 8} V 18 M 8 ${h - 18} V ${h - 8} H 18 M ${w - 18} ${h - 8} H ${w - 8} V ${h - 18}`}
          stroke={palette.accent}
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />
      </svg>
      {showNeonAura && <div className="wt-neon-aura" aria-hidden="true" />}
      <StyleLayers
        options={options}
        palette={palette}
        width={w}
        height={h}
        seed={`${data.username}-neon`}
      />
      <div className="wt-content-layer wt-neon-inner">
        {sec.showHeader && (
          <header className="wt-neon-header">
            <div className="wt-neon-eyebrow" style={{ color: palette.accent }}>
              <span className="wt-neon-dot" style={{ backgroundColor: palette.accent }} />
              <span>{error ? "Status Notice" : `Live Telemetry · ${data.source.toUpperCase()}`}</span>
            </div>
            <div className="wt-neon-head-row">
              <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: 1 }}>
                <IdeMark
                  editorName={error ? undefined : data.editors[0]?.name}
                  color={palette.ink}
                  accent={palette.accent}
                  mode={effectiveMode}
                  seed={`${data.username}-neon`}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "15.5px",
                      fontWeight: 600,
                      lineHeight: "18px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {truncateText(options.title ?? "Coding Activity", 60)}
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      lineHeight: "14px",
                      color: palette.inkMute,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {truncateText(`@${data.displayName}`, 40)}
                  </div>
                </div>
              </div>
              <span
                style={{
                  flexShrink: 0,
                  maxWidth: "56%",
                  padding: "4px 9px",
                  borderRadius: "6px",
                  backgroundColor: palette.pillBg,
                  color: palette.pillText,
                  border: `1px solid ${palette.accent}`,
                  fontFamily: codeFont,
                  fontSize: "10.5px",
                  fontWeight: 600,
                  lineHeight: "13px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {formatResponsiveRangeLabel(data.rangeLabel, w, {
                  reservePx: 230,
                  charWidthPx: 6.6,
                })}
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
                className="wt-neon-readout"
                style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
              >
                {sec.showTotal && (
                  <div className="wt-neon-stat" style={{ borderLeftColor: palette.accent }}>
                    <div className="wt-neon-stat-label" style={{ color: palette.inkFaint }}>
                      Total Time
                    </div>
                    <div className="wt-neon-hero-val" style={{ color: palette.accent }}>
                      {truncateText(data.totalText, 18)}
                    </div>
                  </div>
                )}
                {sec.showDailyAvg && (
                  <div className="wt-neon-stat" style={{ borderLeftColor: secondaryGlow }}>
                    <div className="wt-neon-stat-label" style={{ color: palette.inkFaint }}>
                      Daily Avg
                    </div>
                    <div className="wt-neon-stat-val" style={{ color: palette.ink }}>
                      {truncateText(data.dailyAvgText, 18)}
                    </div>
                  </div>
                )}
                {sec.showBestDay && data.bestDay && (
                  <div className="wt-neon-stat" style={{ borderLeftColor: palette.hairline }}>
                    <div className="wt-neon-stat-label" style={{ color: palette.inkFaint }}>
                      Peak Day
                    </div>
                    <div className="wt-neon-stat-val" style={{ color: palette.ink }}>
                      {truncateText(data.bestDay.text, 18)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {sec.showLangs && (
              <section
                className="wt-neon-panel"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <div className="wt-section-label" style={{ color: palette.accent }}>
                  {"[01 // TOP LANGUAGES]"}
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-neon`}
                  cardWidth={w - 20}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section
                className="wt-neon-panel"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <div className="wt-section-label" style={{ color: palette.accent }}>
                  {"[02 // ACTIVE PROJECTS]"}
                </div>
                <ProjectsGrid
                  projects={data.projects}
                  cardWidth={w}
                  palette={palette}
                />
              </section>
            )}
          </>
        )}

        {sec.showFooter && (
          <footer className="wt-neon-footer" style={{ borderTopColor: palette.hairline }}>
            <span
              style={{
                minWidth: 0,
                color: palette.inkMute,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {error ? sec.footerItems.join("  ·  ") : `SYS // ${sec.footerItems.join(" · ")}`}
            </span>
            <span style={{ color: palette.accent, flexShrink: 0 }}>
              {data.fromCache ? "Cached · Waka-TRACE" : "Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

export const neonTheme: ThemeDefinition = {
  name: "neon",
  label: "Neon",
  supportedParams: OPTION_NAMES,
  measure: neonMeasure,
  Component: NeonCard,
};
