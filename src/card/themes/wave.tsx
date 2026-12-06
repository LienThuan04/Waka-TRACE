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

const WAVE_SVG_HEIGHT = 21;
const BODY_PAD_TOP = 10;
const BODY_PAD_BOTTOM = 20; // 18px + 2px outer border cushion
const BODY_GAP = 12;
const SECTION_TITLE_HEIGHT = 20;
const FOOTER_HEIGHT = 26;

function getWaveHeaderPalette(options: WakaCardOptions): EditorialPalette {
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
      surfaceSoft: "#ffffff",
      ink: "#292827",
      inkMute: "#59636e",
      inkFaint: "#73706d",
      hairline: options.bg ? "rgba(27, 25, 56, 0.16)" : "#d1d9e0",
      accent: options.accent ?? "#1b1938",
      pillBg: options.accent ?? "#1b1938",
      pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
      barTrack: "#e8e4dd",
    };
  }
  return {
    surface,
    surfaceSoft: "rgba(255, 255, 255, 0.06)",
    ink: "#f0f6fc",
    inkMute: "#a2aab3",
    inkFaint: "#8a929b",
    hairline: options.bg ? "rgba(255, 255, 255, 0.16)" : "#30363d",
    accent: options.accent ?? "#c9b4fa",
    pillBg: options.accent ?? "#155555",
    pillText: options.accent && isLightHex(options.accent) ? "#1b1938" : "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.14)",
  };
}

function getWaveColor(
  data: WakaCardData,
  options: WakaCardOptions,
  effectiveMode: "dark" | "light",
): string {
  if (options.accent) return options.accent;
  if (data.languages[0]?.color) return data.languages[0].color;
  return effectiveMode === "dark" ? "#1b1938" : "#155555";
}

function getSecondaryWaveColor(waveColor: string): string {
  const clean = waveColor.trim().replace(/^#/, "");
  if (clean.toLowerCase() === "1db954") {
    return "rgba(7, 85, 114, 1)";
  }
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return waveColor;
  }
  const num = Number.parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, 0.42)`;
}

function buildWaveSvgBase64(fill: string): string {
  const svg = `<svg width="360" height="21" viewBox="0 0 360 21" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 22V7.5817C0 7.5817 47.5312 -1.46932 106.734 1.23824C169.312 2.39863 191.672 13.6508 271.969 14.544C325.828 14.544 360 7.73642 360 7.73642V22H0Z" fill="${fill}"></path></svg>`;
  if (typeof btoa === "function") {
    return btoa(svg);
  }
  return Buffer.from(svg, "utf8").toString("base64");
}

function getWaveBodyPalette(waveColor: string): EditorialPalette {
  const lightSurface = isLightHex(waveColor);
  if (lightSurface) {
    return {
      surface: waveColor,
      surfaceSoft: "rgba(27, 25, 56, 0.09)",
      ink: "#1b1938",
      inkMute: "rgba(27, 25, 56, 0.78)",
      inkFaint: "rgba(27, 25, 56, 0.62)",
      hairline: "rgba(27, 25, 56, 0.2)",
      accent: "#1b1938",
      pillBg: "#1b1938",
      pillText: "#ffffff",
      barTrack: "rgba(27, 25, 56, 0.16)",
    };
  }
  return {
    surface: waveColor,
    surfaceSoft: "rgba(255, 255, 255, 0.14)",
    ink: "#ffffff",
    inkMute: "rgba(255, 255, 255, 0.84)",
    inkFaint: "rgba(255, 255, 255, 0.68)",
    hairline: "rgba(255, 255, 255, 0.24)",
    accent: "#ffffff",
    pillBg: "rgba(0, 0, 0, 0.22)",
    pillText: "#ffffff",
    barTrack: "rgba(255, 255, 255, 0.22)",
  };
}

function resolveWaveHeaderHeight(
  showHeader: boolean,
  hasKpis: boolean,
  error?: WakaErrorInfo,
): number {
  if (showHeader && !error && hasKpis) return 96;
  if (showHeader) return 64;
  if (!error && hasKpis) return 52;
  return 18;
}

