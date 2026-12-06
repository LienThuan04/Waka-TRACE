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
import { isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 38; // 16px*2 + 2px border + 4px cushion
const TILE_GAP = 10;
const HERO_STACK_HEIGHT = 118;
const HERO_BANNER_HEIGHT = 92;
const HEADER_TILE_HEIGHT = 58;
const KPI_ROW_HEIGHT = 56;
const TILE_PAD_Y = 26; // 11px*2 + 2px border + 2px cushion
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_TILE_HEIGHT = 32;

function getBentoPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const surface = resolveCardBackground(
    options.bg ?? (effective === "light" ? "#f6f8fa" : "#161b22"),
    options.bg,
    options.gradient,
    options.gradient_angle,
  );
  const useTranslucentTiles = Boolean(options.bg) || options.pattern !== "none";
  if (effective === "light") {
    return {
      surface,
      surfaceSoft: useTranslucentTiles ? "rgba(255, 255, 255, 0.72)" : "#ffffff",
      ink: "#292827",
      inkMute: "#64615e",
      inkFaint: "#8a8682",
      hairline: options.bg ? "rgba(27, 25, 56, 0.14)" : "#e8e4dd",
      accent: options.accent ?? "#1b1938",
      pillBg: options.accent ?? "#1b1938",
      pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
      barTrack: useTranslucentTiles ? "rgba(27, 25, 56, 0.12)" : "#ebe8e2",
    };
  }
  return {
    surface,
    surfaceSoft: useTranslucentTiles ? "rgba(13, 17, 23, 0.56)" : "#0d1117",
    ink: "#f0f6fc",
    inkMute: "#a2aab3",
    inkFaint: "#8a929b",
    hairline: options.bg ? "rgba(255, 255, 255, 0.16)" : "#30363d",
    accent: options.accent ?? "#c9b4fa",
    pillBg: options.accent ?? "#155555",
    pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.12)",
  };
}

