// Historical Range regressions have their own HTML shell. This adapter is
// restricted to test and archive tools. It is never used by stage:site.
import fs from 'node:fs/promises';
import path from 'node:path';
import { assertStagePaths, verifyRangeRuntime } from '../stage-site.mjs';
import { writePlexPublicConfig } from '../write-plex-public-config.mjs';
import { snapshotSource, sha256 } from './visual-evaluation-server.mjs';

async function labIndex(source) {
  const fixture = path.join(source, 'test/fixtures/range-lab.html');
  try { return await fs.readFile(fixture); }
  catch (error) {
    // A pre-Landscape comparison checkout still has its own historical shell.
    if (error.code !== 'ENOENT') throw error;
    return fs.readFile(path.join(source, 'index.html'));
  }
}

export async function snapshotRangeLab(source) {
  const snapshot = await snapshotSource(source);
  const bytes = await labIndex(source);
  snapshot.files.set('/index.html', bytes);
  snapshot.hashes['index.html'] = sha256(bytes);
  snapshot.digest = sha256(JSON.stringify(snapshot.hashes));
  return snapshot;
}

// Intercept only the document, never the application's JS, CSS or requests.
// No URL flag or HTTP route exposes a test page on the public server.
const routed = new WeakSet();
export async function openRangeLab(page, url, { noIsolation = false, ...options } = {}) {
  const target = new URL(url);
  if (!routed.has(page)) {
    const html = await fs.readFile(new URL('../../test/fixtures/range-lab.html', import.meta.url));
    await page.route(u => u.origin === target.origin && u.pathname === target.pathname, route => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      // Page routes take precedence over context routes, including the
      // forest smoke's explicit simulation of a host without COOP / COEP.
      return route.fulfill({ body: html, contentType: 'text/html; charset=utf-8', headers: noIsolation ? {} : {
        'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless',
      } });
    });
    routed.add(page);
  }
  return page.goto(url, options);
}

export async function stageRangeLab(sourceDir, outputDir) {
  const { source, output } = await assertStagePaths(sourceDir, outputDir);
  for (const required of ['src/main.js', 'soundfonts']) {
    try { await fs.access(path.join(source, required)); }
    catch { throw new Error(`Missing required runtime input: ${required}`); }
  }
  const html = await labIndex(source);
  await fs.rm(output, { recursive: true, force: true });
  await fs.mkdir(output, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(output, 'index.html'), html),
    fs.copyFile(path.join(source, 'CNAME'), path.join(output, 'CNAME')).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    }),
    fs.cp(path.join(source, 'src'), path.join(output, 'src'), { recursive: true }),
    fs.cp(path.join(source, 'soundfonts'), path.join(output, 'soundfonts'), { recursive: true }),
    fs.writeFile(path.join(output, '.nojekyll'), ''),
  ]);
  await writePlexPublicConfig(path.join(output, 'src/config/plex.json'), {
    apiBase: process.env.MIDIO_PLEX_PUBLIC_API_BASE || '',
  });
  await verifyRangeRuntime(source, output);
  return output;
}
