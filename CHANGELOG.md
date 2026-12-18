# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-17

### Added

- Bilingual site foundation (Portuguese as source, English): every page under `/pt` and `/en`,
  with `/` redirecting in the browser to the saved language or `/pt`.
- Language selector that keeps the equivalent page and remembers the visitor's choice.
- Light and dark themes: follow the operating system on the first visit, toggle and persist,
  with no flash while loading.
- Home with a short introduction and contact links; Blog "coming soon" page.
- About and CV page built from structured, validated content, with a print layout and
  downloadable PDFs (PT and EN) generated from the same data.
- Canonical URLs and `hreflang` alternates (`x-default` → Portuguese) for `italohmb.dev`.
- Content validation at build time: schemas, PT/EN parity, no phone numbers or private emails.
- CI on every PR and push to `main`: lint, type checking, unit tests, content and PDF freshness
  checks, static build check, browser smoke and accessibility tests, and Lighthouse ≥ 95.

[Unreleased]: https://github.com/italo-batista/island/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/italo-batista/island/releases/tag/v0.1.0
