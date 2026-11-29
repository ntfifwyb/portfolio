// Contact links: a Contact page linked from the home page, and the same GitHub and
// LinkedIn links in every page's footer. Only https links, and no email until the
// domain's address exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const siteDir = new URL('../site/', import.meta.url);
const read = (f) => readFileSync(new URL(f, siteDir), 'utf8');
const pages = readdirSync(siteDir).filter((n) => n.endsWith('.html'));
const GITHUB = 'https://github.com/ntfifwyb';
const LINKEDIN = 'https://www.linkedin.com/in/thiagolopezbello';

test('the home page links to the contact page beside skills and hobbies', () => {
  assert.match(read('index.html'), /<a href="hobbies\.html" data-i18n>Hobbies<\/a> · <a href="contact\.html" data-i18n>Contact<\/a><\/p>/);
});

test('the contact page lists GitHub and LinkedIn, links home and draws the language switch', () => {
  const html = read('contact.html');
  assert.match(html, /<h1><a href="\.\/">Thiago López Bello<\/a><\/h1>/);
  assert.match(html, new RegExp(`<dt>GitHub</dt>\\s*<dd><a href="${GITHUB}" rel="me">github\\.com/ntfifwyb</a></dd>`));
  assert.match(html, new RegExp(`<dt>LinkedIn</dt>\\s*<dd><a href="${LINKEDIN}" rel="me">linkedin\\.com/in/thiagolopezbello</a></dd>`));
  assert.match(html, /<script type="module" src="contact-page\.js"><\/script>/);
  assert.match(read('contact-page.js'), /initLang\(/);
});

test('every page footer has the GitHub and LinkedIn links', () => {
  assert.deepEqual(pages.sort(), ['contact.html', 'hobbies.html', 'index.html', 'skills.html']);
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
