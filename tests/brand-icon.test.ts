import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { DOMParser } from "@xmldom/xmldom";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const BRAND_ICON = path.join(ROOT, "public", "brand", "icon.svg");
const APP_ICON = path.join(ROOT, "src", "app", "icon.svg");

describe("Waka-TRACE brand icon", () => {
  it("exists at both public/brand/icon.svg and src/app/icon.svg with identical bytes", () => {
    expect(existsSync(BRAND_ICON)).toBe(true);
    expect(existsSync(APP_ICON)).toBe(true);

    const brandBytes = readFileSync(BRAND_ICON);
    const appBytes = readFileSync(APP_ICON);
    expect(brandBytes.equals(appBytes)).toBe(true);
  });

  it("parses cleanly as SVG XML and contains zero external URLs", () => {
    const svg = readFileSync(BRAND_ICON, "utf8");
    const withoutXmlns = svg.replaceAll('xmlns="http://www.w3.org/2000/svg"', "");
    expect(withoutXmlns).not.toMatch(/https?:\/\//i);

    const errors: string[] = [];
    const doc = new DOMParser({
      onError: (_lvl, msg) => errors.push(msg),
    }).parseFromString(svg, "image/svg+xml");

    expect(errors).toEqual([]);
    expect(doc.documentElement?.tagName).toBe("svg");
    expect(doc.documentElement?.getAttribute("viewBox")).toBe("0 0 512 512");
  });
});
