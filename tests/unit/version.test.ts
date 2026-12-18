import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(file, "utf8");

describe("release metadata (FR-028)", () => {
  const version = read("VERSION").trim();

  it("VERSION is SemVer", () => {
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("package.json version equals VERSION", () => {
    expect(JSON.parse(read("package.json")).version).toBe(version);
  });

  it("latest released CHANGELOG heading equals VERSION", () => {
    const released = [...read("CHANGELOG.md").matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map(
      (m) => m[1],
    );
    expect(released[0]).toBe(version);
  });
});
