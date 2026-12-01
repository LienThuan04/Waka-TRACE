import androidStudioIcon from "thesvg/android-studio";
import atomIcon from "thesvg/atom";
import clionIcon from "thesvg/clion";
import cursorIcon from "thesvg/cursor";
import datagripIcon from "thesvg/datagrip";
import eclipseIdeIcon from "thesvg/eclipse-ide";
import emacsIcon from "thesvg/emacs";
import golandIcon from "thesvg/goland";
import antigravityIcon from "thesvg/google-antigravity";
import helixIcon from "thesvg/helix";
import intellijIcon from "thesvg/intellij-idea";
import fleetIcon from "thesvg/jetbrains-fleet";
import phpstormIcon from "thesvg/jetbrains-phpstorm";
import pycharmIcon from "thesvg/jetbrains-pycharm";
import riderIcon from "thesvg/jetbrains-rider";
import webstormIcon from "thesvg/jetbrains-webstorm";
import jupyterIcon from "thesvg/jupyter";
import kiroIcon from "thesvg/kiro";
import lazyvimIcon from "thesvg/lazyvim";
import neovimIcon from "thesvg/neovim";
import replitIcon from "thesvg/replit";
import rstudioIcon from "thesvg/rstudio-ide";
import sublimeIcon from "thesvg/sublime-text";
import traeIcon from "thesvg/trae";
import vimIcon from "thesvg/vim";
import visualStudioIcon from "thesvg/visual-studio";
import vscodeIcon from "thesvg/visual-studio-code";
import vscodiumIcon from "thesvg/vscodium";
import windsurfIcon from "thesvg/windsurf";
import xcodeIcon from "thesvg/xcode";
import zedIcon from "thesvg/zed";
import type { CardMode } from "@/lib/options";
import { safeId, TraceMark } from "./theme-kit";

export interface TheSvgIconData {
  svg: string;
  variants?: Record<string, string>;
}

export type IdeIconId =
  | "vscodium"
  | "vscode"
  | "cursor"
  | "windsurf"
  | "antigravity"
  | "visual-studio"
  | "lazyvim"
  | "neovim"
  | "vim"
  | "intellij"
  | "webstorm"
  | "pycharm"
  | "goland"
  | "phpstorm"
  | "rider"
  | "clion"
  | "datagrip"
  | "fleet"
  | "android-studio"
  | "xcode"
  | "zed"
  | "sublime"
  | "emacs"
  | "trae"
  | "jupyter"
  | "eclipse"
  | "helix"
  | "atom"
  | "replit"
  | "kiro"
  | "rstudio"
  | "generic"
  | "trace";

type MappedIdeIconId = Exclude<IdeIconId, "generic" | "trace">;

const EDITOR_RULES: readonly { id: MappedIdeIconId; needles: readonly string[] }[] = [
  { id: "vscodium", needles: ["vscodium", "codium"] },
  { id: "vscode", needles: ["visual studio code", "vs code", "vscode", "code - oss", "code-oss"] },
  { id: "cursor", needles: ["cursor"] },
  { id: "windsurf", needles: ["windsurf", "codeium"] },
  { id: "antigravity", needles: ["antigravity"] },
  { id: "visual-studio", needles: ["visual studio"] },
  { id: "lazyvim", needles: ["lazyvim"] },
  { id: "neovim", needles: ["neovim", "nvim"] },
  { id: "vim", needles: ["vim", "macvim", "gvim"] },
  { id: "intellij", needles: ["intellij", "idea"] },
  { id: "webstorm", needles: ["webstorm"] },
  { id: "pycharm", needles: ["pycharm"] },
  { id: "goland", needles: ["goland"] },
  { id: "phpstorm", needles: ["phpstorm"] },
  { id: "rider", needles: ["rider"] },
  { id: "clion", needles: ["clion"] },
  { id: "datagrip", needles: ["datagrip"] },
  { id: "fleet", needles: ["fleet"] },
  { id: "android-studio", needles: ["android studio", "android-studio"] },
  { id: "xcode", needles: ["xcode"] },
  { id: "zed", needles: ["zed"] },
  { id: "sublime", needles: ["sublime"] },
  { id: "emacs", needles: ["emacs", "doom"] },
  { id: "trae", needles: ["trae"] },
  { id: "jupyter", needles: ["jupyter", "colab"] },
  { id: "eclipse", needles: ["eclipse"] },
  { id: "helix", needles: ["helix"] },
  { id: "atom", needles: ["atom"] },
  { id: "replit", needles: ["replit"] },
  { id: "kiro", needles: ["kiro"] },
  { id: "rstudio", needles: ["rstudio"] },
];

