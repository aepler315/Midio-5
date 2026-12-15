// An audio-clock rail in metres (+Y up, +Z south). Like Range's ProfileTravel
// and TourTimeline, integrate the song once. All choices, including the aim,
// live on the rail so dropped draws and random seeks cannot change the trip.
import { clamp, clamp01, hashSeed, lerp, mulberry32, smoothstep } from '../utils/math.js';

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const unwrap = (angle, near) => near + Math.atan2(Math.sin(angle - near), Math.cos(angle - near));

function smooth(values, halfWidth, mirror = false) {
  const end = values.length - 1;
  // Mirror positions through the endpoints to retain a moving shot from
  // the very first frame. Hold scalar controls outside the song instead.
  const at = i => {
    if (i < 0) return mirror ? 2 * values[0] - values[Math.min(-i, end)] : values[0];
    if (i > end) return mirror ? 2 * values[end] - values[Math.max(0, 2*end-i)] : values[end];
    return values[i];
  };
  const out = new Float64Array(end + 1);
  let sum = 0;
  for (let i = -halfWidth; i <= halfWidth; i++) sum += at(i);
  for (let i = 0; i <= end; i++) {
    out[i] = sum / (2 * halfWidth + 1);
    sum += at(i + halfWidth + 1) - at(i - halfWidth);
  }
  return out;
}

function timing(seconds, scoreAt) {
  const n = Math.ceil(seconds * 8), dt = seconds / n;
  const speed = new Float64Array(n + 1), arc = new Float64Array(n + 1);
  const lift = new Float64Array(n + 1), width = new Float64Array(n + 1);
  const approach = Math.min(49, seconds * .33);
  let arrival = Math.round(approach / dt), best = .29;
  for (let i = 0; i <= n; i++) {
    const t = i * dt;
    const s = scoreAt(Math.min(seconds, t));
    const energy = clamp01(s.energy), phrase = clamp01(s.phrase);
    const event = clamp01(s.transition);
    const cue = event * (1 - smoothstep(.12, .68, Math.abs(t - approach) / approach));
    if (cue > best) { arrival = i; best = cue; }
    // Ease out of the trees. A beat lends momentum without affecting aim.
    const opening = smoothstep(0, Math.min(17, seconds * .45), t);
    speed[i] = (.63 + .37 * opening) * (64 + 33 * phrase + 27 * energy + 9 * clamp01(s.beat) + 16 * event);
    lift[i] = opening * (68 * energy + 145 * phrase + 450 * event);
    // Open peripheral vision as the stereo image spreads. The same slow
    // lens filters apply, without steering the rail or chasing pan changes.
    width[i] = Math.min(59.8, 47 + 4 * phrase + 5 * event + 3 * opening + 5 * clamp01(s.spread));
  }
  const rate = smooth(smooth(speed, 4), 6);
  for (let i = 1; i <= n; i++) arc[i] = arc[i - 1] + dt * (rate[i - 1] + rate[i]) * .5;
  return { n, dt, arc, approach: arc[arrival], lift: smooth(smooth(lift, 14), 20), width: smooth(smooth(width, 12), 14) };
}

