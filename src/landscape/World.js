import * as T from '../vendor/range/three-range.module.js';
import { mirrorCameraFor, mirrorSize, mirrorTextureMatrix } from '../world/alpine/WaterMirror.js';
import { clamp01, smoothstep } from '../utils/math.js';
import { createDirector } from './Director.js';
import { createSky } from './Sky.js';
import { createForest } from './Forest.js';
import { surfaceImages, createTerrain } from './Terrain.js';

function buildRegion(seed, size, signal) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const worker = new Worker(new URL('./region.worker.js',import.meta.url),{type:'module'});
    function finish(error, result) {
      worker.terminate();
      signal.removeEventListener('abort', abort);
      if (error) reject(error);
      else resolve(result);
    }
    function abort() { finish(signal.reason); }
    signal.addEventListener('abort',abort,{ once:true });
    worker.onerror = event => finish(new Error(event.message || 'Unable to generate terrain.'));
    worker.onmessage = event => finish(null,event.data);
    worker.postMessage({seed,size});
  });
}

const v = (x,y,z) => new T.Vector3(x,y,z);

function atmosphere(u, score, time, music, weather, reducedMotion, reducedFlash) {
  const { seed,duration } = score;
  const position = time / Math.max(duration,1);
  const phase = (seed % 137) * .04586;
  const phaseLight = Math.cos(phase + position * 2.83);
  let night = 1-smoothstep(-.79,-.19,phaseLight);
  let gold = 1-smoothstep(.11,.94,phaseLight);
  let storm = (.33 + .54 * ((seed%313)/313)) * music.storm;
  let mist = .055 + .32 * ((seed%277)/277) + storm*.28 + .12*(1-music.phrase);
  // Resolve more distant layers as a sustained arrangement fills out.
  mist *= 1 - .28 * clamp01(music.texture);
  if (weather !== 'auto') {
    night = Number(weather === 'night');
    gold = Number(weather === 'golden' || weather === 'mist');
    storm = weather === 'storm' ? .94 : .024;
    mist = weather === 'mist' ? .94 : weather === 'storm' ? .52 : .12;
  }
  const azimuth = (seed % 6283)/1000 + .46 * position - .19;
  const height = (.72-.49*gold) * (1-night) + .32*night + music.light*.043;
  u.uSun.value.set(Math.sin(azimuth),height,Math.cos(azimuth)).normalize();
  u.uHorizon.value.set(.77,.853,.925).lerp(v(.966,.738,.634),gold)
    .lerp(v(.16,.226,.37),night).lerp(v(.49,.56,.64),storm*.72);
  u.uZenith.value.set(.103,.361,.635).lerp(v(.244,.316,.596),gold)
    .lerp(v(.009,.019,.068),night).lerp(v(.113,.16,.226),storm*.84);
  u.uLight.value.set(.97,.944,.867).lerp(v(1.15,.753,.417),gold)
    .lerp(v(.38,.48,.66),night).multiplyScalar((1-.61*storm) * (.96 + music.phrase*.08));
  u.uTime.value = time;
  u.uStorm.value = clamp01(storm);
  u.uMist.value = clamp01(mist);
  u.uNight.value = night;
  u.uReducedMotion.value = Number(reducedMotion);
  for (const key of ['Energy','Beat','Attack','Treble','Bass','Wind','Transition','Phrase']) {
    const soft = reducedFlash && ['Beat','Attack','Treble','Energy','Transition'].includes(key);
    u['u'+key].value = music[key.toLowerCase()] * (soft ? .14 : 1);
  }
  const bands = u.uBands.value;
  for (let i=0; i<16; i++) bands[i] = music.bands[i] * (reducedFlash ? .14 : 1);
  const gain = (reducedFlash ? .14 : 1) * (reducedMotion ? .36 : 1);
  u.uLead.value.set(music.basin, music.ridgeLeft + music.ridgeRight, music.skyline).multiplyScalar(gain);
  u.uLean.value = (music.ridgeRight - music.ridgeLeft) * gain;
  score.echoAt(time, u.uEcho.value);
}

export async function createWorld(renderer, score, signal, compact) {
  const { seed, duration, at } = score;
  const [region,surfaces] = await Promise.all([buildRegion(seed,compact ? 769 : 1537,signal),surfaceImages()]);
  signal.throwIfAborted();
  const poseAt = createDirector(region,duration,at);
  const camera = new T.PerspectiveCamera(52,1,1,44000);
  const reflected = new T.PerspectiveCamera();
  const mirror = new T.WebGLRenderTarget(2,2);
  const scene = new T.Scene();
  const u = {};
  for (const [name,value] of Object.entries({
    uSun:v(),uLight:v(),uHorizon:v(),uZenith:v(),uEye:camera.position,uClip:-10000,
    uTime:0,uNight:0,uStorm:0,uMist:0,uWind:0,uEnergy:0,uBeat:0,uAttack:0,uPhrase:0,uTransition:0,
    uTreble:0,uBass:0,uSeed:(seed % 65521) / 661,uSnowline:region.snowline,uQuality:2,uReducedMotion:0,
    uBands:new Float32Array(16),uEcho:new Float32Array(16),uLead:v(),uLean:0,
    uExtent:region.extent,uSize:region.size,
    uMirror:mirror.texture,uReflection:new T.Matrix4(),uLevel:-10000,
  })) u[name] = { value };
  const sky = createSky(scene,u);
  const terrain = createTerrain(scene,region,u,surfaces);
  const forest = createForest(scene,region,u);

  function draw(time, {quality=2,reducedMotion=false,reducedFlash=false,weather='auto'}={}) {
    const pose = poseAt(time,reducedMotion);
    const music = at(time);
    const { width,height } = renderer.domElement;
    camera.aspect = width/height;
    camera.fov = pose.fov + Math.max(0,1-camera.aspect)*18;
    camera.position.set(pose.x,pose.y,pose.z);
    camera.lookAt(pose.lookX,pose.lookY,pose.lookZ);
    camera.rotateZ(pose.roll);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    u.uQuality.value = quality;
    atmosphere(u,score,time,music,weather,reducedMotion,reducedFlash);
    sky.update(camera);
    forest.update(camera);
    const level = terrain.update(camera);
    u.uLevel.value = -10000;
    renderer.info.reset();
    if (level !== null && quality > 0) {
      const size = mirrorSize(width,height,quality === 2 ? .5 : .30);
      mirror.setSize(size.width,size.height);
      mirrorCameraFor(T,camera,level,reflected);
      mirrorTextureMatrix(T,reflected,u.uReflection.value);
      u.uClip.value = level + .35;
      terrain.update(reflected,true);
      renderer.setRenderTarget(mirror);
      renderer.render(scene,reflected);
      renderer.setRenderTarget(null);
      u.uLevel.value = level;
      u.uClip.value = -10000;
      terrain.update(camera);
    }
    renderer.render(scene,camera);
    const { calls,triangles,points } = renderer.info.render;
    const stats = {calls,triangles,points,...renderer.info.memory,width,height,level,night:u.uNight.value,storm:u.uStorm.value};
    return {pose, music, stats, quality, reducedMotion, reducedFlash};
  }
  return { draw, dispose() {
    sky.dispose();
    forest.dispose();
    terrain.dispose();
    mirror.dispose();
  }};
}
