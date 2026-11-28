// Draws the spinning tesseract on the canvas and wires drag, hover, the list beside it,
// and opening a cell into a tesseract of its own (the URL hash holds the open path).
import {
  VERTICES, EDGES, CELLS, planeRotation, multiply, apply, orthonormalize, project, nearestCell,
  spreadLabels,
} from './tesseract.js';
import { ROOT } from './areas.js';
import {
  cellsOf, canOpen, trail, hashFromPath, pathFromHash, projects, linkOf, github,
} from './tree.js';
import { initLang, t } from './i18n.js';

const X = 0, Y = 1, Z = 2, W = 3;
const SPIN = { xw: 0.11, yz: 0.05, xy: 0.02 }; // radians per second
const DRAG = 0.008; // radians per pixel
const IDLE_RESUME_MS = 6000; // auto-spin resumes after this long untouched
const HOVER_RADIUS = 44; // px
const LABEL_BOX = { w: 84, h: 18 }; // px, least room each label keeps clear
const FONT = '13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const ZOOM_MS = 520; // a cell opening or closing: half zooming out, half zooming in

const canvas = document.getElementById('tesseract');
const ctx = canvas.getContext('2d');
const list = document.getElementById('areas');
const caption = document.getElementById('caption');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const back = document.getElementById('back');
const all = document.getElementById('all');
const preview = document.getElementById('preview');

let path = pathFromHash(ROOT, location.hash); // names from the root to the open node
let childOfCell = []; // per cell index, the open node's child there (or undefined)
let zoom = null; // { start, dir: 1 opening / -1 closing, swap, swapped }

let rotation = multiply(planeRotation(X, W, 0.45), planeRotation(Y, Z, -0.35));
let hovered = -1;
let selected = -1;
let lastTouch = -Infinity;
let drag = null;
let anchors = [];
let listPeek = null; // the All projects entry under the pointer or focus
let previewed; // the preview image shown now

// The caption: a node's line, and a link out when it is a project with one.
function describe(node) {
  if (!node) return caption.replaceChildren();
  caption.replaceChildren(`${t(node.name)}: ${t(node.blurb)}`);
  const href = linkOf(node);
  if (href) caption.append(' ', link(href, t('open ↗')));
}

function link(href, text) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  a.rel = 'noopener';
  return a;
}

// A project's screenshot over the canvas, or none. Called every frame, so it only
// touches the DOM when the image changes.
function showPreview(node) {
  const src = node?.preview;
  if (src === previewed) return;
  previewed = src;
  preview.hidden = !src;
  if (!src) return;
  preview.querySelector('img').src = src;
  preview.querySelector('figcaption').textContent = node.name;
}

// The plain list of every project, under its area and group: the way to skim it all
// without the 4D view.
function listAll() {
  let section = '';
  let ul;
  for (const p of projects(ROOT)) {
    if (p.path.join(' / ') !== section) {
      section = p.path.join(' / ');
      const heading = p.path.map(t).join(' / ');
      const h3 = document.createElement('h3');
      h3.textContent = heading;
      ul = document.createElement('ul');
      all.append(h3, ul);
    }
    const li = document.createElement('li');
    const href = linkOf(p);
    li.append(href ? link(href, p.name) : p.name);
    const blurb = document.createElement('span');
    blurb.textContent = t(p.blurb);
    li.append(blurb);
    if (p.site && p.repo) {
      const code = document.createElement('small');
      code.append(link(github(p.repo), t('code')));
      li.append(code);
    }
    li.addEventListener('pointerenter', () => (listPeek = p));
    li.addEventListener('pointerleave', () => (listPeek = null));
    li.addEventListener('focusin', () => (listPeek = p));
    li.addEventListener('focusout', () => (listPeek = null));
    ul.append(li);
  }
}

