import { WebGLRenderer } from '../vendor/range/three-range.module.js';
import { createWorld } from './World.js';
import { createPlayback } from './Playback.js';

const $ = id => document.getElementById(id);
const canvas = $('world');
const evaluating = new URLSearchParams(location.search).get('evaluation') === '1';
const compact = matchMedia('(pointer:coarse)').matches && Math.min(screen.width,screen.height) < 1024;
const api = { ready:false, error:null };
if (evaluating) window.__landscape = api;
const preview = new AbortController();
const transport = document.querySelector('footer');

function error(message) {
  $('message').textContent = message;
  api.error = message;
  reveal();
}

let renderer, world, hideTimer, dirty = true, frames = 0, elapsed = 0, last = 0;
let quality = compact ? 0 : 2, recover = 0, previewing = true;
function sizing(profile, native = false) {
  const scale = native || profile === 2 ? 1 : Math.min(1,
    Math.sqrt((profile ? 2073600 : 921600)/(innerWidth*innerHeight*devicePixelRatio**2)));
  const w = Math.max(1,Math.floor(innerWidth * devicePixelRatio * scale));
  const h = Math.max(1,Math.floor(innerHeight * devicePixelRatio * scale));
  if (canvas.width !== w || canvas.height !== h) renderer.setSize(w,h,false);
}

function display(t) {
  const profile = $('quality').value === 'auto' ? quality : Number($('quality').value);
  sizing(profile);
  const weather = $('weather').value;
  world.draw(previewing ? 59 : t, { quality:profile, weather:previewing && weather === 'auto' ? 'golden' : weather, reducedMotion:$('motion').checked,
    reducedFlash:$('flash').checked });
  dirty = false;
}
function clock(s) {
  return Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
}
function reveal() {
  document.body.classList.remove('idle');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (player.playing() && $('settings').hidden && !document.activeElement?.matches(':focus-visible')) {
      document.body.classList.add('idle');
    }
  },3100);
}
function changed() {
  if (evaluating && player.playing()) return player.toggle();
  const active = player.playing();
  $('symbol').setAttribute('d',active ? 'M8 5v14m8-14v14' : 'M6 4v16l14-8z');
  $('play').setAttribute('aria-label',active ? 'Pause' : 'Play');
  dirty = true;
  reveal();
}
const player = createPlayback({
  folderInput:$('folderInput'),
  onError:error,
  onStatus(text) {
    if (text) { api.error = null; api.ready = false; }
    $('message').textContent = text;
  },
  onState:changed,
  async onTrack({ file,score,signal,index,count }) {
    preview.abort();
    const next = await createWorld(renderer,score,signal,compact && !evaluating);
    if (signal.aborted) { next.dispose(); return; }
    world?.dispose();
    world = next;
    previewing = false;
    document.body.classList.add('playing');
    $('intro').hidden = true;
    transport.hidden = false;
    $('track').textContent = file.name.replace(/\.[^.]+$/,'');
    $('count').textContent = count > 1 ? (index+1)+' / '+count : '';
    $('previous').hidden = $('next').hidden = count < 2;
    $('seek').max = score.duration;
    $('length').textContent = clock(score.duration);
    if (evaluating) {
      sizing(2,true);
      api.draw = world.draw;
      api.seed = score.seed;
      api.duration = score.duration;
    } else display(0);
    last = frames = elapsed = 0;
    api.ready = true;
  },
});
if (evaluating) player.volume(0);

