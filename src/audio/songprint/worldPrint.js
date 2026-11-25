// A song's Songprint, reduced to what world adaptation needs.
//
// The song-DNA pipeline (src/world/dna) used to hash its fingerprint into a
// seed, and a hash turns "almost the same audio" into "unrelated output": a
// live take, a remaster or a re-encode of a song got an unrelated palette.
// Songprint's rule is the opposite -- no hash and no random number, every
// output a continuous function of the samples -- and this is the part of it
// the palette reads:
//
//   keyAngle     the song's tonal centre on the circle of fifths (radians),
//                the circular mean of its pitch-class profile. Continuous:
//                a song whose detected key flips between two recordings
//                moves this a little, not a whole fifth.
//   keyStrength  how firmly the harmony sits on that centre, 0..1.
//   focus, even, odd, motion
//                four standardised traits of the COMPOSITION, read off the
//                outline Songprint grows from the song's pitch classes with
//                its tonal centre turned to twelve o'clock, so they ignore
//                key, tone, tempo and instrumentation. Over a 181-recording
//                library (51 songs with more than one recording), 93-96% of
//                each trait's variance lies between songs rather than between
//                recordings of one song. They set the palette's spread,
//                chroma and lightness (PaletteSynth.paletteDnaFor).
//
// The analyser (analyze.js, dsp.js) is Songprint's own, unchanged. The trait
// code and calibration below are copied byte-for-byte from touring-trio's
// src/audio/songprint/backdropPrint.js, where they were measured: PRINT_CAL
// is the library's centre and spread of each raw trait, the instrument's
// white balance -- the same for every song, never chosen per song.
import { analyze, fifthsAngle } from './analyze.js';

/** 2: adds the composition traits. Version 1 prints (key angle only) are
 *  re-measured. */
export const WORLD_PRINT_VERSION = 2;

/** Library centre/spread of each raw trait (see the header). */
export const PRINT_CAL = Object.freeze({
  rc1: [0.1729, 0.0475], key: [0.4435, 0.1089], motion: [0.8244, 0.0750],
  rc3: [0.0139, 0.0498], rs3: [0.0219, 0.0512],
  pc2: [0.0664, 0.0652], ps2: [0.0218, 0.0811],
  pc3: [0.0504, 0.1855], ps3: [0.0802, 0.1983],
});
/** Library centre/spread of the recording's tone (dB cepstra), measured like
 *  PRINT_CAL. Songprint's own TONE_CAL (centre 2.9/-1.7, span 5.0) spreads a
 *  print across a vivid gamut; the backdrop's cast is capped far lower, so it
 *  standardises against the library's actual spread instead. */
export const TONE_LIBRARY = Object.freeze({ tilt: Object.freeze([2.729, 2.157]), curve: Object.freeze([-2.490, 2.943]) });

// Songprint's growth gains and ray count, as used to measure PRINT_CAL.
const GROWTH = { mean: 0.55, detail: 1.2, kappa: 8 };
const RAYS = 360;

/** The outline Songprint grows: final radius per ray, tonal centre at ray 0. */
export function printRim(desc) {
  const { slices, chroma, keyAngle } = desc;
  const last = desc.lastFraction ?? 1;
  const average = new Float64Array(12);
  for (let s = 0; s < slices; s++) for (let pc = 0; pc < 12; pc++) average[pc] += chroma[s * 12 + pc] / slices;
  const rim = new Float64Array(RAYS), kernel = new Float64Array(12);
  let max = 0;
  for (let j = 0; j < RAYS; j++) {
    const theta = (2 * Math.PI * j) / RAYS;
    let ksum = 0;
    for (let pc = 0; pc < 12; pc++) {
      kernel[pc] = Math.exp(GROWTH.kappa * (Math.cos(theta - (fifthsAngle(pc) - keyAngle)) - 1));
      ksum += kernel[pc];
    }
    let base = 0;
    for (let pc = 0; pc < 12; pc++) { kernel[pc] /= ksum; base += kernel[pc] * average[pc]; }
    let acc = 0;
    for (let s = 0; s < slices; s++) {
      let v = 0;
      for (let pc = 0; pc < 12; pc++) v += kernel[pc] * chroma[s * 12 + pc];
      const layer = Math.exp(GROWTH.mean * base + GROWTH.detail * (v - base));
      acc += s === slices - 1 ? layer * last : layer;
    }
    rim[j] = acc;
    if (acc > max) max = acc;
  }
  for (let j = 0; j < RAYS; j++) rim[j] /= max;
  return rim;
}

