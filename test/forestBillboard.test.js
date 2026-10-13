import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import * as forest from '../src/world/alpine/ForestGL.js';

test('species crowns remain continuous, narrow and asymmetric across branch wraps', () => {
  assert.equal(typeof forest.crownHalfWidth, 'function');
  const ranges = [[.24, .32], [.32, .40], [.22, .28], [.36, .44]];
  for (let species = 0; species < 4; species++) for (const id of [0, .17, .5, .83, .999]) {
    let peak = 0, difference = 0, previous = [0, 0];
    for (let i = 0; i <= 1000; i++) {
      const v = i / 1000, sides = [-1, 1].map(side => forest.crownHalfWidth(species, v, id, side));
      assert.ok(sides.every(x => Number.isFinite(x) && x >= 0));
      if (i) sides.forEach((x, j) => assert.ok(Math.abs(x - previous[j]) <= .02, `species ${species} at ${v}`));
      peak = Math.max(peak, sides[0] + sides[1]);
      difference += Math.abs(sides[0] - sides[1]);
      previous = sides;
    }
    assert.ok(peak >= ranges[species][0] && peak <= ranges[species][1], `species ${species} W/H ${peak}`);
    assert.ok(difference > .1, `species ${species} is mirrored`);
    assert.equal(forest.crownHalfWidth(species, 1, id, 1), 0, 'leader tapers to its tip');
    assert.ok(forest.crownHalfWidth(species, .96, id, 1) > 0, 'thin leader remains above the crown');
  }
  assert.equal(forest.crownHalfWidth(0, .25, .5, 1), 0, 'lodgepole lower bole has no foliage');
  assert.ok(forest.crownHalfWidth(2, .05, .5, 1) > 0, 'fir branches reach nearly to the ground');
});

test('partitioned forest colour blends coverage beneath narrative ink', () => {
  const placed = { mesh: new Float32Array([0, 0, 0, 20, 10, 0, .5, 2]),
    billboard: new Float32Array([2000, 0, 0, 20, 10, 1, .6, 1]), stride: 8, count: 2 };
  const trees = forest.createForest(THREE, placed, {}), standalone = forest.createForest(THREE, placed, {}, { partitioned: false });
  try {
    const board = trees.byBand.mid[0], mat = board.material;
    assert.equal(mat.transparent, true);
    assert.equal(mat.blending, THREE.CustomBlending);
    assert.equal(mat.blendSrc, THREE.OneFactor);
    assert.equal(mat.blendDst, THREE.OneMinusSrcAlphaFactor);
    assert.equal(mat.blendSrcAlpha, THREE.OneFactor);
    assert.equal(mat.blendDstAlpha, THREE.OneMinusSrcAlphaFactor);
    assert.equal(mat.depthWrite, false);
    assert.equal(board.renderOrder, 1);
    assert.equal(trees.depth.find(m => m.geometry === board.geometry).material.transparent, false);
    assert.equal(trees.byBand.near.find(m => m.layers.mask === 2).material.transparent, true, 'near mesh edges share staged coverage');
    assert.equal(standalone.byBand.mid[0].material.transparent, false);
    assert.equal(standalone.byBand.mid[0].material.depthWrite, true);
    assert.equal(trees.bytes, 56, 'seven GPU floats per tree');
  } finally { trees.dispose(); standalone.dispose(); }
});

// These guards enforce GLSL ES derivative semantics that SwiftShader can mask.
// Read the actual material and follow helper calls rather than shader spelling.
function shaderFunction(shader, name) {
  const marker = new RegExp(`\\b(?:void|float|vec[234])\\s+${name}\\s*\\([^)]*\\)\\s*\\{`).exec(shader);
  assert.ok(marker, `Missing shader function ${name}`);
  const start = marker.index + marker[0].length;
  let depth = 1, end = start;
  while (depth && end < shader.length) {
    if (shader[end] === '{') depth++;
    if (shader[end] === '}') depth--;
    end++;
  }
  return shader.slice(start, end - 1).replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
}
function calls(body) { return [...body.matchAll(/\b(\w+)\s*\(/g)].map(m => m[1]); }
function assertDerivativeOrder(shader) {
  const names = [...shader.matchAll(/\b(?:void|float|vec[234])\s+(\w+)\s*\([^)]*\)\s*\{/g)].map(m => m[1]);
  const derivative = new Set(['dFdx', 'dFdy', 'fwidth']);
  let changed = true;
  while (changed) {
    changed = false;
    for (const name of names) if (!derivative.has(name) && calls(shaderFunction(shader, name)).some(c => derivative.has(c))) {
      derivative.add(name); changed = true;
    }
  }
  const main = shaderFunction(shader, 'main'), discard = main.indexOf('discard');
  assert.ok(discard >= 0, 'Expected alpha cut');
  assert.deepEqual(calls(main.slice(discard)).filter(c => derivative.has(c)), [], 'Explicit derivatives must precede nonuniform discard');
}
function assertFirstOrder(body) {
  const assignments = [...body.matchAll(/(?=\b(\w+)\s*=(?!=)\s*([^;]+);)/g)].map(m => [m[1], m[2]]);
  const tainted = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    for (const [name, expression] of assignments) if (!tainted.has(name) &&
      (/\b(?:dFdx|dFdy|fwidth)\s*\(/.test(expression) || [...expression.matchAll(/\b\w+\b/g)].some(m => tainted.has(m[0])))) {
      tainted.add(name); changed = true;
    }
  }
  for (const m of body.matchAll(/\b(?:dFdx|dFdy|fwidth)\s*\(/g)) {
    let depth = 1, end = m.index + m[0].length;
    const start = end;
    while (depth && end < body.length) { if (body[end] === '(') depth++; if (body[end] === ')') depth--; end++; }
    const input = body.slice(start, end - 1);
    assert.ok(!/\b(?:dFdx|dFdy|fwidth)\s*\(/.test(input) && ![...input.matchAll(/\b\w+\b/g)].some(x => tainted.has(x[0])), `Higher-order derivative input: ${input}`);
  }
}
function actualBillboardShader() {
  const trees = forest.createForest(THREE, { mesh: new Float32Array(), billboard: new Float32Array([0, 0, 0, 20, 8, 0, .5, 1]), stride: 8, count: 1 }, {});
  try { return trees.byBand.mid[0].material.fragmentShader; } finally { trees.dispose(); }
}
test('billboard explicit derivative helpers execute before the alpha discard', () => {
  const shader = actualBillboardShader();
  assertDerivativeOrder(shader);
  assert.throws(() => assertDerivativeOrder(shader.replace('void main() {', 'void main() { if (vLocal.x > 0.0) discard;')), /Explicit derivatives/);
});
test('overhead coverage uses only first-order derivatives', () => {
  const body = shaderFunction(actualBillboardShader(), 'topCoverage');
  assertFirstOrder(body);
  assert.throws(() => assertFirstOrder('vec2 pixel = dFdx(q); float rate = length(pixel); float bad = fwidth(rate);'), /Higher-order derivative/);
});
