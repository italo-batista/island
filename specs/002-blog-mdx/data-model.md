# Data Model: Bilingual Blog (Spec 002)

All data lives in versioned files and is validated at build time (Principle IV). Exact schemas:
[contracts/content-schemas.md](contracts/content-schemas.md).

## Tag (`content/tags.json`)

| Field | Type | Rules |
|---|---|---|
| identifier (object key) | string | lowercase kebab-case ASCII, unique; used in post frontmatter and in the `tag` URL parameter |
| `pt` | string | non-empty PT label |
| `en` | string | non-empty EN label |

A tag may exist without posts (it is then not offered as a filter).

## Post

Identified by **slug** = folder name `content/posts/<slug>/` (lowercase kebab-case ASCII, unique). A post has
exactly two versions: `pt.mdx` (source) and `en.mdx`.

Post-level rules (across versions):

- Both files exist (FR-004).
- `published` is equal in both (FR-005).
- `tags` contain the same set of identifiers in both (FR-007).
- `date` is equal in both (one publication date per post).

## Post version (`content/posts/<slug>/<locale>.mdx`)

Frontmatter:

| Field | Type | PT | EN | Rules |
|---|---|---|---|---|
| `title` | string | required | required | non-empty |
| `date` | `YYYY-MM-DD` | required | required | valid calendar date; equal in PT and EN |
| `summary` | string | required | required | non-empty, single line, ≤ 200 chars |
| `tags` | string[] | required | required | may be empty; each a known tag identifier; no duplicates |
| `published` | boolean | required | required | equal in PT and EN |
| `translationStatus` | enum | `source` | `auto` \| `reviewed` | PT must be `source`; EN must not be `source` |
| `sourceHash` | hex SHA-256 | absent | required | 64 lowercase hex chars; definition in research R14; stale → warning |
| `audioUrl` | URL | optional | optional | absolute `https` URL or site path; unused UI until Spec 005 |

Unknown frontmatter keys fail validation (strict objects), so typos are caught; new optional fields (Principle VI)
are added to the schema without touching existing posts.

Body (MDX): headings, paragraphs, lists, quotes, links, inline code, fenced code with language, images with
non-empty alt text (`![alt](/blog/<slug>/file.webp)`).

Derived at build time:

| Derived field | Rule |
|---|---|
| `readingMinutes` | words (body without code, JSX tags, URLs) ÷ 200, rounded up, min 1 |
| `year`, `month` | from `date` string |
| `url` | `/<locale>/blog/<slug>` |
| `isDraft` | `!published` (only present in builds where drafts are shown) |

## Visibility by environment

| Build | Published posts | Drafts |
|---|---|---|
| Production (`VERCEL_ENV=production`), CI | everywhere | nowhere |
| Preview (`VERCEL_ENV=preview`) | everywhere | pages, listing, Home, previous/next with "Draft" badge; never RSS |
| Local dev (`next dev`) | everywhere | same as preview |

## Listing index entry (per locale, passed to the listing client component)

`{ slug, title, date, year, month, readingMinutes, tags: [{ id, label }], summary, isDraft }`, sorted by the
default order (date desc, title, slug).

## Archive group (derived in the browser from the filtered index)

`{ year, months: [{ month, count, entries }], count }`; order follows `order` (newest/oldest) for years, months
and entries.

## Filter state (URL)

| Param | Values | Default | Invalid value |
|---|---|---|---|
| `tag` | repeatable known tag id | none | ignored |
| `year` | 4-digit year | none | ignored |
| `month` | 1–12, only with `year` | none | ignored (also when `year` is absent) |
| `order` | `newest` \| `oldest` | `newest` (omitted from URL) | ignored |

Matching: all selected tags (AND) ∧ year ∧ month.

## Feed (per locale)

Channel: site title, localized description, `link` = `<site>/<locale>/blog`, `language` = `pt-BR` / `en`,
`lastBuildDate` = newest post date. Item: `title`, `link` and `guid` (permalink) = canonical post URL,
`pubDate` (RFC 822), `description` = summary, `content:encoded` = full HTML body, `category` per tag label.
Published posts only, newest first.

## State transitions

```text
draft (published: false) ──owner sets published: true in PT and EN──▶ published
published ──owner sets published: false──▶ draft (removed from production on next deploy)
EN reviewed/auto + PT changed ──▶ stale (warning now; handled by Spec 003)
```
