# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static marketing site for **Soch Open Mic**, served via GitHub Pages at `sochopenmic.com` (see `CNAME`). Plain HTML/CSS/jQuery — no build step, package manager, tests, or linter. `main` is live: work on a branch and merge when ready.

## Development

- Preview locally with any static server from the repo root, e.g. `python3 -m http.server 8000`, then open `http://localhost:8000`.
- Formatting: Prettier config in `.prettierrc` (4-space indent, no tabs). Existing files aren't Prettier-clean, so match the style in edited lines rather than reformatting whole files.
- Do not modify `CNAME` formatting casually — it must contain only the bare domain (recent commits fixed this).

## Architecture

- **Page template**: `index.html` and `blog.html` share the same copy-pasted layout (head links, navbar, `#main` wrapper, footer, script block). There is no templating/includes — a change to the nav, footer, or asset list must be replicated across both pages by hand. `blog.html` also loads the Inter font and `assets/js/blog.js`.
- **Bootstrap 4.0** (vendored in `assets/`). Use Bootstrap 4 classes/APIs (e.g. `.show`, not Bootstrap 3's `.in`).
- **Asset loading order** (bottom of each page): `jquery-2.1.1.js` → `popper.min.js` → `bootstrap.min.js` → `plugins.js` → `custom.js`.
  - `assets/js/plugins.js` is a vendored bundle (animsition, jarallax, owl carousel, isotope, wow, counterup, waypoints, easing) — don't edit it.
  - `assets/js/custom.js` holds all site behavior and assumes a `#main` element exists (navbar `past-main` scroll effect). It also drives the `#back-top` button, smooth-scrolls `.js-scroll-trigger` links, fills `.js-year` with the current year, and starts WOW.js for `.wow` elements.
  - `assets/css/animate.css` is trimmed to only `fadeIn`/`fadeInDown`. Using another animate.css class with `.wow` requires adding its `@keyframes` there.
  - There is no form handling: GitHub Pages can't run server code, so any form needs a third-party endpoint.
  - Site styles live in `assets/css/style.css`; other CSS files are vendored. It was pruned to only rules the pages use, so styling new markup usually means adding CSS. Its reset treats `div`, `section`, and `footer` identically, so swapping those tags doesn't change layout.
- **Blog**: no database or build step. Each post is a plain-text file `blog/posts/<name>.txt` (`Title:`/`Date: YYYY-MM-DD`/`Author:`/`Summary:` header lines, a blank line, then the body), listed by name in `blog/posts.txt`. `assets/js/blog.js` fetches them client-side and renders the list (`blog.html`, sorted by date) or one post (`blog.html?post=<name>`), with a small Markdown subset (headings, bold/italic, links, lists, quotes, images) documented at the top of `blog/posts.txt`. Fetching needs a web server, so posts won't load from `file://`. Don't give post files `---` front matter: GitHub Pages runs Jekyll, which would turn them into HTML.
- **Images**: size images to about 2× their display width before committing. Event photos display at most about 520px wide (home page recent-event cards), so 1000px wide is enough; the hero image is capped at 720px. Add `width`/`height` attributes to every `<img>`.
