import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root = path.resolve(process.argv[2]);
const output = path.resolve(process.argv[3]);
const mod = rel => import(pathToFileURL(path.join(root, rel)).href);
const { chromium } = await import('file://wsl.localhost/Ubuntu/home/aepler315/midio-tree-cycle-fix/node_modules/playwright/index.mjs');
const { snapshotSource, serveSnapshot } = await mod('tools/lib/visual-evaluation-server.mjs');
const { openEvaluationSong, renderEvaluationFrame } = await mod('tools/lib/visual-evaluation-browser.mjs');
await fs.mkdir(output, { recursive: true });
const snapshot = await snapshotSource(root);
const server = await serveSnapshot(snapshot);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--ignore-gpu-blocklist'] });
const report = { source: snapshot.digest, browser: browser.version(), rows: [], errors: [], warnings: [] };
try {
  for (const spec of [{ id: 'close-tetons', view: 'teton-jackson-lake', zoom: .64 }]) {
    const settings = { width: 1536, height: 864, seed: 315, quality: 0, view: spec.view, biome: 'CONIFER' };
    const loadedFiles = new Set();
    const audioPath = '\\\\wsl.localhost\\Ubuntu\\home\\aepler315\\midio-tree-cycle-fix\\.smoke\\tree-baseline-02\\contrast\\audio.wav';
    const loaded = await openEvaluationSong(browser, { url: server.url, audioPath, settings, diagnostics: { ...report, loadedFiles } });
    try {
      console.log(spec.id, JSON.stringify(loaded.environment));
      await loaded.page.evaluate(async zoom => {
        const { rangeUserCamera } = await import('/src/world/alpine/RangeCamera.js');
        window.__SMW.sim.userCameraEnabled = true; rangeUserCamera.current = { fx: zoom, rx: 0, uy: 0 };
        rangeUserCamera.target = { ...rangeUserCamera.current };
      }, spec.zoom);
      for (const timeMs of [6000, 12000, 20000]) {
        const frame = await renderEvaluationFrame(loaded.page, { timeMs, save: true, checkpoint: true, clips: [] }, settings);
        const png = `${spec.id}-${timeMs}.png`;
        await fs.writeFile(path.join(output, png), Buffer.from(frame.pngData, 'base64'));
        delete frame.pngData; delete frame.thumbnail;
        const details = await loaded.page.evaluate(() => {
          const p = window.__SMW.sim.biomes.rangePresentation, s = p.scene, v = s.prepared.get(p.viewId);
          return { eye: s.camera.position.toArray(), target: s.movedPose(v.view, p.frame, v).pose.targetM,
            trees: v.forest.counts, visible: Object.fromEntries(Object.entries(v.forest.byBand).map(([k, a]) => [k, a.map(x => x.visible)])),
            composition: p.frame.compositions, ground: !!p.stage };
        });
        report.rows.push({ ...frame, png, settings, zoom: spec.zoom, environment: loaded.environment, details });
        console.log(png, JSON.stringify(details));
      }
    } finally { await loaded.context.close(); }
  }
} finally {
  await fs.writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
  await browser.close(); await server.close();
}
if (report.errors.length) throw new Error(report.errors.join('\n'));