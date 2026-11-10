// Range v2 forest instances on the GPU (Task 10): near conifers as small
// instanced meshes, the middle distance as instanced camera-facing
// silhouettes, and beyond that the canopy texture inside the terrain
// shader. Roots move with the shared musical deformation (DEFORM_GLSL);
// wind is a pure function of heard time and each tree's id, so pause holds
// and seeks reconstruct. Each kick also sends a gust front across the
// frame: crowns bend and catch light as it passes (gustAt). Light, sky
// fill and aerial perspective match the terrain so trees sit in the same
// air.
import { STORM_GLSL } from './RangeStorm.js';
import { DEFORM_GLSL, gustUniforms } from './TerrainMaterial.js';
import { GUST_FRONTS, GUST_SWEEP_SEC } from './Gust.js';

import { MIST_GLSL } from './RangeAtmosphere.js';
import { ACTOR_GLSL, actorUniforms } from './ActorsGL.js';

const GUST_ATTACK_SEC = 0.7;
const GUST_DECAY_SEC = 2.4;
/** Crown lean at a full gust, as a fraction of tree height. */
const GUST_LEAN = 0.08;
/** Crown brightening at a full gust: needles turning their pale sides up. */
const GUST_SHEEN = 0.05;
const GUST_SHEEN_DECAY_SEC = 1.0;
/** Crown lean away from Broshi as he passes, as a fraction of height. */
const PARTING_LEAN = 0.2;

export const TREE_COMMON = /* glsl */`
  ${DEFORM_GLSL}
  uniform float uTime;
  // Gust fronts in flight: seconds since each front's kick, its strength,
  // and its way across the frame (+1 left to right, -1 right to left).
  uniform float uGustAge[${GUST_FRONTS}];
  uniform float uGustAmp[${GUST_FRONTS}];
  uniform float uGustDir[${GUST_FRONTS}];
  uniform float uForestKeep;
  uniform vec3 uCameraPos;
  // Broshi passing: xz, radius (m), amount. Crowns lean away and show
  // their pale sides, as in a gust.
  uniform vec4 uParting;
  in vec3 iPos;
  in vec2 iSize;   // height, width (metres)
  in vec2 iVar;    // variant, id 0..1
  out vec3 vWorld;
  out vec2 vLocal;  // x across (-.5...5), y up (0..1)
  out float vVar;
  out float vId;
  out float vGust;
  vec3 rootOf() { vec3 r = iPos; r.y += deformAt(iPos); return r; }
  bool hiddenByGlacier() {
    vec3 ice = glacierAt(iPos);
    return ice.x > 0.5 || iVar.y > ice.z;
  }
  // A gust front's envelope where it has reached: a quick rise, then a
  // settle over decay seconds (the shape of ridgeKickEnv).
  float gustEnv(float age, float decay) {
    if (age < 0.0) return 0.0;
    return age < ${GUST_ATTACK_SEC.toFixed(3)} ? age / ${GUST_ATTACK_SEC.toFixed(3)} : exp(-(age - ${GUST_ATTACK_SEC.toFixed(3)}) / decay);
  }
  // How the passing fronts press on this tree: x the signed lean (slow
  // settle, along each front's way), y the sheen (only the front itself,
  // so it reads as a moving band). A front sweeps across the frame in
  // GUST_SWEEP_SEC, so where a tree stands on screen, not how far away it
  // is, decides when it arrives.
  vec2 gustAt() {
    vec4 c = projectionMatrix * viewMatrix * vec4(iPos, 1.0);
    float sx = clamp(c.x / max(c.w, 1e-3), -1.2, 1.2);
    float lean = 0.0, sheen = 0.0;
    for (int i = 0; i < ${GUST_FRONTS}; i++) {
      float age = uGustAge[i] - ((sx * uGustDir[i]) * 0.5 + 0.5) * ${GUST_SWEEP_SEC.toFixed(3)} - iVar.y * 0.06;
      lean += uGustDir[i] * gustEnv(age, ${GUST_DECAY_SEC.toFixed(3)}) * uGustAmp[i];
      sheen = max(sheen, gustEnv(age, ${GUST_SHEEN_DECAY_SEC.toFixed(3)}) * uGustAmp[i]);
    }
    return vec2(clamp(lean, -1.0, 1.0), sheen);
  }
  vec2 windAt(float y01) {
    float ph = iVar.y * 6.2831;
    float s = sin(uTime * 0.65 + ph) * 0.6 + sin(uTime * 1.45 + ph * 1.7) * 0.25;
    vec2 sway = vec2(s, s * 0.4) * 0.012;
    // The gust leans crowns the way the front travels (camera right in xz).
    vec2 gust = gustAt();
    vec2 away = iPos.xz - uParting.xy;
    float dAway = length(away);
    float part = uParting.w * (1.0 - smoothstep(uParting.z * 0.3, uParting.z, dAway));
    vGust = max(gust.y, part * 0.8);
    vec2 lean = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0]) + 1e-5) * gust.x * ${GUST_LEAN.toFixed(3)};
    lean += away / max(dAway, 1.0) * part * ${PARTING_LEAN.toFixed(3)};
    return (sway + lean) * iSize.x * y01 * y01;
  }
`;

