import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOT } from '../site/areas.js';
import { slug, canOpen, projects, linkOf } from '../site/tree.js';

const walk = (node, f) => { f(node); (node.children ?? []).forEach((c) => walk(c, f)); };

test('siblings have distinct slugs, so preview file names never clash', () => {
  walk(ROOT, (node) => {
    const slugs = (node.children ?? []).map((c) => slug(c.name));
    assert.equal(new Set(slugs).size, slugs.length, node.name);
  });
});

test('slug makes URL-safe names', () => {
  assert.equal(slug('Local CI'), 'local-ci');
  assert.equal(slug('ML'), 'ml');
  assert.equal(slug('Économie & Co'), 'economie-co');
});

test('canOpen: only nodes with children', () => {
  assert.ok(canOpen({ children: [{ name: 'a' }] }));
  assert.ok(!canOpen({ name: 'leaf' }));
  assert.ok(!canOpen({ name: 'empty', children: [] }));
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
