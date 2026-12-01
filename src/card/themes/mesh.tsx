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
  resolveCardBackground,
  resolveEffectiveMode,
  truncateText,
} from "@/card/parts/theme-kit";
import { cardStyle, hexToRgba, resolveGradientStops } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { GRADIENT_PATTERNS } from "@/lib/style-options";
import { buildLinearGradient } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 44; // 19px*2 + 2px border + 4px cushion
const HEADER_HEIGHT = 38;
const SECTION_GAP = 14;
const KPI_ROW_HEIGHT = 56;
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_HEIGHT = 28;

function getMeshPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  if (effective === "light") {
    return {
      surface: options.bg ?? "#faf8ff",
      surfaceSoft: "rgba(255, 255, 255, 0.72)",
      ink: "#1e1b2e",
      inkMute: "#55506d",
      inkFaint: "#7d7796",
      hairline: "rgba(27, 25, 56, 0.14)",
      accent: options.accent ?? "#5b21b6",
      pillBg: "#1b1938",
      pillText: "#ffffff",
      barTrack: "rgba(27, 25, 56, 0.11)",
    };
  }
  return {
    surface: options.bg ?? "#0e0c1f",
    surfaceSoft: "rgba(255, 255, 255, 0.08)",
    ink: "#ffffff",
    inkMute: "rgba(255, 255, 255, 0.78)",
    inkFaint: "rgba(255, 255, 255, 0.56)",
    hairline: "rgba(255, 255, 255, 0.18)",
    accent: options.accent ?? "#c9b4fa",
    pillBg: "rgba(21, 85, 85, 0.92)",
    pillText: "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.16)",
  };
}

export function meshMeasure(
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

export function MeshCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getMeshPalette(rawOptions);
  const styled = cardStyle(rawOptions, meshTheme.supportedParams, palette);
  const options = styled.options;
  const size = meshMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const isDark = effectiveMode === "dark";

  const meshStops = resolveGradientStops(options, palette);
  const m0 = hexToRgba(meshStops[0] ?? "#c9b4fa", isDark ? 0.38 : 0.42);
  const m1 = hexToRgba(meshStops[1] ?? "#3f2b96", isDark ? 0.34 : 0.28);
  const m2 = hexToRgba(meshStops[meshStops.length - 1] ?? "#155555", isDark ? 0.42 : 0.24);

  const defaultMeshBackdrop = isDark
    ? "linear-gradient(135deg, #0e0c1f 0%, #1b1938 56%, #0e3030 100%)"
    : "linear-gradient(135deg, #f8f5ff 0%, #ffffff 55%, #eef9f8 100%)";

  const background =
    options.bg === "transparent"
      ? "transparent"
      : options.bg === "gradient"
        ? resolveCardBackground(
            defaultMeshBackdrop,
            options.bg,
            options.gradient,
            options.gradient_angle,
          )
        : options.bg
          ? options.bg
          : options.gradient.length >= 2
            ? buildLinearGradient(options.gradient, options.gradient_angle)
            : defaultMeshBackdrop;

  const showAmbientMesh =
    options.bg !== "transparent" && !GRADIENT_PATTERNS.includes(options.pattern);

  const css = `
${styled.css}
.wt-mesh { padding: 19px 21px; display: flex; flex-direction: column; }
.wt-mesh-canvas {
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(circle at 12% 14%, ${m0}, transparent 52%),
    radial-gradient(circle at 86% 20%, ${m1}, transparent 48%),
    radial-gradient(circle at 82% 88%, ${m2}, transparent 54%);
}
.wt-mesh-inner { display: flex; flex-direction: column; gap: 14px; }
.wt-mesh-header { height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wt-mesh-kpis { display: grid; gap: 8px; }
.wt-mesh-kpi {
  height: 56px; padding: 9px 11px; border-radius: 10px; border: 1px solid transparent;
  backdrop-filter: blur(10px); min-width: 0;
}
.wt-kpi-label { font-size: 11px; font-weight: 500; line-height: 13px; margin-bottom: 4px; }
.wt-kpi-value { font-size: 14px; font-weight: 600; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-section-label { height: 14px; line-height: 14px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
.wt-mesh-footer { height: 28px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; line-height: 16px; padding-top: 10px; border-top: 1px solid transparent; }
.wt-status-box { padding: 12px 14px; border-radius: 10px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  return (
    <div
      className={`${styled.rootClass} wt-mesh`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background,
        color: palette.ink,
        borderRadius: `${options.radius}px`,
        border: styled.borderCss,
      }}
    >
      <style>{css}</style>
      {showAmbientMesh && <div className="wt-mesh-canvas" aria-hidden="true" />}
      <StyleLayers
        options={options}
        palette={palette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-mesh`}
      />
      <div className="wt-content-layer wt-mesh-inner">
        {sec.showHeader && (
          <header className="wt-mesh-header">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                seed={`${data.username}-mesh`}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "15px", fontWeight: 600, lineHeight: "18px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {truncateText(options.title ?? "Coding Activity", 40)}
                </div>
                <div style={{ fontSize: "11px", lineHeight: "15px", color: palette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {truncateText(`${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`, 42)}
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
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div
                className="wt-mesh-kpis"
                style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
              >
                {sec.showTotal && (
                  <div
                    className="wt-mesh-kpi"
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
                    className="wt-mesh-kpi"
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
                    className="wt-mesh-kpi"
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
                  seed={`${data.username}-mesh`}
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
                  chipBg={palette.surfaceSoft}
                />
              </section>
            )}
          </>
        )}

        {sec.showFooter && (
          <footer className="wt-mesh-footer" style={{ borderTopColor: palette.hairline }}>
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

export const meshTheme: ThemeDefinition = {
  name: "mesh",
  label: "Mesh",
  supportedParams: OPTION_NAMES,
  measure: meshMeasure,
  Component: MeshCard,
};
