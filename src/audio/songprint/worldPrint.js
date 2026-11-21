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
//
// The analyser (analyze.js, dsp.js) is Songprint's own, unchanged.
import { analyze } from './analyze.js';

export const WORLD_PRINT_VERSION = 1;

const f32 = (v) => Math.fround(Number.isFinite(v) ? v : 0);

/** The world print of a Songprint descriptor, or null when nothing was
 *  measurable. Values are rounded to Float32 so a print restored from the
 *  analysis cache adapts a world exactly as a fresh one does. */
export function worldPrintFromDescriptor(desc) {
  if (!desc || !(desc.slices > 0) || !Number.isFinite(desc.keyAngle)) return null;
  return Object.freeze({
    version: WORLD_PRINT_VERSION,
    keyAngle: f32(desc.keyAngle),
    keyStrength: f32(desc.keyStrength),
  });
}

/** World print straight from decoded channels; null when nothing is measurable. */
export function worldPrint(channels, sampleRate) {
  return worldPrintFromDescriptor(analyze(channels, sampleRate));
}

const KEYS = ['keyAngle', 'keyStrength'];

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