const MESH_VERT = /* glsl */`
  invariant gl_Position;
  ${TREE_COMMON}
  out vec3 vNormal;
  void main() {
    vec3 root = rootOf();
    float y01 = position.y;
    vec2 w = windAt(y01);
    vec3 p = root + vec3(position.x * iSize.y + w.x, position.y * iSize.x, position.z * iSize.y + w.y);
    vWorld = p;
    vLocal = vec2(position.x, position.y);
    vVar = iVar.x; vId = iVar.y;
    vNormal = normalize(vec3(normal.x / iSize.y, normal.y / iSize.x, normal.z / iSize.y));
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    // Quality thinning: a stable subset by each tree's own id.
    if (iVar.y > uForestKeep || hiddenByGlacier()) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

const BOARD_VERT = /* glsl */`
  invariant gl_Position;
  ${TREE_COMMON}
  out vec3 vRight;
  out vec3 vToCam;
  out vec2 vSize;
  uniform vec2 uViewportPx;
  void main() {
    vec3 root = rootOf();
    vec3 toCam = uCameraPos - root;
    toCam.y = 0.0;
    toCam = normalize(toCam);
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), toCam));
    float y01 = position.y;
    vec2 w = windAt(y01);
    vec3 centre = root + vec3(w.x, position.y * iSize.x, w.y);
    vec4 clip = projectionMatrix * viewMatrix * vec4(centre, 1.0);
    float widthPx = iSize.y * projectionMatrix[1][1] * .5 * uViewportPx.y / max(clip.w, .001);
    // Reserve half a pixel on each side for filtered silhouette coverage.
    // A two-pixel minimum alone clips that support around two-pixel crowns.
    float grow = max(2.0, widthPx + 1.0) / max(widthPx, .001);
    vec3 p = centre + right * position.x * iSize.y * grow;
    vWorld = p;
    vLocal = vec2(position.x * grow, position.y);
    vSize = iSize;
    vVar = iVar.x; vId = iVar.y;
    vRight = right; vToCam = toCam;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    if (iVar.y > uForestKeep || hiddenByGlacier()) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

