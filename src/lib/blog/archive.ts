// Pure listing logic for the Blog archive (data-model.md "Listing index entry", "Archive group", "Filter state").
// Runs in the browser over the build-time index (FR-017) and in unit tests.

/** data-model.md Listing index entry: slug, title, date, year, month, readingMinutes, tags, summary, isDraft. */
export type IndexEntry = {
  slug: string;
  url: string;
  title: string;
  date: string;
  year: number;
  month: number;
  readingMinutes: number;
  tags: { id: string; label: string }[];
  summary: string;
  isDraft: boolean;
};

export type Order = "newest" | "oldest";

/** data-model.md Filter state.tag, .year, .month, .order. */
export type FilterState = {
  tags: string[];
  year: number | null;
  month: number | null;
  order: Order;
};

export const DEFAULT_FILTERS: FilterState = { tags: [], year: null, month: null, order: "newest" };

type Params = { getAll(name: string): string[]; get(name: string): string | null };

/** Reads `tag`, `year`, `month`, `order`; invalid or unknown values are ignored (spec Edge Cases). */
export function parseFilters(params: Params, knownTags: ReadonlySet<string>): FilterState {
  const tags = [...new Set(params.getAll("tag"))].filter((t) => knownTags.has(t));
  const rawYear = params.get("year");
  const year = rawYear && /^\d{4}$/.test(rawYear) ? Number(rawYear) : null;
  const rawMonth = params.get("month");
  const month =
    year !== null && rawMonth && /^\d{1,2}$/.test(rawMonth) && +rawMonth >= 1 && +rawMonth <= 12
      ? Number(rawMonth)
      : null;
  const order: Order = params.get("order") === "oldest" ? "oldest" : "newest";
  return { tags, year, month, order };
}

export function hasFilters(state: FilterState): boolean {
  return state.tags.length > 0 || state.year !== null;
}

/** All selected tags (AND), then year and month. */
export function applyFilters(entries: IndexEntry[], state: FilterState): IndexEntry[] {
  return entries.filter(
    (e) =>
      state.tags.every((t) => e.tags.some((tag) => tag.id === t)) &&
      (state.year === null || e.year === state.year) &&
      (state.month === null || e.month === state.month),
  );
}

/** data-model.md Archive group: year, months (month, count, entries), count. */
export type ArchiveMonth = { month: number; count: number; entries: IndexEntry[] };
export type ArchiveYear = { year: number; count: number; months: ArchiveMonth[] };

/** Groups entries (given newest first) by year and month; `oldest` reverses groups and entries. */
export function groupArchive(entries: IndexEntry[], order: Order): ArchiveYear[] {
  const years: ArchiveYear[] = [];
  for (const entry of entries) {
    let y = years.find((g) => g.year === entry.year);
    if (!y) years.push((y = { year: entry.year, count: 0, months: [] }));
    let m = y.months.find((g) => g.month === entry.month);
    if (!m) y.months.push((m = { month: entry.month, count: 0, entries: [] }));
    m.entries.push(entry);
    m.count += 1;
    y.count += 1;
  }
  if (order === "oldest") {
    years.reverse();
    for (const y of years) {
      y.months.reverse();
      for (const m of y.months) m.entries.reverse();
    }
  }
  return years;
}

/** Query string for a state ("" for the default view); `order=newest` is omitted. */
export function toQuery(state: FilterState): string {
  const params = new URLSearchParams();
  for (const t of state.tags) params.append("tag", t);
  if (state.year !== null) params.set("year", String(state.year));
  if (state.year !== null && state.month !== null) params.set("month", String(state.month));
  if (state.order === "oldest") params.set("order", "oldest");
  const q = params.toString();
  return q ? `?${q}` : "";
}

/** Years present in the index (newest first) and months present in a year (ascending). */
export function availableYears(entries: IndexEntry[]): number[] {
  return [...new Set(entries.map((e) => e.year))].sort((a, b) => b - a);
}
export function availableMonths(entries: IndexEntry[], year: number | null): number[] {
  if (year === null) return [];
  return [...new Set(entries.filter((e) => e.year === year).map((e) => e.month))].sort(
    (a, b) => a - b,
  );
}
