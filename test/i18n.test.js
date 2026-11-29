// Languages: every English text on the site has a translation in every language, no
// translation is left over, and the language is picked as documented.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LANGS, TEXTS, pickLang, translate } from '../site/i18n.js';
import { ROOT } from '../site/areas.js';
import { SKILLS } from '../site/skills.js';
import { HOBBIES } from '../site/hobbies.js';
import { projects } from '../site/tree.js';

const siteDir = new URL('../site/', import.meta.url);
const read = (f) => readFileSync(new URL(f, siteDir), 'utf8');
const unescapeHtml = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// The English texts the pages show, gathered from where they live.
function sourceTexts() {
  const out = new Set();
  // The tree: every name but the projects' (project names are proper names), every line.
  const projectNames = new Set(projects(ROOT).map((p) => p.name));
  const walk = (node) => {
    if (!projectNames.has(node.name)) out.add(node.name);
    if (node.blurb) out.add(node.blurb);
    (node.children ?? []).forEach(walk);
  };
  walk(ROOT);
  for (const g of SKILLS) {
    out.add(g.name);
    for (const s of g.items) out.add(s.name).add(s.line);
  }
  for (const h of HOBBIES) {
    out.add(h.name).add(h.line);
    for (const l of h.links ?? []) out.add(l.label);
  }
  // Static text marked in the HTML: an element's own text, and named attributes.
  for (const f of readdirSync(siteDir).filter((n) => n.endsWith('.html'))) {
    const html = read(f);
    for (const m of html.matchAll(/<(\w+)\b([^>]*\bdata-i18n\b(?!-)[^>]*)>([^<]*)<\/\1>/g)) out.add(unescapeHtml(m[3]));
    for (const m of html.matchAll(/<\w+\b[^>]*\bdata-i18n-attr="([^"]+)"[^>]*>/g)) {
      for (const attr of m[1].split(',')) {
        const v = m[0].match(new RegExp(`\\s${attr}="([^"]*)"`));
        assert.ok(v, `${f}: ${attr} missing on ${m[0]}`);
        out.add(unescapeHtml(v[1]));
      }
    }
  }
  // Literal texts the scripts pass to t().
  for (const f of readdirSync(siteDir).filter((n) => n.endsWith('.js'))) {
    for (const m of read(f).matchAll(/\bt\('((?:[^'\\]|\\.)*)'\)/g)) out.add(m[1].replace(/\\'/g, "'"));
  }
  return out;
}

const source = sourceTexts();

test('the source texts are found: pages, tree, skills, script strings', () => {
  for (const s of ['All projects', 'Nothing here yet.', 'Language', 'Learning', 'Coming soon.', 'Vulkan', "This page's Huffman tree, from its own letter counts: common letters sit near the top on short codes, rare ones deep. Each word that unfurls lights up its letters' paths.", 'reading line', 'in',
    'Code MIT · texts and images all rights reserved', 'Hobbies · Thiago López Bello']) {
    assert.ok(source.has(s), s);
  }
  assert.ok(!source.has('anki-setup'), 'project names stay untranslated');
});

for (const { code } of LANGS.filter((l) => l.code !== 'en')) {
  test(`${code}: every English text is translated`, () => {
    const missing = [...source].filter((s) => !TEXTS[code][s]?.trim());
    assert.deepEqual(missing, []);
  });

  test(`${code}: no translation is left over from removed or changed English`, () => {
    const stale = Object.keys(TEXTS[code]).filter((s) => !source.has(s));
    assert.deepEqual(stale, []);
  });
}

test('the four languages, English first', () => {
  assert.deepEqual(LANGS.map((l) => l.code), ['en', 'es', 'de', 'eo']);
});

test('pickLang: the URL wins, then the saved choice, then the browser, then English', () => {
  assert.equal(pickLang({ param: 'de', stored: 'es', preferred: ['eo'] }), 'de');
  assert.equal(pickLang({ param: 'xx', stored: 'es', preferred: ['eo'] }), 'es');
  assert.equal(pickLang({ param: null, stored: null, preferred: ['fr-FR', 'es-AR', 'de'] }), 'es');
  assert.equal(pickLang({ preferred: ['EO'] }), 'eo');
  assert.equal(pickLang({ preferred: ['fr', 'pt-BR'] }), 'en');
  assert.equal(pickLang(), 'en');
});

test('translate falls back to the English for texts without an entry', () => {
  assert.equal(translate('de', 'Learning'), 'Lernen');
  assert.equal(translate('es', 'anki-setup'), 'anki-setup');
  assert.equal(translate('en', 'Learning'), 'Learning');
});

test('every page has the language switch and loads a script that draws it', () => {
  for (const [f, js] of [['index.html', 'main.js'], ['skills.html', 'skills-page.js'], ['hobbies.html', 'hobbies-page.js'], ['contact.html', 'contact-page.js']]) {
    assert.match(read(f), /<div id="langs" class="langs" role="group" aria-label="Language" data-i18n-attr="aria-label"><\/div>/, f);
    assert.match(read(js), /initLang\(/, js);
  }
});
