import type { Locale } from "../../i18n/locales.ts";

const MONTHS: Record<Locale, string[]> = {
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

/** "2020-02" → "Fev 2020" / "Feb 2020". */
export function formatYearMonth(value: string, locale: Locale): string {
  const [year, month] = value.split("-");
  return `${MONTHS[locale][Number(month) - 1]} ${year}`;
}

/** "Fev 2020 – Fev 2026", or "Fev 2020 – Atual" when there is no end. */
export function formatPeriod(
  start: string,
  end: string | null,
  locale: Locale,
  present: string,
): string {
  return `${formatYearMonth(start, locale)} – ${end ? formatYearMonth(end, locale) : present}`;
}
