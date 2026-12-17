# Contract: npm scripts and CI jobs

## npm scripts

| Script | Does | Exit ≠ 0 when |
|---|---|---|
| `dev` | Next dev server | — |
| `build` | `prebuild` (`content:check`) then `next build` | invalid content, type/build error |
| `start` | Serve the production build | — |
| `lint` | ESLint (Next config) + Prettier check | lint/format issue |
| `typecheck` | `tsc --noEmit` | type error |
| `test` | Vitest unit tests | test failure |
| `test:e2e` | Playwright smoke tests against `build` + `start` | any smoke/axe failure |
| `lighthouse` | `lhci autorun` (3 runs/page, median, min 0.95 per category) | any category < 95 |
| `content:check` | Schema + parity + denylist checks | see content contract |
| `content:check -- --release` | Above + no placeholders | any `placeholder: true` |
| `cv:pdf` | Build, start, print `/pt/about` and `/en/about` to `public/cv-{pt,en}.pdf`, write `public/cv-pdf.hash.json` | Chromium/build failure |
| `cv:check` | Recompute input hashes, compare with `public/cv-pdf.hash.json`, check PDFs exist | stale or missing PDF (names the locale) |
| `check:static` | After build, verify every public route is prerendered and no middleware/proxy exists | dynamic route found |

`cv:pdf` is the only script that launches Chromium for generation; it is run by the owner
locally and never in the Vercel build.

## CI — `.github/workflows/ci.yml`

Triggers: `pull_request` (any branch → `main`) and `push` to `main`. Node 24 LTS.

| Job | Steps |
|---|---|
| `quality` | install → `lint` → `typecheck` → `test` → `content:check` → `cv:check` |
| `build-and-e2e` | install → `build` → `check:static` → `test:e2e` (Chromium) |
| `lighthouse` | install → `build` → `lighthouse` |
| `content-ready` | install → `content:check -- --release` |

All four jobs plus the `Vercel` preview deployment check are required status checks on `main`
(ruleset), matching spec FR-025. Lighthouse thresholds are never lowered; a near-threshold
failure may be re-run once (FR-026a). CI never calls paid
services or LLMs.
