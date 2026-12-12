import * as T from '../vendor/range/three-range.module.js';
import { hash2 } from '../utils/math.js';
import { atmosphereGLSL, forestDensity } from './Air.js';

// Each stand can be evicted without losing its identity. A cell's jitters,
// habitat test and traits never depend on camera motion or traversal order.
const SPACING = 7.5, CELLS = 48, TILE = SPACING * CELLS;
const DISTANCE = [960, 1560, 2280];
const unit = n => n / 4294967296;
const clamp = x => Math.min(1, Math.max(0, x));
const FIELD = 128;

// One 64 KiB moving window of real tree roots. High and low height bytes
// follow the terrain's 1/8 m units. Store the jitter within each 7.5 m cell
// in two nibbles so the shadow doesn't move when the window advances.
function shadowField(stands, map, origin, eye, quality) {
  const data = map.image.data;
  data.fill(0);
  origin.set(Math.floor(eye.x / SPACING) - FIELD / 2, Math.floor(eye.z / SPACING) - FIELD / 2);
  for (const mesh of stands.values()) {
    if (!mesh || mesh.geometry.boundingBox.distanceToPoint(eye) > 860) continue;
    const { aRoot, aTree } = mesh.geometry.attributes;
    const roots = aRoot.array, traits = aTree.array;
    for (let i = 0; i < roots.length; i += 4) {
      const u = roots[i] / SPACING - origin.x, v = roots[i + 2] / SPACING - origin.y;
      if (u < 0 || v < 0 || u >= FIELD || v >= FIELD) continue;
      const density = clamp((Math.min(1, .48 + .28 * quality) + .01 - traits[i + 3]) / .08);
      const h = Math.round((roots[i + 1] + 1024) * 8);
      const k = 4 * (Math.floor(u) + FIELD * Math.floor(v));
      data[k] = Math.floor(u % 1 * 16) + Math.floor(v % 1 * 16) * 16;
      data[k + 1] = Math.round(roots[i + 3] * 8 * density * density * (3 - 2 * density));
      data[k + 2] = h >> 8;
      data[k + 3] = h & 255;
    }
  }
  map.needsUpdate = true;
}

// Short contact shadows. Sample the four closest candidate cells around
// an up-light offset. The light's horizontal component stretches a tapered
// footprint down-sun. Elevation compensates for steep banks.
export const treeShadowGLSL = /* glsl */ `
  uniform sampler2D uTreeMap;
  uniform vec2 uTreeOrigin;
  float treeShadow(vec3 p) {
    float d = distance(p, uEye);
    if (uQuality < .5 || d >= 392.) return 0.;
    vec2 point = p.xz / ${SPACING} - uTreeOrigin;
    vec2 q = point + uSun.xz * .48;
    vec2 corner = floor(q - .5);
    vec2 castDir = -uSun.xz / max(.54, uSun.y);
    float shade = 0.;
    for (int i = 0; i < 4; ++i) {
      vec2 cell = corner + vec2(float(i % 2), float(i / 2));
      vec4 field = textureLod(uTreeMap, (cell + .5) / ${FIELD}., 0.) * 255.;
      float h = field.g * .125;
      float jitter = floor(field.r + .5);
      vec2 root = cell + (vec2(mod(jitter, 16.), floor(jitter / 16.)) + .5) / 16.;
      vec2 delta = (point - root) * ${SPACING};
      float above = p.y - (dot(field.ba, vec2(32., .125)) - 1024.);
      float s = clamp(dot(delta, castDir) / max(dot(castDir, castDir), .01), 0., h * .67);
      float r = max(.01, .24 * h - .18 * max(s + above, 0.));
      float directional = 1. - smoothstep(.36, 1.33, length(delta - castDir * s) / r);
      float contact = 1. - smoothstep(0., max(.01, .33 * h), length(delta));
      float weight = 1. - smoothstep(.53, 1., length(cell + .5 - q));
      shade = max(shade, max(contact, directional * .82) * weight * smoothstep(.1, 3., h));
    }
    return shade * (1. - smoothstep(268., 392., d));
  }
`;

