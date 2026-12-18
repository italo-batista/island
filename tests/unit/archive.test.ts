import { describe, expect, it } from "vitest";
import {
  applyFilters,
  availableMonths,
  availableYears,
  groupArchive,
  parseFilters,
  toQuery,
  type IndexEntry,
} from "../../src/lib/blog/archive.ts";

const entry = (slug: string, date: string, tags: string[]): IndexEntry => {
  const [year, month] = date.split("-").map(Number) as [number, number];
  return {
    slug,
    url: `/pt/blog/${slug}`,
    title: slug,
    date,
    year,
    month,
    readingMinutes: 1,
    tags: tags.map((id) => ({ id, label: id })),
    summary: "s",
    isDraft: false,
  };
};

// Newest first, as the loader returns them.
const INDEX = [
  entry("e", "2026-05-20", ["a", "b"]),
  entry("d", "2026-05-02", ["b"]),
  entry("c", "2026-02-01", ["a"]),
  entry("b", "2025-07-05", ["a", "b", "c"]),
  entry("a", "2025-03-10", []),
];
const KNOWN = new Set(["a", "b", "c"]);
const params = (q: string) => new URLSearchParams(q);

describe("parseFilters (data-model.md Filter state)", () => {
  it("reads tags, year, month and order", () => {
    expect(parseFilters(params("tag=a&tag=b&year=2026&month=5&order=oldest"), KNOWN)).toEqual({
      tags: ["a", "b"],
      year: 2026,
      month: 5,
      order: "oldest",
    });
  });
  it.each([
    ["tag=zzz", { tags: [], year: null, month: null, order: "newest" }],
    ["year=abc&month=3", { tags: [], year: null, month: null, order: "newest" }],
    ["month=3", { tags: [], year: null, month: null, order: "newest" }],
    ["year=2026&month=13", { tags: [], year: 2026, month: null, order: "newest" }],
    ["order=random&tag=a&tag=a", { tags: ["a"], year: null, month: null, order: "newest" }],
  ])("ignores invalid values in %s", (q, expected) => {
    expect(parseFilters(params(q), KNOWN)).toEqual(expected);
  });
});

describe("applyFilters", () => {
  it("requires all selected tags (AND)", () => {
    const r = applyFilters(INDEX, { tags: ["a", "b"], year: null, month: null, order: "newest" });
    expect(r.map((e) => e.slug)).toEqual(["e", "b"]);
  });
  it("filters by year and month", () => {
    expect(
      applyFilters(INDEX, { tags: [], year: 2026, month: null, order: "newest" }),
    ).toHaveLength(3);
    expect(
      applyFilters(INDEX, { tags: [], year: 2026, month: 5, order: "newest" }).map((e) => e.slug),
    ).toEqual(["e", "d"]);
  });
});

describe("groupArchive (data-model.md Archive group)", () => {
  it("groups by year then month with counts, newest first", () => {
    const g = groupArchive(INDEX, "newest");
    expect(g.map((y) => [y.year, y.count])).toEqual([
      [2026, 3],
      [2025, 2],
    ]);
    expect(g[0]?.months.map((m) => [m.month, m.count])).toEqual([
      [5, 2],
      [2, 1],
    ]);
  });
  it("reverses groups and entries for oldest", () => {
    const g = groupArchive(INDEX, "oldest");
    expect(g.map((y) => y.year)).toEqual([2025, 2026]);
    expect(g[1]?.months.map((m) => m.month)).toEqual([2, 5]);
    expect(g[1]?.months[1]?.entries.map((e) => e.slug)).toEqual(["d", "e"]);
  });
  it("is empty for no entries (no-posts state)", () => {
    expect(groupArchive([], "newest")).toEqual([]);
  });
});

describe("toQuery", () => {
  it("omits defaults and round-trips", () => {
    expect(toQuery({ tags: [], year: null, month: null, order: "newest" })).toBe("");
    const state = { tags: ["a", "b"], year: 2026, month: 5, order: "oldest" as const };
    expect(toQuery(state)).toBe("?tag=a&tag=b&year=2026&month=5&order=oldest");
    expect(parseFilters(params(toQuery(state).slice(1)), KNOWN)).toEqual(state);
  });
});

describe("available years and months", () => {
  it("lists years newest first and months of a year", () => {
    expect(availableYears(INDEX)).toEqual([2026, 2025]);
    expect(availableMonths(INDEX, 2026)).toEqual([2, 5]);
    expect(availableMonths(INDEX, null)).toEqual([]);
  });
});

describe("performance (proxy for SC-003)", () => {
  it("filters and groups 200 entries in under 10 ms", () => {
    const many = Array.from({ length: 200 }, (_, i) =>
      entry(
        `p${i}`,
        `20${String(10 + (i % 16)).padStart(2, "0")}-${String((i % 12) + 1).padStart(2, "0")}-01`,
        i % 2 ? ["a", "b"] : ["a"],
      ),
    );
    const start = performance.now();
    for (let i = 0; i < 10; i++) {
      groupArchive(
        applyFilters(many, { tags: ["a", "b"], year: null, month: null, order: "oldest" }),
        "oldest",
      );
    }
    expect((performance.now() - start) / 10).toBeLessThan(10);
  });
});
