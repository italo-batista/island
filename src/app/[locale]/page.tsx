import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RecentPosts } from "../../components/blog/RecentPosts.tsx";
import { ContactLinks } from "../../components/site/ContactLinks.tsx";
import { isLocale, type Locale } from "../../i18n/locales.ts";
import { getPosts } from "../../lib/blog/load.ts";
import { getProfile, getProfileShared } from "../../lib/content/load.ts";
import { buildPageMetadata } from "../../lib/seo/metadata.ts";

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
    path: "",
    title: t("meta.home.title"),
    description: t("meta.home.description"),
  });
}

export default async function HomePage({ params }: Props) {
  const locale = await resolve(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const shared = getProfileShared();
  const profile = getProfile(locale);

  return (
    <section className="pt-10">
      <h1 className="text-3xl font-semibold tracking-tight">{shared.name}</h1>
      <p className="mt-2 text-lg text-muted">{profile.role}</p>
      <p className="mt-6 leading-relaxed">{profile.intro}</p>
      <div className="mt-8">
        <ContactLinks links={shared.links} label={t("home.linksLabel")} />
      </div>
      <RecentPosts posts={getPosts(locale)} locale={locale} />
    </section>
  );
}
