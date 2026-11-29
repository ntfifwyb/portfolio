// The home page's pure parts: what text it holds, when a copy token opens, and how fast
// the decoder goes. Tested under `node --test`; main.js does the DOM.
import { linkOf, github } from './tree.js';

// Where the reading line sits, as a share of the viewport's height from the top.
export const READING_LINE = 0.62;

// The page as blocks of runs, in reading order: the intro, then each area, its groups
// and their projects. `t` translates a text (project names and repos stay as they are).
// A run is { text, part?, href? }; a project's block also carries its node (for the
// preview).
export function pageBlocks(root, t, intro) {
  const blocks = [{ kind: 'intro', runs: [{ text: intro }] }];
  const entry = (node, name) => {
    const runs = [{ text: name, part: 'name', href: linkOf(node) }];
    if (node.blurb) runs.push({ text: t(node.blurb), part: 'line' });
    if (node.repo) runs.push({ text: `github.com/${node.repo}`, part: 'repo', href: node.site && github(node.repo) });
    return { kind: 'entry', runs, node };
  };
  for (const area of root.children ?? []) {
    blocks.push({ kind: 'area', runs: [{ text: `${t(area.name)}. ${t(area.blurb)}` }] });
    for (const group of area.children ?? []) {
      if (!group.children?.length) { blocks.push(entry(group, t(group.name))); continue; }
      blocks.push({ kind: 'group', runs: [{ text: `${t(group.name)} · ${t(group.blurb)}` }] });
      for (const p of group.children) blocks.push(entry(p, p.name));
    }
  }
  return blocks;
}

// Should a token whose top is at `top` (px from the viewport's top) be open? It opens
// once it is above the line; an open one folds only once it is `slack` px below it,
// so a line of text reflowing as words open doesn't make it flicker.
export const wantOpen = (top, line, open, slack = 48) => top < (open ? line + slack : line);

// The pacing (Huffman's speed-up): the wait before the next token opens, after `n`
// have opened. Slow at first, so the mechanism shows, then quickly near-instant.
export const SLOW_MS = 450;
export const FAST_MS = 12;
export const gapAfter = (n) => Math.max(FAST_MS, SLOW_MS * 0.8 ** n);

// The reading line's resting place, in px from the viewport's top. It sits at
// READING_LINE until the page is scrolled all the way down; then it slides down to the
// bottom of the stats (`statsBottom`, px from the viewport's top), never off the screen
// and never above its usual place. Scrolling up brings it back.
export function lineTarget({ height, low, statsBottom }) {
  const base = height * READING_LINE;
  return low ? Math.min(height - 4, Math.max(base, statsBottom + 8)) : base;
}

// Is the page scrolled all the way down (within a couple of px of rounding)?
export const atBottom = (scrollY, height, scrollHeight) => scrollY + height >= scrollHeight - 2;

// One frame of the slide: from `y` toward `target` after `dt` ms, easing out over about
// a second; it lands exactly once it is within half a pixel.
export function slide(y, target, dt, tau = 280) {
  const next = y + (target - y) * (1 - Math.exp(-dt / tau));
  return Math.abs(target - next) < 0.5 ? target : next;
}
