import type { Metadata } from "next";
import { SITE_URL } from "../../config/site.ts";
import { htmlLang, type Locale } from "../../i18n/locales.ts";
import { isPreview } from "../blog/env.ts";

type Input = {
  locale: Locale;
  /** Path after the locale prefix: "" for Home, "/about", "/blog". */
  path: string;
  title: string;
  description: string;
  siteUrl?: string;
  /** Post pages (FR-022): Open Graph article fields. */
  article?: { publishedTime: string; tags: string[] };
  /** Defaults to "is this a Vercel preview build" (FR-006a: previews are not indexed). */
  noindex?: boolean;
};

/**
 * Canonical + hreflang alternates with x-default → PT (Spec 001 FR-023, FR-024, FR-024a), RSS autodiscovery for
 * the page language and Twitter card (Spec 002 FR-022, FR-028).
 */
export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  siteUrl = SITE_URL,
  article,
  noindex = isPreview(),
}: Input): Metadata {
  const url = (l: Locale) => `${siteUrl}/${l}${path}`;
  const ogLocale = htmlLang[locale].replace("-", "_");
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical: url(locale),
      languages: { [htmlLang.pt]: url("pt"), [htmlLang.en]: url("en"), "x-default": url("pt") },
      types: {
        "application/rss+xml": [
          { url: `${siteUrl}/${locale}/rss.xml`, title: "RSS — Ítalo Batista" },
        ],
      },
    },
    openGraph: article
      ? {
          title,
          description,
          url: url(locale),
          locale: ogLocale,
          type: "article",
          publishedTime: article.publishedTime,
          tags: article.tags,
        }
      : { title, description, url: url(locale), locale: ogLocale, type: "website" },
    twitter: { card: "summary", title, description },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
