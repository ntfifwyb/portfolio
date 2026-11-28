# Decisions

Each entry: question, choice, reason. From the backlog brief (2026-11-28) unless noted.

## 2026-11-28

- **Relation to the GitHub profile README?** Separate project; the README stays as is. Reason: the README is "just for GitHub's profile"; this is the site for the CV.
- **Main job of the site?** Projects, skills, contact, hobbies, blog, "...". Reason: user's list.
- **Success criterion?** Live on the user's domain over HTTPS and linked from the CV. Reason: user's choice.
- **Creative concept?** The tesseract (chosen over a globe, factory, decompressor and spider web). Reason: user's choice after narrowing from seven options.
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
- **Hobbies?** Given later; the page waits as structure only. Reason: user's choice.
- **Previews?** Autopilot captures public projects headlessly; private and desktop ones wait for the user. Reason: user's choice.
