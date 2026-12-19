# Contract: Blog content files and validation

Extends [Spec 001 content schemas](../../001-site-foundation/contracts/content-schemas.md). Schemas live in
`src/lib/content/schemas.ts` (single definition, shared by the app and `scripts/check-content.ts`).

## Files

```text
content/
├── tags.json                      # central tag list
└── posts/
    └── <slug>/                    # slug: ^[a-z0-9]+(-[a-z0-9]+)*$
        ├── pt.mdx                 # source
        └── en.mdx                 # translation
public/blog/<slug>/                # images referenced by the post
tests/fixtures/posts/<slug>/…      # e2e/Lighthouse fixtures (same format)
```

## `content/tags.json`

```json
{
  "dados": { "pt": "Dados", "en": "Data" },
  "carreira": { "pt": "Carreira", "en": "Career" }
}
```

Keys match `^[a-z0-9]+(-[a-z0-9]+)*$`; both labels non-empty; strict objects.

## Post frontmatter

```yaml
# content/posts/primeiro-post/pt.mdx
---
title: "Título do post"
date: 2026-12-20
summary: "Resumo de uma linha."
tags: [dados, carreira]
published: false
translationStatus: source
---
```

```yaml
# content/posts/primeiro-post/en.mdx
---
title: "Post title"
date: 2026-12-20
summary: "One-line summary."
tags: [dados, carreira]
published: false
translationStatus: reviewed
sourceHash: "<64 hex chars>"
---
```

Schema (Zod, strict):

| Field | Zod shape |
|---|---|
| `title` | `text` |
| `date` | `string` matching `YYYY-MM-DD` and a real date, or a YAML `Date` normalized to that string |
| `summary` | `text`, max 200, no line break |
| `tags` | `array(tagId)`, unique; each id must exist in `tags.json` (cross-file check) |
| `published` | `boolean` |
| `translationStatus` | PT: `literal("source")`; EN: `enum(["auto","reviewed"])` |
| `sourceHash` | EN only: `string` `^[a-f0-9]{64}$` |
| `audioUrl` | optional `url()` or `^/` path |

## Validation (`content:check`, also `prebuild`)

Errors (exit 1), each naming file and field/slug:

1. Folder name is not a valid slug.
2. `pt.mdx` without `en.mdx`, or `en.mdx` without `pt.mdx` → `content/posts/<slug>: missing en.mdx`.
3. Frontmatter fails its schema (unknown key, wrong type, empty title…).
4. `published`, `date` or tag set differ between PT and EN.
5. Unknown tag id, duplicate tag id, tag without both labels.
6. EN `sourceHash` missing or malformed (message prints the expected hash).
7. Image without alt text, or image path not under `/blog/<slug>/`, or the file does not exist in `public/`.
8. MDX does not compile (syntax error), with line and column.
9. Published email/phone denylist from Spec 001 applies to post bodies and frontmatter.

Warnings (exit 0): EN `sourceHash` differs from the current PT hash (stale translation, handled by Spec 003).

Release mode (`content:check -- --release`, CI job `content-ready`): everything above plus at least one published
post under `content/posts`.

## `sourceHash` definition

`sha256(title + "\n\n" + summary + "\n\n" + body)` of the PT version, where body is the MDX after the
frontmatter, all line endings converted to `\n`, trailing whitespace of the whole string trimmed. Hex, lowercase.