// The opening follows the drainage from either end. Beyond the lake choose
// shoulder crossings from the region's own passes, summits and side valleys.
// Long recordings weave across different divides instead of wrapping a rail.
function itinerary(region, clock) {
  const { landmarks, extent, seed } = region;
  const length = clock.arc[clock.n];
  const random = mulberry32(hashSeed('director/' + seed));
  const limit = extent * .265;
  const lake = landmarks.find(p => p.type === 'lake') ?? { x: 0, z: 0 };
  const river = landmarks.filter(p => p.type === 'river').sort((a,b) => a.z - b.z);
  const riverAt = z => {
    if (!river.length) return lake.x;
    const i = river.findIndex(p => p.z >= z);
    if (i < 0) return river.at(-1).x;
    if (!i) return river[0].x;
    const a = river[i-1], b = river[i];
    return lerp(a.x, b.x, (z - a.z) / (b.z - a.z));
  };
  let direction = random() < .52 ? -1 : 1;
  let side = random() < .5 ? -1 : 1;
  const halfLength = lake.halfLength ?? 1400, radius = lake.radius ?? 950;
  const inland = seed % 5 === 3 || seed % 5 === 2 || (seed % 5 === 0 && length < 3600);
  const start = clamp(lake.z - direction * (halfLength + Math.min(4900, clock.approach)), -limit, limit);
  const bank = (.54 + .35 * random()) * side;
  const fromRidge = random() > .42;
  // Either enter by river or descend obliquely from a forested shoulder.
  // Seek a lip with a view out over the basin, not the back of the ridge.
  let launch = riverAt(start);
  if (fromRidge) {
    const { ground, size } = region;
    // Rank the exact same launch sites on desktop and mobile. Elevation
    // clearance below still uses every cell of the actual draw grid.
    const index = x => Math.round((Math.round(x/64) * 64 / extent + .5) * (size - 1));
    const height = (x,z) => ground[index(z)*size + index(x)];
    let best = -Infinity;
    for (const dx of [1350, 1720, 2110, 2460]) {
      const x = riverAt(start) + side*dx;
      const descent = height(x,start) - height(x - side*510, start + direction*635);
      const merit = -Math.abs(375 - descent) + height(x,start) * .17;
      if (merit > best) { best = merit; launch = x; }
    }
  }
  const path = [];
  if (inland) {
    // Travel from a side basin towards the trunk. The turn downstream is
    // spread across the first confluence. On short tracks the lake can
    // remain entirely behind a divide.
    const tributaries = landmarks.filter(p => p.type === 'tributary' && Math.abs(p.z)<limit-300);
    const fork = tributaries.sort((a,b) =>
      Math.abs(a.z - start) - Math.abs(b.z - start) || side*(b.x-a.x))[0];
    if (fork) {
      side = Math.sign(fork.x - riverAt(fork.z)) || side;
      direction = Math.sign(lake.z-fork.z) || direction;
      const tarns = landmarks.filter(p => p.type === 'tarn' && (p.x-fork.x)*side>0);
      const tarn = tarns.sort((a,b) => Math.abs(a.z-fork.z)-Math.abs(b.z-fork.z))[0];
      const mouth = riverAt(fork.z);
      const x = clamp(tarn?.x ?? fork.x+side*3300,-limit+420,limit-420);
      const z = clamp(tarn?.z ?? fork.z,-limit+420,limit-420);
      path.push({x:x+side*400,z},{x,z},{x:(x+fork.x)/2,z:(z+fork.z)/2},
        {x:fork.x,z:fork.z},{x:(fork.x+mouth)/2,z:fork.z},
        {x:mouth,z:fork.z+direction*480});
    }
  }
  // Include one lead-in point. The spline starts at the second point.
  const entry = path.length ? path.at(-1).z + direction*500 : start - direction*400;
  for (let z = entry; z * direction < limit * .73; z += direction * 400) {
    const delta = Math.abs(z - lake.z);
    const shore = 1 - smoothstep(.34 * halfLength, halfLength + 870, delta);
    const drift = 115 * Math.sin((z - start) * .0027 + side);
    const valley = lerp(riverAt(z) + drift, lake.x + radius * bank, shore);
    const travel = direction * (z - start);
    const x = fromRidge && !inland ? lerp(launch - side*.68*travel, valley, smoothstep(270, 3080, travel)) : valley;
    path.push({ x, z });
  }
  const visited = new Set();
  function via(x, z, types) {
    // Offset overlooks so the summit, cirque or meadow stays in frame.
    const aim = { x, z };
    let best = 1850, chosen;
    for (const p of landmarks) {
      if (!types.includes(p.type)) continue;
      const cost = distance(p, aim) + (visited.has(p) ? 1600 : 0);
      if (cost < best) { best = cost; chosen = p; }
    }
    if (chosen) {
      visited.add(chosen);
      aim.x = lerp(x, chosen.x, .8);
      aim.z = lerp(z, chosen.z, .8);
    }
    path.push({ x: clamp(aim.x, -limit, limit), z: clamp(aim.z, -limit, limit) });
  }
  // One divide costs at least 2 * .7 * limit in north-south travel.
  for (let k = 0; k <= Math.ceil(length / limit); k++) {
    const crest = side * limit * (.61 + .35 * random());
    const end = direction * limit * (.84 + .13 * random());
    via(crest * .42, end, ['tributary','meadow','pass']);
    via(crest, end * .78, ['pass','tarn','summit']);
    via(crest, end * (.18 + .3 * random()), ['summit','pass']);
    via(crest * (.45 + .55 * random()), -end * .2, ['tarn','tributary','meadow']);
    via(riverAt(-end * .47), -end * .47, ['confluence','waterfall','canyon']);
    direction *= -1;
    side *= -1;
  }
  return path;
}

