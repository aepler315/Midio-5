// The recording clock is the sole score cursor. A seek, a dropped frame or a
// second pass can sample any cue without replaying an envelope follower.
import { estimateTempo, globalBandReferences } from '../audio/OnsetDetector.js';
import { fft } from '../audio/PitchTracker.js';
import { fingerprintKey } from '../audio/SongFingerprint.js';
import { audioAbortError, throwIfAborted, validateDecodedAudioBuffer } from '../audio/loadLimits.js';
import { clamp, clamp01, hashSeed, lerp, smoothstep } from '../utils/math.js';
export { validateAudioFiles } from '../audio/loadLimits.js';

const RATE = 40;
const BLOCK = 4 * RATE;
// Denser low register for ridge lighting. High bins stay empty if the decoded
// source rate cannot represent them.
const EDGES = [20, 55, 85, 125, 180, 250, 350, 500, 700, 1000, 1500, 2200, 3200, 4700, 6800, 9600, 16000];
const COUNT = EDGES.length - 1;
const lanes = n => Array.from({ length: COUNT }, () => new Float32Array(n));
const frameCount = buffer => Math.ceil(buffer.duration * RATE);

// Centre every window on its absolute audio frame, including at block edges.
// Only one short block is in flight, regardless of the recording length.
function readBlock(buffer, start) {
  const { sampleRate, numberOfChannels } = buffer;
  const n = frameCount(buffer);
  const end = Math.min(n, start + BLOCK);
  const size = 2 ** Math.round(Math.log2(sampleRate * .046));
  const first = Math.round(start * sampleRate / RATE) - size / 2;
  const last = Math.round((end - 1) * sampleRate / RATE) + size / 2;
  const channels = Array.from({ length: numberOfChannels }, (_, c) => {
    const samples = new Float32Array(last - first);
    const from = Math.max(0, first);
    samples.set(buffer.getChannelData(c).subarray(from, last), from - first);
    return samples;
  });
  return { start, end, n, channels, first, sampleRate, size };
}

// One complex transform packs L+iR. The powers at opposite frequency bins
// add to twice the sum of the independent channel powers, preserving both
// mono and opposite-phase stereo without a second transform.
export function createAnalyzer({ n, size, sampleRate }) {
  const raw = lanes(n);
  const leftPower = new Float32Array(n), rightPower = new Float32Array(n), cross = new Float32Array(n);
  const win = Float64Array.from({ length: size }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (size - 1)));
  const re = new Float64Array(size), im = new Float64Array(size);
  const bins = EDGES.map(hz => clamp(Math.round(hz * size / sampleRate), 1, size / 2));
  // Gatefold's framing band. A centred sub or kick should not close the
  // lens on a wide chord. Reuse the packed transform for both channels.
  const lo = Math.ceil(300 * size / sampleRate);
  const hi = Math.min(size / 2, Math.ceil(9000 * size / sampleRate));
  function consume({ start, end, first, channels }) {
    const [left, right] = channels;
    for (let f = start; f < end; f++) {
      const off = Math.round(f * sampleRate / RATE) - size / 2 - first;
      for (let i = 0; i < size; i++) {
        re[i] = win[i] * left[off + i];
        im[i] = right ? win[i] * right[off + i] : 0;
      }
      fft(re, im);
      if (right) {
        let ll = 0, rr = 0, lr = 0;
        for (let k = lo; k < hi; k++) {
          // Z(k) + conj(Z(-k)) = 2L(k), difference = 2iR(k).
          const a = re[k] + re[size-k], b = im[k] - im[size-k];
          const c = im[k] + im[size-k], d = re[size-k] - re[k];
          ll += a*a + b*b;
          rr += c*c + d*d;
          lr += a*c + b*d;
        }
        const scale = .25 / (size * size);
        leftPower[f] = ll * scale;
        rightPower[f] = rr * scale;
        cross[f] = lr * scale;
      }
      for (let b = 0; b < COUNT; b++) {
        let power = 0;
        for (let k = bins[b]; k < bins[b + 1]; k++) {
          power += re[k] ** 2 + im[k] ** 2 + re[size - k] ** 2 + im[size - k] ** 2;
        }
        const amplitude = Math.sqrt(power / channels.length) / size;
        raw[b][f] = amplitude > 1e-6 ? amplitude : 0;
      }
    }
  }
  function finish() {
    // Smooth cross terms before division so a quiet frame has little
    // influence. For equal gains this is side RMS / total RMS. Removing
    // gain imbalance keeps a hard-panned mono source at zero width.
    const l = windowMean(leftPower, 2, 3), r = windowMean(rightPower, 2, 3);
    const spread = windowMean(cross, 2, 3);
    const balance = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const total = l[i] + r[i];
      spread[i] = total > 1e-8 ? Math.sqrt(clamp01((Math.sqrt(l[i]*r[i]) - spread[i]) / total)) : 0;
      balance[i] = total > 1e-8 ? (r[i] - l[i]) / total : 0;
    }
    return arrange(raw, n, spread, balance);
  }
  return { consume, finish };
}

