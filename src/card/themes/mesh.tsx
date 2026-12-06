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
import { cardStyle, hexToRgba, resolveGradientStops } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import { OPTION_NAMES, type WakaCardOptions } from "@/lib/options";
import { GRADIENT_PATTERNS } from "@/lib/style-options";
import { buildLinearGradient, isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";
import { getCommonSections } from "./editorial";

const OUTER_PAD_Y = 46; // 20px*2 + 2px border + 4px cushion
const TOP_META_HEIGHT = 26;
const SECTION_GAP = 14;
const SECTION_TITLE_HEIGHT = 20;
const SHEET_PAD_Y = 28; // 13px*2 + 2px border
const SHEET_INTERNAL_DIVIDER = 25; // 12px gap + 1px line + 12px gap
const FOOTER_HEIGHT = 22;

function getMeshPalette(options: WakaCardOptions): EditorialPalette {
  const effective = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  if (effective === "light") {
    return {
      surface: options.bg ?? "#faf8ff",
      surfaceSoft: "rgba(255, 255, 255, 0.78)",
      ink: "#1e1b2e",
      inkMute: "#55506d",
      inkFaint: "#7d7796",
      hairline: "rgba(27, 25, 56, 0.14)",
      accent: options.accent ?? "#5b21b6",
      pillBg: options.accent ?? "#1b1938",
      pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
      barTrack: "rgba(27, 25, 56, 0.11)",
    };
  }
  return {
    surface: options.bg ?? "#0e0c1f",
    surfaceSoft: "rgba(255, 255, 255, 0.09)",
    ink: "#ffffff",
    inkMute: "rgba(255, 255, 255, 0.80)",
    inkFaint: "rgba(255, 255, 255, 0.58)",
    hairline: "rgba(255, 255, 255, 0.18)",
    accent: options.accent ?? "#c9b4fa",
    pillBg: options.accent ?? "rgba(21, 85, 85, 0.92)",
    pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.16)",
  };
}

function measureHeroHeight(
  showHeader: boolean,
  showTotal: boolean,
  hasSubStats: boolean,
): number {
  const eyebrowH = showHeader ? 18 + 6 : 0;
  if (showTotal) {
    // Optional eyebrow (18+6) + Hero total (36) + optional inline stats (20+6)
    return eyebrowH + 36 + (hasSubStats ? 6 + 20 : 0);
  }
  if (hasSubStats) {
    return eyebrowH + 22;
  }
  return showHeader ? 24 : 0;
}

