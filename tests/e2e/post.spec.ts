import { expect, test } from "@playwright/test";

// Fixture posts (tests/fixtures/posts): newest → oldest published:
// titulo-longo, alfa-no-mesmo-dia, beta-no-mesmo-dia, codigo-e-imagem, …, primeiros-passos.
const RICH = "codigo-e-imagem";

test.describe("post page (US1, FR-019–FR-025)", () => {
  test("shows title, date, reading time, tags and body", async ({ page }) => {
    await page.goto(`/pt/blog/${RICH}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Código e imagem");
    await expect(page.locator("article header time")).toHaveAttribute("datetime", "2026-02-01");
    await expect(page.locator("article header time")).toHaveText("1 de fevereiro de 2026");
    await expect(page.locator("article header")).toContainText("min de leitura");
    await expect(page.locator("[data-tags]").first()).toContainText("#Engenharia");
    await expect(page.locator("[data-post-body] h2").first()).toHaveText(/Um bloco de código/);
    await expect(page.locator("[data-post-body] blockquote")).toBeVisible();
    await expect(page.locator("[data-post-body] img")).toHaveAttribute("alt", /Diagrama/);
  });

  test("code stays highlighted in both themes", async ({ browser }) => {
    for (const scheme of ["light", "dark"] as const) {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      await page.goto(`/en/blog/${RICH}`);
      const token = page
        .locator(
          "[data-post-body] pre code span[style] span[style], [data-post-body] pre code [style]",
        )
        .first();
      const color = await token.evaluate((el) => getComputedStyle(el).color);
      const expected = await token.evaluate(
        (el, s) =>
          getComputedStyle(el)
            .getPropertyValue(s === "dark" ? "--shiki-dark" : "--shiki-light")
            .trim(),
        scheme,
      );
      expect(expected).not.toBe("");
      const toRgb = await page.evaluate((hex) => {
        const d = document.createElement("div");
        d.style.color = hex;
        document.body.appendChild(d);
        const c = getComputedStyle(d).color;
        d.remove();
        return c;
      }, expected);
      expect(color).toBe(toRgb);
      await context.close();
    }
  });

  test("heading anchors link to their section", async ({ page }) => {
    await page.goto(`/pt/blog/${RICH}`);
    const anchor = page.locator("[data-post-body] h2 a.heading-anchor").first();
    await expect(anchor).toHaveAttribute("aria-label", /Link para a seção: Um bloco de código/);
    await anchor.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#um-bloco-de-c/);
  });

  test("language switch opens the same post and keeps query and hash", async ({ page }) => {
    await page.goto(`/pt/blog/${RICH}?ref=x#uma-imagem`);
    await page.locator('header a[data-locale="en"]').click();
    await expect(page).toHaveURL(new RegExp(`/en/blog/${RICH}\\?ref=x#uma-imagem$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Code and image");
  });

  test("previous/next in the same language, omitted at the ends", async ({ page }) => {
    await page.goto("/en/blog/alfa-no-mesmo-dia");
    await expect(page.locator('a[rel="prev"]')).toHaveAttribute(
      "href",
      "/en/blog/beta-no-mesmo-dia",
    );
    await expect(page.locator('a[rel="next"]')).toHaveAttribute("href", "/en/blog/titulo-longo");
    await page.goto("/pt/blog/titulo-longo");
    await expect(page.locator('a[rel="next"]')).toHaveCount(0);
    await expect(page.locator('a[rel="prev"]')).toHaveCount(1);
    await page.goto("/pt/blog/primeiros-passos");
    await expect(page.locator('a[rel="prev"]')).toHaveCount(0);
  });

  test("automatic-translation notice only on auto EN", async ({ page }) => {
    await page.goto("/en/blog/beta-no-mesmo-dia");
    await expect(page.locator("[data-auto-translation]")).toHaveText(
      "Automatic translation from Portuguese",
    );
    await page.goto("/pt/blog/beta-no-mesmo-dia");
    await expect(page.locator("[data-auto-translation]")).toHaveCount(0);
    await page.goto(`/en/blog/${RICH}`);
    await expect(page.locator("[data-auto-translation]")).toHaveCount(0);
  });

  test("no audio element without audioUrl", async ({ page }) => {
    await page.goto(`/pt/blog/${RICH}`);
    await expect(page.locator("audio")).toHaveCount(0);
  });

  test("unknown slug is a localized 404", async ({ page }) => {
    const response = await page.goto("/en/blog/does-not-exist");
    expect(response?.status()).toBe(404);
  });
});
