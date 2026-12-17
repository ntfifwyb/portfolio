# Decisions

Each entry: question, choice, reason. From the backlog brief (2026-11-28) unless noted.

## 2026-11-28

- **Relation to the GitHub profile README?** Separate project; the README stays as is. Reason: the README is "just for GitHub's profile"; this is the site for the CV.
- **Main job of the site?** Projects, skills, contact, hobbies, blog, "...". Reason: user's list.
- **Success criterion?** Live on the user's domain over HTTPS and linked from the CV. Reason: user's choice.
- **Creative concept?** The tesseract (chosen over a globe, factory, decompressor and spider web). Reason: user's choice after narrowing from seven options. *Superseded 2026-11-29: the decompressor.*
- **How does it hold growing categories?** Recursive: 8 top cells, AI is the inner cube; opening a cell zooms into a tesseract of its own (groups, then projects). Reason: user's choice; "keep it a tesseract, even if the categories grow".
- **Time as the 4th axis?** Yes (rotating through w shows the portfolio at past dates), but Later, not MVP. Reason: user's choice.
- **Outer cube?** A project area: all 7 non-AI cells are project areas; skills, hobbies, blog and contact live on normal pages. Reason: user's choice.
- **The 7 areas?** Learning (Anki, Pedagogy), Building (Tools, Optimization), Play (Games), Society (Entrepreneurship, Bureaucracy), Research (ML, Math), Security (coming soon), Workflow (the Claude toolkit). Reason: merged from the profile README's groups; Workflow added by the user.
- **Plain project list?** Yes, beside the tesseract. Reason: phones, screen readers, search, hurried readers.
- **Look?** Monochrome, white wireframe on true black (#000), greys only. Reason: user's choice.
- **Blog?** Later. Reason: user's choice.
- **Hosting?** Cloudflare Pages. Reason: user's choice (free, static).
- **Rotation?** Slow auto-spin until touched; drag rotates (mouse and touch); click a cell to open it. Reason: user's choice.
- **Previews?** Every project shows a preview on hover (screenshot, video); private projects get the preview and no repo link. Reason: user's choice.
- **Analytics?** Cloudflare Web Analytics (cookieless). Reason: user's choice.
- **Languages?** English, Spanish, German, Esperanto, with a toggle or dropdown; English is the source, Claude drafts the others, the user reviews. Reason: user's choice.
- **Project data?** One hand-edited file (areas, projects, dates, previews). Reason: user's choice.
- **Drawing?** Hand-written JS for the 4D rotation and projection, no 3D library. Reason: user's choice.
- **Domain?** Live on `*.pages.dev` first; the user buys a domain before it goes on the CV; the first session suggests names. Reason: user's choice; buying is the user's decision.
- **Skills, hobbies, contact content?** Claude drafts skills from the repos' stacks; the user edits; hobbies come from the user. Reason: user's choice.
- **Licence?** MIT for the code; texts, screenshots and videos all rights reserved. Reason: user's choice.
- **First session?** A live spinning tesseract deployed to `*.pages.dev`. Reason: user's choice.
- **Repo visibility?** Public from the start. Reason: user's choice at project start.
- **May autopilot deploy unattended?** Yes, to `*.pages.dev` only; a real domain waits for the user. Reason: user's choice when preparing for autopilot.
- **Contact links?** None for now; ask the user later. Reason: user's answer ("Don't use them for now. Ask for later.").
- **Hobbies?** Given later; the page waits as structure only. Reason: user's choice. *Removed 2026-11-29.*
- **Previews?** Autopilot captures public projects headlessly; private and desktop ones wait for the user. Reason: user's choice.

## 2026-11-28 (first build; decided by Claude, pending review)

- **Which area is the outer cube?** Workflow. Reason: the outer cube wraps the others, as the workflow wraps how every project gets built. Decided by Claude, pending review.
- **Which side cells hold which areas?** -x Learning, +x Building, -y Play, +y Society, -z Research, +z Security. Reason: no meaning in the order yet; it's one line each in `site/areas.js`. Decided by Claude, pending review.
- **What does dragging do?** Horizontal turns the xw plane (cells pass between inside and outside, the 4D part); vertical tilts yz. Reason: one gesture shows the fourth dimension, the other a familiar 3D tilt. Decided by Claude, pending review.
- **Does the auto-spin come back after a drag?** Yes, 6 s after the last touch; never under reduced motion. Reason: the brief says "until touched"; resuming keeps the page alive for the next visitor action. Decided by Claude, pending review.
- **What does clicking a cell do before recursive zoom exists?** Selects it and shows the area's one-line description. Reason: recursive zoom is its own later task. Decided by Claude, pending review.
- **Site title?** The user's name, `Thiago López Bello` (acute accent on the ó). Reason: it's the CV link, so it should show the name, not the handle. Decided by the user, 2026-11-29.
- **Area list now?** Yes, the 8 areas beside the tesseract (the full project list comes later). Reason: an accessible way to the same cells from day one. Decided by Claude, pending review.
- **Release process?** `CHANGELOG.md` plus a `vX.Y.Z` git tag and GitHub Release per shipped change; no `package.json`, as the site has no build or dependencies. Reason: smallest process that gives versions. Decided by Claude, pending review.

## 2026-11-28 (first deploy; decided by Claude, pending review)

- **Classic Pages or Workers?** Classic Cloudflare Pages, project `portfolio-website` (`portfolio-website-3e6.pages.dev`). Reason: wrangler 4.169 now delegates `pages project create` to Workers and failed; the brief names Pages, so the project was created once with `--force`, and later `npx wrangler pages deploy` runs go straight to Pages. Decided by Claude, pending review.
- **`.gitignore`?** Yes: `.wrangler/` (wrangler's cache holds the Cloudflare account name, which is an email), `node_modules/`, `.env*`. Reason: the cache got committed once by `git add -A`; local-ci caught it. Decided by Claude, pending review.

## 2026-11-28 (recursive zoom; decided by Claude, pending review)

- **What's inside an area?** Its groups from the brief (Learning: Anki, Pedagogy; Building: Tools, Optimization; Play: Games; Society: Entrepreneurship, Bureaucracy; Research: ML, Math; Workflow: Backlog, Handoff, Autopilot, Local CI). AI and Security have none yet, so they don't open. Reason: the brief's groups; projects come with the project list. Decided by Claude, pending review.
- **Which cells do groups take?** Inner cube first, then outer, then the sides (`CELL_ORDER`). Reason: with one or two groups the two cubes are the easiest cells to read. Decided by Claude, pending review.
- **More than 8 children?** Not allowed (a test checks it); nest a level deeper. Reason: one cell per child keeps it a tesseract. Decided by Claude, pending review.
- **How do you go back?** A `← parent` button above the list, Escape, and the browser's Back button, all through the URL hash (`#/workflow`). Reason: one source of truth, and a CV reader can be sent straight to an area. Decided by Claude, pending review.
- **Does one click open, or select first?** One click opens a cell that has children; leaves select. Reason: the select step had nothing left to show once cells open. Decided by Claude, pending review.
- **The zoom?** 0.52 s, the old tesseract grows and fades out, the new grows in (reversed going back); the rotation carries over. Reason: reads as moving into the cell without a library or camera maths. Decided by Claude, pending review.

## 2026-11-28 (projects and the full list; decided by Claude, pending review)

- **Which projects go in?** Only public repos (and pages) under the user's accounts that the GitHub profile README links to or that are public in its orgs: 19, lines taken from their public descriptions. Private projects wait for the user's go-ahead on what to show (names, lines, previews). Reason: the repo is public and CLAUDE.md forbids private details. Decided by Claude, pending review.
- **Where do they sit?** As in the profile README's groups: Anki (decks and add-ons), Pedagogy (instructional-pages courses, freeCodeCamp), Tools (screen-lighting-control, project-backlog, this site), Optimization (nfsh, swjkja, inpdcmprssr), Games (Ituzaingó Studio). Reason: the README is the user's own grouping. Decided by Claude, pending review.
- **What is a project in the data?** A leaf below a group, with optional `repo` and `site`; the list is computed from the tree (`projects()` in `site/tree.js`), so there is still one data file. Reason: the brief's one hand-edited file. Decided by Claude, pending review.
- **Where does the full list go?** Under the level list in the same column, always showing every project, grouped `Area / Group`. Reason: CV readers skim it without touching the 4D view; one column keeps phones simple. Decided by Claude, pending review.
- **What does a link point to?** The live page when there is one (the courses), else the GitHub page; both shown when both exist. Reason: a reader wants the thing itself first. Decided by Claude, pending review.

## 2026-11-28 (previews; decided by Claude, pending review)

- **What does a preview show?** A live site as it looks; a repo as its README rendered in the site's monochrome style, not the GitHub page. Reason: GitHub's repo page above the fold is a file list that says little, and its `#readme` anchor doesn't render headlessly. Decided by Claude, pending review.
- **Ituzaingó Studio?** Its org profile README, whose wordmark is deliberately dim on black, so the preview is nearly blank. Reason: faithful to the studio's own look; the user can swap in a screenshot. Decided by Claude, pending review.
- **Where does it show?** One preview at a time, in the canvas's upper left corner (sticky with the canvas), greyscale by CSS, the files themselves in colour. Reason: the lower corner falls below the fold before scrolling; greyscale keeps the page monochrome while the files stay reusable. Decided by Claude, pending review.
- **How are they made?** `tools/capture-previews.sh`, kept in the repo, with a fresh, signed-out browser and the GitHub API without credentials. Reason: reproducible, and nothing signed-in can leak into a public image. Decided by Claude, pending review.

## 2026-11-28 (skills page; decided by Claude, pending review)

- **Where do skills come from?** The public repos only: GitHub's language stats, their `Cargo.toml`/`package.json`, and READMEs (e.g. nfsh's Vulkan renderer, psittacus's voices). No levels or years. Reason: every claim points at public work a CV reader can open; levels are the user's to state. Decided by Claude, pending review.
- **Shape?** Three groups (Languages, Graphics and systems, Tools), each skill with one line and the projects that use it, in `site/skills.js`; tests tie each name to a project in `site/areas.js`. Reason: one place to edit, and a skill can't point at a project that was renamed or removed. Decided by Claude, pending review.
- **How is it reached?** A plain `skills.html` page, linked as **Skills** under the handle on the main page; the handle links back. Reason: the brief puts skills outside the tesseract, on a normal page. Decided by Claude, pending review.

## 2026-11-28 (hobbies page; decided by Claude, pending review)

- **What goes on it now?** Nothing invented: an empty `HOBBIES` list and the text "Nothing here yet.", kept in the HTML so it shows without JavaScript. Reason: hobbies are the user's to give. Decided by Claude, pending review.
- **Linked before it has content?** Yes, as **Hobbies** beside Skills, per the task. The user can drop the link in `site/index.html` if an empty page shouldn't be public yet. Decided by Claude, pending review.
- **Shape?** As the Skills page, one flat list: name, line, optional https links. Reason: one pattern for the plain pages; groups can come if the list grows. Decided by Claude, pending review.

## 2026-11-28 (languages; decided by Claude, pending review)

- **What are the translation keys?** The English text itself, in one file per language (`site/lang/es.js`, `de.js`, `eo.js`). Reason: the data files stay English and unchanged, a reviewer reads source and translation side by side, and a test fails when an English text changes until its translations follow. Decided by Claude, pending review.
- **Toggle or dropdown?** A row of four buttons, each language in its own name, top right. Reason: one click, and visible to a reader who doesn't know the site's language. Decided by Claude, pending review.
- **Which language shows first?** `?lang=` in the URL, else the saved choice, else the browser's languages, else English. Reason: the CV link can carry a language, and a returning visitor keeps theirs. Decided by Claude, pending review.
- **What isn't translated?** Project names (they are repo and product names), the handle, and URL hashes (kept English so shared links work in every language). Workflow's Backlog, Handoff and Autopilot keep their English names too, as the names of the tools. Decided by Claude, pending review.
- **Esperanto for AI?** "AI" (as used in Esperanto, *artefarita inteligenteco*). Spanish "IA", German "KI". Decided by Claude, pending review.
- **Repo renamed to `portfolio` (2026-11-29, user).** The GitHub repo and local folder are now `portfolio`. The Cloudflare Pages project stays `portfolio-website`: Pages projects can't be renamed, and a new one would change the live URL (`portfolio-website-3e6.pages.dev`). Decided by Claude, pending review.

## 2026-11-29

- **Creative concept?** The decompressor: everything starts squashed (the `cmprssd` / `ntfifwyb` style) and decompresses as the visitor reads; the whole site stays a few KB. The tesseract is out. Reason: user's choice after comparing prototypes of the decompressor, factory and spider web; the tesseract "is something difficult to wrap your head around".
- **Which decompressor design?** Unfurl, with Huffman's speed-up. The page shows as its own LZ77-compressed form: dim letters plus copy tokens (`↶86·12`: go back 86 letters, copy 12). A fixed reading line sits across the screen, and tokens open into their words as they cross it. From Huffman only the pacing: decoding starts slow and gets faster as it goes. No tree, ring, chords or second panel. Reason: user's choice, 2026-11-29. Round 1 (coils, fold, pressure, zoom) lost to Inflating; of its five variants the user liked Huffman, Unfurl and Ring; a prototype stitching all three was "too much going on"; Unfurl won for its minimalism and for showing words change, with Huffman's slow-then-fast speed kept.
- **What was tried and turned down?** An archive listing (`tar -tv` style rows, vowels and spaces dropped, rows inflating on scroll or hover, a bytes-inflated meter) with three moving extras: a swarm of the missing vowels flying into place, an inchworm crawling the row lines, and the whole page breathing. The user rejected the listing as the template and all three extras. Reason: user's feedback, 2026-11-29.
- **What about the tesseract-specific decisions above** (recursion, time axis, rotation, outer cube, hand-written 4D)? They lapse with the tesseract. The 7 areas, plain project list, monochrome on true black, previews, languages, hosting and the other site-wide choices stand until the new design says otherwise. Reason: they don't depend on the concept. Decided by Claude, pending review.

## 2026-11-29 (decompressor build; decided by Claude, pending review)

- **What does the page hold?** One column: an intro sentence, then each area, its groups and every project (name, line, repo), all compressed together, so later entries copy from earlier ones. Reason: one text for LZ77 to work on, and once unfurled it is the full project list a CV reader skims. Decided by Claude, pending review.
- **The intro sentence?** "Thiago López Bello builds tools, courses, decks and engines, with AI running through all of it." Reason: the prototype's line, drawn from the areas; it is the user's to rewrite. Decided by Claude, pending review.
- **How does Huffman's pacing fit Unfurl?** Tokens that cross the line queue up and a decoder opens them in order: 450 ms before the second, each wait 0.8 of the last, down to 12 ms, counted over the visit. Reason: the first few open visibly one by one; after ~15 the decoder keeps up with any scroll. Decided by Claude, pending review.
- **When do tokens fold?** Only while scrolling up, once 48 px below the line. Reason: opening words reflows the text; folding on reflow made tokens flicker open and shut. Decided by Claude, pending review.
- **Fonts?** System fonts only (a Georgia serif for the intro and areas, the monospace elsewhere), no Google Fonts as in the prototypes. Reason: the site stays a few KB with no third-party request. Decided by Claude, pending review.
- **Stats?** Only `N of M letters unfurled` and the Unfurl everything button in a sticky bar. *Button removed 2026-11-29.* Reason: the button is the accessible and impatient way through; more counters were the noise the user turned down. Decided by Claude, pending review.
- **Where do previews show?** Fixed beside the column, on hover or focus, only on screens 64rem or wider. Reason: no room beside the text on phones, and phones have no hover. Decided by Claude, pending review.
- **The plain project list?** Kept, folded under **All projects** below the page. Reason: the brief's Must; the unfurled page already lists everything, so the list needn't take the space. Decided by Claude, pending review.
- **Screen readers?** They read the full text: pills are `aria-hidden` and a closed token's words stay in the page, visually hidden. Decided by Claude, pending review.
- **Data and texts?** `cell` fields, the 8-children limit and the hash links left with the tesseract; the portfolio's line and the skills Compression (now with this site) and 4D geometry (now only higher-dimensions) changed to match. Decided by Claude, pending review.

## 2026-11-29 (side panel)

- **Unfurl everything button?** Removed. Reason: user's choice, 2026-11-29. Reduced motion still starts the page open, and screen readers always had the full text.
- **The empty right side on big screens?** The Huffman tree from the prototype, covered by the project's preview on hover. Reason: user's choice, 2026-11-29.
- **What does the tree show?** The real Huffman tree of the page's letter counts in the current language, as DEFLATE codes LZ77's output; each opening token lights up its letters' paths, fading in ~0.8 s. No bit stream, walking light or bit counters from the prototype. Reason: keeps it tied to what the page does without adding the noise the user turned down. Decided by Claude, pending review.
- **Where does the reading line end?** At the column on wide screens, so it doesn't cut through the tree. Decided by Claude, pending review.
- **Preview size?** It fills the panel's width, up to 40rem (was 22rem). Reason: the side "becomes the preview". Decided by Claude, pending review.

## 2026-11-29 (translations)

- **Are the Spanish, German and Esperanto texts final?** Yes: the user approved Claude's drafts in `site/lang/{es,de,eo}.js` as they stand. Reason: user's choice, 2026-11-29. New English text still gets Claude's drafts and the user's review.

## 2026-11-29 (contact)

- **Which contact links?** GitHub and LinkedIn now; the email waits for the domain's own address. Reason: user's choice, 2026-11-29.
- **Page or footer?** Both: a Contact page and the links in every footer. Reason: user's choice, 2026-11-29.
- **Contact page wording and form?** "Contact: where to find me online."; the links show their address (`github.com/ntfifwyb`), with `rel="me"`; the page is static HTML, so it works without JavaScript. The footer leaves out the Contact link on the Contact page itself. Decided by Claude, pending review.

## 2026-11-29 (hobbies)

- **Hobbies section?** Removed: no Hobbies page or link. Reason: user's choice, 2026-11-29. Supersedes the 2026-11-28 hobbies entries above.

## 2026-11-29 (stats at the bottom)

- **The hint under the name and the caption under the tree?** Removed. Reason: user's choice, 2026-11-29.
- **Stats where?** In the blank room at the bottom of the page: first this site's (size, load time and so on), then devstats'; compressed, and unfurled by the reading line sliding down once the page is scrolled all the way down; scrolling up slides it back to its place. Reason: user's choice, 2026-11-29.
- **Which site numbers?** Size as sent and file count, load time, requests to other sites, and the page's letters with what LZ77 made of them, measured in the visitor's browser after the load event. Decided by Claude, pending review.
- **Which devstats numbers, and how do they get to a static site?** A snapshot file (`site/devstats.js`) written by `tools/devstats-snapshot.py`, refreshed by hand before a deploy; all machines, all time: Claude Code sessions, active hours, turns, output tokens, cache hit rate, PRs opened and merged, GitHub commits, lines added and removed, repos, local CI runs and pass rate, autopilot sessions, projects started. Left out: the API-equivalent $ figures and anything naming projects, handoffs or tasks. GitHub's counts include PRs and commits in private repos, as counts only. Reason: the repo and site are public; counts say nothing private. Decided by Claude, pending review.
- **Do the stats open by scrolling too?** No: only while the line is down at the bottom, and they fold when it goes back up. Reason: the stats are taller than the room below the line, so by plain scrolling the top half would open before the slide. Decided by Claude, pending review.
- **Layout?** Two columns (This site | How it was made) where there is room, one on phones; smaller type than the entries. Reason: it fits most of the stats in the room below the line. Decided by Claude, pending review.

## 2026-11-29 (devstats kept current)

- **Real-time devstats?** Not live (the numbers exist only on the user's machines): a timer refreshes the snapshot and redeploys when the numbers change. Reason: user's choice, 2026-11-29, over a Worker and KV endpoint every machine writes to. Supersedes "refreshed by hand before a deploy" above.
- **Where is the timer set up?** By claude-toolkit's `./install`, on every machine with this repo cloned, so the next development machine gets it with the rest of the setup. Reason: user's choice, 2026-11-29 (the setup is moving to another machine).
- **How often, and from what?** Every 2 hours, from `origin/main` (never the working tree), deploying only when a count went up and none is lower than live; a machine that is behind leaves it to the fresher one. Reason: Pages' free plan has a monthly deploy cap, and two machines must not overwrite each other's fresher numbers. Decided by Claude, pending review.

## 2026-11-29 (contact in the header)

- **Contact page?** Removed: the GitHub and LinkedIn links take the Contact link's place in the home page header (`Skills · GitHub · LinkedIn`). Reason: user's choice, 2026-11-29. Supersedes "Page or footer? Both" above.
- **Footers?** Keep GitHub and LinkedIn, drop the Contact link. Decided by Claude, pending review.
- **Moved from Pages to a Worker named `portfolio` (2026-12-17, user).** The user asked for `portfolio` without `-website`; Pages projects can't be renamed and their `*.pages.dev` names are first-come (hence `-3e6`). All the user's sites now go on Cloudflare Workers serving static assets at `<project>.ntfifwyb.workers.dev` (workspace rule). Live at `https://portfolio.ntfifwyb.workers.dev`; the old Pages project serves only a redirect there. Supersedes "Classic Pages or Workers?" above.
