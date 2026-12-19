import { expect, test } from "@playwright/test";

// Fixtures newest first: titulo-longo, alfa, beta, codigo-e-imagem, notas-de-leitura, …
test.describe("Home recent posts (US4, FR-026)", () => {
  for (const locale of ["pt", "en"] as const) {
    test(`/${locale} lists the five newest posts and links to the Blog`, async ({ page }) => {
      await page.goto(`/${locale}`);
      const items = page.locator("[data-recent-posts] li");
      expect(await items.evaluateAll((li) => li.map((l) => l.getAttribute("data-slug")))).toEqual([
        "titulo-longo",
        "alfa-no-mesmo-dia",
        "beta-no-mesmo-dia",
        "codigo-e-imagem",
        "notas-de-leitura",
      ]);
      await expect(items.nth(3).locator("time")).toHaveAttribute("datetime", "2026-02-01");
      await expect(page.locator("[data-all-posts]")).toHaveAttribute("href", `/${locale}/blog`);
      await items.nth(3).locator("a").click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/blog/codigo-e-imagem$`));
    });
  }
});
