import type { ThemeDefinition } from "./types";
import { badgeTheme } from "./themes/badge";
import { bentoTheme } from "./themes/bento";
import { compactTheme } from "./themes/compact";
import { editorialTheme } from "./themes/editorial";
import { glassTheme } from "./themes/glass";
import { neonTheme } from "./themes/neon";
import { terminalTheme } from "./themes/terminal";
import { waveTheme } from "./themes/wave";
import { meshTheme } from "./themes/mesh";
import { blueprintTheme } from "./themes/blueprint";
import { githubTheme } from "./themes/github";
import {
  catppuccinTheme,
  draculaTheme,
  gruvboxTheme,
  monokaiTheme,
  nordTheme,
  oneDarkTheme,
  tokyoNightTheme,
} from "./themes/vscode-themes";
import { THEME_CHOICES, type CardThemeName } from "@/lib/options";

export const THEME_NAMES = THEME_CHOICES;
export type ThemeName = CardThemeName;

export const THEME_WIDTHS: Readonly<
  Record<ThemeName, { min: number; max: number; default: number }>
> = {
  editorial: { min: 300, max: 900, default: 460 },
  bento: { min: 320, max: 900, default: 480 },
  terminal: { min: 320, max: 900, default: 480 },
  glass: { min: 300, max: 900, default: 460 },
  wave: { min: 300, max: 900, default: 460 },
  compact: { min: 300, max: 900, default: 460 },
  neon: { min: 300, max: 900, default: 460 },
  badge: { min: 180, max: 520, default: 280 },
  mesh: { min: 300, max: 900, default: 460 },
  blueprint: { min: 320, max: 900, default: 480 },
  github: { min: 320, max: 900, default: 480 },
  tokyo_night: { min: 320, max: 900, default: 480 },
  dracula: { min: 320, max: 900, default: 480 },
  catppuccin: { min: 320, max: 900, default: 480 },
  nord: { min: 320, max: 900, default: 480 },
  gruvbox: { min: 320, max: 900, default: 480 },
  monokai: { min: 320, max: 900, default: 480 },
  one_dark: { min: 320, max: 900, default: 480 },
};

export const themes: Readonly<Record<ThemeName, ThemeDefinition>> = {
  editorial: editorialTheme,
  bento: bentoTheme,
  terminal: terminalTheme,
  glass: glassTheme,
  wave: waveTheme,
  compact: compactTheme,
  neon: neonTheme,
  badge: badgeTheme,
  mesh: meshTheme,
  blueprint: blueprintTheme,
  github: githubTheme,
  tokyo_night: tokyoNightTheme,
  dracula: draculaTheme,
  catppuccin: catppuccinTheme,
  nord: nordTheme,
  gruvbox: gruvboxTheme,
  monokai: monokaiTheme,
  one_dark: oneDarkTheme,
};

export function getTheme(name: string): ThemeDefinition {
  if (name in themes) {
    return themes[name as ThemeName];
  }
  return editorialTheme;
}
