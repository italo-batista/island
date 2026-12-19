import { describe, expect, it } from "vitest";
import { buildPageMetadata } from "../../src/lib/seo/metadata.ts";

const base = { title: "T", description: "D", siteUrl: "https://italohmb.dev" };

describe("buildPageMetadata", () => {
  it.each([
    ["pt", "", "https://italohmb.dev/pt"],
    ["en", "/about", "https://italohmb.dev/en/about"],
    ["pt", "/blog", "https://italohmb.dev/pt/blog"],
  ] as const)("canonical for %s%s", (locale, path, canonical) => {
    const meta = buildPageMetadata({ ...base, locale, path });
    expect(meta.alternates?.canonical).toBe(canonical);
  });

  it("declares pt-BR, en and x-default → PT", () => {
    const meta = buildPageMetadata({ ...base, locale: "en", path: "/about" });
    expect(meta.alternates?.languages).toEqual({
      "pt-BR": "https://italohmb.dev/pt/about",
      en: "https://italohmb.dev/en/about",
      "x-default": "https://italohmb.dev/pt/about",
    });
  });

  it("uses the configured site URL by default", () => {
    const meta = buildPageMetadata({ title: "T", description: "D", locale: "pt", path: "" });
    expect(String(meta.metadataBase)).toMatch(/^https:\/\//);
    expect(meta.title).toBe("T");
    expect(meta.description).toBe("D");
  });

  it("advertises the RSS feed of the page language", () => {
    const meta = buildPageMetadata({ ...base, locale: "en", path: "" });
    expect(meta.alternates?.types?.["application/rss+xml"]).toEqual([
      { url: "https://italohmb.dev/en/rss.xml", title: "RSS — Ítalo Batista" },
    ]);
  });

  it("describes posts as articles with a Twitter card", () => {
    const meta = buildPageMetadata({
      ...base,
      locale: "pt",
      path: "/blog/x",
      article: { publishedTime: "2026-12-18", tags: ["Dados"] },
    });
    expect(meta.openGraph).toMatchObject({
      type: "article",
      publishedTime: "2026-12-18",
      tags: ["Dados"],
    });
    expect(meta.twitter).toMatchObject({ card: "summary", title: "T" });
  });

  it("marks preview builds as noindex", () => {
    expect(buildPageMetadata({ ...base, locale: "pt", path: "", noindex: true }).robots).toEqual({
      index: false,
      follow: false,
    });
    expect(
      buildPageMetadata({ ...base, locale: "pt", path: "", noindex: false }).robots,
    ).toBeUndefined();
  });
});
