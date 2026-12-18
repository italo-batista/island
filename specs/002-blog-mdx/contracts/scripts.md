# Contract: scripts and CI changes

Extends [Spec 001 scripts](../../001-site-foundation/contracts/scripts.md). No new npm scripts.

## Changed scripts

| Script | Change |
|---|---|
| `content:check` | Adds tags and posts validation ([content-schemas.md](content-schemas.md)) |
| `content:check -- --release` | Also requires at least one published post |
| `check:static` | Expected routes now include every published post page in both locales (read with the same loader and `ISLAND_POSTS_DIR`) and `/pt/rss.xml`, `/en/rss.xml` |

## Environment variables (build time only)

| Variable | Set by | Effect |
|---|---|---|
| `ISLAND_POSTS_DIR` | CI `build-and-e2e` and `lighthouse` jobs, local test runs | Posts folder; default `content/posts`; tests use `tests/fixtures/posts` |
| `VERCEL` | Vercel | `"1"` → render the Web Analytics component |
| `VERCEL_ENV` | Vercel | `preview` → show drafts with badge and add `noindex` |
| `NODE_ENV` | Next | `development` → show drafts with badge |

## CI (`.github/workflows/ci.yml`)

| Job | Change |
|---|---|
| `quality` | Unchanged steps; unit tests now include loader, schema, reading time, filters, grouping, RSS builder |
| `build-and-e2e` | `build`, `check:static` and `test:e2e` run with `ISLAND_POSTS_DIR=tests/fixtures/posts` |
| `lighthouse` | Builds with fixtures; URLs add `/pt/blog/<fixture>` and `/en/blog/<fixture>` (post with code block and image) |
| `content-ready` | `--release` now also requires a published real post |

Node version comes from `.nvmrc` (26). CI never calls paid services or LLMs.

## Owner actions (outside the repo)

- Enable Web Analytics in the Vercel project (Dashboard → Analytics → Enable).
- Write the first post (scaffolded as draft) and set `published: true` in PT and EN before merge.
