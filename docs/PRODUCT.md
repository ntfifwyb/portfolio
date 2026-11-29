# Product

What the site does today. The plan is in [BRIEF.md](BRIEF.md); choices in [DECISIONS.md](DECISIONS.md).

## Layout

- Static site in `site/` (HTML, CSS, ES modules; no build step), served by Cloudflare Pages.
- Header (handle and a one-line hint), the tesseract canvas (sticky, one viewport high),
  the list column beside it (below it on screens narrower than 40rem), and a licence line.
- The list column: the open node's children, its caption, then **All projects**: every
  project under an `Area / Group` heading, in the tree's order, its name linking to its
  live page (else its GitHub page), its line below, and a `code` link when it has both.

## The tesseract

- Geometry and maths in `site/tesseract.js` (pure, unit-tested): 16 vertices, 32 edges,
  8 cubic cells; 4×4 rotation matrices, re-orthonormalized every frame; perspective
  4D → 3D (viewer at w = 3) then 3D → 2D (viewer at z = 4).
- Cells: `-w` inner cube, `+w` outer cube, `±x`, `±y`, `±z` the six side cells. Areas are
  mapped to cells in `site/areas.js`.
- Recursive: `site/areas.js` is a tree (8 areas, then their groups, then projects).
  A project is a leaf below a group, with `name`, `blurb`, and optional `repo` (path
  on GitHub) and `site` (live page). Only public projects are in it for now.
  Each node holds at most 8 children; those without an explicit `cell` fill the free
  cells inner cube first, then outer, then sides (`CELL_ORDER` in `site/tree.js`).
  Empty cells are drawn but have no label and can't be hovered or clicked.
- Shading: edges and labels are grey by their rotated w (nearer is brighter); the
  focused cell's 12 edges are white and thicker, the rest dim.
- Labels sit at a fixed point on each cell and are nudged apart vertically so they
  never overlap; each has a black halo.

## Interaction

- Auto-spin in the xw, yz and xy planes (0.11, 0.05, 0.02 rad/s). Off under
  `prefers-reduced-motion`.
- Drag: horizontal turns the xw plane (cells swap inside and out), vertical tilts yz;
  0.008 rad per pixel. Auto-spin resumes 6 s after the last touch.
- Hover within 44 px of a label lights its cell. Click (under 5 px of movement) opens
  a cell that has children (its label ends in `›`); a leaf is selected instead and its
  line shows under the list; clicking it again, or on nothing, clears it.
- Opening and closing play a 0.52 s zoom (the old tesseract grows and fades, the new
  one grows in; reversed going back); instant under reduced motion. The rotation
  carries over between levels.
- Back: the `← parent` button above the list, Escape, or the browser's Back button.
  The URL hash is the one source of the open path (`#/workflow`); unknown or leaf
  names in it are dropped.
- The list shows the open node's children in the tree's order and does the same with
  mouse, keyboard focus and click (leaves get `aria-pressed`); focus moves to the
  back button (or the first item) after a level change made from the list. The caption
  is an `aria-live` region showing the open node's line, or the selected leaf's; a
  selected project with a link gets `open ↗`.
- Previews: while a project is hovered or focused (a cell, a level-list button or an
  All projects entry) or selected, its screenshot (`preview` in `site/areas.js`, a
  640 px WebP in `site/previews/`) shows greyscale in the canvas's upper left corner,
  with its name. The All projects entry wins over the tesseract when both apply.
- Labels keep apart by the widest label on the level (at least 84 px), so long project
  names don't overlap side by side.

## Skills page

- `site/skills.html`, linked as **Skills** under the handle on the main page; the handle
  links back. One text column, no tesseract.
- Data in `site/skills.js`: groups (Languages, Graphics and systems, Tools) of skills,
  each with a line and `used`, the names of projects from `site/areas.js`. Each project
  links like the All projects list (live page, else GitHub). Tests check every named
  project exists and has a link. Drafted from the public repos' GitHub languages,
  manifests and READMEs; the user edits it.

![Skills page](img/skills-page.png)

## Hobbies page

- `site/hobbies.html`, linked as **Hobbies** beside Skills on the main page; same shape
  as the Skills page. Data in `site/hobbies.js` (`HOBBIES`: name, line, optional https
  `links`), empty until the user fills it in; until then the page says "Nothing here
  yet." (in the HTML, so it shows without JavaScript).

![Hobbies page](img/hobbies-page.png)

## Languages

- English, Español, Deutsch, Esperanto: a switch at the top right of every page (under
  the handle on phones), each language named in itself; the chosen one is underlined.
- Which shows first: `?lang=es|de|eo|en` in the URL (a link for a CV in that language),
  else the visitor's last choice (saved in `localStorage`), else the first of the
  browser's languages the site has (`es-AR` counts as Spanish), else English. Choosing
  drops `?lang=` from the URL, so the saved choice rules from then on.
- English is the source. `site/lang/<code>.js` maps each English text to its
  translation: Claude's drafts, pending the user's review. Static text in the HTML is
  marked `data-i18n` (its text) or `data-i18n-attr` (attributes such as `aria-label`
  and the meta description); scripts translate with `t()` from `site/i18n.js`. Without
  JavaScript the pages stay in English.
- Translated: page text, titles, area and group names, every line, skills. Not
  translated: project names and the name `Thiago López Bello`. URL hashes stay English
  (`#/learning`), so links work in every language.
- Switching redraws the page in place; on the main page the open level stays and a
  selection clears.
- Tests check every English text (found in the HTML, the data files and the scripts'
  `t('…')` calls) has a translation in each language, and that no translation is left
  over, so changing an English text fails until its translations follow.

![The main page in Spanish](img/languages-es.png)

## Not yet

- Private projects, hobby entries, a contact page, analytics: see the later tasks.
  Society, Research, Workflow, AI and Security have no public projects listed yet.

## Previews

`tools/capture-previews.sh [slug...]` (Chromium and vips; run under `machine-guard run`)
remakes them: a project with a `site` is shot as that page (1280×800, dark mode); a
`repo` as its README from the public GitHub API, unauthenticated, drawn in the site's
style (960×600); an org (`repo` without `/`) as its profile README. A fresh browser
profile each run. Tests check every linked project has one, under 40 KB, and no file
is left over.

## Deploy

`npx wrangler pages deploy` (reads `wrangler.toml`: project `portfolio-website`, files in
`site/`) to the `*.pages.dev` URL.
