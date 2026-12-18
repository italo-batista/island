import { describe, expect, it } from "vitest";
import { swapLocale } from "../../src/i18n/path.ts";

describe("swapLocale", () => {
  it.each([
    ["/pt", "en", "/en"],
    ["/en", "pt", "/pt"],
    ["/pt/about", "en", "/en/about"],
    ["/en/blog", "pt", "/pt/blog"],
    ["/pt/about/", "en", "/en/about"],
    ["/pt/", "en", "/en"],
  ] as const)("%s → %s", (from, to, expected) => {
    expect(swapLocale(from, to)).toBe(expected);
  });

  it("maps paths outside the locale tree to the other Home", () => {
    expect(swapLocale("/fr/about", "en")).toBe("/en");
    expect(swapLocale("/", "pt")).toBe("/pt");
    expect(swapLocale("/portfolio", "en")).toBe("/en");
  });
});
