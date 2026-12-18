import { expect, test } from "@playwright/test";

const selector = (page: import("@playwright/test").Page, code: "pt" | "en") =>
  page.locator(`header a[data-locale="${code}"]`);

test.describe("language selector (FR-002, FR-003, FR-003a, FR-004)", () => {
  for (const path of ["", "/about", "/blog"]) {
    test(`/pt${path} → /en${path} and saves the choice`, async ({ page }) => {
      await page.goto(`/pt${path}`);
      await expect(selector(page, "pt")).toHaveAttribute("aria-current", "true");
      await selector(page, "en").click();
      await expect(page).toHaveURL(new RegExp(`/en${path}$`));
      expect(await page.evaluate(() => localStorage.getItem("island:locale"))).toBe("en");
      await expect(selector(page, "en")).toHaveAttribute("aria-current", "true");
    });
  }

  test("keeps query string and anchor", async ({ page }) => {
    await page.goto("/pt/about?ref=x#cv-skills");
    await selector(page, "en").click();
    await expect(page).toHaveURL(/\/en\/about\?ref=x#cv-skills$/);
  });

  test("has an accessible name, per-option lang and works by keyboard", async ({ page }) => {
    await page.goto("/pt/about");
    const nav = page.getByRole("navigation", { name: "Idioma" });
    await expect(nav).toBeVisible();
    await expect(selector(page, "en")).toHaveAttribute("lang", "en");
    await expect(selector(page, "pt")).toHaveAttribute("lang", "pt-BR");
    await selector(page, "en").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/en\/about$/);
  });

  test("visiting an /en URL directly does not change the saved value", async ({ page }) => {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem("island:locale", "pt");
        sessionStorage.setItem("seeded", "1");
      }
    });
    await page.goto("/en/about");
    expect(await page.evaluate(() => localStorage.getItem("island:locale"))).toBe("pt");
  });

  test("on the 404 page switching opens the other Home", async ({ page }) => {
    await page.goto("/pt/unknown");
    await expect(selector(page, "en")).toHaveAttribute("href", "/en");
    await selector(page, "en").click();
    await expect(page).toHaveURL(/\/en$/);
  });

  test("trailing slash redirects to the canonical form", async ({ page }) => {
    await page.goto("/pt/about/");
    await expect(page).toHaveURL(/\/pt\/about$/);
  });
});