// Average adjacent *measured* windows. Short openings and endings are
// normalized by their available duration, never padded with a fake silence.
function windowMean(values, before, after) {
  const sums = new Float64Array(values.length + 1);
  for (let i = 0; i < values.length; i++) sums[i + 1] = sums[i] + values[i];
  return values.map((_, i) => {
    const a = Math.max(0, i - before), b = Math.min(values.length, i + after);
    return (sums[b] - sums[a]) / Math.max(1, b - a);
  });
}

// Compare timbre as well as loudness so an equal-level change in
// instrumentation can still cue a reveal. Ignore isolated drum hits.
function boundaries(features, span) {
  const novelty = new Float32Array(features[0].length);
  for (const lane of features) {
    const past = windowMean(lane, span, 0), future = windowMean(lane, 0, span);
    for (let i = 0; i < novelty.length; i++) novelty[i] += (past[i] - future[i]) ** 2;
  }
  const radius = Math.round(span / 2);
  const out = new Float32Array(novelty.length);
  for (let i = radius; i < novelty.length - radius; i++) {
    const strength = smoothstep(.28, .94, Math.sqrt(novelty[i]));
    if (!strength || novelty[i] <= novelty[i - 1] || novelty[i] < novelty[i + 1]) continue;
    let peak = true;
    for (let j = i - radius; j <= i + radius; j++) {
      if (novelty[j] > novelty[i]) { peak = false; break; }
    }
    if (!peak) continue;
    for (let j = -radius; j <= radius; j++) {
      out[i + j] = Math.max(out[i + j], strength * (1 - smoothstep(0, radius, Math.abs(j))));
    }
  }
  return out;
}

// Neon A's entropy over the sustained portion of the spectrum. Use linear
// band powers before per-band normalization (C). B's asymmetric follower
// discounts short bursts, with time constants in seconds (D). This measures
// occupied bandwidth, including steady noise, without inferring instruments.
function sustainedTexture(bands, n) {
  const floor = new Float64Array(COUNT);
  const rise = 1 - Math.exp(-1 / (RATE * .32)), fall = 1 - Math.exp(-1 / (RATE * .16));
  const texture = new Float32Array(n), level = new Float32Array(n), centroid = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let full = 0, total = 0, weightedLog = 0, magnitude = 0, moment = 0;
    for (let b = 0; b < COUNT; b++) {
      const value = bands[b][i];
      full += value * value;
      magnitude += value;
      moment += b * value;
      floor[b] += (value - floor[b]) * (value > floor[b] ? rise : fall);
      const power = Math.min(value, floor[b]) ** 2;
      total += power;
      if (power > 0) weightedLog += power * Math.log(power);
    }
    level[i] = Math.sqrt(full);
    centroid[i] = magnitude ? moment / ((COUNT - 1) * magnitude) : 0;
    if (total > 0) {
      const entropy = (Math.log(total) - weightedLog / total) / Math.log(COUNT);
      texture[i] = smoothstep(.24, .76, entropy) * (total / full);
    }
  }
  return { level, texture, centroid };
}

