// A drainage basin in metres, with x east, z downstream and y elevation.
// The erosion lattice is independent of the draw grid. A smaller device
// samples the same rock, lake levels and channels, including the same falls.
import { clamp01, lerp, mulberry32, smoothstep } from '../utils/math.js';

const abs = Math.abs;
const sq = n => n * n;
const ease = t => smoothstep(0, 1, t);
const RANGE_M = 24576;
const LATTICE = 385;

// The triangular basis avoids a privileged horizontal or vertical axis.
function stoneNoise(random) {
  const gx = new Float32Array(256), gz = new Float32Array(256);
  const perm = new Uint8Array(512);
  for (let i = 0; i < 256; i++) {
    const angle = random() * Math.PI * 2;
    gx[i] = Math.sin(angle);
    gz[i] = Math.cos(angle);
    const j = Math.floor(random() * (i + 1));
    perm[i] = perm[j];
    perm[j] = i;
  }
  perm.copyWithin(256, 0, 256);
  function vertex(x, z, i, j) {
    const w = .5 - x * x - z * z;
    if (w <= 0) return 0;
    const k = perm[(i & 255) + perm[j & 255]];
    return sq(w * w) * (gx[k] * x + gz[k] * z);
  }
  return function noise(x, z) {
    const skew = (x + z) * .3660254037844386;
    const i = Math.floor(x + skew), j = Math.floor(z + skew);
    const g = .2113248654051871, undo = (i + j) * g;
    const a = x - i + undo, b = z - j + undo;
    const u = +(a > b), v = 1 - u;
    return 94 * (vertex(a, b, i, j) + vertex(a - u + g, b - v + g, i + u, j + v)
      + vertex(a - 1 + 2 * g, b - 1 + 2 * g, i + 1, j + 1));
  };
}

