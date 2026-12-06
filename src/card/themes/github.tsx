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
import { ensureColorContrast, isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 42; // 18px*2 + 2px border + 4px cushion
const REPO_HEADER_HEIGHT = 56;
const SECTION_GAP = 11;
const CONTRIB_MATRIX_HEIGHT = 82;
const COMPACT_KPI_HEIGHT = 54;
const PANEL_PAD_Y = 24;
const SECTION_TITLE_HEIGHT = 22;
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
      surfaceSoft: useTranslucentPanels ? "rgba(246, 248, 250, 0.76)" : "#f6f8fa",
      ink: "#292827",
      inkMute: "#59636e",
      inkFaint: "#656d76",
      hairline: options.bg ? "rgba(31, 35, 40, 0.15)" : "#d0d7de",
      accent,
      pillBg: options.accent ?? "#1f883d",
      pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
      barTrack: useTranslucentPanels ? "rgba(31, 35, 40, 0.12)" : "#eaeef2",
      contribLevels: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
      badgeBorder: "#d0d7de",
    };
  }

  const accent = options.accent ?? "#58a6ff";
  return {
    surface,
    surfaceSoft: useTranslucentPanels ? "rgba(22, 27, 34, 0.58)" : "#161b22",
    ink: "#f0f6fc",
    inkMute: "#8b949e",
    inkFaint: "#6e7681",
    hairline: options.bg ? "rgba(240, 246, 252, 0.16)" : "#30363d",
    accent,
    pillBg: options.accent ?? "#238636",
    pillText: options.accent && isLightHex(options.accent) ? "#0d1117" : "#ffffff",
    barTrack: useTranslucentPanels ? "rgba(255, 255, 255, 0.16)" : "#21262d",
    contribLevels: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
    badgeBorder: "#30363d",
  };
}

