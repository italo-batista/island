// npm run cv:check — fails when a CV PDF is missing or out of date (FR-027).
import { checkCvPdfs } from "./lib/cv-hash.ts";

const problems = checkCvPdfs(process.cwd());
if (problems.length > 0) {
  console.error("CV PDF check failed:");
  for (const p of problems) console.error(`  - ${p}`);
  console.error(
    "Run `npm run cv:pdf` and commit public/cv-pt.pdf, public/cv-en.pdf and public/cv-pdf.hash.json.",
  );
  process.exit(1);
}
console.log("CV PDFs are up to date.");
