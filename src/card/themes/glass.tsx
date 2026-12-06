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
import { cardStyle, hexToRgba } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { GRADIENT_PATTERNS } from "@/lib/style-options";
import { buildLinearGradient, isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 42; // 18px*2 + 2px border + 4px cushion
const HEADER_HEIGHT = 40;
const SECTION_GAP = 12;
const KPI_ROW_HEIGHT = 56;
const PANEL_PAD_Y = 26; // 11px*2 + 2px border + 2px cushion
const SECTION_TITLE_HEIGHT = 20;
const SIDEBAR_PAD_Y = 26;
const SIDEBAR_ITEM_HEIGHT = 38;
const SIDEBAR_ITEM_GAP = 18;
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
      pillBg: options.accent ?? "rgba(27, 25, 56, 0.9)",
      pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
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
    pillBg: options.accent ?? "rgba(201, 180, 250, 0.22)",
    pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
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
    const useSplit = width >= 420 && sec.kpiCount > 0 && sec.showLangs;
    if (useSplit) {
      const sidebarHeight =
        SIDEBAR_PAD_Y +
        sec.kpiCount * SIDEBAR_ITEM_HEIGHT +
        Math.max(0, sec.kpiCount - 1) * SIDEBAR_ITEM_GAP;
      const langPaneHeight =
        PANEL_PAD_Y + SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style);
      blocks.push(Math.max(sidebarHeight, langPaneHeight));
    } else {
      if (sec.kpiCount > 0) blocks.push(KPI_ROW_HEIGHT);
      if (sec.showLangs) {
        blocks.push(
          PANEL_PAD_Y + SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style),
        );
      }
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
  const showGlassOrbs =
    options.bg !== "transparent" && !GRADIENT_PATTERNS.includes(options.pattern);
  const useSplit = !error && size.width >= 420 && sec.kpiCount > 0 && sec.showLangs;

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

  const paneSpecularShadow = isDark
    ? "inset 0 1px 0 rgba(255, 255, 255, 0.22)"
    : "inset 0 1px 0 rgba(255, 255, 255, 0.92)";

  const shellSpecularShadow = isDark
    ? "inset 0 1px 0 rgba(255, 255, 255, 0.28)"
    : "inset 0 1px 0 rgba(255, 255, 255, 0.96)";

  const orbPrimary = options.accent
    ? hexToRgba(palette.accent, isDark ? 0.34 : 0.38)
    : isDark
      ? "rgba(201, 180, 250, 0.30)"
      : "rgba(201, 180, 250, 0.36)";

  const css = `
${styled.css}
.wt-glass { padding: 18px 20px; display: flex; flex-direction: column; box-shadow: ${shellSpecularShadow}; }
.wt-glass-orb {
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background: ${
    isDark
      ? `radial-gradient(circle at 14% 16%, ${orbPrimary}, transparent 44%), radial-gradient(circle at 86% 84%, rgba(45, 212, 191, 0.22), transparent 46%)`
      : `radial-gradient(circle at 14% 16%, ${orbPrimary}, transparent 46%), radial-gradient(circle at 86% 84%, rgba(21, 85, 85, 0.15), transparent 46%)`
  };
}
.wt-glass-inner { display: flex; flex-direction: column; gap: 12px; }
.wt-glass-header { height: ${HEADER_HEIGHT}px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wt-glass-well {
  width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid transparent; box-shadow: ${paneSpecularShadow};
}
.wt-glass-pane {
  padding: 11px 13px; border-radius: 13px; border: 1px solid transparent;
  backdrop-filter: blur(12px); box-shadow: ${paneSpecularShadow};
}
.wt-glass-split {
  display: grid;
  grid-template-columns: 146px minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}
.wt-glass-sidebar {
  padding: 12px;
  border-radius: 13px;
  border: 1px solid transparent;
  backdrop-filter: blur(12px);
  box-shadow: ${paneSpecularShadow};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}
.wt-glass-stat { display: flex; flex-direction: column; justify-content: center; min-height: 36px; min-width: 0; }
.wt-glass-divider { height: 1px; width: 100%; margin: 8px 0; }
.wt-glass-hero-val { font-size: 18px; font-weight: 700; line-height: 22px; letter-spacing: -0.3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.wt-glass-sub-val { font-size: 13px; font-weight: 600; line-height: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.wt-glass-kpis { display: grid; gap: 8px; }
.wt-glass-kpi { height: 56px; padding: 9px 11px; border-radius: 11px; border: 1px solid transparent; min-width: 0; box-shadow: ${paneSpecularShadow}; }
.wt-kpi-label { font-size: 10.5px; font-weight: 500; line-height: 13px; margin-bottom: 3px; }
.wt-kpi-value { font-size: 14px; font-weight: 600; line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.wt-section-label { height: 14px; line-height: 14px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
.wt-glass-footer { height: 28px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; line-height: 16px; padding-top: 10px; border-top: 1px solid transparent; }
.wt-status-box { padding: 12px 14px; border-radius: 12px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  const kpiItems: Array<{ label: string; value: string; hero?: boolean }> = [];
  if (sec.showTotal) kpiItems.push({ label: "Total Time", value: data.totalText, hero: true });
  if (sec.showDailyAvg) kpiItems.push({ label: "Daily Avg", value: data.dailyAvgText });
  if (sec.showBestDay && data.bestDay) {
    kpiItems.push({ label: "Best Day", value: data.bestDay.text });
  }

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
        fontFamily: styled.fontStack,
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
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: 1 }}>
              <div
                className="wt-glass-well"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
                <IdeMark
                  editorName={error ? undefined : data.editors[0]?.name}
                  color={palette.ink}
                  accent={palette.accent}
                  mode={effectiveMode}
                  size={18}
                  seed={`${data.username}-glass`}
                />
              </div>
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
                  {truncateText(options.title ?? "Coding Activity", 60)}
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    lineHeight: "15px",
                    color: palette.inkMute,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {truncateText(
                    `${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`,
                    42,
                  )}
                </div>
              </div>
            </div>
            <span
              style={{
                flexShrink: 0,
                maxWidth: "56%",
                padding: "5px 11px",
                borderRadius: "9999px",
                backgroundColor: palette.pillBg,
                color: palette.pillText,
                border: `1px solid ${palette.hairline}`,
                boxShadow: paneSpecularShadow,
                fontSize: "11px",
                fontWeight: 540,
                lineHeight: "14px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {formatResponsiveRangeLabel(data.rangeLabel, size.width, { reservePx: 230 })}
            </span>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={70} />
        ) : (
          <>
            {useSplit ? (
              <div className="wt-glass-split">
                <aside
                  className="wt-glass-sidebar"
                  style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
                >
                  {kpiItems.map((item, idx) => (
                    <div key={item.label}>
                      {idx > 0 && (
                        <div
                          className="wt-glass-divider"
                          style={{ backgroundColor: palette.hairline }}
                        />
                      )}
                      <div className="wt-glass-stat">
                        <div className="wt-kpi-label" style={{ color: palette.inkMute }}>
                          {item.label}
                        </div>
                        <div
                          className={item.hero ? "wt-glass-hero-val" : "wt-glass-sub-val"}
                          style={{ color: item.hero ? palette.ink : palette.ink }}
                        >
                          {truncateText(item.value, 16)}
                        </div>
                      </div>
                    </div>
                  ))}
                </aside>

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
                    cardWidth={size.width - 170}
                    hidePercent={options.hide_percent}
                    animated={options.animated}
                    palette={palette}
                  />
                </section>
              </div>
            ) : (
              <>
                {sec.kpiCount > 0 && (
                  <div
                    className="wt-glass-kpis"
                    style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                  >
                    {kpiItems.map((item) => (
                      <div
                        key={item.label}
                        className="wt-glass-kpi"
                        style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
                      >
                        <div className="wt-kpi-label" style={{ color: palette.inkMute }}>
                          {item.label}
                        </div>
                        <div className="wt-kpi-value" style={{ color: palette.ink }}>
                          {truncateText(item.value, 18)}
                        </div>
                      </div>
                    ))}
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
                      cardWidth={size.width - 20}
                      hidePercent={options.hide_percent}
                      animated={options.animated}
                      palette={palette}
                    />
                  </section>
                )}
              </>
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
            <span
              style={{
                minWidth: 0,
                color: palette.inkMute,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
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
