import type { Locale } from "./locales.ts";

/**
 * Same page in another locale: swap the `/pt` or `/en` prefix, keep the rest (FR-003).
 * Paths outside the locale tree map to the other locale's Home.
 */
export function swapLocale(pathname: string, to: Locale): string {
  const match = /^\/(pt|en)(\/.*)?$/.exec(pathname);
  if (!match) return `/${to}`;
  const rest = match[2] && match[2] !== "/" ? match[2].replace(/\/+$/, "") : "";
  return `/${to}${rest}`;
}
