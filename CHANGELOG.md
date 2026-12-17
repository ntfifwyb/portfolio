# Changelog

All notable changes to this project are documented here, following
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [SemVer](https://semver.org/).

## [Unreleased]

## [0.15.0] - 2026-12-17

### Changed

- The site moved to <https://portfolio.ntfifwyb.workers.dev/>, a Cloudflare Worker serving
  the same static files; the old `portfolio-website-3e6.pages.dev` address redirects there.

## [0.14.0] - 2026-11-29

### Changed

- The home page header links GitHub and LinkedIn directly, after Skills, where the
  Contact link was.

### Removed

- The Contact page and the Contact links to it.

## [0.13.0] - 2026-11-29

### Added

- The devstats numbers at the bottom of the home page keep themselves current: a timer
  checks every 2 hours and redeploys the site when they went up
  (`tools/refresh-devstats.mjs`, set up by claude-toolkit's `./install`).

## [0.12.0] - 2026-11-29

### Added

- Stats at the bottom of the home page, compressed like the rest: this site's size, load
  time and requests to other sites, measured in your browser, then how it was made, in
  all-time numbers from devstats (Claude Code sessions, pull requests, commits, lines,
  local CI runs and more). Scrolled all the way down, the reading line slides down and
  unfurls them; scrolling up slides it back.

### Removed

- The hint under the name and the caption under the Huffman tree.

## [0.11.0] - 2026-11-29

### Removed

- The Hobbies page and its link on the home page.

## [0.10.0] - 2026-11-29

### Added

- A **Contact** page, linked from the home page, with GitHub and LinkedIn; every page's
  footer links both too. In all four languages.

## [0.9.0] - 2026-11-29

### Added

- On wide screens, the empty space right of the page now shows the page's own Huffman
  tree, built from its letter counts; each word that unfurls lights up its letters' paths.
  Hovering a project covers it with the project's preview, now larger.

### Removed

- The **Unfurl everything** button: scrolling is the way through (reduced motion still
  starts the page open).

## [0.8.0] - 2026-11-29

### Changed

- The home page is now a decompressor instead of the tesseract: every area, group and
  project is shown as the page's own LZ77-compressed form, letters plus copy tokens
  (`↶86·12`: go back 86 letters, copy 12). Tokens open into their words as they cross the
  dashed reading line, slowly at first and then faster; scrolling back up folds them.
  **Unfurl everything** opens it all at once, and reduced motion starts it open.
- Project previews show beside the text on wide screens, on hover or keyboard focus.
- The full project list is folded under **All projects** below the page.

### Removed

- The rotating tesseract, its drag and zoom, and `#/area` links into it.

## [0.7.2] - 2026-11-29

### Changed

- The home page's tab title is just the name, without "portfolio".

## [0.7.1] - 2026-11-29

### Changed

- The site shows the name Thiago López Bello instead of the handle `ntfifwyb`.
- The repository is now `ntfifwyb/portfolio` (was `portfolio-website`); the live URL is unchanged.

## [0.7.0] - 2026-11-28

### Added

- Languages: English, Español, Deutsch and Esperanto, switched at the top of every page
  and remembered. A link can pick one with `?lang=es`, `?lang=de` or `?lang=eo`; first
  visits follow the browser's language. The translations are drafts awaiting review.

## [0.6.0] - 2026-11-28

### Added

- Hobbies page, structure only: linked as **Hobbies** beside Skills on the main page,
  showing "Nothing here yet." until `site/hobbies.js` has entries.

## [0.5.0] - 2026-11-28

### Added

- Skills page: languages, graphics and systems work, and tools, each with a line and
  links to the projects that use them. Linked as **Skills** from the main page.

## [0.4.0] - 2026-11-28

### Added

- Previews: hovering, focusing or selecting a project, in the tesseract or in the list,
  shows a greyscale screenshot of it in the canvas's upper left corner. All 19 public
  projects have one: the live page for the courses, the README for the rest.
- `tools/capture-previews.sh` makes them again (headless Chromium, no sign-in).

## [0.3.0] - 2026-11-28

### Added

- Projects: the groups now open into their public projects (Anki decks and add-ons,
  browser courses, engines, tools, the game studio), 19 in all.
- A plain list of every project beside the tesseract, under its area and group, each
  with a one-line description and a link to its page or code.
- Selecting a project in the tesseract shows its line with an `open ↗` link.

### Changed

- The tesseract stays in view while the list beside it scrolls.

## [0.2.0] - 2026-11-28

### Added

- Recursive zoom: clicking a cell (or its line in the list) opens it into a tesseract
  of its own, holding that area's groups; `›` marks cells that open. A short zoom plays
  between levels (none under reduced motion).
- Going back: the `← parent` button above the list, Escape, or the browser's Back
  button. The open cell is in the URL (`#/workflow`), so it can be linked to.

## [0.1.0] - 2026-11-28

### Added

- A spinning tesseract, drawn by hand in plain JavaScript (4D rotation and perspective,
  no library): white and grey wireframe on true black.
- Its 8 cells are the project areas: AI is the inner cube, Workflow the outer cube, and
  Learning, Building, Play, Society, Research and Security the six side cells.
- Slow auto-spin; drag (mouse or touch) turns it through four dimensions; spin resumes
  after a few seconds untouched, and stays off for visitors who prefer reduced motion.
- Hover a cell's label to light up its cube; click it, or an area in the list beside
  the tesseract, to read what the area holds.
