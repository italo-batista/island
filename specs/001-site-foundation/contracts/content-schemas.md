# Contract: Content files and validation

Field-level shapes are in [data-model.md](../data-model.md). This contract fixes file locations,
the validation entry point, and error behavior.

## Files

| File | Scope | Schema |
|---|---|---|
| `messages/pt.json`, `messages/en.json` | UI text | `MessagesSchema` (key parity checked) |
| `content/profile.json` | shared | `ProfileSharedSchema` |
| `content/profile/pt.json`, `content/profile/en.json` | per locale | `ProfileLocaleSchema` |
| `content/about/pt.json`, `content/about/en.json` | per locale | `AboutSchema` |
| `content/cv/pt.json`, `content/cv/en.json` | per locale | `CvSchema` (structural parity checked) |

Schemas live in `src/lib/content/schemas.ts` and are the only definition (loaders and the
check script import them).

## Validation entry point

`npm run content:check` (also run automatically as `prebuild`, so `npm run build` and the
Vercel build fail on invalid content).

Fails (exit 1) when:

1. A file fails its schema → message `content/cv/en.json: experience[0].highlights[2].text:
   Required`.
2. A PT file has no EN counterpart → `missing EN counterpart for content/about/pt.json`.
3. Message keys differ → `messages/en.json: missing key nav.about` (and extra keys).
4. CV structure differs between locales → `content/cv/en.json: experience[0].highlights has 8
   items, PT has 9`.
5. A denylisted value appears (phone number pattern, personal email) in any content file.

`npm run content:check -- --release` additionally fails when any file has
`"placeholder": true`, listing the files.

## Translation metadata

Not present in this feature. Spec 003 adds `sourceHash`/`translationStatus` in sidecar
`*.meta.json` files, so these schemas do not change.
