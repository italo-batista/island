# Quickstart & Validation: Site Foundation

How to run the feature and prove it works end to end. Contracts:
[routes](contracts/routes.md), [content](contracts/content-schemas.md),
[scripts](contracts/scripts.md).

## Prerequisites

- Node.js 24 LTS (`nvm use`), npm.
- Playwright Chromium: `npx playwright install chromium` (local only; for `cv:pdf` and e2e).

## Run

```bash
npm ci
npm run dev            # http://localhost:3000
npm run build && npm start
```

## Validate (all must pass before opening the PR)

```bash
npm run lint && npm run typecheck && npm test
npm run content:check
npm run cv:check
npm run build && npm run check:static
npm run test:e2e
npm run lighthouse
```

## Manual scenarios

| # | Steps | Expected |
|---|---|---|
| 1 | Fresh private window → `/` | Lands on `/pt`, no visible intermediate page |
| 2 | On `/pt/about` choose EN → close tab → open `/` | `/en/about`, then `/` lands on `/en` |
| 3 | OS dark, no saved theme → open `/pt` | Dark from first paint |
| 4 | Click theme button, reload, open `/pt/about` | Light kept, no dark flash |
| 5 | Disable JavaScript → `/` | Links to PT (default) and EN; pages readable |
| 6 | `/fr/about` | PT 404 page with link to Home |
| 7 | `/pt/about` → Cmd/Ctrl+P | Only the CV, black on white, no header/footer/buttons/About |
| 8 | Click "Baixar CV (PDF)" on `/pt/about`, "Download CV (PDF)" on `/en/about` | PT PDF and EN PDF, matching the page's CV |
| 9 | View source of `/en/about` | `lang="en"`, canonical, hreflang pt-BR/en/x-default(→pt) |
| 10 | Edit a highlight in `content/cv/pt.json` only | `content:check` fails (parity) |
| 11 | Edit the same highlight in both CV files, skip `cv:pdf` | `cv:check` fails naming the locales; run `npm run cv:pdf` → passes |
| 12 | Delete a key from `messages/en.json` | `npm run build` fails naming the key |

## Before merging to main (owner)

- [x] About text final; `content:check -- --release` passes.
- [x] `contato@italohmb.dev` receives mail (forwarding set up, issue #3).
- [ ] Vercel project linked to the repo; production domain `italohmb.dev` set (optional; site
      works on `*.vercel.app`).
- [x] Ruleset on `main` created (2026-12-17).
- [ ] After the first CI run, add required checks: `quality`, `build-and-e2e`, `lighthouse`,
      `content-ready`, `Vercel`.
- [ ] `VERSION` = `0.1.0`, `CHANGELOG.md` entry `[0.1.0]`; tag `v0.1.0` after merge.
