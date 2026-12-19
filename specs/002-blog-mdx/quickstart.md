# Quickstart: validate the Blog (Spec 002)

Prerequisites: Node 26 (`nvm use`), `npm ci`, Playwright Chromium (`npx playwright install chromium`).

## 1. Content validation

```bash
npm run content:check                     # passes with real content
mv content/posts/<slug>/en.mdx /tmp/      # simulate a missing translation
npm run content:check                     # fails: "content/posts/<slug>: missing en.mdx"
mv /tmp/en.mdx content/posts/<slug>/
npm test                                  # unit: schemas, parity, tags, sourceHash, reading time, grouping, filters, RSS
```

Expected: errors name the file, slug and field ([contracts/content-schemas.md](contracts/content-schemas.md)).

## 2. Build with test fixtures and run the browser suite

```bash
export ISLAND_POSTS_DIR=tests/fixtures/posts
npm run build && npm run check:static     # every post page and both feeds prerendered, no middleware
npm run test:e2e                          # listing, filters, order, empty state, Back, post, prev/next, language, Home, RSS, axe
npm run lighthouse                        # ≥ 0.95 in all categories, including a post page
```

## 3. Manual checks (dev server with fixtures)

```bash
ISLAND_POSTS_DIR=tests/fixtures/posts npm run dev
```

| Check | Expected |
|---|---|
| `/pt/blog` | Groups by year → month with counts, newest first; each line opens its post |
| Select two tags | Only posts with both tags; counts update; URL `?tag=a&tag=b` |
| Year + month, then order "oldest" | Period filtered; groups and entries reversed; URL has `order=oldest` |
| Copy URL to a new tab; press Back | Same result; Back restores previous filters |
| Filters with no match | Empty-state message + "Clear filters" → `/pt/blog` |
| JavaScript disabled | Full list in default order |
| `/pt/blog/<slug>` → EN | Same post at `/en/blog/<slug>`, query kept |
| Theme toggle on a code block | Highlighting readable in both themes, no flash |
| Fixture with `translationStatus: auto` (EN) | "Automatic translation" notice |
| Draft fixture in dev | Visible with "Rascunho"/"Draft" badge; absent from `/pt/rss.xml` |
| `/pt` | Five newest posts + link to the Blog |
| `/pt/rss.xml` | Valid RSS 2.0 with full post HTML; page heads contain the autodiscovery link |

## 4. Real content and release gate

```bash
unset ISLAND_POSTS_DIR
npm run content:check -- --release        # fails until the first real post is published
```

## 5. Preview deployment

On the PR preview: drafts show the badge, pages carry `noindex`, Web Analytics records visits (after the owner
enables it in the Vercel dashboard). Production hides drafts.
