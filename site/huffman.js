// The page's own Huffman tree, drawn beside the text on wide screens: built from the
// letter counts of the page as it reads now (DEFLATE packs LZ77's output this way), so
// common letters sit near the root on short codes and rare ones deep. Pure and tested
// under `node --test`; main.js draws it.

// The tree for `text`: { root, code, nodes, depth }. A leaf is { ch, f }, an inner node
// { f, l, r }; every node gets `d` (its depth) and `x` (0..1, leaves evenly spaced in
// order, an inner node midway over its children). `code` maps each letter to its bits.
// Ties break by first appearance, so the same text always gives the same tree.
export function huffman(text) {
  const counts = new Map();
  for (const ch of text) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  let order = 0;
  let q = [...counts].map(([ch, f]) => ({ ch, f, o: order++ }));
  if (!q.length) return { root: null, code: new Map(), nodes: [], depth: 0 };
  while (q.length > 1) {
    q.sort((a, b) => a.f - b.f || a.o - b.o);
    const [l, r] = q.splice(0, 2);
    q.push({ f: l.f + r.f, l, r, o: order++ });
  }
  const root = q[0];
  const code = new Map();
  const nodes = [];
  const leaves = [];
  let depth = 0;
  (function walk(n, d, bits) {
    n.d = d;
    depth = Math.max(depth, d);
    nodes.push(n);
    if (n.ch !== undefined) {
      code.set(n.ch, bits || '0'); // a one-letter text still costs a bit per letter
      leaves.push(n);
      return;
    }
    walk(n.l, d + 1, `${bits}0`);
    walk(n.r, d + 1, `${bits}1`);
  })(root, 0, '');
  leaves.forEach((n, i) => { n.x = (i + 0.5) / leaves.length; });
  (function place(n) {
    if (n.ch === undefined) n.x = (place(n.l) + place(n.r)) / 2;
    return n.x;
  })(root);
  return { root, code, nodes, depth };
}

// The nodes a letter's code walks through, root first.
export function pathOf(tree, ch) {
  const bits = tree.code.get(ch);
  if (!bits) return [];
  const path = [tree.root];
  let n = tree.root;
  if (n.ch !== undefined) return path;
  for (const b of bits) path.push(n = b === '0' ? n.l : n.r);
  return path;
}
