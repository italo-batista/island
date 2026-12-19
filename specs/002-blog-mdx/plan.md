# Implementation Plan: Bilingual Blog (archive listing, posts, RSS)

**Branch**: `002-blog-mdx` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/002-blog-mdx/spec.md`

## Summary

Replace the "coming soon" Blog with a bilingual MDX blog that stays fully static on Vercel Hobby. Posts live in
`content/posts/<slug>/{pt,en}.mdx`. A small loader validates them (`gray-matter` + Zod), and a central
`content/tags.json` holds the tag list. PT/EN parity, matching `published`/`date`/tags, `sourceHash` and image alt
text are enforced in `content:check` and `prebuild`.

- **Rendering**: posts are rendered at build time with `@mdx-js/mdx`, `rehype-pretty-code` (Shiki dual themes),
  heading anchors and `@tailwindcss/typography`. `@mdx-js/mdx` replaces `next-mdx-remote`, which is archived
  (research R1).
- **Blog page**: it is an archive grouped by year/month. The server prerenders the full list. A client component
  under `Suspense` applies the `tag`/`year`/`month`/`order` URL filters in the browser.
- **Post pages**: they get SEO and OpenGraph metadata, `hreflang`, an automatic-translation notice,
  previous/next links and a reserved audio slot.
- **Home and RSS**: Home shows the five newest posts. Static RSS feeds carry the full post HTML.
- **Analytics**: Vercel Web Analytics is rendered only on Vercel builds.
- **Drafts**: they appear with a badge in dev and on previews, never in production.
- **Tests**: e2e and Lighthouse run against fixture posts (`ISLAND_POSTS_DIR`).

## Technical Context

**Language/Version**: TypeScript (strict) on Node.js 26 LTS (`.nvmrc`)

**Primary Dependencies**:

- Existing: Next.js 16.5 (App Router), React 19.3, next-intl 4, Tailwind CSS 4, Zod 4.
- New:
  - Content and rendering: `@mdx-js/mdx` 3, `gray-matter` 4, `remark-gfm`, `rehype-slug`,
    `rehype-autolink-headings`, `rehype-pretty-code` 0.14 + `shiki` 4, `@tailwindcss/typography`.
  - RSS HTML: `remark-parse`, `remark-mdx`, `remark-rehype`, `rehype-stringify`.
  - Analytics: `@vercel/analytics` 2.
- Rationale for each choice: [research.md](research.md).

**Storage**: Versioned files in the repo (`content/posts`, `content/tags.json`, `public/blog/<slug>/`). No database.

**Testing**: Vitest (loader, schemas, cross-file checks, reading time, grouping/filter logic, RSS builder),
Playwright + axe (listing, filters, history, post, language, Home, RSS, drafts hidden), Lighthouse CI on Blog and
a post page. Fixture posts in `tests/fixtures/posts`.

**Target Platform**: Vercel Hobby, static output on the CDN; evergreen desktop and mobile browsers.

**Project Type**: Static-first web application (single Next.js project).

**Performance Goals**:

- Lighthouse ≥ 95 in all four categories on `/pt/blog`, `/en/blog` and a post page (median of 3).
- Filter changes render in under 100 ms with 200 posts (SC-003).

**Constraints**:

- No per-request code. `check:static` must list every post page and both feeds as prerendered.
- No paid service. Analytics stays within the free tier and is absent from CI.
- WCAG AA in both themes, including code tokens.
- PT/EN parity and tag parity are enforced at build.

**Scale/Scope**:

- Tens of posts in the first years, designed for up to about 200.
- New routes per post: 2 pages. Fixed new routes: 2 feeds.
- One author.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How this plan complies | Status |
|---|---|---|
| I. Zero cost on Hobby | Every post page and feed is prerendered (`generateStaticParams`, `dynamicParams = false`, `force-static`). Filtering runs in the browser, and `check:static` enforces all of this. Web Analytics and image optimization stay within free Hobby limits. Analytics is optional: the site builds and serves without it (R9). If the image limit is reached, `images.unoptimized` keeps cost at zero (R6) | ✅ |
| II. Bilingual, PT source | Same slug in PT and EN, and a missing counterpart fails the build. Tags are one shared list with PT/EN labels. EN carries `sourceHash` + `translationStatus` (R14). The language switch keeps the same post and filters | ✅ |
| III. Simplicity & a11y | Archive layout in compact lines. Highlighting uses theme CSS variables, so there is no flash. Controls are keyboard operable with live result counts. Axe runs on Blog and post pages, and Lighthouse ≥ 95 includes a post page | ✅ |
| IV. Typed content | Zod schemas for frontmatter and tags, plus cross-file checks (parity, published, tags, images, MDX compile) in `prebuild`/`content:check` | ✅ |
| V. Single CV source | Not affected. CV inputs and the PDF hash are unchanged | ✅ |
| VI. Extensible, no excess | `audioUrl` is optional now and has no UI yet. Every new dependency maps to a requirement (R1–R9); the `reading-time` and RSS-library dependencies were avoided. Feeds are Route Handlers under `[locale]`, the same mechanism a future newsletter endpoint would use. Search, comments, pagination, scheduling and per-tag pages are deferred (#21–#25) | ✅ |
| VII. Automated quality | New unit and e2e tests cover every behavior in FR-031/FR-032. The CI jobs stay the same, with fixtures for e2e/Lighthouse. Smoke tests for language, theme, routes and print keep running | ✅ |
| VIII. Versioning & flow | `VERSION` 0.1.0 → 0.2.0 (MINOR: new feature), a CHANGELOG entry, branch `002-blog-mdx` → PR → preview → `main`, tag `v0.2.0` after merge | ✅ |

**Post-design re-check (after Phase 1)**: ✅ No violations.

- **Deviation from the requested stack**: `next-mdx-remote` is replaced by `@mdx-js/mdx` because the former is
  archived (R1). This is a library swap that the plan anticipated, not a principle change.
- **New paid service**: none.
- **New runtime code**: none. Feeds are static Route Handlers.

## Project Structure

### Documentation (this feature)

```text
specs/002-blog-mdx/
├── plan.md              # This file
├── research.md          # Phase 0 (R1–R16)
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── routes.md          # routes, URL params, markup and head contracts
│   ├── content-schemas.md # files, frontmatter, validation rules, sourceHash
│   └── scripts.md         # script/CI changes, build-time env vars
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
content/
├── tags.json                          # NEW central tag list
└── posts/<slug>/{pt,en}.mdx           # NEW first real post (scaffolded as draft)
public/blog/<slug>/                    # NEW post images
messages/{pt,en}.json                  # + blog, post, filters, rss, home.recent strings

