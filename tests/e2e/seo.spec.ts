import { expect, test } from "@playwright/test";

const SITE = /^https?:\/\/[^/]+/;

test.describe("SEO metadata (FR-023, FR-024)", () => {
  for (const locale of ["pt", "en"] as const) {
    for (const path of ["", "/about", "/blog"]) {
      test(`/${locale}${path}`, async ({ page }) => {
        await page.goto(`/${locale}${path}`);
        await expect(page.locator("html")).toHaveAttribute(
          "lang",
          locale === "pt" ? "pt-BR" : "en",
        );
        await expect(page).toHaveTitle(/Ítalo Batista/);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{20,}/);
        const href = (sel: string) => page.locator(sel).getAttribute("href");
        expect((await href('link[rel="canonical"]'))?.replace(SITE, "")).toBe(`/${locale}${path}`);
        expect((await href('link[hreflang="pt-BR"]'))?.replace(SITE, "")).toBe(`/pt${path}`);
        expect((await href('link[hreflang="en"]'))?.replace(SITE, "")).toBe(`/en${path}`);
        expect((await href('link[hreflang="x-default"]'))?.replace(SITE, "")).toBe(`/pt${path}`);
      });
    }
  }

  for (const locale of ["pt", "en"] as const) {
    test(`post page /${locale}/blog/codigo-e-imagem (Spec 002 FR-022, FR-028)`, async ({
      page,
    }) => {
      const path = "/blog/codigo-e-imagem";
      await page.goto(`/${locale}${path}`);
      const href = (sel: string) => page.locator(sel).getAttribute("href");
      expect((await href('link[rel="canonical"]'))?.replace(SITE, "")).toBe(`/${locale}${path}`);
      expect((await href('link[hreflang="pt-BR"]'))?.replace(SITE, "")).toBe(`/pt${path}`);
      expect((await href('link[hreflang="en"]'))?.replace(SITE, "")).toBe(`/en${path}`);
      expect((await href('link[hreflang="x-default"]'))?.replace(SITE, "")).toBe(`/pt${path}`);
      const meta = (sel: string) => page.locator(sel).getAttribute("content");
      expect(await meta('meta[property="og:type"]')).toBe("article");
      expect(await meta('meta[property="article:published_time"]')).toContain("2026-02-01");
      expect(await meta('meta[name="twitter:card"]')).toBe("summary");
      await expect(page).toHaveTitle(/^(Código e imagem|Code and image) — Ítalo Batista$/);
      expect(
        (await href('link[rel="alternate"][type="application/rss+xml"]'))?.replace(SITE, ""),
      ).toBe(`/${locale}/rss.xml`);
    });
  }

  for (const url of ["/pt/unknown"]) {
    test(`${url} has no alternates`, async ({ page }) => {
      await page.goto(url);
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
    });
  }

  test("/ has no alternates", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
    await context.close();
  });
});
