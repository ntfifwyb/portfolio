#!/usr/bin/env bash
# Screenshots every public project into site/previews/<slug>.webp, 640 px wide:
# a live site as it is (1280x800, dark mode); a repo as its README, fetched from the
# public GitHub API without credentials and drawn in the site's own monochrome style
# (960x600); an org (no '/' in `repo`) as its profile README, the same way.
# A fresh browser profile each run, so nothing signed-in ends up in an image.
# Needs chromium, curl and vips. Usage: tools/capture-previews.sh [slug...]
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

shoot() { # url png width height
  chromium --headless --disable-gpu --hide-scrollbars --force-dark-mode \
    --user-data-dir="$tmp/profile" --window-size="$3,$4" --virtual-time-budget=8000 \
    --screenshot="$2" "$1" >/dev/null 2>&1
}

node --input-type=module -e "
  import { ROOT } from './site/areas.js';
  import { projects, slug } from './site/tree.js';
  for (const p of projects(ROOT)) if (p.site || p.repo) console.log(slug(p.name), p.site ?? '-', p.repo ?? '-');
" | while read -r name site repo; do
  if [ $# -gt 0 ] && [[ " $* " != *" $name "* ]]; then continue; fi
  echo "$name"
  if [ "$site" != - ]; then
    shoot "$site" "$tmp/$name.png" 1280 800
  else
    api="repos/$repo/readme"
    [[ "$repo" == */* ]] || { repo="$repo/.github"; api="repos/$repo/readme/profile"; }
    {
      cat <<HTML
<!doctype html><meta charset="utf-8"><base href="https://raw.githubusercontent.com/$repo/HEAD/">
<style>
  body { margin: 0; padding: 36px 48px; background: #000; color: #e6e6e6;
         font: 15px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  h1, h2, h3 { font-weight: 600; margin: 0.8em 0 0.4em; } h1 { font-size: 1.5em; }
  a { color: #e6e6e6; } p, li { color: #bdbdbd; } img { max-width: 100%; }
  pre, code, table { background: #111; } pre { padding: 8px; overflow: hidden; }
  td, th { border: 1px solid #333; padding: 2px 6px; } .anchor, .octicon { display: none; }
</style>
HTML
      curl -fsSL -H 'Accept: application/vnd.github.html+json' "https://api.github.com/$api"
    } > "$tmp/$name.html"
    shoot "file://$tmp/$name.html" "$tmp/$name.png" 960 600
  fi
  vips thumbnail "$tmp/$name.png" "site/previews/$name.webp[Q=72,strip]" 640 2>/dev/null
done
ls -l site/previews
