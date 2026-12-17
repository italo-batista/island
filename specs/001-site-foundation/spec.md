# Feature Specification: Site Foundation (navigation, language, theme, Home, About/CV)

**Feature Branch**: `001-site-foundation`

**Created**: 2026-12-17

**Status**: Draft

**Input**: User description: "Construir a fundação do site pessoal minimalista bilíngue (PT/EN),
inspirado no visual limpo do Portfolio Blog Starter da Vercel e na fluidez de tema/idioma do
Candeia.blog. Requisitos: navegação global com Home, Blog e Sobre/Currículo; seletor de idioma
PT | EN que mantém a página equivalente e salva a escolha; raiz `/` redireciona para o idioma
salvo ou `/pt`, sem Accept-Language; tema claro/escuro que segue o sistema na primeira visita,
alterna por botão, persiste e não pisca; hreflang PT/EN com x-default em PT; Home com
apresentação curta e links de contato, sem lista de posts; Sobre & Currículo com currículo
estruturado, layout de impressão limpo e download do PDF estático do idioma ativo, idêntico à
página, com CI falhando se o PDF estiver desatualizado; CI com lint, typecheck, build, smoke
tests de navegador e checagem de PDF; VERSION e CHANGELOG.md iniciais."

## Clarifications

### Session 2026-12-17

- Q: Should the initial content be real or placeholder? → A: The CV is real (from the owner's
  PT and EN CV PDFs). "About me" starts as marked placeholder and the owner replaces it before
  the merge to main.
- Q: What goes in the CV PDF, and is the owner's PDF the source? → A: The owner's PDFs are
  imported once into structured data (no PDF parsing at build); page and PDF are generated from
  that data. The PDF holds the CV only (no "About me"), with a layout close to the current PDF.
- Q: How to reconcile PT and EN differences in the owner's PDFs? → A: PT gains the EN-only items;
  role is "Senior Data Engineer" in both languages.
- Q: Publish the phone number? → A: No. Only email and LinkedIn are public.
- Q: Where does the `/` redirect to the saved language happen? → A: In the browser: `/` is a
  minimal static page whose script redirects immediately; without JavaScript it shows PT and EN
  links. No server-side code runs.