const THESVG_MAP: Record<MappedIdeIconId, TheSvgIconData> = {
  vscodium: vscodiumIcon,
  vscode: vscodeIcon,
  cursor: cursorIcon,
  windsurf: windsurfIcon,
  antigravity: antigravityIcon,
  "visual-studio": visualStudioIcon,
  lazyvim: lazyvimIcon,
  neovim: neovimIcon,
  vim: vimIcon,
  intellij: intellijIcon,
  webstorm: webstormIcon,
  pycharm: pycharmIcon,
  goland: golandIcon,
  phpstorm: phpstormIcon,
  rider: riderIcon,
  clion: clionIcon,
  datagrip: datagripIcon,
  fleet: fleetIcon,
  "android-studio": androidStudioIcon,
  xcode: xcodeIcon,
  zed: zedIcon,
  sublime: sublimeIcon,
  emacs: emacsIcon,
  trae: traeIcon,
  jupyter: jupyterIcon,
  eclipse: eclipseIdeIcon,
  helix: helixIcon,
  atom: atomIcon,
  replit: replitIcon,
  kiro: kiroIcon,
  rstudio: rstudioIcon,
};

/** Map a WakaTime/Wakapi editor name to an inline IDE icon identifier. */
export function resolveEditorIconId(editorName?: string | null): IdeIconId {
  const normalized = editorName?.trim().toLowerCase() ?? "";
  if (!normalized) return "trace";

  for (const rule of EDITOR_RULES) {
    if (rule.needles.some((needle) => normalized.includes(needle))) {
      return rule.id;
    }
  }
  return "generic";
}

