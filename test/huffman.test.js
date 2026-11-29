// The Huffman tree beside the page: real, optimal-length codes that decode the page,
// drawn with every node in place.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { huffman, pathOf } from '../site/huffman.js';
import { pageBlocks } from '../site/unfurl.js';
import { ROOT } from '../site/areas.js';
import { translate, LANGS } from '../site/i18n.js';

const decode = (tree, bits) => {
  let out = '';
  let n = tree.root;
  for (const b of bits) {
    n = b === '0' ? n.l : n.r;
    if (n.ch !== undefined) { out += n.ch; n = tree.root; }
  }
  return out;
};

test('huffman: codes as worked by hand', () => {
  // a×4, b×2, c×1, d×1: c and d merge (2), then b (first in a tie, so on the left) with them (4), then a (8).
  const tree = huffman('aaaabbcd');
  assert.deepEqual(Object.fromEntries(tree.code), { a: '0', b: '10', c: '110', d: '111' });
  assert.equal(tree.depth, 3);
  assert.deepEqual(pathOf(tree, 'c').map((n) => n.f), [8, 4, 2, 1]);
  assert.deepEqual(pathOf(tree, 'z'), []);
});

test('huffman: empty and one-letter texts', () => {
  assert.equal(huffman('').root, null);
  const one = huffman('zzz');
  assert.equal(one.code.get('z'), '0');
  assert.deepEqual(pathOf(one, 'z'), [one.root]);
});

for (const { code } of LANGS) {
  test(`${code}: the page's tree decodes the page, common letters on shorter codes`, () => {
    const t = (s) => translate(code, s);
    const text = pageBlocks(ROOT, t, 'Intro.').flatMap((b) => b.runs.map((r) => r.text)).join('');
    const tree = huffman(text);
    const bits = [...text].map((ch) => tree.code.get(ch)).join('');
    assert.equal(decode(tree, bits), text);
    assert.ok(bits.length < text.length * 8 * 0.65, `${bits.length} bits for ${text.length} letters`);
    const count = (ch) => [...text].filter((c) => c === ch).length;
    assert.ok(count(' ') > count('q') && tree.code.get(' ').length < tree.code.get('q').length);
    // Every node has a place on the drawing.
    for (const n of tree.nodes) assert.ok(n.x > 0 && n.x < 1 && n.d <= tree.depth);
  });
}
