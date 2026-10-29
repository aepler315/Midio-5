import test from 'node:test';
import assert from 'node:assert/strict';
import { hexToRgb } from '../src/utils/color.js';
import {
  CYAN_STAR, ROSE_FOX, projectFigure, gradeSkyStop, alpineWireHex,
  ALPINE_HORIZON_HEX, drawConiferSlope, drawBlueHourDuo, skyLooksBlueHour,
} from '../src/world/alpine/BlueHour.js';

test('the cyan star is a closed 3D solid, denser than the fox', () => {
  assert.equal(CYAN_STAR.verts.length, 14);
  assert.ok(CYAN_STAR.edges.length >= 30);
  assert.ok(ROSE_FOX.edges.length < CYAN_STAR.edges.length);
  for (const [a, b] of CYAN_STAR.edges) {
    assert.ok(CYAN_STAR.verts[a] && CYAN_STAR.verts[b]);
  }
  for (const [a, b] of ROSE_FOX.edges) {
    assert.ok(ROSE_FOX.verts[a] && ROSE_FOX.verts[b]);
  }
});

test('the fox nose leads the chest', () => {
  const nose = ROSE_FOX.verts[0];
  const chest = ROSE_FOX.verts[8];
  const ear = ROSE_FOX.verts[4];
  assert.ok(nose[0] > chest[0]);
  assert.ok(ear[1] > nose[1]);
});

test('projection keeps a figure centered and puts +Y up', () => {
  const pts = projectFigure([[0, 1, 0], [0, -1, 0]], 0, 0);
  assert.ok(Math.abs(pts[0].x) < 1e-9);
  assert.ok(pts[0].y < pts[1].y, 'positive mesh Y draws toward the top of the canvas');
});

test('alpine sky stops move toward blue hour', () => {
  const day = hexToRgb('#ffdd88');
  const zenith = gradeSkyStop('#ffdd88', 0);
  const horizon = gradeSkyStop('#88aa44', 2);
  const z = hexToRgb(zenith);
  const h = hexToRgb(horizon);
  assert.ok(z.r < day.r, zenith);
  assert.ok(z.b / Math.max(1, z.r) > day.b / day.r, zenith);
  assert.ok(h.r > h.b, horizon);
  assert.equal(alpineWireHex('L2'), '#9aefff');
  assert.equal(alpineWireHex('L5'), '#8aa399');
  assert.ok(skyLooksBlueHour(ALPINE_HORIZON_HEX));
});

test('conifers plant on the crest and stay put', () => {
  const pts = [];
  for (let x = 0; x <= 400; x += 4) pts.push({ x, y: 200 + Math.sin(x / 40) * 10 });
  let fills = 0;
  const ctx = {
    fillStyle: '', globalAlpha: 1,
    save() {}, restore() {},
    beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
    fill() { fills++; },
  };
  const n = drawConiferSlope(ctx, pts, { scale: 1, alpha: 1 });
  assert.ok(n > 8 && n < 40);
  assert.equal(fills, n);
  let again = 0;
  const ctx2 = { ...ctx, fill() { again++; } };
  assert.equal(drawConiferSlope(ctx2, pts, { scale: 1, alpha: 1 }), n);
  assert.equal(again, fills);
});

test('the duo strokes both figures and a reflection', () => {
  let strokes = 0;
  const ctx = {
    globalAlpha: 1, globalCompositeOperation: 'source-over',
    strokeStyle: '', fillStyle: '', lineWidth: 1, lineJoin: 'miter', lineCap: 'butt',
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {},
    rect() {}, clip() {}, translate() {}, scale() {}, arc() {},
    stroke() { strokes++; }, fill() {},
  };
  drawBlueHourDuo(ctx, {
    timeMs: 1000,
    cyan: { x: 400, y: 500, scale: 70 },
    rose: { x: 560, y: 520, scale: 40 },
  });
  assert.ok(strokes >= 4);
});
