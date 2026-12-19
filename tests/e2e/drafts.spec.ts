import { expect, test } from "@playwright/test";

const DRAFT = "rascunho-de-teste";

// The e2e build is a production build: drafts appear nowhere (FR-006).
test.describe("drafts in production (US3, FR-006)", () => {
  test("absent from listing, Home, feeds and previous/next; URL is 404", async ({
    page,
    request,
  }) => {
    await page.goto("/pt/blog");
    await expect(page.locator(`[data-slug="${DRAFT}"]`)).toHaveCount(0);
    await expect(page.locator("[data-draft]")).toHaveCount(0);
    await page.goto("/pt");
    await expect(page.locator(`[data-slug="${DRAFT}"]`)).toHaveCount(0);
    for (const locale of ["pt", "en"]) {
      expect(await (await request.get(`/${locale}/rss.xml`)).text()).not.toContain(DRAFT);
    }
    await page.goto("/pt/blog/titulo-longo");
    await expect(page.locator('a[rel="next"]')).toHaveCount(0);
    expect((await request.get(`/pt/blog/${DRAFT}`)).status()).toBe(404);
    expect((await request.get(`/en/blog/${DRAFT}`)).status()).toBe(404);
  });
});
