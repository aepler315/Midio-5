import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = path.resolve(process.argv[2]), output = path.resolve(process.argv[3]);
const mod = rel => import(pathToFileURL(path.join(root, rel)).href);
const { chromium } = await import('file://wsl.localhost/Ubuntu/home/aepler315/midio-tree-cycle-fix/node_modules/playwright/index.mjs');
const { snapshotSource, serveSnapshot, sha256 } = await mod('tools/lib/visual-evaluation-server.mjs');
const { openEvaluationSong } = await mod('tools/lib/visual-evaluation-browser.mjs');
await fs.mkdir(output, { recursive: true });
const audioPath = path.join(output, 'section-probe.wav');
execFileSync(process.execPath, [path.join(root, 'tools/gen-pilot-wav.mjs'), audioPath, '85']);
const snapshot = await snapshotSource(root), server = await serveSnapshot(snapshot);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--ignore-gpu-blocklist'] });
const settings = { width: 1280, height: 720, seed: 315, quality: 0, view: 'teton-jackson-lake', biome: null };
const report = { status: 'running', source: snapshot.digest, audioSha256: sha256(await fs.readFile(audioPath)), browser: browser.version(), settings, rows: [], errors: [], warnings: [], description: 'Continuous 12fps fixed-clock rendering of generated audio with controlled alternating CONIFER/ICEFIELD sections every 20 seconds. Not the user recording or live audio timing.' };
try {
  const loaded = await openEvaluationSong(browser, { url: server.url, audioPath, settings, diagnostics: { ...report, loadedFiles: new Set() } });
  report.environment = loaded.environment;
  console.log(JSON.stringify(loaded.environment));
  await loaded.page.evaluate(async () => {
    const { assignSongScenes } = await import('/src/world/terrain/SceneCatalog.js');
    const { default: catalog } = await import('/src/world/terrain/sceneCatalogData.js');
    const smw = window.__SMW, mgr = smw.sim.biomes, p = mgr.rangePresentation;
    const sceneByBiome = assignSongScenes(['CONIFER', 'ICEFIELD'], {}, 315, catalog);
    mgr.sections = [0,20000,40000,60000,80000].map((startMs,i) => ({ startMs, relEnergy01: i%2 ? .85 : .25, profile: i%2 ? 'ICEFIELD' : 'CONIFER', barMs: 2000, transition: 'cut' }));
    p.forced = null; p.forcedViewId = null;
    p.setSong({ terrain: { sceneByBiome }, mgr, exportMode: true });
    await p.whenReady({ timeoutMs: 120000 });
    smw.sim.userCameraEnabled = false;
  });
  // Draw every frame, including those between saved checkpoints.
  for (let i = 0; i <= 1008; i++) {
    const timeMs = i * 1000 / 12;
    const row = await loaded.page.evaluate(async ({ timeMs, save }) => {
      const smw = window.__SMW;
      const beforeDraw = () => {
        const mgr = smw.sim.biomes, section = Math.min(4, Math.floor(timeMs/20000));
        const biome = section%2 ? 'ICEFIELD' : 'CONIFER';
        mgr._lastSectionIdx = section;
        mgr.currentBlend = { from: biome, to: biome, t: 1, travel: false, travelP: 1 };
      };
      smw.renderExportFrame(timeMs, { beforeDraw });
      if (await smw.rangeSettle({ timeoutMs: 120000 })) smw.renderExportFrame(timeMs, { beforeDraw });
      const p = smw.sim.biomes.rangePresentation, s = p.scene, v = s.prepared.get(p.viewId);
      if (!p.active || !v) throw new Error(`Range unavailable at ${timeMs}: ${p.reason}`);
      return { timeMs, view: p.viewId, eye: s.camera.position.toArray(), trees: v.forest.counts,
        quality: smw.perfLevel, ground: !!p.stage,
        png: save ? document.querySelector('#stage').toDataURL('image/png').split(',')[1] : null };
    }, { timeMs, save: i % 60 === 0 || i % 240 <= 2 || i % 240 >= 238 });
    if (row.png) { const filename = `frame-${String(i).padStart(4,'0')}.png`; await fs.writeFile(path.join(output, filename), Buffer.from(row.png,'base64')); row.png = filename; }
    report.rows.push(row);
    if(i % 120 === 0) console.log(timeMs, row.view, JSON.stringify(row.trees));
  }
  await loaded.context.close();
  report.status = report.errors.length ? 'failed' : 'passed';
} catch (error) { report.status = 'failed'; report.failure = String(error.stack || error); throw error; }
finally { await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)); await browser.close(); await server.close(); }