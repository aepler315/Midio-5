// Blue-hour rainforest plate. The Range keeps its real ridge shapes; this
// module is the hour of day, the forest on the near slopes, the wet shore,
// and the two wireframe figures who stand in it: a cyan stellated star and
// a smaller rose fox.
import { hexLerp, hexToRgb } from '../../utils/color.js';

const HOUR = ['#07101c', '#1e3358', '#e2ac7e'];

/** Pull one sky stop toward blue hour. Index 0 is zenith, 2 is the horizon. */
export function gradeSkyStop(hex, index, amount = 0.62) {
  const i = Math.max(0, Math.min(2, index | 0));
  return hexLerp(hex, HOUR[i], amount);
}

export function alpineWireHex(layerKey) {
  return layerKey === 'L2' || layerKey === 'massif' ? '#9aefff' : '#8aa399';
}

export const ALPINE_HORIZON_HEX = '#c8fbff';

function hash01(n) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function tetraEdges(offset) {
  const edges = [];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) edges.push([offset + i, offset + j]);
  }
  return edges;
}

// Stella octangula (two tetrahedra) plus six axis spikes tied to the cube
// corners they face. At playback size it reads as the cyan star: a bloom of
// diamonds around a bright core, not a flat asterisk.
function buildCyanStar() {
  const verts = [
    [1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1],
    [-1, -1, -1], [-1, 1, 1], [1, -1, 1], [1, 1, -1],
  ];
  const edges = [...tetraEdges(0), ...tetraEdges(4)];
  const axes = [
    [1.65, 0, 0], [-1.65, 0, 0],
    [0, 1.65, 0], [0, -1.65, 0],
    [0, 0, 1.65], [0, 0, -1.65],
  ];
  const base = verts.length;
  axes.forEach((axis, i) => {
    verts.push(axis);
    for (let c = 0; c < 8; c++) {
      const dot = verts[c][0] * axis[0] + verts[c][1] * axis[1] + verts[c][2] * axis[2];
      if (dot > 0.9) edges.push([base + i, c]);
    }
  });
  return { verts, edges };
}

// Low-poly fox, nose along +X, ears along +Y. Edges are the silhouette a
// viewer can name: snout, ears, chest, haunches, four legs, a tail.
function buildRoseFox() {
  const verts = [
    [1.25, 0.02, 0],
    [0.58, 0.34, 0],
    [0.72, -0.2, 0],
    [0.18, 0.26, 0],
    [0.08, 0.78, -0.16],
    [0.1, 0.78, 0.18],
    [0.22, 0.08, -0.3],
    [0.22, 0.08, 0.3],
    [-0.08, -0.02, 0],
    [-0.62, 0.12, 0],
    [-1.2, 0.46, 0.22],
    [0.08, -0.08, -0.24],
    [0.08, -0.08, 0.24],
    [-0.48, 0.02, -0.22],
    [-0.48, 0.02, 0.22],
    [0.36, -0.78, -0.18],
    [0.28, -0.78, 0.2],
    [-0.32, -0.78, -0.18],
    [-0.58, -0.78, 0.18],
    [0.64, 0.16, 0.16],
  ];
  const edges = [
    [0, 1], [0, 2], [1, 2],
    [1, 3], [2, 8], [3, 8],
    [3, 4], [3, 5], [4, 6], [5, 7], [6, 7],
    [6, 11], [7, 12], [8, 11], [8, 12], [8, 9],
    [9, 13], [9, 14], [9, 10],
    [11, 15], [12, 16], [13, 17], [14, 18],
    [11, 13], [12, 14],
    [1, 19],
  ];
  return { verts, edges };
}

export const CYAN_STAR = buildCyanStar();
export const ROSE_FOX = buildRoseFox();

/** Orthographic-plus-perspective projection. +Y in the mesh is up on screen. */
export function projectFigure(verts, rotX, rotY) {
  const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
  const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
  return verts.map(([x, y, z]) => {
    const y1 = y * cosX - z * sinX;
    const z1 = y * sinX + z * cosX;
    const x2 = x * cosY + z1 * sinY;
    const z2 = -x * sinY + z1 * cosY;
    const p = 2.15 / (2.8 + z2);
    return { x: x2 * p, y: -y1 * p, z: z2 };
  });
}