src/
├── app/[locale]/
│   ├── page.tsx                       # + RecentPosts
│   ├── blog/page.tsx                  # archive listing (replaces "coming soon")
│   ├── blog/[slug]/page.tsx           # NEW post page
│   └── rss.xml/route.ts               # NEW static feed per locale
├── components/
│   ├── blog/
│   │   ├── ArchiveList.tsx            # NEW server-rendered grouped list (also the no-JS fallback)
│   │   ├── BlogFilters.tsx            # NEW client: useSearchParams, filters, order, status region
│   │   ├── PostEntry.tsx              # NEW one listing line
│   │   ├── PostHeader.tsx             # NEW title, date, reading time, tags, notices, audio slot
│   │   ├── PostBody.tsx               # NEW evaluates MDX with components (img → next/image, headings)
│   │   ├── PostNav.tsx                # NEW previous/next
│   │   └── RecentPosts.tsx            # NEW Home section
│   └── site/DocumentShell.tsx         # + <Analytics/> on Vercel builds, preview noindex
├── lib/
│   ├── blog/
│   │   ├── load.ts                    # NEW read ISLAND_POSTS_DIR, parse, validate, sort, derive fields
│   │   ├── mdx.ts                     # NEW shared remark/rehype plugin config
│   │   ├── archive.ts                 # NEW pure: parse URL params, filter, group, order
│   │   ├── reading-time.ts            # NEW
│   │   ├── source-hash.ts             # NEW
│   │   ├── rss.ts                     # NEW feed XML builder + MDX→HTML pipeline
│   │   └── env.ts                     # NEW showDrafts / isVercel / isPreview (build time)
│   ├── content/schemas.ts             # + TagsSchema, PostFrontmatter PT/EN
│   ├── content/check.ts               # + posts/tags checks, --release rule
│   └── seo/metadata.ts                # + article fields, Twitter card, RSS alternate, noindex
└── styles/globals.css                 # + typography plugin, prose tokens, Shiki dual-theme CSS

scripts/check-static.ts                # + post pages and feeds
tests/
├── fixtures/posts/…                   # NEW ~8 fixture posts + fixtures tags
├── unit/{blog-load,blog-check,archive,reading-time,source-hash,rss}.test.ts   # NEW
└── e2e/{blog-list,blog-filters,post,home-recent,rss}.spec.ts                  # NEW; a11y/seo specs extended
.github/workflows/ci.yml               # ISLAND_POSTS_DIR in build-and-e2e and lighthouse
lighthouserc.json                      # + post page URLs
VERSION, CHANGELOG.md                  # 0.2.0
```

**Structure decision**: Single Next.js project, as in Spec 001. Blog logic sits in `src/lib/blog/` as pure,
unit-testable modules. The page components stay thin. Validation stays in the shared `content:check` path, so the
build and CI reject the same errors.

## Complexity Tracking

No constitution violations to justify.

## Open items for the owner

- Write the first real post (PT and EN) and publish it before merge. The `content-ready` job fails until then.
- Enable Web Analytics in the Vercel dashboard.
