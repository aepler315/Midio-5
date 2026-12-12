import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../src/vendor/range/three-range.module.js';
import { createForest } from '../src/landscape/Forest.js';

function fixture(seed = 315, size = 33) {
  const grid = value => new Float32Array(size * size).fill(value);
  const ground = grid(0);
  for (let i = 0; i < ground.length; ++i)
    ground[i] = 500 + 2 * (i % size % 2) + 3 * (Math.floor(i / size) % 2);
  const region = { seed, size, extent: (size - 1) * 16, ground, water: grid(490),
    moisture: grid(.61), rock: grid(.12), snowline: 1800 };
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera();
  camera.position.y = 575;
  const uniforms = { uQuality: { value: 2 } };
  const forest = createForest(scene, region, uniforms);
  function roots() {
    const data = [];
    for (const { geometry } of scene.children) {
      const { array } = geometry.attributes.aRoot;
      for (let i = 0; i < array.length; i += 4) data.push([...array.subarray(i, i + 4)]);
    }
    return data.sort((a, b) => a[0] - b[0]);
  }
  return { scene, forest, camera, region, roots, uniforms };
}

test('trees stay rooted on land below the snowline, with room for the camera', () => {
  const { scene, forest, camera, region, roots } = fixture();
  for (let i = 0; i < region.water.length; i++) if (i % region.size < 16) region.water[i] = 800;
  forest.update(camera);
  const trees = roots();
  assert.ok(trees.length > 900);
  for (const [x, y, z, height] of trees) {
    assert.ok(x > -1, 'no submerged tree');
    assert.ok(height > 0 && height < 30, 'camera altitude accounts for canopy');
    const gx = x / 16 + 16, gz = z / 16 + 16;
    const h = 500 + 2 * (1 - Math.abs(gx % 2 - 1)) + 3 * (1 - Math.abs(gz % 2 - 1));
    assert.ok(Math.abs(y - h) < .0001);
  }
  forest.dispose();
  assert.equal(scene.children.length, 0);
  const ice = fixture();
  ice.region.ground.fill(2050);
  ice.forest.update(ice.camera);
  assert.equal(ice.scene.children.length, 0);
  ice.forest.dispose();
});

test('evicting and revisiting a stand restores the same roots and disposes its GPU resources', () => {
  const { scene, forest, camera, roots, uniforms } = fixture(102);
  forest.update(camera);
  const first = roots();
  const material = scene.children[0].material;
  let released = 0, atlas = 0;
  material.uniforms.uCrowns.value.addEventListener('dispose', () => atlas++);
  for (const mesh of scene.children) mesh.geometry.addEventListener('dispose', () => released++);
  const count = scene.children.length;
  camera.position.set(5500, 550, 0);
  forest.update(camera);
  assert.equal(scene.children.length, 0);
  assert.equal(released, count);
  camera.position.set(0, 575, 0);
  uniforms.uQuality.value = 0;
  forest.update(camera);
  assert.deepEqual(roots(), first);
  forest.dispose();
  assert.equal(atlas, 1);
});

test('a moving shadow window stays registered with tree positions on both sides of the origin', () => {
  const { forest, camera, roots, uniforms } = fixture();
  forest.update(camera);
  const trees = roots();
  for (const east of [-90, 85]) {
    camera.position.x = east;
    forest.update(camera);
    const { x, y: z } = uniforms.uTreeOrigin.value;
    const { data, width } = uniforms.uTreeMap.value.image;
    for (const [a, y, b] of trees) {
      const u = a / 7.5 - x, v = b / 7.5 - z;
      const i = 4 * (Math.floor(u) + Math.floor(v) * width);
      assert.equal(data[i], Math.floor(u % 1 * 16) + Math.floor(v % 1 * 16) * 16);
      assert.ok(Math.abs(y - ((data[i + 2] * 256 + data[i + 3]) / 8 - 1024)) < .063);
    }
  }
  forest.dispose();
});
