import { DOMParser } from "@xmldom/xmldom";
import { renderToStaticMarkup } from "react-dom/server.edge";
import { describe, expect, it } from "vitest";
import { THEME_NAMES } from "@/card/theme-registry";
import { IdeMark, resolveEditorIconId } from "@/card/parts/ide-icons";
import { DEMO_CARD_DATA } from "@/lib/demo-data";
import { parseOptions } from "@/lib/options";
import { renderSvg } from "@/lib/svg/render";

const MAPPED_IDE_CASES: Array<[string, string]> = [
  ["VSCodium", "vscodium"],
  ["VS Code", "vscode"],
  ["Visual Studio Code", "vscode"],
  ["Cursor", "cursor"],
  ["Windsurf", "windsurf"],
  ["Antigravity", "antigravity"],
  ["Visual Studio 2022", "visual-studio"],
  ["LazyVim", "lazyvim"],
  ["Neovim", "neovim"],
  ["nvim", "neovim"],
  ["Vim", "vim"],
  ["IntelliJ IDEA", "intellij"],
  ["WebStorm", "webstorm"],
  ["PyCharm", "pycharm"],
  ["GoLand", "goland"],
  ["PhpStorm", "phpstorm"],
  ["Rider", "rider"],
  ["CLion", "clion"],
  ["DataGrip", "datagrip"],
  ["Fleet", "fleet"],
  ["Android Studio", "android-studio"],
  ["Xcode", "xcode"],
  ["Zed", "zed"],
  ["Sublime Text", "sublime"],
  ["Emacs", "emacs"],
  ["Trae", "trae"],
  ["JupyterLab", "jupyter"],
  ["Eclipse", "eclipse"],
  ["Helix", "helix"],
  ["Atom", "atom"],
  ["Replit", "replit"],
  ["Kiro", "kiro"],
  ["RStudio", "rstudio"],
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

describe("ide-icons (thesvg)", () => {
  it("resolves known IDEs accurately and prioritizes specific matches", () => {
    for (const [input, expected] of MAPPED_IDE_CASES) {
      expect(resolveEditorIconId(input)).toBe(expected);
    }

    expect(resolveEditorIconId("MyCustomIDE")).toBe("generic");
    expect(resolveEditorIconId("")).toBe("trace");
    expect(resolveEditorIconId(null)).toBe("trace");
    expect(resolveEditorIconId(undefined)).toBe("trace");
  });

  it("renders valid, zero-external-URL inline SVGs for every mapped IDE in dark and light modes", () => {
    for (const [editor, expectedId] of MAPPED_IDE_CASES) {
      for (const mode of ["dark", "light"] as const) {
        const color = mode === "dark" ? "#ffffff" : "#292827";
        const accent = mode === "dark" ? "#c9b4fa" : "#1b1938";
        const markup = renderToStaticMarkup(
          <IdeMark
            editorName={editor}
            color={color}
            accent={accent}
            mode={mode}
            seed={`test-${expectedId}`}
          />,
        );

        expect(markup).toContain(`data-ide="${expectedId}"`);
        parseSvgXml(markup);
      }
    }

    const genericMarkup = renderToStaticMarkup(
      <IdeMark editorName="UnknownEditor" color="#ffffff" accent="#c9b4fa" mode="dark" />,
    );
    expect(genericMarkup).toContain('data-ide="generic"');
    parseSvgXml(genericMarkup);

    const traceFallback = renderToStaticMarkup(
      <IdeMark editorName={undefined} color="#ffffff" accent="#c9b4fa" mode="dark" />,
    );
    expect(traceFallback).toContain("<svg");
    expect(traceFallback).not.toContain("data-ide=");
    parseSvgXml(traceFallback);
  });

  it("scopes internal SVG IDs per seed and avoids invisible dark-mode fills", () => {
    const heroAntigravity = renderToStaticMarkup(
      <IdeMark editorName="Antigravity" color="#ffffff" accent="#c9b4fa" mode="dark" seed="hero" />,
    );
    const previewAntigravity = renderToStaticMarkup(
      <IdeMark
        editorName="Antigravity"
        color="#ffffff"
        accent="#c9b4fa"
        mode="dark"
        seed="preview"
      />,
    );

    expect(heroAntigravity).toContain("wt-ide-antigravity-dark-hero-");
    expect(previewAntigravity).toContain("wt-ide-antigravity-dark-preview-");

    const golandDark = renderToStaticMarkup(
      <IdeMark editorName="GoLand" color="#ffffff" accent="#c9b4fa" mode="dark" seed="g1" />,
    );
    expect(golandDark).toContain('fill="#ffffff"');
    expect(golandDark).not.toContain('fill="#000000"');
  });

  it("renders an active IDE icon with valid SVG namespace in every theme (including terminal)", () => {
    for (const theme of THEME_NAMES) {
      const svg = renderSvg(DEMO_CARD_DATA, parseOptions({ theme }));
      expect(svg).toContain("data-ide=");
      const tags = svg.match(/<svg\b[^>]*>/g) ?? [];
      expect(tags.length).toBeGreaterThanOrEqual(2);
      for (const tag of tags) {
        expect(tag).toContain('xmlns="http://www.w3.org/2000/svg"');
      }
    }
  });
});
