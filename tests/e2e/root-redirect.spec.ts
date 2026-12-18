import { expect, test } from "@playwright/test";
import { blockStorage } from "./helpers.ts";

test.describe("root / redirect (FR-005, FR-005a)", () => {
  test("no saved language → /pt", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt$/);
  });

  test("saved en → /en", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("island:locale", "en"));
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("invalid saved value → /pt", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("island:locale", "fr"));
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt$/);
  });

  test("Accept-Language is ignored", async ({ browser }) => {
    const context = await browser.newContext({
      locale: "en-US",
      extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" },
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt$/);
    await context.close();
  });

  test("storage blocked → /pt", async ({ browser }) => {
    const context = await browser.newContext();
    await blockStorage(context);
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/pt$/);
    await context.close();
  });

  test("no text of / is visible before the redirect", async ({ page }) => {
    // A 204 answer cancels the redirect navigation, so "/" stays in the tab for inspection.
    await page.route(/\/(pt|en)$/, (route) => route.fulfill({ status: 204 }));
    await page.goto("/", { waitUntil: "commit" });
    await page.waitForFunction(() => document.readyState === "complete");
    const state = await page.evaluate(() => ({
      path: location.pathname,
      // Chromium may stop parsing "/" once the redirect starts, so there may be no body at all.
      visibility: document.body ? getComputedStyle(document.body).visibility : "no-body",
    }));
    expect(state.path).toBe("/");
    expect(["hidden", "no-body"]).toContain(state.visibility);
  });

  test("without JavaScript: PT default and EN links, noindex, canonical /pt", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: "Português (padrão)" })).toHaveAttribute(
      "href",
      "/pt",
    );
    await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("href", "/en");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pt$/);
    await context.close();
  });
});
