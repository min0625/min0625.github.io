# AGENTS.md

This file provides guidance to AI coding agents when working with code in this
repository.

## Overview

Personal portfolio site for Min Huang (黃彥閔), Backend Engineer in Taipei.
Single page, vanilla HTML/CSS — no framework, no bundler.

Owner contact and profile links: [references.md](./references.md).
For work history, fetch https://www.cake.me/resumes/min0625 at runtime.

## Commands

```bash
bun run check    # Biome lint + format check, warnings fail — CI runs this on PRs
bun run lint:fix # auto-fix lint + format
bun run build    # clean → copy index.html + public/* to dist/ → inject build meta
bun run preview  # build, then serve dist/ on http://localhost:3000
```

Run `bun run lint:fix`, then confirm `bun run check` is clean, after any edit —
`index.html` included. `check` covers HTML syntax and formatting but not
semantics or rendering, so visual changes still need `bun run preview`.
There is no test suite. CI runs `check` and `build` on every PR.

## Architecture

`index.html` is the entire site. `<head>` holds the meta / OG block, the inline
`<style>` (design tokens → reset → utilities → per-section components →
responsive rules last), and one `<script type="application/ld+json">` block
for SEO (`WebSite` + `ProfilePage` wrapping `Person`). `<body>` is `nav` →
`main` (`#hero` / `#about` / `#skills` / `#experience` / `#contact`) →
`footer`. There is no executable JavaScript on the page — keep it that way;
effects are CSS-only.

`scripts/inject-build-info.js` runs at build time only. It inserts
`build-time` / `build-git-hash` meta tags before `</head>` in `dist/index.html`
and never modifies the source file.

The Bun version is pinned in `mise.toml`, with checksums in `mise.lock`; CI and
the dev container both install it through [mise](https://mise.jdx.dev). To
upgrade, change `mise.toml`, run `mise lock`, and commit both files — CI installs
with `--locked` and fails if they disagree. Prefix commands with `mise exec --`
if mise is not activated in your shell. Keep `min_version` at 2026.11.15 or
later: older releases cannot read this `mise.lock` format.

Dependabot opens monthly update PRs for GitHub Actions, dev container features
and `bun.lock` packages (minor and patch updates grouped into one PR). It does
not cover `mise.toml`, so Bun itself is upgraded by hand.

Actions are pinned to exact tags, and `.github/workflows/actions.lock` locks each
tag, plus the actions it uses internally, to a commit. The file is generated —
never edit it. After changing any `uses:` line or adding a workflow, run
`gh actions-lock` (`gh extension install github/gh-actions-lock`) and commit the
result; `verify-lockfile.yml` fails if the two disagree. Dependabot updates the
lockfile in its own PRs.

`public/*` is copied flat into `dist/`, so asset URLs are root-relative
(`/favicon.ico`, `/og-image.jpg`). They break when opening `index.html` from
the filesystem — use `bun run preview` to check anything asset-related.

Deploy: push to `main` triggers `.github/workflows/build-and-deploy.yml`, which
publishes `dist/` to GitHub Pages. `wrangler.jsonc` serves the same `dist/` as
Cloudflare static assets. Canonical host is https://min0625.com.

## Design System

"Kinetic Logic", specified in [DESIGN.md](./DESIGN.md) — consult it before
adding any visual element. The invariants that are easiest to break:

- Corners are strictly **0px** — no `border-radius` anywhere
- Depth comes from tonal layering only — no `box-shadow`
- Accent `#3b82f6` only on interactive elements and highlights, used sparingly
- `JetBrains Mono` for headings/UI/labels; `Hanken Grotesk` for body copy, except
  `.hero-bio`, which is deliberately mono
- The custom properties in `:root` are the single source of truth — never
  hard-code a color, page margin or max width that has a `--var` equivalent

## Responsive

Two breakpoints are in use: `max-width: 768px` (nav wraps to a second row,
grids collapse to one column) and `max-width: 600px` (tighter section padding).
Verify changes at both ≥1024px and ≤390px.

`--nav-h` is the sticky nav's height, declared twice in `index.html`. On desktop
(60px, in `:root`) it sets the nav's `height`, so measuring the nav only returns
the variable: check that the content fits. At ≤768px (119px) the nav is
`height: auto`, so the value has to match the rendered height. Both feed `#hero`
sizing and `section { scroll-margin-top }`; after changing the nav layout,
update these two declarations and nothing else.

Keep touch targets ≥44×44px, body copy ≥16px on mobile, and no
page-level horizontal overflow at any width (`body { overflow-x: hidden }`).
The `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
tag must stay in `<head>`.

## Conventions

Formatting is Biome defaults except `html.formatter.enabled` and the indent, so
the house style is whatever `bun run lint:fix` produces: **2-space** indent,
80-char lines, double quotes. Markdown formatting is off, because it flattens the
YAML front matter in `DESIGN.md`; the vendored `.claude/skills` are skipped; and
`noUndeclaredVariables` is on, because there is no TypeScript check to catch typos.
Write markup that way (one attribute per line on long elements) so `lint:fix`
stays a no-op instead of reflowing your diff. Inline `<style>` contents are
formatted too; `indentScriptAndStyle` is left off, matching the existing
indentation.

Biome's HTML lint coverage is thin — a few a11y rules only, nothing that
checks semantics broadly. The baseline is 0 axe-core violations against WCAG
2.0/2.1/2.2 A+AA (axe-core 4.14.1, 2026-12-30, 320–1280px wide). After any markup
change, re-run axe-core in a browser on the built site and update that record.
