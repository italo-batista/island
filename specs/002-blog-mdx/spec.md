# Feature Specification: Bilingual Blog (archive listing, posts, RSS)

**Feature Branch**: `002-blog-mdx`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Adicionar o Blog bilíngue em MDX, inspirado na leitura simples do Portfolio Blog
Starter e na estrutura multilíngue com RSS do Candeia.blog. Listagem em formato de arquivo (agrupada por ano e
mês, inspirada no Blog Archive do hereismari.github.io) com filtros por tag e data e ordenação na URL; página de
post com leitura longa, SEO, hreflang, aviso de tradução automática, paridade PT/EN obrigatória, navegação
anterior/próximo e área prevista para o player de áudio; posts recentes na Home; feeds RSS por idioma; Vercel Web
Analytics; smoke tests e teste do loader." (full text in `sdd-steps.md`, Passo 3)

## Clarifications

### Session 2026-12-18

- Q: Should this feature ship with a real first post, with no posts, or with a sample post? → A: With a real first
  post written by the owner, in PT and EN, before merge. The implementation scaffolds the post (folder, metadata,
  section outline) for the owner to fill; the Blog is not released with sample or placeholder posts.
- Q: When several tags are selected, which posts match? → A: Only posts that have all the selected tags (AND).
- Q: Which names do the URL filter parameters use? → A: English names in both languages (`tag`, `year`, `month`,
  `order`), so a filtered link survives a language switch.
- Q: Should drafts appear in preview deployments? → A: Yes, locally and in previews with a visible "Draft" badge;
  hidden in production.
- Q: Should RSS items carry the full post or only the summary? → A: The full post body (HTML) plus the summary.
- Q: How are tags written? → A: A central tag list (identifier + PT label + EN label); posts reference identifiers
  only, and unknown tags fail the build.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Read a post in either language (Priority: P1)

A visitor opens a post from a shared link, reads it comfortably in light or dark theme, switches language and lands
on the same post in the other language, then follows "next" to keep reading.

**Why this priority**: Posts are the reason the Blog exists. A published post that reads well in both languages is
the smallest slice that delivers value, even before the listing, filters or RSS exist.

**Independent Test**: Publish one post in PT and EN, open `/pt/blog/<slug>`, check long-form typography, code
highlighting in both themes, heading anchors, the language switch to `/en/blog/<slug>`, and the previous/next links.

**Acceptance Scenarios**:

1. **Given** a published post with PT and EN versions, **When** the visitor opens `/pt/blog/<slug>`, **Then** the
   page shows title, date in the PT format, reading time, tags and the full body with readable typography.
2. **Given** the visitor is on `/pt/blog/<slug>`, **When** they choose EN in the language selector, **Then** they
   land on `/en/blog/<slug>` (the same post), never on the blog listing or Home.
3. **Given** a post with a code block, **When** the visitor switches theme, **Then** the code stays highlighted and
   readable in both themes with no flash.
4. **Given** a post with subheadings, **When** the visitor hovers or focuses a subheading, **Then** an anchor link to
   that section is available and opening that link scrolls to the section.
5. **Given** three published posts A (oldest), B, C (newest), **When** the visitor reads B, **Then** the footer links
   to A as "previous" and C as "next", both in the same language; the oldest post has no "previous" and the newest has
   no "next".
6. **Given** the EN version is marked as automatic translation, **When** the visitor opens it, **Then** a discreet
   "Automatic translation" notice appears; reviewed translations and PT sources show no notice.
7. **Given** a post without an audio file, **When** the visitor opens it, **Then** no empty audio area or placeholder
   is shown.

---

### User Story 2 - Browse the archive and find posts (Priority: P1)

A visitor opens the Blog and sees every published post grouped by year and month, newest first, in compact lines.
They filter by tag or by year/month, flip the order, share the filtered link, and click a line to open the post.

**Why this priority**: This is how visitors discover content; the owner asked for this archive format with filters as
the Blog page itself.

**Independent Test**: With several posts across at least two years, open `/pt/blog`, apply a tag and a year filter,
flip the order, copy the URL into a new tab and see the same result; press Back and see the previous state.

**Acceptance Scenarios**:

1. **Given** published posts across several months, **When** the visitor opens `/pt/blog`, **Then** posts appear
   grouped by year, then month, each group with its post count, newest group and newest post first.
2. **Given** the listing, **When** the visitor reads a line, **Then** it shows title, date in the page language,
   reading time, tags and a one-line summary, and the whole line opens the post.
3. **Given** the listing, **When** the visitor selects one or more tags, **Then** only posts that have all the selected
   tags remain, and groups and counts reflect the filtered result.
4. **Given** the listing, **When** the visitor selects a year (and optionally a month in that year), **Then** only
   posts from that period remain.