export function meshMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const blocks: number[] = [];

  if (sec.showHeader) blocks.push(TOP_META_HEIGHT);

  if (error) {
    blocks.push(measureStatusNotice(error, width, 72));
  } else {
    const hasSubStats = sec.showDailyAvg || (sec.showBestDay && Boolean(data.bestDay));
    const heroHeight = measureHeroHeight(sec.showHeader, sec.showTotal, hasSubStats);
    if (heroHeight > 0) blocks.push(heroHeight);

    if (sec.showLangs || sec.showProjects) {
      const langH = sec.showLangs
        ? SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style)
        : 0;
      const projH = sec.showProjects
        ? SECTION_TITLE_HEIGHT + measureProjectsGrid(data.projects.length, width - 10)
        : 0;
      const divider = sec.showLangs && sec.showProjects ? SHEET_INTERNAL_DIVIDER : 0;
      blocks.push(SHEET_PAD_Y + langH + divider + projH);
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
  const m0 = hexToRgba(meshStops[0] ?? "#c9b4fa", isDark ? 0.42 : 0.44);
  const m1 = hexToRgba(meshStops[1] ?? "#3f2b96", isDark ? 0.36 : 0.30);
  const m2 = hexToRgba(meshStops[meshStops.length - 1] ?? "#155555", isDark ? 0.44 : 0.26);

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

  const hasSubStats = sec.showDailyAvg || (sec.showBestDay && Boolean(data.bestDay));
  const heroHeight = !error ? measureHeroHeight(sec.showHeader, sec.showTotal, hasSubStats) : 0;

  const css = `
${styled.css}
.wt-mesh { padding: 20px 22px; display: flex; flex-direction: column; }
.wt-mesh-canvas {
  position: absolute; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(circle at 12% 14%, ${m0}, transparent 52%),
    radial-gradient(circle at 86% 20%, ${m1}, transparent 48%),
    radial-gradient(circle at 82% 88%, ${m2}, transparent 54%);
}
.wt-mesh-inner { display: flex; flex-direction: column; gap: 14px; }
.wt-mesh-top { height: ${TOP_META_HEIGHT}px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wt-mesh-user-pill {
  display: inline-flex; align-items: center; gap: 7px; height: 26px; padding: 0 10px 0 7px;
  border-radius: 9999px; border: 1px solid transparent; min-width: 0; max-width: 58%; flex: 0 1 auto;
  font-size: 11px; line-height: 14px;
}
.wt-mesh-hero {
  display: flex; flex-direction: column; justify-content: center; gap: 6px;
}
.wt-mesh-eyebrow {
  height: 18px; line-height: 18px; font-size: 11px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.9px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.wt-mesh-hero-total {
  height: 36px; line-height: 36px; font-size: 32px; font-weight: 700; letter-spacing: -0.8px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums;
}
.wt-mesh-subline {
  height: 20px; line-height: 20px; font-size: 12px; display: flex; align-items: center; gap: 14px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums;
}
.wt-mesh-sheet {
  padding: 13px 15px;
  border-radius: 14px;
  border: 1px solid transparent;
  backdrop-filter: blur(12px);
}
.wt-mesh-divider { height: 1px; margin: 12px 0; }
.wt-section-label { height: 14px; line-height: 14px; font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 6px; }
.wt-mesh-footer {
  height: ${FOOTER_HEIGHT}px; display: flex; align-items: center; justify-content: space-between;
  font-size: 11px; line-height: 16px;
}
.wt-status-box { padding: 12px 14px; border-radius: 12px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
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
        fontFamily: styled.fontStack,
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
          <header className="wt-mesh-top">
            <div
              className="wt-mesh-user-pill"
              style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
            >
              <IdeMark
                editorName={error ? undefined : data.editors[0]?.name}
                color={palette.ink}
                accent={palette.accent}
                mode={effectiveMode}
                size={15}
                seed={`${data.username}-mesh`}
              />
              <span
                style={{
                  color: palette.ink,
                  fontWeight: 540,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {truncateText(
                  `${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`,
                  34,
                )}
              </span>
            </div>
            <span
              style={{
                flexShrink: 0,
                maxWidth: "56%",
                padding: "4px 10px",
                borderRadius: "9999px",
                backgroundColor: palette.pillBg,
                color: palette.pillText,
                border: `1px solid ${palette.hairline}`,
                fontSize: "11px",
                fontWeight: 540,
                lineHeight: "14px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {formatResponsiveRangeLabel(data.rangeLabel, size.width, { reservePx: 225 })}
            </span>
          </header>
        )}

        {error ? (
          <StatusNotice error={error} palette={palette} width={size.width} horizontalInset={72} />
        ) : (
          <>
            {heroHeight > 0 && (
              <div className="wt-mesh-hero" style={{ height: `${heroHeight}px` }}>
                {sec.showHeader && (
                  <div
                    className="wt-mesh-eyebrow"
                    style={{ color: options.accent ? palette.accent : palette.inkMute }}
                  >
                    {truncateText(options.title ?? "Coding Activity", 60)}
                  </div>
                )}
                {sec.showTotal && (
                  <div className="wt-mesh-hero-total" style={{ color: palette.ink }}>
                    {truncateText(data.totalText, 22)}
                  </div>
                )}
                {hasSubStats && (
                  <div className="wt-mesh-subline" style={{ color: palette.inkMute }}>
                    {sec.showDailyAvg && (
                      <span>
                        Daily Avg{" "}
                        <strong style={{ color: palette.ink }}>{truncateText(data.dailyAvgText, 16)}</strong>
                      </span>
                    )}
                    {sec.showBestDay && data.bestDay && (
                      <span>
                        Best Day{" "}
                        <strong style={{ color: palette.ink }}>{truncateText(data.bestDay.text, 16)}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {(sec.showLangs || sec.showProjects) && (
              <div
                className="wt-mesh-sheet"
                style={{ backgroundColor: palette.surfaceSoft, borderColor: palette.hairline }}
              >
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
                      cardWidth={size.width - 24}
                      hidePercent={options.hide_percent}
                      animated={options.animated}
                      palette={palette}
                    />
                  </section>
                )}

                {sec.showLangs && sec.showProjects && (
                  <div className="wt-mesh-divider" style={{ backgroundColor: palette.hairline }} />
                )}

                {sec.showProjects && (
                  <section>
                    <div className="wt-section-label" style={{ color: palette.inkFaint }}>
                      Projects
                    </div>
                    <ProjectsGrid
                      projects={data.projects}
                      cardWidth={size.width - 10}
                      palette={palette}
                      chipBg={isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.9)"}
                    />
                  </section>
                )}
              </div>
            )}
          </>
        )}

        {sec.showFooter && (
          <footer className="wt-mesh-footer">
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

export const meshTheme: ThemeDefinition = {
  name: "mesh",
  label: "Mesh",
  supportedParams: OPTION_NAMES,
  measure: meshMeasure,
  Component: MeshCard,
};
