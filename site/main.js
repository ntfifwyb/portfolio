// The home page: every area, group and project, shown as its own LZ77-compressed form.
// Copy tokens (↶86·12: go back 86 letters, copy 12) open into their words once they
// cross the fixed reading line, slowly at first and then faster; scrolling back up
// folds them again. The plain list of every project sits below.
import { ROOT } from './areas.js';
import { projects, linkOf, github } from './tree.js';
import { pack } from './lz77.js';
import { pageBlocks, wantOpen, gapAfter, READING_LINE } from './unfurl.js';
import { initLang, t } from './i18n.js';

const page = document.getElementById('page');
const all = document.getElementById('all');
const preview = document.getElementById('preview');
const shown = document.getElementById('shown');
const total = document.getElementById('total');
const toggle = document.getElementById('unfurl');
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('.reading-line').style.top = `${READING_LINE * 100}%`;

let refs = []; // per copy token: { el, len, open, queued }
let literals = 0; // letters shown as themselves
let queue = []; // tokens past the line, waiting for the decoder
let opened = 0; // tokens opened this visit: sets the pace
let nextAt = 0;
let running = false;
let forced = false; // "Unfurl everything"
let lastY = scrollY;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};
const link = (href, text) => Object.assign(el('a', '', text), { href, rel: 'noopener' });

// A copy token: the pill, and its words, which screen readers always get.
function token({ back, len, text }) {
  const e = el('span', 'ref');
  const pill = el('span', 'pill', `↶${back}·${len}`);
  pill.setAttribute('aria-hidden', 'true');
  e.append(pill, el('span', 'txt', text));
  refs.push({ el: e, len, open: false, queued: false });
  return e;
}

function render() {
  const blocks = pageBlocks(ROOT, t, t('Thiago López Bello builds tools, courses, decks and engines, with AI running through all of it.'));
  const runs = blocks.flatMap((b) => b.runs);
  const packed = pack(runs.map((r) => r.text));
  refs = [];
  queue = [];
  literals = 0;
  let k = 0;
  page.replaceChildren(...blocks.map((b) => {
    const div = el('div', `blk ${b.kind}`);
    for (const run of b.runs) {
      const host = run.href ? link(run.href) : el('span');
      if (run.part) host.className = run.part;
      for (const tk of packed[k++]) {
        if (typeof tk === 'string') literals += tk.length;
        host.append(typeof tk === 'string' ? tk : token(tk));
      }
      div.append(host);
    }
    if (b.node?.preview) peek(div, b.node);
    return div;
  }));
  total.textContent = runs.reduce((n, r) => n + r.text.length, 0).toLocaleString(document.documentElement.lang);
  toggle.textContent = forced ? t('Fold it back up') : t('Unfurl everything');
  update(true);
}

// Opens what crossed the line (through the decoder's queue) and, when `fold`, folds
// what went back below it. Reads every position first, then writes, so the browser
// lays out once.
function update(fold) {
  const line = innerHeight * READING_LINE;
  const now = forced || still.matches;
  const tops = refs.map((r) => r.el.getBoundingClientRect().top);
  refs.forEach((r, i) => {
    const want = now || wantOpen(tops[i], line, r.open || r.queued);
    if (want && !r.open && !r.queued) {
      if (now) open(r);
      else { r.queued = true; queue.push(r); }
    } else if (!want && fold && (r.open || r.queued)) {
      r.open = r.queued = false;
      r.el.classList.remove('open');
    }
  });
  queue = queue.filter((r) => r.queued);
  if (queue.length && !running) {
    running = true;
    nextAt = Math.max(nextAt, performance.now());
    requestAnimationFrame(decode);
  }
  count();
}

function open(r) {
  r.open = true;
  r.queued = false;
  opened++;
  r.el.classList.add('open');
}

function decode(time) {
  while (queue.length && time >= nextAt) {
    const r = queue.shift();
    if (!r.queued) continue;
    open(r);
    nextAt += gapAfter(opened);
  }
  count();
  if (queue.length) requestAnimationFrame(decode);
  else running = false;
}

function count() {
  const n = refs.reduce((s, r) => s + (r.open ? r.len : 0), literals);
  shown.textContent = n.toLocaleString(document.documentElement.lang);
}

// A project's screenshot beside the column while it is hovered or focused.
function showPreview(node) {
  preview.hidden = !node;
  if (!node) return;
  preview.querySelector('img').src = node.preview;
  preview.querySelector('figcaption').textContent = node.name;
}

function peek(e, node) {
  e.addEventListener('pointerenter', () => showPreview(node));
  e.addEventListener('pointerleave', () => showPreview(null));
  e.addEventListener('focusin', () => showPreview(node));
  e.addEventListener('focusout', () => showPreview(null));
}

// The plain list of every project, under its area and group.
function listAll() {
  all.replaceChildren();
  let section = '';
  let ul;
  for (const p of projects(ROOT)) {
    if (p.path.join(' / ') !== section) {
      section = p.path.join(' / ');
      ul = el('ul');
      all.append(el('h3', '', p.path.map(t).join(' / ')), ul);
    }
    const li = el('li');
    const href = linkOf(p);
    li.append(href ? link(href, p.name) : p.name, el('span', '', t(p.blurb)));
    if (p.site && p.repo) {
      const code = el('small');
      code.append(link(github(p.repo), t('code')));
      li.append(code);
    }
    if (p.preview) peek(li, p);
    ul.append(li);
  }
}

toggle.addEventListener('click', () => {
  forced = !forced;
  toggle.textContent = forced ? t('Fold it back up') : t('Unfurl everything');
  update(true);
});
addEventListener('scroll', () => {
  update(scrollY < lastY); // fold only on the way back up, never from text reflowing
  lastY = scrollY;
}, { passive: true });
addEventListener('resize', () => update(true));

initLang(() => {
  render();
  listAll();
});
render();
listAll();
