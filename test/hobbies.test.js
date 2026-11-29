// The hobbies page: linked from the main page, an empty state until it has hobbies,
// and safe links once it does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HOBBIES } from '../site/hobbies.js';

const read = (f) => readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8');

test('the main page links to the hobbies page beside skills', () => {
  assert.match(read('index.html'), /<a href="skills\.html" data-i18n>Skills<\/a> · <a href="hobbies\.html" data-i18n>Hobbies<\/a>/);
});

test('the hobbies page has its empty state, links home and loads its module', () => {
  const html = read('hobbies.html');
  assert.match(html, /<p class="empty" data-i18n>Nothing here yet\.<\/p>/);
  assert.match(html, /<h1><a href="\.\/">Thiago López Bello<\/a><\/h1>/);
  assert.match(html, /<script type="module" src="hobbies-page\.js"><\/script>/);
});

test('every hobby has a name, a line and only https links', () => {
  for (const h of HOBBIES) {
    assert.ok(h.name && h.line, JSON.stringify(h));
    for (const l of h.links ?? []) {
      assert.ok(l.label, `${h.name}: link without a label`);
      assert.match(l.href, /^https:\/\//, `${h.name}: ${l.href}`);
    }
  }
});

test('hobby names are unique', () => {
  assert.equal(new Set(HOBBIES.map((h) => h.name)).size, HOBBIES.length);
});
