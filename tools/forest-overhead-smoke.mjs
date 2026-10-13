// Actual production billboard pixels: overhead support, depth and subpixel mass.
// Output is capture evidence and stays outside Git.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const [url = 'http://127.0.0.1:8110', out = '.smoke/forest-overhead'] = process.argv.slice(2);
await fs.mkdir(out);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
let report = {};
try {
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(url.replace(/\/$/, '') + '/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await page.goto(url.replace(/\/$/, '') + '/');
  report = await page.evaluate(async () => {
    const T = await import('/src/vendor/range/three-range.module.js');
    const { createForest } = await import('/src/world/alpine/ForestGL.js');
    const { sceneUniforms } = await import('/src/world/alpine/TerrainMaterial.js');
    const { RangeScene } = await import('/src/world/alpine/RangeScene.js');
    const { GUST_SWEEP_SEC } = await import('/src/world/alpine/Gust.js');
    const W = 256, renderer = new T.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setSize(W, W); renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.autoClear = false;
    const receiver = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); receiver.needsUpdate = true;
    const u = sceneUniforms(T, { uReceiver: { value: receiver }, uGridOrigin: { value: new T.Vector2(-100, -100) },
      uGridExtent: { value: new T.Vector2(200, 200) }, uTexel: { value: new T.Vector2(1, 1) }, uHeightRange: { value: new T.Vector2(0, 100) } });
    u.uTime.value = 0; u.uAirDensity.value = 0; u.uViewportPx.value.set(W, W);
    u.pForestNear.value.setRGB(.045, .085, .035); u.pForestFar.value.copy(u.pForestNear.value);
    u.uLightColor.value.setRGB(.85, .75, .6); u.uAmbientScale.value = .5; u.uExposure.value = 1;
    const camera = new T.OrthographicCamera(-15, 15, 15, -15, 1, 1000); camera.layers.enableAll();
    const target = new T.WebGLRenderTarget(W, W), bytes = new Uint8Array(W * W * 4), rows = [], images = [];
    const aim = (elevation, height = 20) => {
      const a = elevation * Math.PI / 180;
      camera.position.set(0, .5 * height + 100 * Math.sin(a), 100 * Math.cos(a)); camera.lookAt(0, .5 * height, 0);
      camera.updateMatrixWorld(); u.uCameraPos.value.copy(camera.position);
    };
    const make = (species, height = 20, width = 8, disabled = false, debug = true, kind = 'billboard') => {
      const row = new Float32Array([0, 0, 0, height, width, species, .53, 1]);
      const forest = createForest(T, { mesh: kind === 'mesh' ? row : new Float32Array(), billboard: kind === 'billboard' ? row : new Float32Array(), stride: 8, count: 1 }, u, { forestDebug: debug });
      if (disabled) for (const material of new Set([...forest.byBand.mid, ...forest.depth].map(m => m.material))) {
        const marker = 'float overhead = smoothstep(.422618, .939693, elevation);';
        if (!material.vertexShader.includes(marker)) throw new Error('Overhead negative control marker missing');
        material.vertexShader = material.vertexShader.replace(marker, 'float overhead = 0.0;'); material.needsUpdate = true;
      }
      const scene = new T.Scene(); scene.add(...forest.byBand.mid);
      return { forest, scene };
    };
    const draw = scene => {
      renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, W, W, bytes); return new Uint8Array(bytes);
    };
    const measure = pixels => {
      let sum = 0, minX = W, maxX = -1, minY = W, maxY = -1, premultError = 0;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4, a = pixels[i + 3]; sum += a;
        premultError = Math.max(premultError, Math.abs(pixels[i + 2] - a), pixels[i], pixels[i + 1]);
        if (a > 8) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
      }
      return { sum, width: maxX - minX + 1, height: maxY - minY + 1, premultError };
    };
    const save = (pixels, name) => {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = W;
      const ctx = canvas.getContext('2d'), data = ctx.createImageData(W, W);
      for (let y = 0; y < W; y++) data.data.set(pixels.subarray((W - y - 1) * W * 4, (W - y) * W * 4), y * W * 4);
      ctx.putImageData(data, 0, 0); images.push({ name, png: canvas.toDataURL('image/png').split(',')[1] });
    };
    const planeGeo = new T.BufferGeometry();
    planeGeo.setAttribute('position', new T.Float32BufferAttribute([-50, -50, 0, 50, -50, 0, 50, 50, 0, -50, -50, 0, 50, 50, 0, -50, 50, 0], 3));
    const plane = new T.Mesh(planeGeo, new T.ShaderMaterial({
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' }));
    const behind = new T.Scene(); behind.add(plane);
    for (let species = 0; species < 4; species++) for (const elevation of [-45, 0, 20, 45, 75, 89, 90]) {
      aim(elevation); const { forest, scene } = make(species), pixels = draw(scene), repeated = draw(scene);
      save(pixels, `s${species}-e${elevation}.png`);
      const depth = new T.Scene(); depth.add(...forest.depth);
      plane.position.set(0, 10, 0).addScaledVector(camera.position.clone().sub(new T.Vector3(0, 10, 0)).normalize(), -30);
      plane.lookAt(camera.position); draw(depth); renderer.render(behind, camera); renderer.readRenderTargetPixels(target, 0, 0, W, W, bytes);
      let depthError = 0;
      for (let i = 0; i < bytes.length; i += 4) if (Math.abs(pixels[i + 3] - 128) > 2 && (bytes[i] === 0) !== (pixels[i + 3] >= 128)) depthError++;
      rows.push({ species, elevation, ...measure(pixels), depthError, pauseParity: pixels.every((v, i) => v === repeated[i]) }); forest.dispose();
    }
    aim(0); const low = make(1), lowReference = make(1, 20, 8, true);
    const lowPixels = draw(low.scene), referencePixels = draw(lowReference.scene);
    const lowAngleParity = lowPixels.every((v, i) => v === referencePixels[i]); low.forest.dispose(); lowReference.forest.dispose();
    aim(89); const negative = make(1, 20, 8, true), disabledHeight = measure(draw(negative.scene)).height; negative.forest.dispose();
    aim(90); const orientation = make(1), orientationPos = orientation.forest.byBand.mid[0].geometry.getAttribute('iPos');
    const oriented = draw(orientation.scene); orientationPos.setX(0, 30 / W); orientationPos.needsUpdate = true;
    const shifted = draw(orientation.scene); save(oriented, 'orientation-centred.png'); save(shifted, 'orientation-shifted.png');
    let orientationError = 0, orientationMass = 0;
    for (let y = 0; y < W; y++) for (let x = 1; x < W; x++) {
      const i = (y * W + x) * 4 + 3, old = oriented[i - 4];
      orientationError += Math.abs(shifted[i] - old); orientationMass += old;
    }
    const worldOrientationDrift = orientationError / Math.max(orientationMass, 1); orientation.forest.dispose();
    aim(89);
    const krummholz = make(2, 3, 4); aim(89, 3); const krummholzPixels = draw(krummholz.scene);
    save(krummholzPixels, 'krummholz-above.png'); const krummholzHeight = measure(krummholzPixels).height; krummholz.forest.dispose();
    aim(89); const gust = make(1), calm = draw(gust.scene), gu = gust.forest.uniforms;
    const previousGust = [gu.uGustAge.value[0], gu.uGustAmp.value[0], gu.uGustDir.value[0]];
    gu.uGustAge.value[0] = .7 + .5 * GUST_SWEEP_SEC + .53 * .06; gu.uGustAmp.value[0] = 1; gu.uGustDir.value[0] = 1;
    const peak = draw(gust.scene), peakRepeat = draw(gust.scene);
    const centroidX = pixels => {
      let weighted = 0, mass = 0;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const a = pixels[(y * W + x) * 4 + 3]; weighted += x * a; mass += a; }
      return weighted / Math.max(mass, 1);
    };
    const gustShiftPx = Math.abs(centroidX(peak) - centroidX(calm)), gustPauseParity = peak.every((v, i) => v === peakRepeat[i]);
    [gu.uGustAge.value[0], gu.uGustAmp.value[0], gu.uGustDir.value[0]] = previousGust; gust.forest.dispose();
    aim(89); const lit = make(1);
    for (const m of lit.forest.byBand.mid) { delete m.material.defines.FOREST_DEBUG; m.material.needsUpdate = true; }
    const luminance = pixels => {
      let sum = 0, count = 0;
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 3] > 240) { sum += .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2]; count++; }
      return sum / Math.max(count, 1);
    };
    u.uLightDir.value.set(0, 1, 0); const up = draw(lit.scene); save(up, 'crown-top-lit.png');
    u.uLightDir.value.set(0, 0, 1); const side = draw(lit.scene); save(side, 'crown-side-lit.png');
    const topLightRatio = luminance(up) / luminance(side); lit.forest.dispose();
    const tones = [];
    u.uLightDir.value.set(.5, .8, .3).normalize();
    for (const species of [0, 1, 2, 3]) for (const elevation of [0, 45, 75, 89]) for (const kind of ['mesh', 'billboard']) {
      aim(elevation); const { forest, scene } = make(species, 20, 8, false, false, kind);
      const depth = new T.Scene(); depth.add(...forest.depth);
      const prepared = { view: {}, uniforms: u, forest, depthScene: depth, scenes: { far: new T.Scene(), mid: scene, near: new T.Scene() } };
      const copy = RangeScene.prototype._createCopy.call({ THREE: T });
      const production = Object.assign(Object.create(RangeScene.prototype), { renderer, camera, target, canvas: renderer.domElement,
        size: { width: W, height: W }, prepared: new Map([['probe', prepared]]), depthCache: { A: { frame: -1 } }, stats: { depthPasses: 0 }, _copy: copy,
        _setCamera() {}, _setUniforms() {}, _prepareMirror() {}, _setCanvasSize() {} });
      production.renderPartition({ frameId: 1, qualityLevel: 6 }, 'mid', 'probe'); renderer.readRenderTargetPixels(target, 0, 0, W, W, bytes);
      save(bytes, `tone-s${species}-e${elevation}-${kind}.png`);
      tones.push({ species, elevation, kind, meanLuminance: luminance(bytes) });
      forest.dispose(); copy.mesh.geometry.dispose(); copy.mesh.material.dispose(); camera.layers.enableAll();
    }
    camera.left = camera.bottom = -128; camera.right = camera.top = 128; camera.updateProjectionMatrix(); aim(89);
    const subpixel = [];
    for (const width of [2, 4, 8]) {
      const { forest, scene } = make(1, 20, width), pos = forest.byBand.mid[0].geometry.getAttribute('iPos'), sums = [];
      for (let k = 0; k <= 16; k++) { pos.setX(0, k / 16); pos.needsUpdate = true; sums.push(measure(draw(scene)).sum); }
      subpixel.push({ widthPx: width, sums, variation: (Math.max(...sums) - Math.min(...sums)) / (sums.reduce((a, b) => a + b) / sums.length) }); forest.dispose();
    }
    plane.geometry.dispose(); plane.material.dispose(); target.dispose(); receiver.dispose(); renderer.dispose();
    return { rows, images, lowAngleParity, disabledHeight, krummholzHeight, topLightRatio, subpixel, worldOrientationDrift, gustShiftPx, gustPauseParity, tones };
  });
  for (const image of report.images) await fs.writeFile(`${out}/${image.name}`, Buffer.from(image.png, 'base64')); delete report.images;
  for (const r of report.rows) {
    if (r.elevation >= 89) assert.ok(r.height >= 24, `Species ${r.species} collapses above: ${r.height}px`);
    assert.equal(r.depthError, 0, `Colour/depth disagreement: ${JSON.stringify(r)}`);
    assert.equal(r.pauseParity, true); assert.ok(r.premultError <= 1);
  }
  assert.equal(report.lowAngleParity, true, 'Low-angle silhouette changed');
  assert.ok(report.disabledHeight <= 4, 'Negative control did not reproduce the collapsed card');
  assert.ok(report.worldOrientationDrift < .01, `A stationary crown turns under translation: ${report.worldOrientationDrift}`);
  assert.ok(report.krummholzHeight >= 12, 'Wide low mat collapses from above');
  assert.ok(report.gustShiftPx > .5, `Heard-time gust no longer moves the crown: ${report.gustShiftPx}`);
  assert.equal(report.gustPauseParity, true, 'Paused overhead gust drifts');
  assert.ok(report.topLightRatio > 1.15, `Crown top normal faces sideways: ${report.topLightRatio}`);
  for (const r of report.subpixel) assert.ok(Math.min(...r.sums) > 0 && r.variation < .025, `Overhead crown loses mass: ${JSON.stringify(r)}`);
  for (const r of report.tones.filter(x => x.kind === 'billboard')) {
    const mesh = report.tones.find(x => x.kind === 'mesh' && x.species === r.species && x.elevation === r.elevation);
    assert.ok(mesh.meanLuminance > 0 && Math.abs(r.meanLuminance / mesh.meanLuminance - 1) < .1, `LOD tone handoff: ${JSON.stringify({ mesh, billboard: r })}`);
  }
  assert.deepEqual(errors, []); report.pass = true; console.log(JSON.stringify(report));
} catch (e) { report.failure = String(e.stack); throw e; }
finally { await browser.close(); await fs.writeFile(`${out}/report.json`, JSON.stringify({ ...report, errors }, null, 2)); }
