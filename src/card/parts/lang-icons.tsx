import astroIcon from "thesvg/astro";
import bashIcon from "thesvg/bash";
import cIcon from "thesvg/c";
import cppIcon from "thesvg/c-plusplus";
import csharpIcon from "thesvg/c-sharp";
import clojureIcon from "thesvg/clojure";
import cmakeIcon from "thesvg/cmake";
import css3Icon from "thesvg/css3";
import dartIcon from "thesvg/dart";
import dockerIcon from "thesvg/docker";
import elixirIcon from "thesvg/elixir";
import erlangIcon from "thesvg/erlang";
import fsharpIcon from "thesvg/fsharp";
import goIcon from "thesvg/go";
import graphqlIcon from "thesvg/graphql";
import haskellIcon from "thesvg/haskell";
import html5Icon from "thesvg/html5";
import javaIcon from "thesvg/java";
import javascriptIcon from "thesvg/javascript";
import jsonIcon from "thesvg/json";
import juliaIcon from "thesvg/julia";
import kotlinIcon from "thesvg/kotlin";
import latexIcon from "thesvg/latex";
import lessIcon from "thesvg/less";
import luaIcon from "thesvg/lua";
import markdownIcon from "thesvg/markdown";
import matlabIcon from "thesvg/matlab";
import mdxIcon from "thesvg/mdx";
import mysqlIcon from "thesvg/mysql";
import nixosIcon from "thesvg/nixos";
import ocamlIcon from "thesvg/ocaml";
import perlIcon from "thesvg/perl";
import phpIcon from "thesvg/php";
import postgresqlIcon from "thesvg/postgresql";
import powershellIcon from "thesvg/powershell";
import prismaIcon from "thesvg/prisma";
import pythonIcon from "thesvg/python";
import rIcon from "thesvg/r";
import reactIcon from "thesvg/react";
import rubyIcon from "thesvg/ruby";
import rustIcon from "thesvg/rust";
import sassIcon from "thesvg/sass";
import scalaIcon from "thesvg/scala";
import solidityIcon from "thesvg/solidity";
import sqliteIcon from "thesvg/sqlite";
import svelteIcon from "thesvg/svelte";
import svgIcon from "thesvg/svg";
import swiftIcon from "thesvg/swift";
import terraformIcon from "thesvg/terraform";
import tomlIcon from "thesvg/toml";
import typescriptIcon from "thesvg/typescript";
import vueIcon from "thesvg/vue";
import webassemblyIcon from "thesvg/webassembly";
import xmlIcon from "thesvg/xml";
import yamlIcon from "thesvg/yaml";
import zigIcon from "thesvg/zig";
import zshIcon from "thesvg/zsh";
import type { CardMode } from "@/lib/options";
import type { LangIconStyle } from "@/lib/style-options";
import { normalizeInlineSvg, type TheSvgIconData } from "./ide-icons";
import { safeId } from "./theme-kit";

export type LangIconId =
  | "typescript"
  | "javascript"
  | "python"
  | "css"
  | "html"
  | "go"
  | "rust"
  | "java"
  | "c"
  | "cpp"
  | "csharp"
  | "php"
  | "ruby"
  | "swift"
  | "kotlin"
  | "dart"
  | "scala"
  | "elixir"
  | "haskell"
  | "lua"
  | "perl"
  | "r"
  | "zig"
  | "julia"
  | "clojure"
  | "erlang"
  | "ocaml"
  | "fsharp"
  | "bash"
  | "powershell"
  | "zsh"
  | "mysql"
  | "postgresql"
  | "sqlite"
  | "json"
  | "yaml"
  | "toml"
  | "markdown"
  | "mdx"
  | "vue"
  | "svelte"
  | "astro"
  | "react"
  | "sass"
  | "less"
  | "graphql"
  | "prisma"
  | "docker"
  | "terraform"
  | "solidity"
  | "latex"
  | "cmake"
  | "matlab"
  | "webassembly"
  | "xml"
  | "svg"
  | "nix";

const LANG_SVG_MAP: Record<LangIconId, TheSvgIconData> = {
  typescript: typescriptIcon,
  javascript: javascriptIcon,
  python: pythonIcon,
  css: css3Icon,
  html: html5Icon,
  go: goIcon,
  rust: rustIcon,
  java: javaIcon,
  c: cIcon,
  cpp: cppIcon,
  csharp: csharpIcon,
  php: phpIcon,
  ruby: rubyIcon,
  swift: swiftIcon,
  kotlin: kotlinIcon,
  dart: dartIcon,
  scala: scalaIcon,
  elixir: elixirIcon,
  haskell: haskellIcon,
  lua: luaIcon,
  perl: perlIcon,
  r: rIcon,
  zig: zigIcon,
  julia: juliaIcon,
  clojure: clojureIcon,
  erlang: erlangIcon,
  ocaml: ocamlIcon,
  fsharp: fsharpIcon,
  bash: bashIcon,
  powershell: powershellIcon,
  zsh: zshIcon,
  mysql: mysqlIcon,
  postgresql: postgresqlIcon,
  sqlite: sqliteIcon,
  json: jsonIcon,
  yaml: yamlIcon,
  toml: tomlIcon,
  markdown: markdownIcon,
  mdx: mdxIcon,
  vue: vueIcon,
  svelte: svelteIcon,
  astro: astroIcon,
  react: reactIcon,
  sass: sassIcon,
  less: lessIcon,
  graphql: graphqlIcon,
  prisma: prismaIcon,
  docker: dockerIcon,
  terraform: terraformIcon,
  solidity: solidityIcon,
  latex: latexIcon,
  cmake: cmakeIcon,
  matlab: matlabIcon,
  webassembly: webassemblyIcon,
  xml: xmlIcon,
  svg: svgIcon,
  nix: nixosIcon,
};

