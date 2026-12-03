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
import { cardStyle, hexToRgba } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 44; // 19px*2 + 2px border + 4px cushion
const WORKBENCH_HEADER_HEIGHT = 60;
const SECTION_GAP = 12;
const KPI_ROW_HEIGHT = 56;
const PANEL_PAD_Y = 24;
const SECTION_TITLE_HEIGHT = 20;
const STATUSBAR_HEIGHT = 28;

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
    tabFile: "activity.dracula.ts",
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
        ? hexToRgba(spec.surfaceSoft, effective === "light" ? 0.72 : 0.54)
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

export function vscodeMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(WORKBENCH_HEADER_HEIGHT);
  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    if (sec.kpiCount > 0) blocks.push(KPI_ROW_HEIGHT);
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
  if (sec.showFooter) blocks.push(STATUSBAR_HEIGHT);

  const totalBlocks = blocks.reduce((acc, h) => acc + h, 0);
  const gaps = Math.max(0, blocks.length - 1) * SECTION_GAP;
  return { width, height: OUTER_PAD_Y + totalBlocks + gaps };
}

function createVsCodeTheme(preset: VsCodePresetSpec): ThemeDefinition {
  const Component = ({ data, options: rawOptions, error }: CardProps) => {
    const palette = resolvePresetPalette(preset, rawOptions);
    const styled = cardStyle(rawOptions, OPTION_NAMES, palette);
    const options = styled.options;
    const size = vscodeMeasure(data, options, error);
    const sec = getCommonSections(data, options, error);
    const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);

    const titleText = truncateText(options.title ?? "Coding Activity", 60);
    const subtitleText = truncateText(
      `${data.displayName} › ${preset.label} › ${preset.tabFile}`,
      50,
    );
    const rangeLabel = truncateText(data.rangeLabel, 24);
    const codeFont =
      options.font === "default"
        ? 'ui-monospace, "SFMono-Regular", "Cascadia Code", Menlo, Consolas, monospace'
        : styled.fontStack;

    const css = `
${styled.css}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-vsc-inner {
  padding: 19px 20px;
  display: flex;
  flex-direction: column;
  gap: ${SECTION_GAP}px;
  height: 100%;
}
.wt-vsc-header {
  height: ${WORKBENCH_HEADER_HEIGHT}px;
  border-radius: 9px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}
.wt-vsc-tabbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 11px 4px;
  border-top: 2px solid ${palette.accent};
}
.wt-vsc-tab-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}
.wt-vsc-title {
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-vsc-range {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}
.wt-vsc-breadcrumbs {
  padding: 3px 11px 6px;
  border-top: 1px solid ${palette.hairline};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10.5px;
  font-family: ${codeFont};
}
.wt-vsc-crumb-path {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-vsc-kpis {
  height: ${KPI_ROW_HEIGHT}px;
  display: grid;
  gap: 8px;
}
.wt-vsc-kpi {
  border-radius: 8px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 8px 11px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}
.wt-vsc-kpi-token {
  font-size: 10px;
  font-weight: 600;
  font-family: ${codeFont};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-vsc-kpi-val {
  font-size: 14.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-vsc-panel {
  padding: 11px 13px;
  border-radius: 9px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
}
.wt-vsc-sec-head {
  height: ${SECTION_TITLE_HEIGHT}px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 6px;
  font-size: 11px;
  font-weight: 600;
}
.wt-vsc-statusbar {
  height: ${STATUSBAR_HEIGHT}px;
  border-radius: 6px;
  border: 1px solid ${palette.hairline};
  background: ${palette.surfaceSoft};
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 10.5px;
  font-family: ${codeFont};
}
.wt-vsc-status-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-vsc-branch {
  font-weight: 700;
  flex-shrink: 0;
}
`;

    return (
      <div
        className={`${styled.rootClass} wt-${preset.slug} wt-vscode-workbench`}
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
          seed={`${data.username}-${preset.slug}`}
        />
        <div className="wt-content-layer wt-vsc-inner">
          {sec.showHeader && (
            <header className="wt-vsc-header">
              <div className="wt-vsc-tabbar">
                <div className="wt-vsc-tab-left">
                  <IdeMark
                    editorName={error ? undefined : data.editors[0]?.name}
                    color={palette.ink}
                    accent={palette.accent}
                    mode={effectiveMode}
                    size={17}
                    seed={`${data.username}-${preset.slug}`}
                  />
                  <span className="wt-vsc-title" style={{ color: palette.ink }}>
                    {titleText}
                  </span>
                </div>
                <span
                  className="wt-vsc-range"
                  style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
                >
                  {rangeLabel}
                </span>
              </div>
              <div className="wt-vsc-breadcrumbs">
                <span className="wt-vsc-crumb-path" style={{ color: palette.inkMute }}>
                  {subtitleText}
                </span>
                <span style={{ color: palette.keyword, flexShrink: 0 }}>
                  {data.source === "wakapi" ? "wakapi" : "wakatime"}
                </span>
              </div>
            </header>
          )}

          {error ? (
            <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
          ) : (
            <>
              {sec.kpiCount > 0 && (
                <div
                  className="wt-vsc-kpis"
                  style={{ gridTemplateColumns: `repeat(${sec.kpiCount}, minmax(0, 1fr))` }}
                >
                  {sec.showTotal && (
                    <div className="wt-vsc-kpi">
                      <span className="wt-vsc-kpi-token" style={{ color: palette.keyword }}>
                        const totalTime
                      </span>
                      <span className="wt-vsc-kpi-val" style={{ color: palette.ink }}>
                        {truncateText(data.totalText, 18)}
                      </span>
                    </div>
                  )}
                  {sec.showDailyAvg && (
                    <div className="wt-vsc-kpi">
                      <span className="wt-vsc-kpi-token" style={{ color: palette.secondary }}>
                        let dailyAverage
                      </span>
                      <span className="wt-vsc-kpi-val" style={{ color: palette.accent }}>
                        {truncateText(data.dailyAvgText, 18)}
                      </span>
                    </div>
                  )}
                  {sec.showBestDay && data.bestDay && (
                    <div className="wt-vsc-kpi">
                      <span className="wt-vsc-kpi-token" style={{ color: palette.keyword }}>
                        export peakDay
                      </span>
                      <span className="wt-vsc-kpi-val" style={{ color: palette.ink }}>
                        {truncateText(data.bestDay.text, 18)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {sec.showLangs && (
                <section className="wt-vsc-panel">
                  <div className="wt-vsc-sec-head" style={{ color: palette.inkMute }}>
                    <span>Top Languages</span>
                    <span style={{ color: palette.secondary }}>
                      [{data.languages.length} modules]
                    </span>
                  </div>
                  <LanguageChart
                    languages={data.languages}
                    chartStyle={options.chart_style}
                    langIcon={options.lang_icon}
                    mode={effectiveMode}
                    seed={`${data.username}-${preset.slug}`}
                    hidePercent={options.hide_percent}
                    animated={options.animated}
                    palette={palette}
                  />
                </section>
              )}

              {sec.showProjects && (
                <section className="wt-vsc-panel">
                  <div className="wt-vsc-sec-head" style={{ color: palette.inkMute }}>
                    <span>Workspace Projects</span>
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
            <footer className="wt-vsc-statusbar">
              <div className="wt-vsc-status-left">
                <span className="wt-vsc-branch" style={{ color: palette.accent }}>
                  main*
                </span>
                <span style={{ color: palette.inkMute, overflow: "hidden", textOverflow: "ellipsis" }}>
                  {sec.footerItems.join("  ·  ")}
                </span>
              </div>
              <span style={{ color: palette.inkFaint, flexShrink: 0 }}>
                {data.fromCache ? "Cached · Waka-TRACE" : "Waka-TRACE"}
              </span>
            </footer>
          )}
        </div>
      </div>
    );
  };

  return {
    name: preset.slug,
    label: preset.label,
    supportedParams: OPTION_NAMES,
    measure: vscodeMeasure,
    Component,
  };
}

export const tokyoNightTheme = createVsCodeTheme(VSCODE_PRESETS.tokyo_night);
export const draculaTheme = createVsCodeTheme(VSCODE_PRESETS.dracula);
export const catppuccinTheme = createVsCodeTheme(VSCODE_PRESETS.catppuccin);
export const nordTheme = createVsCodeTheme(VSCODE_PRESETS.nord);
export const gruvboxTheme = createVsCodeTheme(VSCODE_PRESETS.gruvbox);
export const monokaiTheme = createVsCodeTheme(VSCODE_PRESETS.monokai);
export const oneDarkTheme = createVsCodeTheme(VSCODE_PRESETS.one_dark);
