// Exercise exactly the staged entry and its worker imports. Only the fixture
// file is generated here. Analysis, camera, WebGL and pixels come from the app.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { openEvaluationSong, renderEvaluationFrame } from './lib/visual-evaluation-browser.mjs';
import { blankFrame, imageDifference, normalizeManifest } from './lib/visual-evaluation.mjs';
import { sha256, snapshotSource, serveSnapshot } from './lib/visual-evaluation-server.mjs';

const root = path.resolve(process.env.SITE_ROOT || '.');
await fs.mkdir('.smoke', { recursive: true });
const out = await fs.mkdtemp(path.resolve('.smoke', 'landscape-'));
const audioPath = path.join(out, 'contrast.wav');
execFileSync(process.execPath, [fileURLToPath(new URL('./gen-pilot-wav.mjs', import.meta.url)), audioPath, '24']);
const { settings } = normalizeManifest({ version: 1, settings: { width: 640, height: 360, view: null, biome: null },
  songs: [{ id: 'contrast', fixture: 'contrast' }] });
const snapshot = await snapshotSource(root);
const server = await serveSnapshot(snapshot);
const diagnostics = { errors: [], warnings: [], loadedFiles: new Set() };
const report = { passed: false, digest: snapshot.digest, frames: [], errors: diagnostics.errors, warnings: diagnostics.warnings };
let browser;
try {
  const angle = process.env.VISUAL_ANGLE ?? 'swiftshader';
  assert.ok(['gl', 'swiftshader'].includes(angle));
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {}),
    args: ['--use-angle=' + angle, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const loaded = await openEvaluationSong(browser, { url: server.url, audioPath, settings, diagnostics });
  const { page, environment, seed, durationMs } = loaded;
  report.environment = environment;
  report.seed = seed;
  assert.ok(Math.abs(durationMs - 24000) < 1, 'wrong decoded duration');
  assert.equal(await page.locator('#world').count(), 1, 'expected the production Landscape canvas');
  assert.equal(await page.locator('#stage, #demoBtn, #sampleBtn').count(), 0, 'unexpected legacy stage or soundtrack');

  async function capture(label, timeMs, prefs) {
    const frame = await renderEvaluationFrame(page, { timeMs, save: true, clips: [], checkpoint: true }, { ...settings, ...prefs });
    assert.equal(frame.range.mode, 'landscape');
    assert.equal(frame.seed, seed);
    assert.equal(frame.actualTimeMs, timeMs);
    assert.equal(frame.audio.bands.length, 16);
    assert.ok(frame.audio.bands.every(Number.isFinite));
    assert.ok(!blankFrame(frame.thumbnail), 'empty ' + label);
    const pose = frame.controls.camera;
    for (const key of ['x','y','z','lookX','lookY','lookZ','roll','fov']) assert.ok(Number.isFinite(pose[key]), key);
    const bytes = Buffer.from(frame.pngData, 'base64');
    await fs.writeFile(path.join(out, label + '.png'), bytes);
    report.frames.push({ label, timeMs, sha256: sha256(bytes), pose, audio: frame.audio, stats: frame.render,
      quality: frame.quality, accessibility: frame.accessibility });
    return frame;
  }
  const opening = await capture('quiet', 5000);
  const middle = await capture('loud', 12500);
  const ending = await capture('return', 21000);
  const replay = await capture('seek-back', 5000);
  assert.ok(middle.audio.energy > Math.max(opening.audio.energy, ending.audio.energy) + .2, 'lost musical contrast');
  const a = opening.controls.camera, b = ending.controls.camera;
  assert.ok(Math.hypot(b.x-a.x, b.z-a.z) > 800, 'camera did not traverse the valley');
  assert.ok(imageDifference(opening.thumbnail, ending.thumbnail).changedFraction > .2, 'image did not advance');
  assert.deepEqual(replay.controls.camera, a, 'camera changed after seeking back');
  assert.deepEqual(replay.audio, opening.audio, 'score changed after seeking back');
  report.seekDifference = imageDifference(opening.thumbnail, replay.thumbnail);
  assert.ok(report.seekDifference.meanAbsoluteError < .003, 'seek changed the rendered scene');

  const prefs = { quality: 6, reducedMotion: true, reducedFlash: true };
  const still = await capture('reduced', 5000, prefs);
  const again = await capture('reduced-loud', 12500, prefs);
  assert.deepEqual(still.controls.camera, again.controls.camera, 'reduced motion moved the camera');
  assert.equal(still.controls.camera.roll, 0);
  assert.equal(still.quality, 0);
  const glError = await page.evaluate(() => document.querySelector('#world').getContext('webgl2').getError());
  assert.equal(glError, 0, 'WebGL error');
  await loaded.context.close();
  assert.deepEqual(diagnostics.errors, [], 'browser or shader errors');
  assert.ok(![...diagnostics.loadedFiles].some(f => /\/(?:DemoSong|SimpleSynth|InhabitedShore|RangeActors)\.js$/.test(f)),
    'production path fetched a soundtrack or cast');
  report.passed = true;
} catch (err) {
  report.error = String(err.stack ?? err);
  throw err;
} finally {
  await browser?.close();
  await server.close();
  report.loadedFiles = [...diagnostics.loadedFiles].sort();
  await fs.writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  console.log('Landscape smoke:', report.passed ? 'passed' : 'failed', out);
}
