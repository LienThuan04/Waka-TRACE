import { DOMParser } from "@xmldom/xmldom";
import { renderToStaticMarkup } from "react-dom/server.edge";
import { describe, expect, it } from "vitest";
import { LanguageMarker, resolveLanguageIconId } from "@/card/parts/lang-icons";

const MAPPED_LANGUAGE_CASES: Array<[string, string]> = [
  ["TypeScript", "typescript"],
  ["TSX", "typescript"],
  ["JavaScript", "javascript"],
  ["Python", "python"],
  ["CSS", "css"],
  ["HTML", "html"],
  ["Go", "go"],
  ["Rust", "rust"],
  ["Java", "java"],
  ["C", "c"],
  ["C++", "cpp"],
  ["C#", "csharp"],
  ["PHP", "php"],
  ["Ruby", "ruby"],
  ["Swift", "swift"],
  ["Kotlin", "kotlin"],
  ["Dart", "dart"],
  ["Scala", "scala"],
  ["Elixir", "elixir"],
  ["Haskell", "haskell"],
  ["Lua", "lua"],
  ["Perl", "perl"],
  ["R", "r"],
  ["Zig", "zig"],
  ["Julia", "julia"],
  ["Clojure", "clojure"],
  ["Erlang", "erlang"],
  ["OCaml", "ocaml"],
  ["F#", "fsharp"],
  ["Bash", "bash"],
  ["Shell", "bash"],
  ["PowerShell", "powershell"],
  ["Zsh", "zsh"],
  ["MySQL", "mysql"],
  ["PostgreSQL", "postgresql"],
  ["SQLite", "sqlite"],
  ["JSON", "json"],
  ["YAML", "yaml"],
  ["TOML", "toml"],
  ["Markdown", "markdown"],
  ["MDX", "mdx"],
  ["Vue", "vue"],
  ["Svelte", "svelte"],
  ["Astro", "astro"],
  ["React", "react"],
  ["SCSS", "sass"],
  ["Less", "less"],
  ["GraphQL", "graphql"],
  ["Prisma", "prisma"],
  ["Dockerfile", "docker"],
  ["Terraform", "terraform"],
  ["Solidity", "solidity"],
  ["LaTeX", "latex"],
  ["CMake", "cmake"],
  ["MATLAB", "matlab"],
  ["WebAssembly", "webassembly"],
  ["XML", "xml"],
  ["SVG", "svg"],
  ["Nix", "nix"],
];

function parseSvgXml(markup: string): void {
  const withoutXmlns = markup.replaceAll('xmlns="http://www.w3.org/2000/svg"', "");
  expect(withoutXmlns).not.toMatch(/https?:\/\//i);

  const errors: string[] = [];
  const doc = new DOMParser({
    onError: (_lvl, msg) => errors.push(msg),
  }).parseFromString(markup, "image/svg+xml");

  expect(errors).toEqual([]);
  expect(doc.documentElement?.tagName).toBe("svg");
}

describe("lang-icons (thesvg + dot fallback)", () => {
  it("resolves exact language aliases without short-name collisions and returns null when unmapped", () => {
    for (const [name, expectedId] of MAPPED_LANGUAGE_CASES) {
      expect(resolveLanguageIconId(name)).toBe(expectedId);
    }

    for (const unmapped of ["Other", "SQL", "Plain Text", "UnknownDSL", "", null, undefined]) {
      expect(resolveLanguageIconId(unmapped)).toBeNull();
    }
  });

  it("renders valid inline SVGs for every mapped language in dark and light modes when langIcon=svg", () => {
    for (const [name, expectedId] of MAPPED_LANGUAGE_CASES) {
      for (const mode of ["dark", "light"] as const) {
        const contrastColor = mode === "dark" ? "#ffffff" : "#292827";
        const markup = renderToStaticMarkup(
          <LanguageMarker
            name={name}
            color="#3178c6"
            langIcon="svg"
            mode={mode}
            contrastColor={contrastColor}
            seed={`lang-${expectedId}`}
          />,
        );

        expect(markup).toContain(`data-lang-icon="${expectedId}"`);
        parseSvgXml(markup);
      }
    }
  });

  it("falls back to the Linguist dot when langIcon=dot or when the language has no SVG match", () => {
    const dotMarkup = renderToStaticMarkup(
      <LanguageMarker name="TypeScript" color="#3178c6" langIcon="dot" />,
    );
    expect(dotMarkup).toContain('class="wt-dot"');
    expect(dotMarkup).not.toContain("data-lang-icon=");

    for (const unmapped of ["Other", "SQL", "Plain Text"]) {
      const fallbackMarkup = renderToStaticMarkup(
        <LanguageMarker name={unmapped} color="#858585" langIcon="svg" mode="dark" />,
      );
      expect(fallbackMarkup).toContain('class="wt-dot"');
      expect(fallbackMarkup).toContain("#858585");
      expect(fallbackMarkup).not.toContain("data-lang-icon=");
    }
  });
});