// Regrowth and clearings span several cells. Interpolate across the stand
// boundaries, including when a stand straddles two independently built tiles.
function maturity(x, z, seed) {
  const a = x / 77, b = z / 77, i = Math.floor(a), j = Math.floor(b);
  const u = a - i, v = b - j;
  return unit((1 - v) * ((1 - u) * hash2(i, j, seed) + u * hash2(i + 1, j, seed))
    + v * ((1 - u) * hash2(i, j + 1, seed) + u * hash2(i + 1, j + 1, seed)));
}

// An offline texture isn't needed. Rasterise eight crown profiles once,
// including the small gaps between sprays. Red holds foliage brightness,
// green marks the wood, and alpha mipmaps integrate the silhouette.
let crowns;
function crownAtlas() {
  const w = 128, h = 256, width = w * 8;
  const pixels = new Uint8Array(width * h * 4);
  for (let kind = 0; kind < 8; ++kind) {
    let n = 0;
    const rand = () => unit(hash2(n++, kind, 295));
    const dab = (x, y, r, light, bark = 0) => {
      for (let row = Math.max(1, Math.floor(y - r)); row <= Math.min(h - 2, y + r); row++) {
        const dx = Math.sqrt(Math.max(0, r * r - (row - y) ** 2));
        for (let px = Math.max(1, Math.ceil(x - dx)); px <= Math.min(w - 2, x + dx); px++) {
          const i = (row * width + kind * w + px) * 4;
          pixels[i] = clamp(light) * 255;
          pixels[i + 1] = bark;
          pixels[i + 3] = 255;
        }
      }
    };
    const stem = y => 64 + 1.6 * Math.sin(y / 54 + kind);
    for (let y = 0; y < 253; y++) dab(stem(y), y, 3 - y / 120, .48, 255);
    if (kind >= 6) {
      // Streamside broadleaf: irregular forked boughs, clumps of leaves.
      for (let j = 0; j < 32; j++) {
        const y = 94 + 138 * rand();
        const x = (rand() - .5) * 88 * Math.sqrt(1 - ((y - 161) / 75) ** 2);
        const joint = y * .51;
        for (let k = joint; k < y; k++) dab(stem(joint) + x * (k - joint) / (y - joint), k, 1.3, .45, 255);
        for (let k = 0; k < 100; k++) {
          const d = rand() ** .5, a = rand() * 6.283;
          const top = Math.sin(a) * d;
          dab(64 + x + 16 * d * Math.cos(a), y + top * 20, 1 + rand() * 4, .38 + .29 * rand() + .26 * top);
        }
      }
    } else {
      // Pine, spruce and subalpine fir. Off-axis drooping sprays fork into
      // progressively shorter, brighter needles near their tips.
      const base = [72, 85, 28, 18, 38, 35][kind];
      for (let j = 0; j < 115; j++) {
        const t = j / 115, y = base + (250 - base) * t + rand() * 7;
        const span = 56 * (1 - t) ** (kind < 2 ? .46 : .77) * (.3 + rand() * .8);
        const sag = (kind < 2 ? -3 : 4 + 16 * rand()) * (1 - t);
        const side = j % 2 ? 1 : -1, shade = .2 + rand() * .4;
        for (let k = 0; k < span; k++) {
          const s = k / span, top = y - sag * s + 4 * s * s;
          const twig = (1 - s * .6) * (4 + 10 * rand()) * (1 - .68 * t);
          const lean = rand() - .44;
          for (let m = -2; m < twig; m++)
            dab(stem(y) + side * (k + m * (.8 + rand() * .45)), top + m * lean * 2 + rand() * 3,
              .74 + rand() * 1.1, shade + .24 * s + .15 * rand() + .06 * m / twig);
        }
      }
    }
  }
  return pixels;
}

