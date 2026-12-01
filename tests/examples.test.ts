import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { DOMParser } from "@xmldom/xmldom";
import { describe, expect, it } from "vitest";
import { generateAllExamples, type ExamplesManifest } from "../scripts/generate-examples";

const EXAMPLES_DIR = path.resolve(process.cwd(), "public", "examples");

describe("offline example generator", () => {
  it("generates deterministic identical SHA-256 hashes across runs and valid SVG XML", () => {
    const first = generateAllExamples();
    const second = generateAllExamples();

    expect(first.entries.length).toBe(56);
    expect(first.manifest).toEqual(second.manifest);

    for (const entry of first.entries) {
      const errors: string[] = [];
      const doc = new DOMParser({
        onError: (_lvl, msg) => errors.push(msg),
      }).parseFromString(entry.svg, "image/svg+xml");

      expect(errors).toEqual([]);
      expect(doc.documentElement?.tagName).toBe("svg");
    }
  });

  it("matches public/examples/manifest.json on disk", () => {
    const manifestPath = path.join(EXAMPLES_DIR, "manifest.json");
    expect(existsSync(manifestPath)).toBe(true);
    expect(existsSync(path.join(EXAMPLES_DIR, "index.html"))).toBe(true);

    const diskManifest = JSON.parse(readFileSync(manifestPath, "utf8")) as ExamplesManifest;
    const fresh = generateAllExamples().manifest;

    expect(diskManifest).toEqual(fresh);
    for (const item of diskManifest.entries) {
      const filePath = path.join(EXAMPLES_DIR, item.relPath);
      expect(existsSync(filePath)).toBe(true);
      expect(Buffer.byteLength(readFileSync(filePath, "utf8"), "utf8")).toBe(item.bytes);
    }
  });
});