export function bentoMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  const useAsymmetricHero = width >= 420 && !error && sec.showHeader && sec.kpiCount > 0;
  if (useAsymmetricHero) {
    if (sec.showDailyAvg || sec.showBestDay) {
      blocks.push(HERO_STACK_HEIGHT);
    } else {
      blocks.push(HERO_BANNER_HEIGHT);
    }
  } else {
    if (sec.showHeader) blocks.push(HEADER_TILE_HEIGHT);
    if (error) {
      blocks.push(measureStatusNotice(error, width, 64));
    } else if (sec.kpiCount > 0) {
      blocks.push(KPI_ROW_HEIGHT);
    }
  }

  if (!error) {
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

  const useAsymmetricHero = size.width >= 420 && !error && sec.showHeader && sec.kpiCount > 0;
  const hasRightStack = sec.showDailyAvg || sec.showBestDay;
  const rightTileCount = Number(sec.showDailyAvg) + Number(sec.showBestDay);

  const headerTileBg = "#1b1938";
  const headerInk = "#ffffff";
  const headerMute = "rgba(255, 255, 255, 0.72)";
  const headerAccent = options.accent ?? "#c9b4fa";
  const heroPillBg = options.accent ?? "#155555";
  const heroPillInk = isLightHex(heroPillBg) ? "#1b1938" : "#ffffff";

  const topLang = data.languages[0];
  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const subtitleText = truncateText(
    `${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`,
    44,
  );
  const heroRangeLabel = formatResponsiveRangeLabel(data.rangeLabel, Math.round(size.width * 0.6), {
    reservePx: 155,
  });
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 220,
  });
  const topLangMaxChars = Math.min(32, Math.max(14, Math.floor((size.width - 200) / 10)));

  const css = `
${styled.css}
.wt-bento { padding: 16px; display: flex; flex-direction: column; }
.wt-bento-grid { display: flex; flex-direction: column; gap: 10px; }
.wt-bento-hero {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 10px;
  height: ${HERO_STACK_HEIGHT}px;
}
.wt-bento-hero-tile {
  padding: 13px 15px;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  border: 1px solid rgba(201, 180, 250, 0.22);
}
.wt-bento-hero-banner {
  height: ${HERO_BANNER_HEIGHT}px;
  padding: 14px 16px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  border: 1px solid rgba(201, 180, 250, 0.22);
}
.wt-bento-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.wt-bento-subtile {
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid transparent;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}
.wt-bento-header {
  height: 58px; padding: 10px 14px; border-radius: 10px;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.wt-bento-tile {
  padding: 11px 13px; border-radius: 11px; border: 1px solid transparent;
}
.wt-bento-kpis { display: grid; gap: 8px; }
.wt-bento-kpi { height: 56px; padding: 9px 11px; border-radius: 10px; border: 1px solid transparent; min-width: 0; }
.wt-kpi-label { font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.45px; line-height: 13px; margin-bottom: 3px; }
.wt-kpi-value { font-size: 14px; font-weight: 600; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.wt-bento-hero-total { font-size: 24px; font-weight: 700; line-height: 28px; letter-spacing: -0.4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.wt-bento-tile-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; height: 14px; margin-bottom: 6px; }
.wt-section-label { line-height: 14px; font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; }
.wt-bento-footer-row { display: flex; align-items: center; gap: 8px; height: ${FOOTER_TILE_HEIGHT}px; }
.wt-bento-footer-pill {
  flex: 1; min-width: 0; height: 100%; padding: 0 12px; border-radius: 9px; border: 1px solid transparent;
  display: flex; align-items: center; font-size: 11px; line-height: 16px;
}
.wt-bento-brand-pill {
  flex-shrink: 0; height: 100%; padding: 0 11px; border-radius: 9px; border: 1px solid transparent;
  display: flex; align-items: center; font-size: 11px; font-weight: 600;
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
        fontFamily: styled.fontStack,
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
        {useAsymmetricHero ? (
          hasRightStack ? (
            <div className="wt-bento-hero">
              <header
                className="wt-bento-hero-tile"
                style={{ backgroundColor: headerTileBg, color: headerInk }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                  <IdeMark
                    editorName={data.editors[0]?.name}
                    color={headerInk}
                    accent={headerAccent}
                    mode="dark"
                    size={22}
                    seed={`${data.username}-bento`}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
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
                      {titleText}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        lineHeight: "14px",
                        color: headerMute,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {subtitleText}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "flex-end", justifyContent: sec.showTotal ? "space-between" : "flex-end", gap: "8px", minWidth: 0 }}>
                  {sec.showTotal && (
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: "10px",
                          textTransform: "uppercase",
                          letterSpacing: "0.6px",
                          color: headerMute,
                          marginBottom: "2px",
                        }}
                      >
                        Total Coded
                      </div>
                      <div className="wt-bento-hero-total" style={{ color: headerInk }}>
                        {truncateText(data.totalText, 16)}
                      </div>
                    </div>
                  )}
                  <span
                    style={{
                      flexShrink: 0,
                      maxWidth: sec.showTotal ? "55%" : "100%",
                      padding: "4px 9px",
                      borderRadius: "9999px",
                      backgroundColor: heroPillBg,
                      color: heroPillInk,
                      fontSize: "10.5px",
                      fontWeight: 540,
                      lineHeight: "13px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {heroRangeLabel}
                  </span>
                </div>
              </header>

              <div className="wt-bento-stack">
                {sec.showDailyAvg && (
                  <div
                    className="wt-bento-subtile"
                    style={{
                      height: rightTileCount === 1 ? `${HERO_STACK_HEIGHT}px` : "55px",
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
                    className="wt-bento-subtile"
                    style={{
                      height: rightTileCount === 1 ? `${HERO_STACK_HEIGHT}px` : "55px",
                      backgroundColor: palette.surfaceSoft,
                      borderColor: palette.hairline,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "6px",
                      }}
                    >
                      <span className="wt-kpi-label" style={{ color: palette.inkMute }}>
                        Best Day
                      </span>
                      {data.bestDay.date && (
                        <span style={{ fontSize: "10px", color: palette.inkFaint }}>
                          {data.bestDay.date}
                        </span>
                      )}
                    </div>
                    <div className="wt-kpi-value" style={{ color: palette.accent }}>
                      {truncateText(data.bestDay.text, 18)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <header
              className="wt-bento-hero-banner"
              style={{ backgroundColor: headerTileBg, color: headerInk }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "11px", minWidth: 0, flex: 1 }}>
                <IdeMark
                  editorName={data.editors[0]?.name}
                  color={headerInk}
                  accent={headerAccent}
                  mode="dark"
                  size={24}
                  seed={`${data.username}-bento`}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: 600,
                      lineHeight: "18px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {titleText}
                  </div>
                  <div
                    style={{
                      fontSize: "11px",
                      lineHeight: "15px",
                      color: headerMute,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {subtitleText} · {rangeLabel}
                  </div>
                </div>
              </div>
              {sec.showTotal && (
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div
                    style={{
                      fontSize: "10px",
                      textTransform: "uppercase",
                      letterSpacing: "0.6px",
                      color: headerMute,
                    }}
                  >
                    Total Coded
                  </div>
                  <div className="wt-bento-hero-total" style={{ color: headerInk }}>
                    {truncateText(data.totalText, 16)}
                  </div>
                </div>
              )}
            </header>
          )
        ) : (
          <>
            {sec.showHeader && (
              <header
                className="wt-bento-header"
                style={{ backgroundColor: headerTileBg, color: headerInk }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: 1 }}>
                  <IdeMark
                    editorName={error ? undefined : data.editors[0]?.name}
                    color={headerInk}
                    accent={headerAccent}
                    mode="dark"
                    seed={`${data.username}-bento`}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: "15px",
                        fontWeight: 600,
                        lineHeight: "18px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {titleText}
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        lineHeight: "15px",
                        color: headerMute,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {subtitleText}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    flexShrink: 0,
                    maxWidth: "54%",
                    padding: "4px 10px",
                    borderRadius: "9999px",
                    backgroundColor: heroPillBg,
                    color: heroPillInk,
                    fontSize: "11px",
                    fontWeight: 540,
                    lineHeight: "14px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {rangeLabel}
                </span>
              </header>
            )}

            {error ? (
              <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={64} />
            ) : (
              sec.kpiCount > 0 && (
                <div
                  className="wt-bento-kpis"
                  style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                >
                  {sec.showTotal && (
                    <div
                      className="wt-bento-kpi"
                      style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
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
                      className="wt-bento-kpi"
                      style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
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
                      className="wt-bento-kpi"
                      style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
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
              )
            )}
          </>
        )}

        {!error && sec.showLangs && (
          <section
            className="wt-bento-tile"
            style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
          >
            <div className="wt-bento-tile-head">
              <span className="wt-section-label" style={{ color: palette.inkFaint }}>
                Top Languages
              </span>
              {topLang && (
                <span style={{ fontSize: "10.5px", fontWeight: 540, color: palette.inkMute }}>
                  {truncateText(topLang.name, topLangMaxChars)}
                  {!options.hide_percent ? ` · ${topLang.percent.toFixed(0)}%` : ""}
                </span>
              )}
            </div>
            <LanguageChart
              languages={data.languages}
              chartStyle={options.chart_style}
              langIcon={options.lang_icon}
              mode={effectiveMode}
              seed={`${data.username}-bento`}
              cardWidth={size.width - 24}
              hidePercent={options.hide_percent}
              animated={options.animated}
              palette={palette}
            />
          </section>
        )}

        {!error && sec.showProjects && (
          <section
            className="wt-bento-tile"
            style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
          >
            <div className="wt-bento-tile-head">
              <span className="wt-section-label" style={{ color: palette.inkFaint }}>
                Projects
              </span>
              <span style={{ fontSize: "10.5px", color: palette.inkFaint }}>
                {data.projects.length} active
              </span>
            </div>
            <ProjectsGrid
              projects={data.projects}
              cardWidth={size.width}
              palette={palette}
              chipBg={palette.surface}
            />
          </section>
        )}

        {sec.showFooter && (
          <footer className="wt-bento-footer-row">
            <div
              className="wt-bento-footer-pill"
              style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
            >
              <span
                style={{
                  color: palette.inkMute,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {sec.footerItems.join("  ·  ")}
              </span>
            </div>
            <div
              className="wt-bento-brand-pill"
              style={{
                backgroundColor: palette.surfaceSoft,
                borderColor: palette.hairline,
                color: palette.inkFaint,
              }}
            >
              {data.fromCache ? "Cached · Waka-TRACE" : "Waka-TRACE"}
            </div>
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
