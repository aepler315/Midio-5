import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeRecording } from '../src/landscape/Score.js';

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
