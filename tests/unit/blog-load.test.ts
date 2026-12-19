import { describe, expect, it } from "vitest";
import { getNeighbors, getPost, getPosts, getPostSlugs, getTags } from "../../src/lib/blog/load.ts";

const opts = { dir: "tests/fixtures/posts" };

describe("posts loader (fixtures)", () => {
  it("sorts newest first, same day by PT title", () => {
    const slugs = getPosts("pt", { ...opts, includeDrafts: false }).map((p) => p.slug);
    expect(slugs).toEqual([
      "titulo-longo",
      "alfa-no-mesmo-dia",
      "beta-no-mesmo-dia",
      "codigo-e-imagem",
      "notas-de-leitura",
      "carreira-em-dados",
      "pipelines-de-dados",
      "primeiros-passos",
    ]);
  });

  it("uses the same order in EN (PT title tie-breaker)", () => {
    const pt = getPosts("pt", { ...opts, includeDrafts: false }).map((p) => p.slug);
    const en = getPosts("en", { ...opts, includeDrafts: false }).map((p) => p.slug);
    expect(en).toEqual(pt);
  });

  it("derives year, month, url and reading time", () => {
    const post = getPost("en", "codigo-e-imagem", opts);
    expect(post).toMatchObject({
      year: 2026,
      month: 2,
      url: "/en/blog/codigo-e-imagem",
      isDraft: false,
    });
    expect(post?.readingMinutes).toBeGreaterThanOrEqual(1);
  });

  it("hides drafts unless they are shown", () => {
    expect(getPostSlugs({ ...opts, includeDrafts: false })).not.toContain("rascunho-de-teste");
    const draft = getPost("pt", "rascunho-de-teste", { ...opts, includeDrafts: true });
    expect(draft?.isDraft).toBe(true);
  });

  it("links older as previous and newer as next, none at the ends", () => {
    const o = { ...opts, includeDrafts: false };
    expect(getNeighbors("pt", "titulo-longo", o).next).toBeNull();
    expect(getNeighbors("pt", "titulo-longo", o).previous?.slug).toBe("alfa-no-mesmo-dia");
    expect(getNeighbors("pt", "primeiros-passos", o).previous).toBeNull();
    expect(getNeighbors("pt", "primeiros-passos", o).next?.slug).toBe("pipelines-de-dados");
  });

  it("reads the tags next to the posts folder", () => {
    expect(getTags(opts).dados).toEqual({ pt: "Dados", en: "Data" });
  });

  it("returns nothing for a missing folder", () => {
    expect(getPosts("pt", { dir: "tests/fixtures/does-not-exist" })).toEqual([]);
  });
});
