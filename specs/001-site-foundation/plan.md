# Implementation Plan: Site Foundation (navigation, language, theme, Home, About/CV)

**Branch**: `001-site-foundation` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-site-foundation/spec.md`

## Summary

Bootstrap the bilingual (PT source, EN) personal site as a fully prerendered Next.js App Router
project on Vercel Hobby: locale-prefixed routes with no middleware, a static `/` that redirects
in the browser to the saved locale or `/pt`, light/dark theme with no flash, hreflang/canonical
from one site-URL setting (`https://italohmb.dev`), Home, a "coming soon" Blog, and About/CV.
The CV is imported once from the owner's PDFs into Zod-validated JSON; the page and the
downloadable PDFs (printed locally with Playwright from the same page) derive from it, and CI
fails when a PDF is stale. CI runs lint, typecheck, unit, build, static check, Playwright smoke
plus axe, Lighthouse ≥ 95 (median of 3), PDF freshness, and a placeholder gate.

## Technical Context

**Language/Version**: TypeScript (strict) on Node.js 24 LTS

**Primary Dependencies**: Next.js 16.x (App Router), React 19, Tailwind CSS v4, next-intl v4,
next-themes, Zod v4 (versions pinned at implementation, see [research.md](research.md))

**Storage**: Versioned JSON files in the repo (`messages/`, `content/`); visitor preferences in
browser `localStorage`. No database.

**Testing**: Vitest (unit), Playwright + @axe-core/playwright (browser smoke, a11y),
Lighthouse CI (`@lhci/cli`)

**Target Platform**: Vercel Hobby (static output served from CDN); modern evergreen browsers,
desktop and mobile

**Project Type**: Static-first web application (single Next.js project)

**Performance Goals**: Lighthouse ≥ 95 in all four categories on every main page, PT and EN
(median of 3 runs)

**Constraints**: Zero runtime functions or middleware for public pages; no paid service
required (domain optional); no theme flash; WCAG 2.x AA; PT/EN parity enforced at build; no
phone or personal email published

**Scale/Scope**: 4 public routes × 2 locales + `/` + 404; 2 PDFs; one author

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How this plan complies | Status |
|---|---|---|
| I. Zero cost on Hobby | All pages prerendered (`generateStaticParams`, `dynamicParams=false`); no middleware; `check:static` gate; PDFs generated locally, never on Vercel. Only paid item: domain `italohmb.dev` (~US$ 13/yr), optional (site runs on `*.vercel.app`) and justified in R14 | ✅ |
| II. Bilingual, PT source | `/pt` default; `/` uses saved choice or `/pt`, never `Accept-Language`; every PT file has EN, parity checked in `prebuild` (fails build) | ✅ |
| III. Simplicity & a11y | Typographic design, one font; two-state theme via blocking head script; axe scans in e2e; Lighthouse ≥ 95 gate | ✅ |
| IV. Typed content | Zod schemas for messages, profile, about, CV; invalid content fails `prebuild` | ✅ |
| V. Single CV source | Page and PDFs render the same CV components from `content/cv/*.json`; input-hash freshness check in CI | ✅ |
| VI. Extensible, no excess | Default Next output keeps Route Handlers possible; content schemas leave room for Spec 003 sidecar metadata; no blog/RSS/newsletter code now | ✅ |
| VII. Automated quality | CI on PR and push to main: lint, typecheck, build, smoke (locale, theme, routes, print) + unit; tests for every behavior | ✅ |
| VIII. Versioning & flow | `VERSION` 0.1.0 + `CHANGELOG.md`; feature branch → PR → preview → `main`; tag `v0.1.0` | ✅ |

**Post-design re-check (after Phase 1)**: ✅ No violations. Data model has no phone field;
contracts keep all routes static; CI matches Principle VII.

## Project Structure

### Documentation (this feature)

```text
specs/001-site-foundation/
├── plan.md              # This file
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── routes.md
│   ├── content-schemas.md
│   └── scripts.md
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx                 # pass-through root layout
│   ├── page.tsx                   # static "/" with head redirect script + no-JS links
│   ├── global-not-found.tsx       # PT 404 document (own <html> via DocumentShell)
│   └── [locale]/
│       ├── layout.tsx             # <html lang>, fonts, ThemeProvider, header/footer, metadata
│       ├── page.tsx               # Home
│       ├── about/page.tsx         # About + CV + download link
│       └── blog/page.tsx          # "coming soon"
├── components/
│   ├── site/                      # DocumentShell, Header, Footer, LanguageSelector, ThemeToggle
│   └── cv/                        # CV sections (hash input for the PDF)
├── config/site.ts                 # SITE_URL resolution (single place)
├── i18n/                          # locales.ts, routing/request config, path swap
├── lib/content/                   # schemas.ts, loaders, parity helpers
└── styles/
    ├── globals.css                # Tailwind v4, theme tokens
    └── print.css                  # print rules (hash input for the PDF)
messages/{pt,en}.json
content/
├── profile.json
├── profile/{pt,en}.json
├── about/{pt,en}.json
└── cv/{pt,en}.json
public/
├── cv-pt.pdf, cv-en.pdf
└── cv-pdf.hash.json
scripts/
├── check-content.ts
├── generate-cv-pdf.ts
├── check-cv-pdf.ts
└── check-static.ts
tests/
├── unit/                          # Vitest
└── e2e/                           # Playwright smoke + axe
.github/workflows/ci.yml
lighthouserc.json, playwright.config.ts, vitest.config.ts, eslint.config.mjs
.nvmrc, VERSION, CHANGELOG.md
```

**Structure Decision**: Single Next.js project at the repository root. Content lives outside
`src/` so the Spec 003 translation flow can work on plain files; scripts are TypeScript run with
the Node type-stripping runtime or `tsx`.

## Complexity Tracking

No constitution violations. The only paid item (optional custom domain) is justified in
[research.md R14](research.md#r14-custom-domain-cost).

## Open items for the owner (content, not design)

None. About text approved and email forwarding working (2026-12-17).