- Q: Which production domain? → A: `italohmb.dev`, bought through Vercel (optional paid item,
  ~US$ 13/year; the site works without it). Development and PR previews use `*.vercel.app`. The
  site URL is set in one place (issue #3).
- Q: Does the Lighthouse >= 95 target block merge in CI? → A: Yes. CI runs Lighthouse 3 times
  per main page in PT and EN against the local build, takes the median, and fails if any
  category is below 95.
- Q: Which public email goes on the site and the CV PDF? → A: `contato@italohmb.dev` (forwarded
  to the owner's private inbox); the owner's personal address is not published.
- Q: Does print hide "About me", and what should the printed/PDF CV look like? → A: Yes, it is
  hidden; print and PDF reproduce the owner's CV PDF layout (FR-016a).
- Q: What is the "About me" text? → A: Owner-approved text (PT and EN) recorded in tasks.md T044;
  no placeholder remains. Email forwarding for `contato@italohmb.dev` is working.
- Q: Which spoken languages go in the CV `languages` section? → A: Portuguese (native), English
  (intermediate professional), Spanish (basic).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visit the site in my language and navigate it (Priority: P1)

A visitor opens the site, lands on the Home page in Portuguese (or in the language they chose
before), reads a short introduction, finds contact and social links, and moves between Home,
Blog, and About/CV through a minimal header. They can switch between PT and EN at any time and
stay on the same page in the other language. Their choice is remembered on the next visit.

**Why this priority**: This is the skeleton every other page and future spec depends on.
Without routing, language handling, and the header, nothing else can be shipped.

**Independent Test**: Open `/` in a fresh browser, confirm landing on `/pt`; switch to EN on
any page and confirm the equivalent EN page opens; close and reopen `/` and confirm landing on
`/en`.

**Acceptance Scenarios**:

1. **Given** a first-time visitor with no saved language, **When** they open `/`, **Then** they
   are sent to `/pt`, regardless of the browser's preferred language.
2. **Given** a visitor who previously chose EN, **When** they open `/`, **Then** they are sent
   to `/en`.
3. **Given** a visitor on `/pt/about`, **When** they choose EN in the language selector,
   **Then** they land on `/en/about` (the equivalent page) and EN is saved as their choice.
4. **Given** a visitor on any page, **When** they use the header links, **Then** they reach
   Home, Blog, and About/CV in the current language.
5. **Given** a visitor on Home, **When** the page loads, **Then** they see a short introduction
   and working contact/social links, and no list of blog posts.
6. **Given** a visitor who clicks Blog, **When** the page opens, **Then** they see a "coming
   soon" page in the current language (until the Blog spec ships).

---

### User Story 2 - Read comfortably in light or dark mode (Priority: P2)

A visitor sees the site in the theme their operating system uses on the first visit. They can
switch between light and dark with one button. The choice is kept across pages and visits, and
the wrong theme never flashes while a page loads.

**Why this priority**: Theme is part of the core reading experience and a constitution
requirement, but the site is usable without it.

**Independent Test**: With OS in dark mode and no saved choice, open any page and confirm dark
theme from the first paint; click the toggle, reload, and confirm light theme with no flash of
dark.

**Acceptance Scenarios**:

1. **Given** a first-time visitor whose OS uses dark mode, **When** they open any page,
   **Then** the page renders dark from the first paint.
2. **Given** a first-time visitor whose OS uses light mode, **When** they open any page,
   **Then** the page renders light from the first paint.
3. **Given** a visitor viewing the light theme, **When** they click the theme button, **Then**
   the site switches to dark, and the choice persists on reload, on other pages, and on a later
   visit.
4. **Given** a visitor with a saved theme that differs from the OS, **When** they reload any
   page, **Then** no frame of the other theme is visible.

---

### User Story 3 - Read, print, and download my CV (Priority: P2)

A recruiter or peer opens About/CV, reads a short "About me" section and a structured CV
(experience, education, skills, languages). They can print the page to get a clean document, or
download a ready-made PDF in the language they are reading.

**Why this priority**: The CV is the main professional reason to visit the site, but it builds
on the P1 skeleton.

**Independent Test**: Open `/pt/about`, check every CV section is present; print preview shows
only the document content; the download link returns the PT PDF; repeat for EN.

**Acceptance Scenarios**:

1. **Given** a visitor on `/pt/about`, **When** the page loads, **Then** they see the About me
   section and the CV with experience, education, skills, and languages, in Portuguese.
2. **Given** a visitor on the About/CV page, **When** they print (Ctrl+P / Cmd+P), **Then** the
   preview shows a clean document with no site header, footer, theme button, language selector,
   or other buttons, readable in black on white regardless of the active theme.
3. **Given** a visitor on `/en/about`, **When** they click "Download CV (PDF)", **Then** they
   receive the English PDF; on `/pt/about` they receive the Portuguese PDF.
4. **Given** the CV source content changed and the PDFs were not regenerated, **When** the
   change is proposed (PR) or pushed to main, **Then** the automated checks fail and name the
   outdated PDF.
5. **Given** the PDFs were regenerated after the change, **When** the checks run, **Then** they
   pass.

---

### User Story 4 - Be found correctly by search engines (Priority: P3)

Search engines and social previews understand that each page exists in PT and EN, and treat
Portuguese as the default version.

**Why this priority**: Important for discoverability, invisible to visitors, cheap to add once
the routing exists.

**Independent Test**: Inspect the head of every public page and confirm the PT and EN alternates
plus `x-default` pointing to PT.

**Acceptance Scenarios**:

1. **Given** any public page in either language, **When** its metadata is inspected, **Then** it
   declares the PT URL, the EN URL, and an `x-default` that points to the PT URL.
2. **Given** any public page, **When** its metadata is inspected, **Then** it declares its own
   language and a canonical URL.

---

### User Story 5 - Keep the site healthy with automated checks and releases (Priority: P3)

As the site owner, every PR and every push to main runs automated checks, and the repository
has an initial version and changelog so releases are traceable.

**Why this priority**: Protects everything above over the long term; required by the
constitution, but delivers no visitor-facing value on its own.

**Independent Test**: Open a PR that breaks a smoke test and confirm it is blocked; open a clean
PR and confirm all checks pass; confirm `VERSION` and `CHANGELOG.md` exist and agree.

**Acceptance Scenarios**:

1. **Given** a PR, **When** it is opened or updated, **Then** lint, type checking, build,
   browser smoke tests, and the PDF freshness check run, and any failure blocks merge.
2. **Given** a push to main, **When** it happens, **Then** the same checks run.
3. **Given** the repository after this feature, **When** it is inspected, **Then** `VERSION`
   holds the initial version and `CHANGELOG.md` has a matching entry describing this release.

---

### Edge Cases

- A visitor opens a URL with an unsupported language prefix (e.g. `/fr/about`) or an unknown
  page: they get a "not found" page in Portuguese with links back to Home, not an error.
- A visitor whose browser blocks storage or cookies: on every load, `/` goes to `/pt` and the
  theme follows the OS; the language selector and theme button still work for the current
  page view, but nothing is remembered.
- A visitor with JavaScript disabled: all content is readable and links work; the page follows
  the OS theme; the theme button does not work; `/` shows links to PT and EN instead of
  redirecting.
- A visitor whose OS theme changes while the site is open and who has never clicked the toggle:
  the site MUST follow the change immediately, without reload. Once a choice is saved, the saved
  choice wins and OS changes are ignored.
- A saved language value that is not exactly `pt` or `en` (unknown code, empty, or unreadable
  storage): treated as no saved choice (`/pt`).
- PT content exists without its EN counterpart (CV or UI text): the build fails and names the
  missing item (constitution Principle II/IV).
- CV content is invalid (missing required field, wrong format): the build fails and names the
  field.
- A very long CV: printing and the PDF follow the page-break rules in FR-018b.
- The PDF is up to date but a PDF file is missing from the repository: the check fails.

## Requirements *(mandatory)*

### Functional Requirements

**Navigation and language**

- **FR-001**: Every public page (including the 404 page) MUST show a minimal header with links to Home, Blog, and
  About/CV in the current language, plus the language selector and the theme button.
- **FR-002**: The site MUST serve every public page under a language prefix: `/pt/...` and
  `/en/...`. The path after the prefix is identical in both languages (`/pt/about` and
  `/en/about`; no translated slugs in this feature). URLs have no trailing slash; a URL with a
  trailing slash redirects to the form without it.
- **FR-003**: The language selector MUST offer PT and EN, indicate the active one, and on change
  open the equivalent page in the other language: the same path with the other prefix, keeping
  any query string and `#anchor`. On the 404 page, switching opens the other language's Home.
- **FR-003a**: The language selector MUST have an accessible name, mark the active language
  programmatically, be operable by keyboard, and declare each option's own language (PT label
  in Portuguese, EN label in English).
- **FR-004**: Choosing a language in the selector MUST save it in the visitor's browser so later
  visits to `/` use it. Only an explicit choice in the selector saves the language; opening a
  `/pt/...` or `/en/...` URL directly (e.g. a shared link) MUST NOT change the saved value.
- **FR-005**: Opening `/` MUST send the visitor to the saved language, or to `/pt` when there is
  none or it is invalid (see Edge Cases). The browser's `Accept-Language` MUST NOT be used.
- **FR-005a**: `/` MUST be a static page that redirects in the browser before showing any
  content: with JavaScript on, none of the page's text or links become visible before the
  redirect. No server-side code may run for this redirect. Without JavaScript, `/` MUST show a
  short Portuguese text with two links, "Português (padrão)" to `/pt` and "English" to `/en`.
  `/` MUST NOT be indexed and MUST declare `/pt` as its canonical URL.
- **FR-006**: The Blog link MUST lead to a "coming soon" page in each language until the Blog
  feature replaces it.
- **FR-007**: Unknown routes and unsupported language prefixes MUST show a "not found" page in
  Portuguese with a link to `/pt`, and respond with HTTP status 404. The 404 page is not
  indexed.

**Theme**

- **FR-008**: The site MUST have exactly two themes: light and dark. Theme rules apply to every
  page, including `/` and the 404 page. There is no "follow the system" option in the UI;
  after a visitor saves a choice, the OS preference is no longer used (clearing site data
  resets it).
- **FR-009**: With no saved choice, the theme MUST follow the operating system preference.
- **FR-010**: A theme button MUST switch between light and dark, and the choice MUST persist
  across pages and visits. A saved choice always wins over the OS preference.
- **FR-011**: Pages MUST render in the correct theme from the first paint, with no visible flash
  of the other theme on load or reload. Measurable rule: the theme marker on the document is
  already the expected one when the HTML has finished parsing, before any stylesheet-dependent
  content is shown, and it does not change afterwards during load.
- **FR-012a**: Text and interactive elements MUST meet WCAG 2.x AA contrast in both themes
  (4.5:1 for body text; 3:1 for large text, icons and focus indicators).
- **FR-012**: The theme button MUST have an accessible name that states the action (e.g.
  "Switch to dark theme") and be operable by keyboard.

**Home**

- **FR-013**: Home MUST show a short introduction (name, role, one-paragraph summary) and links
  to contact and social profiles.
- **FR-014**: Home MUST NOT show a list of blog posts in this feature.

**About / CV**

- **FR-015**: About/CV MUST show an "About me" section and a structured CV with at least:
  experience, education, skills, and languages.
- **FR-016**: The CV shown on the page and the downloadable PDFs MUST come from one structured
  source per language; the page and the PDF MUST show the same CV content in the same order
  ("same" means identical text and order, not pixel-identical rendering). The PDF contains the
  CV only (header; summary; experience; education; skills; languages). The "About me" section
  is shown on the page only, never in print or in the PDF.
- **FR-016a**: The printed CV and the PDF MUST reproduce the layout of the owner's CV PDF:
  single column, black text on white, in this order:
  1. Name as the title, in small capitals; below it the location, then one contact line with
     items separated by " | " (public email, LinkedIn, site address `italohmb.dev`).
  2. Section headings in bold uppercase: RESUMO / SUMMARY, EXPERIÊNCIA PROFISSIONAL / WORK
     EXPERIENCE, FORMAÇÃO / EDUCATION, COMPETÊNCIAS TÉCNICAS / SKILLS, IDIOMAS / LANGUAGES.
     Section content is indented under its heading.
  3. Each experience: bold "Role — Organization" line, then the period line ("Fev 2020 – Fev
     2026" / "Feb 2020 – Feb 2026"), then a bulleted list where each highlight starts with a
     bold "Title (period):" followed by its text.
  4. Education: one line per entry. Skills: one line per group as bold "Group:" followed by
     the items. Languages: one line per language with its proficiency.
  On screen, the CV keeps the same sections, order and text, styled with the site's typography
  and theme.
- **FR-017**: The page MUST have a visible "Download CV (PDF)" link that downloads the static PDF
  for the active language, served at `/cv-pt.pdf` and `/cv-en.pdf` and saved with the file
  names `Italo-Batista-CV-PT.pdf` and `Italo-Batista-CV-EN.pdf`.
- **FR-018**: Printing the About/CV page MUST produce the document described in FR-016a: no
  site header, footer, theme button, language selector, download link, "About me" section, or
  other interactive controls; black on white regardless of the active theme. Links print as
  their visible text (e.g. `contato@italohmb.dev`, `linkedin.com/in/italo-batista`) and remain
  clickable in the PDF.
- **FR-018a**: Print and PDF page format is A4 portrait with 15 mm margins.
- **FR-018b**: Page breaks MUST NOT split an experience's "Role — Organization" line from its
  period line and first highlight, MUST NOT split a single highlight across pages, and MUST NOT
  leave a section heading alone at the bottom of a page.
- **FR-018c**: Print styling is defined for About/CV only; other pages use the browser's
  default printing (out of scope).
- **FR-019**: PDFs MUST be produced ahead of time and served as static files; no PDF is
  generated when a visitor requests it.
- **FR-019a**: PDFs MUST have selectable text, declare their language (pt-BR / en), and have a
  document title ("Ítalo Batista — Currículo" / "Ítalo Batista — CV"). A fully tagged
  (screen-reader structured) PDF is not required; basic tagging is allowed where needed to
  record the document language.
- **FR-019b**: Every public page MUST be pre-built at build time; no public page may run code
  per request. An automated check MUST fail if any public page is not pre-built.

**Content and validation**

- **FR-020**: All content in this feature (UI text, Home text, About text, CV data) MUST have a
  schema, and invalid content MUST fail the build with a message naming the item and field.
- **FR-021**: Every PT content item and UI text MUST have an EN counterpart; a missing EN item
  or UI text key MUST fail the build.
- **FR-022**: The CV MUST use the owner's real CV, imported once from the owner's PT and EN CV
  PDFs into the structured source (after the import, the structured source is the only source;
  the original PDFs are not used again). Import rules:
  - PT gains every item that exists only in EN (the "Clickstream analytics (2020-21)" and
    "Additional contributions" highlights, GPA 8.54/10.0, "with Honors" on the certification),
    translated to Portuguese; PT and EN have the same items.
  - The role is "Engenheiro de Dados Sênior" (PT) / "Senior Data Engineer" (EN).
  - Spoken languages (not in the PDFs, provided by the owner): Portuguese — native; English —
    intermediate professional; Spanish — basic (localized labels in each language).
  - The phone number is NOT published anywhere (page, PDF, repository); public contact is email
    and LinkedIn.
  - The public email is `contato@italohmb.dev` on the site and in the PDFs; the owner's personal
    email address is NOT published. Receiving mail at this address MUST work before this
    feature is merged to main.
  The "About me" text is final (owner-approved, see tasks.md T044). Any future placeholder
  content MUST be marked as such and replaced before merging to main; an automated check
  enforces this.

**SEO**

- **FR-023**: Every indexed page (Home, About/CV and Blog in both languages) MUST declare its
  language (`pt-BR` or `en`), a canonical URL, and alternate links with `hreflang` `pt-BR`
  (PT URL), `en` (EN URL) and `x-default` (PT URL). `/`, the 404 page and the PDFs carry no
  alternates. The Blog "coming soon" page is indexed.
- **FR-024**: Every public page MUST have a title and description in its language.
- **FR-024a**: The site's absolute URL (used by canonical, `hreflang`, and the link in the CV
  PDFs) MUST be defined in a single place. The production value is `https://italohmb.dev`;
  previews use their own `*.vercel.app` address for canonical and alternates, and previews are
  not indexed. The PDFs always use the production address, even when generated locally.
  Changing the domain MUST only require changing that value and regenerating the PDFs.

**Quality and release**

- **FR-025**: Automated checks MUST run on every PR and every push to main. "CI green" means all
  of these required checks pass, and any failure MUST block merge: (1) lint and formatting,
  (2) type checking, (3) unit tests, (4) content validation (FR-020, FR-021), (5) PDF freshness
  (FR-027), (6) build plus the pre-built pages check (FR-019b), (7) browser smoke and
  accessibility tests (FR-026), (8) Lighthouse (FR-026a), (9) placeholder gate (FR-022), and
  (10) a successful preview deployment on the hosting platform (constitution Principle VIII).
- **FR-026**: Browser smoke tests MUST cover at least: root redirect (no saved choice, saved
  choice, invalid value, `Accept-Language` ignored, JavaScript off); language switch keeping the
  equivalent page, query and anchor, and not saving on direct URL visits; theme follows OS on
  first visit and on live OS change; no flash per FR-011; theme toggle persistence; behavior
  with storage blocked; main routes in both languages; 404 status and content; hreflang,
  canonical and `lang` per FR-023; the print layout of About/CV (FR-016a, FR-018); the PDF
  links and file names (FR-017); and WCAG 2.x A/AA automated scans in both themes.
- **FR-026a**: Automated checks MUST run Lighthouse against the built site for every main page
  in PT and EN, 3 runs per page, using the median score; any category (performance,
  accessibility, best practices, SEO) below 95 MUST fail the checks and block merge. The
  threshold is never lowered; a near-threshold failure may be re-run once, and a repeated
  failure MUST be fixed.
- **FR-027**: The PDF freshness check MUST fail when either language's PDF is missing or does not
  match its current inputs: the CV data, the profile data, and everything that defines the CV
  layout (CV display components, print styles, fonts and global styles). The failure message MUST name the
  language(s) and tell the owner to run the PDF generation command.
- **FR-028**: The repository MUST contain a `VERSION` file with the initial SemVer version and a
  `CHANGELOG.md` in Keep a Changelog format with a matching release entry.

### Key Entities

- **Locale**: one of `pt` (source, default) or `en`. Every page and content item exists in both.
- **UI messages**: the short texts of the interface (navigation labels, button names, page
  titles, "coming soon", "not found") per locale, with identical keys in both.
- **Profile**: name, role, short summary, and contact/social links shown on Home; per locale for
  translatable text, shared for URLs.
- **About text**: the "About me" narrative per locale.
- **CV**: structured data per locale with sections: experience (organization, role, period,
  location, highlights), education (institution, degree, year, details), skills (grouped), and
  languages (language, proficiency). Single source for the page and the PDF.
- **CV PDF**: a static file per locale, derived from the CV, plus a record of which CV source
  version it was built from, used by the freshness check.
- **Visitor preferences**: saved language and saved theme, stored only in the visitor's browser.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of first-time visits to `/` land on `/pt`, and 100% of visits from a browser
  with a saved language land on that language, independent of browser language settings.
- **SC-002**: Switching language from any public page lands on the equivalent page in the other
  language in 100% of smoke-tested routes.
- **SC-003**: Zero visible frames of the wrong theme on load or reload, across both themes and
  both OS preferences, in smoke tests.
- **SC-004**: Every public page scores at least 95 in each automated audit category
  (performance, accessibility, best practices, SEO) and meets WCAG 2.x AA.
- **SC-005**: A visitor can get the CV PDF in the language they are reading with a single click
  from the About/CV page.
- **SC-006**: 100% of changes to CV source data that are not followed by PDF regeneration are
  caught by the automated checks before merge.
- **SC-007**: The print preview of About/CV contains no interactive controls or site navigation
  in 100% of smoke test runs.
- **SC-008**: Hosting cost stays at zero: all public pages are served as pre-built static pages,
  with no paid service required.

## Assumptions

- Primary audience: recruiters, peers, and readers on desktop and mobile; the layout is
  responsive.
- The visual reference (clean typographic layout) guides style only; no assets, text, or code
  from the reference sites are copied.
- Contact/social links are configurable content (at least email and LinkedIn; others such as
  GitHub may be added); the exact set is content, not a requirement.
- Initial version is `0.1.0`; the first changelog entry documents this foundation.
- The CV PDFs are regenerated by the site owner (locally or by an automated job) and committed;
  automated checks only verify freshness and never generate PDFs during deploy.
- Until the translation automation (Spec 003) exists, EN content is written by hand.
- Analytics, blog posts, RSS, newsletter, and audio are out of scope.
- Hosting on the free tier with automatic production deploys from main and a preview per PR, as
  set by the constitution.
- The custom domain `italohmb.dev` is the only paid item (~US$ 13/year). It is optional under
  constitution Principle I: the site builds and runs on `*.vercel.app` without it. The plan must
  record this justification.
