import { LANGUAGE_CHART_CSS } from "@/card/parts/language-chart";
import { PROJECTS_GRID_CSS } from "@/card/parts/projects-grid";

export function buildEditorialCss(options: {
  isDark: boolean;
  showGlow: boolean;
  styleCss: string;
  glowRgba?: string;
}): string {
  const glowColor =
    options.glowRgba ??
    (options.isDark ? "rgba(201, 180, 250, 0.18)" : "rgba(201, 180, 250, 0.22)");
  return `
${options.styleCss}
.wt-editorial {
  display: flex;
  flex-direction: column;
  padding: 20px 22px;
}
${
  options.showGlow
    ? `.wt-glow {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: ${
    options.isDark
      ? `radial-gradient(circle at 92% 8%, ${glowColor}, rgba(14, 48, 48, 0.14) 48%, transparent 72%)`
      : `radial-gradient(circle at 92% 8%, ${glowColor}, transparent 55%)`
  };
}`
    : ""
}
.wt-inner {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.wt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 38px;
}
.wt-header-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}
.wt-title-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.wt-title {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: -0.25px;
  line-height: 18px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-subtitle {
  font-size: 12px;
  font-weight: 460;
  line-height: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-range-pill {
  flex-shrink: 0;
  max-width: 56%;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 540;
  letter-spacing: 0.1px;
  line-height: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-kpi-grid {
  display: grid;
  gap: 8px;
}
.wt-kpi-tile {
  height: 56px;
  padding: 9px 11px;
  border-radius: 8px;
  border: 1px solid transparent;
  min-width: 0;
}
.wt-kpi-label {
  font-size: 11px;
  font-weight: 500;
  line-height: 13px;
  margin-bottom: 4px;
}
.wt-kpi-value {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: -0.2px;
  line-height: 18px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-section-label {
  height: 14px;
  line-height: 14px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  margin-bottom: 6px;
}
${LANGUAGE_CHART_CSS}
${PROJECTS_GRID_CSS}
.wt-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid transparent;
  font-size: 11px;
  line-height: 16px;
  height: 28px;
}
.wt-footer-text {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wt-status-box {
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid transparent;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
}
.wt-status-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 18px;
}
.wt-status-msg {
  font-size: 12px;
  line-height: 17px;
}
`;
}
