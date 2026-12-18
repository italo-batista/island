import { getTranslations } from "next-intl/server";
import type { Locale } from "../../i18n/locales.ts";
import type { Post } from "../../lib/blog/load.ts";

/** Previous (older) and next (newer) post in the same language (FR-024). */
export async function PostNav({
  previous,
  next,
  locale,
}: {
  previous: Post | null;
  next: Post | null;
  locale: Locale;
}) {
  if (!previous && !next) return null;
  const t = await getTranslations({ locale });
  return (
    <nav aria-label={t("post.navLabel")} className="mt-16 border-t border-border pt-6">
      <ul className="grid gap-4 sm:grid-cols-2">
        <li>
          {previous && (
            <a href={previous.url} rel="prev" className="block no-underline">
              <span className="block text-sm text-muted">← {t("post.previous")}</span>
              <span className="text-fg">{previous.title}</span>
            </a>
          )}
        </li>
        <li className="sm:text-right">
          {next && (
            <a href={next.url} rel="next" className="block no-underline">
              <span className="block text-sm text-muted">{t("post.next")} →</span>
              <span className="text-fg">{next.title}</span>
            </a>
          )}
        </li>
      </ul>
    </nav>
  );
}
