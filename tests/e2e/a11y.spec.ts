import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const URLS = [
  "/pt",
  "/en",
  "/pt/about",
  "/en/about",
  "/pt/blog",
  "/en/blog",
  "/pt/blog/codigo-e-imagem",
  "/en/blog/codigo-e-imagem",
  "/pt/unknown",
];

test.describe("accessibility scans, WCAG 2 A/AA (SC-004, FR-012a)", () => {
  for (const scheme of ["light", "dark"] as const) {
    for (const url of URLS) {
      test(`${url} (${scheme})`, async ({ browser }) => {
        const context = await browser.newContext({ colorScheme: scheme });
        const page = await context.newPage();
        await page.goto(url);
        await expect(page.locator("html")).toHaveClass(new RegExp(scheme));
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          ),
        ).toEqual([]);
        await context.close();
      });
    }
  }
});
