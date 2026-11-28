import test from 'node:test';
import assert from 'node:assert/strict';
import { CELLS } from '../site/tesseract.js';
import { ROOT } from '../site/areas.js';
import {
  CELL_ORDER, slug, cellsOf, canOpen, trail, hashFromPath, pathFromHash, projects, linkOf,
} from '../site/tree.js';

const walk = (node, f) => { f(node); (node.children ?? []).forEach((c) => walk(c, f)); };

test('CELL_ORDER names each cell once, inner cube first', () => {
  assert.deepEqual([...CELL_ORDER].sort(), CELLS.map((c) => c.id).sort());
  assert.equal(CELL_ORDER[0], '-w');
});

test('every node of the tree fits its children into distinct cells', () => {
  walk(ROOT, (node) => {
    const cells = cellsOf(node);
    assert.equal(cells.size, (node.children ?? []).length, node.name);
    for (const id of cells.keys()) assert.ok(CELL_ORDER.includes(id), `${node.name}: ${id}`);
  });
});

test('siblings have distinct slugs, so every hash names one path', () => {
  walk(ROOT, (node) => {
    const slugs = (node.children ?? []).map((c) => slug(c.name));
    assert.equal(new Set(slugs).size, slugs.length, node.name);
  });
});

test('cellsOf keeps explicit cells and fills the rest in order', () => {
  const cells = cellsOf({ children: [{ name: 'a' }, { name: 'b', cell: '-w' }, { name: 'c' }] });
  assert.equal(cells.get('-w').name, 'b');
  assert.equal(cells.get('+w').name, 'a');
  assert.equal(cells.get('-x').name, 'c');
  assert.throws(() => cellsOf({ name: 'big', children: Array.from({ length: 9 }, (_, i) => ({ name: `${i}` })) }));
});

test('slug makes URL-safe names', () => {
  assert.equal(slug('Local CI'), 'local-ci');
  assert.equal(slug('ML'), 'ml');
  assert.equal(slug('Économie & Co'), 'economie-co');
});

test('a path round-trips through the hash', () => {
  const path = ['Workflow'];
  assert.equal(hashFromPath(path), '#/workflow');
  assert.deepEqual(pathFromHash(ROOT, hashFromPath(path)), path);
  assert.equal(hashFromPath([]), '');
  assert.deepEqual(pathFromHash(ROOT, ''), []);
});

test('pathFromHash stops at unknown parts and at cells that cannot open', () => {
  assert.deepEqual(pathFromHash(ROOT, '#/learning/nope'), ['Learning']);
  assert.deepEqual(pathFromHash(ROOT, '#/nope/learning'), []);
  assert.deepEqual(pathFromHash(ROOT, '#/security'), []); // a leaf, nothing to open
  assert.deepEqual(pathFromHash(ROOT, '#/research/ml'), ['Research']); // a group with no projects yet
});

test('trail lists the nodes from the root down', () => {
  assert.deepEqual(trail(ROOT, ['Research']).map((n) => n.name), ['All areas', 'Research']);
  assert.ok(canOpen(trail(ROOT, ['Research']).at(-1)));
  assert.ok(!canOpen({ name: 'leaf' }));
});

test('projects lists the leaves below groups, with the names above them', () => {
  const root = {
    name: 'root',
    children: [
      { name: 'A', blurb: 'an area leaf' },
      {
        name: 'B',
        children: [
          { name: 'G', children: [{ name: 'p1', repo: 'o/p1' }, { name: 'p2' }] },
          { name: 'H', blurb: 'a group leaf' },
        ],
      },
    ],
  };
  assert.deepEqual(projects(root).map((p) => [p.path.join('/'), p.name]), [['B/G', 'p1'], ['B/G', 'p2']]);
});

test('linkOf prefers the live page, then the repo, else none', () => {
  assert.equal(linkOf({ site: 'https://x.example/', repo: 'o/r' }), 'https://x.example/');
  assert.equal(linkOf({ repo: 'o/r' }), 'https://github.com/o/r');
  assert.equal(linkOf({ name: 'private' }), undefined);
});

test('every project in the data has a line and a safe https link', () => {
  const all = projects(ROOT);
  assert.ok(all.length >= 19, `${all.length} projects`);
  for (const p of all) {
    assert.ok(p.blurb, p.name);
    assert.equal(p.path.length, 2, p.name);
    const href = linkOf(p);
    if (href) assert.match(href, /^https:\/\//, p.name);
    if (p.repo) assert.match(p.repo, /^[\w.-]+(\/[\w.-]+)?$/, p.name);
  }
});

test('groups with projects open; a hash can reach a group', () => {
  assert.deepEqual(pathFromHash(ROOT, '#/learning/anki'), ['Learning', 'Anki']);
  assert.deepEqual(pathFromHash(ROOT, '#/learning/anki/ink'), ['Learning', 'Anki']); // a project is a leaf
  assert.deepEqual(pathFromHash(ROOT, '#/workflow/backlog'), ['Workflow']); // no projects yet
});
