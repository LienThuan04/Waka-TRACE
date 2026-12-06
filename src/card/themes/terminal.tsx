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
import { FONT_STACKS } from "@/lib/style-options";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 40; // 17px*2 + 2px border + 4px cushion
const CHROME_BAR_HEIGHT = 28;
const PROMPT_LINE_HEIGHT = 22;
const SECTION_GAP = 12;
const SUMMARY_LINE_HEIGHT = 24;
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_HEIGHT = 26;

function getTerminalPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const surface = resolveCardBackground(
    options.bg ?? (effective === "light" ? "#fafaf8" : "#0d1117"),
    options.bg,
    options.gradient,
    options.gradient_angle,
  );
  const useTranslucentPanels = Boolean(options.bg) || options.pattern !== "none";
  if (effective === "light") {
    return {
      surface,
      surfaceSoft: options.bg ? "rgba(255, 255, 255, 0.78)" : "#ffffff",
      ink: "#292827",
      inkMute: "#64615e",
      inkFaint: "#8a8682",
      hairline: options.bg ? "rgba(27, 25, 56, 0.14)" : "#e8e4dd",
      accent: options.accent ?? "#1b1938",
      pillBg: "#155555",
      pillText: "#ffffff",
      barTrack: useTranslucentPanels ? "rgba(27, 25, 56, 0.12)" : "#e8e4dd",
    };
  }
  return {
    surface,
    surfaceSoft: options.bg ? "rgba(22, 27, 34, 0.72)" : "#161b22",
    ink: "#f0f6fc",
    inkMute: "#a2aab3",
    inkFaint: "#8a929b",
    hairline: options.bg ? "rgba(255, 255, 255, 0.16)" : "#30363d",
    accent: options.accent ?? "#c9b4fa",
    pillBg: "#155555",
    pillText: "#ffffff",
    barTrack: useTranslucentPanels ? "rgba(255, 255, 255, 0.16)" : "#21262d",
  };
}

export function terminalMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(CHROME_BAR_HEIGHT + PROMPT_LINE_HEIGHT);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 70));
  } else {
    if (sec.kpiCount > 0) blocks.push(SUMMARY_LINE_HEIGHT);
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

export function TerminalCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getTerminalPalette(rawOptions);
  const styled = cardStyle(
    rawOptions,
    terminalTheme.supportedParams,
    palette,
    FONT_STACKS.mono,
  );
  const options = styled.options;
  const size = terminalMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);

  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const promptAccent =
    options.accent ?? (effectiveMode === "dark" ? "#2dd4bf" : "#155555");
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 230,
    charWidthPx: 6.8,
  });

  const css = `
${styled.css}
.wt-terminal { padding: 17px 20px; display: flex; flex-direction: column; }
.wt-term-inner { display: flex; flex-direction: column; gap: 12px; }
.wt-term-top {
  height: 28px; display: flex; align-items: center; justify-content: space-between;
  gap: 12px; border-bottom: 1px solid transparent; padding-bottom: 8px;
}
.wt-term-left { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
.wt-term-dots { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.wt-term-dot { width: 9px; height: 9px; border-radius: 9999px; }
.wt-term-title { display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; font-size: 11px; }
.wt-term-title-text { min-width: 0; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-term-range {
  flex-shrink: 0; font-size: 11px; white-space: nowrap;
  max-width: 55%; overflow: hidden; text-overflow: ellipsis;
}
.wt-term-cmd {
  height: 22px; font-size: 12px; line-height: 22px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.wt-term-summary {
  height: 24px; display: flex; align-items: center; gap: 14px; font-size: 12px; line-height: 24px;
  white-space: nowrap; overflow: hidden;
}
.wt-section-label { height: 14px; line-height: 14px; font-size: 11px; font-weight: 600; letter-spacing: 0.4px; margin-bottom: 6px; }
.wt-term-footer { height: 26px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; line-height: 16px; border-top: 1px solid transparent; padding-top: 8px; }
.wt-status-box { padding: 12px 14px; border-radius: 6px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 13px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 11px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
`;

  return (
    <div
      className={`${styled.rootClass} wt-terminal`}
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
        seed={`${data.username}-terminal`}
      />
      <div className="wt-content-layer wt-term-inner">
        {sec.showHeader && (
          <div>
            <div className="wt-term-top" style={{ borderBottomColor: palette.hairline }}>
              <div className="wt-term-left">
                <div className="wt-term-dots" aria-hidden="true">
                  <span className="wt-term-dot" style={{ backgroundColor: "#ff5f56" }} />
                  <span className="wt-term-dot" style={{ backgroundColor: "#ffbd2e" }} />
                  <span className="wt-term-dot" style={{ backgroundColor: "#27c93f" }} />
                </div>
                <span className="wt-term-title" style={{ color: palette.inkMute }}>
                  <IdeMark
                    editorName={error ? undefined : data.editors[0]?.name}
                    color={palette.ink}
                    accent={palette.accent}
                    mode={effectiveMode}
                    size={15}
                    seed={`${data.username}-terminal`}
                  />
                  <span className="wt-term-title-text" style={{ color: palette.ink, fontWeight: 600 }}>
                    {truncateText(options.title ?? "waka-trace", 60)}
                  </span>
                </span>
              </div>
              <span className="wt-term-range" style={{ color: palette.inkMute }}>
                {rangeLabel}
              </span>
            </div>
            <div className="wt-term-cmd">
              <span style={{ color: promptAccent }}>$ </span>
              <span style={{ color: palette.accent }}>waka-trace</span>{" "}
              <span style={{ color: palette.inkMute }}>
                --user {truncateText(data.displayName, 48)} --src {data.source}
              </span>
            </div>
          </div>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={70} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div className="wt-term-summary">
                {sec.showTotal && (
                  <span>
                    <span style={{ color: palette.inkMute }}>total=</span>
                    <strong style={{ color: palette.ink }}>{truncateText(data.totalText, 16)}</strong>
                  </span>
                )}
                {sec.showDailyAvg && (
                  <span>
                    <span style={{ color: palette.inkMute }}>avg=</span>
                    <strong style={{ color: palette.ink }}>{truncateText(data.dailyAvgText, 14)}</strong>
                  </span>
                )}
                {sec.showBestDay && data.bestDay && (
                  <span>
                    <span style={{ color: palette.inkMute }}>peak=</span>
                    <strong style={{ color: palette.ink }}>{truncateText(data.bestDay.text, 14)}</strong>
                  </span>
                )}
              </div>
            )}

            {sec.showLangs && (
              <section>
                <div className="wt-section-label" style={{ color: promptAccent }}>
                  {"// languages"}
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-terminal`}
                  cardWidth={size.width}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section>
                <div className="wt-section-label" style={{ color: promptAccent }}>
                  {"// projects"}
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
          <footer className="wt-term-footer" style={{ borderTopColor: palette.hairline }}>
            <span style={{ minWidth: 0, color: palette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {sec.footerItems.join(" | ")}
            </span>
            <span style={{ color: palette.inkFaint, flexShrink: 0 }}>exit 0</span>
          </footer>
        )}
      </div>
    </div>
  );
}

export const terminalTheme: ThemeDefinition = {
  name: "terminal",
  label: "Terminal",
  supportedParams: OPTION_NAMES,
  measure: terminalMeasure,
  Component: TerminalCard,
};
