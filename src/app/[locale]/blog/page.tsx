import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { ArchiveList } from "../../../components/blog/ArchiveList.tsx";
import { BlogFilters } from "../../../components/blog/BlogFilters.tsx";
import { isLocale, type Locale } from "../../../i18n/locales.ts";
import { groupArchive, type IndexEntry } from "../../../lib/blog/archive.ts";
import { getPosts, getTags, tagLabel } from "../../../lib/blog/load.ts";
import { buildPageMetadata } from "../../../lib/seo/metadata.ts";

type Props = { params: Promise<{ locale: string }> };

async function resolve(params: Props["params"]): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : "pt";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolve(params);
  const t = await getTranslations({ locale });
  return buildPageMetadata({
    locale,
    path: "/blog",
    title: t("meta.blog.title"),
    description: t("meta.blog.description"),
  });
}

/** Archive listing (FR-008–FR-018): static HTML with the full list; filters apply in the browser. */
export default async function BlogPage({ params }: Props) {
  const locale = await resolve(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const tags = getTags();
  const posts = getPosts(locale);

  // Listing index (data-model.md Listing index entry), passed to the browser in the page payload.
  const index: IndexEntry[] = posts.map((p) => ({
    slug: p.slug,
    url: p.url,
    title: p.title,
    date: p.date,
    year: p.year,
    month: p.month,
    readingMinutes: p.readingMinutes,
    tags: p.tags.map((id) => ({ id, label: tagLabel(tags, id, locale) })),
    summary: p.summary,
    isDraft: p.isDraft,
  }));
  const usedTags = [...new Set(posts.flatMap((p) => p.tags))]
    .map((id) => ({ id, label: tagLabel(tags, id, locale) }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));
  const entryLabels = {
    readingTime: t.raw("post.readingTime") as string,
    draft: t("post.draft"),
    tags: t("post.tags"),
  };

  return (
    <section className="pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{t("blog.heading")}</h1>
        <a href={`/${locale}/rss.xml`} className="text-sm" data-rss-link>
          {t("blog.rss")}
        </a>
      </div>
      {index.length === 0 ? (
        <p data-no-posts className="mt-6 text-muted">
          {t("blog.noPosts")}
        </p>
      ) : (
        <Suspense
          fallback={
            <ArchiveList
              years={groupArchive(index, "newest")}
              locale={locale}
              labels={entryLabels}
            />
          }
        >
          <BlogFilters
            index={index}
            tags={usedTags}
            locale={locale}
            entryLabels={entryLabels}
            labels={{
              label: t("blog.filters.label"),
              tags: t("blog.filters.tags"),
              year: t("blog.filters.year"),
              anyYear: t("blog.filters.anyYear"),
              month: t("blog.filters.month"),
              anyMonth: t("blog.filters.anyMonth"),
              order: t("blog.filters.order"),
              newest: t("blog.filters.newest"),
              oldest: t("blog.filters.oldest"),
              clear: t("blog.filters.clear"),
              resultsOne: t.raw("blog.results.one") as string,
              resultsOther: t.raw("blog.results.other") as string,
              empty: t("blog.empty"),
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
