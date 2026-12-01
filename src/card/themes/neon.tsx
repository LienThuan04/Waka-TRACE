import type { CardProps, CardSize, ThemeDefinition } from "@/card/types";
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
import { IdeMark } from "@/card/parts/ide-icons";
import {
  type EditorialPalette,
  resolveCardBackground,
  resolveEffectiveMode,
  truncateText,
} from "@/card/parts/theme-kit";
import { cardStyle } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { GRADIENT_PATTERNS } from "@/lib/style-options";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 46; // 20px*2 + 2px border + 4px cushion
const HEADER_HEIGHT = 38;
const SECTION_GAP = 14;
const KPI_ROW_HEIGHT = 56;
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
  if (effective === "light") {
    return {
      surface,
      surfaceSoft: options.bg ? "rgba(255, 255, 255, 0.85)" : "#ffffff",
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
    surfaceSoft: options.bg ? "rgba(19, 17, 43, 0.72)" : "#13112b",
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
    if (sec.kpiCount > 0) blocks.push(KPI_ROW_HEIGHT);
    if (sec.showLangs) {
      blocks.push(
        SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        SECTION_TITLE_HEIGHT + measureProjectsGrid(data.projects.length, width),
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
  const showNeonAura = !GRADIENT_PATTERNS.includes(options.pattern);

  const css = `
${styled.css}
.wt-neon { padding: 20px 22px; display: flex; flex-direction: column; }
.wt-neon-aura {
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background: ${
    isDark
      ? "radial-gradient(circle at 12% 10%, rgba(201, 180, 250, 0.2), transparent 46%), radial-gradient(circle at 88% 92%, rgba(45, 212, 191, 0.18), transparent 46%)"
      : "radial-gradient(circle at 12% 10%, rgba(201, 180, 250, 0.3), transparent 46%)"
  };
}
.wt-neon-inner { display: flex; flex-direction: column; gap: 14px; }
.wt-neon-header { height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wt-kpi-grid { display: grid; gap: 8px; }
.wt-kpi-tile { height: 56px; padding: 9px 11px; border-radius: 8px; border: 1px solid transparent; min-width: 0; }
.wt-kpi-label { font-size: 11px; font-weight: 500; line-height: 13px; margin-bottom: 4px; }
.wt-kpi-value { font-size: 14px; font-weight: 600; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-section-label { height: 14px; line-height: 14px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
.wt-neon-footer { height: 28px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; line-height: 16px; padding-top: 10px; border-top: 1px solid transparent; }
.wt-status-box { padding: 12px 14px; border-radius: 8px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  return (
    <div
      className={`${styled.rootClass} wt-neon`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background: palette.surface,
        color: palette.ink,
        borderRadius: `${options.radius}px`,
        border: options.border === "subtle" ? `1px solid ${palette.accent}` : styled.borderCss,
      }}
    >
      <style>{css}</style>
      {showNeonAura && <div className="wt-neon-aura" aria-hidden="true" />}
      <StyleLayers
        options={options}
        palette={palette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-neon`}
      />
      <div className="wt-content-layer wt-neon-inner">
        {sec.showHeader && (
          <header className="wt-neon-header">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                seed={`${data.username}-neon`}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "16px", fontWeight: 600, lineHeight: "18px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {truncateText(options.title ?? "Coding Activity", 38)}
                </div>
                <div style={{ fontSize: "11px", lineHeight: "15px", color: palette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {truncateText(`${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`, 40)}
                </div>
              </div>
            </div>
            <span
              style={{
                flexShrink: 0,
                padding: "4px 10px",
                borderRadius: "9999px",
                backgroundColor: palette.pillBg,
                color: palette.pillText,
                border: `1px solid ${palette.accent}`,
                fontSize: "11px",
                fontWeight: 540,
                lineHeight: "14px",
              }}
            >
              {truncateText(data.rangeLabel, 22)}
            </span>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div
                className="wt-kpi-grid"
                style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
              >
                {sec.showTotal && (
                  <div
                    className="wt-kpi-tile"
                    style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>Total Time</div>
                    <div className="wt-kpi-value" style={{ color: palette.accent }}>
                      {truncateText(data.totalText, 18)}
                    </div>
                  </div>
                )}
                {sec.showDailyAvg && (
                  <div
                    className="wt-kpi-tile"
                    style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>Daily Avg</div>
                    <div className="wt-kpi-value" style={{ color: palette.ink }}>
                      {truncateText(data.dailyAvgText, 18)}
                    </div>
                  </div>
                )}
                {sec.showBestDay && data.bestDay && (
                  <div
                    className="wt-kpi-tile"
                    style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>Best Day</div>
                    <div className="wt-kpi-value" style={{ color: palette.ink }}>
                      {truncateText(data.bestDay.text, 18)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {sec.showLangs && (
              <section>
                <div className="wt-section-label" style={{ color: palette.inkFaint }}>
                  Top Languages
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-neon`}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section>
                <div className="wt-section-label" style={{ color: palette.inkFaint }}>
                  Projects
                </div>
                <ProjectsGrid
                  projects={data.projects}
                  cardWidth={size.width}
                  palette={palette}
                />
              </section>
            )}
          </>
        )}

        {sec.showFooter && (
          <footer className="wt-neon-footer" style={{ borderTopColor: palette.hairline }}>
            <span style={{ color: palette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {sec.footerItems.join("  ·  ")}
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
