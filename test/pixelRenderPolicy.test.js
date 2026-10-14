import test from 'node:test';
import assert from 'node:assert/strict';

const policy = await import('../src/render/PixelRenderPolicy.js').catch(() => ({}));
test('Natural has no grid or pixel-specific dimensions', () => {
  assert.equal(typeof policy.pixelRenderPolicy, 'function');
  assert.deepEqual(policy.pixelRenderPolicy({ pixelated: false }), {
    active: false, grid: null, unit: 0, minGlyphHeight: 0, heatMaxOffset: 0, materialMinPeriodPx: 0,
  });
});
test('Classic dimensions and rendering policy are frozen and shared', () => {
  assert.equal(typeof policy.pixelGrid, 'function');
  const grid = policy.pixelGrid();
  assert.deepEqual(grid, { id: 'classic', width: 320, height: 180, pixels: 57600 });
  assert.equal(grid, policy.pixelGrid('classic'));
  assert.ok(Object.isFrozen(grid));
  const active = policy.pixelRenderPolicy({ pixelated: true, grid });
  assert.deepEqual(active, { active: true, grid, unit: 1, minGlyphHeight: 7, heatMaxOffset: 1, materialMinPeriodPx: 2 });
  assert.ok(Object.isFrozen(active));
});
test('motion preference independently disables pixel heat', () => {
  assert.equal(typeof policy.pixelRenderPolicy, 'function');
  assert.equal(policy.pixelRenderPolicy({ pixelated: true, reducedMotion: true, reducedFlash: false }).heatMaxOffset, 0);
  assert.equal(policy.pixelRenderPolicy({ pixelated: true, reducedMotion: false, reducedFlash: true }).heatMaxOffset, 1);
});