5. **Given** any filter state, **When** the visitor switches the order to oldest first, **Then** both the groups and
   the posts inside each group are reversed.
6. **Given** a filtered and reordered listing, **When** the visitor copies the URL and opens it elsewhere, **Then** the
   same filters and order are applied; **When** they press Back, **Then** the previous filter state returns.
7. **Given** filters that match no post, **When** the listing updates, **Then** a clear empty-state message appears
   with an action that clears all filters.
8. **Given** JavaScript is disabled, **When** the visitor opens the listing, **Then** the full list appears in the
   default order (filters are an enhancement, not a requirement to read).

---

### User Story 3 - The owner publishes safely in two languages (Priority: P2)

The owner writes a post in PT and its EN version with the same slug, marks drafts as unpublished, and relies on the
build to reject anything incomplete or invalid before it reaches production.

**Why this priority**: The constitution requires PT/EN parity and typed content (Principles II and IV); this keeps
the Blog trustworthy, but visitors do not see it directly.

**Independent Test**: Add a PT post without the EN file and run the content check: it fails and names the slug. Add a
post with an invalid date: it fails and names the file and field. Mark a post as draft: it is absent from the
production listing, post pages, Home and RSS.

**Acceptance Scenarios**:

1. **Given** a PT post with no EN version for the same slug, **When** the content check or build runs, **Then** it
   fails with a message naming the slug.
2. **Given** a post with missing or invalid metadata (title, date, summary, tags, translation status, optional audio
   link), **When** the build runs, **Then** it fails naming the file and the field.
3. **Given** a post marked as draft, **When** the production build runs, **Then** the post appears nowhere: no page,
   no listing line, no Home entry, no RSS item, no previous/next link.
4. **Given** a post marked as draft, **When** the owner opens a preview deployment or runs the site locally, **Then**
   the post appears like a published one but carries a visible "Draft" badge on its page and listing line, and the
   preview is not indexable by search engines.
5. **Given** a post's PT and EN versions disagree on published status, **When** the build runs, **Then** it fails
   (a post is published in both languages or in neither).

---

### User Story 4 - Recent posts on Home (Priority: P2)

A visitor on Home sees the most recent posts in the current language and can open one or go to the full Blog.

**Why this priority**: Home is the main entry point; showing recent writing makes the site feel alive, but the Blog
page already exposes the same content.

**Independent Test**: With six published posts, open `/en`: the five newest appear in EN, newest first, each
opening its post, plus a link to the full Blog.

**Acceptance Scenarios**:

1. **Given** published posts, **When** the visitor opens Home, **Then** the five most recent appear in the current
   language with title and date, newest first, plus a link to the Blog.
2. **Given** no published posts, **When** the visitor opens Home, **Then** the recent-posts section is not shown.

---

### User Story 5 - Follow the Blog via RSS (Priority: P3)

A reader adds the Blog to their feed reader in their language and receives new posts.

**Why this priority**: Valued by a smaller audience; the site is fully usable without it.

**Independent Test**: Fetch `/pt/rss.xml` and `/en/rss.xml`, validate them as RSS 2.0, and check each page's head for
the autodiscovery link of its language.

**Acceptance Scenarios**:

1. **Given** published posts, **When** a reader fetches `/pt/rss.xml`, **Then** they get a valid RSS 2.0 feed with
   the PT posts (title, summary, full post body, canonical link, publication date), newest first.
2. **Given** any page in EN, **When** a feed reader inspects the page head, **Then** it finds the EN feed through
   autodiscovery; a visible RSS link also exists on the Blog page or in the footer.

---

### User Story 6 - The owner sees how many people visit (Priority: P3)

The owner checks page views per page without adding cookies, consent banners or cost.

**Why this priority**: Useful feedback for the owner, invisible to visitors.

**Independent Test**: Deploy a preview, visit a few pages, and see the visits in the hosting provider's analytics
panel; confirm that no cookie is set and that the Lighthouse scores stay at or above the threshold.

**Acceptance Scenarios**:

1. **Given** the site is deployed with analytics enabled, **When** visitors open pages, **Then** page views are counted
   per page in the hosting provider's free analytics, without cookies or a consent banner.
2. **Given** a local build or CI run, **When** pages load, **Then** no analytics data is sent and nothing breaks.

---

### Edge Cases

- **No published posts**: the Blog page shows a friendly "no posts yet" message (not the filter empty state); Home
  hides the recent-posts section; the RSS feeds are valid with zero items.
- **Unknown slug** (`/pt/blog/does-not-exist`): the localized "not found" page from Spec 001 is shown.
- **Unknown or invalid URL filter values** (a tag that does not exist, `year=abc`, month without year): invalid values
  are ignored and the listing behaves as if they were absent; the URL is not rewritten in a way that breaks Back.
