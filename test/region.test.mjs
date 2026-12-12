import test from 'node:test';
import assert from 'node:assert/strict';
import { generateRegion } from '../src/landscape/Region.js';

const grids = ['ground', 'water', 'flowX', 'flowZ', 'foam', 'rock', 'moisture'];
const region = generateRegion(315, 769);

function cell({ size, extent }, point) {
  const coord = x => Math.round((x / extent + .5) * (size - 1));
  return coord(point.z) * size + coord(point.x);
}

test('terrain, current and habitat reproduce at every shared world-space sample', () => {
  const low = generateRegion(region.seed, 385);
  assert.equal(low.snowline, region.snowline);
  assert.deepEqual(low.landmarks, region.landmarks);
  for (const key of grids) {
    assert.ok(low[key] instanceof Float32Array);
    assert.equal(low[key].length, low.size ** 2);
    for (let j = 0; j < low.size; j++) {
      for (let k = 0; k < low.size; k++) {
        const value = low[key][j * low.size + k];
        assert.equal(value, region[key][j * region.size * 2 + k * 2]);
        assert.ok(Number.isFinite(value));
        if (['rock', 'moisture', 'foam'].includes(key)) assert.ok(value >= 0 && value <= 1);
      }
    }
  }
});

test('lake, tributaries and upland tarns share one wet drainage network', () => {
  const { ground, water, size, landmarks, flowX, flowZ, foam } = region;
  const lake = landmarks.find(p => p.type === 'lake');
  const at = cell(region, lake);
  assert.ok(water[at] - ground[at] > 20);
  assert.ok(Math.abs(water[at] - lake.y) < .001);
  assert.equal(Math.hypot(flowX[at], flowZ[at]), 0);
  const queue = [at], seen = new Set(queue);
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = i + size * dy + dx;
      if (i % size + dx < 0 || i % size + dx >= size || seen.has(j)) continue;
      if (water[j] > ground[j]) { queue.push(j); seen.add(j); }
    }
  }
  for (const type of ['tributary', 'tarn', 'confluence', 'waterfall', 'canyon']) {
    const stations = landmarks.filter(p => p.type === type);
    assert.ok(stations.length);
    for (const p of stations) assert.ok(seen.has(cell(region, p)), type);
  }
  const river = landmarks.filter(p => p.type === 'river');
  let fall = 0;
  for (let k = 1; k < river.length; k++) {
    const delta = river[k - 1].y - river[k].y;
    assert.ok(delta >= 0);
    fall = Math.max(fall, delta);
  }
  assert.ok(fall > 50);
  const lip = cell(region, landmarks.find(p => p.type === 'waterfall'));
  assert.ok(foam[lip] > .4 && flowZ[lip] > 0);
  assert.ok(queue.length < .10 * ground.length);
});

test('the fingerprint changes relief and can open the lower valley to the ocean', () => {
  const coastal = generateRegion(1, 385);
  assert.ok(!region.landmarks.some(p => p.type === 'estuary'));
  const estuary = coastal.landmarks.find(p => p.type === 'estuary');
  assert.equal(estuary.y, 0);
  assert.notEqual(coastal.snowline, region.snowline);
  assert.notDeepEqual(coastal.landmarks.find(p => p.type === 'lake'), region.landmarks.find(p => p.type === 'lake'));
  for (const field of [region, coastal]) {
    const summit = field.landmarks.find(p => p.type === 'summit');
    assert.ok(summit.y > field.snowline + 400);
    assert.ok(field.landmarks.some(p => p.type === 'pass'));
    assert.ok(field.landmarks.some(p => p.type === 'meadow'));
  }
});

test('reject invalid dimensions before allocating the drainage lattice', () => {
  for (const size of [NaN, 0, 1.2, 65537]) assert.throws(() => generateRegion(0, size), RangeError);
  assert.throws(() => generateRegion(0, 768, Infinity), RangeError);
});
