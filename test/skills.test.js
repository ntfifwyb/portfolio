// Every skill names the public projects that show it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SKILLS } from '../site/skills.js';
import { ROOT } from '../site/areas.js';
import { projects, linkOf } from '../site/tree.js';

const names = new Set(projects(ROOT).map((p) => p.name));
const skills = SKILLS.flatMap((g) => g.items);

test('every skill has a name, a line and at least one project', () => {
  assert.ok(skills.length > 0);
  for (const s of skills) {
    assert.ok(s.name && s.line, JSON.stringify(s));
    assert.ok(s.used.length > 0, s.name);
  }
});

test('every project a skill names is a linked project in the tree', () => {
  for (const s of skills) {
    for (const n of s.used) {
      assert.ok(names.has(n), `${s.name}: unknown project ${n}`);
      assert.ok(linkOf(projects(ROOT).find((p) => p.name === n)), `${s.name}: ${n} has no link`);
    }
  }
});

test('skill names are unique', () => {
  assert.equal(new Set(skills.map((s) => s.name)).size, skills.length);
});

test('the main page links to the skills page', () => {
  const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(html, /<a href="skills\.html" data-i18n>Skills<\/a>/);
});
