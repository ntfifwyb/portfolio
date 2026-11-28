# portfolio-website

The user's personal portfolio as a standalone website on their own domain, the link that
goes on their CV. Projects are shown as a rotating, recursive tesseract (hand-written 4D
wireframe, monochrome on true black), with a plain project list beside it.

The spec is `docs/BRIEF.md`; decisions are in `docs/DECISIONS.md`. Read both before work.
PR work follows **github-development-workflow** (self-merge allowed). The repo is public.
Deploy target: Cloudflare Pages (`*.pages.dev` until the user buys a domain).

## Not doing

- Replacing the GitHub profile README: that stays a separate project.

## Constraints

- Development costs $0 (workspace rule); paying for a domain is the user's decision.
- Anthropic's rules (checked 2026-11-28): allowed. A personal portfolio of the user's own
  work; no Anthropic logos or implied endorsement.
- If the repo is public: nothing private (paths, emails beyond the chosen contact, private repo
  internals) in previews or descriptions.
