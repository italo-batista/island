import { getTranslations } from "next-intl/server";
import { SITE_URL } from "../../../config/site.ts";
import { htmlLang, isLocale, locales } from "../../../i18n/locales.ts";
import { getPublishedPosts, getTags, tagLabel } from "../../../lib/blog/load.ts";
import { buildRss, postBodyToHtml } from "../../../lib/blog/rss.ts";

// Prerendered at build time and served by the CDN; no function runs per request (FR-027, FR-033).
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "pt";
  const t = await getTranslations({ locale });
  const tags = getTags();
  const posts = getPublishedPosts(locale); // never drafts, in any environment
  const xml = buildRss(
    {
      title: `${t("meta.siteName")} — Blog`,
      link: `${SITE_URL}/${locale}/blog`,
      description: t("meta.blog.description"),
      language: htmlLang[locale],
      selfUrl: `${SITE_URL}/${locale}/rss.xml`,
    },
    posts.map((p) => ({
      title: p.title,
      link: `${SITE_URL}${p.url}`,
      date: p.date,
      description: p.summary,
      html: postBodyToHtml(p.body, SITE_URL, `${SITE_URL}${p.url}`),
      categories: p.tags.map((id) => tagLabel(tags, id, locale)),
    })),
  );
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
