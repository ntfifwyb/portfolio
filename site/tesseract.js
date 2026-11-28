// 4D geometry of the tesseract: vertices, edges, cells, rotation and projection.
// Pure functions only, so they run in the browser and under `node --test` alike.

export const AXES = ['x', 'y', 'z', 'w'];

// The 16 vertices: every combination of ±1 on the four axes.
export const VERTICES = Array.from({ length: 16 }, (_, i) =>
  [0, 1, 2, 3].map((axis) => ((i >> axis) & 1 ? 1 : -1)),
);

// The 32 edges: vertex pairs that differ on exactly one axis.
export const EDGES = [];
for (let i = 0; i < 16; i++) {
  for (let axis = 0; axis < 4; axis++) {
    const j = i ^ (1 << axis);
    if (i < j) EDGES.push([i, j]);
  }
}

// Found by a random search for the offset that keeps the 8 labels furthest apart.
const LABEL_OFFSET = [-0.65, -0.6, -0.45, 0.7];

// The 8 cubic cells: one axis fixed at -1 or +1. With the viewer on the +w side,
// the w = -1 cell projects as the inner cube and w = +1 as the outer cube.
export const CELLS = [];
for (let axis = 0; axis < 4; axis++) {
  for (const sign of [-1, 1]) {
    const edges = EDGES.flatMap(([a, b], i) =>
      VERTICES[a][axis] === sign && VERTICES[b][axis] === sign ? [i] : [],
    );
    const center = [0, 0, 0, 0];
    center[axis] = sign;
    // Where the label sits: a point on the cell, off its center by LABEL_OFFSET, so
    // unrotated no two labels share a screen spot (the centers of the inner and
    // outer cube, and of the ±z cells, all project to the middle).
    const anchor = LABEL_OFFSET.slice();
    anchor[axis] = sign;
    CELLS.push({ id: `${sign < 0 ? '-' : '+'}${AXES[axis]}`, axis, sign, center, anchor, edges });
  }
}

export const identity = () => [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
];

// Rotation by `angle` in the plane spanned by axes i and j.
export function planeRotation(i, j, angle) {
  const m = identity();
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  m[i][i] = c;
  m[j][j] = c;
  m[i][j] = -s;
  m[j][i] = s;
  return m;
}

export function multiply(a, b) {
  return a.map((row) => [0, 1, 2, 3].map((k) => row.reduce((sum, v, n) => sum + v * b[n][k], 0)));
}

export function apply(m, v) {
  return m.map((row) => row.reduce((sum, value, n) => sum + value * v[n], 0));
}

// Gram-Schmidt on the rows, so a rotation composed thousands of times stays a rotation.
export function orthonormalize(m) {
  const rows = [];
  for (const row of m) {
    let r = row.slice();
    for (const q of rows) {
      const d = r.reduce((sum, v, n) => sum + v * q[n], 0);
      r = r.map((v, n) => v - d * q[n]);
    }
    const len = Math.hypot(...r);
    rows.push(r.map((v) => v / len));
  }
  return rows;
}

// Perspective from 4D to 3D (viewer at w = viewW), then 3D to 2D (viewer at z = viewZ).
// Returns screen-space [x, y] in units of the tesseract's half-size, plus the
// point's rotated w, used for depth shading.
export function project(p, viewW = 3, viewZ = 4) {
  const k4 = viewW / (viewW - p[3]);
  const x = p[0] * k4;
  const y = p[1] * k4;
  const z = p[2] * k4;
  const k3 = viewZ / (viewZ - z);
  return [x * k3, y * k3, p[3]];
}

// Index of the cell whose screen anchor is nearest to (px, py), or -1 if none is
// within `radius`. `anchors` is a list of [x, y] in the same space as (px, py).
export function nearestCell(anchors, px, py, radius) {
  let best = -1;
  let bestDist = radius;
  anchors.forEach(([x, y], i) => {
    const d = Math.hypot(x - px, y - py);
    if (d <= bestDist) {
      best = i;
      bestDist = d;
    }
  });
  return best;
}

// Nudge labels apart vertically until no two boxes (width w, height h, centered on
// each point) overlap, or `passes` run out. Returns new [x, y] points; the input is
// left as is. Deterministic, so labels move smoothly as the anchors move.
export function spreadLabels(points, w, h, passes = 12) {
  const out = points.map(([x, y]) => [x, y]);
  for (let pass = 0; pass < passes; pass++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j][0] - out[i][0];
        const dy = out[j][1] - out[i][1];
        if (Math.abs(dx) >= w || Math.abs(dy) >= h) continue;
        const push = (h - Math.abs(dy)) / 2;
        const dir = dy < 0 ? -1 : 1;
        out[i][1] -= dir * push;
        out[j][1] += dir * push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return out;
}
