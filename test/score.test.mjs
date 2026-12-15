import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeRecording } from '../src/landscape/Score.js';
import { estimateTempo } from '../src/audio/OnsetDetector.js';

// Small decoded fixtures only. No sound generator belongs in the player.
function fixture(seconds, sample, stereo = false, sampleRate = 16000) {
  const left = Float32Array.from({ length: Math.round(seconds * sampleRate) }, (_, i) => sample(i / sampleRate));
  const channels = stereo ? [left, left.map(s => -s)] : [left];
  return { length: left.length, duration: left.length / sampleRate, numberOfChannels: channels.length,
    sampleRate, getChannelData: c => channels[c] };
}
const tone = (hz, t) => Math.sin(2 * Math.PI * hz * t);

test('score tracks quiet, attack, phrase, weather and return, including antiphase stereo', async () => {
  const input = fixture(24, t => t < 8 || t >= 16
    ? .035 * tone(5100, t) : .7 * tone(96, t), true);
  const left = input.getChannelData(0).slice();
  const score = await analyzeRecording(input);
  assert.deepEqual(input.getChannelData(0), left);
  assert.deepEqual(input.getChannelData(1), left.map(s => -s));
  const quiet = score.at(4), loud = score.at(12);
  assert.ok(quiet.treble > quiet.bass && loud.bass > .7 && loud.treble < .05);
  assert.ok(quiet.energy < .3 && score.at(20).phrase < .3);
  assert.ok(loud.energy > .8 && loud.phrase > .7 && loud.wind > quiet.wind && loud.storm > quiet.storm);
  assert.ok(score.at(8.025).attack > .4 && score.at(9).attack < .05);
  assert.ok(score.at(8).transition > .65 && score.at(16).transition > .65);
  assert.ok(loud.transition < .15);
  assert.equal(loud.bands.length, 16);
  assert.ok(loud.bands instanceof Float32Array);
  for (let i = 0; i < 250; i++) {
    const { bands, ...state } = score.at(i / 10);
    for (const v of [...bands, ...Object.values(state)]) assert.ok(v >= 0 && v <= 1);
  }
});

test('score uses measured beat phase and keeps the region seed and sampling deterministic', async () => {
  const drums = fixture(16, t => Math.exp(-26 * (t % .5)) * tone(90, t));
  const score = await analyzeRecording(drums);
  assert.ok(Math.abs(score.bpm - 120) < 1, '120 BPM, got ' + score.bpm);
  assert.ok(score.at(6.025).beat > .5 && score.at(6.25).beat < .3);
  const frame = score.at(7.034);
  score.at(12);
  assert.deepEqual(score.at(7.034), frame);
  const repeat = await analyzeRecording(drums);
  assert.equal(repeat.seed, score.seed);
  assert.equal(score.seed >>> 0, score.seed);
  assert.deepEqual(repeat.at(7.034), frame);
  const other = await analyzeRecording(fixture(16, t => tone(350, t)));
  assert.notEqual(other.seed, score.seed);
});

test('silence and tiny buffers have no invented musical pulse or illumination', async () => {
  for (const seconds of [0.001, 3]) {
    const score = await analyzeRecording(fixture(seconds, () => 0));
    assert.equal(score.bpm, 0);
    for (const t of [-1, 0, 1.5, seconds, 40]) {
      const { bands, ...state } = score.at(t);
      assert.ok([...bands, ...Object.values(state)].every(v => v === 0));
    }
  }
});

test('a timbral section change carries a reveal even with sustained equal loudness', async () => {
  const score = await analyzeRecording(fixture(20, t => tone(t < 10 ? 440 : 1250, t)));
  assert.ok(Math.abs(score.at(5).energy - score.at(15).energy) < .05);
  assert.ok(score.at(10).transition > .75);
  assert.ok(score.at(5).transition < .05);
  assert.equal(score.bpm, 0);
});

test('stereo spread follows phase through block boundaries without treating panning as width', async () => {
  for (const rate of [16000, 44100]) {
    const input = fixture(10, t => .4 * tone(375, t), true, rate);
    const right = input.getChannelData(1);
    for (let i = 0; i < right.length; i++) {
      const t = i/rate;
      if (t < 2) right[i] *= -.5; // same signal at a different gain
      else if (t < 3) right[i] = 0;
      else if (t < 6) right[i] = .4 * Math.cos(2 * Math.PI * 375 * t);
      else if (t >= 9) right[i] *= -1;
    }
    const score = await analyzeRecording(input);
    assert.ok(score.at(1).spread < .001);
    assert.equal(score.at(2.5).spread, 0);
    const open = score.at(4);
    assert.ok(Math.abs(open.spread - Math.SQRT1_2) < .01);
    assert.ok(score.at(8).spread > .99 && score.at(8).energy > .9);
    assert.ok(score.at(9.75).spread < .001);
    assert.deepEqual(score.at(4), open);
    assert.equal((await analyzeRecording(fixture(1, t => tone(375,t)))).at(.5).spread, 0);
  }
});

test('texture follows sustained energy across bands and ignores a brief burst or near silence', async () => {
  const chord = t => [90,210,420,830,1700,3600,6200].reduce((v,hz) => v + .1 * tone(hz,t), 0);
  const score = await analyzeRecording(fixture(12, t => {
    if (t < 2) return .3 * tone(420,t);
    if (t >= 9) return .0001 * chord(t);
    return (t >= 3 && t < 3.06) || (t >= 4 && t < 8) ? chord(t) : 0;
  }));
  assert.ok(score.at(1).texture < .03);
  assert.ok(score.at(3.05).texture < .05);
  assert.ok(score.at(6).texture > .55);
  assert.equal(score.at(10).texture, 0);
});

