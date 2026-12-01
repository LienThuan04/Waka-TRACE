import { describe, expect, it } from "vitest";
import { getTheme, THEME_NAMES, THEME_WIDTHS, themes } from "@/card/theme-registry";
import { OPTION_NAMES, THEME_CHOICES } from "@/lib/options";

describe("theme registry", () => {
  it("stays synchronized with THEME_CHOICES and THEME_WIDTHS", () => {
    expect([...THEME_NAMES]).toEqual([...THEME_CHOICES]);
    expect(Object.keys(themes).sort()).toEqual([...THEME_NAMES].sort());
    expect(Object.keys(THEME_WIDTHS).sort()).toEqual([...THEME_NAMES].sort());
    expect(THEME_NAMES.length).toBe(10);
  });

  it("falls back to editorial for unknown theme names", () => {
    expect(getTheme("nonexistent").name).toBe("editorial");
    expect(getTheme("").name).toBe("editorial");
  });

  it("declares only valid OPTION_NAMES in supportedParams for every theme", () => {
    const valid = new Set<string>(OPTION_NAMES);
    for (const name of THEME_NAMES) {
      const def = themes[name];
      expect(def.name).toBe(name);
      expect(def.supportedParams.length).toBeGreaterThan(0);
      for (const param of def.supportedParams) {
        expect(valid.has(param)).toBe(true);
      }
    }
  });
});
