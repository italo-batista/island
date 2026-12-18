import { getRequestConfig } from "next-intl/server";
import type { Messages } from "../lib/content/schemas.ts";
import { defaultLocale, isLocale } from "./locales.ts";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : defaultLocale;
  const messages = (await import(`../../messages/${locale}.json`)).default as Messages;
  return { locale, messages };
});
