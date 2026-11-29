// tools/refresh-devstats.mjs: reading a devstats.js snapshot, and when the timer deploys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseSnapshot, decide } from '../tools/refresh-devstats.mjs';

const LIVE = { date: '2026-11-29', sessions: 124, prsMerged: 916, cacheHit: 0.966, ciPass: 0.961 };

test('parseSnapshot: the committed file, and anything else as null', () => {
  assert.equal(parseSnapshot(readFileSync(new URL('../site/devstats.js', import.meta.url), 'utf8')).sessions > 0, true);
  assert.deepEqual(parseSnapshot('// x\nexport default {"a": 1};\n'), { a: 1 });
  assert.equal(parseSnapshot('<html>not found</html>'), null);
  assert.equal(parseSnapshot('export default {broken};'), null);
  assert.equal(parseSnapshot(undefined), null);
});

test('decide: deploy when a count went up, whatever the rates and date did', () => {
  assert.equal(decide(LIVE, { ...LIVE, sessions: 125, cacheHit: 0.9, date: '2026-11-30' }), 'deploy');
  assert.equal(decide(LIVE, { ...LIVE, newCount: 3 }), 'deploy');
  assert.equal(decide(null, LIVE), 'deploy');
});

test('decide: same when no count moved, even if a rate or the date did', () => {
  assert.equal(decide(LIVE, { ...LIVE }), 'same');
  assert.equal(decide(LIVE, { ...LIVE, ciPass: 0.5, date: '2026-12-01' }), 'same');
});

test('decide: behind when any count is lower than live, even if another went up', () => {
  assert.equal(decide(LIVE, { ...LIVE, sessions: 123 }), 'behind');
  assert.equal(decide(LIVE, { ...LIVE, sessions: 130, prsMerged: 915 }), 'behind');
});