const SHADE = /* glsl */`
  uniform vec3 uLightDir;
  uniform vec3 uLightColor;
  uniform vec3 uSkyZenith;
  uniform vec3 uSkyHorizon;
  uniform vec3 uAirColor;
  uniform float uAirDensity;
  uniform float uAirHeightFalloff;
  uniform float uAmbientScale;
  uniform float uSolarTransmission;
  uniform float uExposure;
  uniform vec3 pForestNear;
  uniform vec3 pForestFar;
  uniform float uDiag;
  uniform vec4 uNarrative;
  uniform vec4 uStorm;
  uniform mat4 uViewProj;
  uniform float uTime;
  in float vGust;
  ${ACTOR_GLSL}
  ${MIST_GLSL}
  ${STORM_GLSL}
  vec3 tonemap(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
  vec4 shadeTree(vec3 n, vec3 world, float core) {
    float dist = length(world - uCameraPos);
    vec3 base = mix(pForestNear, pForestFar, smoothstep(1500.0, 12000.0, dist));
    base *= 0.8 + 0.4 * fract(vVar * 0.37 + vId * 3.1) ;
    #ifdef BOARD_CROWN
      vec3 tint = vVar < .5 ? vec3(1.04, 1.02, .94) : vVar < 1.5 ? vec3(.95, 1.01, 1.06) : vVar < 2.5 ? vec3(.94, .94, .98) : vec3(.98, 1.01, .96);
      base *= tint * mix(.65, 1.0, smoothstep(.1, .85, vLocal.y)) * mix(1.0, .78, core);
    #else
      base *= mix(0.55, 1.0, core);
    #endif
    // Tips catch the sky: crowns read against the forest behind them.
    #ifdef BOARD_CROWN
      base *= 1.0 + .12 * smoothstep(.55, .95, vLocal.y);
    #else
      base *= 1.0 + 0.5 * smoothstep(0.55, 0.95, vLocal.y);
    #endif
    float wrap = 0.3;
    float key = max((dot(n, uLightDir) + wrap) / (1.0 + wrap), 0.0);
    vec3 hemi = mix(uSkyHorizon * 0.55, uSkyZenith, 0.5 + 0.5 * n.y) * uAmbientScale;
    vec3 lit = base * (hemi * (0.55 + 0.45 * core) + uLightColor * key);
    lit += base * actorLight(world, n);
    float giantShade = broshiShadow(world);
    lit *= 1.0 - giantShade * .78;
    // As the storm breaks, the same sunlit swathes as the ground beneath.
    float opening = stormOpening(world);
    lit *= 1.0 - uStorm.z * (1.0 - opening) * 0.5;
    lit += base * uLightColor * key * uStorm.z * opening * 0.85;
    // Thin crown edges transmit a solar backlight. Both real conifers and
    // alpha-tested silhouettes use their own normal/core with this shared
    // response; key radiance already contains visibility exactly once.
    vec3 toViewer = normalize(uCameraPos - world);
    float backlight = pow(max(dot(-uLightDir, toViewer), 0.0), 2.0);
    float backface = max(-dot(n, uLightDir), 0.0);
    float crown = smoothstep(0.15, 0.8, vLocal.y);
    float thin = mix(0.35, 1.0, 1.0 - core);
    lit += base * uLightColor * (uSolarTransmission * backlight * backface * crown * thin);
    // A passing gust turns the crowns' pale sides up to the sky and key
    // light. Added rather than scaled, so it reads at night too.
    lit += (uSkyHorizon * uAmbientScale * 0.5 + uLightColor * 0.5) * (${GUST_SHEEN.toFixed(3)} * vGust * crown);
    float heightTerm = exp(-max(0.0, world.y - uCameraPos.y * 0.25) * uAirHeightFalloff);
    float air = 1.0 - exp(-dist * uAirDensity * (0.35 + 0.65 * heightTerm));
    vec3 color = mix(tonemap(lit * uExposure), mistColorAt(uCameraPos, world), mistAmount(uCameraPos, world));
    color = mix(color, uAirColor, clamp(air, 0.0, 0.96));
    color = mix(color, rainColor(), rainVeil(world, dist) * 0.8);
    if (uDiag > 0.5) return vec4(1.0, 0.0, 1.0, 1.0);
    color = mix(uSkyHorizon, color, uNarrative.z);
    // As on the ground: his shadow dims the haze in front of the trees too.
    color *= 1.0 - giantShade * (.5 + .3 * clamp(air, 0.0, 1.0));
    return vec4(pow(max(color, 0.0), vec3(1.0 / 2.2)), 1.0);
  }
`;

const MESH_FRAG = /* glsl */`
  precision highp float;
  uniform vec3 uCameraPos;
  in vec3 vWorld; in vec2 vLocal; in float vVar; in float vId; in vec3 vNormal;
  out vec4 outColor;
  ${SHADE}
  void main() {
    float core = clamp(0.35 + vLocal.y * 0.8, 0.0, 1.0);
    outColor = shadeTree(normalize(vNormal), vWorld, core);
    #ifdef FOREST_DEBUG
      outColor = vec4(1.0, 0.0, 0.0, 1.0);
    #endif
  }
`;

