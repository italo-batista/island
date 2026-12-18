import type { Locale } from "../../i18n/locales.ts";
import type { Tags } from "../../lib/content/schemas.ts";
import { tagLabel } from "../../lib/blog/load.ts";

/** Tag labels; on post pages each tag links to the filtered Blog listing. */
export function TagList({
  ids,
  tags,
  locale,
  label,
  linked = false,
}: {
  ids: string[];
  tags: Tags;
  locale: Locale;
  label: string;
  linked?: boolean;
}) {
  if (ids.length === 0) return null;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted" data-tags>
      {ids.map((id) => (
        <li key={id}>
          {linked ? (
            <a href={`/${locale}/blog?tag=${id}`} className="text-muted hover:text-fg">
              #{tagLabel(tags, id, locale)}
            </a>
          ) : (
            <span>#{tagLabel(tags, id, locale)}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