// Show the node at the end of `path`: its children in the cells and in the list beside
// the canvas (the plain, accessible way to the same cells).
function show() {
  const nodes = trail(ROOT, path);
  const node = nodes.at(-1);
  const cells = cellsOf(node);
  childOfCell = CELLS.map((c) => cells.get(c.id));
  hovered = -1;
  selected = -1;

  const parent = nodes.at(-2);
  back.hidden = !parent;
  back.textContent = parent ? `← ${t(parent.name)}` : '';
  describe(parent ? node : null);

  list.replaceChildren();
  for (const kid of node.children ?? []) { // in the tree's order, not the cells'
    const i = childOfCell.indexOf(kid);
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = labelOf(kid);
    button.dataset.cell = String(i);
    if (!canOpen(kid)) button.setAttribute('aria-pressed', 'false');
    button.addEventListener('pointerenter', () => (hovered = i));
    button.addEventListener('pointerleave', () => (hovered = -1));
    button.addEventListener('focus', () => (hovered = i));
    button.addEventListener('blur', () => (hovered = -1));
    button.addEventListener('click', () => activate(i));
    li.append(button);
    list.append(li);
  }
}

// Clicking a cell: open it if it holds a tesseract of its own, else select it.
function activate(i) {
  const kid = childOfCell[i];
  if (canOpen(kid)) location.hash = hashFromPath([...path, kid.name]);
  else select(i);
}

function up() {
  if (path.length) location.hash = hashFromPath(path.slice(0, -1)) || '#/';
}

function select(i) {
  selected = i === selected ? -1 : i;
  const kid = childOfCell[selected];
  const node = trail(ROOT, path).at(-1);
  describe(kid ?? (path.length ? node : null));
  list.querySelectorAll('button[aria-pressed]').forEach((b) =>
    b.setAttribute('aria-pressed', String(Number(b.dataset.cell) === selected)));
}

// The hash is the one source of the open path, so links and Back/Forward work too.
addEventListener('hashchange', () => {
  const next = pathFromHash(ROOT, location.hash);
  if (next.join('/') === path.join('/')) return;
  const dir = next.length >= path.length ? 1 : -1;
  const focusList = list.contains(document.activeElement) || document.activeElement === back;
  const swap = () => {
    path = next;
    show();
    if (focusList) (back.hidden ? list.querySelector('button') : back)?.focus();
  };
  if (reducedMotion.matches) swap();
  else zoom = { start: performance.now(), dir, swap, swapped: false };
});

back.addEventListener('click', up);
addEventListener('keydown', (e) => { if (e.key === 'Escape') up(); });

function resize() {
  const dpr = devicePixelRatio || 1;
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function pointer(e) {
  const r = canvas.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
}

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  const [x, y] = pointer(e);
  drag = { x, y, startX: x, startY: y };
  lastTouch = performance.now();
});

canvas.addEventListener('pointermove', (e) => {
  const [x, y] = pointer(e);
  if (drag) {
    rotation = multiply(planeRotation(X, W, (x - drag.x) * DRAG), rotation);
    rotation = multiply(planeRotation(Y, Z, -(y - drag.y) * DRAG), rotation);
    drag.x = x;
    drag.y = y;
    lastTouch = performance.now();
  } else {
    hovered = nearestCell(anchors, x, y, HOVER_RADIUS);
  }
  canvas.style.cursor = drag ? 'grabbing' : hovered >= 0 ? 'pointer' : 'grab';
});

canvas.addEventListener('pointerup', (e) => {
  const [x, y] = pointer(e);
  if (drag && Math.hypot(x - drag.startX, y - drag.startY) < 5) {
    const i = nearestCell(anchors, x, y, HOVER_RADIUS);
    if (i >= 0) activate(i);
    else if (selected >= 0) select(selected); // a click on nothing clears the selection
  }
  drag = null;
});
canvas.addEventListener('pointercancel', () => (drag = null));
canvas.addEventListener('pointerleave', () => { if (!drag) hovered = -1; });

const labelOf = (kid) => (canOpen(kid) ? `${t(kid.name)} ›` : t(kid.name)); // › marks a cell that opens

function grey(w, emphasis) {
  // Nearer in w (the outer cube's side) is brighter: a depth cue in greys only.
  const t = Math.min(1, Math.max(0, (w + 1.4) / 2.8));
  const level = Math.round(95 + 140 * t);
  const g = emphasis > 0 ? 255 : emphasis < 0 ? Math.round(level * 0.45) : level;
  return `rgb(${g},${g},${g})`;
}

