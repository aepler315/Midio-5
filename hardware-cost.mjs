import fs from 'node:fs/promises'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const root=path.resolve(process.argv[2]), output=path.resolve(process.argv[3]);
const mod=rel=>import(pathToFileURL(path.join(root,rel)).href);
const {chromium}=await import('file://wsl.localhost/Ubuntu/home/aepler315/midio-tree-cycle-fix/node_modules/playwright/index.mjs');
const {snapshotSource,serveSnapshot}=await mod('tools/lib/visual-evaluation-server.mjs');
const {openEvaluationSong}=await mod('tools/lib/visual-evaluation-browser.mjs');
const snapshot=await snapshotSource(root), server=await serveSnapshot(snapshot);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--ignore-gpu-blocklist']});
const report={source:snapshot.digest,errors:[],warnings:[],rows:[]};
try{
 const start=performance.now();
 const loaded=await openEvaluationSong(browser,{url:server.url,audioPath:'\\\\wsl.localhost\\Ubuntu\\home\\aepler315\\midio-tree-cycle-fix\\.smoke\\tree-baseline-02\\contrast\\audio.wav',settings:{width:1280,height:720,seed:315,quality:0,view:'teton-jackson-lake'},diagnostics:{...report,loadedFiles:new Set()}});
 report.preparationMs=performance.now()-start; report.environment=loaded.environment;
 report.rows=await loaded.page.evaluate(async()=>{
  const smw=window.__SMW, {rangeUserCamera}=await import('/src/world/alpine/RangeCamera.js');
  smw.sim.userCameraEnabled=true; rangeUserCamera.current={fx:.64,rx:0,uy:0}; rangeUserCamera.target={...rangeUserCamera.current};
  const result=[];
  for(const quality of [0,6]){
   smw.perf.setFixtureLevel(quality); const times=[];
   for(let i=0;i<70;i++){
    const timeMs=(quality?17000:12000)+i*1000/30, start=performance.now();
    smw.renderExportFrame(timeMs,{beforeDraw:()=>{smw.sim.biomes.currentBlend={from:'CONIFER',to:'CONIFER',t:1,travel:false};}});
    smw.sim.biomes.rangePresentation.scene.renderer.getContext().finish();
    if(i>=10)times.push(performance.now()-start);
   }
   times.sort((a,b)=>a-b);const p=smw.sim.biomes.rangePresentation;
   result.push({quality,medianMs:times[Math.floor(times.length*.5)],p95Ms:times[Math.floor(times.length*.95)],samples:times,trees:p.scene.prepared.get(p.viewId).forest.counts,residency:p.residency.snapshot()});
  }
  return result;
 });
 await loaded.context.close();
}finally{await browser.close();await server.close();await fs.writeFile(output,JSON.stringify(report,null,2));}
console.log(JSON.stringify({preparationMs:report.preparationMs,environment:report.environment,rows:report.rows.map(({quality,medianMs,p95Ms,trees})=>({quality,medianMs,p95Ms,trees}))}));