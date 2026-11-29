// Contact links: GitHub and LinkedIn in the home page header beside Skills, and in
// every page's footer. Only https links, and no email until the
// domain's address exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const siteDir = new URL('../site/', import.meta.url);
const read = (f) => readFileSync(new URL(f, siteDir), 'utf8');
const pages = readdirSync(siteDir).filter((n) => n.endsWith('.html'));
const GITHUB = 'https://github.com/ntfifwyb';
const LINKEDIN = 'https://www.linkedin.com/in/thiagolopezbello';

test('the home page header has Skills, then GitHub and LinkedIn; no contact page', () => {
  assert.match(read('index.html'), new RegExp(`<p class="pages"><a href="skills\\.html" data-i18n>Skills</a> · <a href="${GITHUB}" rel="me">GitHub</a> · <a href="${LINKEDIN}" rel="me">LinkedIn</a></p>`));
  for (const f of pages) assert.doesNotMatch(read(f), /contact\.html/, f);
});

test('every page footer has the GitHub and LinkedIn links', () => {
  assert.deepEqual(pages.sort(), ['index.html', 'skills.html']);
  for (const f of pages) {
    const footer = read(f).match(/<footer>([\s\S]*?)<\/footer>/)?.[1] ?? '';
    assert.ok(footer.includes(`<a href="${GITHUB}" rel="me">GitHub</a>`), f);
    assert.ok(footer.includes(`<a href="${LINKEDIN}" rel="me">LinkedIn</a>`), f);
    assert.match(footer, /<p data-i18n>Code MIT · texts and images all rights reserved<\/p>/, f);
  }
});

test('outside links are https and there is no email yet', () => {
  for (const f of pages) {
    const html = read(f);
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^[a-z]+:/i.test(href)) assert.match(href, /^https:\/\//, `${f}: ${href}`);
    }
    assert.doesNotMatch(html, /mailto:/, f);
  }
});