function animate(now) {
  if (!world || document.hidden || (!dirty && !player.playing())) {
    last = 0;
  } else {
    const t = player.time();
    display(t);
    $('seek').value = t;
    $('clock').textContent = clock(t);
    if (last && now-last < 250 && $('quality').value === 'auto') {
      elapsed += now-last;
      if (++frames === 120) {
        if (elapsed > 2780) {
          quality = Math.max(0,quality-1);
          recover = 0;
        } else if (elapsed < 2110 && !compact && ++recover >= 6) {
          quality = Math.min(2,quality+1);
          recover = 0;
        }
        frames = elapsed = 0;
      }
    }
    last = now;
  }
  requestAnimationFrame(animate);
}
async function start() {
  if (!canvas.getContext('webgl2',{antialias:!compact,alpha:false,powerPreference:'high-performance'})) {
    throw new Error('WebGL 2 is unavailable. Enable hardware acceleration to run Landscape.');
  }
  renderer = new WebGLRenderer({canvas,context:canvas.getContext('webgl2'),alpha:false});
  renderer.info.autoReset = false;
  if (evaluating) return;
  requestAnimationFrame(animate);
  // A still, silent overlook. No audio graph exists until a user chooses music.
  const still = {seed:315,duration:240, echoAt:(_, out) => out.fill(0), at:() => ({
    spread:0,texture:0,basin:0,ridgeLeft:0,ridgeRight:0,skyline:0,
    energy:0,beat:0,phrase:0,attack:0,wind:0,storm:0,treble:0,bass:0,light:0,transition:0,bands:new Float32Array(16),
  })};
  const scene = await createWorld(renderer,still,preview.signal,compact);
  if (preview.signal.aborted) return scene.dispose();
  world = scene;
  display(0);
}
function settings(show) {
  $('settings').hidden = !show;
  $('prefs').setAttribute('aria-expanded',String(show));
  reveal();
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { error('Fullscreen is unavailable in this browser.'); }
}
for (const id of ['motion','flash','weather','quality']) {
  const node = $(id);
  const key = id === 'motion' ? 'smw:reducedMotion' : id === 'flash' ? 'smw:reducedFlash' : 'landscape:'+id;
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* private session */ }
  if (node.type === 'checkbox') node.checked = saved == null
    ? id === 'motion' && matchMedia('(prefers-reduced-motion:reduce)').matches : saved === '1';
  else if ([...node.options].some(o => o.value === saved)) node.value = saved;
  node.onchange = () => {
    try { localStorage.setItem(key,node.type === 'checkbox' ? Number(node.checked) : node.value); } catch { /* session only */ }
    dirty = true;
  };
}
$('fileInput').onchange = event => { player.load(event.target.files); event.target.value = ''; };
$('open').onclick = $('browse').onclick = () => $('fileInput').click();
$('folder').onclick = $('change').onclick = () => { settings(false); player.pickFolder(); };
$('play').onclick = player.toggle;
$('previous').onclick = player.prev;
$('next').onclick = player.next;
$('seek').oninput = () => player.seek(Number($('seek').value));
$('volume').oninput = () => player.volume(Number($('volume').value));
$('prefs').onclick = () => settings($('settings').hidden);
$('fullscreen').onclick = fullscreen;
$('fullscreen').hidden = !document.fullscreenEnabled;
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop',e => { e.preventDefault(); player.loadDrop(e.dataTransfer); });
window.addEventListener('resize',() => { dirty = true; });
window.addEventListener('pointermove',reveal);
window.addEventListener('pointerdown',e => {
  if (!e.target.closest('#prefs,#settings')) settings(false);
  reveal();
});
window.addEventListener('focusin',reveal);
window.addEventListener('keydown', e => {
  const wasIdle = document.body.classList.contains('idle');
  reveal();
  if (e.key === 'Escape') settings(false);
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('select,input')) return;
  if (e.key.toLowerCase() === 'f') fullscreen();
  if (e.code === 'Space' && !transport.hidden && (wasIdle || !e.target.matches('button:focus-visible'))) {
    e.preventDefault();
    if (!e.repeat) player.toggle();
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') player.seek(player.time() + (e.key === 'ArrowLeft' ? -5 : 5));
});
canvas.addEventListener('webglcontextrestored',() => { dirty = true; });
window.addEventListener('pagehide',event => {
  if (!event.persisted) { preview.abort(); player.dispose(); world?.dispose(); renderer?.dispose(); }
});
start().catch(e => { if (e.name !== 'AbortError') error(e.message); });
