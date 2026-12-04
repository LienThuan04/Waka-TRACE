import { getTheme } from "@/card/theme-registry";
import type { CardSize } from "@/card/types";
import {
  DEFAULT_OPTIONS,
  getThemeDefaultWidth,
  OPTION_NAMES,
  parseOptions,
  type OptionName,
  type QueryInput,
  type WakaCardOptions,
} from "./options";
import { sanitizeUsername } from "./waka/client";
import {
  DEFAULT_GRADIENT_STOPS,
  isLightGradient,
  isLightHex,
} from "./waka/colors";

export type EmbedTarget = "svg" | "live" | "stats";

/** Parse query options and normalize theme through the runtime registry. */
export function parseCardOptions(input: QueryInput = {}): WakaCardOptions {
  const options = parseOptions(input);
  return { ...options, theme: getTheme(options.theme).name };
}

function serializeOptionEntries(
  options: WakaCardOptions,
  allowedKeys?: ReadonlySet<string>,
): URLSearchParams {
  const params = new URLSearchParams();
  const theme = getTheme(options.theme);
  const themeDefaultWidth = getThemeDefaultWidth(theme.name);

  for (const key of OPTION_NAMES) {
    if (allowedKeys && !allowedKeys.has(key)) continue;
    const value = key === "theme" ? theme.name : options[key];
    const fallback = key === "width" ? themeDefaultWidth : DEFAULT_OPTIONS[key];
    if (value === null || JSON.stringify(value) === JSON.stringify(fallback)) continue;
    if (Array.isArray(value)) {
      if (value.length < 2) continue;
      params.set(key, value.map((c) => c.replace(/^#/, "")).join("-"));
      continue;
    }
    const rawStr = String(value);
    params.set(
      key,
      key === "accent" || key === "bg" || key === "pattern_color"
        ? rawStr.replace(/^#/, "")
        : rawStr,
    );
  }

  return params;
}

/** Serialize only non-default options supported by the selected theme. */
export function serializeOptions(options: WakaCardOptions): URLSearchParams {
  const theme = getTheme(options.theme);
  const allowed = new Set<string>(["theme", ...theme.supportedParams]);
  return serializeOptionEntries(options, allowed);
}

/**
 * Round-trip a single option change through the URL parser while preserving all option state
 * and keeping `mode`, `bg`, and `gradient` polarity mutually consistent.
 */
export function withOption(
  options: WakaCardOptions,
  name: OptionName,
  value: string,
): WakaCardOptions {
  const query = serializeOptionEntries(options);
  if (value === "") {
    query.delete(name);
  } else {
    query.set(name, value);
  }
  const next = parseCardOptions(query);

  if (name === "bg") {
    if (next.bg && next.bg !== "transparent" && next.bg !== "gradient") {
      const targetMode = isLightHex(next.bg) ? "light" : "dark";
      if (next.mode !== targetMode) {
        return { ...next, mode: targetMode };
      }
    } else if (next.bg === "gradient") {
      const stops = next.gradient.length >= 2 ? next.gradient : DEFAULT_GRADIENT_STOPS;
      const targetMode = isLightGradient(stops) ? "light" : "dark";
      if (next.mode !== targetMode) {
        return { ...next, mode: targetMode };
      }
    }
    return next;
  }

  if (name === "gradient" && next.bg === "gradient") {
    const stops = next.gradient.length >= 2 ? next.gradient : DEFAULT_GRADIENT_STOPS;
    const targetMode = isLightGradient(stops) ? "light" : "dark";
    if (next.mode !== targetMode) {
      return { ...next, mode: targetMode };
    }
    return next;
  }

  if (name === "mode") {
    if (next.bg && next.bg !== "transparent" && next.bg !== "gradient") {
      const bgMode = isLightHex(next.bg) ? "light" : "dark";
      if (bgMode !== next.mode) {
        return { ...next, bg: null };
      }
    } else if (next.bg === "gradient") {
      const stops = next.gradient.length >= 2 ? next.gradient : DEFAULT_GRADIENT_STOPS;
      const gradMode = isLightGradient(stops) ? "light" : "dark";
      if (gradMode !== next.mode) {
        return { ...next, bg: null, gradient: [] };
      }
    }
    return next;
  }

  return next;
}

/** Build a validated public SVG, live, or stats JSON URL. */
export function buildCardUrl(
  baseUrl: string,
  rawUsername: string,
  options: WakaCardOptions,
  target: EmbedTarget = "svg",
): string {
  const cleanUser = sanitizeUsername(rawUsername);
  if (!cleanUser) {
    throw new Error("A valid WakaTime or Wakapi username is required.");
  }

  const base = new URL(baseUrl);
  if (base.protocol !== "http:" && base.protocol !== "https:") {
    throw new Error("The site URL must use HTTP or HTTPS.");
  }
  base.search = "";
  base.hash = "";

  const originRoot = base.href.replace(/\/+$/, "");
  const routePath =
    target === "svg"
      ? `/api/${encodeURIComponent(cleanUser)}`
      : target === "live"
        ? `/live/${encodeURIComponent(cleanUser)}`
        : `/api/${encodeURIComponent(cleanUser)}/stats`;

  const url = new URL(`${originRoot}${routePath}`);
  url.search = serializeOptions(options).toString();
  url.hash = "";
  return url.href;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeMarkdownUrl(value: string): string {
  return value.replace(/\(/g, "%28").replace(/\)/g, "%29");
}

export interface EmbedSnippets {
  svgUrl: string;
  liveUrl: string;
  jsonUrl: string;
  markdown: string;
  html: string;
  picture: string;
  iframe: string;
  url: string;
}

/** Build all copy-ready embed snippets for Card Studio. */
export function buildEmbed(
  baseUrl: string,
  rawUsername: string,
  options: WakaCardOptions,
  size: CardSize,
): EmbedSnippets {
  const cleanUser = sanitizeUsername(rawUsername) ?? "developer";
  const svgUrl = buildCardUrl(baseUrl, cleanUser, options, "svg");
  const liveUrl = buildCardUrl(baseUrl, cleanUser, options, "live");
  const jsonUrl = buildCardUrl(baseUrl, cleanUser, options, "stats");
  const darkUrl = buildCardUrl(baseUrl, cleanUser, withOption(options, "mode", "dark"), "svg");
  const lightUrl = buildCardUrl(baseUrl, cleanUser, withOption(options, "mode", "light"), "svg");

  const profileUrl =
    options.source === "wakatime"
      ? `https://wakatime.com/@${encodeURIComponent(cleanUser)}`
      : svgUrl;

  const w = Math.ceil(size.width);
  const h = Math.ceil(size.height);
  const dimensions = `width="${w}" height="${h}"`;
  const safeIdSlug = cleanUser.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "card";
  const frameId = `wt-${safeIdSlug}`;

  return {
    svgUrl,
    liveUrl,
    jsonUrl,
    markdown: `[![Coding Activity](${escapeMarkdownUrl(svgUrl)})](${escapeMarkdownUrl(profileUrl)})`,
    html: `<img src="${escapeAttr(svgUrl)}" alt="Coding Activity" ${dimensions} />`,
    picture: `<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="${escapeAttr(darkUrl)}" />\n  <source media="(prefers-color-scheme: light)" srcset="${escapeAttr(lightUrl)}" />\n  <img src="${escapeAttr(svgUrl)}" alt="Coding Activity" ${dimensions} />\n</picture>`,
    iframe: `<iframe id="${frameId}" src="${escapeAttr(liveUrl)}" title="Live Coding Activity" ${dimensions} style="border:0;width:100%;max-width:${w}px;background:transparent" loading="lazy"></iframe>\n<script>\n  (() => {\n    const frame = document.getElementById("${frameId}");\n    if (!frame) return;\n    window.addEventListener("message", (event) => {\n      if (event.origin !== new URL(frame.src).origin || event.source !== frame.contentWindow) return;\n      const { type, height } = event.data || {};\n      if (type === "wt:height" && Number.isFinite(height) && height > 0 && height < 10000) {\n        frame.style.height = Math.ceil(height) + "px";\n      }\n    });\n  })();\n</script>`,
    url: svgUrl,
  };
}
