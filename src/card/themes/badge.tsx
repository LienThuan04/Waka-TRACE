import type { CardProps, CardSize, ThemeDefinition } from "@/card/types";
import { IdeMark } from "@/card/parts/ide-icons";
import { LanguageMarker } from "@/card/parts/lang-icons";
import {
  getEditorialPalette,
  resolveCardBackground,
  resolveEffectiveMode,
  truncateText,
} from "@/card/parts/theme-kit";
import { cardStyle } from "@/card/styles";
import { StyleLayers } from "@/card/styles/layers";
import type { OptionName, WakaCardOptions } from "@/lib/options";
import { FONT_STACKS } from "@/lib/style-options";
import { ensureColorContrast, isLightHex } from "@/lib/waka/colors";
import type { WakaCardData, WakaErrorInfo } from "@/lib/waka/types";

const BADGE_SUPPORTED: readonly OptionName[] = [
  "theme",
  "mode",
  "range",
  "source",
  "accent",
  "bg",
  "gradient",
  "gradient_angle",
  "radius",
  "font",
  "border",
  "lang_icon",
  "display_name",
  "hide_total",
  "hide_langs",
  "hide_other",
];

function getBadgeParts(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): { left: string; right: string; dotColor?: string; topLangName?: string } {
  const left = truncateText(data.displayName || "Waka-TRACE", 18);
  if (error) {
    return { left, right: truncateText(error.title, 26) };
  }
  const topLang = !options.hide_langs ? data.languages[0] : undefined;
  const totalPart = !options.hide_total ? truncateText(data.totalText, 16) : "";
  const langPart = topLang ? truncateText(topLang.name, 14) : "";
  const right = [totalPart, langPart].filter(Boolean).join(" · ") || "Coding";
  return { left, right, dotColor: topLang?.color, topLangName: topLang?.name };
}

export function badgeMeasure(
  data: WakaCardData,
  options: WakaCardOptions,
  error?: WakaErrorInfo,
): CardSize {
  const parts = getBadgeParts(data, options, error);
  const leftWidth = 44 + parts.left.length * 7.4;
  const rightWidth = 30 + (parts.dotColor ? 14 : 0) + parts.right.length * 7.4;
  const width = Math.min(520, Math.max(180, Math.round(leftWidth + rightWidth)));
  return { width, height: 32 };
}

export function BadgeCard({ data, options: rawOptions, error }: CardProps) {
  const palette = getEditorialPalette(
    rawOptions.mode,
    rawOptions.bg,
    rawOptions.accent,
    rawOptions.gradient,
  );
  const styled = cardStyle(rawOptions, BADGE_SUPPORTED, palette, FONT_STACKS.mono);
  const options = styled.options;
  const size = badgeMeasure(data, options, error);
  const parts = getBadgeParts(data, options, error);
  const radius = Math.min(16, options.radius);
  const effectiveMode = resolveEffectiveMode(options.mode, options.bg, options.gradient);
  const background = resolveCardBackground(
    palette.surface,
    options.bg,
    options.gradient,
    options.gradient_angle,
  );

  const rightBg =
    options.accent ?? (effectiveMode === "dark" ? "#155555" : "#1b1938");
  const rightInk = isLightHex(rightBg) ? "#1b1938" : "#ffffff";

  const css = `
${styled.css}
.wt-badge {
  overflow: hidden;
  font-size: 12px; line-height: 30px;
}
.wt-badge-inner {
  display: flex; align-items: stretch; width: 100%; height: 100%;
}
.wt-badge-left {
  display: flex; align-items: center; gap: 6px; padding: 0 10px;
  white-space: nowrap; flex-shrink: 0;
}
.wt-badge-right {
  flex: 1; min-width: 0; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 11px;
  white-space: nowrap; font-weight: 600; overflow: hidden; text-overflow: ellipsis;
}
`;

  return (
    <div
      className={`${styled.rootClass} wt-badge`}
      style={{
        width: `${size.width}px`,
        height: `${size.height}px`,
        background,
        color: palette.ink,
        borderRadius: `${radius}px`,
        border: styled.borderCss,
        fontFamily: styled.fontStack,
      }}
    >
      <style>{css}</style>
      <StyleLayers
        options={{ ...options, pattern: "none", radius }}
        palette={palette}
        width={size.width}
        height={size.height}
        seed={`${data.username}-badge`}
      />
      <div className="wt-content-layer wt-badge-inner">
        <div className="wt-badge-left">
          <IdeMark
            editorName={error ? undefined : data.editors[0]?.name}
            color={palette.ink}
            accent={palette.accent}
            mode={effectiveMode}
            size={15}
            seed={`${data.username}-badge`}
          />
          <span style={{ fontWeight: 540 }}>{parts.left}</span>
        </div>
        <div
          className="wt-badge-right"
          style={{ backgroundColor: rightBg, color: rightInk }}
        >
          {parts.dotColor && (
            <LanguageMarker
              name={parts.topLangName ?? ""}
              color={ensureColorContrast(parts.dotColor, rightBg, isLightHex(rightBg) ? "light" : "dark")}
              langIcon={options.lang_icon}
              mode={isLightHex(rightBg) ? "light" : "dark"}
              contrastColor={rightInk}
              size={12}
              dotSize={8}
              seed={`${data.username}-badge`}
            />
          )}
          <span>{parts.right}</span>
        </div>
      </div>
    </div>
  );
}

export const badgeTheme: ThemeDefinition = {
  name: "badge",
  label: "Badge",
  supportedParams: BADGE_SUPPORTED,
  measure: badgeMeasure,
  Component: BadgeCard,
};