// Half crown width in tree-height units; JS reference mirrors the GPU profile.
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function crownHalfWidth(species, v, id, side) {
  if (v < 0 || v >= 1) return 0;
  const base = species === 0 ? .46 + .06 * id : species === 2 ? .015 : .08;
  const ratio = [ .30, .38, .265, .425 ][species] * (.97 + .03 * id);
  const q = Math.max(0, (v - base) / (1 - base));
  const phase = id * 7 + (side < 0 ? .37 : .03), tiers = 6 + Math.floor(id * 4);
  const t = (v * tiers + phase) % 1, tooth = smooth(0, .15, t) * Math.sqrt(1 - t);
  const rag = 1 + .045 * Math.sin(v * 80 + id * 40 + side * 2.3);
  const crown = ratio * .5 * smooth(base - .015, base + .025, v) * Math.pow(1 - q, .8) * (.87 + .13 * tooth) * rag;
  const leader = .0025 * smooth(.85, .94, v) * Math.max(0, (1 - v) / .06);
  return Math.max(crown, leader);
}

export const CROWN_GLSL = /* glsl */`
  float crownBase(float species, float id) { return species < .5 ? .46 + .06 * id : species > 1.5 && species < 2.5 ? .015 : .08; }
  float crownRatio(float species) { return species < .5 ? .30 : species < 1.5 ? .38 : species < 2.5 ? .265 : .425; }
  float crownHalfWidthFiltered(float species, float v, float id, float side, float dv) {
    float base = crownBase(species, id);
    float q = clamp((v - base) / (1.0 - base), 0.0, 1.0);
    float phase = id * 7.0 + (side < 0.0 ? .37 : .03), tiers = 6.0 + floor(id * 4.0);
    float t = fract(v * tiers + phase);
    // Each detail loses contrast before its own period becomes sub-pixel.
    float teeth = 1.0 - smoothstep(.25, .5, dv * tiers);
    float fine = 1.0 - smoothstep(.25, .5, dv * 80.0 / 6.283185);
    float tooth = smoothstep(0.0, .15, t) * sqrt(1.0 - t);
    float rag = 1.0 + .045 * sin(v * 80.0 + id * 40.0 + side * 2.3) * fine;
    float crown = crownRatio(species) * (.97 + .03 * id) * .5 * smoothstep(base - .015, base + .025, v)
      * pow(1.0 - q, .8) * mix(.935, .87 + .13 * tooth, teeth) * rag;
    float leader = .0025 * smoothstep(.85, .94, v) * max(0.0, (1.0 - v) / .06);
    return max(crown, leader);
  }
  float crownHalfWidth(float species, float v, float id, float side) {
    return crownHalfWidthFiltered(species, v, id, side, 0.0);
  }
`;

const SILHOUETTE = /* glsl */`
  ${CROWN_GLSL}
  float treeCoverage(vec2 l, out float core, out float side) {
    float dv = fwidth(l.y), fw = max(fwidth(l.x), .000001);
    // Preserve placed dimensions here; elevation/proportion traits are Phase 2.
    float scale = 1.0 / crownRatio(vVar);
    float left = crownHalfWidthFiltered(vVar, l.y, vId, -1.0, dv) * scale;
    float right = crownHalfWidthFiltered(vVar, l.y, vId, 1.0, dv) * scale;
    // A physical bole, especially below the lodgepole's high crown.
    float bole = (.12 + .14 * vId) / max(vSize.y, .001)
      * (1.0 - smoothstep(crownBase(vVar, vId), crownBase(vVar, vId) + .035, l.y));
    left = max(left, bole); right = max(right, bole);
    float hw = l.x < 0.0 ? left : right;
    float sd = min(left + l.x, right - l.x);
    float edge = clamp(.5 + sd / max(fwidth(sd), .000001), 0.0, 1.0);
    float overlap = clamp((min(l.x + .5 * fw, right) - max(l.x - .5 * fw, -left)) / fw, 0.0, 1.0);
    float widthPx = (left + right) / fw;
    float resolved = smoothstep(2.0, 4.0, widthPx);
    // An unresolved pixel sees the crown's mean, not a flashing flank normal.
    core = mix(.5, clamp(1.0 - abs(l.x) / max(hw, .001), 0.0, 1.0), resolved);
    side = clamp(l.x / max(hw, .001), -1.0, 1.0) * resolved;
    return mix(overlap, edge, resolved);
  }
`;

