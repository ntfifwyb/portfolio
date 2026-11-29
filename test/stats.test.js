// The stats at the bottom of the home page: what the browser fetched, the lines they
// make in every language, the devstats snapshot holding only aggregate numbers, and
// the reading line sliding down to them and back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { siteNumbers, statBlocks } from '../site/stats.js';
import { lineTarget, atBottom, slide, READING_LINE } from '../site/unfurl.js';
import { LANGS, translate } from '../site/i18n.js';
import DEV from '../site/devstats.js';

const ORIGIN = 'https://portfolio.example';
const ENTRIES = [
  { entryType: 'navigation', name: `${ORIGIN}/`, encodedBodySize: 1200, transferSize: 1500, loadEventEnd: 212.4 },
  { entryType: 'resource', name: `${ORIGIN}/style.css`, encodedBodySize: 2000, transferSize: 0 },
  { entryType: 'resource', name: `${ORIGIN}/main.js`, encodedBodySize: 0, transferSize: 300 },
  { entryType: 'resource', name: 'https://elsewhere.example/x.js', encodedBodySize: 100 },
  { entryType: 'paint', name: 'first-paint' },
];

test('siteNumbers: bytes as sent, cached or not; files; requests elsewhere; load time', () => {
  assert.deepEqual(siteNumbers(ENTRIES, ORIGIN), { bytes: 3600, files: 4, outside: 1, ms: 212 });
  assert.deepEqual(siteNumbers([], ORIGIN), { bytes: 0, files: 0, outside: 0, ms: null });
});

const SITE = { bytes: 38_250, files: 12, outside: 0, ms: 212, letters: 2669, literals: 1259, copies: 183 };
const DEV_FIXED = { date: '2026-11-29', sessions: 124, hours: 15, turns: 3673, output: 2813387, cacheHit: 0.966,
  prsOpened: 934, prsMerged: 916, ghCommits: 1536, added: 53832, removed: 11650, repos: 10, ciRuns: 128,
  ciPass: 0.961, autopilot: 38, started: 12 };
const text = (blocks) => blocks.map((b) => b.runs.map((r) => r.text).join(''));
const en = (s) => s;
const n = (x) => x.toLocaleString('en');

test('statBlocks: this site first, then devstats, as worked by hand', () => {
  assert.deepEqual(text(statBlocks(SITE, en, n, DEV_FIXED)), [
    'This site',
    'Size: 38.3 KB, 12 files',
    'Loaded in: 212 ms',
    'Requests to other sites: 0',
    'Letters on this page: 2,669, sent as 1,259 letters and 183 copies',
    'How it was made',
    'All-time numbers from devstats, my stats tool for Claude Code, GitHub and git, as of 2026-11-29.',
    'Claude Code sessions: 124, 15 h active, 3,673 turns',
    'Output tokens: 2,813,387',
    'Cache hit rate: 96.6 %',
    'Pull requests: 934 opened, 916 merged',
    'Commits on GitHub: 1,536',
    'Lines of code: +53,832 −11,650, in 10 repos',
    'Local CI runs: 128, 96.1 % passed',
    'Autopilot sessions: 38',
    'Projects started: 12',
  ]);
});

test('statBlocks: no load time line before it is known, no devstats part without a snapshot', () => {
  assert.deepEqual(text(statBlocks({ ...SITE, ms: null }, en, n, null)), [
    'This site', 'Size: 38.3 KB, 12 files', 'Requests to other sites: 0',
    'Letters on this page: 2,669, sent as 1,259 letters and 183 copies',
  ]);
});

for (const { code } of LANGS) {
  test(`${code}: every stat line is translated`, () => {
    const lines = text(statBlocks(SITE, (s) => translate(code, s), n, DEV_FIXED));
    assert.equal(lines.length, 16);
    if (code !== 'en') assert.ok(!lines.includes('How it was made'), 'heading translated');
  });
}

test('the devstats snapshot holds only a date and counts: nothing private goes out', () => {
  assert.deepEqual(Object.keys(DEV).sort(), Object.keys(DEV_FIXED).sort());
  assert.match(DEV.date, /^\d{4}-\d{2}-\d{2}$/);
  for (const [k, v] of Object.entries(DEV)) if (k !== 'date') assert.equal(typeof v, 'number', k);
});

test('lineTarget: its place until scrolled down, then the stats bottom, kept on screen', () => {
  const base = 800 * READING_LINE;
  assert.equal(lineTarget({ height: 800, low: false, statsBottom: 760 }), base);
  assert.equal(lineTarget({ height: 800, low: true, statsBottom: 760 }), 768);
  assert.equal(lineTarget({ height: 800, low: true, statsBottom: 1200 }), 796, 'never off the screen');
  assert.equal(lineTarget({ height: 800, low: true, statsBottom: 100 }), base, 'never above its place');
});

test('atBottom: within 2 px of the end', () => {
  assert.equal(atBottom(1200, 800, 2000), true);
  assert.equal(atBottom(1198, 800, 2000), true);
  assert.equal(atBottom(1190, 800, 2000), false);
});

test('slide: eases toward the target and lands on it', () => {
  const y = slide(0, 100, 280);
  assert.ok(Math.abs(y - 100 * (1 - Math.exp(-1))) < 1e-9);
  assert.ok(slide(0, 100, 16) < slide(0, 100, 32), 'further with more time');
  assert.equal(slide(99.7, 100, 16), 100);
  let z = 500;
  for (let i = 0; i < 150 && z !== 100; i++) z = slide(z, 100, 16);
  assert.equal(z, 100, 'back up within two and a half seconds');
});
