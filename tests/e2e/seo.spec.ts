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
