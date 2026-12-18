import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Locale } from "../../i18n/locales.ts";
import { LanguageSelector } from "./LanguageSelector.tsx";
import { ThemeToggle } from "./ThemeToggle.tsx";

export async function Header({
  locale,
  isNotFound = false,
}: {
  locale: Locale;
  isNotFound?: boolean;
}) {
  const t = await getTranslations({ locale });
  const links = [
    { href: `/${locale}`, label: t("nav.home") },
    { href: `/${locale}/blog`, label: t("nav.blog") },
    { href: `/${locale}/about`, label: t("nav.about") },
  ];

  return (
    <header
      data-print="hide"
      className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-5 py-6"
    >
      <nav aria-label={t("nav.label")}>
        <ul className="flex flex-wrap items-center gap-4 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-fg no-underline hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-2">
        <LanguageSelector current={locale} label={t("language.label")} toHome={isNotFound} />
        <ThemeToggle
          labels={{
            toggle: t("theme.toggle"),
            toDark: t("theme.toDark"),
            toLight: t("theme.toLight"),
          }}
        />
      </div>
    </header>
  );
}
