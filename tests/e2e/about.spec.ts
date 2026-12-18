import { expect, test } from "@playwright/test";

const SECTIONS = {
  pt: ["Resumo", "Experiência profissional", "Formação", "Competências técnicas", "Idiomas"],
  en: ["Summary", "Work experience", "Education", "Skills", "Languages"],
};

test.describe("About and CV (FR-015, FR-016, FR-017, FR-022)", () => {
  for (const locale of ["pt", "en"] as const) {
    test(`${locale}: About me and every CV section`, async ({ page }) => {
      await page.goto(`/${locale}/about`);
      await expect(page.getByTestId("about-me")).toBeVisible();
      const headings = await page.locator(".cv h3").allTextContents();
      expect(headings).toEqual(SECTIONS[locale]);
      const period = locale === "pt" ? "Fev 2020 – Fev 2026" : "Feb 2020 – Feb 2026";
      await expect(page.getByTestId("cv")).toContainText(period);
      await expect(page.getByTestId("cv")).toContainText(
        locale === "pt" ? "Engenheiro de Dados Sênior — VTEX" : "Senior Data Engineer — VTEX",
      );
    });

    test(`${locale}: no phone number or personal email anywhere`, async ({ page }) => {
      await page.goto(`/${locale}/about`);
      const html = await page.content();
      expect(html).not.toMatch(/\+\d{1,3}\s*\(\d{2}\)\s*\d{4,5}/);
      const emails = html.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
      expect(new Set(emails)).toEqual(new Set(["contato@italohmb.dev"]));
    });

    test(`${locale}: download link serves the PDF with the right name`, async ({
      page,
      request,
    }) => {
      await page.goto(`/${locale}/about`);
      const link = page.getByTestId("cv-download");
      await expect(link).toHaveAttribute("href", `/cv-${locale}.pdf`);
      await expect(link).toHaveAttribute(
        "download",
        `Italo-Batista-CV-${locale.toUpperCase()}.pdf`,
      );
      const response = await request.get(`/cv-${locale}.pdf`);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");
    });
  }
});
