// Date and number formatting for the page language (FR-010, FR-019).
import { htmlLang, type Locale } from "../../i18n/locales.ts";

/** "18 de dezembro de 2026" / "December 18, 2026" from YYYY-MM-DD, independent of the build time zone. */
export function formatPostDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(htmlLang[locale], { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** "março" / "March" for month 1–12. */
export function monthName(month: number, locale: Locale): string {
  return new Intl.DateTimeFormat(htmlLang[locale], { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, month - 1, 1)),
  );
}
