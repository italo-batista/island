import { describe, expect, it } from "vitest";
import { sourceHash } from "../../src/lib/blog/source-hash.ts";

const base = { title: "Título", summary: "Resumo.", body: "Linha 1\nLinha 2\n" };

describe("sourceHash (research R14)", () => {
  it("is 64 hex chars and ignores line-ending style and trailing whitespace", () => {
    const h = sourceHash(base);
    expect(h).toMatch(/^[a-f0-9]{64}$/);
    expect(sourceHash({ ...base, body: "Linha 1\r\nLinha 2\r\n\n" })).toBe(h);
  });
  it.each(["title", "summary", "body"] as const)("changes when %s changes", (field) => {
    expect(sourceHash({ ...base, [field]: `${base[field]} x` })).not.toBe(sourceHash(base));
  });
});
