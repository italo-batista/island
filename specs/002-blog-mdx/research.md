# Research: Bilingual Blog (Spec 002)

Decisions for the Technical Context of [plan.md](plan.md). Versions were checked on npm and GitHub on
2026-12-18 and are pinned at implementation.

## R1. MDX renderer: `@mdx-js/mdx` instead of `next-mdx-remote`

- **Decision**: Compile and run each post with `evaluate()` from `@mdx-js/mdx` (v3) inside Server Components,
  with `react/jsx-runtime`. Frontmatter is read with `gray-matter` before compiling; the body goes to MDX.
- **Rationale**: The input asked for `next-mdx-remote/rsc`, but `hashicorp/next-mdx-remote` is **archived on
  GitHub** (read-only; last release 6.0.0). `sdd-steps.md` already planned for this ("se o renderizador morrer,
  troca-se só ele"). `@mdx-js/mdx` is the core library that `next-mdx-remote` wrapped, maintained by the MDX team
  (repo active in Dec/2026). The rest of the loader design (own loader, `gray-matter`, Zod) is unchanged, and
  evaluation happens at build time only (pages are prerendered), so no code runs per request.
- **Alternatives considered**:
  - `next-mdx-remote/rsc` 6.0.0: works today, but archived means no fixes for future React/Next releases.
  - `@next/mdx` with dynamic `import()` of `.mdx` files: maintained by Vercel, but frontmatter needs extra remark
    plugins, Turbopack only accepts serializable plugin options, and it couples content to the bundler.
  - Contentlayer, Velite: excluded by the owner (`sdd-steps.md`).
- **Security note**: MDX executes code. Posts are written only by the owner and reviewed in PRs, so this is the
  same trust level as the source code.

## R2. Static listing that reads the URL (filters and order)

- **Decision**: `/[locale]/blog` stays a static page. The server renders the full grouped list (default order) as
  the fallback of a `<Suspense>` boundary; inside it, a small client component calls `useSearchParams()`, parses
  `tag`, `year`, `month`, `order`, and re-renders the filtered list from the listing index passed as props.
  Filter changes call `router.push("?…", { scroll: false })` so each change is a history entry (Back works).
- **Rationale**: Reading `searchParams` in the page would make the route dynamic (a function per request,
  against Principle I). With `useSearchParams` under `Suspense`, Next prerenders the fallback HTML, so without
  JavaScript the visitor gets the full list (FR-016), and with JavaScript the filtered view appears after
  hydration. The index is part of the prerendered page payload, so no extra request is needed.
- **Alternatives considered**: a separate `index.json` fetched by the client (extra request, no gain at this
  scale); pre-generating one page per filter combination (combinatorial, not shareable for multi-tag).

## R3. Syntax highlighting in both themes

- **Decision**: `rehype-pretty-code` 0.14 with Shiki 4, dual themes `github-light-high-contrast` / `github-dark`, run at build.
  CSS switches token colors with the existing theme selectors: `html.dark` uses `--shiki-dark`, and the
  `prefers-color-scheme: dark` fallback (no theme class yet) does the same.
- **Rationale**: Highlighting happens on the server at build time (no client JS); dual themes emit both colors as
  CSS variables, so switching theme needs no re-render and causes no flash. Both themes are checked by axe in the
  e2e suite. The first run showed `github-light` tokens below AA, so the light theme is the high-contrast variant.
- **Alternatives considered**: client-side highlighters (JS cost, flash); Prism (no dual-theme output).

## R4. Long-form typography

- **Decision**: `@tailwindcss/typography` registered with `@plugin` in `globals.css` (Tailwind v4), with the
  `prose` colors mapped to the existing tokens (`--fg`, `--muted`, `--accent`, `--border`).
- **Rationale**: Proven defaults for measure, rhythm, lists, quotes and code; token mapping keeps both themes and
  AA contrast consistent with Spec 001 and lets Spec 007 restyle in one place.

## R5. Heading anchors

- **Decision**: `rehype-slug` + `rehype-autolink-headings` (`behavior: "append"`, visually hidden text "Link to
  section" localized via a heading component, visible on hover/focus).
- **Rationale**: Small, stable unified plugins (no recent releases because they are complete). `github-slugger`
  handles accented PT headings.

## R6. Post images

- **Decision**: Images live in `public/blog/<slug>/` and are referenced in MDX as `/blog/<slug>/file.webp`. The MDX
  `img` element maps to `next/image`; width and height are read at build time with `sharp` (already installed by
  Next), and `alt` is required (content check fails on an image without alt text).
- **Rationale**: Prevents layout shift (Lighthouse), serves responsive sizes, keeps images versioned with the repo.
  Vercel Hobby includes image optimization within free limits; a personal blog's image count is far below them.
  If the limit is ever reached, `images.unoptimized` serves the committed files unchanged, still at zero cost.
- **Alternatives considered**: co-locating images next to the MDX with static imports (does not work with
  runtime-evaluated MDX); external image host (extra service).

## R7. Reading time

- **Decision**: Own function: words of the body without code fences, JSX tags and URLs, divided by 200, rounded
  up, minimum 1 minute.
- **Rationale**: Ten lines of code; the `reading-time` package has had no release since 2022 (Principle VI).

## R8. RSS feeds with the full post

- **Decision**: Route Handlers `src/app/[locale]/rss.xml/route.ts` with `dynamic = "force-static"`,
  `generateStaticParams` for both locales and `dynamicParams = false`. Item HTML comes from a separate unified
  pipeline over the same MDX source: `remark-parse` + `remark-mdx` + `remark-gfm` → `remark-rehype` →
  absolute-URL rewrite for links and images → `rehype-stringify`. Code blocks stay as plain `<pre><code>`
  (readable without site CSS); unknown JSX components are dropped. XML is written by a small typed builder with
  escaping and `content:encoded` in CDATA.
- **Rationale**: Prerendered feeds are served by the CDN with no function cost. A unified pipeline avoids
  importing `react-dom/server` in a route handler and gives deterministic, style-free HTML that feed readers
  handle well. An own builder (~60 lines, unit-tested, validated against the W3C feed validator rules) avoids a
  dependency for a fixed, small format.
- **Alternatives considered**: `feed` package (maintained, but one more dependency for what is a fixed template);
  rendering React to string (fragile inside route handlers).

## R9. Web Analytics without cookies, cost or CI noise

- **Decision**: `@vercel/analytics` 2.x, `<Analytics />` from `@vercel/analytics/next` in `DocumentShell`,
  rendered only when the build runs on Vercel (`process.env.VERCEL === "1"`, read at build time).
- **Rationale**: Vercel Web Analytics is cookie-free and included in Hobby (collection pauses at the free limit;
  no charge). Outside Vercel the script endpoint does not exist; rendering the component in CI would add a 404 and
  a console error, which costs Lighthouse Best Practices points (already tight, issue #14). Gating at build time
  makes local and CI runs send nothing (FR-030).
- **Owner action**: enable Web Analytics in the Vercel project dashboard.

## R10. Drafts per environment and preview indexing

- **Decision**: One build-time flag `showDrafts = VERCEL_ENV === "preview" || NODE_ENV === "development"`.
  When true, drafts are included with a "Draft" badge (page and listing line) but never in RSS. Preview builds also
  emit `<meta name="robots" content="noindex">` on every page (Vercel already sends `X-Robots-Tag: noindex` on
  preview URLs; the meta is a second guard). CI builds behave like production.
- **Rationale**: Matches the clarification (drafts reviewable on the PR preview, hidden in production) with no
  runtime code.

## R11. Test content separate from real content

- **Decision**: The loader reads posts from `ISLAND_POSTS_DIR` (default `content/posts`). E2E and Lighthouse CI
  jobs build with `ISLAND_POSTS_DIR=tests/fixtures/posts`: about eight fixture posts over two years and several
  months, shared tags, one `auto` translation, one draft, one with code and image, one with long title.
- **Rationale**: The real blog starts with one post (clarification), which cannot exercise grouping, filters,
  ordering and previous/next. Fixtures keep tests stable when real posts change. The `quality` and
  `content-ready` jobs and Vercel builds always use real content.

## R12. Tags

- **Decision**: Central `content/tags.json` mapping identifier → `{ pt, en }` labels. Identifiers are lowercase
  kebab-case ASCII (`dados`, `engenharia-de-dados`). Posts list identifiers; both versions must list the same
  set.
- **Rationale**: Clarification Q5. The identifier is also the `tag` URL value, so links survive language switches.

## R13. Dates, ordering and previous/next

- **Decision**: Frontmatter `date` is `YYYY-MM-DD` (YAML may parse it as a Date; the schema normalizes both to the
  string). Order: date desc, then PT title, then slug (stable across builds). Groups by year then month (from the
  date string, no time zone). Previous = next older published post, next = next newer, same language.
- **Rationale**: Deterministic output (FR edge case "several posts on the same day").

## R14. `sourceHash` before Spec 003

- **Decision**: `sourceHash` = SHA-256 (hex) of the PT version's translatable parts: `title`, `summary` and body,
  joined with a fixed separator, line endings normalized to LF. Required on EN. `content:check` fails when it is
  missing or malformed and prints the expected value; when it differs from the current PT, it only warns
  (stale-translation handling belongs to Spec 003's `translate:status`).
- **Rationale**: Principle II requires the metadata now; Spec 003 reuses the same definition.

## R15. Metadata, OpenGraph, autodiscovery

- **Decision**: Extend `buildPageMetadata` with optional `type: "article"`, `publishedTime`, `tags`, a Twitter
  `summary` card, and `alternates.types["application/rss+xml"]` pointing to the page language feed (used by every
  page). Post pages use path `/blog/<slug>`, so canonical and hreflang (PT, EN, x-default → PT) come from the
  existing helper.
- **Rationale**: One helper keeps SEO consistent; OG image stays out of scope (issue #12).

## R16. Release gate for the first real post

- **Decision**: `content:check --release` (CI job `content-ready`) also fails when `content/posts` has no
  published post. The first post is scaffolded as a draft during implementation; the owner writes it and sets
  `published: true` before merge.
- **Rationale**: Clarification Q1 (ship with a real first post) enforced the same way as the About placeholder.