- **Language switch on a filtered listing**: the visitor lands on the other language's listing with the same filters
  and order, because tags have one shared identity across languages.
- **Several posts on the same day**: the order is stable (by date, then title) so previous/next and the listing never
  change between builds.
- **Single post**: it has neither previous nor next link.
- **Very long title or many tags**: lines wrap without breaking the layout on a 320 px wide screen.
- **Post date in the future**: treated like any other published post (no scheduling in this feature).
- **Keyboard-only use and reduced motion**: anchors and filters work with keyboard only and respect reduced-motion
  preferences.
- **Translation status inconsistency**: the PT version is always the source; an EN version marked "source" fails the
  build.

## Requirements _(mandatory)_

### Functional Requirements

**Content and validation**

- **FR-001**: Each post MUST exist as one shared slug with a PT version and an EN version; the slug is the same in
  both languages and in both URLs (`/pt/blog/<slug>`, `/en/blog/<slug>`).
- **FR-002**: Each post version MUST declare: title, publication date, one-line summary, tags (zero or more),
  published flag, translation status (`source` for PT; `auto` or `reviewed` for EN), the hash of the PT source the
  EN was based on (EN only), and an optional audio link.
- **FR-003**: Invalid or missing metadata MUST fail the content check and the build, naming the file and the field.
- **FR-004**: A PT post without its EN version (or the reverse) MUST fail the content check and the build with a
  message naming the slug.
- **FR-005**: The published flag MUST match between the two versions of a post; a mismatch fails the build.
- **FR-006**: Drafts MUST NOT appear in production anywhere (post page, listing, Home, RSS, previous/next, sitemap
  when one exists, or any generated index).
- **FR-006a**: In local development and preview deployments, drafts MUST be shown with a visible "Draft" badge (in the
  page language) on the post page and listing line, so the owner can review them; preview deployments MUST NOT be
  indexable by search engines. RSS feeds never include drafts, in any environment.
- **FR-007**: Tags MUST be declared once in a central tag list, each with a shared identifier, a PT label and an EN
  label. Posts reference tags only by identifier; both versions of a post MUST reference the same set of tags. An
  unknown identifier, a tag without both labels, a duplicate identifier, or a PT/EN tag-set mismatch fails the build
  naming the file and tag.

**Blog listing (`/pt/blog`, `/en/blog`)**

- **FR-008**: The Blog page MUST replace the Spec 001 "coming soon" page and list all published posts of the
  current language grouped by year and then month, showing each group's post count.
- **FR-009**: The default order MUST be newest first, for groups and for posts inside groups.
- **FR-010**: Each listing line MUST show title, publication date formatted for the page language, estimated reading
  time, tags and the one-line summary; the whole line MUST be a single link to the post.
- **FR-011**: Visitors MUST be able to filter by one or more tags (a post matches only if it has all selected tags), by
  year, and by month within the selected year; filters combine with AND across kinds.
- **FR-012**: Visitors MUST be able to switch between newest-first and oldest-first; the switch reverses groups and
  posts inside groups.
- **FR-013**: Groups and counts MUST reflect the active filters.
- **FR-014**: Filters and order MUST be kept in the page URL so that the link can be shared and the browser Back and
  Forward buttons move between filter states. Parameter names are English and identical in both languages: `tag`
  (repeatable, value = shared tag identifier), `year`, `month` (1–12, only with `year`) and `order` (`newest` |
  `oldest`; `newest` is the default and may be omitted), e.g. `/pt/blog?tag=dados&year=2026&month=3&order=oldest`.
- **FR-015**: When filters match no post, the page MUST show an empty-state message with an action that clears all
  filters.
- **FR-016**: Without JavaScript the page MUST show the full list in the default order.
- **FR-017**: Filtering and sorting MUST run in the visitor's browser over data produced at build time; no server
  computation per request.
- **FR-018**: Filter and order controls MUST be keyboard operable, have accessible names, and announce result count
  changes to assistive technology.

**Post page (`/pt/blog/<slug>`, `/en/blog/<slug>`)**

- **FR-019**: The post page MUST show title, date in the page language, reading time, tags and the body with
  typography tuned for long reading (comfortable line length, spacing and hierarchy).
- **FR-020**: The body MUST support headings with anchor links, paragraphs, lists, quotes, links, inline code, code
  blocks with syntax highlighting readable in both themes, and optimized images with alternative text.
- **FR-021**: Changing language on a post MUST open the same post in the other language.
- **FR-022**: The page MUST include title, description, canonical URL, Open Graph and Twitter Card metadata, and
  `hreflang` links for PT, EN and `x-default` (PT) pointing to the two versions of the same post.
