// Navigation in the tree of tesseracts: which node is open, which cell holds which
// child, and the URL hash for a path (so the browser's Back button closes a cell).
// Pure functions, tested under `node --test`.

// The order free cells are filled in: the inner cube first, then the outer, then sides.
export const CELL_ORDER = ['-w', '+w', '-x', '+x', '-y', '+y', '-z', '+z'];

// Lowercase, ASCII, dash-separated: "Local CI" -> "local-ci".
export function slug(name) {
  return name.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[\s_]+/g, '-');
}

// Map of cell id -> child for one node. Explicit `cell`s win; the rest fill CELL_ORDER.
export function cellsOf(node) {
  const kids = node.children ?? [];
  if (kids.length > 8) throw new Error(`${node.name} has ${kids.length} children; nest deeper`);
  const out = new Map();
  for (const kid of kids) if (kid.cell) out.set(kid.cell, kid);
  const free = CELL_ORDER.filter((c) => !out.has(c));
  for (const kid of kids) if (!kid.cell) out.set(free.shift(), kid);
  return out;
}

export const canOpen = (node) => Boolean(node?.children?.length);

// The nodes from the root down along `path` (a list of child names).
export function trail(root, path) {
  const nodes = [root];
  for (const name of path) {
    const next = nodes.at(-1).children?.find((c) => c.name === name);
    if (!next) break;
    nodes.push(next);
  }
  return nodes;
}

export function hashFromPath(path) {
  return path.length ? `#/${path.map(slug).join('/')}` : '';
}

// The longest valid path the hash names; unknown parts are dropped.
export function pathFromHash(root, hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const path = [];
  let node = root;
  for (const part of parts) {
    const next = node.children?.find((c) => slug(c.name) === part.toLowerCase());
    if (!canOpen(next)) break;
    path.push(next.name);
    node = next;
  }
  return path;
}

// Where a project's name links to: its live page, else its GitHub page, else nowhere.
export const github = (repo) => (repo ? `https://github.com/${repo}` : undefined);
export const linkOf = (node) => node.site ?? github(node.repo);

// Every project (a leaf below a group), in the tree's order, with the names of the
// nodes above it: the plain list beside the tesseract.
export function projects(root) {
  const out = [];
  const walk = (node, above) => {
    for (const kid of node.children ?? []) {
      if (canOpen(kid)) walk(kid, [...above, kid.name]);
      else if (above.length >= 2) out.push({ ...kid, path: above });
    }
  };
  walk(root, []);
  return out;
}
