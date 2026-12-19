import { expect, test } from "@playwright/test";

// Fixtures: 8 published posts, 4 in 2026 (months 9, 5×2, 2) and 4 in 2025 (11, 7, 3×2); one draft.
test.describe("Blog archive listing (US2, FR-008–FR-010, FR-016)", () => {
  test("groups by year and month with counts, newest first", async ({ page }) => {
    await page.goto("/pt/blog");
    const years = page.locator("[data-archive] section[data-year]");
    await expect(years).toHaveCount(2);
    await expect(years.nth(0)).toHaveAttribute("data-year", "2026");
    await expect(years.nth(0).locator("h2")).toHaveText("2026 (4)");
    await expect(years.nth(1).locator("h2")).toHaveText("2025 (4)");
    const months = years.nth(0).locator("section[data-month]");
    expect(await months.evaluateAll((ms) => ms.map((m) => m.getAttribute("data-month")))).toEqual([
      "2026-09",
      "2026-05",
      "2026-02",
    ]);
    await expect(months.nth(1).locator("h3")).toHaveText(/maio \(2\)/i);
    const slugs = await page
      .locator("[data-archive] article")
      .evaluateAll((as) => as.map((a) => a.getAttribute("data-slug")));
    expect(slugs.slice(0, 3)).toEqual(["titulo-longo", "alfa-no-mesmo-dia", "beta-no-mesmo-dia"]);
    expect(slugs).not.toContain("rascunho-de-teste");
  });

  test("each line shows date, reading time, tags and summary, and opens the post", async ({
    page,
  }) => {
    await page.goto("/en/blog");
    const line = page.locator('article[data-slug="codigo-e-imagem"]');
    await expect(line.locator("time")).toHaveText("February 1, 2026");
    await expect(line).toContainText("min read");
    await expect(line).toContainText("#Engineering");
    await expect(line).toContainText("Test summary of code and image.");
    await expect(line.locator("a")).toHaveCount(1);
    await line.locator("a").click();
    await expect(page).toHaveURL(/\/en\/blog\/codigo-e-imagem$/);
  });

  test("without JavaScript the full list appears in the default order", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/pt/blog?tag=leitura&order=oldest");
    await expect(page.locator("[data-archive] article")).toHaveCount(8);
    await expect(page.locator("[data-archive] article").first()).toHaveAttribute(
      "data-slug",
      "titulo-longo",
    );
    await context.close();
  });

  test("long titles wrap on a 320 px screen", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
    const page = await context.newPage();
    await page.goto("/pt/blog");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    await context.close();
  });

  test("with posts, the no-posts message is absent", async ({ page }) => {
    await page.goto("/pt/blog");
    await expect(page.locator("[data-no-posts]")).toHaveCount(0);
  });
});