/** Raw, uncalibrated traits of a Songprint descriptor. */
export function rawPrintTraits(desc) {
  const rim = printRim(desc);
  let mean = 0;
  for (const v of rim) mean += v / RAYS;
  const harmonic = (k) => {
    let re = 0, im = 0;
    for (let j = 0; j < RAYS; j++) {
      const th = (2 * Math.PI * j) / RAYS;
      re += (rim[j] / mean) * Math.cos(k * th) / RAYS;
      im += (rim[j] / mean) * Math.sin(k * th) / RAYS;
    }
    return [re, im];
  };
  const [rc1] = harmonic(1), [rc3, rs3] = harmonic(3);
  // The song's pitch-class balance on the circle of fifths, turned by its
  // tonal centre, so its harmonics do not move when the song is transposed.
  let psum = 0;
  for (const v of desc.profile) psum += v;
  const profileHarmonic = (k) => {
    let re = 0, im = 0;
    for (let pc = 0; pc < 12; pc++) {
      const a = k * (fifthsAngle(pc) - desc.keyAngle);
      re += (desc.profile[pc] * Math.cos(a)) / psum;
      im += (desc.profile[pc] * Math.sin(a)) / psum;
    }
    return [re, im];
  };
  const [pc2, ps2] = profileHarmonic(2), [pc3, ps3] = profileHarmonic(3);
  // Harmonic motion: how far each second's harmony departs from the song's.
  const { slices, chroma, tone } = desc;
  const avg = new Float64Array(12);
  for (let s = 0; s < slices; s++) for (let pc = 0; pc < 12; pc++) avg[pc] += chroma[s * 12 + pc] / slices;
  let motion = 0;
  for (let s = 0; s < slices; s++) for (let pc = 0; pc < 12; pc++) motion += (chroma[s * 12 + pc] - avg[pc]) ** 2;
  motion = Math.sqrt(motion / (slices * 12));
  // Recording tone, weighted by audibility exactly as Songprint fades
  // silence to neutral, so a quiet intro's noise floor does not tint it.
  let w = 0, tilt = 0, curve = 0;
  for (let s = 0; s < slices; s++) {
    const x = Math.min(1, Math.max(0, (tone[s * 3 + 2] + 50) / 25));
    const audible = x * x * (3 - 2 * x);
    w += audible; tilt += audible * tone[s * 3]; curve += audible * tone[s * 3 + 1];
  }
  return { rc1, key: desc.keyStrength, motion, rc3, rs3, pc2, ps2, pc3, ps3,
    tilt: w > 0 ? tilt / w : TONE_LIBRARY.tilt[0], curve: w > 0 ? curve / w : TONE_LIBRARY.curve[0] };
}

const z = (raw, name) => (raw[name] - PRINT_CAL[name][0]) / PRINT_CAL[name][1];
const f32 = (v) => Math.fround(Number.isFinite(v) ? v : 0);

/**
 * The world print of a Songprint descriptor, or null when nothing was
 * measurable. Values are rounded to Float32 so a print restored from the
 * analysis cache adapts a world exactly as a fresh one does.
 *
 *   focus   how firmly the harmony sits on its tonal centre (outline's
 *           first harmonic plus key strength).
 *   even    the outline's three-fold cosine balance.
 *   odd     the outline's three-fold sine balance.
 *   motion  how far each second's harmony departs from the song's average.
 */
export function worldPrintFromDescriptor(desc) {
  if (!desc || !(desc.slices > 0) || !Number.isFinite(desc.keyAngle)) return null;
  const raw = rawPrintTraits(desc);
  return Object.freeze({
    version: WORLD_PRINT_VERSION,
    keyAngle: f32(desc.keyAngle),
    keyStrength: f32(desc.keyStrength),
    focus: f32((z(raw, 'rc1') + z(raw, 'key')) / 2),
    even: f32((z(raw, 'pc3') + z(raw, 'rc3') + z(raw, 'pc2')) / 3),
    odd: f32((z(raw, 'ps2') + z(raw, 'ps3') + z(raw, 'rs3')) / 3),
    motion: f32(z(raw, 'motion')),
  });
}

/** World print straight from decoded channels; null when nothing is measurable. */
export function worldPrint(channels, sampleRate) {
  return worldPrintFromDescriptor(analyze(channels, sampleRate));
}

const KEYS = ['keyAngle', 'keyStrength', 'focus', 'even', 'odd', 'motion'];

/** Whether `print` is a complete, current world print (e.g. from the cache). */
export function isWorldPrint(print) {
  return !!print && print.version === WORLD_PRINT_VERSION
    && KEYS.every((k) => Number.isFinite(print[k]) && Math.abs(print[k]) < 1e4);
}

/** A plain, Float32-exact copy for storage, or null. */
export function snapshotWorldPrint(print) {
  if (!isWorldPrint(print)) return null;
  const out = { version: WORLD_PRINT_VERSION };
  for (const k of KEYS) out[k] = f32(print[k]);
  return Object.freeze(out);
}
