"use client";

import { usePathname } from "next/navigation";
import {
  htmlLang,
  LOCALE_STORAGE_KEY,
  localeNames,
  locales,
  type Locale,
} from "../../i18n/locales.ts";
import { swapLocale } from "../../i18n/path.ts";

type Props = {
  current: Locale;
  label: string;
  /** On the 404 page, switching goes to the other language's Home (FR-003). */
  toHome?: boolean;
};

export function LanguageSelector({ current, label, toHome = false }: Props) {
  const pathname = usePathname() ?? `/${current}`;

  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-1 text-sm">
        {locales.map((locale) => {
          const href = toHome ? `/${locale}` : swapLocale(pathname, locale);
          const active = locale === current;
          return (
            <li key={locale}>
              <a
                href={href}
                lang={htmlLang[locale]}
                hrefLang={htmlLang[locale]}
                aria-label={`${locale.toUpperCase()} — ${localeNames[locale]}`}
                aria-current={active ? "true" : undefined}
                data-locale={locale}
                onClick={(event) => {
                  // Only an explicit choice saves the language (FR-004).
                  try {
                    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
                  } catch {
                    // Storage blocked: the switch still works for this view.
                  }
                  if (!toHome) {
                    event.preventDefault();
                    window.location.assign(href + window.location.search + window.location.hash);
                  }
                }}
                className={
                  active
                    ? "rounded px-1.5 py-1 font-semibold text-fg no-underline"
                    : "rounded px-1.5 py-1 text-muted no-underline hover:text-fg"
                }
              >
                {locale.toUpperCase()}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
