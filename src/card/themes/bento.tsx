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
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 38; // 16px*2 + 2px border + 4px cushion
const TILE_GAP = 10;
const HEADER_TILE_HEIGHT = 58;
const KPI_ROW_HEIGHT = 56;
const TILE_PAD_Y = 26; // 11px*2 + 2px border + 2px cushion
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_TILE_HEIGHT = 34;

function getBentoPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const surface = resolveCardBackground(
    options.bg ?? (effective === "light" ? "#f6f8fa" : "#161b22"),
    options.bg,
    options.gradient,
    options.gradient_angle,
  );
  if (effective === "light") {
    return {
      surface,
      surfaceSoft: options.bg ? "rgba(255, 255, 255, 0.86)" : "#ffffff",
      ink: "#292827",
      inkMute: "#64615e",
      inkFaint: "#8a8682",
      hairline: options.bg ? "rgba(27, 25, 56, 0.14)" : "#e8e4dd",
      accent: options.accent ?? "#1b1938",
      pillBg: options.accent ?? "#1b1938",
      pillText: "#ffffff",
      barTrack: "#ebe8e2",
    };
  }
  return {
    surface,
    surfaceSoft: options.bg ? "rgba(13, 17, 23, 0.72)" : "#0d1117",
    ink: "#f0f6fc",
    inkMute: "#a2aab3",
    inkFaint: "#8a929b",
    hairline: options.bg ? "rgba(255, 255, 255, 0.16)" : "#30363d",
    accent: options.accent ?? "#c9b4fa",
    pillBg: "#155555",
    pillText: "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.12)",
  };
}

export function bentoMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(320, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(HEADER_TILE_HEIGHT);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 64));
  } else {
    if (sec.kpiCount > 0) blocks.push(KPI_ROW_HEIGHT);
    if (sec.showLangs) {
      blocks.push(
        TILE_PAD_Y + SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        TILE_PAD_Y + SECTION_TITLE_HEIGHT + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(FOOTER_TILE_HEIGHT);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * TILE_GAP;
  return { width, height: OUTER_PAD_Y + totalBlocks + gaps };
}

export function BentoCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getBentoPalette(rawOptions);
  const styled = cardStyle(rawOptions, bentoTheme.supportedParams, palette);
  const options = styled.options;
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const size = bentoMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);

  const headerTileBg = "#1b1938";
  const headerInk = "#ffffff";
  const headerMute = "rgba(255, 255, 255, 0.72)";

  const css = `
${styled.css}
.wt-bento { padding: 16px; display: flex; flex-direction: column; }
.wt-bento-grid { display: flex; flex-direction: column; gap: 10px; }
.wt-bento-header {
  height: 58px; padding: 10px 14px; border-radius: 10px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.wt-bento-tile {
  padding: 11px 13px; border-radius: 10px; border: 1px solid transparent;
}
.wt-bento-kpis { display: grid; gap: 8px; }
.wt-bento-kpi { height: 56px; padding: 9px 11px; border-radius: 10px; border: 1px solid transparent; min-width: 0; }
.wt-kpi-label { font-size: 11px; font-weight: 500; line-height: 13px; margin-bottom: 4px; }
.wt-kpi-value { font-size: 14px; font-weight: 600; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-section-label { height: 14px; line-height: 14px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
.wt-bento-footer {
  height: 34px; padding: 0 12px; border-radius: 8px; border: 1px solid transparent;
  display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; line-height: 16px;
}
.wt-status-box { padding: 12px 14px; border-radius: 10px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  return (
    <div
      className={`${styled.rootClass} wt-bento`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background: palette.surface,
        color: palette.ink,
        borderRadius: `${options.radius}px`,
        border: styled.borderCss,
      }}
    >
      <style>{css}</style>
      <StyleLayers
        options={options}
        palette={palette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-bento`}
      />
      <div className="wt-content-layer wt-bento-grid">
        {sec.showHeader && (
          <header
            className="wt-bento-header"
            style={{ backgroundColor: headerTileBg, color: headerInk }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={headerInk}
                accent="#c9b4fa"
                mode="dark"
                seed={`${data.username}-bento`}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "15px", fontWeight: 600, lineHeight: "18px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {truncateText(options.title ?? "Coding Activity", 36)}
                </div>
                <div style={{ fontSize: "11px", lineHeight: "15px", color: headerMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {truncateText(`${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`, 40)}
                </div>
              </div>
            </div>
            <span
              style={{
                flexShrink: 0,
                padding: "4px 10px",
                borderRadius: "9999px",
                backgroundColor: "#155555",
                color: "#ffffff",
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
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={64} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div
                className="wt-bento-kpis"
                style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
              >
                {sec.showTotal && (
                  <div
                    className="wt-bento-kpi"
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
                    className="wt-bento-kpi"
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
                    className="wt-bento-kpi"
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
                className="wt-bento-tile"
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
                  seed={`${data.username}-bento`}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section
                className="wt-bento-tile"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <div className="wt-section-label" style={{ color: palette.inkFaint }}>
                  Projects
                </div>
                <ProjectsGrid
                  projects={data.projects}
                  cardWidth={size.width}
                  palette={palette}
                  chipBg={palette.surface}
                />
              </section>
            )}
          </>
        )}

        {sec.showFooter && (
          <footer
            className="wt-bento-footer"
            style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
          >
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

export const bentoTheme: ThemeDefinition = {
  name: "bento",
  label: "Bento",
  supportedParams: OPTION_NAMES,
  measure: bentoMeasure,
  Component: BentoCard,
};
