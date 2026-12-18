import Link from "next/link";
import ptMessages from "../../../messages/pt.json";

/** Shown only without JavaScript; with JavaScript the head script redirects first (FR-005a). */
export default function RootPage() {
  const t = ptMessages.root;
  return (
    <main className="mx-auto max-w-2xl px-5 pt-16">
      <h1 className="text-2xl font-semibold">{ptMessages.meta.siteName}</h1>
      <p className="mt-4">{t.text}</p>
      <ul className="mt-4 space-y-2">
        <li>
          <Link href="/pt" hrefLang="pt-BR" lang="pt-BR" data-testid="root-pt">
            {t.pt}
          </Link>
        </li>
        <li>
          <Link href="/en" hrefLang="en" lang="en" data-testid="root-en">
            {t.en}
          </Link>
        </li>
      </ul>
    </main>
  );
}