function watershed(random, noise) {
  const phase = random() * 6.28, phi = random() * 6.28;
  const offset = (random() - .5) * 620;
  const reach = 1000 + random() * 960;
  const lakeZ = (random() - .5) * 3100;
  const halfLength = 1200 + 500 * random(), radius = 810 + random() * 490;
  const inlet = lakeZ - halfLength, outlet = lakeZ + halfLength;
  const lip = inlet - 800 - random() * 700;
  const drop = 62 + 64 * random(), grade = .010 + random() * .015;
  const coastal = random() < .12;
  const estuary = coastal ? 4600 + random() * 1400 : RANGE_M / 2;
  const datum = coastal ? 0 : 140 + random() * 220;
  const islandSide = random() < .5 ? -1 : 1;
  const axis = z => offset + 850 * Math.sin(z / reach + phase)
    + 325 * Math.sin(z / 830 + phi) + 180 * noise(4, z / 1450);
  const center = z => axis(z) + 115 * Math.sin(z / 230 + phi)
    + 55 * noise(16, z / 420) + 12 * noise(z / 160, 3);
  // A graded long profile interrupted by standing water and a rock sill.
  // At a junction the child inherits the parent's exact water elevation.
  const level = z => datum + grade * (Math.max(0, estuary - Math.max(z, outlet))
    + Math.max(0, inlet - z)) + drop * (1 - ease((z - lip) / 47))
    + 90 * ease((lip - z) / 2400);
  function trunk(z) {
    const x = center(z);
    const slope = (center(z + 21) - center(z - 21)) / 42;
    const norm = 1 / Math.sqrt(1 + slope * slope);
    const pool = 1 - ease(abs(z - lip - 90) / 135);
    const gorge = 1 - ease(abs(z - lip + 490) / 1900);
    const fast = smoothstep(.05, .7, noise(7, z / 265));
    const width = (71 + 18 * noise(z / 520, 14) + .0017 * z) * (1 - .27 * gorge - .19 * fast) + pool * 56;
    const lake = 1 - sq((z - lakeZ) / halfLength);
    const sea = coastal ? ease((z - estuary) / 2900) : 0;
    const still = Math.max(ease(5 * lake), ease(sea * 8));
    const half = Math.max(width / norm, radius * Math.sqrt(Math.max(0, lake))
      * (1 + .17 * noise(13, z / 760)), 4300 * sea);
    const middle = lerp(x, axis(z), still);
    // Gravel accumulates on the inside bank of gentler bends. The outer
    // bank and the plunge pool immediately below the fall scour deeper.
    const bend = (center(z - 80) + center(z + 80) - 2 * x) / 60;
    const speed = norm * (1 - still) * (.62 + .34 * fast);
    const broad = level(z) + drop * (ease((z - lip) / 47) - ease((z - lip + 560) / 1167));
    return { x: middle, level: level(z), broad, width: half, still, gorge, bend, pool,
      fx: speed * slope, fz: speed, bar: smoothstep(.3, .75, noise(z / 510, 20)) * (1 - gorge),
      foam: (1 - still) * Math.max(.66 * fast, 1 - ease(abs(z - lip - 38) / 140)),
      island: islandSide * (.48 + .12 * noise(32, z / 740)), sea };
  }
  const forks = [];
  for (const side of [-1, 1]) {
    // Branches have their own rising profiles. Leave room between mouths
    // for the gorge, standing lake and ocean inlet.
    const tilt = random() * .46;
    const upper = lip - 1270 - random() * 1960;
    const lower = outlet + 610 + random() * 1810;
    for (const mz of [upper - 3300 - random() * 1250, upper, lower,
      lower + 3050 + random() * 1380, lower + 7600 + random() * 740]) {
      const mouthZ = mz + side * 255;
      if (mouthZ > estuary - 350) continue;
      const mouthX = center(mouthZ), base = level(mouthZ);
      const pitch = tilt + .28 * (random() - .5), length = 3200 + 4650 * random();
      const ring = random() < .52 ? 188 + random() * 280 : 65;
      const basinZ = random() * 52, elbow = (random() - .5) * 1100;
      const track = s => mouthZ - s * pitch
        + ease(s / 1650) * (505 * noise(basinZ, s / 2630)
          + 145 * noise(basinZ, s / 830) + 39 * noise(s / 320, basinZ))
        + elbow * ease(s / 4100);
      const fall = 890 + 1530 * random();
      const climb = .116 + .084 * random();
      const altitude = s => {
        const q = Math.min(length - ring, Math.max(0, s));
        return base + q * (.028 + climb * q / length) + 97 * ease((q - fall) / 60);
      };
      forks.push({ mouthX, mouthZ, side, track, altitude, fall, length, ring });
    }
  }
  return { trunk, forks, lakeZ, halfLength, radius, lip, drop, coastal, estuary };
}

// For each x-column evaluate each tributary once, not once per vertex.
function branches(river, noise, x) {
  const reaches = [];
  for (const { mouthX, track, side, altitude, length, ring, fall } of river.forks) {
    const s = (x - mouthX) * side;
    if (s < -80 || s > length + ring + 1300) continue;
    const slope = (track(s + 17) - track(s - 17)) / 34;
    const norm = 1 / Math.sqrt(1 + slope * slope);
    const lake = 1 - sq((s - length) / ring);
    const fast = smoothstep(.15, .78, noise(x / 230, track(s) / 810));
    const rapid = ease((altitude(s + 32) - altitude(s - 32) - 3) * norm / 16);
    const speed = norm * (1 - ease(lake * 6)) * (.53 + .20 * fast + .26 * rapid);
    const reach = Math.min(1, ease((s + 80) / 570), 1 - ease((s - length - ring) / 1250));
    const broad = altitude(s) + 97 * (ease((s - fall + 410) / 880) - ease((s - fall) / 60));
    reaches.push({ z: track(Math.min(s, length)), level: altitude(s), broad, fx: -side * speed, fz: -slope * speed,
      width: Math.max((44 - 10 * s / length + 8 * fast) / norm, ring * Math.sqrt(Math.max(0, lake))),
      end: Math.max(0, -s, s - length - ring), reach, still: ease(lake * 6),
      foam: Math.max(.46 * fast + .44 * rapid, 1 - ease(abs(s - fall + 14) / 110)) });
  }
  return reaches;
}

