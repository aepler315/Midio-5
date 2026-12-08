import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { ridgeSkylineSamples } from '../src/world/alpine/RidgeSkylineMotion.js';

test('skyline follows local ridge lift relative to its resting contour', () => {
  const ridge = { points: [{x: 0, y: 80}, {x: 100, y: 50}], neutralPoints: [{x: 0, y: 100}, {x: 100, y: 100}] };
  const values = ridgeSkylineSamples(ridge, 100, 100, 3);
  assert.ok(Math.abs(values[0] - .2) < 1e-6);
  assert.ok(Math.abs(values[1] - .35) < 1e-6);
  assert.ok(Math.abs(values[2] - .5) < 1e-6);
});

test('missing ridge and reduced motion leave terrain still', () => {
  assert.deepEqual(ridgeSkylineSamples(null, 100, 100, 3), [0, 0, 0]);
  assert.deepEqual(ridgeSkylineSamples({points: [{x: 0, y: 0}], neutralPoints: [{x: 0, y: 100}]}, 100, 100, 3, true), [0, 0, 0]);
});