function buildContributionGrid(data: WakaCardData, cols: number, rows: number): number[] {
  const totalCells = cols * rows;
  const seedStr = `${data.username}-${data.totalSeconds}-${data.languages.map((l) => l.name).join(",")}`;
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const cells: number[] = [];
  for (let idx = 0; idx < totalCells; idx++) {
    hash ^= idx + 17;
    hash = Math.imul(hash, 16777619);
    const unsigned = hash >>> 0;
    const colWeight = (idx % cols) / Math.max(1, cols - 1);
    const rawLevel = ((unsigned % 100) + colWeight * 35) / 27;
    const level = Math.max(1, Math.min(4, Math.floor(rawLevel)));
    cells.push(unsigned % 7 === 0 ? 0 : level);
  }
  return cells;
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
    if (sec.kpiCount > 0) {
      blocks.push(width >= 410 ? CONTRIB_MATRIX_HEIGHT : COMPACT_KPI_HEIGHT);
    }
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
  const handleMaxChars = Math.min(40, Math.max(16, Math.floor(size.width / 18)));
  const handleText = truncateText(data.displayName, handleMaxChars);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 235,
    charWidthPx: 6.3,
  });
  const showContribMatrix = size.width >= 410;
  const heatmapCols = size.width >= 600 ? 15 : size.width >= 460 ? 8 : 6;
  const heatmapRows = 4;
  const heatmapCells = buildContributionGrid(data, heatmapCols, heatmapRows);

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-gh-inner {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: ${SECTION_GAP}px;
  height: 100%;
}
.wt-gh-header {
  height: ${REPO_HEADER_HEIGHT}px;
  padding: 8px 12px;
  border-radius: 6px;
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
  gap: 3px;
  min-width: 0;
}
.wt-gh-repo-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.wt-gh-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-public-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 7px;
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
  display: flex;
  align-items: center;
  gap: 6px;
}
.wt-gh-header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
  max-width: 52%;
  min-width: 0;
}
.wt-gh-range-pill {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-star-pill {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 4px;
  border: 1px solid ${palette.hairline};
  color: ${palette.inkMute};
  white-space: nowrap;
}
.wt-github-contrib-grid {
  height: ${CONTRIB_MATRIX_HEIGHT}px;
  border-radius: 6px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: grid;
  grid-template-columns: auto 1fr;
  overflow: hidden;
}
.wt-gh-heatmap-pane {
  padding: 8px 10px;
  border-right: 1px solid ${palette.hairline};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 5px;
}
.wt-gh-heatmap-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 9.5px;
  font-weight: 600;
}
.wt-gh-heatmap-matrix {
  display: grid;
  grid-template-rows: repeat(${heatmapRows}, 8px);
  grid-auto-flow: column;
  grid-auto-columns: 8px;
  gap: 3px;
}
.wt-gh-cell {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  border: 1px solid rgba(27, 31, 36, 0.08);
}
.wt-gh-kpis-pane {
  display: grid;
  min-width: 0;
}
.wt-gh-stats {
  height: ${COMPACT_KPI_HEIGHT}px;
  border-radius: 6px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: grid;
  overflow: hidden;
}
.wt-gh-stat-cell {
  padding: 7px 9px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  min-width: 0;
}
.wt-gh-stat-cell + .wt-gh-stat-cell {
  border-left: 1px solid ${palette.hairline};
}
.wt-gh-stat-label {
  font-size: 9.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-stat-val {
  font-size: 12.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gh-panel {
  padding: 11px 13px;
  border-radius: 6px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
}
.wt-gh-section-head {
  height: ${SECTION_TITLE_HEIGHT}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 6px;
  font-size: 11px;
  font-weight: 600;
}
.wt-gh-diff-squares {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.wt-gh-diff-sq {
  width: 7px;
  height: 7px;
  border-radius: 1.5px;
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
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 6px;
}
.wt-gh-verified {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid ${palette.contribLevels[3]};
  color: ${palette.contribLevels[4]};
  flex-shrink: 0;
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
                    {handleText} / {titleText}
                  </span>
                  <span className="wt-gh-public-badge">Public</span>
                </div>
                <div className="wt-gh-subtitle" style={{ color: palette.inkMute }}>
                  <span>⎇ main</span>
                  <span>·</span>
                  <span>{data.source === "wakapi" ? "wakapi-compat" : "wakatime-telemetry"}</span>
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
              <span className="wt-gh-star-pill">
                ★ {data.languages.length} langs
              </span>
            </div>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {sec.kpiCount > 0 &&
              (showContribMatrix ? (
                <div className="wt-github-contrib-grid">
                  <div className="wt-gh-heatmap-pane">
                    <div className="wt-gh-heatmap-head" style={{ color: palette.inkMute }}>
                      <span>Contributions</span>
                      <span style={{ color: palette.contribLevels[4] }}>Active</span>
                    </div>
                    <div className="wt-gh-heatmap-matrix" aria-hidden="true">
                      {heatmapCells.map((lvl, idx) => (
                        <span
                          key={idx}
                          className="wt-gh-cell"
                          style={{ backgroundColor: palette.contribLevels[lvl] }}
                        />
                      ))}
                    </div>
                  </div>
                  <div
                    className="wt-gh-kpis-pane"
                    style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                  >
                    {sec.showTotal && (
                      <div className="wt-gh-stat-cell">
                        <span className="wt-gh-stat-label" style={{ color: palette.inkMute }}>
                          Total time
                        </span>
                        <span className="wt-gh-stat-val" style={{ color: palette.ink }}>
                          {truncateText(data.totalText, 16)}
                        </span>
                      </div>
                    )}
                    {sec.showDailyAvg && (
                      <div className="wt-gh-stat-cell">
                        <span className="wt-gh-stat-label" style={{ color: palette.inkMute }}>
                          Daily average
                        </span>
                        <span className="wt-gh-stat-val" style={{ color: palette.accent }}>
                          {truncateText(data.dailyAvgText, 16)}
                        </span>
                      </div>
                    )}
                    {sec.showBestDay && data.bestDay && (
                      <div className="wt-gh-stat-cell">
                        <span className="wt-gh-stat-label" style={{ color: palette.inkMute }}>
                          Peak commit day
                        </span>
                        <span className="wt-gh-stat-val" style={{ color: palette.ink }}>
                          {truncateText(data.bestDay.text, 16)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  className="wt-gh-stats"
                  style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                >
                  {sec.showTotal && (
                    <div className="wt-gh-stat-cell">
                      <span className="wt-gh-stat-label" style={{ color: palette.inkMute }}>
                        Total time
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
              ))}

            {sec.showLangs && (
              <section className="wt-gh-panel">
                <div className="wt-gh-section-head" style={{ color: palette.inkMute }}>
                  <span>Language breakdown</span>
                  <span className="wt-gh-diff-squares" aria-hidden="true">
                    {data.languages.slice(0, 5).map((lang) => (
                      <span
                        key={lang.name}
                        className="wt-gh-diff-sq"
                        style={{ backgroundColor: ensureColorContrast(lang.color, palette.surface, effectiveMode) }}
                      />
                    ))}
                  </span>
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-github`}
                  cardWidth={size.width - 20}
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
              <span className="wt-gh-verified">Verified</span>
              <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {sec.footerItems.join("  ·  ")}
              </span>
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
