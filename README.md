# island

Personal site of Ítalo Batista at [italohmb.dev](https://italohmb.dev): Home, Blog and About/CV,
in Portuguese (source language) and English. Static pages on Vercel Hobby, zero running cost.

Rules of the project live in [`.specify/memory/constitution.md`](.specify/memory/constitution.md);
each feature has its spec, plan and tasks under [`specs/`](specs/).

## Requirements

- Node.js 24 LTS (`nvm use`) and npm
- Chromium for Playwright, only for tests and PDF generation: `npx playwright install chromium`

## Commands

| Command                       | What it does                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `npm run dev`                 | Development server at http://localhost:3000                                             |
| `npm run build` / `npm start` | Production build (validates content first) / serve it                                   |
| `npm run lint`                | ESLint + Prettier check (`npm run format` fixes formatting)                             |
| `npm run typecheck`           | TypeScript, no emit                                                                     |
| `npm test`                    | Unit tests (Vitest)                                                                     |
| `npm run test:e2e`            | Browser smoke and accessibility tests (Playwright)                                      |
| `npm run lighthouse`          | Lighthouse CI, every category ≥ 95 (needs a build)                                      |
| `npm run content:check`       | Schemas, PT/EN parity, no phone/private email; `-- --release` also rejects placeholders |
| `npm run cv:pdf`              | Regenerate `public/cv-pt.pdf`, `public/cv-en.pdf` and their hash (local only)           |
| `npm run cv:check`            | Fail if a CV PDF is missing or out of date                                              |
| `npm run check:static`        | Fail if a public page is not prerendered or middleware exists (needs a build)           |

## Editing content

All content is versioned JSON, validated at build time. Write in Portuguese first, then the
English counterpart (every PT file needs an EN file with the same structure):

- UI text: `messages/pt.json`, `messages/en.json` (same keys)
- Profile: `content/profile.json` (name, links) and `content/profile/{pt,en}.json`
- About me: `content/about/{pt,en}.json`
- CV: `content/cv/{pt,en}.json`

After changing the CV, the profile, or anything under `src/components/cv/` or `src/styles/`,
run `npm run cv:pdf` and commit the regenerated PDFs and `public/cv-pdf.hash.json`; CI fails
otherwise.

## Workflow

Feature branch → PR (CI + Vercel preview) → merge to `main` (production). Update `VERSION` and
`CHANGELOG.md` on every release and tag it `vX.Y.Z`.
