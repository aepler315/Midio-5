// The song-DNA pipeline without a hash (the Songprint rule): the world print's
// continuous key angle sets the palette's base hue, every song draws the same
// candidate set, and a near-identical song therefore gets a near-identical
// palette instead of an unrelated one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { worldPrint, worldPrintFromDescriptor, isWorldPrint, snapshotWorldPrint, WORLD_PRINT_VERSION } from '../src/audio/songprint/worldPrint.js';
import { buildSongDNA, keyHueFromPrint } from '../src/world/dna/SongDNA.js';
import { synthesizePalette, synthesizeSectionPalettes, baseHueFor, paletteDnaFor } from '../src/world/dna/PaletteSynth.js';
import { hexToOklab, oklabDelta } from '../src/world/dna/OklchColor.js';
import { CHARTS, TAKES, synthSong } from './helpers/songprintSynth.js';

const RATE = 22050;
const printOf = (chart, take = TAKES.studio) => worldPrint([synthSong(CHARTS[chart], take, RATE)], RATE);
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
const palDistance = (p, q) => {
  const hexes = (x) => [...x.sky, x.silhouette];
  const a = hexes(p), b = hexes(q);
  return a.reduce((s, h, i) => s + oklabDelta(hexToOklab(h), hexToOklab(b[i])), 0) / a.length;
};
function rnd(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}

test('a world print is Float32-exact and survives the analysis cache exactly', () => {
  const print = printOf('lantern');
  assert.ok(isWorldPrint(print));
  assert.equal(print.version, WORLD_PRINT_VERSION);
  assert.deepEqual(snapshotWorldPrint(JSON.parse(JSON.stringify(print))), print);
  assert.equal(worldPrintFromDescriptor({ slices: 0 }), null);
  assert.equal(snapshotWorldPrint({ version: WORLD_PRINT_VERSION, keyAngle: NaN, keyStrength: .5 }), null);
});

test('the print hue lands where the tonic hue did for a major key', () => {
  // lantern: Am F C G (the C major collection); harbour: D major.
  assert.ok(hueGap(keyHueFromPrint(printOf('lantern')), 0) < 20, `lantern ${keyHueFromPrint(printOf('lantern'))}`);
  assert.ok(hueGap(keyHueFromPrint(printOf('harbour')), 60) < 20, `harbour ${keyHueFromPrint(printOf('harbour'))}`);
});

test('the palette takes its base hue from the print, else from the tonic', () => {
  const data = { durationMs: 120000, bpm: 100 };
  const withPrint = buildSongDNA({ ...data, songprint: printOf('harbour') });
  assert.ok(Number.isFinite(withPrint.keyHueDeg));
  assert.equal(baseHueFor(withPrint), withPrint.keyHueDeg);
  const without = buildSongDNA(data);
  assert.equal(without.keyHueDeg, null);
  assert.equal(baseHueFor(without) % 30, 0, 'the tonic fallback sits on the 30-degree grid');
});

test('the same song played twice gets the same palette, and nothing is a hash of its length', () => {
  const songprint = printOf('lantern');
  const a = synthesizePalette(buildSongDNA({ durationMs: 200000, bpm: 96, songprint })).profile;
  const b = synthesizePalette(buildSongDNA({ durationMs: 200000, bpm: 96, songprint })).profile;
  assert.deepEqual(a, b);
  // One millisecond longer used to change the seed and so the whole palette.
  const longer = synthesizePalette(buildSongDNA({ durationMs: 200001, bpm: 96, songprint })).profile;
  assert.ok(palDistance(a, longer) < .01, `a 1 ms longer recording moved the palette ${palDistance(a, longer)}`);
});

test('a small change to the song moves the palette a little; another song moves it a lot', () => {
  const r = rnd(11), base = buildSongDNA({ durationMs: 200000, bpm: 110 });
  const nudged = [], other = [];
  for (let i = 0; i < 40; i++) {
    const dna = { ...base, keyHueDeg: r() * 360, harmonicComplexity: r(), energyMean: r(), tempoHeat: r(), keyConfidence: r(), isMajor: r() > .5 };
    const a = synthesizePalette(dna).profile;
    nudged.push(palDistance(a, synthesizePalette({ ...dna, keyHueDeg: dna.keyHueDeg + 3, energyMean: dna.energyMean + .02 }).profile));
    other.push(palDistance(a, synthesizePalette({ ...dna, keyHueDeg: r() * 360, harmonicComplexity: r(), energyMean: r() }).profile));
  }
  const median = (xs) => [...xs].sort((x, y) => x - y)[xs.length >> 1];
  assert.ok(median(nudged) < .02, `nudged median ${median(nudged)}`);
  assert.ok(median(nudged) < median(other) / 5, `nudged ${median(nudged)} vs another song ${median(other)}`);
});

test('the composition traits belong to the song: a transposed, re-toned live take keeps them', () => {
  const traits = (p) => [p.focus, p.even, p.odd, p.motion];
  const studio = traits(printOf('lantern')), live = traits(printOf('lantern', TAKES.live));
  const other = traits(printOf('ember'));
  const gap = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  assert.ok(gap(studio, live) < gap(studio, other) / 3,
    `same song ${gap(studio, live).toFixed(3)} vs another song ${gap(studio, other).toFixed(3)}`);
});

test('only the palette reads the traits; the DNA keeps its own fields', () => {
  const songprint = printOf('harbour');
  const dna = buildSongDNA({ durationMs: 120000, bpm: 132, songprint });
  assert.deepEqual(dna.paletteTraits, { focus: songprint.focus, even: songprint.even, odd: songprint.odd, motion: songprint.motion });
  const pal = paletteDnaFor(dna);
  assert.notEqual(pal, dna);
  assert.equal(pal.keyConfidence, 0);
  assert.ok(pal.harmonicComplexity > 0 && pal.harmonicComplexity < 1);
  assert.notEqual(dna.keyConfidence, 0, 'the song DNA itself is untouched');
  assert.equal(paletteDnaFor(pal), pal, 'idempotent');
  const plain = buildSongDNA({ durationMs: 120000, bpm: 132 });
  assert.equal(paletteDnaFor(plain), plain, 'no print, no substitution');
});

test("a section's own shift survives the trait substitution", () => {
  const dna = buildSongDNA({ durationMs: 200000, bpm: 96, songprint: printOf('lantern'), structure: { labels: ['A', 'B', 'A', 'C'] } });
  const { palettes } = synthesizeSectionPalettes(dna, 'strip');
  assert.equal(palettes.length, 3);
  const skies = new Set(palettes.map((p) => p.sky.join()));
  assert.equal(skies.size, 3, 'each section label keeps its own palette');
});
