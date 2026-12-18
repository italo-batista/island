# Research: Site Foundation

**Feature**: 001-site-foundation | **Date**: 2026-12-17

Each entry: Decision, Rationale, Alternatives considered. Exact package versions are pinned at
implementation time (latest stable of the major listed) and recorded in `package.json`.

## R1. Framework, language, styling

- **Decision**: Next.js (App Router, current stable major, 16.x) + TypeScript `strict` +
  Tailwind CSS v4 + next-intl v4. Node.js 24 LTS locally and in CI (`.nvmrc`).
- **Rationale**: Set by the owner (`sdd-steps.md`). Next.js is maintained by Vercel, so static
  generation, fonts and images need no extra setup on Hobby, and Route Handlers can be added
  later without changing frameworks (Principle VI).
- **Alternatives**: Astro (rejected in `sdd-steps.md`: newsletter and audio roadmap fit Next.js
  better).

## R2. Rendering mode: static, with no middleware

- **Decision**: Default Next.js output (not `output: "export"`). Every page under
  `src/app/[locale]/` uses `generateStaticParams` for `pt` and `en`, `dynamicParams = false`,
  and `setRequestLocale` (next-intl static rendering). **No `middleware.ts` / `proxy.ts`.** A CI
  step (`check:static`) reads the build's prerender manifest and fails if any public route is
  not prerendered.
- **Rationale**: Principle I (SSG, zero runtime). Without middleware, no code runs per request.
  Keeping the default output (instead of static export) means a future Route Handler (newsletter,
  Spec 006) is added as a file, not by changing the build mode (Principle VI).
- **Alternatives**: `output: "export"` (purest static, but adding any Route Handler later
  requires switching modes, and some Next features are disabled); next-intl middleware for locale
  detection/redirect (rejected: runs on every request and would read `Accept-Language`, which
  Principle II forbids).

## R3. Root `/` redirect (clarified: browser-side)

- **Decision**: `src/app/page.tsx` is a static, minimal PT document. An inline script in its
  `<head>` reads `localStorage["island:locale"]`; if it is `"pt"` or `"en"` it calls
  `location.replace("/<locale>")`, otherwise `location.replace("/pt")`. The `<body>` holds a
  `<noscript>`-friendly page with links to `/pt` (marked default) and `/en`. Storage errors are
  caught and fall back to `/pt`. With JavaScript on, the body is hidden until the script runs
  (only revealed by `<noscript>` styles), so none of `/`'s text is ever painted. `<meta name="robots" content="noindex">` on `/`, and a canonical
  to `/pt`.
- **Rationale**: FR-005/FR-005a. Running in `<head>` before body parse means nothing is painted
  before the redirect.
- **Alternatives**: middleware or Vercel redirect rules reading a cookie (runs code per request,
  violates the clarification); `<meta http-equiv="refresh">` (cannot read the saved choice).

## R4. Language persistence and switching

- **Decision**: The language selector writes `localStorage["island:locale"]` only when the
  visitor explicitly chooses a language, then navigates to the same path with the other prefix
  (`/pt/about` ↔ `/en/about`). Path segments after the prefix are identical in both languages
  (`/about`, `/blog`), so mapping is a prefix swap. No cookies.
- **Rationale**: FR-003/FR-004. Same slugs keep mapping trivial and reliable. localStorage avoids
  cookies (no consent banner needed) and is all the static `/` page can read.
- **Alternatives**: localized slugs (`/pt/sobre`): nicer PT URLs but needs a route map per page
  and per future post; deferred (can be added later via next-intl pathnames). Saving the locale
  on every visit to a prefixed URL: rejected, a shared EN link would silently change the
  visitor's saved choice.

## R5. Theme without flash

- **Decision**: `next-themes` with `attribute="class"`, `defaultTheme="system"`,
  `enableSystem`, `disableTransitionOnChange`, `storageKey="island:theme"`. The toggle button
  sets the opposite of `resolvedTheme` (only `light` | `dark` are ever stored). Tailwind v4 dark
  variant bound to the `.dark` class. `<html suppressHydrationWarning>`. The button renders a
  stable placeholder until mounted to avoid hydration mismatch.
