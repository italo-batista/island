import { getTranslations } from "next-intl/server";
import type { Locale } from "../../i18n/locales.ts";
import { getProfileShared } from "../../lib/content/load.ts";
import { ContactLinks } from "./ContactLinks.tsx";

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  const profile = getProfileShared();
  return (
    <footer
      data-print="hide"
      className="mx-auto mt-16 max-w-2xl border-t border-border px-5 py-8 text-muted"
    >
      <ContactLinks links={profile.links} label={t("footer.contactLabel")} />
    </footer>
  );
}
