# Contract: Blog routes, feeds and metadata

Extends [Spec 001 routes](../../001-site-foundation/contracts/routes.md). All routes are prerendered; no route runs
code per request; no middleware.

| Path | Content | Indexed | Spec |
|---|---|---|---|
| `/pt/blog`, `/en/blog` | Archive listing (replaces "coming soon"), filters, order, RSS link | Yes | FR-008–FR-018, FR-028 |
| `/pt/blog/<slug>`, `/en/blog/<slug>` | Post page | Yes (production) | FR-019–FR-025 |
| `/pt/rss.xml`, `/en/rss.xml` | RSS 2.0, `Content-Type: application/rss+xml; charset=utf-8` | — | FR-027 |
| `/blog/<slug>/<file>` | Post images (static files in `public/`) | — | FR-020 |
| `/pt`, `/en` | Home + "Recent posts" (5, hidden when none) | Yes | FR-026 |
| `/pt/blog/<unknown>` | Localized 404 (`dynamicParams = false`) | No | Edge cases |

Language switch keeps path, query and hash (`/pt/blog/x?tag=dados` → `/en/blog/x?tag=dados`), as in Spec 001.

## Listing URL parameters

`/<locale>/blog?tag=<id>&tag=<id>&year=<yyyy>&month=<1-12>&order=<newest|oldest>`

- Same names and values in both languages; `tag` values are tag identifiers (not labels).
- Every filter change pushes a history entry (Back/Forward restore the previous state).
- Invalid values are ignored; the URL is not rewritten automatically.
- "Clear filters" navigates to `/<locale>/blog` (removes every parameter, including `order`).

## Listing markup contract (used by e2e tests)

| Element | Selector / semantics |
|---|---|
| Year group | `<section data-year="2026">` with `<h2>` "2026 (n)" |
| Month group | `<section data-month="2026-03">` with `<h3>` localized month name + count |
| Entry | `<article data-slug="…">` containing one `<a>` wrapping title, date (`<time datetime>`), reading time, tags, summary |
| Draft badge | `[data-draft]` inside entry/post header, text "Rascunho" / "Draft" |
| Filter controls | tag toggles (`aria-pressed`), year and month `<select>` with labels, order toggle; region `role="status"` announcing "N posts" |
| Empty state | `[data-empty-state]` with a "Clear filters" button |
| No posts at all | `[data-no-posts]` |

## Post page markup contract

| Element | Selector / semantics |
|---|---|
| Header | `<h1>`, `<time datetime="YYYY-MM-DD">`, reading time, tag list |
| Auto-translation notice | `[data-auto-translation]` only when EN is `auto` |
| Audio slot | renders nothing without `audioUrl` (no element) |
| Body | `<div class="prose">`; headings have `id` and an anchor link |
| Previous/next | `<nav aria-label>` with `[rel="prev"]` (older) and `[rel="next"]` (newer), omitted at the ends |

## Head metadata

Every page (Spec 001 rules) plus:

- `<link rel="alternate" type="application/rss+xml" title="…" href="{SITE_URL}/{locale}/rss.xml">`
- Preview builds: `<meta name="robots" content="noindex">`

Post pages additionally:

- `<title>`: `{post title} — Ítalo Batista`; `<meta name="description">`: summary
- canonical `{SITE_URL}/{locale}/blog/{slug}`; hreflang `pt-BR`, `en`, `x-default` → PT version
- `og:type=article`, `og:title`, `og:description`, `og:url`, `og:locale`, `article:published_time`, `article:tag`
- `twitter:card=summary`, `twitter:title`, `twitter:description`

## Analytics

On Vercel builds only: the Vercel Web Analytics script (`/_vercel/insights/script.js`). No cookies. Absent from
local and CI builds.
