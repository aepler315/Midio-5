import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirector } from '../src/landscape/Director.js';
import { generateRegion } from '../src/landscape/Region.js';

const score = t => ({
  energy: .5 + .4 * Math.sin(t * .3),
  phrase: .4 + .34 * Math.cos(t * .2),
  beat: Math.sin(t * 2 * Math.PI)**8,
  transition: Math.max(0, 1 - Math.abs(t % 29 - 13) / 1.8),
});
const distance = (a,b) => Math.hypot(a.x-b.x, a.z-b.z);

// More conservative than the renderer: the highest of four vertices
// bounds both triangles even at the cell diagonal or a waterfall.
function clearance(region, { x, y, z }) {
  const { size, extent, ground, water } = region;
  const index = v => Math.floor((v / extent + .5) * (size - 1));
  const i = index(z) * size + index(x);
  return y - Math.max(...[i, i+1, i+size, i+size+1].map(j => Math.max(ground[j], water[j])));
}

const valley = generateRegion(315, 385);
test('director is deterministic across random seeks, pauses and a fresh analysis', () => {
  const pose = createDirector(valley, 180, score);
  const replay = createDirector(valley, 180, score);
  const sample = pose(38.512);
  for (const t of [180, 1, 179.99, 99, 17.4, 38.512]) assert.deepEqual(pose(t), replay(t));
  assert.deepEqual(pose(38.512), sample);
  assert.deepEqual(pose(-1), pose(0));
  assert.deepEqual(pose(999), pose(180));
  assert.deepEqual(pose(0,true), pose(151,true));
  assert.equal(pose(73,true).roll, 0);
  for (const t of [0, .001, .34, 2.17]) {
    const p = createDirector(valley, t, score)(t);
    assert.ok(Object.values(p).every(Number.isFinite));
  }
});

test('the music drives travel distance and structural lifts without per-note lens jumps', () => {
  const calm = createDirector(valley, 90);
  const surge = createDirector(valley, 90, t => ({
    energy: .85, phrase: .82, transition: Math.max(0, 1 - Math.abs(t-48)/3),
  }));
  const length = frame => {
    let metres = 0;
    for (let i = 1; i <= 90; i++) metres += distance(frame(i),frame(i-1));
    return metres;
  };
  assert.ok(length(surge) > 1.45 * length(calm));
  assert.ok(surge(48).fov > surge(39).fov + 1);
  assert.ok(clearance(valley,surge(48)) > 250);
});

test('a finer landscape grid changes local clearance without rerouting the flight', () => {
  const low = createDirector(generateRegion(43,385), 300, score);
  const high = createDirector(generateRegion(43,769), 300, score);
  for (const t of [0, 25, 97, 140, 211, 284, 300]) {
    assert.equal(low(t).x, high(t).x);
    assert.equal(low(t).z, high(t).z);
  }
});

test('a wider mix opens the lens smoothly without changing travel or moving the held overlook', () => {
  const narrow = createDirector(valley, 32, score);
  const wide = createDirector(valley, 32, t => ({ ...score(t), spread: t >= 8 && t < 24 ? 1 : 0 }));
  const { fov, ...pose } = wide(15);
  const { fov: base, ...original } = narrow(15);
  assert.deepEqual(pose, original);
  assert.ok(fov > base + 3 && fov <= 60);
  assert.deepEqual(wide(0,true), wide(15,true));
  assert.deepEqual(wide(4), narrow(4));
  for (let i = 0; i < 32 * 24; i++) {
    const now = wide(i/24).fov;
    assert.ok(now <= 60 && Math.abs(wide((i+1)/24).fov - now) < .2);
  }
});

for (const seed of [315, 43]) {
  test('an extended flight clears every sampled cell, water and canopy on seed ' + seed, () => {
    const region = seed === 315 ? valley : generateRegion(seed, 385);
    const seconds = seed === 315 ? 3600 : 280;
    const pose = createDirector(region, seconds, score);
    let prior = pose(0), distanceM = 0, min = Infinity, max = -Infinity;
    const yaw = p => Math.atan2(p.lookX - p.x, p.lookZ - p.z);
    // Non-integral relative to the rail's 8 Hz grid to sample interpolants.
    const fps = 23;
    for (let i = 0; i <= seconds * fps; i++) {
      const p = pose(i / fps);
      const clear = clearance(region,p);
      min = Math.min(min,clear);
      max = Math.max(max,clear);
      assert.ok(Math.max(Math.abs(p.x), Math.abs(p.z)) < region.extent * .28);
      assert.ok(p.fov >= 46 && p.fov <= 60);
      assert.ok(Math.abs(p.roll) < .068);
      assert.ok(Math.abs(p.y-prior.y) * fps < 68);
      const delta = yaw(p) - yaw(prior);
      assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta))) * fps < .28);
      distanceM += distance(prior,p);
      prior = p;
    }
    assert.ok(min > 48 && max > 620);
    assert.ok(clearance(region,pose(0)) < 290);
    assert.ok(distanceM / seconds > 80);
  });
}
