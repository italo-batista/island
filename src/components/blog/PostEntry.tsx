import type { Locale } from "../../i18n/locales.ts";
import type { IndexEntry } from "../../lib/blog/archive.ts";
import { formatPostDate } from "../../lib/blog/format.ts";

export type EntryLabels = { readingTime: string; draft: string; tags: string };

/** One listing line; the whole line is a single link to the post (FR-010). */
export function PostEntry({
  entry,
  locale,
  labels,
}: {
  entry: IndexEntry;
  locale: Locale;
  labels: EntryLabels;
}) {
  return (
    <article data-slug={entry.slug}>
      <a
        href={entry.url}
        className="group -mx-2 block rounded-md px-2 py-3 text-fg no-underline hover:bg-border/40"
      >
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium break-words group-hover:underline">{entry.title}</span>
          {entry.isDraft && (
            <span
              data-draft
              className="rounded border border-border px-1.5 text-xs uppercase text-muted"
            >
              {labels.draft}
            </span>
          )}
        </span>
        <span className="mt-1 block text-sm text-muted">
          <time dateTime={entry.date}>{formatPostDate(entry.date, locale)}</time>
          <span aria-hidden="true"> · </span>
          {labels.readingTime.replace("{minutes}", String(entry.readingMinutes))}
          {entry.tags.length > 0 && (
            <>
              <span aria-hidden="true"> · </span>
              <span className="sr-only">{labels.tags}: </span>
              {entry.tags.map((t) => `#${t.label}`).join(" ")}
            </>
          )}
        </span>
        <span className="mt-1 block text-sm text-muted">{entry.summary}</span>
      </a>
    </article>
  );
}