// One tile, one instanced draw. Tree roots use the same pair of triangles
// as the land mesh, including beside cut banks where bilinear sampling
// would otherwise leave a trunk hanging in the air.
function makeStand(region, tx, tz, material) {
  const { ground, water, moisture, rock, size, extent, snowline, seed } = region;
  const step = extent / (size - 1);
  const roots = [], traits = [];
  let minY = Infinity, maxY = -Infinity;
  for (let iz = tz * CELLS; iz < (tz + 1) * CELLS; iz++) {
    for (let ix = tx * CELLS; ix < (tx + 1) * CELLS; ix++) {
      const x = (ix + .05 + .9 * unit(hash2(ix, iz, seed))) * SPACING;
      const z = (iz + .05 + .9 * unit(hash2(ix, iz, seed + 1))) * SPACING;
      const u = (x + extent / 2) / step, v = (z + extent / 2) / step;
      if (u < 0 || v < 0 || u >= size - 1 || v >= size - 1) continue;
      let a = u % 1, b = v % 1;
      const dir = a + b > 1 ? -1 : 1;
      let i = Math.floor(v) * size + Math.floor(u);
      if (dir < 0) { i += size + 1; a = 1 - a; b = 1 - b; }
      const j = i + dir, k = i + dir * size;
      const dx = ground[j] - ground[i], dz = ground[k] - ground[i];
      const y = ground[i] + a * dx + b * dz;
      const bank = y - ((1 - a - b) * water[i] + a * water[j] + b * water[k]);
      if (bank < .8 || y > snowline) continue;

      const slope = 1 - step / Math.sqrt(step * step + dx * dx + dz * dz);
      const wet = (1 - a - b) * moisture[i] + a * moisture[j] + b * moisture[k];
      const stone = (1 - a - b) * rock[i] + a * rock[j] + b * rock[k];
      const habitat = forestDensity(y, slope, wet, stone, snowline);
      if (habitat <= 0) continue;
      const age = maturity(x, z, seed + 19);
      const cover = habitat * clamp(4.6 * age - .54);
      const keep = unit(hash2(ix, iz, seed + 2));
      if (cover <= keep) continue;

      const id = unit(hash2(ix, iz, seed + 3));
      const low = clamp((snowline - 360 - y) / 650);
      const broad = unit(hash2(ix, iz, seed + 4)) < low * (bank < 6 ? .6 : .28 * clamp((wet - .63) * 3));
      const species = broad ? 6 : low < .48 || age < .31 ? 4 : wet + .48 * id < .82 ? 0 : 2;
      const vigor = (.62 + .38 * low) * (1 - slope * .52) * (.88 + .12 * wet) * clamp(.54 + .81 * age);
      const height = (10 + 19 * unit(hash2(ix, iz, seed + 5))) * vigor * (broad ? .74 : 1);
      const width = height * ((broad ? .63 : species === 4 ? .31 : .4) + id * .1);
      roots.push(x, y, z, height);
      traits.push(width, species + (unit(hash2(ix, iz, seed + 6)) < .5 ? 0 : 1), id, keep / cover);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y + height);
    }
  }
  if (!roots.length) return null;
  const geo = new T.InstancedBufferGeometry();
  const vertices = [], indices = [];
  // The primary silhouette persists across LODs. Two extra intersecting
  // sprays open near the eye, preserving volume in close, oblique passes.
  for (let plane = 0; plane < 3; plane++) {
    const i = plane * 4;
    vertices.push(-.5, 0, plane, .5, 0, plane, -.5, 1, plane, .5, 1, plane);
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
  }
  geo.setIndex(indices);
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('aRoot', new T.InstancedBufferAttribute(new Float32Array(roots), 4));
  geo.setAttribute('aTree', new T.InstancedBufferAttribute(new Float32Array(traits), 4));
  geo.instanceCount = roots.length / 4;
  geo.boundingBox = new T.Box3(new T.Vector3(tx * TILE - 20, minY - 10, tz * TILE - 20),
    new T.Vector3((tx + 1) * TILE + 20, maxY + 5, (tz + 1) * TILE + 20));
  geo.boundingSphere = geo.boundingBox.getBoundingSphere(new T.Sphere());
  const mesh = new T.Mesh(geo, material);
  mesh.name = 'Forest';
  return mesh;
}

