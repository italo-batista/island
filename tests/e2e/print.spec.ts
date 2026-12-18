import { expect, test } from "@playwright/test";

const HEADINGS = {
  pt: ["RESUMO", "EXPERIÊNCIA PROFISSIONAL", "FORMAÇÃO", "COMPETÊNCIAS TÉCNICAS", "IDIOMAS"],
  en: ["SUMMARY", "WORK EXPERIENCE", "EDUCATION", "SKILLS", "LANGUAGES"],
};

test.describe("print layout of About/CV (FR-016a, FR-018, FR-018a, FR-018b)", () => {
  for (const locale of ["pt", "en"] as const) {
    test(`${locale}: only the CV, black on white, owner's layout`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem("island:theme", "dark"));
      await page.goto(`/${locale}/about`);
      await page.emulateMedia({ media: "print" });

      for (const sel of [
        "header[data-print]",
        "footer",
        '[data-testid="about-me"]',
        '[data-testid="cv-download"]',
        '[data-testid="theme-toggle"]',
      ]) {
        await expect(page.locator(sel).first()).toBeHidden();
      }
      const colors = await page.evaluate(() => {
        const s = getComputedStyle(document.body);
        return [s.color, s.backgroundColor];
      });
      expect(colors).toEqual(["rgb(0, 0, 0)", "rgb(255, 255, 255)"]);

      const cv = page.getByTestId("cv");
      expect(
        await cv.locator("h3").evaluateAll((hs) => hs.map((h) => (h as HTMLElement).innerText)),
      ).toEqual(HEADINGS[locale]);
      expect(
        await cv.locator(".cv-name").evaluate((el) => getComputedStyle(el).fontVariantCaps),
      ).toBe("small-caps");
      await expect(cv.locator(".cv-contact")).toHaveText(
        "contato@italohmb.dev | linkedin.com/in/italo-batista | italohmb.dev",
      );
      await expect(cv.locator(".cv-highlights strong").first()).toHaveText(
        /^Chargeback \(2025\):$/,
      );
      await expect(cv.locator(".cv-line strong").filter({ hasText: /:$/ }).first()).toBeVisible();

      const breaks = await page.evaluate(() => ({
        head: getComputedStyle(document.querySelector(".cv-entry-head")!).breakAfter,
        li: getComputedStyle(document.querySelector(".cv-highlights > li")!).breakInside,
        heading: getComputedStyle(document.querySelector(".cv-section-heading")!).breakAfter,
      }));
      expect(breaks).toEqual({ head: "avoid", li: "avoid", heading: "avoid" });
    });
  }

  test("@page is A4 portrait with 15 mm margins", async ({ page }) => {
    await page.goto("/pt/about");
    const rule = await page.evaluate(() => {
      for (const sheet of Array.from(document.styleSheets)) {
        for (const r of Array.from(sheet.cssRules)) {
          if (r instanceof CSSPageRule)
            return {
              size: r.style.getPropertyValue("size"),
              margin: r.style.getPropertyValue("margin"),
            };
        }
      }
      return null;
    });
    // Chromium normalizes "A4 portrait" to "a4" (portrait is the default orientation).
    expect(rule).toEqual({ size: "a4", margin: "15mm" });
  });
});

test("muted text prints black in the light theme too", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("island:theme", "light"));
  await page.goto("/pt/about");
  await page.emulateMedia({ media: "print" });
  const color = await page
    .locator(".cv header .text-muted")
    .evaluate((el) => getComputedStyle(el).color);
  expect(color).toBe("rgb(0, 0, 0)");
});
