# Data Model: Site Foundation

**Feature**: 001-site-foundation | **Date**: 2026-12-17

All content is versioned JSON in the repository, validated by Zod at build time
([contracts/content-schemas.md](contracts/content-schemas.md)). "Translatable" fields exist per
locale; "shared" fields live in one file. Every PT file has an EN file with the same structure
(Principle II).

## Locale

- Values: `pt` (source, default, `<html lang="pt-BR">`), `en` (`<html lang="en">`).
- Defined once in `src/i18n/locales.ts`; everything else derives from it.

## UI Messages — `messages/{pt,en}.json`

- Nested key → string map (navigation labels, button names, aria labels, page titles and
  descriptions, "coming soon", "not found", download label).
- **Rules**: identical key sets in PT and EN (deep); no empty strings; ICU placeholders must
  match between locales.

## Profile

- **Shared** `content/profile.json`:
  - `name` (string, required)
  - `links[]` (≥ 1): `{ kind: "email" | "linkedin" | "github" | "website", url: string,
    label: string }`. `email` uses `mailto:contato@italohmb.dev`.
  - **Rule**: no phone field exists in the schema (FR-022); the personal email address is
    rejected by a check (`check-content` denylist).
- **Per locale** `content/profile/{pt,en}.json`:
  - `role` (string, e.g. "Engenheiro de Dados Sênior" / "Senior Data Engineer")
  - `location` (string, localized: "Campina Grande, Brasil" / "Campina Grande, Brazil")
  - `intro` (string, Home one-paragraph summary)
  - `placeholder` (boolean)

## About — `content/about/{pt,en}.json`

- `paragraphs[]` (≥ 1 non-empty strings)
- `placeholder` (boolean; `true` at first, owner sets `false` before merge)

## CV — `content/cv/{pt,en}.json`

- `summary` (string)
- `experience[]` (≥ 1), ordered newest first:
  - `organization` (string), `role` (string), `start` (`YYYY-MM`), `end` (`YYYY-MM` | `null` for
    current), `location` (string, optional), `volunteer` (boolean, default false)
  - `highlights[]` (≥ 1): `{ title?: string, period?: string (e.g. "2025", "2023–2024"),
    text: string }`. `title` and `period` are optional because some CV bullets have neither
    (e.g. "Additional contributions" has no period; the volunteer entry has a plain bullet)
- `education[]` (≥ 1): `{ institution, degree, kind: "degree" | "certification", year: string,
  details?: string }` (e.g. GPA 8.54/10.0, "with Honors")
- `skills[]` (≥ 1 groups): `{ group: string, items: string[] (≥ 1) }`
- `languages[]` (≥ 1): `{ language: string, proficiency: string }` (spoken languages;
  owner provides values)
- **Rules**: dates format `YYYY-MM`; `start` ≤ `end`; date display is localized by the
  renderer, not stored as text. Parity: PT and EN have the same count of `experience`,
  `highlights` per experience, `education`, `skills` groups, and `languages`.
- **Import (one time)**: populated from the owner's two PDFs per FR-022 (PT gains EN-only
  items; role "Senior Data Engineer"; no phone; public email only).

## CV PDF record — `public/cv-pdf.hash.json`

- `{ "pt": "<sha256 hex>", "en": "<sha256 hex>" }`
- Hash input per locale (sorted, content-concatenated): `content/cv/<locale>.json`,
  `content/profile.json`, `content/profile/<locale>.json`, `src/components/cv/**`,
  `src/styles/print.css`, `src/styles/fonts.ts`, `src/styles/globals.css`.
- Files: `public/cv-pt.pdf`, `public/cv-en.pdf`.
- **State**: *fresh* (all hashes match and files exist) → *stale* (any input changed or file
  missing). `cv:check` fails on *stale*; `cv:pdf` returns it to *fresh*.

## Visitor preferences (browser only)

| Key | Values | Written when | Read by |
|---|---|---|---|
| `localStorage["island:locale"]` | `"pt"` \| `"en"` | Visitor picks a language in the selector | `/` redirect script |
| `localStorage["island:theme"]` | `"light"` \| `"dark"` (absent = follow OS) | Visitor clicks the theme button | Theme script in `<head>` |

Invalid or unreadable values are treated as absent.

## Release metadata

- `VERSION`: SemVer string, `0.1.0` for this feature.
- `CHANGELOG.md`: Keep a Changelog; latest released heading equals `VERSION`; `package.json`
  `version` equals `VERSION`.
