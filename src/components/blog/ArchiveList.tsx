import type { Locale } from "../../i18n/locales.ts";
import type { ArchiveYear } from "../../lib/blog/archive.ts";
import { monthName } from "../../lib/blog/format.ts";
import { PostEntry, type EntryLabels } from "./PostEntry.tsx";

/**
 * Archive grouped by year and month with counts (FR-008). Server-rendered as the no-JavaScript fallback and
 * re-rendered in the browser by BlogFilters, so it must not import server-only modules.
 */
export function ArchiveList({
  years,
  locale,
  labels,
}: {
  years: ArchiveYear[];
  locale: Locale;
  labels: EntryLabels;
}) {
  return (
    <div data-archive>
      {years.map((y) => (
        <section key={y.year} data-year={y.year} className="mt-10 first:mt-6">
          <h2 className="text-xl font-semibold tracking-tight">
            {y.year} <span className="text-base font-normal text-muted">({y.count})</span>
          </h2>
          {y.months.map((m) => (
            <section
              key={m.month}
              data-month={`${y.year}-${String(m.month).padStart(2, "0")}`}
              className="mt-4"
            >
              <h3 className="text-sm font-medium tracking-wide text-muted uppercase">
                {monthName(m.month, locale)} ({m.count})
              </h3>
              <div className="mt-1">
                {m.entries.map((e) => (
                  <PostEntry key={e.slug} entry={e} locale={locale} labels={labels} />
                ))}
              </div>
            </section>
          ))}
        </section>
      ))}
    </div>
  );
}
