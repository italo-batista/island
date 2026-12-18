import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeProvider } from "../../components/site/ThemeProvider.tsx";
import { SITE_URL } from "../../config/site.ts";
import { LOCALE_STORAGE_KEY } from "../../i18n/locales.ts";
import ptMessages from "../../../messages/pt.json";
import { sans } from "../../styles/fonts.ts";
import "../../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: ptMessages.meta.root.title,
  description: ptMessages.meta.root.description,
  robots: { index: false, follow: true },
  alternates: { canonical: `${SITE_URL}/pt` },
};

// Runs in <head> before the body is parsed: hide the body, read the saved language (only
// "pt" or "en" are valid) and replace the URL. Never reads Accept-Language (FR-005, FR-005a).
const redirectScript = `(function(){var d=document.documentElement;d.classList.add("redirecting");var l="pt";try{var s=window.localStorage.getItem(${JSON.stringify(
  LOCALE_STORAGE_KEY,
)});if(s==="pt"||s==="en")l=s;}catch(e){}window.location.replace("/"+l);})();`;

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
      </head>
      <body className="min-h-screen">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
