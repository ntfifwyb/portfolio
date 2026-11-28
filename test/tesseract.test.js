import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VERTICES, EDGES, CELLS, identity, planeRotation, multiply, apply, orthonormalize, project,
  nearestCell, spreadLabels,
} from '../site/tesseract.js';
import { AREAS } from '../site/areas.js';

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('a tesseract has 16 vertices, 32 edges and 8 cells of 12 edges', () => {
  assert.equal(VERTICES.length, 16);
  assert.equal(new Set(VERTICES.map(String)).size, 16);
  assert.equal(EDGES.length, 32);
  assert.equal(CELLS.length, 8);
  for (const cell of CELLS) assert.equal(cell.edges.length, 12);
  // Every edge belongs to exactly 3 cells.
  const counts = EDGES.map((_, i) => CELLS.filter((c) => c.edges.includes(i)).length);
  assert.deepEqual([...new Set(counts)], [3]);
});

test('each edge joins vertices one unit-step apart on one axis', () => {
  for (const [a, b] of EDGES) {
    const diff = VERTICES[a].filter((v, n) => v !== VERTICES[b][n]);
    assert.equal(diff.length, 1);
  }
});

test('a plane rotation turns x into y by a quarter turn and keeps lengths', () => {
  const r = planeRotation(0, 1, Math.PI / 2);
  const v = apply(r, [1, 0, 0, 0]);
  close(v[0], 0);
  close(v[1], 1);
  const p = apply(multiply(planeRotation(0, 3, 0.7), planeRotation(1, 2, 1.3)), [1, -1, 1, -1]);
  close(Math.hypot(...p), 2);
});

test('orthonormalize keeps a long composition a rotation', () => {
  let m = identity();
  for (let i = 0; i < 5000; i++) {
    m = multiply(planeRotation(0, 3, 0.0123), m);
    m = multiply(planeRotation(1, 2, 0.0071), m);
    m = orthonormalize(m);
  }
  for (const v of VERTICES) close(Math.hypot(...apply(m, v)), 2, 1e-9);
});

test('unrotated, the w = -1 cell projects inside the w = +1 cell', () => {
  const extent = (sign) => Math.max(
    ...VERTICES.filter((v) => v[3] === sign).map((v) => Math.abs(project(v)[0])),
  );
  assert.ok(extent(-1) < extent(1));
  assert.deepEqual(project([0, 0, 0, 0]), [0, 0, 0]);
});

test('unrotated, no two cells share a label spot', () => {
  const spots = CELLS.map((c) => project(c.anchor));
  for (let i = 0; i < 8; i++) {
    for (let j = i + 1; j < 8; j++) {
      const d = Math.hypot(spots[i][0] - spots[j][0], spots[i][1] - spots[j][1]);
      assert.ok(d > 0.25, `${CELLS[i].id} and ${CELLS[j].id} are ${d} apart`);
    }
  }
});

test('nearestCell picks the closest anchor within the radius, else -1', () => {
  const anchors = [[0, 0], [10, 0], [50, 50]];
  assert.equal(nearestCell(anchors, 8, 1, 20), 1);
  assert.equal(nearestCell(anchors, 2, 0, 20), 0);
  assert.equal(nearestCell(anchors, 200, 200, 20), -1);
});

test('the 8 areas fill the 8 cells, AI at the inner cube', () => {
  assert.deepEqual(AREAS.map((a) => a.cell).sort(), CELLS.map((c) => c.id).sort());
  assert.equal(AREAS.find((a) => a.cell === '-w').name, 'AI');
});

test('spreadLabels separates overlapping labels and leaves distant ones alone', () => {
  const out = spreadLabels([[0, 0], [10, 4], [300, 0]], 80, 16);
  assert.ok(Math.abs(out[1][1] - out[0][1]) >= 16 - 1e-9);
  assert.deepEqual(out[2], [300, 0]);
  assert.equal(out[0][0], 0);
  assert.equal(out[1][0], 10);
});
