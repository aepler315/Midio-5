// Build a portable, file://-safe release. Its only external input is music
// deliberately selected by the listener. Inline only the runtime graph.
import { build } from 'esbuild';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { stageSite } from './stage-site.mjs';

const repo = fileURLToPath(new URL('../',import.meta.url));
const root = await stageSite(repo,path.join(repo,'_site'));
const read = rel => fs.readFile(path.join(root,rel),'utf8');
const render = async (entry, plugins=[]) => {
  const result = await build({
    absWorkingDir:root,entryPoints:['src/landscape/'+entry],write:false,bundle:true,minify:true,
    format:'esm',platform:'browser',target:'es2022',plugins,
  });
  return result.outputFiles[0].text;
};
const workers = {};
for (const name of ['score','region']) workers[name] = await render(name+'.worker.js');
const assets = {};
for (const name of ['cc0-rock029','cc0-ground022','proc-canopy','proc-snow']) {
  const data = await fs.readFile(path.join(root,'src/assets/range/v2/textures/'+name+'.webp'));
  assets[name] = 'data:image/webp;base64,' + data.toString('base64');
}

const bundle = await render('App.js',[{
  name:'landscape-local-resources',
  setup(builder) {
    builder.onLoad({filter:/[\\/]landscape[\\/](Score|World|Terrain)\.js$/},async args => {
      let text = await fs.readFile(args.path,'utf8');
      // Self-contained worker scripts have no imports left. Classic workers
      // can run from a local Blob on file origins with no module fetch.
      text = text.replace(/new Worker\(new URL\('\.\/(score|region)\.worker\.js',\s*import\.meta\.url\),\s*\{\s*type:\s*'module'\s*\}\)/g,
        (_,name) => 'new Worker(landscapeWorkers.'+name+')');
      text = text.replace(/new URL\('\.\/(score|region)\.worker\.js',\s*import\.meta\.url\)/g,
        (_,name) => 'landscapeWorkers.'+name);
      text = text.replace(/new URL\('\.\.\/assets\/range\/v2\/textures\/' \+ name \+ '\.webp', import\.meta\.url\)/,
        'landscapeSurfaces[name]');
      if (text.includes('import.meta.url')) throw new Error('Unbundled URL in '+args.path);
      return { contents:text,loader:'js' };
    });
  },
}]);
// One URL per script re-used across the queue. Blob URLs are automatically
// released along with the document when its browsing context is discarded.
const program = `
const landscapeWorkers = Object.fromEntries(Object.entries(${JSON.stringify(workers)}).map(
  ([name,src])=>[name,URL.createObjectURL(new Blob([src],{type:'text/javascript'}))]));
const landscapeSurfaces = ${JSON.stringify(assets)};
${bundle}`;
const credits = await Promise.all(['LICENSE','src/vendor/range/LICENSE-three.txt']
  .map(name => fs.readFile(path.join(repo,name),'utf8')));
const html = (await read('index.html'))
  .replace('<link rel="stylesheet" href="./src/landscape/layout.css">','<style>'+await read('src/landscape/layout.css')+'</style>')
  .replace('<script type="module" src="./src/landscape/App.js"></script>',
    () => '<script type="module">'+program.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('</html>',() => '<!--\n'+credits.join('\n')+'\nAmbientCG Rock029 and Ground022 (CC0).\n-->\n</html>');
if (html.includes('src="./src/') || html.includes('href="./src/')) throw new Error('Offline entry is incomplete.');
const out = path.join(repo,'.smoke','MIDIO-Landscape.html');
await fs.mkdir(path.dirname(out),{recursive:true});
await fs.writeFile(out,html);
console.log(out);