test('a centred bass under a wide chord cannot collapse the stereo framing band', async () => {
  const bass = t => .7 * tone(82,t);
  const chord = t => t < 3 ? 0 : .1 * tone(800,t);
  const input = fixture(6, t => bass(t) + chord(t), true, 48000);
  const right = input.getChannelData(1);
  for (let i = 0; i < right.length; i++) right[i] = bass(i/48000) - chord(i/48000);
  const score = await analyzeRecording(input);
  assert.ok(score.at(2).spread < .001);
  assert.ok(score.at(5).spread > .99);
});

test('a widening note hands light up the relief without stacking or losing the beat', async () => {
  const input = fixture(14, t => t < 12 ? .4 * tone(800, t) : 0, true);
  const right = input.getChannelData(1);
  for (let i = 0; i < right.length; i++) {
    const t = i / input.sampleRate;
    const phase = t < 4 ? 0 : t < 8 ? Math.PI / 3 : Math.PI;
    right[i] = t < 12 ? .4 * Math.sin(2 * Math.PI * 800 * t + phase) : 0;
  }
  const score = await analyzeRecording(input);
  const weights = t => {
    const s = score.at(t);
    return [s.basin, s.ridgeLeft + s.ridgeRight, s.skyline];
  };
  assert.ok(weights(2)[0] > .95);
  assert.ok(weights(7)[1] > .8);
  assert.ok(weights(11)[2] > .95);
  assert.deepEqual(weights(13), [0,0,0]);
  let previous = weights(1);
  for (let i = 41; i < 460; i++) {
    const w = weights(i / 40);
    assert.ok(Math.abs(w[0] + w[1] + w[2] - 1) < .001);
    assert.ok(w.every((v,j) => Math.abs(v - previous[j]) < .23));
    previous = w;
  }
  const sample = score.at(4.335);
  score.at(11);
  assert.deepEqual(score.at(4.335), sample);
});

test('swapping channels mirrors the two slopes without changing the route', async () => {
  const input = fixture(6, t => .3 * tone(2000, t), true);
  const right = input.getChannelData(1);
  for (let i = 0; i < right.length; i++) {
    right[i] = .15 * Math.sin(2 * Math.PI * 2000 * i / input.sampleRate + .63);
  }
  const original = (await analyzeRecording(input)).at(3);
  const swap = (await analyzeRecording({ ...input, getChannelData:c => input.getChannelData(1-c) })).at(3);
  assert.ok(original.ridgeLeft > original.ridgeRight + .1);
  assert.ok(Math.abs(original.ridgeLeft - swap.ridgeRight) < .0001);
  assert.ok(Math.abs(original.ridgeRight - swap.ridgeLeft) < .0001);
  assert.ok(Math.abs(original.skyline - swap.skyline) < .0001);
  assert.ok(Math.abs(original.basin - swap.basin) < .0001);
  const mono = await analyzeRecording(fixture(6,t => tone(2000,t)));
  assert.equal(mono.at(2).ridgeLeft,mono.at(2).ridgeRight);
});

test('the two spectrum imprints use recorded history, including after a seek', async () => {
  const score = await analyzeRecording(fixture(6,t => tone(t < 3 ? 170 : 4250, t)));
  const out = new Float32Array(16);
  score.echoAt(3.39, out);
  const near = score.at(3.13), far = score.at(2.87);
  assert.ok(out.every((x,i) => Math.abs(x - .65*near.bands[i] - .35*far.bands[i]) < 1e-6));
  const original = out.slice();
  score.echoAt(0, out);
  assert.ok(out.every(x => x === 0));
  score.echoAt(3.39, out);
  assert.deepEqual(out, original);
});

test('repeated accents distinguish four subdivisions from a faster three-step alias', () => {
  for (const [bpm, accent] of [[90.667, .7], [94, .7], [98, .4]]) {
    const step = 40 * 60 / (4 * bpm);
    const flux = Float32Array.from({ length: 2200 }, (_, i) => {
      const tick = Math.round(i / step);
      const gain = 1 + (tick % 4 ? 0 : accent) + (tick % 8 ? 0 : accent);
      return gain * Math.exp(-(((i - tick * step) / .8) ** 2));
    });
    const tempo = estimateTempo(flux, 40, [], { checkRepeats: true });
    assert.ok(Math.abs(tempo.bpm - bpm) < .2, 'measured ' + tempo.bpm);
  }
});

test('changing songs aborts a worker and never transfers decoded playback data', async t => {
  const original = globalThis.Worker;
  t.after(() => {
    if (original) globalThis.Worker = original;
    else delete globalThis.Worker;
  });
  const input = fixture(16, t => tone(80, t));
  let terminated = false, sent = false;
  globalThis.Worker = class {
    postMessage(payload, transfer) {
      assert.ok(!transfer.includes(input.getChannelData(0).buffer));
      assert.ok(transfer.reduce((n, b) => n + b.byteLength, 0) < input.length * 4);
      sent = true;
    }
    terminate() { terminated = true; }
  };
  const controller = new AbortController();
  const pending = analyzeRecording(input, controller.signal);
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
  assert.ok(sent && terminated);
  await assert.rejects(analyzeRecording(input, controller.signal), { name: 'AbortError' });
});
