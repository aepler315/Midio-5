// Profile an actual muted playback, including audio, on a local browser GPU.
// node tools/landscape-profile.mjs song.wav [seconds] [width] [height]
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { serveSnapshot, snapshotSource } from './lib/visual-evaluation-server.mjs';

const [, , file, duration='180', width='1920', height='1080'] = process.argv;
assert.ok(file, 'Supply a local recording as the first argument.');
const seconds = Number(duration);
assert.ok(seconds > 0 && Number.isFinite(seconds));
const root = path.resolve(process.env.SITE_ROOT || '.');
const viewport = {width:Number(width),height:Number(height)};
await fs.mkdir('.smoke',{recursive:true});
const out = await fs.mkdtemp(path.resolve('.smoke','profile-'));
const server = await serveSnapshot(await snapshotSource(root));
const errors = [];
let browser;
try {
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHROMIUM_PATH ? {executablePath:process.env.PLAYWRIGHT_CHROMIUM_PATH} : {}),
    args:['--enable-gpu','--ignore-gpu-blocklist','--mute-audio',
      ...(process.env.VISUAL_ANGLE ? ['--use-angle='+process.env.VISUAL_ANGLE] : [])],
  });
  const page = await browser.newPage({viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if (m.type()==='error') errors.push(m.text()); });
  await page.addInitScript(() => localStorage.setItem('landscape:quality','2'));
  await page.goto(server.url);
  await page.locator('#fileInput').setInputFiles(file);
  await page.waitForFunction(() => Number(document.querySelector('#seek').value) > .12 || window.__landscape?.error,
    null,{timeout:120000});
  const report = await page.evaluate(async seconds => {
    const canvas = document.querySelector('#world'), seek = document.querySelector('#seek');
    const gl = canvas.getContext('webgl2');
    const renderer = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER);
    const frames = [], checkpoints = [];
    const start = performance.now(), audioStart = Number(seek.value);
    let last=start, mark=0;
    while (true) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      const now=performance.now(), elapsed=(now-start)/1000;
      const audioTime = Number(seek.value);
      frames.push(now-last);
      last=now;
      if (elapsed >= mark) {
        checkpoints.push({elapsed,audioTime,heapMB:performance.memory?.usedJSHeapSize/1e6});
        mark+=10;
      }
      if (elapsed>=seconds || audioTime>=Number(seek.max)-.01 || gl.isContextLost()) break;
    }
    frames.sort((a,b)=>a-b);
    const percentile=q=>frames[Math.floor(q*(frames.length-1))];
    const elapsed=(last-start)/1000;
    return {renderer,width:canvas.width,height:canvas.height,elapsed,advance:Number(seek.value)-audioStart,
      frames:frames.length,fps:frames.length/elapsed,medianMs:percentile(.5),p95Ms:percentile(.95),p99Ms:percentile(.99),
      maxMs:frames.at(-1),over50ms:frames.filter(dt=>dt>50).length,over100ms:frames.filter(dt=>dt>100).length,
      glError:gl.getError(),lost:gl.isContextLost(),checkpoints};
  },seconds);
  await fs.writeFile(path.join(out,'report.json'),JSON.stringify({report,errors},null,2));
  console.log(out,report);
  assert.deepEqual(errors,[]);
  assert.equal(report.glError,0);
  assert.equal(report.lost,false);
  assert.ok(Math.abs(report.advance-report.elapsed)<.35,'audio clock diverged');
  assert.equal(report.width,viewport.width);
  assert.equal(report.height,viewport.height);
} finally {
  await browser?.close();
  await server.close();
}
