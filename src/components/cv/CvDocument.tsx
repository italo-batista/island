import type { Locale } from "../../i18n/locales.ts";
import type { Cv, ProfileLocale, ProfileShared } from "../../lib/content/schemas.ts";
import { formatPeriod } from "./format.ts";

export type CvLabels = {
  summary: string;
  experience: string;
  education: string;
  skills: string;
  languages: string;
  present: string;
  volunteer: string;
};

type Props = {
  locale: Locale;
  cv: Cv;
  profile: ProfileLocale;
  shared: ProfileShared;
  labels: CvLabels;
};

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-6">
      <h3 id={id} className="cv-section-heading text-sm font-bold uppercase tracking-wide">
        {title}
      </h3>
      <div className="mt-2 pl-4 print:pl-6">{children}</div>
    </section>
  );
}

/**
 * The CV, shared by the About page and the PDF. Layout follows the owner's CV PDF (FR-016a).
 * Every file in this folder is an input of the PDF freshness hash (FR-027).
 */
export function CvDocument({ locale, cv, profile, shared, labels }: Props) {
  return (
    <article className="cv" data-testid="cv">
      <header>
        <h2 className="cv-name text-2xl font-normal [font-variant:small-caps]">{shared.name}</h2>
        <div className="pl-4 text-sm text-muted print:pl-6">
          <p>{profile.location}</p>
          <p className="cv-contact">
            {shared.links.map((link, i) => (
              <span key={link.url}>
                {i > 0 && <span aria-hidden="true"> | </span>}
                <a href={link.url}>{link.label}</a>
              </span>
            ))}
          </p>
        </div>
      </header>

      <Section id="cv-summary" title={labels.summary}>
        <p className="cv-line text-justify">{cv.summary}</p>
      </Section>

      <Section id="cv-experience" title={labels.experience}>
        {cv.experience.map((exp) => (
          <div key={`${exp.organization}-${exp.start}`} className="cv-entry mb-4">
            <div className="cv-entry-head">
              <p className="font-bold">
                {exp.role} — {exp.organization}
                {exp.volunteer ? ` (${labels.volunteer})` : ""}
              </p>
              <p className="text-sm">{formatPeriod(exp.start, exp.end, locale, labels.present)}</p>
            </div>
            <ul className="cv-highlights mt-1 list-disc space-y-1 pl-6">
              {exp.highlights.map((h, i) => (
                <li key={i}>
                  {h.title && (
                    <strong>
                      {h.title}
                      {h.period ? ` (${h.period})` : ""}:
                    </strong>
                  )}
                  {h.title ? " " : ""}
                  {h.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Section>

      <Section id="cv-education" title={labels.education}>
        {cv.education.map((ed) => (
          <p key={`${ed.institution}-${ed.year}`} className="cv-line">
            <strong>{ed.degree}</strong> — {ed.institution} ({ed.year})
            {ed.details ? `. ${ed.details}` : ""}
          </p>
        ))}
      </Section>

      <Section id="cv-skills" title={labels.skills}>
        {cv.skills.map((group) => (
          <p key={group.group} className="cv-line">
            <strong>{group.group}:</strong> {group.items.join(", ")}
          </p>
        ))}
      </Section>

      <Section id="cv-languages" title={labels.languages}>
        {cv.languages.map((lang) => (
          <p key={lang.language} className="cv-line">
            <strong>{lang.language}:</strong> {lang.proficiency}
          </p>
        ))}
      </Section>
    </article>
  );
}