function strokeEdges(ctx, points, edges) {
  ctx.beginPath();
  for (const [a, b] of edges) {
    const p = points[a], q = points[b];
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
  }
  ctx.stroke();
}

function paintWire(ctx, points, edges, { glow, core, alpha, width }) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = glow;
  ctx.globalAlpha = alpha * 0.45;
  ctx.lineWidth = width * 3.4;
  strokeEdges(ctx, points, edges);
  ctx.strokeStyle = core;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  strokeEdges(ctx, points, edges);
  ctx.restore();
}

function paintFigure(ctx, mesh, x, y, scale, rotX, rotY, style) {
  const points = projectFigure(mesh.verts, rotX, rotY).map((p) => ({
    x: x + p.x * scale,
    y: y + p.y * scale,
    z: p.z,
  }));
  paintWire(ctx, points, mesh.edges, style);
}

function paintSparks(ctx, x, y, scale, timeMs, color) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const a = timeMs * 0.0012 + i * 1.27;
    const r = scale * (1.05 + 0.28 * Math.sin(a * 1.6 + i));
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a * 1.25) * r * 0.62;
    ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(a * 2.4));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * The duo. `cyan` and `rose` are {x, y, scale, kick?}. Y is the figure's
 * center. A reflection is mirrored across a line just under the feet.
 */
export function drawBlueHourDuo(ctx, { cyan, rose, timeMs = 0, reducedFlash = false } = {}) {
  const spin = (reducedFlash ? 0.00012 : 0.00038) * timeMs;
  const drawOne = (who) => {
    if (!who) return;
    const { x, y, scale } = who;
    if (!(scale > 0)) return;
    const mesh = who.mesh;
    const kick = who.kick || 0;
    const rotX = who.rotX + kick * 0.35;
    const rotY = who.rotY + spin * who.spin;
    const style = { glow: who.glow, core: who.core, alpha: who.alpha, width: who.width };
    paintFigure(ctx, mesh, x, y, scale, rotX, rotY, style);
    if (!reducedFlash && who.sparks) paintSparks(ctx, x, y, scale, timeMs, who.glow);
    const water = y + scale * 0.72;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - scale * 1.8, water, scale * 3.6, scale * 1.4);
    ctx.clip();
    ctx.translate(0, water);
    ctx.scale(1, -0.55);
    ctx.translate(0, -water);
    ctx.globalAlpha = 0.42;
    paintFigure(ctx, mesh, x, y, scale, rotX, rotY, { ...style, alpha: style.alpha * 0.7 });
    ctx.restore();
  };
  drawOne(cyan && {
    mesh: CYAN_STAR,
    x: cyan.x, y: cyan.y, scale: cyan.scale,
    rotX: 0.55, rotY: 0.4, spin: 1, kick: cyan.kick || 0,
    glow: 'rgba(80, 230, 255, 0.9)', core: '#f4feff',
    alpha: 0.95, width: Math.max(1.1, cyan.scale * 0.018),
    sparks: true,
  });
  drawOne(rose && {
    mesh: ROSE_FOX,
    x: rose.x, y: rose.y, scale: rose.scale,
    rotX: 0.15, rotY: -0.7, spin: 0.35, kick: 0,
    glow: 'rgba(255, 96, 132, 0.95)', core: '#ffd0dc',
    alpha: 1, width: Math.max(1.25, rose.scale * 0.028),
    sparks: false,
  });
}

