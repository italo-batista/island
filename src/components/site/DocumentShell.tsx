import { Analytics } from "@vercel/analytics/next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { htmlLang, type Locale } from "../../i18n/locales.ts";
import { isVercel } from "../../lib/blog/env.ts";
import { sans } from "../../styles/fonts.ts";
import "../../styles/globals.css";
import "../../styles/print.css";
import { Footer } from "./Footer.tsx";
import { Header } from "./Header.tsx";
import { ThemeProvider } from "./ThemeProvider.tsx";

/**
 * The full HTML document shared by the locale pages and the 404 page, which sits outside the
 * [locale] layout (FR-001, FR-007, FR-008).
 */
export async function DocumentShell({
  locale,
  children,
  isNotFound = false,
}: {
  locale: Locale;
  children: ReactNode;
  isNotFound?: boolean;
}) {
  const t = await getTranslations({ locale });
  return (
    <html lang={htmlLang[locale]} className={sans.variable} suppressHydrationWarning>
      <body className="min-h-screen">
        <ThemeProvider>
          <a
            href="#main"
            data-print="hide"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-bg focus:px-3 focus:py-2"
          >
            {t("nav.skip")}
          </a>
          <Header locale={locale} isNotFound={isNotFound} />
          <main id="main" className="mx-auto max-w-2xl px-5">
            {children}
          </main>
          <Footer locale={locale} />
        </ThemeProvider>
        {/* Cookie-free page views on Vercel builds only; absent locally and in CI (FR-029, FR-030). */}
        {isVercel() && <Analytics />}
      </body>
    </html>
  );
}
