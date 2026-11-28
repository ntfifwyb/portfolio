# Changelog

All notable changes to this project are documented here, following
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [SemVer](https://semver.org/).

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
