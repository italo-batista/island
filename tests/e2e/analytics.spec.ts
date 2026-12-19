import { expect, test } from "@playwright/test";

// Outside Vercel the analytics script is not rendered at all (FR-030, research R9).
test.describe("analytics is inert outside Vercel (US6)", () => {
  test("no insights script, no console errors, no cookies", async ({ page, context }) => {
    const requests: string[] = [];
    const errors: string[] = [];
    page.on("request", (r) => requests.push(r.url()));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    for (const url of ["/pt", "/pt/blog", "/pt/blog/codigo-e-imagem"]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
    }
    expect(requests.filter((u) => u.includes("/_vercel/insights"))).toEqual([]);
    expect(errors).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  });
});
