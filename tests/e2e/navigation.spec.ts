import { expect, test } from "@playwright/test";

test.describe("navigation, Home, Blog, 404 (FR-001, FR-006, FR-007, FR-013, FR-014)", () => {
  for (const locale of ["pt", "en"] as const) {
    test(`header links work in ${locale}`, async ({ page }) => {
      await page.goto(`/${locale}`);
      const nav = page.locator("header nav").first();
      const hrefs = await nav
        .locator("a")
        .evaluateAll((as) => as.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual([`/${locale}`, `/${locale}/blog`, `/${locale}/about`]);
      await nav.locator(`a[href="/${locale}/about"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/about$`));
      await page.locator(`header a[href="/${locale}/blog"]`).click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Blog");
    });
  }

  test("Home shows name, role and intro; contact links only in the footer", async ({ page }) => {
    await page.goto("/pt");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Ítalo Héctor de Medeiros Batista",
    );
    await expect(page.getByText("Engenheiro de Dados Sênior").first()).toBeVisible();
    const main = page.locator("main");
    await expect(main.locator('a[href^="mailto:"]')).toHaveCount(0);
    const footer = page.locator("footer");
    await expect(footer.locator('a[href="mailto:contato@italohmb.dev"]')).toBeVisible();
    await expect(footer.locator('a[href*="linkedin.com/in/italo-batista"]')).toBeVisible();
  });

  for (const url of ["/fr/about", "/pt/unknown"]) {
    test(`${url} responds 404 with the PT not-found page`, async ({ page }) => {
      const response = await page.goto(url);
      expect(response?.status()).toBe(404);
      await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
      await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
      await expect(
        page.locator("main").getByRole("link", { name: "Voltar para o início" }),
      ).toHaveAttribute("href", "/pt");
      await expect(page.locator("header")).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    });
  }
});
