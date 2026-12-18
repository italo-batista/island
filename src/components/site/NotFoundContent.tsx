import Link from "next/link";
import { getTranslations } from "next-intl/server";

/** 404 content, always in Portuguese with a link to /pt (FR-007). */
export async function NotFoundContent() {
  const t = await getTranslations({ locale: "pt" });
  return (
    <section className="pt-10">
      <h1 className="text-3xl font-semibold tracking-tight">{t("notFound.heading")}</h1>
      <p className="mt-4 text-muted">{t("notFound.text")}</p>
      <p className="mt-6">
        <Link href="/pt">{t("notFound.home")}</Link>
      </p>
    </section>
  );
}