const LANGUAGE_ALIASES: Readonly<Record<string, LangIconId>> = {
  typescript: "typescript",
  tsx: "typescript",
  "typescriptreact": "typescript",
  javascript: "javascript",
  jsx: "javascript",
  "javascriptreact": "javascript",
  python: "python",
  css: "css",
  css3: "css",
  html: "html",
  html5: "html",
  go: "go",
  golang: "go",
  rust: "rust",
  java: "java",
  c: "c",
  "c++": "cpp",
  cpp: "cpp",
  "c#": "csharp",
  csharp: "csharp",
  php: "php",
  ruby: "ruby",
  swift: "swift",
  kotlin: "kotlin",
  dart: "dart",
  scala: "scala",
  elixir: "elixir",
  haskell: "haskell",
  lua: "lua",
  perl: "perl",
  r: "r",
  zig: "zig",
  julia: "julia",
  clojure: "clojure",
  clojurescript: "clojure",
  erlang: "erlang",
  ocaml: "ocaml",
  "f#": "fsharp",
  fsharp: "fsharp",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  powershell: "powershell",
  pwsh: "powershell",
  zsh: "zsh",
  mysql: "mysql",
  postgresql: "postgresql",
  postgres: "postgresql",
  plpgsql: "postgresql",
  sqlite: "sqlite",
  json: "json",
  jsonc: "json",
  json5: "json",
  yaml: "yaml",
  yml: "yaml",
  toml: "toml",
  markdown: "markdown",
  mdx: "mdx",
  vue: "vue",
  "vuejs": "vue",
  "vue.js": "vue",
  svelte: "svelte",
  astro: "astro",
  react: "react",
  scss: "sass",
  sass: "sass",
  less: "less",
  graphql: "graphql",
  prisma: "prisma",
  dockerfile: "docker",
  docker: "docker",
  terraform: "terraform",
  hcl: "terraform",
  solidity: "solidity",
  tex: "latex",
  latex: "latex",
  cmake: "cmake",
  matlab: "matlab",
  webassembly: "webassembly",
  wasm: "webassembly",
  xml: "xml",
  svg: "svg",
  nix: "nix",
};

/** Exact normalized alias lookup so short names like "C" or "R" never false-match. */
export function resolveLanguageIconId(languageName?: string | null): LangIconId | null {
  const key = languageName?.trim().toLowerCase() ?? "";
  if (!key) return null;
  return LANGUAGE_ALIASES[key] ?? null;
}

export interface LanguageMarkerProps {
  name: string;
  color: string;
  langIcon?: LangIconStyle;
  mode?: CardMode;
  contrastColor?: string;
  size?: number;
  dotSize?: number;
  seed?: string;
}

/**
 * Renders either the official inline `thesvg` language logo (`langIcon="svg"`) when
 * available or falls back to the Linguist-colored dot.
 */
export function LanguageMarker({
  name,
  color,
  langIcon = "dot",
  mode = "dark",
  contrastColor = mode === "light" ? "#292827" : "#ffffff",
  size = 13,
  dotSize,
  seed = "lang",
}: LanguageMarkerProps) {
  const iconId = langIcon === "svg" ? resolveLanguageIconId(name) : null;

  if (iconId) {
    const icon = LANG_SVG_MAP[iconId];
    const variantSvg =
      (mode === "light" ? icon.variants?.light : icon.variants?.dark) ?? icon.svg;
    const idPrefix = safeId(`wt-lg-${iconId}-${mode}`, seed);
    const normalized = normalizeInlineSvg(variantSvg, idPrefix, contrastColor, mode);

    return (
      <svg
        width={size}
        height={size}
        viewBox={normalized.viewBox}
        fill={normalized.fill}
        fillRule={normalized.fillRule}
        aria-hidden="true"
        data-lang-icon={iconId}
        style={{ flexShrink: 0, display: "block" }}
        dangerouslySetInnerHTML={{ __html: normalized.innerHtml }}
      />
    );
  }

  return (
    <span
      className={dotSize ? undefined : "wt-dot"}
      style={
        dotSize
          ? {
              width: `${dotSize}px`,
              height: `${dotSize}px`,
              borderRadius: "9999px",
              backgroundColor: color,
              flexShrink: 0,
            }
          : { backgroundColor: color }
      }
      aria-hidden="true"
    />
  );
}
