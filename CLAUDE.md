# portfolio

The user's personal portfolio as a standalone website on their own domain, the link that
goes on their CV. The concept is now the decompressor (everything starts squashed and unpacks
as you read; the design is Unfurl with Huffman's speed-up, see `docs/DECISIONS.md` 2026-11-29). The live site still shows
the old tesseract until the redesign ships.

The spec is `docs/BRIEF.md`; decisions are in `docs/DECISIONS.md`. Read both before work.
PR work follows **github-development-workflow** (self-merge allowed). The repo is public.
Deploy target: Cloudflare Pages (`*.pages.dev` until the user buys a domain).

## Autopilot

- Autopilot may deploy to the `*.pages.dev` URL unattended (user, 2026-11-28), with
  `npx wrangler pages deploy`. Anything touching a real domain waits for the user.
- If `npx wrangler whoami` says not authenticated, don't stop: finish and merge the code,
  then put `- [needs the user to run wrangler login] deploy to *.pages.dev` in the later
  file and take the next task.
- No contact links (email, LinkedIn) yet: the user will be asked later. Hobbies page is
  structure only until the user gives hobbies.
- Previews: capture public projects headlessly (public pages, public repos); private or
  desktop projects wait for the user's screenshots and videos.

## Not doing

- Replacing the GitHub profile README: that stays a separate project.

## Constraints

- Development costs $0 (workspace rule); paying for a domain is the user's decision.
- Anthropic's rules (checked 2026-11-28): allowed. A personal portfolio of the user's own
  work; no Anthropic logos or implied endorsement.
- If the repo is public: nothing private (paths, emails beyond the chosen contact, private repo
  internals) in previews or descriptions.