export function drawBlueHourHorizon(ctx, width, height) {
  const g = ctx.createLinearGradient(0, height * 0.16, 0, height * 0.5);
  g.addColorStop(0, 'rgba(8, 12, 24, 0)');
  g.addColorStop(0.35, 'rgba(232, 156, 102, 0.55)');
  g.addColorStop(0.7, 'rgba(90, 120, 150, 0.22)');
  g.addColorStop(1, 'rgba(8, 14, 22, 0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height * 0.52);
  ctx.restore();
}

/** Turn a gray ridge stack toward conifer and snow without repainting the profiles. */
export function drawBlueHourGrade(ctx, width, height, groundY) {
  const top = height * 0.36;
  const bottom = Math.max(top, groundY);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#5f8a7c';
  ctx.fillRect(0, top, width, bottom - top);
  ctx.restore();
}

export function drawSnowLine(ctx, pts) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(240, 246, 252, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();
  ctx.restore();
}

/** A full moon parked in the upper left, the blue-hour one. */
export function drawScenicMoon(ctx, width, height) {
  const cx = width * 0.145;
  const cy = height * 0.125;
  const r = Math.min(width, height) * 0.046;
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 3.4);
  halo.addColorStop(0, 'rgba(255, 238, 214, 0.62)');
  halo.addColorStop(0.28, 'rgba(186, 206, 224, 0.16)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 3.4, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  body.addColorStop(0, '#fffdf8');
  body.addColorStop(1, '#d5d0c6');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(168, 164, 156, 0.45)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy + r * 0.12, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + r * 0.22, cy - r * 0.18, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawValleyMist(ctx, width, height, groundY, tSec = 0) {
  ctx.save();
  const bands = [
    { y: groundY * 0.72, ry: height * 0.055, a: 0.22 },
    { y: groundY * 0.84, ry: height * 0.07, a: 0.3 },
    { y: groundY * 0.94, ry: height * 0.05, a: 0.2 },
  ];
  for (let i = 0; i < bands.length; i++) {
    const b = bands[i];
    for (let k = 0; k < 3; k++) {
      const drift = Math.sin(tSec * 0.06 + i + k) * width * 0.02;
      const cx = ((k + 0.5) / 3) * width + drift;
      const g = ctx.createRadialGradient(cx, b.y, 0, cx, b.y, width * 0.26);
      g.addColorStop(0, `rgba(198, 214, 222, ${b.a})`);
      g.addColorStop(1, 'rgba(198, 214, 222, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, b.y, width * 0.26, b.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Spruce marks planted on a crest polyline. Positions come from x, so the
 *  stand scrolls with the ridge instead of shimmering. */
export function drawConiferSlope(ctx, pts, { scale = 1, alpha = 0.9 } = {}) {
  if (!pts || pts.length < 2 || alpha <= 0) return 0;
  ctx.save();
  ctx.fillStyle = '#10241c';
  ctx.globalAlpha = alpha;
  let next = -Infinity;
  let n = 0;
  for (const p of pts) {
    if (p.x < next) continue;
    const hsh = hash01(Math.round(p.x));
    next = p.x + 14 + hsh * 12;
    const h = (9 + hsh * 14) * scale;
    const w = h * 0.32;
    const root = p.y + h * 0.15;
    ctx.beginPath();
    ctx.moveTo(p.x, root - h);
    ctx.lineTo(p.x - w, root - h * 0.35);
    ctx.lineTo(p.x + w * 0.15, root - h * 0.42);
    ctx.lineTo(p.x + w, root);
    ctx.lineTo(p.x - w * 0.2, root);
    ctx.closePath();
    ctx.fill();
    n++;
  }
  ctx.restore();
  return n;
}

export function drawBlueHourShore(ctx, width, height, groundY) {
  const y = groundY ?? height * 0.86;
  ctx.save();
  const water = ctx.createLinearGradient(0, y - 6, 0, height);
  water.addColorStop(0, 'rgba(16, 32, 42, 0)');
  water.addColorStop(0.18, 'rgba(18, 40, 52, 0.45)');
  water.addColorStop(1, 'rgba(6, 12, 16, 0.78)');
  ctx.fillStyle = water;
  ctx.fillRect(0, y - 6, width, height - (y - 6));

  ctx.fillStyle = '#1c262c';
  const shelves = [
    [0.02, 0.22, 18], [0.18, 0.16, 10], [0.62, 0.2, 16], [0.8, 0.18, 22],
  ];
  for (const [u, w, lift] of shelves) {
    const x0 = u * width;
    const x1 = x0 + w * width;
    ctx.beginPath();
    ctx.moveTo(x0, height);
    ctx.lineTo(x0 + 8, y + lift);
    ctx.lineTo(x1 - 10, y + lift * 0.4);
    ctx.lineTo(x1, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(70, 92, 78, 0.35)';
  ctx.fillRect(width * 0.2, y + 4, width * 0.08, 3);
  ctx.fillRect(width * 0.7, y + 8, width * 0.06, 2);

  drawEdgePines(ctx, width, height, y);
  ctx.restore();
}

function drawEdgePines(ctx, width, height, groundY) {
  ctx.fillStyle = '#07110e';
  const plant = (x, h) => {
    ctx.beginPath();
    ctx.moveTo(x, groundY - h);
    ctx.lineTo(x - h * 0.28, height);
    ctx.lineTo(x + h * 0.28, height);
    ctx.closePath();
    ctx.fill();
  };
  plant(width * 0.04, height * 0.34);
  plant(width * 0.09, height * 0.22);
  plant(width * 0.95, height * 0.3);
  plant(width * 0.88, height * 0.18);
}

const FAR_PEAKS = [
  [0, 0.5], [0.04, 0.44], [0.07, 0.36], [0.1, 0.42], [0.14, 0.3],
  [0.18, 0.4], [0.23, 0.33], [0.28, 0.26], [0.33, 0.38], [0.39, 0.3],
  [0.44, 0.22], [0.49, 0.34], [0.55, 0.27], [0.6, 0.18], [0.66, 0.28],
  [0.72, 0.16], [0.77, 0.24], [0.83, 0.32], [0.9, 0.26], [0.95, 0.38], [1, 0.46],
];
const MID_FOREST = [
  [0, 0.62], [0.08, 0.54], [0.16, 0.58], [0.24, 0.5], [0.34, 0.56],
  [0.44, 0.48], [0.54, 0.55], [0.66, 0.46], [0.76, 0.52], [0.88, 0.5], [1, 0.58],
];
const NEAR_HILLS = [
  [0, 0.74], [0.12, 0.64], [0.24, 0.7], [0.4, 0.62], [0.55, 0.68],
  [0.72, 0.6], [0.86, 0.66], [1, 0.7],
];

function fillRidge(ctx, width, height, samples, color, floorFrac) {
  ctx.beginPath();
  samples.forEach((p, i) => {
    const x = p[0] * width;
    const y = p[1] * height;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(width, height * floorFrac);
  ctx.lineTo(0, height * floorFrac);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

/** The still plate behind the title: sky, moon, three ridges, mist, shore.
 *  The live Range uses the same hour on top of its real profiles. */
export function drawBlueHourTitle(ctx, width, height, tSec = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, HOUR[0]);
  sky.addColorStop(0.2, '#1a3058');
  sky.addColorStop(0.34, HOUR[2]);
  sky.addColorStop(0.5, '#2c4258');
  sky.addColorStop(1, '#0c1614');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  drawScenicMoon(ctx, width, height);
  fillRidge(ctx, width, height, FAR_PEAKS, '#6e8298', 0.78);
  ctx.save();
  ctx.strokeStyle = '#e7eef6';
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  FAR_PEAKS.forEach((p, i) => {
    const x = p[0] * width;
    const y = p[1] * height;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.strokeStyle = ALPINE_HORIZON_HEX;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
  fillRidge(ctx, width, height, MID_FOREST, '#1a332c', 0.86);
  const midPts = MID_FOREST.map((p) => ({ x: p[0] * width, y: p[1] * height }));
  drawConiferSlope(ctx, midPts, { scale: 2.2, alpha: 0.95 });
  fillRidge(ctx, width, height, NEAR_HILLS, '#12241e', 0.96);
  const nearPts = NEAR_HILLS.map((p) => ({ x: p[0] * width, y: p[1] * height }));
  drawConiferSlope(ctx, nearPts, { scale: 2.8, alpha: 0.9 });
  drawValleyMist(ctx, width, height, height * 0.78, tSec);
  drawBlueHourShore(ctx, width, height, height * 0.8);
}

export function skyLooksBlueHour(hex) {
  const { r, b } = hexToRgb(hex);
  return b > r && b > 20;
}
