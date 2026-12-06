# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static marketing site for **Soch Open Mic**, served via GitHub Pages at `sochopenmic.com` (see `CNAME`). Plain HTML/CSS/jQuery — no build step, package manager, tests, or linter. `main` is live: work on a branch and merge when ready.

## Development

- Preview locally with any static server from the repo root, e.g. `python3 -m http.server 8000`, then open `http://localhost:8000`.
- Formatting: Prettier config in `.prettierrc` (4-space indent, no tabs). Existing files aren't Prettier-clean, so match the style in edited lines rather than reformatting whole files.
- Do not modify `CNAME` formatting casually — it must contain only the bare domain (recent commits fixed this).

## Architecture

- **Page template**: `index.html` and `blog.html` share the same copy-pasted layout (head links, navbar, `#main` wrapper, footer, script block). There is no templating/includes — a change to the nav, footer, or asset list must be replicated across both pages by hand.
- **Bootstrap 4.0** (vendored in `assets/`). Use Bootstrap 4 classes/APIs (e.g. `.show`, not Bootstrap 3's `.in`).
- **Asset loading order** (bottom of each page): `jquery-2.1.1.js` → `popper.min.js` → `bootstrap.min.js` → `jquery.validate.min.js` → `plugins.js` → `custom.js`.
  - `assets/js/plugins.js` is a vendored bundle (animsition, jarallax, owl carousel, isotope, wow, counterup, waypoints, easing) — don't edit it.
  - `assets/js/custom.js` holds all site behavior and assumes a `#main` element exists (navbar `past-main` scroll effect). It also wires `.review-cards` owl carousel, `#back-top` button, and fills `.js-year` with the current year.
  - Site styles live in `assets/css/style.css`; other CSS files are vendored. Its reset treats `div`, `section`, and `footer` identically, so swapping those tags doesn't change layout.
