import { describe, expect, it } from "vitest";
import { PRODUCTION_URL, resolveSiteUrl } from "../../src/config/site.ts";

describe("resolveSiteUrl", () => {
  it("falls back to the production domain", () => {
    expect(resolveSiteUrl({})).toBe("https://italohmb.dev");
    expect(PRODUCTION_URL).toBe("https://italohmb.dev");
  });

  it("uses NEXT_PUBLIC_SITE_URL when set, without trailing slash", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://example.com/" })).toBe(
      "https://example.com",
    );
  });

  it("uses the Vercel branch URL on previews", () => {
    expect(
      resolveSiteUrl({ VERCEL_ENV: "preview", VERCEL_BRANCH_URL: "island-git-x.vercel.app" }),
    ).toBe("https://island-git-x.vercel.app");
  });

  it("prefers the explicit URL over the preview URL", () => {
    expect(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://italohmb.dev",
        VERCEL_ENV: "preview",
        VERCEL_BRANCH_URL: "x.vercel.app",
      }),
    ).toBe("https://italohmb.dev");
  });

  it("ignores the branch URL outside previews", () => {
    expect(resolveSiteUrl({ VERCEL_ENV: "production", VERCEL_BRANCH_URL: "x.vercel.app" })).toBe(
      PRODUCTION_URL,
    );
  });
});
