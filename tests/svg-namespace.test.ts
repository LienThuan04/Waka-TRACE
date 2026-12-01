import { describe, expect, it } from "vitest";
import { DEMO_CARD_DATA } from "@/lib/demo-data";
import { parseOptions } from "@/lib/options";
import { renderSvg } from "@/lib/svg/render";

describe("renderSvg nested svg namespace", () => {
  it("gives every nested <svg> its own SVG namespace so icons render inside foreignObject", () => {
    const options = parseOptions(new URLSearchParams("lang_icon=svg&theme=editorial"));
    const svg = renderSvg(DEMO_CARD_DATA, options);
    const tags = svg.match(/<svg\b[^>]*>/g) ?? [];
    expect(tags.length).toBeGreaterThan(2);
    for (const tag of tags) {
      expect(tag).toContain('xmlns="http://www.w3.org/2000/svg"');
    }
    expect(svg).toContain("data-lang-icon=");
  });
});