// How far a running zoom has got: a size factor and an opacity for this frame.
// Opening, the old tesseract grows and fades, then the new one grows in from small;
// closing runs the other way.
function zoomStep(now) {
  if (!zoom) return { k: 1, alpha: 1 };
  const t = Math.min(1, (now - zoom.start) / ZOOM_MS);
  if (t >= 0.5 && !zoom.swapped) {
    zoom.swapped = true;
    zoom.swap();
  }
  const ease = (u) => u * u * (3 - 2 * u);
  const out = t < 0.5;
  const u = ease(out ? t * 2 : (1 - t) * 2); // 0 at rest, 1 at the swap
  const big = 1 + 1.6 * u;
  const small = 1 - 0.7 * u;
  const k = (zoom.dir > 0) === out ? big : small;
  if (t >= 1) zoom = null;
  return { k, alpha: 1 - u };
}

function draw(now) {
  const { width, height } = canvas.getBoundingClientRect();
  const { k, alpha } = zoomStep(now);
  const scale = Math.min(width, height) * 0.15 * k;
  const cx = width / 2;
  const cy = height / 2;
  const toScreen = ([x, y, w]) => [cx + x * scale, cy - y * scale, w];

  const points = VERTICES.map((v) => toScreen(project(apply(rotation, v))));
  // Labels only for cells that hold something; empty cells get no anchor, so they
  // can't be hovered or clicked and don't push other labels around.
  const filled = CELLS.flatMap((c, i) => (childOfCell[i] ? [i] : []));
  const raw = filled.map((i) => toScreen(project(apply(rotation, CELLS[i].anchor))));
  ctx.font = FONT;
  // Long project names need wider boxes, or side-by-side labels would overlap.
  const boxW = Math.max(LABEL_BOX.w, ...filled.map((i) => ctx.measureText(labelOf(childOfCell[i])).width + 10));
  const spread = spreadLabels(raw, boxW, LABEL_BOX.h);
  anchors = CELLS.map(() => [Infinity, Infinity, 0]);
  filled.forEach((i, n) => (anchors[i] = [spread[n][0], spread[n][1], raw[n][2]]));

  const focus = hovered >= 0 ? hovered : selected;
  const lit = new Set(focus >= 0 ? CELLS[focus].edges : []);
  showPreview(listPeek ?? childOfCell[focus]);

  ctx.globalAlpha = 1;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';

  // Far edges first, so near ones draw over them.
  const order = EDGES.map((e, i) => i).sort(
    (a, b) => points[EDGES[a][0]][2] + points[EDGES[a][1]][2]
      - points[EDGES[b][0]][2] - points[EDGES[b][1]][2],
  );
  for (const i of order) {
    const [a, b] = EDGES[i];
    const emphasis = focus < 0 ? 0 : lit.has(i) ? 1 : -1;
    ctx.strokeStyle = grey((points[a][2] + points[b][2]) / 2, emphasis);
    ctx.lineWidth = emphasis > 0 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(points[a][0], points[a][1]);
    ctx.lineTo(points[b][0], points[b][1]);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  anchors.forEach(([x, y, w], i) => {
    const kid = childOfCell[i];
    if (!kid) return;
    const label = labelOf(kid);
    ctx.strokeText(label, x, y); // black halo keeps text readable over edges
    ctx.fillStyle = i === focus ? '#fff' : grey(w, focus < 0 ? 0 : -1);
    ctx.fillText(label, x, y);
  });
  ctx.globalAlpha = 1;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const idle = !drag && now - lastTouch > IDLE_RESUME_MS;
  if (idle && !reducedMotion.matches) {
    rotation = multiply(planeRotation(X, W, SPIN.xw * dt), rotation);
    rotation = multiply(planeRotation(Y, Z, SPIN.yz * dt), rotation);
    rotation = multiply(planeRotation(X, Y, SPIN.xy * dt), rotation);
  }
  rotation = orthonormalize(rotation);
  draw(now);
  requestAnimationFrame(frame);
}

addEventListener('resize', resize);
resize();
// A language switch redraws the scripted text; the open level and its selection reset.
initLang(() => {
  all.replaceChildren();
  listAll();
  show();
});
listAll();
show();
requestAnimationFrame(frame);
