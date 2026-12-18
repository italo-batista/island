import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./locales.ts";

// No middleware/proxy: every route is prerendered (research.md R2). The locale always comes
// from the URL prefix.
export const routing = defineRouting({ locales, defaultLocale, localePrefix: "always" });
