import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CvDocument } from "../../../components/cv/CvDocument.tsx";
import { isLocale, type Locale } from "../../../i18n/locales.ts";
import { getAbout, getCv, getProfile, getProfileShared } from "../../../lib/content/load.ts";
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
    path: "/about",
    title: t("meta.about.title"),
    description: t("meta.about.description"),
  });
}

export default async function AboutPage({ params }: Props) {
  const locale = await resolve(params);
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const about = getAbout(locale);
  const pdfName = `Italo-Batista-CV-${locale.toUpperCase()}.pdf`;

  return (
    <div className="pt-10">
      {/* Screen only: never printed nor in the PDF (FR-016, FR-018). */}
      <section data-print="hide" data-testid="about-me" aria-labelledby="about-heading">
        <h1 id="about-heading" className="text-3xl font-semibold tracking-tight">
          {t("about.heading")}
        </h1>
        {about.paragraphs.map((p, i) => (
          <p key={i} className="mt-4 leading-relaxed">
            {p}
          </p>
        ))}
      </section>

      <section aria-label={t("about.cvHeading")} className="mt-12 print:mt-0">
        <p data-print="hide" className="mb-6">
          <a href={`/cv-${locale}.pdf`} download={pdfName} data-testid="cv-download">
            {t("about.download")}
          </a>
        </p>
        <CvDocument
          locale={locale}
          cv={getCv(locale)}
          profile={getProfile(locale)}
          shared={getProfileShared()}
          labels={{
            summary: t("cv.summary"),
            experience: t("cv.experience"),
            education: t("cv.education"),
            skills: t("cv.skills"),
            languages: t("cv.languages"),
            present: t("cv.present"),
            volunteer: t("cv.volunteer"),
          }}
        />
      </section>
    </div>
  );
}