function channelDistance(t, x, rough) {
  // Keep the largest shoreline displacements below one small cove.
  return abs(x - t.x) - t.width - rough * Math.min(178, t.width * (.07 + .19 * t.still));
}

// Erode the fracture field by contributing drainage area. Route strictly
// downhill, so a donor queue is sufficient, including at closed cirques.
// The implicit solve reads the already cut downstream height. Slope creep
// returns some eroded rock to the side of a gully instead of etching lines.
function erode(h, resistance, floors, n, random) {
  const area = new Uint32Array(h.length), count = new Uint8Array(h.length);
  const receiver = new Int32Array(h.length), order = new Int32Array(h.length);
  const next = new Float32Array(h.length);
  const offsets = [1, -1, n, -n, n + 1, n - 1, 1 - n, -1 - n];
  for (let pass = 0; pass < 13; pass++) {
    count.fill(0);
    area.fill(1);
    for (let i = 0; i < h.length; i++) {
      let target = i;
      if (i >= n && i < h.length - n && i % n > 0 && i % n < n - 1 && h[i] > floors[i] + 5) {
        let steep = 0;
        for (let d = 0; d < 8; d++) {
          const j = i + offsets[d];
          const fall = h[i] - h[j];
          if (fall <= 0) continue;
          const rate = fall * (d < 4 ? 1 : Math.SQRT1_2) * (.64 + random() * .72);
          if (rate > steep) { steep = rate; target = j; }
        }
      }
      receiver[i] = target;
      if (target !== i) count[target]++;
    }
    let end = 0;
    for (let i = 0; i < h.length; i++) if (count[i] === 0) order[end++] = i;
    for (let k = 0; k < end; k++) {
      const i = order[k], j = receiver[i];
      if (i === j) continue;
      area[j] += area[i];
      if (!--count[j]) order[end++] = j;
    }
    for (let k = end - 1; k >= 0; k--) {
      const i = order[k], j = receiver[i];
      if (i === j) continue;
      const f = (.109 - resistance[i] * .061) * Math.sqrt(area[i]);
      h[i] = Math.max(floors[i], (h[i] + f * h[j]) / (1 + f));
    }
    next.set(h);
    for (let i = n; i < h.length - n; i++) {
      if (i % n === 0 || i % n === n - 1) continue;
      next[i] = Math.max(floors[i], h[i] + .078 * (h[i - 1] + h[i + 1] + h[i - n] + h[i + n] - h[i] * 4));
    }
    h.set(next);
  }
  // Retain the convergent flow paths as a humidity and scree mask. A dry
  // ridge has only its own cell of rain, while ravines have many donors.
  for (let i = 0; i < area.length; i++) next[i] = Math.min(1, Math.log2(area[i]) / 7);
  return next;
}