- **Rationale**: FR-008–FR-012. next-themes injects a blocking script in `<head>` that sets the
  class before first paint, follows OS changes while no choice is saved, and syncs tabs.
- **Alternatives**: hand-written inline script (~20 lines, zero dependency): viable fallback if
  next-themes stops being maintained; the contract (storage key, class) is the same, so the swap
  is local.

## R6. SEO: canonical, hreflang, site URL (clarified: `italohmb.dev`)

- **Decision**: `src/config/site.ts` is the single place for the site URL:
  `NEXT_PUBLIC_SITE_URL` if set, else, on Vercel previews, `https://${VERCEL_BRANCH_URL}`, else
  `https://italohmb.dev`. Each page's `generateMetadata` sets `metadataBase`,
  `alternates.canonical` (own locale), and `alternates.languages` `{ pt, en, "x-default": pt }`,
  plus localized `title`/`description` and `<html lang>` (`pt-BR` / `en`). Preview deployments
  are not indexed (Vercel adds `X-Robots-Tag: noindex` on previews).
- **Rationale**: FR-023/FR-024/FR-024a. The CV PDF is generated locally, so it always uses the
  production fallback (`https://italohmb.dev`).
- **Alternatives**: hard-coded domain in each page (rejected by FR-024a).

## R7. Content storage, schemas, parity

- **Decision**: JSON files in the repo, validated with Zod v4:
  `messages/{pt,en}.json` (UI), `content/profile.json` (shared: name, links) +
  `content/profile/{pt,en}.json` (role, summary), `content/about/{pt,en}.json`,
  `content/cv/{pt,en}.json`. Loaders in `src/lib/content/` parse with Zod at build time.
  `scripts/check-content.ts` runs as `prebuild` (so it runs on Vercel too) and checks:
  schema validity, EN file exists for each PT file, `messages` key sets equal (deep), and CV
  structural parity (same number of experiences, highlights per experience, education entries,
  skill groups, languages). Errors name file and JSON path.
- **Rationale**: Principles II, IV; FR-020/FR-021. JSON (not MDX) because this content is
  structured; MDX comes with the blog (Spec 002).
- **Alternatives**: YAML (extra parser, whitespace pitfalls); TS modules (content mixed with
  code, harder for the Spec 003 translation flow).

## R8. Placeholder content gate (clarified: replace before merge)

- **Decision**: Content files that may hold placeholder text have `"placeholder": true|false`.
  `scripts/check-content.ts --release` fails if any is `true`. CI runs it as a **separate job**
  (`content-ready`) so the other checks stay readable; the job is required for merge.
- **Rationale**: FR-022 requires placeholders replaced before merge to main; a required check
  enforces it mechanically.
- **Alternatives**: manual checklist only (easy to forget).

## R9. CV PDF generation and freshness

- **Decision**: `scripts/generate-cv-pdf.ts` (run locally via `npm run cv:pdf`): builds and
  starts the site, opens `/{locale}/about` in Playwright Chromium with
  `emulateMedia({ media: "print" })`, and saves `public/cv-pt.pdf` and `public/cv-en.pdf` (A4 portrait,
  15 mm margins via `@page` and `preferCSSPageSize`, print backgrounds off, document title and
  language set per FR-019a). The layout reproduces the owner's CV PDF (spec FR-016a). The About section is hidden in print, so **print preview and PDF are
  the same document** (CV only, FR-016/FR-018). It then writes `public/cv-pdf.hash.json`:
  `{ "pt": "<sha256>", "en": "<sha256>" }`, where each hash covers the declared inputs:
  `content/cv/<locale>.json`, `content/profile.json`, `content/profile/<locale>.json`, every file
  under `src/components/cv/`, `src/styles/print.css`, `src/styles/fonts.ts` and
  `src/styles/globals.css`. `npm run cv:check` recomputes the
  hashes and fails, naming the locale, if a PDF is missing or a hash differs.