const BOARD_FRAG = /* glsl */`
  precision highp float;
  uniform vec3 uCameraPos;
  in vec3 vWorld; in vec2 vLocal; in float vVar; in float vId; in vec3 vRight; in vec3 vToCam; in vec2 vSize;
  out vec4 outColor;
  ${SHADE}
  ${SILHOUETTE}
  void main() {
    float core, side;
    float cov = treeCoverage(vLocal, core, side);
    #ifdef FOREST_BLEND
      if (cov < 1.0 / 255.0) discard;
    #else
      if (cov < .5) discard;
      cov = 1.0;
    #endif
    float tilt = vVar < .5 ? .25 : vVar < 1.5 ? .4 : vVar < 2.5 ? .25 : .5;
    vec3 n = normalize(vRight * side + vec3(0.0, tilt, 0.0) + vToCam * sqrt(max(0.0, 1.0 - side * side)));
    vec3 color = shadeTree(n, vWorld, core).rgb;
    #ifdef FOREST_DEBUG
      color = vec3(0.0, 0.0, 1.0);
    #endif
    outColor = vec4(color * cov, cov);
  }
`;

const BOARD_DEPTH_FRAG = /* glsl */`
  precision highp float;
  in vec3 vWorld; in vec2 vLocal; in float vVar; in float vId; in vec3 vRight; in vec3 vToCam; in vec2 vSize;
  out vec4 outColor;
  ${SILHOUETTE}
  void main() { float core, side; if (treeCoverage(vLocal, core, side) < .5) discard; outColor = vec4(0.0); }
`;
const MESH_DEPTH_FRAG = /* glsl */`
  precision highp float;
  out vec4 outColor;
  void main() { outColor = vec4(0.0); }
`;

/** Unit conifer: trunk plus stacked cones, height 1, base width 1. */
export function coniferGeometry(THREE, { sides = 7, tiers = 4 } = {}) {
  const pos = [], nor = [];
  const ring = (y, r) => Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
  const tri = (a, b, c, na, nb, nc) => { pos.push(...a, ...b, ...c); nor.push(...na, ...nb, ...nc); };
  // Trunk.
  const t0 = ring(0, 0.05), t1 = ring(0.2, 0.04);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const n0 = [t0[i][0], 0, t0[i][2]], n1 = [t0[j][0], 0, t0[j][2]];
    tri(t0[i], t1[i], t1[j], n0, n0, n1); tri(t0[i], t1[j], t0[j], n0, n1, n1);
  }
  for (let k = 0; k < tiers; k++) {
    const y0 = 0.12 + k * (0.78 / tiers), y1 = Math.min(1, y0 + 0.42);
    const r = 0.5 * (1 - k / (tiers + 0.6));
    const base = ring(y0, r), apex = [0, y1, 0];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      const n = (p) => { const l = Math.hypot(p[0], r * 0.6, p[2]); return [p[0] / l, (r * 0.6) / l, p[2] / l]; };
      tri(base[i], apex, base[j], n(base[i]), [0, 1, 0], n(base[j]));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return geo;
}

export function billboardGeometry(THREE) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  return geo;
}

/** Instanced geometry for a subset of placed trees. */
function instanced(THREE, base, instances, stride, indices) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  for (const [k, v] of Object.entries(base.attributes)) geo.setAttribute(k, v);
  const n = indices.length;
  const p = new Float32Array(n * 3), s = new Float32Array(n * 2), v = new Float32Array(n * 2);
  indices.forEach((i, k) => {
    const o = i * stride;
    p[k * 3] = instances[o]; p[k * 3 + 1] = instances[o + 1]; p[k * 3 + 2] = instances[o + 2];
    s[k * 2] = instances[o + 3]; s[k * 2 + 1] = instances[o + 4];
    v[k * 2] = instances[o + 5]; v[k * 2 + 1] = instances[o + 6];
  });
  geo.setAttribute('iPos', new THREE.InstancedBufferAttribute(p, 3));
  geo.setAttribute('iSize', new THREE.InstancedBufferAttribute(s, 2));
  geo.setAttribute('iVar', new THREE.InstancedBufferAttribute(v, 2));
  geo.instanceCount = n;
  return { geo, bytes: p.byteLength + s.byteLength + v.byteLength };
}

