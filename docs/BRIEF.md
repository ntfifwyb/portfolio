Copied from the project backlog on 2026-11-28; now maintained here.

---
title: Portfolio Website
status: ready
created: 2026-11-28
updated: 2026-11-28
owner: ntfifwyb
repo:
tags: [portfolio, website]
stack: [javascript, cloudflare-pages]
effort:
priority:
---

# Portfolio Website

## Summary *

The user's personal portfolio as a standalone website on their own domain, the link that
goes on their CV "and whatnot".

## Problem *

The only portfolio today is the GitHub profile README
([ntfifwyb/ntfifwyb](https://github.com/ntfifwyb/ntfifwyb)), which lives on GitHub's profile
page. That's "just for GitHub's profile": there's no site of their own, on their own domain,
to put on a CV.

## Users and context

- People who see the user's CV (and other places the link is shared).

## Success criteria *

- [ ] When someone opens the user's domain, the site loads over HTTPS, and that link is on
      the user's CV.

## Scope *

### Must (MVP)

- A website served on the user's own domain.
- Sections the user listed: projects, skills, contact, hobbies, blog, "..." (blog is
  Later; list not final).
- Projects shown as a decompressor: everything starts squashed and decompresses as the
  visitor reads; the whole site stays a few KB (user, 2026-11-29; replaced the tesseract).
  The design: Unfurl with Huffman's speed-up (built in v0.8.0).
- A plain text list of all projects.
- Pages for skills, hobbies, contact.
- Hover previews (screenshot, video) for every project.
- Four languages (English, Spanish, German, Esperanto) with a language switch.
- Cloudflare Web Analytics.

### Later

- Time axis: rotating through the 4th dimension shows the portfolio at past dates.
- Blog.

### Not doing

- Replacing the GitHub profile README: that stays a separate project.

## Constraints

- Development costs $0 (workspace rule); paying for a domain is the user's decision.
- Anthropic's rules (checked 2026-11-28): allowed. A personal portfolio of the user's own
  work; no Anthropic logos or implied endorsement.
- If the repo is public: nothing private (paths, emails beyond the chosen contact, private repo
  internals) in previews or descriptions.

## Decided

- Separate from the GitHub profile README project (`ntfifwyb/ntfifwyb`).
- MVP success = live on the domain and linked from the CV.
- Creative concept: the decompressor (2026-11-29). Until 2026-11-29 it was the tesseract;
  the tesseract notes below are history, kept for context.
- Growth: recursive. 8 top cells, AI is the inner cube; opening a cell zooms into a
  tesseract of its own (groups, then projects).
- Time is a 4th-axis feature: rotating through w shows the portfolio at past dates. Later,
  not MVP.
- All 7 non-AI top cells (outer cube + 6 side cells) are project areas. Skills, hobbies,
  blog and contact live outside the tesseract, on normal pages.
- Starting areas (merged from the profile README's groups): Learning (Anki, Pedagogy),
  Building (Tools, Optimization), Play (Games), Society (Entrepreneurship, Bureaucracy),
  Research (ML, Math), Security (coming soon), and Workflow (the Claude toolkit: backlog,
  handoff, autopilot, local-ci — how the user builds, shown as a project).
- A plain text list of all projects sits next to the tesseract.
- Look: monochrome, white wireframe on true black (#000), greys only.
- Hosting: Cloudflare Pages (static, free).
- Rotation: slow auto-spin until touched; drag rotates (mouse and touch); click a cell to
  open it.
- Every project shows a preview on hover ("a screenshot, video, and whatnot"). Private
  projects are shown with the preview and no repo link; public ones also link out.
- Analytics: Cloudflare Web Analytics (cookieless).
- Languages: English, Spanish, German, Esperanto, chosen with "a toggle or dropdown".
  English is the source; Claude drafts the translations and the user reviews them.
- Domain: the site goes live on the free *.pages.dev URL first; the user buys a domain
  before it goes on the CV (the first session suggests names).
- Skills: Claude drafts them from the repos' stacks; the user edits. Hobbies come from
  the user (the skills option said "Hobbies still from you").
- Licence: MIT for the code; texts, screenshots and videos all rights reserved.
- Project data: one hand-edited file (areas, projects, dates, previews).
- The tesseract is hand-written: plain JS doing the 4D rotation and projection, no 3D
  library.

## Open questions *

- [x] Which decompressor design? → Unfurl, with Huffman's slow-then-fast speed (user,
      2026-11-29; see `docs/DECISIONS.md`).
- [x] Main job of the site? → Projects, skills, contact, hobbies, blog, "..." (more than a
      project showcase).
- [x] Success criterion? → Live on the domain and linked from the CV.
- [x] Creative concept for showing projects (a globe was the starting thought)? →
      5, the tesseract (user, 2026-11-28), after narrowing to 5 or 6. Options
      Claude suggested on 2026-11-28, from the user's repos and workflow:
      1. Two-hemisphere globe: the profile README's split made 3D (Development / Research
         hemispheres, AI as the core); groups are regions, projects are cities; empty
         areas stay unmapped until a project lands there.
      2. Ant colony: projects are chambers in a live nest; ants (the sessions) carry work
         between them; the nest grows as projects start (ties to antclny).
      3. The factory: the site is the idea → brief → repo → shipped pipeline itself, fed
         by real backlog/devstats numbers; at night it shows the autopilot queue running.
      4. Mineral cabinet: each project is a specimen with a museum label (Latin names,
         dates, "found in"), drawers per group (ties to real-world-ores).
      5. Tesseract: groups are the cells of a 4D hypercube you rotate to bring forward
         (ties to higher-dimensions).
      6. Decompressor: everything starts squashed (cmprssd, ntfifwyb) and decompresses
         as you scroll or hover; the whole site fits in a few KB.
      7. Living spider web: the README's web made physical; strands tremble on hover, new
         projects get spun in.
      → 2026-11-28: user is "with 1, 3, 5, 6, and 7" (2 and 4 dropped); still choosing.
        Claude's combined suggestion: the globe is the world; web strands are the arcs
        between related projects; the factory is the globe's night side (lit cities =
        sessions running, day/night line in the user's real time); decompressor is the
        loading and text layer; the tesseract is the Research mode.
- [x] How does the tesseract hold a growing number of categories (it has 8 cells; there
      are already ~10 groups)? → a with e: recursive tesseract, plus time as the 4th axis
      (user, 2026-11-28). Options Claude suggested on 2026-11-28:
      a. Recursive: 8 top cells (AI is the inner cube); opening a cell zooms into a
         tesseract of its own for that cell's groups or projects. Grows without limit.
      b. Use all its parts: cells, 24 square faces, 32 edges, 16 vertices; categories
         live on faces, projects on vertices/edges.
      c. 4D coordinates: the 4 axes are dimensions of the work (e.g. development ↔
         research, tool ↔ content); each project is a point inside; categories are
         regions or filters.
      d. Carousel: always 8 visible cells; as it rotates through 4D, the cell passing
         behind takes the next group's label.
      e. Time as the 4th axis: rotating through w moves through dates, showing the
         portfolio as it was.
- [x] What is the outer cube? → A project area (all 7 non-AI cells are project areas).
- [x] Starting areas? → The merged six (Learning, Building, Play, Society, Research,
      Security).
- [x] Time axis in the MVP? → Later.
- [x] Plain project list next to the tesseract? → Yes.
- [x] Seventh project area? → Workflow (the Claude toolkit).
- [x] Look and feel? → Monochrome, true black.
- [x] Blog in the MVP? → Later.
- [x] Hosting? → Cloudflare Pages.
- [x] How is it rotated? → Drag + slow auto-spin; click a cell to open it.
- [x] Private projects? → Shown; hover shows a preview ("a screenshot, video, and
      whatnot").
- [x] Analytics? → Cloudflare Web Analytics.
- [x] Languages? → English, Spanish, German, Esperanto, with a toggle or dropdown.
- [x] Do public projects get the hover preview too? → Yes, all projects.
- [x] Who writes the translations? → Claude drafts, the user reviews.
- [x] Where does the project list come from? → One hand-edited file.
- [x] How is the tesseract drawn? → Hand-written JS, no library.
- [x] Which domain? → *.pages.dev until the user buys one; the first session suggests
      names.
- [x] Skills, hobbies, contact content? → Claude drafts from the repos; the user edits.
- [x] Licence? → MIT code, content reserved.
- [x] First session? → A live spinning tesseract.

## Risks and unknowns

- A 4D wireframe is hard to read for some visitors; the plain list is the safety net.
- Previews of private projects can leak what's private; check each screenshot/video.
- Four languages multiply every text change; translations need the user's review.
- Recursive zoom on phones (small screens, touch drag vs page scroll) needs early testing.

## First session

- A live spinning tesseract: hand-written 4D wireframe, AI as the inner cube and the 7
  areas as the other cells, slow auto-spin, drag to rotate, deployed to *.pages.dev.
- Suggest domain names for the user to choose from.

## References

- [ntfifwyb/ntfifwyb](https://github.com/ntfifwyb/ntfifwyb): the existing GitHub profile README portfolio; its `docs/BRIEF.md` may hold content and style choices worth reusing.

## Log

- 2026-11-28: created. Anthropic rules check: allowed (a personal portfolio site raises nothing under the Usage Policy or Consumer Terms).
- 2026-11-28: round 1 answers (sections, creative project view, live + linked, domain later).
- 2026-11-28: concept options added (user asked for creative alternatives).
- 2026-11-28: user narrowed concepts to 1, 3, 5, 6, 7.
- 2026-11-28: concept chosen: tesseract + decompressor.
- 2026-11-28: correction: concept is 5 or 6, not both; choice reopened.
- 2026-11-28: concept chosen: tesseract; scaling options added.
- 2026-11-28: scaling chosen: recursive tesseract with time axis.
- 2026-11-28: round answers (outer cube is a project area, merged six, time axis later, plain list).
- 2026-11-28: round answers (Workflow area, monochrome, blog later, Cloudflare Pages).
- 2026-11-28: round answers (drag + auto-spin, private hover previews, Cloudflare analytics, 4 languages).
- 2026-11-28: round answers (previews for all, Claude-drafted translations, hand-edited data, no 3D library).
- 2026-11-28: round answers (pages.dev first, Claude-drafted skills, MIT/content reserved, first session = live tesseract).
- 2026-11-28: idea → ready
- 2026-11-29: concept changed to the decompressor; design open, ~5 directions to prototype.
