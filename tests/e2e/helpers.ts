import type { BrowserContext, Page } from "@playwright/test";

export const PAGES = ["", "/about", "/blog"] as const;
export const LOCALES = ["pt", "en"] as const;

/** Make localStorage throw, like a browser that blocks storage. */
export async function blockStorage(context: BrowserContext) {
  await context.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
}

/** Record the <html> theme class when parsing finishes and on every later change during load. */
export async function recordThemeClasses(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __themeLog: string[] };
    w.__themeLog = [];
    const read = () => {
      const c = document.documentElement.classList;
      return c.contains("dark") ? "dark" : c.contains("light") ? "light" : "none";
    };
    document.addEventListener("DOMContentLoaded", () => {
      w.__themeLog.push(read());
      new MutationObserver(() => w.__themeLog.push(read())).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
    });
  });
}

export async function themeLog(page: Page): Promise<string[]> {
  await page.waitForLoadState("load");
  return page.evaluate(() => (window as unknown as { __themeLog: string[] }).__themeLog);
}