// Counterform's handoff operates on the recording clock, before the renderer
// sees a frame. Narrow, dark sections light the basin. Wide, bright sections
// reach the skyline. In between, channel balance splits the cliff light.
function routeLight(spread, balance, centroid, texture, bass, gate, energy) {
  const n = gate.length, focus = new Float32Array(n);
  const follow = 1 - Math.exp(-1 / (.45 * RATE));
  let lead = 0, pan = 0;
  for (let i = 0; i < n; i++) {
    const target = .46 * spread[i] + .29 * centroid[i] + .17 * texture[i] + .08 * (1 - bass[i]);
    // Reset after a rest so the last phrase cannot steer the next entrance.
    lead = i && gate[i-1] ? lerp(lead, target, follow) : target;
    pan = i && gate[i-1] ? lerp(pan, balance[i], follow) : balance[i];
    focus[i] = lead;
    balance[i] = pan;
  }
  // Estimate thirds from audible frames only. For nearly uniform material,
  // use absolute cuts so small fluctuations cannot swap the entire view.
  const active = focus.filter((_, i) => gate[i] > .5).sort();
  // Place each cut *between* the centers of adjacent thirds. A sustained
  // section sitting on a quantile should not be stuck halfway through a fade.
  const mid = active[Math.floor(active.length / 2)] ?? .365;
  const lo = .5 * (mid + (active[Math.floor(active.length / 6)] ?? .195));
  const hi = .5 * (mid + (active[Math.floor(5 * active.length / 6)] ?? .535));
  const adapt = smoothstep(.02, .09, hi - lo);
  const a = lerp(.28, lo, adapt), b = lerp(.45, hi, adapt);
  const fade = .48 * (b - a);
  const basin = new Float32Array(n), ridgeLeft = new Float32Array(n);
  const ridgeRight = new Float32Array(n), skyline = new Float32Array(n);
  const envelope = windowMean(gate, 8, 2);
  const motion = windowMean(focus, 5, 6);
  for (let i = 0; i < n; i++) {
    const power = envelope[i] * smoothstep(0, .52, energy[i]);
    const rise = smoothstep(a - fade, a + fade, motion[i]);
    const crest = smoothstep(b - fade, b + fade, motion[i]);
    const ridge = power * (rise - crest);
    basin[i] = power * (1 - rise);
    ridgeLeft[i] = ridge * (.5 - .5 * balance[i]);
    ridgeRight[i] = ridge * (.5 + .5 * balance[i]);
    skyline[i] = power * crest;
  }
  return { basin, ridgeLeft, ridgeRight, skyline };
}

function arrange(bands, n, spread, balance) {
  const refs = globalBandReferences(bands);
  const { level, texture, centroid } = sustainedTexture(bands, n);
  const gate = new Float32Array(n);
  const bass = new Float32Array(n), treble = new Float32Array(n);
  const flux = new Float32Array(n), lowFlux = new Float32Array(n), words = new Uint32Array(n * 2);
  // Acoustic identity uses quantized band contours, independent of filename
  // and metadata. Fold two 32-bit words per frame into Range's fingerprint hash.
  for (let i = 0; i < n; i++) {
    for (let b = 0; b < COUNT; b++) {
      const raw = bands[b][i];
      const v = clamp01(raw / refs[b]);
      if (i) {
        const rise = Math.max(0, v - bands[b][i - 1]);
        flux[i] += rise * (b < 5 ? 1.4 : 1);
        if (b < 3) lowFlux[i] += rise;
      }
      bands[b][i] = v;
      if (b < 5) bass[i] = Math.max(bass[i], v);
      if (b >= 11) treble[i] = Math.max(treble[i], v);
      words[2 * i + (b >> 3)] |= Math.round(v * 15) << (4 * (b % 8));
    }
  }
  const seed = hashSeed(fingerprintKey(words));
  const [levelRef] = globalBandReferences([level]);
  const [fluxRef] = globalBandReferences([flux]);
  const kicks = [];
  for (let i = 0; i < n; i++) {
    // Both ratios can look strong in dither. Gate by absolute signal and
    // by the recording's own reference before smoothing them for playback.
    const audible = smoothstep(.00001, .0001, level[i]) * smoothstep(.02, .22, level[i] / levelRef);
    gate[i] = audible;
    spread[i] *= audible;
    texture[i] *= audible;
    level[i] = clamp01(level[i] / levelRef);
    flux[i] = clamp01((flux[i] - .025) / Math.max(.12, fluxRef));
    lowFlux[i] = clamp01(lowFlux[i] - .06);
    if (lowFlux[i] > .2 && lowFlux[i] > lowFlux[i - 1] && lowFlux[i] >= lowFlux[i + 1]) kicks.push(i);
  }
  // Let a reliable kick pattern disambiguate subdivision-heavy hats and
  // arpeggios. With weak low-frequency evidence use the full spectral flux.
  const low = kicks.length >= 6 ? estimateTempo(lowFlux, RATE, kicks) : null;
  const tempo = low && low.confidence >= .38 && low.phaseConfidence >= .3
    ? low : estimateTempo(flux, RATE, kicks, { checkRepeats: true });
  const metered = tempo.phaseConfidence > .15 && !tempo.freeTime;
  const subdivision = tempo.bpm > 200 ? 2 : 1;
  const bar = metered ? clamp(tempo.barPeriodMs * subdivision / 1000, 1, 4) : 2;
  const span = Math.round(2 * bar * RATE);
  const half = Math.round(span / 2);
  const transition = boundaries([level, ...bands, flux], span);
  const energy = windowMean(level, 6, 2);
  const phrase = windowMean(level, half, half);
  const weight = windowMean(bass, half, half);
  const presence = windowMean(treble, half, half);
  const attack = new Float32Array(n), beat = new Float32Array(n);
  const wind = new Float32Array(n), storm = new Float32Array(n), light = new Float32Array(n);
  let segment = 0;
  for (let i = 0; i < n; i++) {
    while (tempo.curve[segment + 1]?.startFrame <= i) segment++;
    const { phaseFrame, tau, phaseConfidence } = tempo.curve[segment];
    const phase = (i - phaseFrame) / (tau * subdivision);
    const lock = metered ? phaseConfidence * Math.exp(-55 * (phase - Math.round(phase)) ** 2) : 0;
    // No invented click track in a breakdown. Even a confident beat grid
    // needs current sound, and unmetered recordings retain actual attacks.
    const hit = flux[i] * (.22 + .78 * level[i]);
    attack[i] = Math.max(hit, (attack[i - 1] || 0) * .78);
    beat[i] = Math.max((beat[i - 1] || 0) * .84, hit * (.46 + .54 * lock), lock * level[i] * .65);
    wind[i] = .6 * phrase[i] + .25 * energy[i] + .15 * beat[i];
    storm[i] = smoothstep(.28, .86, .65 * phrase[i] + .35 * weight[i]);
    light[i] = .45 * presence[i] + .35 * phrase[i] + .2 * transition[i];
  }
  return { seed, bpm: metered ? tempo.bpm / subdivision : 0, bands,
    lanes: { energy, beat, phrase, transition, bass, treble, attack, wind, storm, light,
      ...routeLight(spread, balance, centroid, texture, bass, gate, energy),
      spread: windowMean(spread, 6, 6), texture: windowMean(texture, RATE, RATE) } };
}

