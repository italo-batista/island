import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { isLocale, type Locale } from "../../../i18n/locales.ts";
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

/** "Coming soon" until Spec 002 (FR-006). */
export default async function BlogPage({ params }: Props) {
  const locale = await resolve(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  return (
    <section className="pt-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t("blog.heading")}</h1>
      <p className="mt-4 text-muted" data-testid="coming-soon">
        {t("blog.comingSoon")}
      </p>
    </section>
  );
}