/**
 * Forest objects per band. `uniforms` are the terrain's (shared light,
 * air, deformation, palette); forest adds uTime (heard seconds, for wind),
 * uGustAge/uGustAmp/uGustDir (the kicks' gust fronts)
 * and uForestKeep (the quality rung's stable fraction, applied per id in
 * the vertex shader, so a rung change never rebuilds the forest).
 * Returns { byBand: { far: [...Mesh], mid, near }, depth: [...Mesh],
 * depthByBand: { far, mid, near } (depth meshes per band), bytes, counts, dispose }.
 */
export function createForest(THREE, placed, uniforms, { partitioned = true, forestDebug = false } = {}) {
  const u = { ...uniforms, uTime: uniforms.uTime || { value: 0 }, uForestKeep: uniforms.uForestKeep || { value: 1 },
    uStorm: uniforms.uStorm || { value: new THREE.Vector4() }, uRainShift: uniforms.uRainShift || { value: 0 },
    uViewProj: uniforms.uViewProj || { value: new THREE.Matrix4() },
    uViewportPx: uniforms.uViewportPx || { value: new THREE.Vector2(1, 1) },
    ...(uniforms.uGustAge ? {} : gustUniforms()), ...(uniforms.uActorPos ? {} : actorUniforms(THREE)) };
  const mat = (vert, frag, depth = false) => {
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vert, fragmentShader: frag, uniforms: u });
    if (forestDebug && !depth) m.defines.FOREST_DEBUG = 1;
    if (depth) m.colorWrite = false;
    else if (partitioned) { m.depthFunc = THREE.LessEqualDepth; m.depthWrite = false; }
    return m;
  };
  const materials = {
    mesh: mat(MESH_VERT, MESH_FRAG), meshDepth: mat(MESH_VERT, MESH_DEPTH_FRAG, true),
    board: mat(BOARD_VERT, BOARD_FRAG), boardDepth: mat(BOARD_VERT, BOARD_DEPTH_FRAG, true),
  };
  materials.board.defines.BOARD_CROWN = 1;
  if (partitioned) {
    const m = materials.board; m.defines.FOREST_BLEND = 1;
    m.transparent = true; m.premultipliedAlpha = true; m.blending = THREE.CustomBlending;
    m.blendEquation = m.blendEquationAlpha = THREE.AddEquation;
    m.blendSrc = m.blendSrcAlpha = THREE.OneFactor;
    m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  }
  materials.board.side = THREE.DoubleSide; materials.boardDepth.side = THREE.DoubleSide;
  const baseMesh = coniferGeometry(THREE), baseBoard = billboardGeometry(THREE);
  const byBand = { far: [], mid: [], near: [] }, depth = [], depthByBand = { far: [], mid: [], near: [] }, geos = [];
  const bandName = ['far', 'mid', 'near'];
  let bytes = 0;
  const counts = { mesh: 0, billboard: 0 };
  for (const [kind, data, base, colorMat, depthMat] of [
    ['mesh', placed.mesh, baseMesh, materials.mesh, materials.meshDepth],
    ['billboard', placed.billboard, baseBoard, materials.board, materials.boardDepth],
  ]) {
    const kept = Array.from({ length: data.length / placed.stride }, (_, i) => i);
    for (let b = 0; b < 3; b++) {
      const idx = kept.filter((i) => data[i * placed.stride + 7] === b);
      if (!idx.length) continue;
      const { geo, bytes: nb } = instanced(THREE, base, data, placed.stride, idx);
      geos.push(geo);
      bytes += nb;
      counts[kind] += idx.length;
      const m = new THREE.Mesh(geo, colorMat); m.frustumCulled = false;
      if (kind === 'billboard' && partitioned) { m.renderOrder = 1; m.layers.set(1); }
      const d = new THREE.Mesh(geo, depthMat); d.frustumCulled = false;
      if (kind === 'billboard' && partitioned) d.layers.set(2);
      byBand[bandName[b]].push(m);
      depth.push(d);
      // A second depth mesh (same geometry and material) for the band's own
      // depth scene: a mesh has one parent scene.
      const db = new THREE.Mesh(geo, depthMat); db.frustumCulled = false;
      if (kind === 'billboard' && partitioned) db.layers.set(2);
      depthByBand[bandName[b]].push(db);
    }
  }
  return {
    byBand, depth, depthByBand, bytes, counts, uniforms: u,
    dispose: () => { for (const g of geos) g.dispose(); baseMesh.dispose(); baseBoard.dispose(); for (const m of Object.values(materials)) m.dispose(); },
  };
}