const vertexShader = /* glsl */ `
  #define FOREST_PASS
  ${atmosphereGLSL}
  attribute vec4 aRoot, aTree;
  uniform float uForestRange;
  uniform vec3 uForestEye;
  varying vec2 vTreeUV;
  varying vec3 vTreeLight;
  varying float vHeight, vDetail;
  void main() {
    vec3 root = aRoot.xyz;
    float dist = distance(root, uForestEye);
    float layer = position.z;
    float detail = 1.0 - smoothstep(155.0, 350.0, dist);
    float keep = min(1.0, 0.48 + 0.28 * uQuality);
    // Each tree has its own soft fade band. Tile insertion and eviction
    // both happen outside the last band, including on the mirror pass.
    float end = uForestRange * (1.0 - .29 * aTree.w);
    float scale = (1.0 - smoothstep(.73 * end, end, dist))
      * (1.0 - smoothstep(keep - .07, keep + .01, aTree.w));
    if (scale < .01 || (layer > .5 && detail < .01)) {
      gl_Position = vec4(2., 2., 2., 1.);
      return;
    }
    float h = aRoot.w * scale, w = aTree.x * (.25 + .75 * scale);
    float id = aTree.z, kind = aTree.y, y = position.y;
    vec3 toward = normalize(cameraPosition - root);
    vec3 right = normalize(vec3(toward.z + .00001, 0., -toward.x));
    vec3 up = vec3(0., 1., 0.);
    vec3 axis = right;
    if (layer > .5) {
      float yaw = 6.283 * id + layer * 1.571;
      axis = vec3(cos(yaw), 0., sin(yaw));
      w *= detail * .91;
    }
    // At a high viewing angle the primary crown tilts about its centre to
    // present the crown footprint instead of vanishing edge-on.
    float over = layer < .5 ? smoothstep(.68, 1., abs(toward.y)) : 0.;
    vec3 upright = mix(up, cross(toward, right) * .56, over);
    vec3 p = root + (.57 * up + (y - .57) * upright) * h + axis * position.x * w;
    p.y -= .56 + smoothstep(800., 1650., dist) * 3.7;
    float wave = dot(root.xz, vec2(.034, .009)) - uTime * 1.5;
    float gust = (.5 + .5 * sin(wave)) * uWind + uBeat * .14 + uAttack * .065;
    float lean = .006 * sin(uTime * 2.2 + id * 32.) + .036 * gust;
    p.xz += vec2(.042 * sin(id * 24.), .047 * cos(id * 11.)) * h * y;
    p.xz += vec2(1., .31) * h * y * lean * (1. - .88 * uReducedMotion);
    vHeight = p.y;
    vTreeUV = vec2((kind + .5 + position.x * .97) / 8., .005 + .99 * y);
    vDetail = detail;

    float broad = step(5.5, kind);
    vec3 foliage = mix(vec3(.109,.179,.133), vec3(.199,.241,.116), broad);
    if (kind < 1.5) foliage *= vec3(1.17, 1.04, .93);
    if (kind > 3.5 && kind < 5.5) foliage *= vec3(.81, .95, 1.08);
    foliage *= .72 + .55 * fract(id * 3.711);
    float back = pow(max(0., dot(-uSun, toward)), 3.);
    float diffuse = max(0., dot(uSun, normalize(axis * position.x + .42 * toward + .34 * up)));
    float direct = (.15 + diffuse * 1.23 + .7 * back) * sunlight(root + up * h * .75);
    vec3 fill = mix(vec3(.45,.53,.68), vec3(.17,.24,.37), uNight) * (1. - .24 * uStorm);
    vec3 lit = foliage * (fill + direct * uLight) * (.36 + 1.0 * y + gust * .08);
    vTreeLight = aerial(lit + resonance(root) * (.27 + .42 * y), p);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uCrowns;
  uniform float uClip;
  varying vec2 vTreeUV;
  varying vec3 vTreeLight;
  varying float vHeight, vDetail;
  void main() {
    vec4 leaf = texture2D(uCrowns, vTreeUV);
    if (vHeight < uClip || leaf.a < mix(.32, .48, vDetail)) discard;
    vec2 pigment = leaf.rg / leaf.a;
    vec3 tint = mix(vec3(1.), vec3(1.18,.79,.67), pigment.g);
    float shade = 1. + (pigment.r - .58) * (.32 + .61 * vDetail);
    gl_FragColor = vec4(vTreeLight * shade * tint, 1.);
  }
`;

