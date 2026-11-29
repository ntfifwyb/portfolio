// The home page: real LZ77 that round-trips the page in every language, the page's
// blocks, when a token opens, and the decoder's slow-then-fast pacing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pack, unpack } from '../site/lz77.js';
import { pageBlocks, wantOpen, gapAfter, SLOW_MS, FAST_MS } from '../site/unfurl.js';
import { ROOT } from '../site/areas.js';
import { projects } from '../site/tree.js';
import { LANGS, translate } from '../site/i18n.js';

const INTRO = 'Thiago López Bello builds tools, courses, decks and engines, with AI running through all of it.';
const runsOf = (lang) => pageBlocks(ROOT, (s) => translate(lang, s), translate(lang, INTRO)).flatMap((b) => b.runs.map((r) => r.text));

test('pack: literals and copies, as worked by hand', () => {
  assert.deepEqual(pack(['abcabcabcx']), [['abc', { back: 3, len: 6, text: 'abcabc' }, 'x']]);
  assert.deepEqual(pack(['abc', 'abcd']), [['abc'], ['abcd']], 'three letters are too short to copy');
  assert.deepEqual(pack(['hello', 'hello!']), [['hello'], [{ back: 6, len: 5, text: 'hello' }, '!']], 'back counts the separator');
  assert.deepEqual(pack(['']), [[]]);
});

test('pack never copies fewer than min letters, nor across two runs', () => {
  const runs = runsOf('en');
  for (const tokens of pack(runs)) {
    for (const tk of tokens) {
      if (typeof tk === 'string') continue;
      assert.ok(tk.len >= 4 && tk.len <= 255, JSON.stringify(tk));
      assert.equal(tk.text.length, tk.len);
      assert.ok(!tk.text.includes('\u0000'));
    }
  }
});

for (const { code } of LANGS) {
  test(`${code}: the page round-trips through LZ77 with copies for much of it`, () => {
    const runs = runsOf(code);
    const packed = pack(runs);
    assert.deepEqual(unpack(packed), runs);
    // Each token's text is what the decoder writes for it.
    for (const [r, tokens] of packed.entries()) {
      assert.equal(tokens.map((tk) => (typeof tk === 'string' ? tk : tk.text)).join(''), runs[r]);
    }
    // Real compression, not decoration: copies stand in for much of the text.
    const letters = runs.join('').length;
    const copied = packed.flat().reduce((n, tk) => n + (typeof tk === 'string' ? 0 : tk.len), 0);
    assert.ok(copied > letters * 0.4, `${copied} of ${letters} letters in copies`);
  });
}

test('pageBlocks: the intro, each area, each group and every project once, linked', () => {
  const blocks = pageBlocks(ROOT, (s) => s, 'Hi.');
  assert.deepEqual(blocks[0], { kind: 'intro', runs: [{ text: 'Hi.' }] });
  assert.equal(blocks.filter((b) => b.kind === 'area').length, ROOT.children.length);
  assert.equal(blocks.find((b) => b.kind === 'area').runs[0].text, 'AI. The core: AI runs through every other area.');
  const entries = blocks.filter((b) => b.kind === 'entry');
  for (const p of projects(ROOT)) {
    const found = entries.filter((b) => b.node.name === p.name);
    assert.equal(found.length, 1, p.name);
  }
  const hd = entries.find((b) => b.node.name === 'higher-dimensions').runs;
  assert.deepEqual(hd.map((r) => [r.part, r.href]), [
    ['name', 'https://instructional-pages.github.io/higher-dimensions/'],
    ['line', undefined],
    ['repo', 'https://github.com/instructional-pages/higher-dimensions'],
  ]);
  const ink = entries.find((b) => b.node.name === 'ink').runs;
  assert.deepEqual(ink.map((r) => [r.text, r.href]), [
    ['ink', 'https://github.com/prsnlanki/ink'],
    ['Add-on: one minimal monochrome-and-amber look for all of Anki.', undefined],
    ['github.com/prsnlanki/ink', undefined], // the name already links there
  ]);
  assert.deepEqual(entries.find((b) => b.node.name === 'Backlog').runs.map((r) => r.href), [undefined, undefined]);
});

test('pageBlocks translates names and lines but not project names', () => {
  const blocks = pageBlocks(ROOT, (s) => translate('es', s), 'Hola.');
  const texts = blocks.flatMap((b) => b.runs.map((r) => r.text));
  assert.ok(texts.includes('Aprendizaje. Anki y pedagogía.'));
  assert.ok(texts.includes('anki-setup'));
});

test('wantOpen: opens above the line, folds only well below it', () => {
  assert.equal(wantOpen(499, 500, false), true);
  assert.equal(wantOpen(500, 500, false), false);
  assert.equal(wantOpen(540, 500, true), true, 'within the slack, an open token stays open');
  assert.equal(wantOpen(548, 500, true), false);
});

test('gapAfter: slow at first, faster with each token, never below the floor', () => {
  assert.equal(gapAfter(0), SLOW_MS);
  for (let n = 1; n < 40; n++) assert.ok(gapAfter(n) <= gapAfter(n - 1));
  assert.equal(gapAfter(40), FAST_MS);
  const firstTen = Array.from({ length: 10 }, (_, n) => gapAfter(n)).reduce((a, b) => a + b);
  assert.ok(firstTen > 1500 && firstTen < 2500, `${firstTen} ms for the first ten`);
});
