import { getTranslations } from "next-intl/server";
import type { Locale } from "../../i18n/locales.ts";
import { formatPostDate } from "../../lib/blog/format.ts";
import type { Post } from "../../lib/blog/load.ts";

export const RECENT_POSTS = 5;

/** Home: the newest posts of the page language; nothing when there are none (FR-026). */
export async function RecentPosts({ posts, locale }: { posts: Post[]; locale: Locale }) {
  if (posts.length === 0) return null;
  const t = await getTranslations({ locale });
  return (
    <section aria-labelledby="recent-posts" className="mt-12" data-recent-posts>
      <h2 id="recent-posts" className="text-xl font-semibold tracking-tight">
        {t("home.recent")}
      </h2>
      <ul className="mt-4 space-y-3">
        {posts.slice(0, RECENT_POSTS).map((p) => (
          <li key={p.slug} data-slug={p.slug}>
            <a href={p.url} className="text-fg">
              {p.title}
            </a>
            <span className="block text-sm text-muted">
              <time dateTime={p.date}>{formatPostDate(p.date, locale)}</time>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">
        <a href={`/${locale}/blog`} data-all-posts>
          {t("home.allPosts")} →
        </a>
      </p>
    </section>
  );
}