export function createForest(scene, region, uniforms) {
  crowns ??= crownAtlas();
  const atlas = new T.DataTexture(crowns, 1024, 256);
  atlas.magFilter = T.LinearFilter;
  atlas.minFilter = T.LinearMipmapLinearFilter;
  atlas.generateMipmaps = true;
  atlas.needsUpdate = true;
  const map = new T.DataTexture(new Uint8Array(FIELD * FIELD * 4), FIELD, FIELD);
  const origin = new T.Vector2();
  uniforms.uTreeMap = { value: map };
  uniforms.uTreeOrigin = { value: origin };
  const eye = new T.Vector3(), range = { value: 0 };
  const material = new T.ShaderMaterial({
    vertexShader, fragmentShader, side: T.DoubleSide,
    uniforms: { ...uniforms, uCrowns: { value: atlas }, uForestEye: { value: eye }, uForestRange: range },
  });
  const stands = new Map(), last = new T.Vector3(Infinity, 0, Infinity);
  const release = mesh => {
    if (!mesh) return;
    scene.remove(mesh);
    mesh.geometry.dispose();
  };
  function update(camera) {
    eye.copy(camera.position);
    const radius = DISTANCE[Math.round(uniforms.uQuality.value)];
    // Reserve one update interval of motion beyond the fade, then evict.
    if (range.value === radius && eye.distanceToSquared(last) < 40 * 40) return;
    range.value = radius;
    last.copy(eye);
    const bound = radius + 48;
    const active = new Set();
    for (let tz = Math.floor((eye.z - bound) / TILE); tz <= Math.floor((eye.z + bound) / TILE); tz++) {
      for (let tx = Math.floor((eye.x - bound) / TILE); tx <= Math.floor((eye.x + bound) / TILE); tx++) {
        const dx = Math.max(0, Math.abs((tx + .5) * TILE - eye.x) - TILE / 2);
        const dz = Math.max(0, Math.abs((tz + .5) * TILE - eye.z) - TILE / 2);
        if (dx * dx + dz * dz > bound * bound) continue;
        const key = tx + ':' + tz;
        active.add(key);
        if (!stands.has(key)) {
          const mesh = makeStand(region, tx, tz, material);
          stands.set(key, mesh);
          if (mesh) scene.add(mesh);
        }
        const mesh = stands.get(key);
        if (!mesh) continue;
        const d = mesh.geometry.boundingBox.distanceToPoint(eye);
        mesh.visible = d < bound;
        mesh.geometry.setDrawRange(0, d < 400 ? 18 : 6);
      }
    }
    for (const [key, mesh] of stands) if (!active.has(key)) {
      release(mesh);
      stands.delete(key);
    }
    if (uniforms.uQuality.value >= .5) shadowField(stands, map, origin, eye, uniforms.uQuality.value);
  }
  function dispose() {
    stands.forEach(release);
    stands.clear();
    atlas.dispose();
    map.dispose();
    material.dispose();
  }
  return { update, dispose };
}
