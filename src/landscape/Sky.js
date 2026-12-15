import * as T from '../vendor/range/three-range.module.js';

// One 1 MiB tile. R/G are adjacent 3D lattice slices, B/A are two scales of
// periodic fractal noise. The same B channel controls cloud cover, incident
// light on the ground and where distant rain falls.
function weatherTile() {
  const side = 512;
  const data = new Uint8Array(side * side * 4);
  let v = 0x303fba27;
  for (let i = 0; i < data.length; i += 4) {
    v ^= v << 13;
    v ^= v >>> 17;
    v ^= v << 5;
    data[i] = v >>> 24;
  }
  const at = (x, y) => data[4 * ((x & 511) + (y & 511) * 512)];
  function octave(x, y, period) {
    const a = x & -period, b = y & -period;
    let s = (x - a) / period, t = (y - b) / period;
    s *= s * (3 - 2 * s);
    t *= t * (3 - 2 * t);
    return ((1 - s) * at(a, b) + s * at(a + period, b)) * (1 - t)
      + ((1 - s) * at(a, b + period) + s * at(a + period, b + period)) * t;
  }
  for (let y = 0, i = 0; y < side; y++) {
    for (let x = 0; x < side; x++, i += 4) {
      data[i + 1] = at(x + 71, y + 113);
      const fine = .52 * octave(x, y, 8) + .27 * octave(x, y, 4)
        + .14 * octave(x, y, 2) + .07 * at(x, y);
      data[i + 2] = .45 * octave(x, y, 64) + .28 * octave(x, y, 32)
        + .15 * octave(x, y, 16) + .12 * fine;
      data[i + 3] = fine;
    }
  }
  const texture = new T.DataTexture(data, side, side);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// Mid-deck projection for the inexpensive shadow lookup on terrain and trees.
// Gusts perturb a bounded offset. Multiplying song time by instantaneous wind
// would teleport clouds on every beat and get worse on long recordings.
export const CLOUD_GLSL = /* glsl */`
  uniform sampler2D uSkyNoise;
  float skyClock() { return uTime * (1.0 - .74 * uReducedMotion); }
  float cloudBase() { return 3210.0 - 1090.0 * uStorm; }
  vec2 cloudUv(vec2 p) {
    float t = skyClock();
    vec2 drift = vec2(11.0, 3.8) * t + vec2(38.0, -27.0) * sin(t * .095 + uSeed)
      + vec2(19.0, 7.0) * uWind;
    return (p - drift) / 30900.0 + vec2(.079, .173) * uSeed;
  }
  float cloudShadow(vec3 world) {
    float height = cloudBase() + 520.0 - world.y;
    vec2 uv = cloudUv(world.xz + uSun.xz * max(height, 0.0) / max(.085, uSun.y));
    float bank = textureLod(uSkyNoise, uv, 0.).b;
    return smoothstep(.52, .76, bank + .25 * uStorm)
      * smoothstep(-630.0, 450.0, height);
  }
`;

// Perspective rays take camera roll, lens and the off-axis mirrored projection
// directly from Three. Render after opaque geometry, so depth can reject land.
const SKY_VERTEX = /* glsl */`
  varying vec3 vRay;
  void main() {
    vec2 ray = (position.xy + projectionMatrix[2].xy)
      / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
    vRay = vec3(ray, -1.) * mat3(viewMatrix);
    gl_Position = vec4(position.xy, 1., 1.);
  }
`;

const SKY_FRAGMENT = /* glsl */`
  uniform vec3 uHorizon, uZenith, uSun, uLight;
  uniform float uTime, uSeed, uWind, uStorm, uNight, uQuality, uReducedMotion;
  uniform float uPhrase, uTransition, uTreble, uEnergy;
  uniform vec3 uLead;
  varying vec3 vRay;
  ${CLOUD_GLSL}
  float volume(vec3 p) {
    vec3 cell = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    vec2 uv = (cell.xz + f.xz + vec2(71., 113.) * cell.y + .5) / 512.;
    vec2 pair = textureLod(uSkyNoise, uv, 0.).rg;
    return mix(pair.x, pair.y, f.y);
  }

  // World-space star fields use angular point-spread widths like the old
  // Firmament. Integer cell counts keep both sides of the meridian identical.
  vec3 stars(vec2 lonLat, vec2 cells, float pixel, float tint) {
    vec2 p = lonLat * cells;
    vec2 index = floor(p);
    // Use only the white-noise lanes. B/A would correlate neighbouring
    // magnitudes, revealing the sampling grid as blocks of dotted lines.
    vec2 hash = texture2D(uSkyNoise, (index + floor(uSeed * 103.) + .5) / 512.).rg;
    vec2 props = texture2D(uSkyNoise, (index + floor(uSeed * 103.) + 133.5) / 512.).rg;
    vec2 off = fract(p) - (.11 + .78 * hash);
    float luminous = pow(props.x, 9.0);
    float radius = max(.00030, pixel * .75) * cells.y * .31831;
    float r2 = dot(off, off) / (radius * radius);
    float flicker = 1. + (.08 + .12 * uTreble) * sin(skyClock() * 1.1 + hash.r * 38.);
    float intensity = (.22 + luminous * 1.2) * exp(-1.35 * r2)
      + luminous * .14 * exp(-.11 * r2);
    return mix(vec3(.62, .83, 1.), vec3(1., .82, .67), tint * hash.g)
      * intensity * flicker * smoothstep(.70, .86, props.y);
  }

  // Two familiar asterisms carry the faint angular tracery of #186. The
  // stars stay visible between phrases. Clouds mask stars and lines together.
  float asterism(vec2 p, float pixel, bool dipper) {
    if (abs(p.x) > .19 || abs(p.y) > .095) return 0.;
    vec2 group[8];
    int n = dipper ? 8 : 5;
    if (dipper) {
      group[0] = vec2(-.164, .030);
      group[1] = vec2(-.102, .061);
      group[2] = vec2(-.054, .052);
      group[3] = vec2( .005, .031);
      group[4] = vec2( .028,-.046);
      group[5] = vec2( .127,-.051);
      group[6] = vec2( .152, .033);
      group[7] = group[3];
    } else {
      group[0] = vec2(-.128, .036);
      group[1] = vec2(-.071,-.033);
      group[2] = vec2( .012, .008);
      group[3] = vec2( .071,-.056);
      group[4] = vec2( .126, .044);
    }
    float points = 1., edges = 1.;
    for (int i = 0; i < 8; ++i) {
      if (i >= n) break;
      vec2 d = p - group[i];
      points = min(points, dot(d, d));
      if (i + 1 < n) {
        vec2 axis = group[i + 1] - group[i];
        d -= axis * clamp(dot(d, axis) / dot(axis, axis), 0., 1.);
        edges = min(edges, dot(d, d));
      }
    }
    float aa = max(.00066, pixel);
    float core = exp(-points / (aa * aa)) + .17 * exp(-points * 46000.);
    float line = exp(-edges * 1.77 / (aa * aa));
    return core + line * (.02 + .17 * smoothstep(.42, .91, uPhrase));
  }

  vec3 nightSky(vec3 ray, float pixel) {
    float t = skyClock();
    float angle = atan(ray.x, -ray.z);
    float h = asin(clamp(ray.y, -1., 1.));
    vec2 uv = vec2((angle + t * .00092) * .15915494 + .5, h * .31830989);
    vec3 light = stars(uv, vec2(740., 370.), pixel, .9);
    if (uQuality > .5) light += stars(uv, vec2(1470., 735.), pixel, .7) * .51;
    vec2 angles = vec2(mod(angle + t * .00092 + 3.14159265, 6.28318531) - 3.14159265, h);
    light += vec3(.54, .75, .98) * (asterism(angles - vec2(.23,.246), pixel, true)
      + asterism(angles - vec2(-.44,.392), pixel, false));
    // A tilted dust lane. Project onto the celestial sphere so the pole can
    // turn independently of the camera, including in the reflected image.
    float s = sin(t * .00092), c = cos(t * .00092);
    vec2 xz = mat2(c, -s, s, c) * ray.xz;
    vec2 dust = texture2D(uSkyNoise, vec2(xz.x + xz.y, ray.y) * .52).ba;
    float lane = abs(dot(vec3(xz, ray.y), vec3(-.54, .29, .79)) + .03 * dust.y);
    light += vec3(.09, .085, .16) * exp(-8.5 * lane)
      * smoothstep(.19, .77, dust.x + .24 * dust.y);
    // Folded auroral curtains. Longitudinal frequencies are integral at the
    // wrap. Only the ribbons develop with the music, never the whole sky.
    for (int i = 0; i < 2; ++i) {
      float k = float(i);
      float a = angle + .018 * t + uSeed + 2.73 * k;
      float edge = .152 + k * .126 + .083 * sin(3. * a + .18 * sin(.12 * t))
        + .034 * sin(8. * a + t * .074) + .013 * sin(19. * a - t * .12);
      float above = h - edge;
      vec2 folds = texture2D(uSkyNoise,
        vec2(1.27323954 * (a + .03 * sin(a * 17.) + above * .06), t * .004 + k * .3)).ba;
      float hem = smoothstep(-.021, .027, above) * exp(-max(0., above) * 9.);
      float strength = (.19 + .31 * uPhrase + .16 * uTransition + .08 * uEnergy)
        * (.18 + .82 * smoothstep(.23, .78, folds.x)) * (.46 + folds.y)
        * (.61 + .39 * sin(a * 2. - .16 * t));
      // Open the two existing folds above the high ridges. Leave stars,
      // clouds and the moon at their normal exposure through the handoff.
      strength *= 1. + .92 * uLead.z - .53 * uLead.x - .26 * uLead.y;
      light += mix(vec3(.08, .92, .68), vec3(.50, .24, .93),
        smoothstep(.0, .19, above)) * hem * strength;
    }
    return light * smoothstep(.035, .16, ray.y);
  }

  vec3 celestial(vec3 ray, float pixel) {
    float angle = length(ray - uSun);
    float night = smoothstep(.15, .95, uNight);
    vec3 body = mix(vec3(1.10, 1.08, 1.04), vec3(.86, .926, 1.), night);
    float radius = mix(.011, .0195, night);
    float disc = 1. - smoothstep(radius - pixel, radius + pixel, angle);
    vec3 color = mix(uHorizon, uZenith, 1. - exp(-3.3 * max(0., ray.y)));
    if (night > .001) color += nightSky(ray, pixel) * night;
    // Anisotropic forward scattering, a much smaller lunar halo at night.
    float glare = (.22 * exp(-4.4 * angle) + .32 * exp(-23. * angle)
      + .31 * exp(-63. * angle)) * (1. - .57 * night);
    color += uLight * glare;
    if (disc > 0. && night > 0.) {
      vec3 q = (ray - uSun) / radius;
      float rock = volume(q * 3.4 + 5.) * .74 + volume(q * 11.) * .26;
      float maria = .17 * smoothstep(.36, .70, rock) + .11 * dot(q, q);
      body *= 1. - night * maria;
    }
    return mix(color, body, disc);
  }

  vec3 atmosphere(vec3 ray, vec3 clear, float forward) {
    float t = skyClock();
    // An independent streaked ice layer at ~8.5 km.
    if (ray.y > .015) {
      vec2 cirrus = cameraPosition.xz + ray.xz * (8500. - cameraPosition.y) / max(.045, ray.y);
      vec2 q = cloudUv(cirrus - vec2(13., -2.) * t) * vec2(.31, .77);
      vec2 wisps = texture2D(uSkyNoise, q).ba;
      float veil = smoothstep(.51, .94, wisps.x + .19 * wisps.y) * smoothstep(.02, .17, ray.y);
      clear = mix(clear, uHorizon * .78 + uLight * .25, veil * .32);
    }
    // Integrate a finite column of billows. Clip against the altitude slab
    // in metres, even when entering from above. Distant samples dissolve
    // into the same air colour as the mountains.
    float base = cloudBase();
    float depth = 1220. + uStorm * 570.;
    float dy = (ray.y < 0. ? -1. : 1.) * max(.002, abs(ray.y));
    float bot = (base - cameraPosition.y) / dy;
    float top = (base + depth - cameraPosition.y) / dy;
    float entry = max(0., min(bot, top));
    float leave = min(27400., max(bot, top));
    // Rays can pass under a distant deck without intersecting the cloud
    // volume itself. Still account for virga and light shafts along them.
    if (leave <= entry && ray.y <= 0.) return clear;
    // Step along the viewing ray in metres, so distant clouds stay coherent
    // near grazing angles instead of collapsing to a stack of flat layers.
    float scale = uQuality > 1.5 ? 1. : (uQuality > .5 ? 1.7 : 3.);
    float range = entry;
    vec3 scattered = vec3(0.);
    float transmit = 1.;
    vec3 dark = mix(uHorizon, uZenith, .51) * (.83 - .27 * uStorm);
    vec3 incident = uLight * (1. - .78 * uNight) * (1. - .57 * uStorm);
    for (int i = 0; i < 62; ++i) {
      if (range >= leave || transmit < .02) break;
      float stride = min(leave - range, (61. + range * .017) * scale);
      vec3 p = cameraPosition + ray * (range + stride * .5);
      range += stride;
      float altitude = (p.y - base) / depth;
      vec2 uv = cloudUv(p.xz);
      vec2 noise = textureLod(uSkyNoise, uv, 0.).ba;
      float bank = noise.x + .25 * uStorm;
      if (bank < .33) continue;
      // Erode the lower and upper surfaces of the cloud at different rates.
      vec3 q = vec3(uv.x * 43., p.y * .00146 + t * .008, uv.y * 43.);
      float coarse = volume(q);
      float detail = coarse;
      // When a curl is smaller than the sample interval, integrate its
      // average instead of revealing slices or an interleaved screen grid.
      float mid = 1. - smoothstep(130., 455., stride);
      detail += mid * (.42 * (volume(q.yzx * 2.57) - .5) + .30 * (noise.y - .5));
      if (uQuality > 1.5 && stride < 221.) detail += .21 * (volume(q.zxy * 6.43) - .5)
        * (1. - smoothstep(83., 221., stride));
      float edge = abs(altitude * 2. - .91);
      float mass = bank + .266 * (detail - .5) - .22 * edge * edge;
      float density = smoothstep(.551, .78, mass);
      if (density < .001) continue;
      float opacity = 1. - exp(-min(stride, 700.) * .0044 * density);
      float selfShadow = volume(q + uSun * .45);
      float side = clamp(.37 + .48 * altitude + .87 * (detail - selfShadow)
        - .42 * density - .55 * (bank - .56), .03, 1.);
      vec3 lit = dark + incident * (.53 * side + (1. - density) * .36 * forward);
      // Both opacity and hue converge to ambient air in the far field.
      float haze = smoothstep(3100., 17800., range);
      opacity *= 1. - haze;
      scattered += transmit * opacity * mix(lit, uHorizon, haze);
      transmit *= 1. - opacity;
    }
    // Rain curtains in the distance, underneath the wettest cloud columns.
    if (uStorm > .35 && cameraPosition.y < base && ray.y > .0) {
      float virga = 0.;
      for (int i = 0; i < 4; ++i) {
        vec3 p = cameraPosition + ray * (4100. + float(i) * 2550.);
        vec2 streak = textureLod(uSkyNoise, cloudUv(p.xz - vec2(.36,.09) * (base - p.y)), 0.).ba;
        virga += smoothstep(.52,.77,streak.x + .08 * streak.y)
          * smoothstep(-140., 150., base - p.y) * exp(-.00077 * max(0., base - p.y));
      }
      float rain = clamp(virga * .38 * smoothstep(.35,.93,uStorm), 0., .71)
        * smoothstep(0., .05, ray.y);
      scattered = mix(scattered, dark * .81, rain);
      transmit *= 1. - rain;
    }
    // Scattering through gaps, strongest along the viewing direction of
    // the light. Integrate three samples in air below the base.
    if (uQuality > .5 && forward > .03 && bot > 0. && ray.y > .0) {
      float shafts = 0.;
      for (int i = 0; i < 3; ++i) {
        vec3 p = cameraPosition + ray * min(bot, 12500.) * (.16 + .33 * float(i));
        shafts += 1. - cloudShadow(p);
      }
      scattered += incident * forward * shafts * .046 * (1. - .6 * transmit)
        * smoothstep(0., .062, ray.y);
    }
    return clear * transmit + scattered;
  }
  void main() {
    vec3 ray = normalize(vRay);
    float pixel = max(.00012, length(dFdy(ray)));
    float forward = pow(max(0., dot(ray, uSun)), 11.);
    vec3 color = celestial(ray, pixel);
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005838))));
    color = atmosphere(ray, color, forward);
    float inside = smoothstep(cloudBase() - 270., cloudBase() + 210., cameraPosition.y);
    color = mix(uHorizon, color, mix(smoothstep(-.005, .083, ray.y), 1., inside));
    // Static sub-LSB dither limits twilight banding without boiling grain.
    gl_FragColor = vec4(color + (grain - .5) / 255., 1.);
  }
`;

// Precipitation lives in a wrapped volume of world coordinates. Fade out
// before each wrap. No previous-frame positions, even on pause or seek.
const PRECIP_VERTEX = /* glsl */`
  uniform float uTime, uStorm, uWind, uSnowline, uReducedMotion, uSeed, uClip;
  uniform float uAttack, uBeat, uNight;
  varying vec4 vColor;
  varying vec2 vSlant;
  varying float vRain;
  void main() {
    float t = uTime * (1. - .76 * uReducedMotion);
    float snow = smoothstep(uSnowline - 560., uSnowline - 90., cameraPosition.y);
    // Independent populations crossfade at the snowline. Altering a
    // particle's absolute-time velocity here would scatter the entire
    // field discontinuously during each high-altitude crossing.
    float dust = 1. - step(.025, position.x);
    float rain = step(.45, position.x);
    float id = dot(position, vec3(41., 67., 119.));
    float wind = 1.5 + .84 * sin(uSeed + id);
    vec3 speed = vec3(wind, mix(-1.7, -23., rain) * (.83 + .5 * position.z), .39 * wind);
    speed.y = mix(speed.y, .22, dust);
    vec3 drift = speed * t + vec3(.69, 0., .36) * (uWind + .17 * uBeat);
    drift.xz += vec2(sin(t + id), cos(.74 * t + id)) * (1. - rain) * .54;
    float extent = mix(110., 63., dust);
    vec3 rel = mod(position * extent + drift - cameraPosition, extent) - extent * .5;
    float distanceM = length(rel);
    float nearFade = smoothstep(2.5, 9., distanceM);
    float farFade = 1. - smoothstep(extent * .31, extent * .5, distanceM);
    float wet = smoothstep(.32, .93, uStorm);
    float density = smoothstep(position.y - .1, position.y + .15, wet);
    float alpha = wet * density * mix(.44 * snow, .29 * (1. - snow), rain);
    alpha = mix(alpha, (.28 + .17 * uAttack) * (1. - wet), dust);
    alpha *= nearFade * farFade * (1. - .68 * uReducedMotion);
    vec3 tint = mix(vec3(.78, .87, .98), vec3(1., .855, .61), dust);
    vColor = vec4(tint * (1. - .38 * uNight), alpha);
    vec3 eye = mat3(viewMatrix) * rel;
    gl_Position = projectionMatrix * vec4(eye, 1.);
    if (alpha < .006 || uClip > -9999.) gl_Position = vec4(2., 2., 2., 1.);
    float scale = (1.3 + .9 * position.z) * clamp(26. / max(distanceM, 1.), .66, 3.2);
    gl_PointSize = scale * (1.1 + 4.7 * rain);
    vec3 velocity = mat3(viewMatrix) * speed;
    vSlant = normalize(velocity.xy + eye.xy * velocity.z / max(1., -eye.z) + vec2(.0001));
    vRain = rain;
  }
`;
const PRECIP_FRAGMENT = /* glsl */`
  varying vec4 vColor;
  varying vec2 vSlant;
  varying float vRain;
  void main() {
    vec2 p = (gl_PointCoord - .5) * vec2(2., -2.);
    float width = dot(p, vec2(-vSlant.y, vSlant.x)) * vRain;
    float r2 = dot(p, p) + width * width * 87.;
    gl_FragColor = vec4(vColor.rgb, vColor.a * (1. - smoothstep(.04, 1., r2)));
  }
`;

export function createSky(scene, uniforms) {
  const texture = weatherTile();
  uniforms.uSkyNoise = { value: texture };
  const triangle = new T.BufferGeometry();
  triangle.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0, 3,-1,0, -1,3,0], 3));
  const sky = new T.Mesh(triangle, new T.ShaderMaterial({
    uniforms, vertexShader: SKY_VERTEX, fragmentShader: SKY_FRAGMENT,
    depthWrite: false, blending: T.NoBlending,
  }));
  sky.renderOrder = 800;
  sky.frustumCulled = false;

  const count = 24000;
  const offsets = new Float32Array(count * 3);
  for (let i = 0; i < offsets.length; ++i) offsets[i] = texture.image.data[4 * i] / 256;
  const volume = new T.BufferGeometry();
  volume.setAttribute('position', new T.BufferAttribute(offsets, 3));
  const precipitation = new T.Points(volume, new T.ShaderMaterial({
    uniforms, vertexShader: PRECIP_VERTEX, fragmentShader: PRECIP_FRAGMENT,
    transparent: true, depthWrite: false,
  }));
  precipitation.renderOrder = 900;
  precipitation.frustumCulled = false;
  scene.add(sky, precipitation);
  return {
    update() {
      const quality = uniforms.uQuality.value;
      volume.setDrawRange(0, quality < .5 ? 4600 : quality < 1.5 ? 11600 : count);
    },
    dispose() {
      scene.remove(sky, precipitation);
      triangle.dispose();
      volume.dispose();
      sky.material.dispose();
      precipitation.material.dispose();
      texture.dispose();
    },
  };
}