- **Rationale**: Principles I and V; FR-019/FR-027. Hashing inputs instead of comparing PDF bytes
  avoids false failures (PDF bytes vary with timestamps and font subsetting). Including the CV
  components and print CSS catches layout changes, not only data changes.
- **Alternatives**: regenerate in CI and byte-compare (non-deterministic); generate on Vercel
  (Chromium exceeds Hobby function size/time limits; forbidden by Principle I); a separate PDF
  template (two layouts would drift).

## R10. Fonts and typography

- **Decision**: One self-hosted variable sans-serif via `next/font` (choice of family made in
  implementation, open license, e.g. Inter or Geist), plus a monospace for small labels if needed.
  Same font in web, print and PDF.
- **Rationale**: Clean typographic look; self-hosting avoids layout shift and third-party
  requests (Lighthouse), and makes PDF output identical locally and in any environment.

## R11. Testing

- **Decision**:
  - **Unit** (Vitest): Zod schemas, parity checker, hash calculator, locale path swap, site URL
    resolution.
  - **Browser smoke** (Playwright, Chromium, against `next build && next start`): root redirect
    (none/saved/invalid), language switch per route, theme from OS (`colorScheme` emulation),
    toggle persistence across reload/pages, no-flash (class captured at `DOMContentLoaded`
    via an init script equals the expected theme), main routes in both locales, 404 for
    `/fr/about`, print layout (`emulateMedia print`: header/footer/controls/About hidden), PDF
    links return `application/pdf`, hreflang/canonical tags, and accessibility scans with
    `@axe-core/playwright` (WCAG 2.x A/AA rules) on every main page in both themes.
  - **Lighthouse CI** (`@lhci/cli`): pages `/pt`, `/en`, `/pt/about`, `/en/about`, `/pt/blog`,
    `/en/blog`; 3 runs each; `aggregationMethod: "median"`; `minScore: 0.95` for performance,
    accessibility, best-practices, seo (FR-026a).
- **Rationale**: Principle VII and FR-025/FR-026; all tools free and open source.
- **Risk**: Lighthouse performance on shared CI runners varies; median of 3 runs and desktop
  preset reduce noise. If it is flaky, tune the run count, not the threshold.

## R12. CI and quality tooling

- **Decision**: `.github/workflows/ci.yml` on `pull_request` and `push` to `main`, Node 24, npm
  cache. Jobs: `quality` (ESLint CLI with the Next config, `tsc --noEmit`, Vitest,
  `content:check`, `cv:check`), `build-and-e2e` (build, `check:static`, Playwright smoke with
  browser cache), `lighthouse` (after build), `content-ready` (`content:check --release`).
  Prettier for formatting (checked in `quality`). Branch protection on `main` requires all jobs.
- **Rationale**: Principle VII/VIII; GitHub Actions is free for public repos. Next.js 16 removed
  `next lint`, so ESLint runs directly.

## R13. Versioning

- **Decision**: `VERSION` = `0.1.0`; `CHANGELOG.md` (Keep a Changelog) with `[0.1.0]` entry for
  this feature. Tag `v0.1.0` created at release, after merge. A unit test asserts `VERSION`
  matches the latest released heading in `CHANGELOG.md` and `package.json` `version`.
- **Rationale**: Principle VIII, FR-028.

## R14. Custom domain cost

- **Decision**: `italohmb.dev` bought through Vercel (~US$ 13/year), tracked in issue #3. It is
  optional: the site builds and runs on `*.vercel.app` without it (only `NEXT_PUBLIC_SITE_URL`
  changes). Email forwarding for `contato@italohmb.dev` uses a free forwarding service set up in
  DNS (owner task, required before merge per FR-022).
- **Rationale**: Principle I allows an optional, justified paid item.
