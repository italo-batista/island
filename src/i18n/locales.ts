export const locales = ["pt", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "pt";

/** Value of `<html lang>` and hreflang per locale. */
export const htmlLang: Record<Locale, string> = { pt: "pt-BR", en: "en" };

/** Each language named in its own language (FR-003a). */
export const localeNames: Record<Locale, string> = { pt: "Português", en: "English" };

/** localStorage key written only when the visitor picks a language (FR-004). */
export const LOCALE_STORAGE_KEY = "island:locale";
export const THEME_STORAGE_KEY = "island:theme";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
