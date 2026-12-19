import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PostBody } from "../../../../components/blog/PostBody.tsx";
import { PostHeader } from "../../../../components/blog/PostHeader.tsx";
import { PostNav } from "../../../../components/blog/PostNav.tsx";
import { isLocale, type Locale } from "../../../../i18n/locales.ts";
import {
  getNeighbors,
  getPost,
  getPostSlugs,
  getTags,
  tagLabel,
} from "../../../../lib/blog/load.ts";
import { buildPageMetadata } from "../../../../lib/seo/metadata.ts";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Every post page is prerendered; unknown slugs are 404 (FR-033).
export const dynamicParams = false;

export function generateStaticParams() {
  return getPostSlugs().map((slug) => ({ slug }));
}

async function resolve(params: Props["params"]): Promise<{ locale: Locale; slug: string }> {
  const { locale, slug } = await params;
  return { locale: isLocale(locale) ? locale : "pt", slug };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await resolve(params);
  const post = getPost(locale, slug);
  if (!post) return {};
  const t = await getTranslations({ locale });
  const tags = getTags();
  return buildPageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: t("meta.post.title", { title: post.title }),
    description: post.summary,
    article: { publishedTime: post.date, tags: post.tags.map((id) => tagLabel(tags, id, locale)) },
  });
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await resolve(params);
  setRequestLocale(locale);
  const post = getPost(locale, slug);
  if (!post) notFound();
  const t = await getTranslations({ locale });
  const { previous, next } = getNeighbors(locale, slug);
  return (
    <article data-post={post.slug}>
      <PostHeader post={post} tags={getTags()} locale={locale} />
      <div className="mt-10">
        <PostBody body={post.body} anchorLabel={t("post.anchor")} />
      </div>
      <PostNav previous={previous} next={next} locale={locale} />
    </article>
  );
}
