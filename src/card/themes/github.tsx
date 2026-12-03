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
import { cardStyle } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 44; // 19px*2 + 2px border + 4px cushion
const REPO_HEADER_HEIGHT = 54;
const SECTION_GAP = 12;
const PRIMER_STATS_HEIGHT = 54;
const PANEL_PAD_Y = 24;
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_HEIGHT = 28;

function getGithubPalette(options: WakaCardOptions): EditorialPalette & {
  contribLevels: readonly [string, string, string, string, string];
  badgeBorder: string;
} {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const surface = resolveCardBackground(
    options.bg ?? (effective === "light" ? "#ffffff" : "#0d1117"),
    options.bg,
    options.gradient,
    options.gradient_angle,
  );

  const useTranslucentPanels = Boolean(options.bg) || options.pattern !== "none";
  if (effective === "light") {
    const accent = options.accent ?? "#0969da";
    return {
      surface,
      surfaceSoft: useTranslucentPanels ? "rgba(246, 248, 250, 0.74)" : "#f6f8fa",
      ink: "#292827",
      inkMute: "#59636e",
      inkFaint: "#656d76",
      hairline: options.bg ? "rgba(31, 35, 40, 0.15)" : "#d0d7de",
      accent,
      pillBg: options.accent ?? "#1f883d",
      pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
      barTrack: "#eaeef2",
      contribLevels: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
      badgeBorder: "#d0d7de",
    };
  }

  const accent = options.accent ?? "#58a6ff";
  return {
    surface,
    surfaceSoft: useTranslucentPanels ? "rgba(22, 27, 34, 0.56)" : "#161b22",
    ink: "#f0f6fc",
    inkMute: "#8b949e",
    inkFaint: "#6e7681",
    hairline: options.bg ? "rgba(240, 246, 252, 0.16)" : "#30363d",
    accent,
    pillBg: options.accent ?? "#238636",
    pillText: options.accent && isLightHex(options.accent) ? "#0d1117" : "#ffffff",
    barTrack: "#21262d",
    contribLevels: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
    badgeBorder: "#30363d",
  };
}

export function githubMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(REPO_HEADER_HEIGHT);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) blocks.push(PRIMER_STATS_HEIGHT);
    if (sec.showLangs) {
      blocks.push(
        PANEL_PAD_Y +
          SECTION_TITLE_HEIGHT +
          measureLanguageChart(data.languages, options.chart_style),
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

export function GithubCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getGithubPalette(rawOptions);
  const styled = cardStyle(rawOptions, githubTheme.supportedParams, palette);
  const options = styled.options;
  const size = githubMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 26);
  const rangeLabel = truncateText(data.rangeLabel, 24);

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-gh-inner {
  padding: 19px 20px;
  display: flex;
  flex-direction: column;
  gap: ${SECTION_GAP}px;
  height: 100%;
}
.wt-gh-header {
  height: ${REPO_HEADER_HEIGHT}px;
  padding: 9px 12px;
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.wt-gh-repo-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}
.wt-gh-repo-stack {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.wt-gh-repo-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.wt-gh-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-public-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid ${palette.badgeBorder};
  color: ${palette.inkMute};
  flex-shrink: 0;
}
.wt-gh-subtitle {
  font-size: 11px;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-header-right {
  display: flex;
   flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  flex-shrink: 0;
}
.wt-gh-range-pill {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}
.wt-gh-contrib {
  display: flex;
  align-items: center;
  gap: 3px;
}
.wt-gh-cell {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  border: 1px solid rgba(27, 31, 36, 0.08);
}
.wt-gh-stats {
  height: ${PRIMER_STATS_HEIGHT}px;
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: grid;
  overflow: hidden;
}
.wt-gh-stat-cell {
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}
.wt-gh-stat-cell + .wt-gh-stat-cell {
  border-left: 1px solid ${palette.hairline};
}
.wt-gh-stat-label {
  font-size: 10.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-stat-val {
  font-size: 14.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-panel {
  padding: 11px 13px;
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
}
.wt-gh-section-head {
  height: ${SECTION_TITLE_HEIGHT}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 11px;
  font-weight: 600;
}
.wt-gh-footer {
  height: ${FOOTER_HEIGHT}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-top: 1px solid ${palette.hairline};
  padding-top: 6px;
  font-size: 11px;
}
.wt-gh-footer-left {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`;

  return (
    <div
      className={`${styled.rootClass} wt-github wt-github-repo`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background: palette.surface,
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
        seed={`${data.username}-github`}
      />
      <div className="wt-content-layer wt-gh-inner">
        {sec.showHeader && (
          <header className="wt-gh-header">
            <div className="wt-gh-repo-left">
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                seed={`${data.username}-github`}
              />
              <div className="wt-gh-repo-stack">
                <div className="wt-gh-repo-title-row">
                  <span className="wt-gh-title" style={{ color: palette.accent }}>
                    {titleText}
                  </span>
                  <span className="wt-gh-public-badge">Public</span>
                </div>
                <div className="wt-gh-subtitle" style={{ color: palette.inkMute }}>
                  {handleText} / {data.source === "wakapi" ? "wakapi-telemetry" : "wakatime-stats"}
                </div>
              </div>
            </div>
            <div className="wt-gh-header-right">
              <span
                className="wt-gh-range-pill"
                style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
              >
                {rangeLabel}
              </span>
              <div className="wt-gh-contrib" aria-hidden="true">
                {palette.contribLevels.map((lvl, idx) => (
                  <span
                    key={`${lvl}-${idx}`}
                    className="wt-gh-cell"
                    style={{ backgroundColor: lvl }}
                  />
                ))}
              </div>
            </div>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div
                className="wt-gh-stats"
                style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
              >
                {sec.showTotal && (
                  <div className="wt-gh-stat-cell">
                    <span className="wt-gh-stat-label" style={{ color: palette.inkMute }}>
                      Total commits time
                    </span>
                    <span className="wt-gh-stat-val" style={{ color: palette.ink }}>
                      {truncateText(data.totalText, 18)}
                    </span>
                  </div>
                )}
                {sec.showDailyAvg && (
                  <div className="wt-gh-stat-cell">
                    <span className="wt-gh-stat-label" style={{ color: palette.inkMute }}>
                      Daily average
                    </span>
                    <span className="wt-gh-stat-val" style={{ color: palette.accent }}>
                      {truncateText(data.dailyAvgText, 18)}
                    </span>
                  </div>
                )}
                {sec.showBestDay && data.bestDay && (
                  <div className="wt-gh-stat-cell">
                    <span className="wt-gh-stat-label" style={{ color: palette.inkMute }}>
                      Peak activity
                    </span>
                    <span className="wt-gh-stat-val" style={{ color: palette.ink }}>
                      {truncateText(data.bestDay.text, 18)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {sec.showLangs && (
              <section className="wt-gh-panel">
                <div className="wt-gh-section-head" style={{ color: palette.inkMute }}>
                  <span>Languages</span>
                  <span style={{ color: palette.inkFaint }}>{data.languages.length} tracked</span>
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-github`}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section className="wt-gh-panel">
                <div className="wt-gh-section-head" style={{ color: palette.inkMute }}>
                  <span>Repositories &amp; Projects</span>
                  <span style={{ color: palette.inkFaint }}>{data.projects.length} active</span>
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
          <footer className="wt-gh-footer">
            <span className="wt-gh-footer-left" style={{ color: palette.inkMute }}>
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

export const githubTheme: ThemeDefinition = {
  name: "github",
  label: "GitHub",
  supportedParams: OPTION_NAMES,
  measure: githubMeasure,
  Component: GithubCard,
};