function uplift(river, noise, random) {
  const n = LATTICE, step = RANGE_M / (n - 1);
  const height = new Float32Array(n * n), floors = new Float32Array(n * n);
  const rock = new Float32Array(n * n);
  const trunk = Array.from({ length: n }, (_, j) => river.trunk(j * step - RANGE_M / 2));
  const strike = (random() - .5) * .95, scale = 5750 + random() * 2740;
  const relief = 2390 + random() * 650;
  for (let col = 0; col < n; col++) {
    const x = col * step - RANGE_M / 2;
    const feeds = branches(river, noise, x);
    for (let j = 0; j < n; j++) {
      const z = j * step - RANGE_M / 2, i = j * n + col;
      const t = trunk[j];
      const wx = x + 310 * noise(x / 2480, z / 2300) + 65 * noise(z / 850, x / 760);
      const wz = z + 330 * noise(z / 3120, x / 2440) + 75 * noise(x / 770, z / 650);
      const a = (wx + strike * wz) / scale, b = (wz - strike * wx) / (scale * 1.18);
      const ridges = 1 - abs(noise(a, b));
      const folds = 1 - abs(noise(2.27 * a + 9, 2.27 * b));
      const rough = noise(wx / 590, wz / 540);
      const plates = clamp01(.5 + .66 * noise(a * .67 + 32, b * .82));
      const hard = rock[i] = clamp01(.48 + .35 * noise(wz / 3270, wx / 1530) + .14 * rough);
      const massif = .26 + .42 * sq(ridges) + .26 * folds + .29 * plates + .032 * rough;
      const ridge = 255 + relief * massif * (.80 + .25 * hard);
      // Cut a broad glacial trough, then confine it where the river has
      // breached a rock sill. Overlapping troughs open into one basin.
      const bank = Math.max(0, channelDistance(t, x, rough));
      const exposure = .26 + .37 * hard + .41 * plates + .12 * rough;
      const wall = bank * (.14 + .74 * ease(bank / 1650) + .76 * t.gorge);
      let carved = t.broad + wall * exposure;
      let floor = t.broad + Math.min(700, .095 * bank);
      for (const reach of feeds) {
        const distance = Math.max(0, abs(z - reach.z) - reach.width) + reach.end;
        const valley = reach.broad + distance * (.34 + .86 * exposure);
        if (valley < carved) carved = lerp(carved, valley, reach.reach);
        // An upstream cirque is a local base level. Eroding all the way
        // down to the trunk here would strand the feeder above its banks.
        const support = reach.broad + Math.min(.26 * distance, 325 - .36 * distance);
        floor = Math.max(floor, lerp(t.broad, support, reach.reach));
      }
      const d = Math.max(0, 490 - abs(carved - ridge));
      height[i] = Math.max(floor, Math.min(carved, ridge) - d * d / 1960);
      floors[i] = floor;
    }
  }
  const runoff = erode(height, rock, floors, n, random);
  return { height, rock, runoff, strike };
}

function sample(values, i, dx, dz) {
  return lerp(lerp(values[i], values[i + 1], dx),
    lerp(values[i + LATTICE], values[i + LATTICE + 1], dx), dz);
}

function landmarksFor(river) {
  const landmarks = [];
  function station(type, z, extra) {
    const t = river.trunk(z);
    landmarks.push({ type, x: t.x, y: t.level, z, ...extra });
  }
  for (let z = -10000; z <= 10000; z += 200) station('river', z);
  station('lake', river.lakeZ, { radius: river.radius, halfLength: river.halfLength });
  station('waterfall', river.lip);
  station('canyon', river.lip - 610);
  if (river.coastal) station('estuary', river.estuary + 1450);
  for (const f of river.forks) {
    station('confluence', f.mouthZ);
    for (const [type, s] of [['tributary', f.fall], ['tarn', f.length]]) {
      landmarks.push({ type, x: f.mouthX + s * f.side, y: f.altitude(s), z: f.track(s) });
    }
  }
  return landmarks;
}

