import type { CardProps, CardSize, ThemeDefinition } from "@/card/types";
import {
  LanguageChart,
  measureLanguageChart,
} from "@/card/parts/language-chart";
import { measureProjectsGrid, ProjectsGrid } from "@/card/parts/projects-grid";
import { measureStatusNotice, StatusNotice } from "@/card/parts/status-card";
import { IdeMark } from "@/card/parts/ide-icons";
import {
  formatResponsiveRangeLabel,
  getEditorialPalette,
  resolveCardBackground,
  resolveEffectiveMode,
  truncateText,
} from "@/card/parts/theme-kit";
import { cardStyle, hexToRgba } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { GRADIENT_PATTERNS } from "@/lib/style-options";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { buildEditorialCss } from "./editorial-css";

const OUTER_VERTICAL_CHROME = 46; // 20px*2 padding + 2px border + 4px cushion
const HEADER_HEIGHT = 38;
const SECTION_GAP = 14;
const KPI_ROW_HEIGHT = 56;
const SECTION_TITLE_HEIGHT = 20; // 14px label + 6px margin-bottom
const FOOTER_HEIGHT = 28;

interface EditorialMetrics {
  showHeader: boolean;
  showTotal: boolean;
  showDailyAvg: boolean;
  showBestDay: boolean;
  kpiCount: number;
  showLangs: boolean;
  showProjects: boolean;
  footerItems: string[];
  showFooter: boolean;
}

export function getCommonSections(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): EditorialMetrics {
  const showHeader = !options.hide_header;
  if (error) {
    return {
      showHeader,
      showTotal: false,
      showDailyAvg: false,
      showBestDay: false,
      kpiCount: 0,
      showLangs: false,
      showProjects: false,
      footerItems: [data.source === "wakapi" ? "Wakapi · Status" : "WakaTime · Status"],
      showFooter: true,
    };
  }

  const showTotal = !options.hide_total;
  const showDailyAvg = !options.hide_daily_avg;
  const showBestDay = !options.hide_best_day && Boolean(data.bestDay);
  const kpiCount = Number(showTotal) + Number(showDailyAvg) + Number(showBestDay);

  const showLangs = !options.hide_langs && data.languages.length > 0;
  const showProjects = !options.hide_projects && data.projects.length > 0;

  const footerItems: string[] = [];
  if (!options.hide_editors && data.editors.length > 0) {
    footerItems.push(
      `IDE: ${data.editors
        .slice(0, 2)
        .map((e) => e.name)
        .join(", ")}`,
    );
  }
  if (!options.hide_os && data.operatingSystems.length > 0) {
    footerItems.push(
      `OS: ${data.operatingSystems
        .slice(0, 2)
        .map((o) => o.name)
        .join(", ")}`,
    );
  }
  if (!options.hide_categories && data.categories.length > 0) {
    footerItems.push(
      data.categories
        .slice(0, 2)
        .map((c) => c.name)
        .join(" / "),
    );
  }
  if (data.aiModels.length > 0) {
    footerItems.push(
      `AI: ${data.aiModels
        .slice(0, 1)
        .map((m) => m.name)
        .join(", ")}`,
    );
  }

  return {
    showHeader,
    showTotal,
    showDailyAvg,
    showBestDay,
    kpiCount,
    showLangs,
    showProjects,
    footerItems,
    showFooter: footerItems.length > 0,
  };
}

export function editorialMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = options.width;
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

  const contentHeight = blocks.reduce((acc, h) => acc + h, 0);
  const gapsHeight = Math.max(0, blocks.length - 1) * SECTION_GAP;
  const height = OUTER_VERTICAL_CHROME + contentHeight + gapsHeight;

  return { width, height };
}

export function EditorialCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getEditorialPalette(
    rawOptions.mode,
    rawOptions.bg,
    rawOptions.accent,
    rawOptions.gradient,
  );
  const styled = cardStyle(rawOptions, editorialTheme.supportedParams, palette);
  const options = styled.options;
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const background = resolveCardBackground(
    palette.surface,
    options.bg,
    options.gradient,
    options.gradient_angle,
  );
  const size = editorialMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const showGlow = options.bg === null && !GRADIENT_PATTERNS.includes(options.pattern);
  const css = buildEditorialCss({
    isDark: effectiveMode === "dark",
    showGlow,
    styleCss: styled.css,
    glowRgba: options.accent
      ? hexToRgba(palette.accent, effectiveMode === "dark" ? 0.24 : 0.26)
      : undefined,
  });

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const subtitleText = truncateText(
    `${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`,
    44,
  );
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 220,
  });

  return (
    <div
      className={`${styled.rootClass} wt-editorial`}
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
      {showGlow && <div className="wt-glow" aria-hidden="true" />}
      <StyleLayers
        options={options}
        palette={palette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-editorial`}
      />
      <div className="wt-content-layer wt-inner">
        {sec.showHeader && (
          <header className="wt-header">
            <div className="wt-header-left">
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                seed={`${data.username}-editorial`}
              />
              <div className="wt-title-col">
                <div className="wt-title" style={{ color: palette.ink }}>
                  {titleText}
                </div>
                <div className="wt-subtitle" style={{ color: palette.inkMute }}>
                  {subtitleText}
                </div>
              </div>
            </div>
            <span
              className="wt-range-pill"
              style={{
                backgroundColor: palette.pillBg,
                color: palette.pillText,
              }}
            >
              {rangeLabel}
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
                style={{
                  gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))`,
                }}
              >
                {sec.showTotal && (
                  <div
                    className="wt-kpi-tile"
                    style={{
                      backgroundColor: palette.surfaceSoft,
                      borderColor: palette.hairline,
                    }}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>
                      Total Time
                    </div>
                    <div className="wt-kpi-value" style={{ color: palette.ink }}>
                      {truncateText(data.totalText, 18)}
                    </div>
                  </div>
                )}
                {sec.showDailyAvg && (
                  <div
                    className="wt-kpi-tile"
                    style={{
                      backgroundColor: palette.surfaceSoft,
                      borderColor: palette.hairline,
                    }}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>
                      Daily Avg
                    </div>
                    <div className="wt-kpi-value" style={{ color: palette.ink }}>
                      {truncateText(data.dailyAvgText, 18)}
                    </div>
                  </div>
                )}
                {sec.showBestDay && data.bestDay && (
                  <div
                    className="wt-kpi-tile"
                    style={{
                      backgroundColor: palette.surfaceSoft,
                      borderColor: palette.hairline,
                    }}
                  >
                    <div className="wt-kpi-label" style={{ color: palette.inkMute }}>
                      Best Day
                    </div>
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
                  seed={`${data.username}-editorial`}
                  cardWidth={size.width}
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
          <footer className="wt-footer" style={{ borderTopColor: palette.hairline }}>
            <span className="wt-footer-text" style={{ color: palette.inkMute }}>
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

export const editorialTheme: ThemeDefinition = {
  name: "editorial",
  label: "Editorial",
  supportedParams: OPTION_NAMES,
  measure: editorialMeasure,
  Component: EditorialCard,
};