export function waveMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const width = Math.max(300, Math.min(900, options.width));
  const sec = getCommonSections(data, options, error);
  const headerPart = resolveWaveHeaderHeight(sec.showHeader, sec.kpiCount > 0, error);

  const bodyBlocks: number[] = [];
  if (error) {
    bodyBlocks.push(measureStatusNotice(error, width, 70));
  } else {
    if (sec.showLangs) {
      bodyBlocks.push(
        SECTION_TITLE_HEIGHT + measureLanguageChart(data.languages, options.chart_style),
      );
    }
    if (sec.showProjects) {
      bodyBlocks.push(
        SECTION_TITLE_HEIGHT + measureProjectsGrid(data.projects.length, width),
      );
    }
  }
  if (sec.showFooter) bodyBlocks.push(FOOTER_HEIGHT);

  const bodyContent = bodyBlocks.reduce((acc, h) => acc + h, 0);
  const bodyGaps = Math.max(0, bodyBlocks.length - 1) * BODY_GAP;
  const height =
    2 + headerPart + WAVE_SVG_HEIGHT + BODY_PAD_TOP + bodyContent + bodyGaps + BODY_PAD_BOTTOM;

  return { width, height };
}

export function WaveCard({ data, options: rawOptions, error }: CardProps) {
  const headerPalette = getWaveHeaderPalette(rawOptions);
  const styled = cardStyle(rawOptions, waveTheme.supportedParams, headerPalette);
  const options = styled.options;
  const size = waveMeasure(data, options, error);
  const sec = getCommonSections(data, options, error);

  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const waveColor = getWaveColor(data, options, effectiveMode);
  const secondaryWaveColor = getSecondaryWaveColor(waveColor);
  const frontWaveB64 = buildWaveSvgBase64(waveColor);
  const backWaveB64 = buildWaveSvgBase64(secondaryWaveColor);
  const bodyPalette = getWaveBodyPalette(waveColor);
  const headerHeight = resolveWaveHeaderHeight(sec.showHeader, sec.kpiCount > 0, error);

  const css = `
${styled.css}
.wt-wave { display: flex; flex-direction: column; }
.wt-wave-header {
  padding: 16px 20px 10px;
  display: flex; flex-direction: column; justify-content: space-between;
}
.wt-wave-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wt-wave-kpis { display: flex; align-items: baseline; gap: 14px; font-size: 12px; white-space: nowrap; overflow: hidden; }
.wt-wave-svg-wrap { position: relative; width: 100%; height: 22px; margin-bottom: -1px; overflow: hidden; line-height: 0; z-index: 2; }
.wt-wave-body {
  position: relative; z-index: 1; flex: 1; padding: 10px 20px 18px; display: flex; flex-direction: column; gap: 12px;
}
.wt-section-label { height: 14px; line-height: 14px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
.wt-wave-footer { height: 26px; display: flex; align-items: center; justify-content: space-between; font-size: 11px; line-height: 16px; padding-top: 8px; border-top: 1px solid transparent; }
.wt-status-box { padding: 12px 14px; border-radius: 8px; border: 1px solid transparent; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.wt-status-title { font-size: 14px; font-weight: 600; line-height: 18px; }
.wt-status-msg { font-size: 12px; line-height: 17px; }
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
@-webkit-keyframes wave {
  0% {
    background-position-x: 360px;
  }
  100% {
    background-position-x: 0;
  }
}
@keyframes wave {
  0% {
    background-position-x: 360px;
  }
  100% {
    background-position-x: 0;
  }
}
@-webkit-keyframes wave-reverse {
  0% {
    background-position-x: -360px;
  }
  100% {
    background-position-x: 0;
  }
}
@keyframes wave-reverse {
  0% {
    background-position-x: -360px;
  }
  100% {
    background-position-x: 0;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .wt-wave-front-anim {
    -webkit-animation: wave 8s linear infinite;
    animation: wave 8s linear infinite;
    -webkit-animation-delay: 0s;
    animation-delay: 0s;
  }
  .wt-wave-back-anim {
    -webkit-animation: wave-reverse 8s linear infinite;
    animation: wave-reverse 8s linear infinite;
    -webkit-animation-delay: 0s;
    animation-delay: 0s;
  }
}
`;

  return (
    <div
      className={`${styled.rootClass} wt-wave`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background: headerPalette.surface,
        color: headerPalette.ink,
        borderRadius: `${options.radius}px`,
        border: styled.borderCss,
        fontFamily: styled.fontStack,
      }}
    >
      <style>{css}</style>
      <StyleLayers
        options={options}
        palette={headerPalette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-wave`}
      />
      <div
        className="wt-content-layer"
        style={{ display: "flex", flexDirection: "column", height: "100%" }}
      >
        <header className="wt-wave-header" style={{ height: `${headerHeight}px` }}>
          {sec.showHeader && (
            <div className="wt-wave-top">
              <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: 1 }}>
                <IdeMark
                  editorName={error ? undefined : data.editors[0]?.name}
                  color={headerPalette.ink}
                  accent={waveColor}
                  mode={effectiveMode}
                  seed={`${data.username}-wave`}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "15px", fontWeight: 600, lineHeight: "18px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {truncateText(options.title ?? "Coding Activity", 60)}
                  </div>
                  <div style={{ fontSize: "11px", lineHeight: "15px", color: headerPalette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {truncateText(`${data.displayName} · ${data.source === "wakapi" ? "Wakapi" : "WakaTime"}`, 40)}
                  </div>
                </div>
              </div>
              <span
                style={{
                  flexShrink: 0,
                  maxWidth: "56%",
                  padding: "4px 10px",
                  borderRadius: "9999px",
                  backgroundColor: headerPalette.pillBg,
                  color: headerPalette.pillText,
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
            </div>
          )}

          {!error && sec.kpiCount > 0 && (
            <div className="wt-wave-kpis">
              {sec.showTotal && (
                <span>
                  <span style={{ color: headerPalette.inkMute }}>Total </span>
                  <strong style={{ color: headerPalette.ink }}>{truncateText(data.totalText, 16)}</strong>
                </span>
              )}
              {sec.showDailyAvg && (
                <span>
                  <span style={{ color: headerPalette.inkMute }}>Avg </span>
                  <strong style={{ color: headerPalette.ink }}>{truncateText(data.dailyAvgText, 14)}</strong>
                </span>
              )}
              {sec.showBestDay && data.bestDay && (
                <span>
                  <span style={{ color: headerPalette.inkMute }}>Best </span>
                  <strong style={{ color: headerPalette.ink }}>{truncateText(data.bestDay.text, 14)}</strong>
                </span>
              )}
            </div>
          )}
        </header>

        <div className="wt-wave-svg-wrap" aria-hidden="true">
          <div
            className={options.animated ? "wt-wave-front-anim" : undefined}
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(data:image/svg+xml;base64,${frontWaveB64})`,
              backgroundRepeat: "repeat-x",
              backgroundSize: "360px 22px",
              width: "100%",
              height: "22px",
              zIndex: 1,
            }}
          />
          <div
            className={options.animated ? "wt-wave-back-anim" : undefined}
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(data:image/svg+xml;base64,${backWaveB64})`,
              backgroundRepeat: "repeat-x",
              backgroundSize: "360px 22px",
              width: "100%",
              height: "22px",
            }}
          />
        </div>

        <div
          className="wt-wave-body"
          style={{ backgroundColor: waveColor, color: bodyPalette.ink }}
        >
          {error ? (
            <StatusNotice error={error} palette={bodyPalette} width={size.width} horizontalInset={70} />
          ) : (
            <>
              {sec.showLangs && (
                <section>
                  <div className="wt-section-label" style={{ color: bodyPalette.inkFaint }}>
                    Top Languages
                  </div>
                  <LanguageChart
                    languages={data.languages}
                    chartStyle={options.chart_style}
                    langIcon={options.lang_icon}
                    mode={isLightHex(waveColor) ? "light" : "dark"}
                    seed={`${data.username}-wave`}
                    cardWidth={size.width}
                    hidePercent={options.hide_percent}
                    animated={options.animated}
                    palette={bodyPalette}
                  />
                </section>
              )}

              {sec.showProjects && (
                <section>
                  <div className="wt-section-label" style={{ color: bodyPalette.inkFaint }}>
                    Projects
                  </div>
                  <ProjectsGrid
                    projects={data.projects}
                    cardWidth={size.width}
                    palette={bodyPalette}
                  />
                </section>
              )}
            </>
          )}

          {sec.showFooter && (
            <footer className="wt-wave-footer" style={{ borderTopColor: bodyPalette.hairline }}>
              <span style={{ minWidth: 0, color: bodyPalette.inkMute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {sec.footerItems.join("  ·  ")}
              </span>
              <span style={{ color: bodyPalette.inkFaint, flexShrink: 0 }}>
                {data.fromCache ? "Cached · Waka-TRACE" : "Waka-TRACE"}
              </span>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}

export const waveTheme: ThemeDefinition = {
  name: "wave",
  label: "Wave",
  supportedParams: OPTION_NAMES,
  measure: waveMeasure,
  Component: WaveCard,
};