// Uniform cubic B-splines round the control polygon while staying inside
// its convex hull. Resample by travelled distance to decouple the motion
// from how sparsely the planner placed its high-country control points.
function horizontalRail(path, arc) {
  const x = new Float64Array(arc.length), z = new Float64Array(arc.length);
  let prev, length = 0, cursor = 0;
  for (let i = 1; i < path.length - 2 && cursor < arc.length; i++) {
    const a = path[i-1], b = path[i], c = path[i+1], d = path[i+2];
    const steps = Math.ceil(Math.max(20, distance(a,b), distance(b,c), distance(c,d)) / 10);
    for (let j = 0; j < steps && cursor < arc.length; j++) {
      const u = j / steps, v = 1 - u;
      const w = v**3 / 6, y = u**3 / 6;
      const p = (4 - 6*u*u + 3*u**3) / 6, q = 1 - w - p - y;
      const point = { x: a.x*w + b.x*p + c.x*q + d.x*y, z: a.z*w + b.z*p + c.z*q + d.z*y };
      if (!prev) prev = point;
      const step = distance(prev, point);
      while (cursor < arc.length && arc[cursor] <= length + step) {
        const f = step > 0 ? (arc[cursor] - length) / step : 0;
        x[cursor] = lerp(prev.x, point.x, f);
        z[cursor] = lerp(prev.z, point.z, f);
        cursor++;
      }
      prev = point;
      length += step;
    }
  }
  if (cursor < arc.length) throw new Error('Incomplete landscape route');
  const glide = v => smooth(smooth(v, Math.min(14, arc.length-1), true), Math.min(14, arc.length-1), true);
  return { x: glide(x), z: glide(z) };
}

function altitude(region, rail, clock) {
  const { x, z } = rail, { lift, n, dt, arc } = clock;
  const { ground, water, size, extent } = region;
  const grid = (size - 1) / extent;
  const index = x => (x + extent * .5) * grid;
  const floor = new Float64Array(n + 1);
  // The whole swept eye corridor matters, including triangle corners
  // between samples. Allow for spline curvature, a 30 m canopy and water.
  for (let i = 0; i <= n; i++) {
    const j = Math.min(i + 1, n);
    const x0 = Math.floor(index(Math.min(x[i],x[j]) - 12)), x1 = Math.ceil(index(Math.max(x[i],x[j]) + 12));
    const z0 = Math.floor(index(Math.min(z[i],z[j]) - 12)), z1 = Math.ceil(index(Math.max(z[i],z[j]) + 12));
    let surface = -Infinity;
    for (let row = z0; row <= z1; row++) {
      for (let at = row * size + x0; at <= row * size + x1; at++) {
        surface = Math.max(surface, ground[at], water[at]);
      }
    }
    const swell = smoothstep(0, 2000, arc[i]) * (115 + 110 * Math.sin(arc[i] * .00079 - 1.35));
    floor[i] = surface + 68 + swell + lift[i];
  }
  // Anticipate cliffs on both approach and departure. Rounding a crest can
  // put the eye underground. Expand the missing clearance by the combined
  // support of both filters, then round that correction too. Every sample
  // contributing to fix[i] is at least floor[i] - y[i].
  const maxRise = dt * 47;
  for (let i = 1; i <= n; i++) floor[i] = Math.max(floor[i], floor[i-1] - maxRise);
  for (let i = n-1; i >= 0; i--) floor[i] = Math.max(floor[i], floor[i+1] - maxRise);
  const y = smooth(smooth(floor, 19), 18);
  const padded = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) {
    let peak = 0;
    for (let j = Math.max(i-37,0); j <= Math.min(i+37,n); j++) peak = Math.max(peak, floor[j]-y[j]);
    padded[i] = peak;
  }
  const fix = smooth(smooth(padded, 19), 18);
  for (let i = 0; i <= n; i++) y[i] += fix[i];
  return y;
}

const RANGES = [105, 180, 320, 510, 800, 1120, 1580, 2100, 2900, 3700, 4800, 6100, 7900];

