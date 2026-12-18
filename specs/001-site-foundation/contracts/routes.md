# Contract: Public routes and page metadata

All routes are prerendered at build time. No middleware/proxy; no route runs code per request.

| Path | Content | Indexed | Notes |
|---|---|---|---|
| `/` | Minimal PT page; head script redirects to saved locale or `/pt`; no-JS text with links "Português (padrão)" → `/pt` and "English" → `/en` | No (`noindex`, canonical `/pt`) | FR-005, FR-005a |
| `/pt`, `/en` | Home: name, role, intro, contact/social links; no post list | Yes | FR-013, FR-014 |
| `/pt/about`, `/en/about` | About me (screen only) + CV + "Download CV (PDF)" link | Yes | FR-015–FR-018 |
| `/pt/blog`, `/en/blog` | "Coming soon" page (replaced by Spec 002) | Yes | FR-006 |
| `/cv-pt.pdf`, `/cv-en.pdf` | Static CV PDFs (download names `Italo-Batista-CV-PT.pdf` / `-EN.pdf`) | Yes | FR-017, FR-019 |
| anything else, incl. `/fr/...` | HTTP 404; PT page with header and link to `/pt` | No | FR-007 |

URLs have no trailing slash; `/pt/about/` redirects to `/pt/about` (FR-002).

## Locale switch mapping

`/{from}/{rest}?{query}#{hash}` → `/{to}/{rest}?{query}#{hash}`; `rest` is identical in both locales. On the 404 page the switch goes to `/{to}`. Visiting a URL directly never changes the saved locale. The selector stores the
chosen locale (see [data-model.md](../data-model.md#visitor-preferences-browser-only)).

## Head metadata on every indexed page

- `<html lang>`: `pt-BR` | `en`
- `<title>` and `<meta name="description">` from `messages/<locale>.json`
- `<link rel="canonical" href="{SITE_URL}/{locale}/{rest}">`
- `<link rel="alternate" hreflang="pt-BR" href="{SITE_URL}/pt/{rest}">`
- `<link rel="alternate" hreflang="en" href="{SITE_URL}/en/{rest}">`
- `<link rel="alternate" hreflang="x-default" href="{SITE_URL}/pt/{rest}">`
- Theme script before first paint (sets `class="light|dark"` on `<html>`)

`SITE_URL` resolution: see [research.md R6](../research.md#r6-seo-canonical-hreflang-site-url-clarified-italohmbdev).

## Header and print

- Header on every page: Home, Blog, About/CV links (current locale), language selector (PT | EN,
  active marked with `aria-current`), theme button (accessible name states the action).
- `@media print` on `/{locale}/about`: hides header, footer, selector, theme button, download
  link, About section; black on white; A4 portrait, 15 mm margins; layout and break rules per
  spec FR-016a and FR-018b.
