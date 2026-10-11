import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { coniferGeometry, createForest } from '../src/world/alpine/ForestGL.js';

test('indexed near LODs have tapered trunks and drooping star whorls within triangle budgets', () => {
  for (const [lod, limit, whorls, spokes] of [[0, 200, 7, 6], [1, 64, 5, 5]]) {
    const g = coniferGeometry(THREE, { lod });
    try {
      assert.ok(g.index, 'near mesh must reuse indexed vertices');
      assert.ok(g.index.count / 3 <= limit);
      const p = g.attributes.position, n = g.attributes.normal, b = g.attributes.aBranch;
      assert.equal(b.itemSize, 4); assert.equal(b.count, p.count);
      assert.ok([...p.array, ...n.array, ...b.array].every(Number.isFinite));
      for (let i = 0; i < 36; i += 3) {
        const vertices = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, g.index.getX(i + k)));
        const face = vertices[1].clone().sub(vertices[0]).cross(vertices[2].clone().sub(vertices[0]));
        const centre = vertices.reduce((sum, v) => sum.add(v), new THREE.Vector3()); centre.y = 0;
        assert.ok(face.dot(centre) > 0, 'trunk faces must wind outward like their smooth normals');
      }
      const levels = new Map();
      for (let i = 0; i < p.count; i++) {
        assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < 1e-6);
        if (b.getW(i) !== 1) continue;
        const k = b.getX(i); if (!levels.has(k)) levels.set(k, []);
        levels.get(k).push({ y: p.getY(i), radius: Math.hypot(p.getX(i), p.getZ(i)), tip: b.getZ(i) });
      }
      assert.equal(levels.size, whorls);
      for (const points of levels.values()) {
        const tips = points.filter(p => p.tip === 1), gaps = points.filter(p => p.tip > 0 && p.tip < 1);
        assert.equal(tips.length, spokes); assert.equal(gaps.length, spokes);
        assert.ok(Math.max(...gaps.map(p => p.radius)) < Math.min(...tips.map(p => p.radius)) * .6);
        assert.ok(points.find(p => p.tip === 0).y > Math.max(...tips.map(p => p.y)), 'branch tips droop below the whorl centre');
      }
      const skirts = [...levels.values()].map(points => [Math.min(...points.map(p => p.y)), Math.max(...points.map(p => p.y))]);
      for (let i = 1; i < skirts.length; i++) assert.ok(skirts[i][0] <= skirts[i - 1][1], 'drooping whorls must overlap vertically instead of leaving bare ladder gaps');
      const again = coniferGeometry(THREE, { lod });
      assert.deepEqual(again.attributes.position.array, p.array); again.dispose();
    } finally { g.dispose(); }
  }
});

test('both mesh LODs share colour/depth geometry, staged coverage and seven GPU floats', () => {
  const row = z => new Float32Array([0, 0, z, 20, 6, 2, .5, 2]);
  const placed = { meshDetail: row(100), mesh: row(800), billboard: row(2000), count: 3, stride: 8 };
  const f = createForest(THREE, placed, {});
  try {
    assert.deepEqual(f.counts, { meshDetail: 1, mesh: 1, billboard: 1 });
    assert.equal(f.bytes, 3 * 7 * 4);
    assert.equal(f.byBand.near.length, 5);
    assert.equal(new Set(f.byBand.near.filter(m => m.geometry.index).map(m => m.geometry.index.count)).size, 2);
    const cores = f.byBand.near.filter(m => m.layers.mask === 1);
    assert.equal(cores.length, 2);
    for (const m of cores) {
      assert.equal(m.material.transparent, false); assert.equal(m.material.defines.FOREST_CORE, 1);
      assert.ok(f.depth.some(d => d.geometry === m.geometry && d.layers.mask === 1 && d.material.defines.FOREST_CORE === 1));
    }
    for (const m of f.byBand.near.filter(m => m.layers.mask === 2)) {
      assert.equal(m.material.transparent, true); assert.equal(m.renderOrder, 1);
      assert.equal(m.layers.mask, 2); assert.equal(m.material.blendSrc, THREE.OneFactor);
      assert.equal(m.material.blendDst, THREE.OneMinusSrcAlphaFactor);
      const depth = f.depth.find(d => d.geometry === m.geometry && d.layers.mask === 4);
      assert.ok(depth); assert.equal(depth.layers.mask, 4);
      assert.equal(depth.material.vertexShader, m.material.vertexShader);
    }
  } finally { f.dispose(); }
  const empty = createForest(THREE, { mesh: new Float32Array(), billboard: new Float32Array(), count: 0, stride: 8 }, {});
  assert.equal(empty.counts.meshDetail, 0); empty.dispose();
});
