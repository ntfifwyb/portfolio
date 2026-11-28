# Product

What the site does today. The plan is in [BRIEF.md](BRIEF.md); choices in [DECISIONS.md](DECISIONS.md).

## Layout

- Static site in `site/` (HTML, CSS, ES modules; no build step), served by Cloudflare Pages.
- Header (handle and a one-line hint), the tesseract canvas, the area list beside it
  (below it on screens narrower than 40rem), and a licence line.

## The tesseract

- Geometry and maths in `site/tesseract.js` (pure, unit-tested): 16 vertices, 32 edges,
  8 cubic cells; 4×4 rotation matrices, re-orthonormalized every frame; perspective
  4D → 3D (viewer at w = 3) then 3D → 2D (viewer at z = 4).
- Cells: `-w` inner cube, `+w` outer cube, `±x`, `±y`, `±z` the six side cells. Areas are
  mapped to cells in `site/areas.js`.
- Shading: edges and labels are grey by their rotated w (nearer is brighter); the
  focused cell's 12 edges are white and thicker, the rest dim.
- Labels sit at a fixed point on each cell and are nudged apart vertically so they
  never overlap; each has a black halo.

## Interaction

- Auto-spin in the xw, yz and xy planes (0.11, 0.05, 0.02 rad/s). Off under
  `prefers-reduced-motion`.
- Drag: horizontal turns the xw plane (cells swap inside and out), vertical tilts yz;
  0.008 rad per pixel. Auto-spin resumes 6 s after the last touch.
- Hover within 44 px of a label lights its cell. Click (under 5 px of movement) selects
  it and shows the area's line under the list; clicking again clears it.
- The area list does the same with mouse, keyboard focus and click (`aria-pressed`),
  and the caption is an `aria-live` region.

## Not yet

- Opening a cell into its own tesseract, projects, previews, other pages, languages,
  analytics: see the later tasks.

## Deploy

`npx wrangler pages deploy` (reads `wrangler.toml`: project `portfolio-website`, files in
`site/`) to the `*.pages.dev` URL.
