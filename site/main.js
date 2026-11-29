// The home page: every area, group and project, shown as its own LZ77-compressed form.
// Copy tokens (↶86·12: go back 86 letters, copy 12) open into their words once they
// cross the fixed reading line, slowly at first and then faster; scrolling back up
// folds them again. On wide screens the page's Huffman tree sits beside it, each opening
// word lighting up its letters' paths. The plain list of every project sits below.
import { ROOT } from './areas.js';
import { projects, linkOf, github } from './tree.js';
import { pack } from './lz77.js';
import { pageBlocks, wantOpen, gapAfter, READING_LINE } from './unfurl.js';
import { initLang, t } from './i18n.js';
import { huffman, pathOf } from './huffman.js';

const page = document.getElementById('page');
const all = document.getElementById('all');
const preview = document.getElementById('preview');
const shown = document.getElementById('shown');
const total = document.getElementById('total');
const side = document.getElementById('side');
const canvas = side.querySelector('canvas');
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('.reading-line').style.top = `${READING_LINE * 100}%`;

let refs = []; // per copy token: { el, len, open, queued }
let literals = 0; // letters shown as themselves
let queue = []; // tokens past the line, waiting for the decoder
let opened = 0; // tokens opened this visit: sets the pace
let nextAt = 0;
let running = false;
let tree = null; // the page's Huffman tree
const glow = new Map(); // tree node -> brightness, 1 when lit, fading to 0
let drawing = false;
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
  refs.push({ el: e, len, text, open: false, queued: false });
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
  tree = huffman(runs.map((r) => r.text).join(''));
  glow.clear();
  update(true);
}

// Opens what crossed the line (through the decoder's queue) and, when `fold`, folds
// what went back below it. Reads every position first, then writes, so the browser
// lays out once.
function update(fold) {
  const line = innerHeight * READING_LINE;
  const now = still.matches;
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
  if (!still.matches) for (const ch of r.text) for (const n of pathOf(tree, ch)) glow.set(n, 1);
  paint();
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

// The tree, root at the top, leaves along the bottom with their letters where there is
// room (and while lit). Redrawn every frame only while something is still fading.
function paint() {
  if (!drawing && tree?.root && side.offsetWidth) {
    drawing = true;
    requestAnimationFrame(draw);
  }
}

function draw() {
  drawing = false;
  const dpr = devicePixelRatio || 1;
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
  if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const at = (n) => [8 + n.x * (W - 16), 6 + (n.d / Math.max(1, tree.depth)) * (H - 28)];
  const shade = (v, base) => (v > 0.02 ? `rgba(230,230,230,${base + v * (1 - base)})` : null);
  g.lineWidth = 1;
  for (const n of tree.nodes) {
    if (n.ch !== undefined) continue;
    const [a, b] = at(n);
    for (const k of [n.l, n.r]) {
      const [c, d] = at(k);
      g.strokeStyle = shade(glow.get(k) ?? 0, 0.15) ?? '#262626';
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(c, b + (d - b) * 0.35);
      g.lineTo(c, d);
      g.stroke();
    }
  }
  const leaves = tree.nodes.filter((n) => n.ch !== undefined);
  const roomy = W / leaves.length > 9;
  g.textAlign = 'center';
  g.textBaseline = 'top';
  for (const n of leaves) {
    const [x, y] = at(n);
    const v = glow.get(n) ?? 0;
    g.fillStyle = shade(v, 0.35) ?? '#5a5a5a';
    g.fillRect(x - 1.5, y - 1.5, 3, 3);
    if (roomy || v > 0.3) {
      g.font = `${v > 0.3 ? 13 : 10}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      g.fillText(n.ch === ' ' ? '␣' : n.ch, x, y + 4);
    }
  }
  for (const [n, v] of glow) {
    if (v > 0.02) glow.set(n, v - 0.02);
    else glow.delete(n);
  }
  if (glow.size) paint();
}

// A project's screenshot over the tree while it is hovered or focused.
function showPreview(node) {
  preview.hidden = !node;
  side.classList.toggle('peek', !!node);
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

addEventListener('scroll', () => {
  update(scrollY < lastY); // fold only on the way back up, never from text reflowing
  lastY = scrollY;
}, { passive: true });
addEventListener('resize', () => {
  update(true);
  paint();
});

initLang(() => {
  render();
  listAll();
  paint();
});
render();
listAll();
paint();
