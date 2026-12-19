import { expect, test } from "@playwright/test";

const PUBLISHED = 8; // fixtures; the draft is never in a feed

test.describe("RSS feeds (US5, FR-027, FR-028)", () => {
  for (const locale of ["pt", "en"] as const) {
    test(`/${locale}/rss.xml has every published post with full content`, async ({ request }) => {
      const response = await request.get(`/${locale}/rss.xml`);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/rss+xml");
      const xml = await response.text();
      expect(xml.match(/<item>/g)).toHaveLength(PUBLISHED);
      expect(xml).not.toContain("rascunho-de-teste");
      expect(xml).toContain(`/${locale}/blog/codigo-e-imagem</link>`);
      expect(xml).toMatch(/<content:encoded><!\[CDATA\[<p>/);
      expect(xml).toContain('src="https://');
      expect(xml.indexOf("titulo-longo")).toBeLessThan(xml.indexOf("primeiros-passos"));
    });

    test(`pages in ${locale} advertise the ${locale} feed`, async ({ page }) => {
      for (const path of ["", "/about", "/blog", "/blog/codigo-e-imagem"]) {
        await page.goto(`/${locale}${path}`);
        await expect(
          page.locator('link[rel="alternate"][type="application/rss+xml"]'),
        ).toHaveAttribute("href", new RegExp(`/${locale}/rss\\.xml$`));
      }
      await page.goto(`/${locale}/blog`);
      await expect(page.locator("[data-rss-link]")).toHaveAttribute("href", `/${locale}/rss.xml`);
    });
  }
});