function survey(region) {
  const { size, extent, ground, water, landmarks } = region;
  const step = extent / (size - 1);
  // Both distances lie on the 64 m erosion grid, so the director gets
  // identical candidate locations on desktop and mobile.
  const stride = Math.max(1, Math.round(128 / step));
  const radius = Math.max(stride, Math.round(576 / step));
  const candidates = [];
  // Sample curvature over the scale of a pass, not over surface scree.
  for (let j = radius; j < size - radius; j += stride) {
    for (let k = radius; k < size - radius; k += stride) {
      const i = j * size + k, y = ground[i], x = k * step - extent / 2, z = j * step - extent / 2;
      if (water[i] >= y || abs(z) > 9650 || abs(x) > 8200) continue;
      const l = ground[i - radius] - y, r = ground[i + radius] - y;
      const b = ground[i - radius * size] - y, f = ground[i + radius * size] - y;
      const p = Math.max(Math.min(l, r, -b, -f), Math.min(-l, -r, b, f));
      if (Math.max(l, r, b, f) < -125 && y > 1900) {
        candidates.push({ type: 'summit', x, y, z, score: y - Math.max(l, r, b, f) });
      } else if (p > 45 && y > 870) {
        candidates.push({ type: 'pass', x, y, z, score: p });
      } else if (y < 1300 && Math.max(abs(l), abs(r), abs(b), abs(f)) < 110 && y > water[i] + 4) {
        candidates.push({ type: 'meadow', x, y, z, score: -abs(l + r + b + f) });
      }
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  const counts = { summit: 28, pass: 20, meadow: 16 };
  for (const { type, x, y, z } of candidates) {
    if (counts[type] && !landmarks.some(p => type === p.type && sq(p.x - x) + sq(p.z - z) < sq(1330))) {
      landmarks.push({ type, x, y, z });
      counts[type]--;
    }
  }
}

/** Pure, transferable CPU region. Heights and flow share the same nodes. */
export function generateRegion(seed, size = 1537, extent = RANGE_M) {
  if (!Number.isInteger(size) || size < 3 || size > 3073 || !(extent > 0 && extent <= RANGE_M)) {
    throw new RangeError('Expected a region of 3–3073 samples and up to 24576 m');
  }
  const random = mulberry32(seed), noise = stoneNoise(random);
  const river = watershed(random, noise);
  const lip = river.trunk(river.lip);
  const { height, rock: bedrock, runoff, strike } = uplift(river, noise, random);
  const snowline = 1630 + mulberry32(seed ^ 0x534e4f57)() * 420;
  const field = () => new Float32Array(size * size);
  const ground = field(), water = field(), moisture = field(), flowX = field(), flowZ = field();
  const foam = field(), rock = field();
  const step = extent / (size - 1), scale = (LATTICE - 1) / RANGE_M;
  const feeds = Array.from({ length: size }, (_, k) => branches(river, noise, k * step - extent / 2));
  for (let j = 0; j < size; j++) {
    const z = j * step - extent / 2, t = river.trunk(z);
    for (let k = 0; k < size; k++) {
      const x = k * step - extent / 2, i = j * size + k;
      const grain = noise(x / 175, z / 180), chips = noise(z / 71, x / 65);
      const rough = .68 * noise(x / 395, z / 390) + .23 * grain + .09 * chips;
      const a = Math.max(0, Math.min(LATTICE - 1.00001, (x + RANGE_M / 2 + grain * 13) * scale));
      const b = Math.max(0, Math.min(LATTICE - 1.00001, (z + RANGE_M / 2 + chips * 6) * scale));
      const q = Math.floor(b) * LATTICE + Math.floor(a);
      const h = sample(height, q, a % 1, b % 1);
      const hard = sample(bedrock, q, a % 1, b % 1);
      const hollow = sample(runoff, q, a % 1, b % 1);
      // Scree softens hollows. Exposed strata fracture along the regional
      // strike, with narrower buttresses above the treeline.
      const alpine = ease((h - 760) / 1240);
      const relief = .16 + .32 * hard + .53 * alpine;
      const fractures = abs(noise((x + strike * z) / 725 + .11 * rough,
        (z - strike * x) / 324 + .07 * grain));
      const buttress = (sq(1 - fractures) - .47) * (1 - .58 * hollow);
      const raw = h + relief * (14 * grain + 32 * rough + 9 * chips
        + (55 + 65 * hard) * buttress - 34 * hollow);
      const main = channelDistance(t, x, rough);
      let bank = main, stream = t;
      for (const c of feeds[k]) {
        const d = abs(z - c.z) - c.width * (1 + rough * .17) + 2.2 * c.end;
        if (d < bank && d < 310) { bank = d; stream = c; }
      }
      const trunk = stream === t;
      let level = trunk ? t.level : lerp(t.level, stream.level, ease((main + 50) / 210));
      const still = stream.still;
      const exposed = Math.max(0, bank);
      const shore = ease(exposed / 230);
      const gorge = trunk ? t.gorge : .52;
      const shoreGrade = .075 + .09 * hard + .43 * gorge;
      const rise = exposed * shoreGrade * (1 + .56 * rough);
      const depth = Math.min(1, -Math.min(0, bank) / (stream.width * .82));
      let bed = -depth * (6.3 + 2.5 * rough + 3.8 * stream.foam + 43 * still);
      let sill = 0;
      if (trunk && bank < 190 && abs(z - river.lip) < 155) {
        // The lip retreats unevenly through the jointed caprock. Pin its
        // centre station, then let the water split around two outcrops.
        const u = (x - t.x) / t.width, dz = z - river.lip;
        const shift = 8 * Math.sin(u * 2.5) + 2 * Math.sin(u * 6.3) + 3 * grain * Math.min(1, abs(u));
        level += river.drop * (ease(dz / 47) - ease((dz - shift) / 47)) * (1 - ease(exposed / 175));
        const spur = (x - lip.x) / lip.width;
        const tooth = ease(1 - abs(spur - .59 - rough * .09) / .46)
          + .64 * ease((-u - .41 - grain * .12) / .37);
        sill = ease(1 - abs(dz - 32) / 115) * tooth;
        bed += (13 + 14 * ease(dz / 42)) * sill;
      }
      if (trunk && bank < 0) {
        const u = (x - t.x) / t.width;
        bed -= depth * (11 * t.pool - 1.8 * t.bend * u);
        if (still > 0) {
          // An asymmetric bedrock island preserves open water on both sides.
          const lobe = sq((u - t.island) / .27) + sq((z - river.lakeZ + 230) / 470);
          bed += 124 * ease(1 - lobe + .39 * rough) * still;
          if (t.sea > 0) {
            const island = noise(x / 1770, z / 1920) + .23 * rough;
            bed += 198 * ease((island - .4) * 2.2) * t.sea;
          }
        } else {
          const bar = t.bar * ease(1 - abs(u - .22 * grain) * 2.8) * ease((t.width - 61) / 41);
          bed += bar * 11;
        }
      }
      const dry = lerp(rise, raw - level, shore);
      ground[i] = level + (bank <= 0 ? bed : dry);
      water[i] = bank <= 0 ? level : Math.min(ground[i] - .02,
        lerp(level, ground[i] - 100, ease((exposed - 125) / 145)));
      const active = 1 - ease(exposed / 95);
      flowX[i] = stream.fx * active;
      flowZ[i] = stream.fz * active;
      const aerated = stream.foam * (1 - still) * (1 + .55 * grain) + (trunk ? .37 * t.pool : 0);
      foam[i] = clamp01((aerated + .18 * (1 - depth)) * active);
      moisture[i] = clamp01(.29 + .33 * noise(x / 890, z / 1220) + .19 * rough + .21 * hollow
        + .56 * (1 - ease(exposed / 780)) - .22 * ease((h - 1200) / 1300));
      rock[i] = clamp01(hard * .8 + .27 * rough + .27 * gorge * active + .17 * alpine + .32 * buttress + sill);
    }
  }
  const landmarks = landmarksFor(river).filter(p => Math.max(abs(p.x), abs(p.z)) < extent / 2);
  const result = { seed, size, extent, ground, water, moisture, flowX, flowZ, foam, rock, snowline, landmarks };
  survey(result);
  return result;
}