- **FR-023**: When the version shown has translation status `auto`, the page MUST show a discreet "Automatic
  translation" notice in the page language; no notice for `reviewed` or `source`.
- **FR-024**: The post footer MUST link to the previous (older) and next (newer) published post in the same
  language, with their titles; links are omitted at the ends of the list.
- **FR-025**: The post header MUST reserve a place for a future audio player that renders nothing when the post
  has no audio link.

**Home**

- **FR-026**: Home MUST show the five most recent published posts of the current language (title and date, newest
  first) and a link to the Blog; the section is hidden when there are no posts. This supersedes Spec 001 FR-014.

**RSS**

- **FR-027**: The site MUST publish one valid RSS 2.0 feed per language at `/pt/rss.xml` and `/en/rss.xml`, with
  the channel title, description and link, and per item the title, summary, full post body as HTML (code blocks
  readable without site styles, images and links with absolute URLs), canonical link and publication date, newest
  first.
- **FR-028**: Every page MUST advertise its language's feed in the page head (autodiscovery), and a visible RSS link
  MUST exist on the Blog page or in the footer.

**Analytics**

- **FR-029**: The deployed site MUST count page views per page using the hosting provider's free, cookie-free web
  analytics, with no consent banner, no added cost, and no impact that drops any Lighthouse category below 95.
- **FR-030**: Analytics MUST be inert outside the deployed site (local runs and CI send nothing and never fail
  because of it).

**Quality and constraints**

- **FR-031**: Automated end-to-end tests MUST cover: grouped listing, tag filter, date filter, ordering, empty state,
  shared filter URL and Back, clicking a line to open the post, post page content, previous/next, language switch on
  a post, Home recent posts, and both RSS feeds.
- **FR-032**: An automated test MUST prove that a PT post without its EN version fails the content validation.
- **FR-033**: All Blog pages, post pages and feeds MUST be generated at build time and served statically; the
  `check:static` gate from Spec 001 MUST keep passing.
- **FR-034**: All new UI text MUST exist in PT and EN (parity check from Spec 001 applies); the accessibility (axe,
  WCAG AA) and Lighthouse (≥ 95 in all four categories) gates MUST keep passing on Blog and post pages.

### Key Entities

- **Post**: a piece of writing identified by a slug; has exactly two versions (PT, EN) and a published flag shared by
  both.
- **Post version**: one language of a post; title, date, summary, tags, body, reading time (derived), translation
  status, source hash (EN), optional audio link.
- **Tag**: entry of the central tag list: shared identifier, PT label, EN label; posts reference it by identifier;
  used for display and filtering.
- **Archive group**: derived grouping of post versions by year and month with a count; depends on active filters.
- **Listing index**: build-time data per language with what the listing needs (slug, title, date, reading time,
  tags, summary) used by in-browser filtering.
- **Feed**: per-language RSS document built from published post versions.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A visitor finds a post by tag or by year/month in 3 interactions or fewer from the Blog page.
- **SC-002**: 100% of language switches on a post page land on the same post in the other language (end-to-end test).
- **SC-003**: Applying or clearing a filter updates the list with no visible delay (under 100 ms perceived) on a
  mid-range phone with 200 posts.
- **SC-004**: 100% of shared filter URLs reproduce the same filtered list when opened in a new browser.
- **SC-005**: A PT post without EN, an invalid metadata field, or a published-flag mismatch is rejected before
  deployment in 100% of cases, with a message naming the slug or file.
- **SC-006**: Blog and post pages score ≥ 95 in all four Lighthouse categories (median of 3 runs) and have zero axe
  violations, in both languages and both themes.
- **SC-007**: Both RSS feeds pass an RSS 2.0 validator with zero errors.
- **SC-008**: Monthly hosting cost stays at zero after the feature ships, including analytics.

## Assumptions

- Initial content: the feature ships with one real first post written by the owner, in PT and EN (see
  Clarifications). The implementation prepares the post folder and metadata so the owner only writes the text.
- Until Spec 003, the EN versions are written by hand; the translation metadata exists now so Spec 003 can use it.
- Reading time is estimated from word count at about 200 words per minute, rounded up, minimum 1 minute.
- The hosting provider's free analytics tier fits the expected traffic; above its limit, collection pauses without
  cost.
- Post images are versioned in the repository (`public/blog/<slug>/`) and optimized at build time; no external
  image host.
- The visual refresh (Spec 007) may restyle these pages later; this feature uses the Spec 001 visual base.
- Search (#21), comments (#22), pagination (#23), scheduled publishing (#24) and per-tag pages (#25) are out of
  scope; they are tracked as future issues.
