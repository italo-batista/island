import { describe, expect, it } from "vitest";
import { groupArchive } from "../../src/lib/blog/archive.ts";
import { getPostSlugs, getPosts, getTags } from "../../src/lib/blog/load.ts";
import { buildRss } from "../../src/lib/blog/rss.ts";

// Edge case "No published posts": the Blog shows its no-posts message (the page renders [data-no-posts] when the
// index is empty), Home hides the section (RecentPosts returns null for an empty list) and feeds stay valid.
describe("no published posts", () => {
  const opts = { dir: "tests/no-posts-here/posts", includeDrafts: false };

  it("the loader returns no posts, slugs or tags", () => {
    expect(getPosts("pt", opts)).toEqual([]);
    expect(getPostSlugs(opts)).toEqual([]);
    expect(getTags(opts)).toEqual({});
  });

  it("the archive has no groups", () => {
    expect(groupArchive([], "newest")).toEqual([]);
  });

  it("the feed is a valid channel without items", () => {
    const xml = buildRss(
      {
        title: "T",
        link: "https://x.dev/pt/blog",
        description: "D",
        language: "pt-BR",
        selfUrl: "https://x.dev/pt/rss.xml",
      },
      [],
    );
    expect(xml).toMatch(/<channel>[\s\S]*<\/channel>/);
    expect(xml).not.toContain("<item>");
  });
});