function makeScore({ seed, bpm, bands, lanes }, duration) {
  const entries = Object.entries(lanes);
  const last = bands[0].length - 1;
  function at(timeSeconds) {
    const frame = clamp(timeSeconds * RATE, 0, last);
    const i = Math.floor(frame), j = Math.min(i + 1, last);
    const sample = a => lerp(a[i], a[j], frame - i);
    const out = { bands: new Float32Array(COUNT) };
    for (let b = 0; b < COUNT; b++) out.bands[b] = sample(bands[b]);
    for (const [key, lane] of entries) out[key] = sample(lane);
    return out;
  }
  // Read the two trailing imprints directly from the band history. Neither
  // the renderer's frame rate nor a seek can stretch the echo.
  function echoAt(seconds, out) {
    const near = (seconds - .26) * RATE, far = (seconds - .52) * RATE;
    const tap = (band, f) => {
      if (f <= -1) return 0;
      const i = Math.floor(f);
      return lerp(band[Math.min(i, last)] ?? 0, band[Math.min(i + 1, last)], f - i);
    };
    for (let b = 0; b < COUNT; b++) out[b] = .65 * tap(bands[b], near) + .35 * tap(bands[b], far);
  }
  return { seed, bpm, duration, at, echoAt };
}

export async function analyzeRecording(buffer, signal) {
  throwIfAborted(signal);
  validateDecodedAudioBuffer(buffer);
  const duration = buffer.duration;
  let worker;
  if (typeof Worker === 'function') {
    try { worker = new Worker(new URL('./score.worker.js', import.meta.url), { type: 'module' }); }
    catch { /* Some embedded browsers expose Worker but cannot construct a module worker. */ }
  }
  if (!worker) {
    let analysis;
    for (let i = 0; i < frameCount(buffer); i += BLOCK) {
      throwIfAborted(signal);
      const block = readBlock(buffer, i);
      analysis ??= createAnalyzer(block);
      analysis.consume(block);
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    throwIfAborted(signal);
    return makeScore(analysis.finish(), duration);
  }
  let abort;
  try {
    const data = await new Promise((resolve, reject) => {
      const send = start => {
        try {
          const block = readBlock(buffer, start);
          worker.postMessage(block, block.channels.map(a => a.buffer));
        } catch (e) { reject(e); }
      };
      abort = () => reject(audioAbortError());
      signal?.addEventListener('abort', abort, { once: true });
      worker.onerror = e => reject(new Error(e.message || 'Could not analyze recording'));
      worker.onmessageerror = () => reject(new Error('Could not read recording analysis'));
      worker.onmessage = ({ data }) => data.next ? send(data.next) : resolve(data);
      send(0);
    });
    throwIfAborted(signal);
    return makeScore(data, duration);
  } finally {
    signal?.removeEventListener('abort', abort);
    worker.terminate();
  }
}
