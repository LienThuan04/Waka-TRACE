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
import { buildLinearGradient } from "@/lib/waka/colors";
import { cardStyle } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { GRADIENT_PATTERNS } from "@/lib/style-options";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 42; // 18px*2 + 2px border + 4px cushion
const HEADER_HEIGHT = 38;
const SECTION_GAP = 12;
const KPI_ROW_HEIGHT = 56;
const PANEL_PAD_Y = 26; // 11px*2 + 2px border + 2px cushion
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_HEIGHT = 28;

function getGlassPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  if (effective === "light") {
    return {
      surface: options.bg ?? "#f3efff",
      surfaceSoft: "rgba(255, 255, 255, 0.78)",
      ink: "#292827",
      inkMute: "#5f5c66",
      inkFaint: "#85818d",
      hairline: "rgba(27, 25, 56, 0.14)",
      accent: options.accent ?? "#1b1938",
      pillBg: "rgba(27, 25, 56, 0.9)",
      pillText: "#ffffff",
      barTrack: "rgba(27, 25, 56, 0.12)",
    };
  }
  return {
    surface: options.bg ?? "#14122b",
    surfaceSoft: "rgba(255, 255, 255, 0.08)",
    ink: "#ffffff",
    inkMute: "rgba(255, 255, 255, 0.78)",
    inkFaint: "rgba(255, 255, 255, 0.52)",
    hairline: "rgba(255, 255, 255, 0.18)",
    accent: options.accent ?? "#c9b4fa",
    pillBg: "rgba(201, 180, 250, 0.22)",
    pillText: "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.16)",
  };
}

export function glassMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(HEADER_HEIGHT);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 70));
  } else {
    if (sec.kpiCount > 0) blocks.push(KPI_ROW_HEIGHT);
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

export function GlassCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getGlassPalette(rawOptions);
  const styled = cardStyle(rawOptions, glassTheme.supportedParams, palette);
  const options = styled.options;
  const size = glassMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const isDark = effectiveMode === "dark";
  const showGlassOrbs = !GRADIENT_PATTERNS.includes(options.pattern);

  const defaultGlassBackdrop = isDark
    ? "linear-gradient(135deg, #1b1938 0%, #261c4f 52%, #0e3030 100%)"
    : "linear-gradient(135deg, #f3efff 0%, #fafaf8 52%, #e6f4f4 100%)";

  const backdropCss =
    options.bg === "transparent"
      ? "transparent"
      : options.bg === "gradient"
        ? resolveCardBackground(
            defaultGlassBackdrop,
            options.bg,
            options.gradient,
            options.gradient_angle,
          )
        : options.bg
          ? options.bg
          : options.gradient.length >= 2
            ? buildLinearGradient(options.gradient, options.gradient_angle)
            : defaultGlassBackdrop;

  const css = `
${styled.css}
.wt-glass { padding: 18px 20px; display: flex; flex-direction: column; }
.wt-glass-orb {
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background: ${
    isDark
      ? "radial-gradient(circle at 15% 18%, rgba(201, 180, 250, 0.28), transparent 44%), radial-gradient(circle at 88% 82%, rgba(45, 212, 191, 0.22), transparent 46%)"
      : "radial-gradient(circle at 15% 18%, rgba(201, 180, 250, 0.35), transparent 46%), radial-gradient(circle at 88% 82%, rgba(21, 85, 85, 0.14), transparent 46%)"
  };
}
.wt-glass-inner { display: flex; flex-direction: column; gap: 12px; }
.wt-glass-header { height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wt-glass-pane {
  padding: 11px 13px; border-radius: 12px; border: 1px solid transparent;
  backdrop-filter: blur(12px);
}
.wt-glass-kpis { display: grid; gap: 8px; }
.wt-glass-kpi { height: 56px; padding: 9px 11px; border-radius: 10px; border: 1px solid transparent; min-width: 0; }
.wt-kpi-label { font-size: 11px; font-weight: 500; line-height: 13px; margin-bottom: 4px; }
.wt-kpi-value { font-size: 14px; font-weight: 600; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-section-label { height: 14px; line-height: 14px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
.wt-glass-footer { height: 28px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; line-height: 16px; padding-top: 10px; border-top: 1px solid transparent; }
.wt-status-box { padding: 12px 14px; border-radius: 12px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  return (
    <div
      className={`${styled.rootClass} wt-glass`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background: backdropCss,
        color: palette.ink,
        borderRadius: `${options.radius}px`,
        border: styled.borderCss,
      }}
    >
      <style>{css}</style>
      {showGlassOrbs && <div className="wt-glass-orb" aria-hidden="true" />}
      <StyleLayers
        options={options}
        palette={palette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-glass`}
      />
      <div className="wt-content-layer wt-glass-inner">
        {sec.showHeader && (
          <header className="wt-glass-header">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                seed={`${data.username}-glass`}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "15px", fontWeight: 600, lineHeight: "18px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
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
                border: `1px solid ${palette.hairline}`,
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
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={70} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div
                className="wt-glass-kpis"
                style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
              >
                {sec.showTotal && (
                  <div
                    className="wt-glass-kpi"
                    style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>Total Time</div>
                    <div className="wt-kpi-value" style={{ color: palette.ink }}>
                      {truncateText(data.totalText, 18)}
                    </div>
                  </div>
                )}
                {sec.showDailyAvg && (
                  <div
                    className="wt-glass-kpi"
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
                    className="wt-glass-kpi"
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
              <section
                className="wt-glass-pane"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <div className="wt-section-label" style={{ color: palette.inkFaint }}>
                  Top Languages
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-glass`}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section
                className="wt-glass-pane"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <div className="wt-section-label" style={{ color: palette.inkFaint }}>
                  Projects
                </div>
                <ProjectsGrid
                  projects={data.projects}
                  cardWidth={size.width}
                  palette={palette}
                  chipBg={isDark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.9)"}
                />
              </section>
            )}
          </>
        )}

        {sec.showFooter && (
          <footer className="wt-glass-footer" style={{ borderTopColor: palette.hairline }}>
            <span style={{ color: palette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {sec.footerItems.join("  ·  ")}
            </span>
            <span style={{ color: palette.inkFaint, flexShrink: 0 }}>
              {data.fromCache ? "Cached · Waka-TRACE" : "Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

export const glassTheme: ThemeDefinition = {
  name: "glass",
  label: "Glass",
  supportedParams: OPTION_NAMES,
  measure: glassMeasure,
  Component: GlassCard,
};
