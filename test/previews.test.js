// Every public project has a small screenshot, and every screenshot belongs to a project.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { ROOT } from '../site/areas.js';
import { projects, slug } from '../site/tree.js';

const SITE = new URL('../site/', import.meta.url);
const MAX_BYTES = 40_000;
const linked = projects(ROOT).filter((p) => p.site || p.repo);

test('every project with a page or repo has a preview named after it', () => {
  for (const p of linked) assert.equal(p.preview, `previews/${slug(p.name)}.webp`, p.name);
});

test('each preview is a small WebP image', () => {
  for (const p of linked) {
    const file = new URL(p.preview, SITE);
    const bytes = readFileSync(file);
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', p.preview);
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', p.preview);
    assert.ok(statSync(file).size <= MAX_BYTES, `${p.preview} is over ${MAX_BYTES} bytes`);
  }
});

test('no preview file is left without a project', () => {
  const used = new Set(linked.map((p) => p.preview));
  for (const f of readdirSync(new URL('previews/', SITE))) assert.ok(used.has(`previews/${f}`), f);
});
