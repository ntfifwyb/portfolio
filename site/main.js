// Draws the spinning tesseract on the canvas and wires drag, hover and the area list.
import {
  VERTICES, EDGES, CELLS, planeRotation, multiply, apply, orthonormalize, project, nearestCell,
  spreadLabels,
} from './tesseract.js';
import { AREAS } from './areas.js';

const X = 0, Y = 1, Z = 2, W = 3;
const SPIN = { xw: 0.11, yz: 0.05, xy: 0.02 }; // radians per second
const DRAG = 0.008; // radians per pixel
const IDLE_RESUME_MS = 6000; // auto-spin resumes after this long untouched
const HOVER_RADIUS = 44; // px
const LABEL_BOX = { w: 84, h: 18 }; // px, room each label keeps clear

const canvas = document.getElementById('tesseract');
const ctx = canvas.getContext('2d');
const list = document.getElementById('areas');
const caption = document.getElementById('caption');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const cellIndex = new Map(CELLS.map((c, i) => [c.id, i]));
const areaOfCell = CELLS.map((c) => AREAS.find((a) => a.cell === c.id));

let rotation = multiply(planeRotation(X, W, 0.45), planeRotation(Y, Z, -0.35));
let hovered = -1;
let selected = -1;
let lastTouch = -Infinity;
let drag = null;
let anchors = [];

// The area list beside the canvas: the plain, accessible way to the same cells.
for (const area of AREAS) {
  const li = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = area.name;
  const i = cellIndex.get(area.cell);
  button.addEventListener('pointerenter', () => (hovered = i));
  button.addEventListener('pointerleave', () => (hovered = -1));
  button.addEventListener('focus', () => (hovered = i));
  button.addEventListener('blur', () => (hovered = -1));
  button.addEventListener('click', () => select(i));
  li.append(button);
  list.append(li);
}

function select(i) {
  selected = i === selected ? -1 : i;
  const area = areaOfCell[selected];
  caption.textContent = area ? `${area.name}: ${area.blurb}` : '';
  list.querySelectorAll('button').forEach((b, n) =>
    b.setAttribute('aria-pressed', String(cellIndex.get(AREAS[n].cell) === selected)));
}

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
    select(nearestCell(anchors, x, y, HOVER_RADIUS));
  }
  drag = null;
});
canvas.addEventListener('pointercancel', () => (drag = null));
canvas.addEventListener('pointerleave', () => { if (!drag) hovered = -1; });

function grey(w, emphasis) {
  // Nearer in w (the outer cube's side) is brighter: a depth cue in greys only.
  const t = Math.min(1, Math.max(0, (w + 1.4) / 2.8));
  const level = Math.round(95 + 140 * t);
  const g = emphasis > 0 ? 255 : emphasis < 0 ? Math.round(level * 0.45) : level;
  return `rgb(${g},${g},${g})`;
}

function draw() {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(width, height) * 0.15;
  const cx = width / 2;
  const cy = height / 2;
  const toScreen = ([x, y, w]) => [cx + x * scale, cy - y * scale, w];

  const points = VERTICES.map((v) => toScreen(project(apply(rotation, v))));
  const raw = CELLS.map((c) => toScreen(project(apply(rotation, c.anchor))));
  anchors = spreadLabels(raw, LABEL_BOX.w, LABEL_BOX.h).map(([x, y], i) => [x, y, raw[i][2]]);

  const focus = hovered >= 0 ? hovered : selected;
  const lit = new Set(focus >= 0 ? CELLS[focus].edges : []);

  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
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

  ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  anchors.forEach(([x, y, w], i) => {
    const area = areaOfCell[i];
    if (!area) return;
    ctx.strokeText(area.name, x, y); // black halo keeps text readable over edges
    ctx.fillStyle = i === focus ? '#fff' : grey(w, focus < 0 ? 0 : -1);
    ctx.fillText(area.name, x, y);
  });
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
  draw();
  requestAnimationFrame(frame);
}

addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
