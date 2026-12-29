# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with
code in this repository.

## Overview

Personal portfolio site for Min Huang (黃彥閔), Backend Engineer in Taipei.
Single page, vanilla HTML/CSS — no framework, no bundler.

Owner contact and profile links: [references.md](./references.md).
For work history, fetch https://www.cake.me/resumes/min0625 at runtime.

## Commands

```bash
bun run check   # Biome lint + format check — this is what CI runs on PRs
bun run fix     # auto-fix lint + format
bun run build   # clean → copy index.html + public/* to dist/ → inject build meta
bun run preview # build, then serve dist/ on http://localhost:3000
```

Run `bun run fix`, then confirm `bun run check` is clean, after any edit —
`index.html` included. `check` covers HTML syntax and formatting but not
semantics or rendering, so visual changes still need `bun run preview`.
There is no test suite.

## Architecture

`index.html` is the entire site. `<head>` holds the meta / OG block, the inline
`<style>` (design tokens → reset → utilities → per-section components →
responsive rules last), and one `<script type="application/ld+json">` Person
block for SEO. `<body>` is `nav` → `main` (`#hero` / `#about` / `#skills` /
`#experience` / `#contact`) → `footer`. There is no executable JavaScript on
the page — keep it that way; effects are CSS-only.

`scripts/inject-build-info.js` runs at build time only. It inserts
`build-time` / `build-git-hash` meta tags before `</head>` in `dist/index.html`
and never modifies the source file.

The Bun version is pinned in `mise.toml`, with checksums in `mise.lock`; CI and
the dev container both install it through [mise](https://mise.jdx.dev). To
upgrade, change `mise.toml`, run `mise lock`, and commit both files — CI installs
with `--locked` and fails if they disagree. Prefix commands with `mise exec --`
if mise is not activated in your shell. Keep `min_version` at 2026.11.15 or
later: older releases cannot read this `mise.lock` format.

Dependabot opens monthly update PRs for GitHub Actions and `bun.lock` packages. It
does not cover `mise.toml`, so Bun itself is upgraded by hand.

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
- `JetBrains Mono` for headings/UI/labels; `Hanken Grotesk` for body copy
- The custom properties in `:root` are the single source of truth — never
  hard-code a color or spacing value that has a `--var` equivalent

## Responsive

Two breakpoints are in use: `max-width: 768px` (nav wraps to a second row,
grids collapse to one column) and `max-width: 600px` (tighter section padding).
Verify changes at both ≥1024px and ≤390px.

`--nav-h` is the measured height of the sticky nav (60px desktop, 119px once
the nav wraps to two rows). It drives both `#hero` sizing and
`section { scroll-margin-top }`, so changing the nav layout means re-measuring
that one variable and nothing else.

Keep touch targets ≥44×44px, body text ≥16px on mobile (iOS auto-zoom), and no
page-level horizontal overflow at any width (`body { overflow-x: hidden }`).
The `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
tag must stay in `<head>`.

## Conventions

`biome.json` mirrors https://github.com/min0625/lexoria — everything is Biome
defaults except `html.formatter.enabled`, so the house style is whatever
`bun run fix` produces: **tab** indent, 80-char lines, double quotes. Two
exceptions here: Markdown formatting is off, because it flattens the YAML front
matter in `DESIGN.md`, and the vendored `.claude/skills` are skipped. Write
markup that way (one attribute per line on long elements) so `fix` stays a
no-op instead of reflowing your diff. Inline `<style>` contents are formatted
too; `indentScriptAndStyle` is left off, matching the existing indentation.

Biome's HTML lint coverage is thin — a few a11y rules only, nothing that
checks semantics broadly. The current baseline is 0 axe-core violations
against WCAG 2.0/2.1/2.2 A+AA — re-audit externally after any markup change.