function readAttr(attrs: string, name: string): string | null {
  const match = attrs.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  return match ? (match[2] ?? match[3] ?? null) : null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeFourDigitWhiteHex(markup: string): string {
  return markup.replace(/#ffff(?![0-9a-fA-F])/gi, "#ffffff");
}

export interface NormalizedSvg {
  viewBox: string;
  fill: string;
  fillRule?: "evenodd" | "nonzero";
  innerHtml: string;
}

/**
 * Strip outer `<svg>` chrome from a `thesvg` string, scope internal IDs so multiple icons
 * on the same HTML/SVG document never collide, and return inline body + viewBox.
 */
export function normalizeInlineSvg(
  rawSvg: string,
  idPrefix: string,
  contrastColor: string,
  mode: CardMode,
): NormalizedSvg {
  const cleaned = rawSvg
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  const openMatch = cleaned.match(/^<svg\b([^>]*)>/i);
  const closeIdx = cleaned.lastIndexOf("</svg>");
  const attrs = openMatch ? openMatch[1] ?? "" : "";

  const viewBox =
    readAttr(attrs, "viewBox") ??
    (() => {
      const w = Number.parseFloat(readAttr(attrs, "width") ?? "");
      const h = Number.parseFloat(readAttr(attrs, "height") ?? "");
      return Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0
        ? `0 0 ${w} ${h}`
        : "0 0 24 24";
    })();

  const rawRootFill = readAttr(attrs, "fill");
  const normalizedFillLower = rawRootFill?.trim().toLowerCase();
  const rootFillRuleAttr = readAttr(attrs, "fill-rule");
  const fillRule =
    rootFillRuleAttr === "evenodd" || rootFillRuleAttr === "nonzero"
      ? rootFillRuleAttr
      : undefined;

  let inner =
    openMatch && closeIdx > openMatch[0].length
      ? cleaned.slice(openMatch[0].length, closeIdx).trim()
      : cleaned;

  inner = inner
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/\bxlink:href\s*=/gi, "href=")
    .replace(/\s+xmlns(?::[a-z0-9_-]+)?\s*=\s*(?:"[^"]*"|'[^']*')/gi, "");

  inner = normalizeFourDigitWhiteHex(inner);

  // Collect all local SVG IDs (`mask`, `linearGradient`, `radialGradient`, `clipPath`, `filter`, etc.)
  const ids = new Set<string>();
  for (const match of inner.matchAll(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const id = match[1] ?? match[2];
    if (id) ids.add(id);
  }

  for (const oldId of ids) {
    const nextId = `${idPrefix}-${oldId}`;
    const escaped = escapeRegExp(oldId);
    inner = inner
      .replace(new RegExp(`(\\bid\\s*=\\s*["'])${escaped}(["'])`, "g"), `$1${nextId}$2`)
      .replace(new RegExp(`(url\\(\\s*#)${escaped}(\\s*\\))`, "g"), `$1${nextId}$2`)
      .replace(new RegExp(`(\\bhref\\s*=\\s*["']#)${escaped}(["'])`, "g"), `$1${nextId}$2`);
  }

  let fill = rawRootFill ?? contrastColor;
  if (
    normalizedFillLower === "#000000" ||
    normalizedFillLower === "#000" ||
    normalizedFillLower === "black" ||
    normalizedFillLower === "currentcolor" ||
    (mode === "dark" &&
      (normalizedFillLower === "#281733" || normalizedFillLower === "#1b1f24"))
  ) {
    fill = contrastColor;
  }

  return {
    viewBox,
    fill,
    fillRule,
    innerHtml: inner,
  };
}

export interface IdeMarkProps {
  editorName?: string | null;
  color: string;
  accent: string;
  mode?: CardMode;
  size?: number;
  seed?: string;
}

/**
 * Self-contained inline SVG badge representing the active IDE using official `thesvg`
 * brand icons (zero external requests), with `<TraceMark />` fallback when unavailable.
 */
export function IdeMark({
  editorName,
  color,
  accent,
  mode = "dark",
  size = 20,
  seed = "card",
}: IdeMarkProps) {
  const iconId = resolveEditorIconId(editorName);

  if (iconId === "trace") {
    return <TraceMark color={color} accent={accent} size={size} />;
  }

  if (iconId === "generic") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        data-ide="generic"
        style={{ flexShrink: 0, display: "block" }}
      >
        <rect x="2.5" y="3.5" width="19" height="17" rx="4" stroke={color} strokeWidth="1.6" />
        <line x1="2.5" y1="8.2" x2="21.5" y2="8.2" stroke={color} strokeWidth="1.3" opacity="0.55" />
        <path
          d="M9 11.4L6.7 13.7L9 16M15 11.4L17.3 13.7L15 16M12.9 10.9L11.1 16.5"
          stroke={accent}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  const icon = THESVG_MAP[iconId];
  const variantSvg =
    (mode === "light" ? icon.variants?.light : icon.variants?.dark) ?? icon.svg;
  const idPrefix = safeId(`wt-ide-${iconId}-${mode}`, seed);
  const normalized = normalizeInlineSvg(variantSvg, idPrefix, color, mode);

  return (
    <svg
      width={size}
      height={size}
      viewBox={normalized.viewBox}
      fill={normalized.fill}
      fillRule={normalized.fillRule}
      aria-hidden="true"
      data-ide={iconId}
      style={{ flexShrink: 0, display: "block" }}
      dangerouslySetInnerHTML={{ __html: normalized.innerHtml }}
    />
  );
}
