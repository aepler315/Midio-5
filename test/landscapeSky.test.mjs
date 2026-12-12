import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/range/three-range.module.js';
import { createSky } from '../src/landscape/Sky.js';

test('the cloud texture wraps the next volume slice and survives replay', () => {
  const scene = new T.Scene(), uniforms = { uQuality: { value: 2 } };
  const first = createSky(scene, uniforms);
  const { data, width, height } = uniforms.uSkyNoise.value.image;
  const read = (x, y, c) => data[4 * (y % height * width + x % width) + c];
  for (const x of [0, 13, 441, width - 1]) {
    for (const y of [0, 23, 399, height - 1]) {
      assert.equal(read(x, y, 1), read(x + 71, y + 113, 0));
    }
  }
  first.dispose();
  const second = createSky(scene, uniforms);
  assert.deepEqual(uniforms.uSkyNoise.value.image.data, data);
  second.dispose();
});

test('changing weather quality reuses the point buffer and releases GPU resources on disposal', () => {
  const scene = new T.Scene(), uniforms = { uQuality: { value: 2 } };
  const sky = createSky(scene, uniforms);
  const particles = scene.children.find(node => node.isPoints);
  const resources = [uniforms.uSkyNoise.value, ...scene.children.flatMap(m => [m.material, m.geometry])];
  const released = new Set();
  for (const r of resources) r.addEventListener('dispose', () => released.add(r));
  const buffer = particles.geometry.attributes.position;
  let previous = buffer.count + 1;
  for (const level of [2, 1, 0]) {
    uniforms.uQuality.value = level;
    sky.update();
    assert.equal(particles.geometry.attributes.position, buffer);
    const { count } = particles.geometry.drawRange;
    assert.ok(count > 0 && count < previous);
    previous = count;
  }
  sky.dispose();
  assert.equal(scene.children.length, 0);
  assert.equal(released.size, resources.length);
});