// Probe a fan ahead for the skyline, the depth of visible ground and the
// lit sides of ridges. A horizon occludes subsequent lower samples. Reward
// open views into the next basin and avoid staring at the nearest cliff.
function frame(region, x, y, z, heading, subjects, reveal) {
  const { extent, size, ground, water } = region;
  const scale = (size - 1) / extent;
  const sun = (region.seed % 6283) / 1000;
  const sx = Math.sin(sun), sz = Math.cos(sun);
  let angle = 0, tilt = 0, total = 0;
  for (let h = -4; h <= 4; h++) {
    const yaw = heading + h * .216;
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    let skyline = -1, depth = 0, layers = 0, wet = 0, face = 0;
    for (const d of RANGES) {
      const col = Math.round((x + d*dx + extent*.5) * scale);
      const row = Math.round((z + d*dz + extent*.5) * scale);
      if (col < 0 || row < 0 || col >= size || row >= size) break;
      const at = row * size + col;
      const slope = (Math.max(ground[at], water[at]) - y) / d;
      if (slope <= skyline) continue;
      skyline = slope;
      depth = d;
      face = at;
      layers++;
      if (water[at] > ground[at] && d > 500) wet = .45;
    }
    const gx = ground[face-1] - ground[face+1];
    const gz = ground[face-size] - ground[face+size];
    const incidence = ((gx*sx + gz*sz) / Math.hypot(gx, gz, 2/scale)) || 0;
    const value = Math.exp(-.15 * h*h + 1.48 * depth/7900 + .1*layers + wet
      - 4.4 * clamp(skyline - .32, 0, 1) + .36 * incidence);
    angle += h * .216 * value;
    tilt += clamp(Math.atan(skyline) * .59 - .174, -.38, .151) * value;
    total += value;
  }
  let yaw = heading + angle / total, pitch = tilt / total;
  let best = 0, target = 0, targetPitch = 0;
  for (const p of subjects) {
    const dx = p.x - x, dz = p.z - z;
    const d = Math.hypot(dx,dz);
    if (d < 420 || d > 5700) continue;
    const offset = unwrap(Math.atan2(dx, dz), yaw) - yaw;
    const high = p.type === 'summit' || p.type === 'pass';
    const score = (high ? .5 + .7 * reveal : 1) * (1 - smoothstep(.24, 1, Math.abs(offset)))
      * smoothstep(420, 1150, d) * (1 - smoothstep(2400, 5700, d));
    if (score > best) {
      best = score;
      target = offset;
      targetPitch = clamp(Math.atan2(p.y-y, d) + (high ? -.17 : .11), -.38, .09);
    }
  }
  return { yaw: yaw + .56 * best * target, pitch: lerp(pitch, targetPitch, .42 * best) };
}

function aim(region, rail, clock) {
  const { x, y, z } = rail, { n, lift } = clock;
  const heading = new Float64Array(n + 1), pitch = new Float64Array(n + 1);
  const subjects = region.landmarks.filter(p => p.type !== 'river');
  let previous = 0;
  // Four heading probes per second. The wider baseline looks into the
  // next turn before entering it, and avoids amplifying small river kinks.
  for (let i = 0; i <= n; i += 2) {
    const a = Math.max(0, Math.min(i - 8, n - 36)), b = Math.min(n, i + 40);
    const tangent = Math.atan2(x[b] - x[a], z[b] - z[a]);
    const f = frame(region, x[i], y[i], z[i], tangent, subjects, clamp01(lift[i] / 220));
    heading[i] = previous = unwrap(f.yaw, previous);
    pitch[i] = f.pitch;
    if (i+1 <= n) { heading[i+1] = previous; pitch[i+1] = f.pitch; }
  }
  const yaw = smooth(smooth(heading, 29), 26);
  const roll = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const a = Math.max(i-10,0), b = Math.min(i+10,n);
    roll[i] = clamp(.44 * (yaw[b] - yaw[a]) / ((b-a)*clock.dt), -.064, .064);
  }
  return { yaw, pitch: smooth(smooth(pitch, 14), 13), roll: smooth(roll, 10) };
}

// Cardinal interpolation of the prepared rail, including unwrapped angles.
function sample(values, i, f) {
  const b = values[i], c = values[i+1];
  const a = i ? values[i-1] : 2*b-c;
  const d = i+2 < values.length ? values[i+2] : 2*c-b;
  return b + .5*f*((c-a) + f*((2*a-5*b+4*c-d) + f*(3*(b-c)+d-a)));
}

export function createDirector(region, duration, scoreAt = () => ({})) {
  const seconds = Number.isFinite(duration) ? Math.max(.125, duration) : .125;
  const clock = timing(seconds, scoreAt);
  const rail = horizontalRail(itinerary(region, clock), clock.arc);
  rail.y = altitude(region, rail, clock);
  const view = aim(region, rail, clock);
  // Reduced motion holds an overlook while the recorded music continues
  // to animate the world. Do not leave any residual breathing or banking.
  let overlook = 0;
  for (let i = 1; i <= clock.n; i++) if (rail.y[i] > rail.y[overlook]) overlook = i;
  return function poseAt(timeSeconds, reducedMotion = false) {
    const k = reducedMotion ? overlook : clamp((Number(timeSeconds) || 0) / clock.dt, 0, clock.n);
    const i = Math.min(Math.floor(k), clock.n - 1), f = k-i;
    const x = sample(rail.x, i, f), y = sample(rail.y, i, f), z = sample(rail.z, i, f);
    const yaw = sample(view.yaw, i, f), pitch = sample(view.pitch, i, f);
    return {
      x, y, z, lookX: x + 3000 * Math.sin(yaw), lookY: y + 3000 * Math.tan(pitch), lookZ: z + 3000 * Math.cos(yaw),
      fov: sample(clock.width, i, f), roll: reducedMotion ? 0 : sample(view.roll, i, f),
    };
  };
}
