// Helpers for the tree in areas.js: names for files and links, where a project links to,
// and every project with the names above it. Pure functions, tested under `node --test`.

// Lowercase, ASCII, dash-separated: "Local CI" -> "local-ci".
export function slug(name) {
  return name.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[\s_]+/g, '-');
}

export const canOpen = (node) => Boolean(node?.children?.length);

// Where a project's name links to: its live page, else its GitHub page, else nowhere.
export const github = (repo) => (repo ? `https://github.com/${repo}` : undefined);
export const linkOf = (node) => node.site ?? github(node.repo);

// Every project (a leaf below a group), in the tree's order, with the names of the
// nodes above it: the plain list of all projects.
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
