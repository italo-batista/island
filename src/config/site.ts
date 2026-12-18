export const PRODUCTION_URL = "https://italohmb.dev";

type Env = Record<string, string | undefined>;

/**
 * Single place for the site's absolute URL (FR-024a).
 * Order: explicit NEXT_PUBLIC_SITE_URL, then the Vercel preview branch URL, then production.
 */
export function resolveSiteUrl(env: Env = process.env): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  if (env.VERCEL_ENV === "preview" && env.VERCEL_BRANCH_URL) {
    return `https://${env.VERCEL_BRANCH_URL}`;
  }
  return PRODUCTION_URL;
}

export const SITE_URL = resolveSiteUrl();
