# Product

What the site does today. The plan is in [BRIEF.md](BRIEF.md); choices in [DECISIONS.md](DECISIONS.md).

## Layout

- Static site in `site/` (HTML, CSS, ES modules; no build step, no web fonts), served by
  Cloudflare Pages.
- Header (name, Skills, Hobbies and Contact links, a one-line hint), a sticky bar (`N of M letters
  unfurled`), the page itself in one column, the plain **All projects** list (folded in a
  `<details>`), and a footer (GitHub and LinkedIn links, a licence line). On screens at least 64rem wide, a fixed side panel
  right of the column holds the Huffman tree, or a preview while a project is hovered.
- The page is, in order: an intro sentence, then each area (`Area. Its line.`), its groups
  (`GROUP · its line`) and their projects (name, line, `github.com/<repo>`). A project's
  name links to its live page, else its GitHub page; the repo line links to GitHub only
  when the name goes to a live page. Groups without projects (Workflow's, Society's,
  Research's) show as entries without links.
- All projects: every project under an `Area / Group` heading, in the tree's order, its
  name linking like on the page, its line below, and a `code` link when it has both.

![The home page](img/home.png)

## The decompressor

- The page is shown as its own LZ77-compressed form (`site/lz77.js`, pure, unit-tested):
  each run of text (an intro, an area line, a name, a line, a repo) becomes literal
  letters plus copy tokens. A token is a small pill, `↶86·12`: go back 86 letters and copy
  12. Greedy matching, copies of 4 to 255 letters from anywhere earlier on the page, never
  spanning two runs. About half the English page is copies (183 tokens, 1,410 of 2,669
  letters); it is recompressed in the browser on each load and language switch (~20 ms).
- A dashed **reading line** is fixed across the screen at 62% of its height
  (`READING_LINE` in `site/unfurl.js`). A token that scrolls above it is queued, and the
  decoder opens the queue in order: the pill gives way to its words, which flash white
  and fade in.
- Pacing (Huffman's speed-up): the decoder waits 450 ms before the second token, then
  each wait is 0.8 of the last, down to 12 ms (`gapAfter`), counted over the visit. The
  first handful open one by one, so the mechanism shows; after about 15 it keeps up with
  any scroll.
- Scrolling back up folds tokens again once they are 48 px below the line. Folding only
  happens on the way up, so text reflowing as words open never folds anything.
- There is no button to open everything: scrolling is the way through. Under
  `prefers-reduced-motion` everything starts open, with no flash.
- Screen readers get the full text: the pills are `aria-hidden`, and a closed token's
  words stay in the page, visually hidden.
- Literal letters are bright, pills dim grey; monochrome on true black.

## The Huffman tree

- The side panel draws the page's own Huffman tree (`site/huffman.js`, pure,
  unit-tested), built from the letter counts of the page in the current language: root at
  the top, common letters near it on short codes, rare ones deep; leaves are labelled
  where there is room (about 9 px per leaf). A caption below says what it is. Rebuilt on
  each language switch.
- Each token that opens lights up the paths of its letters, which fade over about 0.8 s.
  It only animates while something is fading; under reduced motion it stays still.
- On wide screens the reading line stops at the column, so it doesn't cross the tree.

## Previews

- While a project on the page or in All projects is hovered or focused, its screenshot
  (`preview` in `site/areas.js`, a 640 px WebP in `site/previews/`) covers the tree in the
  side panel, greyscale, up to 40rem wide, with its name. Only on screens at least 64rem
  wide.

![A preview beside the page](img/home-preview.png)

## Skills page

- `site/skills.html`, linked as **Skills** under the name on the main page; the name
  links back. One text column.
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

## Contact

- `site/contact.html`, linked as **Contact** after Hobbies on the main page: GitHub
  (`github.com/ntfifwyb`) and LinkedIn (`linkedin.com/in/thiagolopezbello`), static
  HTML. Every page's footer repeats both links (`rel="me"`). No email yet: it comes with
  the domain's own address.

![Contact page](img/contact-page.png)

## Languages

- English, Español, Deutsch, Esperanto: a switch at the top right of every page (under
  the name on phones), each language named in itself; the chosen one is underlined.
- Which shows first: `?lang=es|de|eo|en` in the URL (a link for a CV in that language),
  else the visitor's last choice (saved in `localStorage`), else the first of the
  browser's languages the site has (`es-AR` counts as Spanish), else English. Choosing
  drops `?lang=` from the URL, so the saved choice rules from then on.
- English is the source. `site/lang/<code>.js` maps each English text to its
  translation: Claude's drafts, approved by the user (2026-11-29). Static text in the HTML is
  marked `data-i18n` (its text) or `data-i18n-attr` (attributes such as `aria-label`
  and the meta description); scripts translate with `t()` from `site/i18n.js`. Without
  JavaScript the pages stay in English.
- Translated: page text, titles, area and group names, every line, skills. Not
  translated: project names and the name `Thiago López Bello`. URL hashes stay English
  (`#/learning`), so links work in every language.
- Switching redraws the page in place; the home page is recompressed in the new language
  and the tokens above the line open again (fast: the pace carries over).
- Tests check every English text (found in the HTML, the data files and the scripts'
  `t('…')` calls) has a translation in each language, and that no translation is left
  over, so changing an English text fails until its translations follow.

![The home page in Spanish, on a phone](img/home-es-phone.png)

## Not yet

- Private projects, hobby entries, an email address, analytics: see the later tasks.
  Society, Research, Workflow, AI and Security have no public projects listed yet.

## Making previews

`tools/capture-previews.sh [slug...]` (Chromium and vips; run under `machine-guard run`)
remakes them: a project with a `site` is shot as that page (1280×800, dark mode); a
`repo` as its README from the public GitHub API, unauthenticated, drawn in the site's
style (960×600); an org (`repo` without `/`) as its profile README. A fresh browser
profile each run. Tests check every linked project has one, under 40 KB, and no file
is left over.

## Deploy

`npx wrangler pages deploy` (reads `wrangler.toml`: project `portfolio-website`, files in
`site/`) to the `*.pages.dev` URL.
