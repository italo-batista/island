import type { Metadata } from "next";
import { SITE_URL } from "../../config/site.ts";
import { htmlLang, type Locale } from "../../i18n/locales.ts";

type Input = {
  locale: Locale;
  /** Path after the locale prefix: "" for Home, "/about", "/blog". */
  path: string;
  title: string;
  description: string;
  siteUrl?: string;
};

/** Canonical + hreflang alternates with x-default → PT (FR-023, FR-024, FR-024a). */
export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  siteUrl = SITE_URL,
}: Input): Metadata {
  const url = (l: Locale) => `${siteUrl}/${l}${path}`;
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical: url(locale),
      languages: { [htmlLang.pt]: url("pt"), [htmlLang.en]: url("en"), "x-default": url("pt") },
    },
    openGraph: {
      title,
      description,
      url: url(locale),
      locale: htmlLang[locale].replace("-", "_"),
      type: "website",
    },
  };
}
