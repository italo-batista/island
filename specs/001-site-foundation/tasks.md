---

description: "Task list for 001-site-foundation"
---

# Tasks: Site Foundation (navigation, language, theme, Home, About/CV)

**Input**: Design documents from `/specs/001-site-foundation/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Included. The spec requires them (FR-025, FR-026, FR-026a) and constitution
Principle VII requires tests for every behavior change. Within each story, write the tests first
and confirm they fail before implementing.

**Organization**: Tasks are grouped by user story so each story can be implemented and tested
on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: US1–US5 from spec.md
- Paths are relative to the repository root (single Next.js project, see plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and tooling

- [X] T001 Initialize the Next.js 16.x App Router project with TypeScript strict, React 19 and npm at the repository root (`package.json` with `"version": "0.1.0"`, `tsconfig.json` with `strict: true`, `next.config.ts` with default output and explicit `trailingSlash: false` (FR-002), no `middleware.ts`/`proxy.ts`), keeping the existing `.gitignore` entries and adding Next/Node/Playwright/LHCI ignores, per plan.md Project Structure
- [X] T002 [P] Add `.nvmrc` with Node 24 LTS and `"engines": { "node": ">=24" }` in `package.json`
- [X] T003 [P] Install and configure Tailwind CSS v4 with the `.dark` class variant and base typography tokens in `src/styles/globals.css` (research.md R1, R5)
- [X] T004 [P] Configure ESLint (flat config with the Next.js rules, run via ESLint CLI) in `eslint.config.mjs` and Prettier in `.prettierrc`; add `lint` script running both (contracts/scripts.md)
- [X] T005 [P] Add `typecheck` (`tsc --noEmit`) and `test` scripts; configure Vitest in `vitest.config.ts` with `tests/unit/**`
- [X] T006 [P] Install Playwright (Chromium) and `@axe-core/playwright`; configure `playwright.config.ts` to run `tests/e2e/**` against `npm run build && npm start` on port 3000; add `test:e2e` script
- [X] T007 [P] Install next-intl v4, next-themes and Zod v4 as dependencies (pin exact versions in `package.json`)
- [X] T008 [P] Add a self-hosted open-license variable sans-serif font via `next/font` in `src/styles/fonts.ts` (research.md R10)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Locale config, site URL, content schemas and validation that every story uses

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Tests for Foundational

- [X] T009 [P] Unit tests for site URL resolution (env override, Vercel preview, production fallback `https://italohmb.dev`) in `tests/unit/site-config.test.ts` (research.md R6, FR-024a)
- [X] T010 [P] Unit tests for the content schemas and parity checker (valid fixtures pass; missing EN file, missing/extra message key, CV count mismatch, phone/personal-email denylist hit, and `placeholder: true` under `--release` each fail with file + JSON path) in `tests/unit/content-check.test.ts` using fixtures in `tests/unit/fixtures/content/` (contracts/content-schemas.md)

### Implementation for Foundational

- [X] T011 [P] Define locales `pt` (default, `lang` `pt-BR`) and `en` in `src/i18n/locales.ts` (data-model.md Locale)
- [X] T012 [P] Implement single site URL resolution in `src/config/site.ts` (research.md R6, FR-024a)
- [X] T013 Implement Zod schemas in `src/lib/content/schemas.ts`: `MessagesSchema` (data-model.md UI Messages: non-empty strings), `ProfileSharedSchema` (data-model.md Profile.name, Profile.location, Profile.links with kind enum; no phone field), `ProfileLocaleSchema` (data-model.md Profile.role, Profile.intro, Profile.placeholder), `AboutSchema` (data-model.md About.paragraphs, About.placeholder), `CvSchema` (data-model.md CV.summary, CV.experience with `start`/`end` `YYYY-MM` and `start ≤ end`, CV.experience.highlights ≥ 1, CV.education with kind enum, CV.skills ≥ 1 items per group, CV.languages ≥ 1)
- [X] T014 Implement typed loaders that parse each file with its schema and throw with file + path on error in `src/lib/content/load.ts` (depends on T013)
- [X] T015 Implement `scripts/check-content.ts` (schema, EN counterpart, deep message-key parity, CV structural parity, denylist, `--release` placeholder gate) and wire `content:check` plus `prebuild` in `package.json` (contracts/content-schemas.md; depends on T013)
- [X] T016 Configure next-intl for static rendering (request config, `setRequestLocale`, messages loading) in `src/i18n/request.ts` and `src/i18n/routing.ts`, without middleware (research.md R2)
- [X] T017 [P] Create UI messages with identical keys (nav, selector and theme labels, page titles/descriptions for home/about/blog, coming soon, not found, download label "Baixar CV (PDF)"/"Download CV (PDF)") in `messages/pt.json` and `messages/en.json` (data-model.md UI Messages)
- [X] T018 [P] Create shared profile in `content/profile.json` with links email `mailto:contato@italohmb.dev` (label `contato@italohmb.dev`), LinkedIn `https://linkedin.com/in/italo-batista` (label `linkedin.com/in/italo-batista`) and website `https://italohmb.dev` (label `italohmb.dev`), no phone (data-model.md Profile.links; FR-016a, FR-022)
- [X] T019 [P] Create `content/profile/pt.json` and `content/profile/en.json` with role "Engenheiro de Dados Sênior"/"Senior Data Engineer" and an intro derived from the CV summary, `placeholder: false` (data-model.md Profile.role, Profile.intro)
- [X] T020 Create the pass-through root layout `src/app/layout.tsx` and the locale layout `src/app/[locale]/layout.tsx` with `generateStaticParams` for both locales, `dynamicParams = false`, `<html lang>` from `src/i18n/locales.ts`, font, global styles, and an empty header/footer shell in `src/components/site/Header.tsx` and `src/components/site/Footer.tsx` (depends on T011, T016)

**Checkpoint**: `npm run content:check` and `npm run build` pass with the foundation content; unit tests T009–T010 pass

---

## Phase 3: User Story 1 - Visit the site in my language and navigate it (Priority: P1) 🎯 MVP

**Goal**: Locale-prefixed Home and Blog-coming-soon pages, header navigation, language selector
that keeps the page and saves the choice, static `/` redirect, PT 404.

**Independent Test**: Fresh browser `/` → `/pt`; switch to EN on any page → equivalent EN page;
reopen `/` → `/en` (spec US1).

### Tests for User Story 1

- [X] T021 [P] [US1] Unit tests for locale path swap (`/pt/about` ↔ `/en/about`, `/pt` ↔ `/en`) in `tests/unit/locale-path.test.ts`
- [X] T022 [P] [US1] E2E: `/` with no saved locale → `/pt`; saved `en` → `/en`; invalid saved value → `/pt`; `Accept-Language: en` with no saved value still → `/pt`; storage blocked → `/pt`; none of `/`'s text is visible before the redirect, in `tests/e2e/root-redirect.spec.ts` (FR-005, FR-005a, Edge Cases)
- [X] T023 [P] [US1] E2E: `/` with JavaScript disabled shows the Portuguese text and the links "Português (padrão)" → `/pt` and "English" → `/en`; `/` has `noindex` and canonical `/pt`, in `tests/e2e/root-redirect.spec.ts` (FR-005a)
- [X] T024 [P] [US1] E2E: language selector on `/pt`, `/pt/about`, `/pt/blog` opens the EN equivalent keeping query string and `#anchor`, marks the active locale with `aria-current`, has an accessible name and per-option `lang`, works by keyboard, and stores `island:locale` (data-model.md Visitor preferences.`island:locale`); visiting `/en/...` by URL does not change the stored value; on the 404 page switching opens `/en`; `/pt/about/` redirects to `/pt/about`, in `tests/e2e/language.spec.ts` (FR-002, FR-003, FR-003a, FR-004)
- [X] T025 [P] [US1] E2E: header links reach Home, Blog, About in the current locale; Home shows name, role, intro, email and LinkedIn links and no post list; Blog shows coming soon; `/fr/about` and `/pt/unknown` respond 404 and show the PT 404 (with header, `noindex`, link to `/pt`), in `tests/e2e/navigation.spec.ts` (FR-001, FR-006, FR-007, FR-013, FR-014)

### Implementation for User Story 1

- [X] T026 [P] [US1] Implement the locale path swap helper in `src/i18n/path.ts`
- [X] T027 [US1] Implement `LanguageSelector` (client component: PT | EN, accessible name, `aria-current`, `lang` per option, keeps query and hash, goes to the other Home on the 404 page, writes `localStorage["island:locale"]` in try/catch only on explicit choice, navigates via path swap) in `src/components/site/LanguageSelector.tsx` (data-model.md Visitor preferences.`island:locale`; depends on T026)
- [X] T028 [US1] Complete `Header` with Home/Blog/About links and the language selector, plus a slot for the theme button, in `src/components/site/Header.tsx`; footer with contact links in `src/components/site/Footer.tsx`
- [X] T029 [P] [US1] Implement Home page (name, role, intro, contact/social links from profile; no posts) in `src/app/[locale]/page.tsx` (FR-013, FR-014)
- [X] T030 [P] [US1] Implement Blog coming-soon page in `src/app/[locale]/blog/page.tsx` (FR-006)
- [X] T031 [P] [US1] Implement static root page with blocking head redirect script (reads `island:locale`, falls back to `/pt`, catches storage errors), no-JS links, `noindex` and canonical to `/pt` in `src/app/page.tsx` (research.md R3, contracts/routes.md)
- [X] T032 [US1] Implement the PT 404 as a full document, since it sits outside the `[locale]` layout: extract the shared document shell (`<html lang>`, font, global and print styles, `ThemeProvider` once T036 exists, Header, Footer) into `src/components/site/DocumentShell.tsx`, used by `src/app/[locale]/layout.tsx` and by the 404. Prefer Next 16 `global-not-found.tsx` (enable `experimental.globalNotFound` in `next.config.ts`) so unmatched URLs like `/fr/about` get it with HTTP 404; `src/app/[locale]/not-found.tsx` renders the same PT content. Content: `noindex`, PT text, link to `/pt` (FR-001, FR-007, FR-008; depends on T028)

**Checkpoint**: US1 tests pass; site is navigable in PT and EN with working redirect

---

## Phase 4: User Story 2 - Read comfortably in light or dark mode (Priority: P2)

**Goal**: Two-state theme that follows the OS on first visit, toggles, persists, never flashes.

**Independent Test**: OS dark, no saved choice → dark from first paint; toggle, reload → light,
no dark flash (spec US2).

### Tests for User Story 2

- [X] T033 [P] [US2] E2E: with `colorScheme` dark/light and no stored theme, `<html>` class captured at `DOMContentLoaded` (init script) matches the OS and does not change during load, on a locale page, `/` (JS on) and the 404 page; changing `colorScheme` while open switches the theme without reload; with storage blocked the theme follows the OS on each load; with JavaScript disabled and `colorScheme: dark` the page shows the dark tokens (computed background color), in `tests/e2e/theme.spec.ts` (FR-008, FR-009, FR-011, Edge Cases)
- [X] T034 [P] [US2] E2E: clicking the toggle switches theme, stores `island:theme` (data-model.md Visitor preferences.`island:theme`), and the choice persists across reload and another page with no first-paint mismatch, also when it differs from the OS, in `tests/e2e/theme.spec.ts` (FR-010, FR-011)
- [X] T035 [P] [US2] E2E: theme button is keyboard-operable and its accessible name states the action in both locales in `tests/e2e/theme.spec.ts` (FR-012)

### Implementation for User Story 2

- [X] T036 [US2] Add `ThemeProvider` (next-themes: `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`, `storageKey="island:theme"`) and `suppressHydrationWarning` in `src/app/[locale]/layout.tsx` via `src/components/site/ThemeProvider.tsx` (research.md R5)
- [X] T037 [US2] Implement `ThemeToggle` (sets opposite of `resolvedTheme`, stable placeholder before mount, localized accessible name) in `src/components/site/ThemeToggle.tsx` and place it in the header slot (data-model.md Visitor preferences.`island:theme`)
- [X] T038 [P] [US2] Define light and dark color tokens meeting FR-012a contrast (4.5:1 text; 3:1 large text, icons, focus) in `src/styles/globals.css`. Apply dark tokens for `html.dark` and also inside `@media (prefers-color-scheme: dark)` for `html:not(.light):not(.dark)`, so the page follows the OS when JavaScript is off (spec Edge Cases)

**Checkpoint**: US1 and US2 tests pass

---

## Phase 5: User Story 3 - Read, print, and download my CV (Priority: P2)

**Goal**: About page with About me + CV from structured data, clean print, static PDFs per
locale, and a freshness check.

**Independent Test**: `/pt/about` shows all CV sections; print preview shows only the CV;
download link returns the PT PDF; repeat for EN (spec US3).

### Tests for User Story 3

- [X] T039 [P] [US3] Unit tests for the CV PDF input-hash calculator (stable order, changes when any declared input changes, per locale) in `tests/unit/cv-hash.test.ts` (data-model.md CV PDF record)
- [X] T040 [P] [US3] E2E: `/pt/about` and `/en/about` show About me and the CV sections experience, education, skills, languages with localized dates, and no phone number anywhere, in `tests/e2e/about.spec.ts` (FR-015, FR-022)
- [X] T041 [P] [US3] E2E: with `emulateMedia({ media: "print" })` on `/pt/about` and `/en/about`, header, footer, selector, theme button, download link and About section are hidden; text is black on white even with dark theme stored; the CV shows the FR-016a order and headings (small-caps name, contact line with " | ", uppercase section headings, "Role — Organization", bold "Title (period):" highlights, "Group:" skills, languages); print CSS has A4 portrait with 15 mm margins and the FR-018b break rules, in `tests/e2e/print.spec.ts` (FR-016a, FR-018, FR-018a, FR-018b)
- [X] T042 [P] [US3] E2E: the download link on `/pt/about` points to `/cv-pt.pdf` with download name `Italo-Batista-CV-PT.pdf`, and on `/en/about` to `/cv-en.pdf` with `Italo-Batista-CV-EN.pdf`, each responding 200 with `application/pdf`, in `tests/e2e/about.spec.ts` (FR-017)

### Implementation for User Story 3

- [X] T043 [P] [US3] Import the owner's CV into `content/cv/pt.json` and `content/cv/en.json` from `~/Downloads/cv_pt.pdf` and `~/Downloads/cv_en.pdf` following FR-022: PT gains the EN-only items (Clickstream analytics 2020–21, Additional contributions, GPA 8.54/10.0, "with Honors") translated to PT; role "Engenheiro de Dados Sênior"/"Senior Data Engineer"; languages Portuguese native, English intermediate professional, Spanish basic (localized); no phone; dates as `YYYY-MM` (data-model.md CV.summary, CV.experience, CV.experience.highlights, CV.education, CV.skills, CV.languages)
- [X] T044 [P] [US3] Create `content/about/pt.json` and `content/about/en.json` with the owner-approved text below as `paragraphs` (one paragraph each) and `placeholder: false` (data-model.md About.paragraphs, About.placeholder). PT: "Formado em Ciência da Computação, atuo há mais de 7 anos como Engenheiro de Dados. Hoje aproveito os recursos de IA generativa para pôr muitas ideias em prática. Fora isso, adoro cozinhar: é uma ciência exata com muito espaço para subjetividade e criatividade. Em primeiro lugar Deus, em segundo lugar minha mãe; tudo o mais é disputa por priorização." EN: "I hold a degree in Computer Science and have worked as a Data Engineer for over 7 years. These days I use generative AI to put many ideas into practice. Outside of work, I love cooking: it's an exact science with plenty of room for subjectivity and creativity. God comes first, my mother second; everything else competes for priority."
- [X] T045 [US3] Implement CV section components following the FR-016a layout of the owner's PDF (small-caps name; location; contact line "contato@italohmb.dev | linkedin.com/in/italo-batista | italohmb.dev"; uppercase section headings with indented content; "Role — Organization" + localized period line "Fev 2020 – Fev 2026"; bulleted highlights with bold "Title (period):"; education lines; skills as bold "Group:" + items; languages) in `src/components/cv/`; on screen use site typography and theme (depends on T043)
- [X] T046 [US3] Implement print rules (hide site chrome, controls and About section; black on white; `@page` A4 portrait, 15 mm margins; FR-018b break rules; links print as their visible text) in `src/styles/print.css`, imported by the locale layout (FR-018, FR-018a, FR-018b)
- [X] T047 [US3] Implement About page (About me section marked for screen only, CV components, download link with `download="Italo-Batista-CV-PT.pdf"`/`"Italo-Batista-CV-EN.pdf"`) in `src/app/[locale]/about/page.tsx` (FR-015–FR-017; depends on T045, T046)
- [X] T048 [US3] Implement the input-hash module shared by generation and check in `scripts/lib/cv-hash.ts` with the declared inputs, including `src/styles/fonts.ts` and `src/styles/globals.css` (data-model.md CV PDF record; FR-027)
- [X] T049 [US3] Implement `scripts/generate-cv-pdf.ts` (build, start, Playwright print of `/{locale}/about` to `public/cv-{pt,en}.pdf` with A4 and `preferCSSPageSize`, the production site URL, PDF title "Ítalo Batista — Currículo"/"Ítalo Batista — CV" from the page `<title>` in print mode, and `tagged: true` so the document language pt-BR/en from `<html lang>` is written to the PDF, write `public/cv-pdf.hash.json`) and the `cv:pdf` script (research.md R9, FR-019a, FR-024a; depends on T047, T048)
- [X] T050 [US3] Implement `scripts/check-cv-pdf.ts` (missing PDF or hash mismatch fails with a message naming the locale(s) and telling the owner to run `npm run cv:pdf`) and the `cv:check` script (FR-027; depends on T048)
- [X] T051 [US3] Run `npm run cv:pdf` and commit `public/cv-pt.pdf`, `public/cv-en.pdf`, `public/cv-pdf.hash.json`; verify `npm run cv:check` passes, the PDF text is selectable and its title/language metadata match FR-019a, and compare it side by side with the owner's original PDF layout

**Checkpoint**: US1–US3 tests pass; PDFs fresh

---

## Phase 6: User Story 4 - Be found correctly by search engines (Priority: P3)

**Goal**: Language, canonical, hreflang (with x-default → PT), title and description on every
public page.

**Independent Test**: Every public page's head has PT/EN alternates plus `x-default` → PT
(spec US4).

### Tests for User Story 4

- [X] T052 [P] [US4] Unit tests for the metadata builder (canonical and alternates for `/`, `/about`, `/blog` in both locales; `x-default` → PT; uses `src/config/site.ts`) in `tests/unit/metadata.test.ts`
- [X] T053 [P] [US4] E2E: Home, About and Blog in both locales have `<html lang>`, title, description, canonical, and hreflang `pt-BR`, `en`, `x-default` (→ PT) as in contracts/routes.md; `/` and the 404 page have no alternates, in `tests/e2e/seo.spec.ts` (FR-023, FR-024)

### Implementation for User Story 4

- [X] T054 [US4] Implement `buildPageMetadata(locale, path)` in `src/lib/seo/metadata.ts` (metadataBase from `src/config/site.ts`, canonical, `alternates.languages` with `x-default`, localized title/description from messages)
- [X] T055 [US4] Use `buildPageMetadata` via `generateMetadata` in `src/app/[locale]/page.tsx`, `src/app/[locale]/about/page.tsx` and `src/app/[locale]/blog/page.tsx`

**Checkpoint**: US1–US4 tests pass

---

## Phase 7: User Story 5 - Keep the site healthy with automated checks and releases (Priority: P3)

**Goal**: CI on every PR and push to main with all gates; initial VERSION and CHANGELOG.

**Independent Test**: A PR that breaks a smoke test is blocked; a clean PR passes; `VERSION`
and `CHANGELOG.md` agree (spec US5).

### Tests for User Story 5

- [X] T056 [P] [US5] Unit test asserting `VERSION`, `package.json` `version` and the latest released heading in `CHANGELOG.md` are equal in `tests/unit/version.test.ts` (data-model.md Release metadata)
- [X] T057 [P] [US5] E2E accessibility scan with `@axe-core/playwright` (WCAG 2 A/AA tags) on `/pt`, `/en`, `/pt/about`, `/en/about`, `/pt/blog`, `/en/blog` in light and dark themes in `tests/e2e/a11y.spec.ts` (SC-004)

### Implementation for User Story 5

- [X] T058 [P] [US5] Create `VERSION` (`0.1.0`) and `CHANGELOG.md` (Keep a Changelog, `[0.1.0]` entry describing this foundation) (FR-028)
- [X] T059 [P] [US5] Implement `scripts/check-static.ts` (after build: every public route in the prerender manifest, no `middleware`/`proxy` file) and the `check:static` script (research.md R2)
- [X] T060 [P] [US5] Configure Lighthouse CI in `lighthouserc.json` (start server, URLs from T057, `numberOfRuns: 3`, `aggregationMethod: "median"`, `minScore: 0.95` for performance, accessibility, best-practices, seo) and the `lighthouse` script (FR-026a)
- [X] T061 [US5] Create `.github/workflows/ci.yml` with jobs `quality`, `build-and-e2e`, `lighthouse`, `content-ready` on `pull_request` and `push` to `main`, Node from `.nvmrc`, npm and Playwright browser caching (contracts/scripts.md; depends on T059, T060)

**Checkpoint**: All stories pass locally and in CI

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T062 [P] Update `README.md` with what the site is, prerequisites, commands from contracts/scripts.md, how to edit content and regenerate PDFs
- [X] T063 Review Lighthouse and axe results; fix any score < 95 or violation in the affected component/style files
- [X] T064 Run every step and manual scenario in quickstart.md and record results in the PR description

---

## Owner tasks (outside the code; required before merge to main)

These are not implementation tasks; the PR cannot merge until they are done (FR-022, quickstart.md).

- ~~About me text~~ (done 2026-12-17: text approved, included in T044).
- ~~Email forwarding for `contato@italohmb.dev`~~ (done 2026-12-17).
- Create the Vercel project after the first push of this branch (settings agreed in chat: Next.js preset, Node 24.x, `NEXT_PUBLIC_SITE_URL` in Production, domains `italohmb.dev` + `www` → apex).
- ~~Branch ruleset on `main`~~ (done 2026-12-17); after the first CI run, add required checks `quality`, `build-and-e2e`, `lighthouse`, `content-ready`, `Vercel`.
- After merge: tag `v0.1.0`; move issue #5 to Done on the Island project.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none
- **Foundational (Phase 2)**: after Setup; blocks all stories
- **US1 (Phase 3)**: after Foundational
- **US2 (Phase 4)**: after Foundational; uses the header slot from T028 (US1) to place the toggle
- **US3 (Phase 5)**: after Foundational; the About page uses the layout from T020; print hides the header from T028
- **US4 (Phase 6)**: after US1 and US3 pages exist (adds metadata to them)
- **US5 (Phase 7)**: T056, T058 anytime after Setup; T057, T060, T061 after US1–US4 pages exist
- **Polish (Phase 8)**: after all stories

### Within Each Story

- Tests first, confirm they fail, then implement
- Content and schemas before components; components before pages; pages before PDF generation

### Parallel Opportunities

- Setup: T002–T008 in parallel after T001
- Foundational: T009, T010, T011, T012, T017, T018, T019 in parallel; T013 → T014/T015
- US1: tests T021–T025 together; T026, T029, T030, T031 in parallel; T032 after T028
- US2: tests T033–T035 together; T038 alongside T036/T037
- US3: tests T039–T042 together; T043, T044 in parallel; T048 alongside T045–T047
- US4 and US5 tests in parallel; T058, T059, T060 in parallel

---

## Parallel Example: User Story 1

```bash
# Tests together:
Task: "E2E root redirect in tests/e2e/root-redirect.spec.ts"
Task: "E2E language selector in tests/e2e/language.spec.ts"
Task: "E2E navigation, Home, Blog, 404 in tests/e2e/navigation.spec.ts"

# Pages together (after T026–T028):
Task: "Home page in src/app/[locale]/page.tsx"
Task: "Blog coming soon in src/app/[locale]/blog/page.tsx"
Task: "Static root redirect in src/app/page.tsx"
Task: "PT 404 in src/app/not-found.tsx"
```

## Parallel Example: User Story 3

```bash
Task: "Import CV into content/cv/pt.json and content/cv/en.json"
Task: "Placeholder About in content/about/{pt,en}.json"
Task: "CV hash module in scripts/lib/cv-hash.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 Setup → Phase 2 Foundational
2. Phase 3 US1 → validate with its tests → push for a Vercel preview

### Incremental Delivery

1. US1 (navigation + language) → preview
2. US2 (theme) → preview
3. US3 (CV, print, PDF) → preview
4. US4 (SEO) and US5 (CI, release) → open the PR for review
5. Owner tasks → merge to `main` → tag `v0.1.0`

All work stays on branch `001-site-foundation` and ships as one PR to `main` (Principle VIII).

---

## Notes

- [P] tasks touch different files and have no dependencies on incomplete tasks
- Commit after each task or logical group
- The `content-ready` CI job guards against future placeholder content; it is green from the start
- Never run `cv:pdf` in CI or on Vercel
