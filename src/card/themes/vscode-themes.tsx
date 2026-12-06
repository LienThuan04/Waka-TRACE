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
import { ensureColorContrast, isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

interface VsCodePresetSpec {
  slug: string;
  label: string;
  tabFile: string;
  dark: {
    surface: string;
    surfaceSoft: string;
    ink: string;
    inkMute: string;
    inkFaint: string;
    hairline: string;
    accent: string;
    secondary: string;
    keyword: string;
    barTrack: string;
  };
  light: {
    surface: string;
    surfaceSoft: string;
    ink: string;
    inkMute: string;
    inkFaint: string;
    hairline: string;
    accent: string;
    secondary: string;
    keyword: string;
    barTrack: string;
  };
}

type VsCodePresetKey =
  | "tokyo_night"
  | "dracula"
  | "catppuccin"
  | "nord"
  | "gruvbox"
  | "monokai"
  | "one_dark";

const VSCODE_PRESETS: Readonly<Record<VsCodePresetKey, VsCodePresetSpec>> = {
  tokyo_night: {
    slug: "tokyo_night",
    label: "Tokyo Night",
    tabFile: "telemetry.tokyo.ts",
    dark: {
      surface: "#1a1b26",
      surfaceSoft: "#24283b",
      ink: "#f0f6fc",
      inkMute: "#a9b1d6",
      inkFaint: "#787c99",
      hairline: "#3b4261",
      accent: "#7aa2f7",
      secondary: "#bb9af7",
      keyword: "#7dcfff",
      barTrack: "rgba(122, 162, 247, 0.16)",
    },
    light: {
      surface: "#e1e2e7",
      surfaceSoft: "#f2f3f7",
      ink: "#292827",
      inkMute: "#4c505e",
      inkFaint: "#687089",
      hairline: "#c4c8da",
      accent: "#2e7de9",
      secondary: "#9854f1",
      keyword: "#007197",
      barTrack: "rgba(46, 125, 233, 0.14)",
    },
  },
  dracula: {
    slug: "dracula",
    label: "Dracula",
    tabFile: "init.dracula.lua",
    dark: {
      surface: "#282a36",
      surfaceSoft: "#1e1f29",
      ink: "#f0f6fc",
      inkMute: "#d6deeb",
      inkFaint: "#929bb8",
      hairline: "#44475a",
      accent: "#bd93f9",
      secondary: "#ff79c6",
      keyword: "#8be9fd",
      barTrack: "rgba(189, 147, 249, 0.18)",
    },
    light: {
      surface: "#f8f8f2",
      surfaceSoft: "#ffffff",
      ink: "#292827",
      inkMute: "#555264",
      inkFaint: "#736f85",
      hairline: "#dedbe8",
      accent: "#644ac9",
      secondary: "#a3144d",
      keyword: "#036a96",
      barTrack: "rgba(100, 74, 201, 0.13)",
    },
  },
  catppuccin: {
    slug: "catppuccin",
    label: "Catppuccin",
    tabFile: "mocha.stats.tsx",
    dark: {
      surface: "#1e1e2e",
      surfaceSoft: "#181825",
      ink: "#f0f6fc",
      inkMute: "#bac2de",
      inkFaint: "#7f849c",
      hairline: "#313244",
      accent: "#cba6f7",
      secondary: "#89b4fa",
      keyword: "#f5c2e7",
      barTrack: "rgba(203, 166, 247, 0.17)",
    },
    light: {
      surface: "#eff1f5",
      surfaceSoft: "#ffffff",
      ink: "#292827",
      inkMute: "#5c5f77",
      inkFaint: "#7c7f93",
      hairline: "#ccd0da",
      accent: "#8839ef",
      secondary: "#1e66f5",
      keyword: "#ea76cb",
      barTrack: "rgba(136, 57, 239, 0.13)",
    },
  },
  nord: {
    slug: "nord",
    label: "Nord",
    tabFile: "polar.frost.ts",
    dark: {
      surface: "#2e3440",
      surfaceSoft: "#3b4252",
      ink: "#eef6ff",
      inkMute: "#d8dee9",
      inkFaint: "#9aa5b8",
      hairline: "#4c566a",
      accent: "#88c0d0",
      secondary: "#81a1c1",
      keyword: "#a3be8c",
      barTrack: "rgba(136, 192, 208, 0.17)",
    },
    light: {
      surface: "#eceff4",
      surfaceSoft: "#f8fafc",
      ink: "#0f2347",
      inkMute: "#4c566a",
      inkFaint: "#6b778d",
      hairline: "#d8dee9",
      accent: "#5e81ac",
      secondary: "#81a1c1",
      keyword: "#41736b",
      barTrack: "rgba(94, 129, 172, 0.15)",
    },
  },
  gruvbox: {
    slug: "gruvbox",
    label: "Gruvbox",
    tabFile: "groove.waka.rs",
    dark: {
      surface: "#282828",
      surfaceSoft: "#1d2021",
      ink: "#f0f6fc",
      inkMute: "#d5c4a1",
      inkFaint: "#a89984",
      hairline: "#504945",
      accent: "#fe8019",
      secondary: "#fabd2f",
      keyword: "#8ec07c",
      barTrack: "rgba(254, 128, 25, 0.18)",
    },
    light: {
      surface: "#fbf1c7",
      surfaceSoft: "#f2e5bc",
      ink: "#292827",
      inkMute: "#504945",
      inkFaint: "#7c6f64",
      hairline: "#d5c4a1",
      accent: "#af3a03",
      secondary: "#b57614",
      keyword: "#427b58",
      barTrack: "rgba(175, 58, 3, 0.14)",
    },
  },
  monokai: {
    slug: "monokai",
    label: "Monokai Pro",
    tabFile: "spectrum.stats.ts",
    dark: {
      surface: "#272822",
      surfaceSoft: "#1e1f1c",
      ink: "#f0f6fc",
      inkMute: "#cfcfc2",
      inkFaint: "#90908a",
      hairline: "#49483e",
      accent: "#ff6188",
      secondary: "#a9dc76",
      keyword: "#78dce8",
      barTrack: "rgba(255, 97, 136, 0.18)",
    },
    light: {
      surface: "#faf8f5",
      surfaceSoft: "#ffffff",
      ink: "#292827",
      inkMute: "#5b5955",
      inkFaint: "#7e7b74",
      hairline: "#e4dfd7",
      accent: "#d32f5b",
      secondary: "#5a8f1d",
      keyword: "#0b7285",
      barTrack: "rgba(211, 47, 91, 0.13)",
    },
  },
  one_dark: {
    slug: "one_dark",
    label: "One Dark Pro",
    tabFile: "workbench.waka.ts",
    dark: {
      surface: "#282c34",
      surfaceSoft: "#21252b",
      ink: "#f0f6fc",
      inkMute: "#abb2bf",
      inkFaint: "#7f848e",
      hairline: "#3e4451",
      accent: "#61afef",
      secondary: "#c678dd",
      keyword: "#56b6c2",
      barTrack: "rgba(97, 175, 239, 0.17)",
    },
    light: {
      surface: "#fafafa",
      surfaceSoft: "#ffffff",
      ink: "#292827",
      inkMute: "#4f525e",
      inkFaint: "#757885",
      hairline: "#e1e4e8",
      accent: "#4078f2",
      secondary: "#a626a4",
      keyword: "#0184bc",
      barTrack: "rgba(64, 120, 242, 0.14)",
    },
  },
};

function resolvePresetPalette(
  preset: VsCodePresetSpec,
  options: WakaCardOptions,
): EditorialPalette & { secondary: string; keyword: string } {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const spec = effective === "light" ? preset.light : preset.dark;
  const surface = resolveCardBackground(
    options.bg ?? spec.surface,
    options.bg,
    options.gradient,
    options.gradient_angle,
  );
  const accent = options.accent ?? spec.accent;
  const pillBg = options.accent ?? spec.secondary;
  const pillText = isLightHex(pillBg) ? "#1b1938" : "#ffffff";
  const useTranslucentPanels = Boolean(options.bg) || options.pattern !== "none";

  return {
    surface,
    surfaceSoft: options.bg
      ? effective === "light"
        ? "rgba(255, 255, 255, 0.74)"
        : "rgba(18, 20, 28, 0.56)"
      : useTranslucentPanels
        ? hexToRgba(spec.surfaceSoft, effective === "light" ? 0.74 : 0.56)
        : spec.surfaceSoft,
    ink: spec.ink,
    inkMute: spec.inkMute,
    inkFaint: spec.inkFaint,
    hairline: options.bg
      ? effective === "light"
        ? "rgba(27, 25, 56, 0.15)"
        : "rgba(255, 255, 255, 0.16)"
      : spec.hairline,
    accent,
    pillBg,
    pillText,
    barTrack: spec.barTrack,
    secondary: spec.secondary,
    keyword: spec.keyword,
  };
}

function getCodeFont(options: WakaCardOptions, fontStack: string): string {
  return options.font === "default"
    ? 'ui-monospace, "SFMono-Regular", "Cascadia Code", Menlo, Consolas, monospace'
    : fontStack;
}

/* ============================================================================
 * 1. TOKYO NIGHT — VS Code Activity Bar + Split Explorer & Editor Workbench
 * ========================================================================== */

const TN_OUTER_PAD_Y = 38;
const TN_GAP = 10;
const TN_HEADER_H = 54;
const TN_KPI_ROW_H = 56;
const TN_PANEL_PAD_Y = 24;
const TN_SEC_HEAD_H = 20;
const TN_TREE_BASE_H = 38;
const TN_TREE_ITEM_H = 42;
const TN_TREE_GAP = 8;
const TN_FOOTER_H = 26;

export function tokyoNightMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(TN_HEADER_H);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 96));
  } else {
    const useSplit = width >= 430 && sec.kpiCount > 0 && sec.showLangs;
    if (useSplit) {
      const treeH =
        TN_TREE_BASE_H +
        sec.kpiCount * TN_TREE_ITEM_H +
        Math.max(0, sec.kpiCount - 1) * TN_TREE_GAP;
      const langH =
        TN_PANEL_PAD_Y +
        TN_SEC_HEAD_H +
        measureLanguageChart(data.languages, options.chart_style);
      blocks.push(Math.max(treeH, langH));
    } else {
      if (sec.kpiCount > 0) blocks.push(TN_KPI_ROW_H);
      if (sec.showLangs) {
        blocks.push(
          TN_PANEL_PAD_Y +
            TN_SEC_HEAD_H +
            measureLanguageChart(data.languages, options.chart_style),
        );
      }
    }
    if (sec.showProjects) {
      blocks.push(
        TN_PANEL_PAD_Y + TN_SEC_HEAD_H + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(TN_FOOTER_H);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * TN_GAP;
  return { width, height: TN_OUTER_PAD_Y + totalBlocks + gaps };
}

function TokyoNightCard({ data, options: rawOptions, error }: CardProps) {
  const preset = VSCODE_PRESETS.tokyo_night;
  const palette = resolvePresetPalette(preset, rawOptions);
  const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
  const options = styled.options;
  const size = tokyoNightMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const codeFont = getCodeFont(options, styled.fontStack);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 22);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 255,
    charWidthPx: 6.2,
  });
  const useSplit = !error && size.width >= 430 && sec.kpiCount > 0 && sec.showLangs;

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-tn-shell {
  padding: 16px 18px 16px 14px;
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr);
  gap: 10px;
  height: 100%;
}
.wt-tokyo-activitybar {
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
}
.wt-tn-act-top {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.wt-tn-act-icon {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-family: ${codeFont};
}
.wt-tn-act-active {
  color: ${palette.accent};
  border-left: 2px solid ${palette.accent};
  padding-left: 2px;
}
.wt-tn-main {
  display: flex;
  flex-direction: column;
  gap: ${TN_GAP}px;
  min-width: 0;
}
.wt-tn-header {
  height: ${TN_HEADER_H}px;
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}
.wt-tn-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px 3px;
  border-top: 2px solid ${palette.accent};
}
.wt-tn-tab-left {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  flex: 1;
}
.wt-tn-title {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-tn-range {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: 56%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-tn-crumbs {
  padding: 2px 10px 5px;
  border-top: 1px solid ${palette.hairline};
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10px;
  font-family: ${codeFont};
}
.wt-tn-split {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  gap: 10px;
  align-items: stretch;
}
.wt-tn-explorer {
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.wt-tn-exp-head {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  font-family: ${codeFont};
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wt-tn-tree-list {
  display: flex;
  flex-direction: column;
  gap: ${TN_TREE_GAP}px;
}
.wt-tn-tree-item {
  height: ${TN_TREE_ITEM_H}px;
  padding: 5px 8px;
  border-radius: 6px;
  border: 1px solid ${palette.hairline};
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}
.wt-tn-kpis {
  height: ${TN_KPI_ROW_H}px;
  display: grid;
  gap: 8px;
}
.wt-tn-token {
  font-size: 9.5px;
  font-weight: 600;
  font-family: ${codeFont};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-tn-val {
  font-size: 13.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-tn-panel {
  padding: 11px 12px;
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  min-width: 0;
}
.wt-tn-sec-head {
  height: ${TN_SEC_HEAD_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 10.5px;
  font-weight: 600;
  font-family: ${codeFont};
}
.wt-tn-statusbar {
  height: ${TN_FOOTER_H}px;
  border-radius: 6px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10px;
  font-family: ${codeFont};
}
`;

  const renderKpiItems = (itemClass: string) => (
    <>
      {sec.showTotal && (
        <div className={itemClass}>
          <span className="wt-tn-token" style={{ color: palette.keyword }}>
            ▸ const totalTime
          </span>
          <span className="wt-tn-val" style={{ color: palette.ink }}>
            {truncateText(data.totalText, 16)}
          </span>
        </div>
      )}
      {sec.showDailyAvg && (
        <div className={itemClass}>
          <span className="wt-tn-token" style={{ color: palette.secondary }}>
            ▸ let dailyAvg
          </span>
          <span className="wt-tn-val" style={{ color: palette.accent }}>
            {truncateText(data.dailyAvgText, 16)}
          </span>
        </div>
      )}
      {sec.showBestDay && data.bestDay && (
        <div className={itemClass}>
          <span className="wt-tn-token" style={{ color: palette.keyword }}>
            ▸ export peakDay
          </span>
          <span className="wt-tn-val" style={{ color: palette.ink }}>
            {truncateText(data.bestDay.text, 16)}
          </span>
        </div>
      )}
    </>
  );

  return (
    <div
      className={`${styled.rootClass} wt-tokyo_night wt-vscode-workbench`}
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
        seed={`${data.username}-tokyo_night`}
      />
      <div className="wt-content-layer wt-tn-shell">
        <aside className="wt-tokyo-activitybar" aria-hidden="true">
          <div className="wt-tn-act-top">
            <span className="wt-tn-act-icon wt-tn-act-active">❐</span>
            <span className="wt-tn-act-icon" style={{ color: palette.inkFaint }}>
              ⌕
            </span>
            <span className="wt-tn-act-icon" style={{ color: palette.secondary }}>
              ⎇
            </span>
            <span className="wt-tn-act-icon" style={{ color: palette.inkFaint }}>
              ⊞
            </span>
          </div>
          <span className="wt-tn-act-icon" style={{ color: palette.inkFaint }}>
            ⚙
          </span>
        </aside>

        <div className="wt-tn-main">
          {sec.showHeader && (
            <header className="wt-tn-header">
              <div className="wt-tn-tabs">
                <div className="wt-tn-tab-left">
                  <IdeMark
                    editorName={error ? undefined : data.editors[0]?.name}
                    color={palette.ink}
                    accent={palette.accent}
                    mode={effectiveMode}
                    size={16}
                    seed={`${data.username}-tokyo_night`}
                  />
                  <span className="wt-tn-title" style={{ color: palette.ink }}>
                    {titleText}
                  </span>
                </div>
                <span
                  className="wt-tn-range"
                  style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
                >
                  {rangeLabel}
                </span>
              </div>
              <div className="wt-tn-crumbs">
                <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {handleText} › src › {preset.tabFile}
                </span>
                <span style={{ color: palette.keyword, flexShrink: 0 }}>
                  TS · {data.source}
                </span>
              </div>
            </header>
          )}

          {error ? (
            <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={96} />
          ) : (
            <>
              {useSplit ? (
                <div className="wt-tn-split">
                  <div className="wt-tn-explorer">
                    <div className="wt-tn-exp-head" style={{ color: palette.inkMute }}>
                      <span>▾ EXPLORER</span>
                      <span style={{ color: palette.accent }}>{sec.kpiCount}</span>
                    </div>
                    <div className="wt-tn-tree-list">{renderKpiItems("wt-tn-tree-item")}</div>
                  </div>
                  <section className="wt-tn-panel">
                    <div className="wt-tn-sec-head" style={{ color: palette.inkMute }}>
                      <span>editor.languages.ts</span>
                      <span style={{ color: palette.secondary }}>
                        [{data.languages.length} modules]
                      </span>
                    </div>
                    <LanguageChart
                      languages={data.languages}
                      chartStyle={options.chart_style}
                      langIcon={options.lang_icon}
                      mode={effectiveMode}
                      seed={`${data.username}-tokyo_night`}
                      cardWidth={size.width - 200}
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
                      className="wt-tn-kpis"
                      style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                    >
                      {renderKpiItems("wt-tn-tree-item")}
                    </div>
                  )}
                  {sec.showLangs && (
                    <section className="wt-tn-panel">
                      <div className="wt-tn-sec-head" style={{ color: palette.inkMute }}>
                        <span>editor.languages.ts</span>
                        <span style={{ color: palette.secondary }}>
                          [{data.languages.length} modules]
                        </span>
                      </div>
                      <LanguageChart
                        languages={data.languages}
                        chartStyle={options.chart_style}
                        langIcon={options.lang_icon}
                        mode={effectiveMode}
                        seed={`${data.username}-tokyo_night`}
                        cardWidth={size.width - 60}
                        hidePercent={options.hide_percent}
                        animated={options.animated}
                        palette={palette}
                      />
                    </section>
                  )}
                </>
              )}

              {sec.showProjects && (
                <section className="wt-tn-panel">
                  <div className="wt-tn-sec-head" style={{ color: palette.inkMute }}>
                    <span>workspace.projects</span>
                    <span style={{ color: palette.keyword }}>[{data.projects.length} active]</span>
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
            <footer className="wt-tn-statusbar">
              <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                <strong style={{ color: palette.accent }}>⎇ main*</strong> · {sec.footerItems.join(" · ")}
              </span>
              <span style={{ color: palette.inkFaint, flexShrink: 0 }}>
                {data.fromCache ? "Cached · Waka-TRACE" : "Waka-TRACE"}
              </span>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. DRACULA — Neovim Buffer + Line-Numbered Gutter + Telescope Floating Window
 * ========================================================================== */

const DR_OUTER_PAD_Y = 40;
const DR_GAP = 10;
const DR_TABLINE_H = 38;
const DR_BUFFER_BASE_H = 26;
const DR_BUFFER_LINE_H = 20;
const DR_PANEL_PAD_Y = 24;
const DR_SEC_HEAD_H = 22;
const DR_LUALINE_H = 26;

export function draculaMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(DR_TABLINE_H);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) {
      blocks.push(DR_BUFFER_BASE_H + (sec.kpiCount + 1) * DR_BUFFER_LINE_H);
    }
    if (sec.showLangs) {
      blocks.push(
        DR_PANEL_PAD_Y +
          DR_SEC_HEAD_H +
          measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        DR_PANEL_PAD_Y + DR_SEC_HEAD_H + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(DR_LUALINE_H);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * DR_GAP;
  return { width, height: DR_OUTER_PAD_Y + totalBlocks + gaps };
}

function DraculaCard({ data, options: rawOptions, error }: CardProps) {
  const preset = VSCODE_PRESETS.dracula;
  const palette = resolvePresetPalette(preset, rawOptions);
  const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
  const options = styled.options;
  const size = draculaMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const codeFont = getCodeFont(options, styled.fontStack);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 22);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 250,
    charWidthPx: 6.4,
  });

  const bufferLines: Array<{ num: string; key: string; val: string; comment: string; color: string }> = [
    {
      num: "01",
      key: "local profile",
      val: `"${handleText}"`,
      comment: `-- ${data.source}`,
      color: palette.keyword,
    },
  ];
  if (sec.showTotal) {
    bufferLines.push({
      num: `0${bufferLines.length + 1}`,
      key: "vim.g.total_time",
      val: `"${truncateText(data.totalText, 20)}"`,
      comment: "-- total coded",
      color: palette.secondary,
    });
  }
  if (sec.showDailyAvg) {
    bufferLines.push({
      num: `0${bufferLines.length + 1}`,
      key: "vim.g.daily_avg",
      val: `"${truncateText(data.dailyAvgText, 20)}"`,
      comment: "-- per day",
      color: palette.accent,
    });
  }
  if (sec.showBestDay && data.bestDay) {
    bufferLines.push({
      num: `0${bufferLines.length + 1}`,
      key: "vim.g.peak_day",
      val: `"${truncateText(data.bestDay.text, 20)}"`,
      comment: "-- best sprint",
      color: palette.keyword,
    });
  }

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-dr-inner {
  padding: 17px 19px;
  display: flex;
  flex-direction: column;
  gap: ${DR_GAP}px;
  height: 100%;
}
.wt-dr-tabline {
  height: ${DR_TABLINE_H}px;
  border-radius: 7px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: ${codeFont};
}
.wt-dr-tab-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}
.wt-dr-mode-pill {
  font-size: 9.5px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 4px;
  background: ${palette.secondary};
  color: ${isLightHex(palette.secondary) ? "#1e1f29" : "#ffffff"};
  flex-shrink: 0;
}
.wt-dr-title {
  font-size: 12.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-dr-range {
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: 54%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-dracula-gutter {
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-family: ${codeFont};
}
.wt-dr-line {
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
}
.wt-dr-code-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-dr-lnum {
  width: 20px;
  color: ${palette.inkFaint};
  font-size: 10px;
  user-select: none;
  flex-shrink: 0;
}
.wt-dr-comment {
  font-size: 10px;
  color: ${palette.inkFaint};
  font-style: italic;
  white-space: nowrap;
  flex-shrink: 0;
}
.wt-dr-telescope {
  padding: 11px 13px;
  border-radius: 8px;
  border: 1px solid ${palette.accent};
  background: ${palette.surfaceSoft};
}
.wt-dr-tele-head {
  height: ${DR_SEC_HEAD_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 10.5px;
  font-weight: 700;
  font-family: ${codeFont};
}
.wt-dr-lualine {
  height: ${DR_LUALINE_H}px;
  border-radius: 5px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10px;
  font-family: ${codeFont};
  padding-right: 9px;
}
.wt-dr-lua-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  height: 100%;
}
.wt-dr-lua-mode {
  height: 100%;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  font-weight: 700;
  background: ${palette.accent};
  color: ${isLightHex(palette.accent) ? "#1e1f29" : "#ffffff"};
  flex-shrink: 0;
}
`;

  return (
    <div
      className={`${styled.rootClass} wt-dracula wt-vscode-workbench`}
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
        seed={`${data.username}-dracula`}
      />
      <div className="wt-content-layer wt-dr-inner">
        {sec.showHeader && (
          <header className="wt-dr-tabline">
            <div className="wt-dr-tab-left">
              <span className="wt-dr-mode-pill">NVIM</span>
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                size={15}
                seed={`${data.username}-dracula`}
              />
              <span className="wt-dr-title" style={{ color: palette.ink }}>
                {handleText} · {titleText} · {preset.tabFile}
              </span>
            </div>
            <span
              className="wt-dr-range"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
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
              <div className="wt-dracula-gutter">
                {bufferLines.map((line) => (
                  <div key={line.num} className="wt-dr-line">
                    <div className="wt-dr-code-left">
                      <span className="wt-dr-lnum">{line.num}</span>
                      <span style={{ color: line.color, fontWeight: 600 }}>{line.key}</span>
                      <span style={{ color: palette.inkMute }}>=</span>
                      <span style={{ color: palette.ink, fontWeight: 700 }}>{line.val}</span>
                    </div>
                    <span className="wt-dr-comment">{line.comment}</span>
                  </div>
                ))}
              </div>
            )}

            {sec.showLangs && (
              <section className="wt-dr-telescope">
                <div className="wt-dr-tele-head" style={{ color: palette.accent }}>
                  <span>╭─ Telescope Languages ❯</span>
                  <span style={{ color: palette.secondary }}>
                    [{data.languages.length}/{data.languages.length}]
                  </span>
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-dracula`}
                  cardWidth={size.width - 20}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section className="wt-dr-telescope" style={{ borderColor: palette.hairline }}>
                <div className="wt-dr-tele-head" style={{ color: palette.keyword }}>
                  <span>╭─ Telescope Buffers ❯</span>
                  <span style={{ color: palette.inkMute }}>[{data.projects.length} active]</span>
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
          <footer className="wt-dr-lualine">
            <div className="wt-dr-lua-left">
              <span className="wt-dr-lua-mode">NORMAL</span>
              <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                ⎇ main · {sec.footerItems.join(" · ")}
              </span>
            </div>
            <span style={{ color: palette.inkFaint, flexShrink: 0 }}>
              {data.fromCache ? "Cached · Waka-TRACE" : "utf-8 · Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. CATPPUCCIN — Cozy macOS Pastel Window + Hero Bento Capsules + Dock
 * ========================================================================== */

const CP_OUTER_PAD_Y = 42;
const CP_GAP = 11;
const CP_WINDOW_BAR_H = 40;
const CP_HERO_BENTO_H = 104;
const CP_COMPACT_KPI_H = 56;
const CP_PANEL_PAD_Y = 24;
const CP_SEC_HEAD_H = 22;
const CP_DOCK_H = 30;

export function catppuccinMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(CP_WINDOW_BAR_H);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) {
      blocks.push(width >= 410 && sec.kpiCount >= 2 ? CP_HERO_BENTO_H : CP_COMPACT_KPI_H);
    }
    if (sec.showLangs) {
      blocks.push(
        CP_PANEL_PAD_Y +
          CP_SEC_HEAD_H +
          measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        CP_PANEL_PAD_Y + CP_SEC_HEAD_H + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(CP_DOCK_H);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * CP_GAP;
  return { width, height: CP_OUTER_PAD_Y + totalBlocks + gaps };
}

function CatppuccinCard({ data, options: rawOptions, error }: CardProps) {
  const preset = VSCODE_PRESETS.catppuccin;
  const palette = resolvePresetPalette(preset, rawOptions);
  const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
  const options = styled.options;
  const size = catppuccinMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const codeFont = getCodeFont(options, styled.fontStack);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 22);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 265,
    charWidthPx: 6.3,
  });
  const useHeroBento = size.width >= 410 && sec.kpiCount >= 2;
  const topLang = data.languages[0];

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-cp-inner {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: ${CP_GAP}px;
  height: 100%;
}
.wt-catppuccin-traffic {
  height: ${CP_WINDOW_BAR_H}px;
  border-radius: 12px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.wt-cp-dots {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.wt-cp-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
}
.wt-cp-address {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid ${palette.hairline};
  min-width: 0;
  flex: 0 1 auto;
  font-size: 12px;
  font-weight: 600;
}
.wt-cp-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-cp-range {
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: 52%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-cp-bento {
  height: ${CP_HERO_BENTO_H}px;
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 10px;
}
.wt-cp-hero-card {
  border-radius: 14px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}
.wt-cp-hero-val {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.4px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-cp-side-stack {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.wt-cp-pill-card {
  border-radius: 12px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 7px 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}
.wt-cp-kpis-compact {
  height: ${CP_COMPACT_KPI_H}px;
  display: grid;
  gap: 8px;
}
.wt-cp-panel {
  padding: 11px 14px;
  border-radius: 14px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
}
.wt-cp-sec-head {
  height: ${CP_SEC_HEAD_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 11px;
  font-weight: 700;
}
.wt-cp-dock {
  height: ${CP_DOCK_H}px;
  border-radius: 999px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 10.5px;
  font-family: ${codeFont};
}
`;

  const primaryKpiLabel = sec.showTotal
    ? "✿ Total Coding Time"
    : sec.showDailyAvg
      ? "✿ Daily Average"
      : "✿ Peak Activity";
  const primaryKpiValue = sec.showTotal
    ? data.totalText
    : sec.showDailyAvg
      ? data.dailyAvgText
      : (data.bestDay?.text ?? "0 mins");

  const secondaryKpis: Array<{ label: string; value: string; color: string }> = [];
  if (sec.showTotal && sec.showDailyAvg) {
    secondaryKpis.push({
      label: "Daily Average",
      value: data.dailyAvgText,
      color: palette.secondary,
    });
  }
  if (sec.showBestDay && data.bestDay && (sec.showTotal || sec.showDailyAvg)) {
    secondaryKpis.push({
      label: "Peak Sprint Day",
      value: data.bestDay.text,
      color: palette.keyword,
    });
  }

  return (
    <div
      className={`${styled.rootClass} wt-catppuccin wt-vscode-workbench`}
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
        seed={`${data.username}-catppuccin`}
      />
      <div className="wt-content-layer wt-cp-inner">
        {sec.showHeader && (
          <header className="wt-catppuccin-traffic">
            <div className="wt-cp-dots" aria-hidden="true">
              <span className="wt-cp-dot" style={{ backgroundColor: "#f38ba8" }} />
              <span className="wt-cp-dot" style={{ backgroundColor: "#f9e2af" }} />
              <span className="wt-cp-dot" style={{ backgroundColor: "#a6e3a1" }} />
            </div>
            <div className="wt-cp-address">
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                size={15}
                seed={`${data.username}-catppuccin`}
              />
              <span className="wt-cp-title" style={{ color: palette.ink }}>
                {handleText} · {titleText}
              </span>
            </div>
            <span
              className="wt-cp-range"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
            >
              {rangeLabel}
            </span>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {sec.kpiCount > 0 &&
              (useHeroBento ? (
                <div className="wt-cp-bento">
                  <div className="wt-cp-hero-card">
                    <span style={{ fontSize: "10.5px", fontWeight: 700, color: palette.accent }}>
                      {primaryKpiLabel}
                    </span>
                    <div className="wt-cp-hero-val" style={{ color: palette.ink }}>
                      {truncateText(primaryKpiValue, 18)}
                    </div>
                    <span style={{ fontSize: "10.5px", color: palette.inkMute }}>
                      {topLang
                        ? `Top: ${truncateText(topLang.name, 14)}${!options.hide_percent ? ` (${topLang.percent.toFixed(1)}%)` : ""}`
                        : `${data.source === "wakapi" ? "Wakapi" : "WakaTime"} telemetry`}
                    </span>
                  </div>
                  <div
                    className="wt-cp-side-stack"
                    style={{ gridTemplateRows: `repeat(${secondaryKpis.length}, minmax(0, 1fr))` }}
                  >
                    {secondaryKpis.map((item) => (
                      <div key={item.label} className="wt-cp-pill-card">
                        <span style={{ fontSize: "10px", fontWeight: 600, color: palette.inkMute }}>
                          {item.label}
                        </span>
                        <span
                          style={{
                            fontSize: "14px",
                            fontWeight: 700,
                            color: item.color,
                            fontVariantNumeric: "tabular-nums",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {truncateText(item.value, 16)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className="wt-cp-kpis-compact"
                  style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                >
                  {sec.showTotal && (
                    <div className="wt-cp-pill-card">
                      <span style={{ fontSize: "10px", color: palette.inkMute }}>Total Time</span>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: palette.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {truncateText(data.totalText, 16)}
                      </span>
                    </div>
                  )}
                  {sec.showDailyAvg && (
                    <div className="wt-cp-pill-card">
                      <span style={{ fontSize: "10px", color: palette.inkMute }}>Daily Avg</span>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: palette.accent, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {truncateText(data.dailyAvgText, 16)}
                      </span>
                    </div>
                  )}
                  {sec.showBestDay && data.bestDay && (
                    <div className="wt-cp-pill-card">
                      <span style={{ fontSize: "10px", color: palette.inkMute }}>Best Day</span>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: palette.keyword, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {truncateText(data.bestDay.text, 16)}
                      </span>
                    </div>
                  )}
                </div>
              ))}

            {sec.showLangs && (
              <section className="wt-cp-panel">
                <div className="wt-cp-sec-head" style={{ color: palette.inkMute }}>
                  <span style={{ color: palette.accent }}>✿ Language Palette</span>
                  <span style={{ color: palette.keyword }}>
                    {data.languages.length} flavours
                  </span>
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-catppuccin`}
                  cardWidth={size.width - 24}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section className="wt-cp-panel">
                <div className="wt-cp-sec-head" style={{ color: palette.inkMute }}>
                  <span style={{ color: palette.secondary }}>✿ Active Workspaces</span>
                  <span style={{ color: palette.inkFaint }}>{data.projects.length} projects</span>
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
          <footer className="wt-cp-dock">
            <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              ✿ {sec.footerItems.join("  ·  ")}
            </span>
            <span style={{ color: palette.accent, fontWeight: 600, flexShrink: 0 }}>
              {data.fromCache ? "Cached · Waka-TRACE" : "Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. NORD — Arctic Minimalist Swiss Horizon Grid & Frost Spectrum Ledger
 * ========================================================================== */

const ND_OUTER_PAD_Y = 42;
const ND_GAP = 12;
const ND_HEADER_H = 52;
const ND_LEDGER_H = 66;
const ND_PANEL_PAD_Y = 22;
const ND_SEC_HEAD_H = 20;
const ND_FOOTER_H = 26;

export function nordMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(ND_HEADER_H);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) blocks.push(ND_LEDGER_H);
    if (sec.showLangs) {
      blocks.push(
        ND_PANEL_PAD_Y +
          ND_SEC_HEAD_H +
          measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        ND_PANEL_PAD_Y + ND_SEC_HEAD_H + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(ND_FOOTER_H);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * ND_GAP;
  return { width, height: ND_OUTER_PAD_Y + totalBlocks + gaps };
}

function NordCard({ data, options: rawOptions, error }: CardProps) {
  const preset = VSCODE_PRESETS.nord;
  const palette = resolvePresetPalette(preset, rawOptions);
  const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
  const options = styled.options;
  const size = nordMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const codeFont = getCodeFont(options, styled.fontStack);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 24);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 235,
    charWidthPx: 6.3,
  });
  const frostColors = [palette.accent, palette.secondary, palette.keyword, "#5e81ac"];

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-nd-inner {
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  gap: ${ND_GAP}px;
  height: 100%;
}
.wt-nd-header {
  height: ${ND_HEADER_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid ${palette.hairline};
  padding-bottom: 8px;
}
.wt-nd-head-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}
.wt-nd-kicker {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  font-family: ${codeFont};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-nd-title {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-nd-range {
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 4px;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: 54%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-nord-ledger {
  height: ${ND_LEDGER_H}px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-bottom: 1px solid ${palette.hairline};
  padding-bottom: 10px;
}
.wt-nd-frost-bar {
  height: 5px;
  border-radius: 999px;
  overflow: hidden;
  display: flex;
  gap: 2px;
}
.wt-nd-cols {
  display: grid;
  align-items: center;
}
.wt-nd-col {
  padding: 0 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.wt-nd-col:first-child {
  padding-left: 0;
}
.wt-nd-col + .wt-nd-col {
  border-left: 1px solid ${palette.hairline};
}
.wt-nd-col-idx {
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.6px;
  font-family: ${codeFont};
}
.wt-nd-col-val {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.3px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-nd-panel {
  padding: 10px 13px;
  border-radius: 6px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
}
.wt-nd-sec-head {
  height: ${ND_SEC_HEAD_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  font-family: ${codeFont};
}
.wt-nd-footer {
  height: ${ND_FOOTER_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-top: 1px solid ${palette.hairline};
  padding-top: 6px;
  font-size: 10.5px;
  font-family: ${codeFont};
}
`;

  return (
    <div
      className={`${styled.rootClass} wt-nord wt-vscode-workbench`}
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
        seed={`${data.username}-nord`}
      />
      <div className="wt-content-layer wt-nd-inner">
        {sec.showHeader && (
          <header className="wt-nd-header">
            <div className="wt-nd-head-left">
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                size={18}
                seed={`${data.username}-nord`}
              />
              <div style={{ minWidth: 0 }}>
                <div className="wt-nd-kicker" style={{ color: palette.accent }}>
                  NORD ARCTIC · {handleText}
                </div>
                <div className="wt-nd-title" style={{ color: palette.ink }}>
                  {titleText}
                </div>
              </div>
            </div>
            <span
              className="wt-nd-range"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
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
              <div className="wt-nord-ledger">
                <div className="wt-nd-frost-bar" aria-hidden="true">
                  {(data.languages.length > 0
                    ? data.languages.slice(0, 4).map((l, i) => ({
                        w: Math.max(8, l.percent),
                        c: frostColors[i % frostColors.length],
                      }))
                    : [{ w: 100, c: palette.accent }]
                  ).map((seg, i) => (
                    <span
                      key={i}
                      style={{
                        flex: seg.w,
                        backgroundColor: seg.c,
                        height: "100%",
                      }}
                    />
                  ))}
                </div>
                <div
                  className="wt-nd-cols"
                  style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                >
                  {sec.showTotal && (
                    <div className="wt-nd-col">
                      <span className="wt-nd-col-idx" style={{ color: palette.inkMute }}>
                        01 / TOTAL DURATION
                      </span>
                      <span className="wt-nd-col-val" style={{ color: palette.ink }}>
                        {truncateText(data.totalText, 18)}
                      </span>
                    </div>
                  )}
                  {sec.showDailyAvg && (
                    <div className="wt-nd-col">
                      <span className="wt-nd-col-idx" style={{ color: palette.inkMute }}>
                        02 / DAILY PACE
                      </span>
                      <span className="wt-nd-col-val" style={{ color: palette.accent }}>
                        {truncateText(data.dailyAvgText, 18)}
                      </span>
                    </div>
                  )}
                  {sec.showBestDay && data.bestDay && (
                    <div className="wt-nd-col">
                      <span className="wt-nd-col-idx" style={{ color: palette.inkMute }}>
                        03 / PEAK OUTPUT
                      </span>
                      <span className="wt-nd-col-val" style={{ color: palette.keyword }}>
                        {truncateText(data.bestDay.text, 18)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {sec.showLangs && (
              <section className="wt-nd-panel">
                <div className="wt-nd-sec-head" style={{ color: palette.inkMute }}>
                  <span>Frost Spectrum · Languages</span>
                  <span style={{ color: palette.accent }}>{data.languages.length} tracked</span>
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-nord`}
                  cardWidth={size.width - 24}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section className="wt-nd-panel">
                <div className="wt-nd-sec-head" style={{ color: palette.inkMute }}>
                  <span>Polar Modules · Projects</span>
                  <span style={{ color: palette.keyword }}>{data.projects.length} active</span>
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
          <footer className="wt-nd-footer">
            <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {sec.footerItems.join("  //  ")}
            </span>
            <span style={{ color: palette.inkFaint, flexShrink: 0 }}>
              {data.fromCache ? "CACHED // Waka-TRACE" : "Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. GRUVBOX — Retro TUI Multiplexer (btop / lazygit Box Frame & VU Gauges)
 * ========================================================================== */

const GV_OUTER_PAD_Y = 40;
const GV_GAP = 10;
const GV_HEADER_H = 50;
const GV_GAUGE_BASE_H = 26;
const GV_GAUGE_ROW_H = 21;
const GV_PANEL_PAD_Y = 24;
const GV_SEC_HEAD_H = 20;
const GV_FKEY_BAR_H = 26;

export function gruvboxMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(GV_HEADER_H);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) {
      blocks.push(GV_GAUGE_BASE_H + sec.kpiCount * GV_GAUGE_ROW_H);
    }
    if (sec.showLangs) {
      blocks.push(
        GV_PANEL_PAD_Y +
          GV_SEC_HEAD_H +
          measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        GV_PANEL_PAD_Y + GV_SEC_HEAD_H + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(GV_FKEY_BAR_H);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * GV_GAP;
  return { width, height: GV_OUTER_PAD_Y + totalBlocks + gaps };
}

function renderRetroVuBar(filled: number, color: string, trackColor: string) {
  return (
    <span style={{ display: "inline-flex", gap: "2px", alignItems: "center" }} aria-hidden="true">
      {Array.from({ length: 10 }, (_, idx) => (
        <span
          key={idx}
          style={{
            width: "6px",
            height: "9px",
            borderRadius: "1px",
            backgroundColor: idx < filled ? color : trackColor,
          }}
        />
      ))}
    </span>
  );
}

function GruvboxCard({ data, options: rawOptions, error }: CardProps) {
  const preset = VSCODE_PRESETS.gruvbox;
  const palette = resolvePresetPalette(preset, rawOptions);
  const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
  const options = styled.options;
  const size = gruvboxMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const codeFont = getCodeFont(options, styled.fontStack);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 22);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 250,
    charWidthPx: 6.5,
  });

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-gv-inner {
  padding: 17px 19px;
  display: flex;
  flex-direction: column;
  gap: ${GV_GAP}px;
  height: 100%;
  font-family: ${codeFont};
}
.wt-gruvbox-tui-frame {
  border: 1px solid ${palette.hairline};
  border-radius: 3px;
  background: ${palette.surfaceSoft};
}
.wt-gv-header {
  height: ${GV_HEADER_H}px;
  padding: 7px 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.wt-gv-head-left {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  flex: 1;
}
.wt-gv-title {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gv-sub {
  font-size: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gv-range {
  font-size: 10px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 2px;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: 54%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-gv-gauges {
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.wt-gv-box-title {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.4px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 2px;
}
.wt-gv-gauge-row {
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 11px;
}
.wt-gv-gauge-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.wt-gv-panel {
  padding: 10px 12px;
}
.wt-gv-sec-head {
  height: ${GV_SEC_HEAD_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 10.5px;
  font-weight: 700;
}
.wt-gv-fkeys {
  height: ${GV_FKEY_BAR_H}px;
  padding: 0 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10px;
}
.wt-gv-key {
  padding: 1px 5px;
  border-radius: 2px;
  font-weight: 700;
  background: ${palette.accent};
  color: ${isLightHex(palette.accent) ? "#1d2021" : "#ffffff"};
  margin-right: 4px;
}
`;

  return (
    <div
      className={`${styled.rootClass} wt-gruvbox wt-vscode-workbench`}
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
        seed={`${data.username}-gruvbox`}
      />
      <div className="wt-content-layer wt-gv-inner">
        {sec.showHeader && (
          <header className="wt-gruvbox-tui-frame wt-gv-header">
            <div className="wt-gv-head-left">
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                size={17}
                seed={`${data.username}-gruvbox`}
              />
              <div style={{ minWidth: 0 }}>
                <div className="wt-gv-title" style={{ color: palette.secondary }}>
                  ┌─[ {titleText} ]
                </div>
                <div className="wt-gv-sub" style={{ color: palette.inkMute }}>
                  └─❯ {handleText}@{data.source} · {preset.tabFile}
                </div>
              </div>
            </div>
            <span
              className="wt-gv-range"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
            >
              [{rangeLabel}]
            </span>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {sec.kpiCount > 0 && (
              <div className="wt-gruvbox-tui-frame wt-gv-gauges">
                <div className="wt-gv-box-title" style={{ color: palette.inkMute }}>
                  <span>├─[ 01: TELEMETRY GAUGES ]</span>
                  <span style={{ color: palette.keyword }}>ONLINE</span>
                </div>
                {sec.showTotal && (
                  <div className="wt-gv-gauge-row">
                    <div className="wt-gv-gauge-left">
                      <span style={{ color: palette.accent, fontWeight: 700, width: "68px" }}>
                        TOTAL
                      </span>
                      {size.width >= 380 && renderRetroVuBar(9, palette.accent, palette.barTrack)}
                    </div>
                    <span style={{ color: palette.ink, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                      {truncateText(data.totalText, 18)}
                    </span>
                  </div>
                )}
                {sec.showDailyAvg && (
                  <div className="wt-gv-gauge-row">
                    <div className="wt-gv-gauge-left">
                      <span style={{ color: palette.secondary, fontWeight: 700, width: "68px" }}>
                        AVG/DAY
                      </span>
                      {size.width >= 380 && renderRetroVuBar(6, palette.secondary, palette.barTrack)}
                    </div>
                    <span style={{ color: palette.secondary, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                      {truncateText(data.dailyAvgText, 18)}
                    </span>
                  </div>
                )}
                {sec.showBestDay && data.bestDay && (
                  <div className="wt-gv-gauge-row">
                    <div className="wt-gv-gauge-left">
                      <span style={{ color: palette.keyword, fontWeight: 700, width: "68px" }}>
                        PEAK
                      </span>
                      {size.width >= 380 && renderRetroVuBar(8, palette.keyword, palette.barTrack)}
                    </div>
                    <span style={{ color: palette.ink, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
                      {truncateText(data.bestDay.text, 18)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {sec.showLangs && (
              <section className="wt-gruvbox-tui-frame wt-gv-panel">
                <div className="wt-gv-sec-head" style={{ color: palette.secondary }}>
                  <span>├─[ 02: LANGUAGE ALLOCATION ]</span>
                  <span style={{ color: palette.inkMute }}>[{data.languages.length} MODS]</span>
                </div>
                <LanguageChart
                  languages={data.languages}
                  chartStyle={options.chart_style}
                  langIcon={options.lang_icon}
                  mode={effectiveMode}
                  seed={`${data.username}-gruvbox`}
                  cardWidth={size.width - 20}
                  hidePercent={options.hide_percent}
                  animated={options.animated}
                  palette={palette}
                />
              </section>
            )}

            {sec.showProjects && (
              <section className="wt-gruvbox-tui-frame wt-gv-panel">
                <div className="wt-gv-sec-head" style={{ color: palette.keyword }}>
                  <span>├─[ 03: ACTIVE CRATES ]</span>
                  <span style={{ color: palette.inkMute }}>[{data.projects.length} DIRS]</span>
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
          <footer className="wt-gruvbox-tui-frame wt-gv-fkeys">
            <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              <span className="wt-gv-key">F1</span>
              {sec.footerItems.join("  ·  ")}
            </span>
            <span style={{ color: palette.inkFaint, flexShrink: 0 }}>
              {data.fromCache ? "q:Cached · Waka-TRACE" : "q:Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. MONOKAI PRO — Sublime Text Editor + Right-Edge Minimap Column
 * ========================================================================== */

const MK_OUTER_PAD_Y = 40;
const MK_GAP = 10;
const MK_TABBAR_H = 44;
const MK_JSON_STRIP_H = 58;
const MK_PANEL_PAD_Y = 24;
const MK_SEC_HEAD_H = 20;
const MK_STATUS_H = 26;

export function monokaiMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(MK_TABBAR_H);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) blocks.push(MK_JSON_STRIP_H);
    if (sec.showLangs) {
      blocks.push(
        MK_PANEL_PAD_Y +
          MK_SEC_HEAD_H +
          measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      blocks.push(
        MK_PANEL_PAD_Y + MK_SEC_HEAD_H + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(MK_STATUS_H);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * MK_GAP;
  return { width, height: MK_OUTER_PAD_Y + totalBlocks + gaps };
}

function MonokaiCard({ data, options: rawOptions, error }: CardProps) {
  const preset = VSCODE_PRESETS.monokai;
  const palette = resolvePresetPalette(preset, rawOptions);
  const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
  const options = styled.options;
  const size = monokaiMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const codeFont = getCodeFont(options, styled.fontStack);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 22);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: 250,
    charWidthPx: 6.4,
  });
  const showMinimap = !error && size.width >= 420 && (sec.showLangs || sec.kpiCount > 0);

  const minimapColors = [
    palette.accent,
    palette.secondary,
    palette.keyword,
    "#ffd866",
    "#ab9df2",
    ...data.languages.map((l) => ensureColorContrast(l.color, palette.surface, effectiveMode)),
  ];

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-mk-inner {
  padding: 17px 19px;
  display: flex;
  flex-direction: column;
  gap: ${MK_GAP}px;
  height: 100%;
}
.wt-mk-tabbar {
  height: ${MK_TABBAR_H}px;
  border-radius: 7px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.wt-mk-tab-active {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 6px 6px 0 0;
  border-top: 2px solid ${palette.accent};
  background: ${palette.surface};
  flex-shrink: 1;
  min-width: 0;
  max-width: 78%;
}
.wt-mk-title {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-mk-range {
  font-size: 10px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 5px;
  white-space: nowrap;
  flex-shrink: 0;
  max-width: 54%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-mk-body-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36px;
  gap: 8px;
  align-items: stretch;
}
.wt-mk-editor-col {
  display: flex;
  flex-direction: column;
  gap: ${MK_GAP}px;
  min-width: 0;
}
.wt-monokai-minimap {
  border-radius: 7px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 8px 5px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
  position: relative;
}
.wt-mk-mini-viewport {
  position: absolute;
  top: 6px;
  left: 3px;
  right: 3px;
  height: 36px;
  border-radius: 3px;
  border: 1px solid ${palette.accent};
  background: rgba(255, 97, 136, 0.1);
}
.wt-mk-mini-line {
  height: 3px;
  border-radius: 1.5px;
  opacity: 0.78;
}
.wt-mk-json-strip {
  height: ${MK_JSON_STRIP_H}px;
  border-radius: 7px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: grid;
  overflow: hidden;
  font-family: ${codeFont};
}
.wt-mk-json-cell {
  padding: 7px 8px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}
.wt-mk-json-cell + .wt-mk-json-cell {
  border-left: 1px solid ${palette.hairline};
}
.wt-mk-panel {
  padding: 11px 13px;
  border-radius: 7px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
}
.wt-mk-sec-head {
  height: ${MK_SEC_HEAD_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 10.5px;
  font-weight: 700;
  font-family: ${codeFont};
}
.wt-mk-status {
  height: ${MK_STATUS_H}px;
  border-radius: 5px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 10px;
  font-family: ${codeFont};
}
`;

  const editorBody = (
    <>
      {sec.kpiCount > 0 && (
        <div
          className="wt-mk-json-strip"
          style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
        >
          {sec.showTotal && (
            <div className="wt-mk-json-cell">
              <span style={{ fontSize: "9.5px", color: palette.accent, fontWeight: 600 }}>
                &quot;total_time&quot;:
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: effectiveMode === "dark" ? "#ffd866" : "#b57614",
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {truncateText(data.totalText, 18)}
              </span>
            </div>
          )}
          {sec.showDailyAvg && (
            <div className="wt-mk-json-cell">
              <span style={{ fontSize: "9.5px", color: palette.keyword, fontWeight: 600 }}>
                &quot;daily_avg&quot;:
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: palette.secondary,
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {truncateText(data.dailyAvgText, 18)}
              </span>
            </div>
          )}
          {sec.showBestDay && data.bestDay && (
            <div className="wt-mk-json-cell">
              <span style={{ fontSize: "9.5px", color: palette.secondary, fontWeight: 600 }}>
                &quot;peak_day&quot;:
              </span>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: palette.ink,
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {truncateText(data.bestDay.text, 18)}
              </span>
            </div>
          )}
        </div>
      )}

      {sec.showLangs && (
        <section className="wt-mk-panel">
          <div className="wt-mk-sec-head" style={{ color: palette.inkMute }}>
            <span>
              <span style={{ color: palette.accent }}>interface</span>{" "}
              <span style={{ color: palette.keyword }}>LanguageSpectrum</span>
            </span>
            <span style={{ color: palette.secondary }}>[{data.languages.length}]</span>
          </div>
          <LanguageChart
            languages={data.languages}
            chartStyle={options.chart_style}
            langIcon={options.lang_icon}
            mode={effectiveMode}
            seed={`${data.username}-monokai`}
            cardWidth={showMinimap ? size.width - 66 : size.width - 20}
            hidePercent={options.hide_percent}
            animated={options.animated}
            palette={palette}
          />
        </section>
      )}

      {sec.showProjects && (
        <section className="wt-mk-panel">
          <div className="wt-mk-sec-head" style={{ color: palette.inkMute }}>
            <span>
              <span style={{ color: palette.accent }}>export</span>{" "}
              <span style={{ color: palette.secondary }}>SublimeFolders</span>
            </span>
            <span style={{ color: palette.keyword }}>[{data.projects.length}]</span>
          </div>
          <ProjectsGrid
            projects={data.projects}
            cardWidth={showMinimap ? size.width - 46 : size.width}
            palette={palette}
          />
        </section>
      )}
    </>
  );

  return (
    <div
      className={`${styled.rootClass} wt-monokai wt-vscode-workbench`}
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
        seed={`${data.username}-monokai`}
      />
      <div className="wt-content-layer wt-mk-inner">
        {sec.showHeader && (
          <header className="wt-mk-tabbar">
            <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, flex: 1 }}>
              <div className="wt-mk-tab-active">
                <IdeMark
                  editorName={error ? undefined : data.editors[0]?.name}
                  color={palette.ink}
                  accent={palette.accent}
                  mode={effectiveMode}
                  size={15}
                  seed={`${data.username}-monokai`}
                />
                <span className="wt-mk-title" style={{ color: palette.ink }}>
                  {titleText}
                </span>
                <span style={{ fontSize: "10px", color: palette.inkFaint }}>×</span>
              </div>
              <span
                style={{
                  fontSize: "10.5px",
                  color: palette.inkFaint,
                  fontFamily: codeFont,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {handleText} · {preset.tabFile}
              </span>
            </div>
            <span
              className="wt-mk-range"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
            >
              {rangeLabel}
            </span>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : showMinimap ? (
          <div className="wt-mk-body-grid">
            <div className="wt-mk-editor-col">{editorBody}</div>
            <aside className="wt-monokai-minimap" aria-hidden="true">
              <div className="wt-mk-mini-viewport" />
              {Array.from({ length: 18 }, (_, idx) => {
                const wPct = 38 + ((idx * 29 + 17) % 58);
                const indent = (idx % 3) * 4;
                const col = minimapColors[idx % minimapColors.length];
                return (
                  <span
                    key={idx}
                    className="wt-mk-mini-line"
                    style={{
                      width: `${wPct}%`,
                      marginLeft: `${indent}px`,
                      backgroundColor: col,
                    }}
                  />
                );
              })}
            </aside>
          </div>
        ) : (
          editorBody
        )}

        {sec.showFooter && (
          <footer className="wt-mk-status">
            <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              <span style={{ color: palette.secondary, fontWeight: 700 }}>Sublime</span> ·{" "}
              {sec.footerItems.join(" · ")}
            </span>
            <span style={{ color: palette.inkFaint, flexShrink: 0 }}>
              {data.fromCache ? "Cached · Waka-TRACE" : "Monokai · Waka-TRACE"}
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. ONE DARK PRO — Atom / JetBrains Fleet Split Inspector & Right Metric Dock
 * ========================================================================== */

const OD_OUTER_PAD_Y = 40;
const OD_GAP = 10;
const OD_TOOLBAR_H = 48;
const OD_KPI_ROW_H = 56;
const OD_PANEL_PAD_Y = 24;
const OD_SEC_HEAD_H = 20;
const OD_DOCK_BASE_H = 34;
const OD_DOCK_CARD_H = 44;
const OD_DOCK_GAP = 8;
const OD_FOOTER_H = 26;

export function oneDarkMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(OD_TOOLBAR_H);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    const useReversedSplit = width >= 430 && sec.kpiCount > 0 && sec.showLangs;
    if (useReversedSplit) {
      const dockH =
        OD_DOCK_BASE_H +
        sec.kpiCount * OD_DOCK_CARD_H +
        Math.max(0, sec.kpiCount - 1) * OD_DOCK_GAP;
      const langH =
        OD_PANEL_PAD_Y +
        OD_SEC_HEAD_H +
        measureLanguageChart(data.languages, options.chart_style);
      blocks.push(Math.max(dockH, langH));
    } else {
      if (sec.kpiCount > 0) blocks.push(OD_KPI_ROW_H);
      if (sec.showLangs) {
        blocks.push(
          OD_PANEL_PAD_Y +
            OD_SEC_HEAD_H +
            measureLanguageChart(data.languages, options.chart_style),
        );
      }
    }
    if (sec.showProjects) {
      blocks.push(
        OD_PANEL_PAD_Y + OD_SEC_HEAD_H + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) blocks.push(OD_FOOTER_H);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * OD_GAP;
  return { width, height: OD_OUTER_PAD_Y + totalBlocks + gaps };
}

function OneDarkCard({ data, options: rawOptions, error }: CardProps) {
  const preset = VSCODE_PRESETS.one_dark;
  const palette = resolvePresetPalette(preset, rawOptions);
  const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
  const options = styled.options;
  const size = oneDarkMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const codeFont = getCodeFont(options, styled.fontStack);

  const titleText = truncateText(options.title ?? "Coding Activity", 60);
  const handleText = truncateText(data.displayName, 22);
  const rangeLabel = formatResponsiveRangeLabel(data.rangeLabel, size.width, {
    reservePx: size.width >= 430 ? 295 : 220,
    charWidthPx: 6.3,
  });
  const useReversedSplit = !error && size.width >= 430 && sec.kpiCount > 0 && sec.showLangs;

  const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-od-inner {
  padding: 17px 19px;
  display: flex;
  flex-direction: column;
  gap: ${OD_GAP}px;
  height: 100%;
}
.wt-od-toolbar {
  height: ${OD_TOOLBAR_H}px;
  border-radius: 9px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.wt-od-tool-left {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  flex: 1;
}
.wt-od-workspace-chip {
  font-size: 10px;
  font-weight: 700;
  font-family: ${codeFont};
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid ${palette.hairline};
  color: ${palette.accent};
  flex-shrink: 1;
  max-width: 45%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wt-od-title {
  font-size: 13.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-od-tool-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  max-width: 56%;
  min-width: 0;
}
.wt-od-run-badge {
  font-size: 10px;
  font-weight: 700;
  font-family: ${codeFont};
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid ${palette.hairline};
  color: ${palette.keyword};
  flex-shrink: 0;
}
.wt-od-range {
  font-size: 10px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 6px;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-onedark-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 152px;
  gap: 10px;
  align-items: stretch;
}
.wt-od-panel {
  padding: 11px 13px;
  border-radius: 9px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  min-width: 0;
}
.wt-od-sec-head {
  height: ${OD_SEC_HEAD_H}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 10.5px;
  font-weight: 700;
  font-family: ${codeFont};
}
.wt-od-inspector {
  border-radius: 9px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: ${OD_DOCK_GAP}px;
}
.wt-od-insp-head {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  font-family: ${codeFont};
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wt-od-insp-card {
  height: ${OD_DOCK_CARD_H}px;
  border-radius: 7px;
  border: 1px solid ${palette.hairline};
  padding: 5px 9px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}
.wt-od-kpis-row {
  height: ${OD_KPI_ROW_H}px;
  display: grid;
  gap: 8px;
}
.wt-od-footer {
  height: ${OD_FOOTER_H}px;
  border-radius: 7px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 10px;
  font-family: ${codeFont};
}
`;

  const renderInspectorCards = () => (
    <>
      {sec.showTotal && (
        <div className="wt-od-insp-card">
          <span style={{ fontSize: "9.5px", fontWeight: 600, color: palette.accent, fontFamily: codeFont }}>
            ● Total Duration
          </span>
          <span
            style={{
              fontSize: "13.5px",
              fontWeight: 700,
              color: palette.ink,
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {truncateText(data.totalText, 16)}
          </span>
        </div>
      )}
      {sec.showDailyAvg && (
        <div className="wt-od-insp-card">
          <span style={{ fontSize: "9.5px", fontWeight: 600, color: palette.secondary, fontFamily: codeFont }}>
            ● Daily Average
          </span>
          <span
            style={{
              fontSize: "13.5px",
              fontWeight: 700,
              color: palette.accent,
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {truncateText(data.dailyAvgText, 16)}
          </span>
        </div>
      )}
      {sec.showBestDay && data.bestDay && (
        <div className="wt-od-insp-card">
          <span style={{ fontSize: "9.5px", fontWeight: 600, color: palette.keyword, fontFamily: codeFont }}>
            ● Peak Day
          </span>
          <span
            style={{
              fontSize: "13.5px",
              fontWeight: 700,
              color: palette.ink,
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {truncateText(data.bestDay.text, 16)}
          </span>
        </div>
      )}
    </>
  );

  return (
    <div
      className={`${styled.rootClass} wt-one_dark wt-vscode-workbench`}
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
        seed={`${data.username}-one_dark`}
      />
      <div className="wt-content-layer wt-od-inner">
        {sec.showHeader && (
          <header className="wt-od-toolbar">
            <div className="wt-od-tool-left">
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                size={16}
                seed={`${data.username}-one_dark`}
              />
              <span className="wt-od-workspace-chip">⌘ {handleText}</span>
              <span className="wt-od-title" style={{ color: palette.ink }}>
                {titleText}
              </span>
            </div>
            <div className="wt-od-tool-right">
              {size.width >= 430 && <span className="wt-od-run-badge">▶ {data.source}</span>}
              <span
                className="wt-od-range"
                style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
              >
                {rangeLabel}
              </span>
            </div>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {useReversedSplit ? (
              <div className="wt-onedark-split">
                <section className="wt-od-panel">
                  <div className="wt-od-sec-head" style={{ color: palette.inkMute }}>
                    <span>Workspace · Languages</span>
                    <span style={{ color: palette.secondary }}>
                      {data.languages.length} targets
                    </span>
                  </div>
                  <LanguageChart
                    languages={data.languages}
                    chartStyle={options.chart_style}
                    langIcon={options.lang_icon}
                    mode={effectiveMode}
                    seed={`${data.username}-one_dark`}
                    cardWidth={size.width - 180}
                    hidePercent={options.hide_percent}
                    animated={options.animated}
                    palette={palette}
                  />
                </section>
                <aside className="wt-od-inspector">
                  <div className="wt-od-insp-head" style={{ color: palette.inkMute }}>
                    <span>INSPECTOR</span>
                    <span style={{ color: palette.keyword }}>✓ OK</span>
                  </div>
                  {renderInspectorCards()}
                </aside>
              </div>
            ) : (
              <>
                {sec.kpiCount > 0 && (
                  <div
                    className="wt-od-kpis-row"
                    style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                  >
                    {renderInspectorCards()}
                  </div>
                )}
                {sec.showLangs && (
                  <section className="wt-od-panel">
                    <div className="wt-od-sec-head" style={{ color: palette.inkMute }}>
                      <span>Workspace · Languages</span>
                      <span style={{ color: palette.secondary }}>
                        {data.languages.length} targets
                      </span>
                    </div>
                    <LanguageChart
                      languages={data.languages}
                      chartStyle={options.chart_style}
                      langIcon={options.lang_icon}
                      mode={effectiveMode}
                      seed={`${data.username}-one_dark`}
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
              <section className="wt-od-panel">
                <div className="wt-od-sec-head" style={{ color: palette.inkMute }}>
                  <span>Build Targets · Projects</span>
                  <span style={{ color: palette.keyword }}>{data.projects.length} active</span>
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
          <footer className="wt-od-footer">
            <span style={{ minWidth: 0, color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              <span style={{ color: palette.accent, fontWeight: 700 }}>Atom · One Dark</span> ·{" "}
              {sec.footerItems.join(" · ")}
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

export const tokyoNightTheme: ThemeDefinition = {
  name: "tokyo_night",
  label: "Tokyo Night",
  supportedParams: OPTION_NAMES,
  measure: tokyoNightMeasure,
  Component: TokyoNightCard,
};

export const draculaTheme: ThemeDefinition = {
  name: "dracula",
  label: "Dracula",
  supportedParams: OPTION_NAMES,
  measure: draculaMeasure,
  Component: DraculaCard,
};

export const catppuccinTheme: ThemeDefinition = {
  name: "catppuccin",
  label: "Catppuccin",
  supportedParams: OPTION_NAMES,
  measure: catppuccinMeasure,
  Component: CatppuccinCard,
};

export const nordTheme: ThemeDefinition = {
  name: "nord",
  label: "Nord",
  supportedParams: OPTION_NAMES,
  measure: nordMeasure,
  Component: NordCard,
};

export const gruvboxTheme: ThemeDefinition = {
  name: "gruvbox",
  label: "Gruvbox",
  supportedParams: OPTION_NAMES,
  measure: gruvboxMeasure,
  Component: GruvboxCard,
};

export const monokaiTheme: ThemeDefinition = {
  name: "monokai",
  label: "Monokai Pro",
  supportedParams: OPTION_NAMES,
  measure: monokaiMeasure,
  Component: MonokaiCard,
};

export const oneDarkTheme: ThemeDefinition = {
  name: "one_dark",
  label: "One Dark Pro",
  supportedParams: OPTION_NAMES,
  measure: oneDarkMeasure,
  Component: OneDarkCard,
};
