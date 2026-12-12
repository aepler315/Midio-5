import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayback } from '../src/landscape/Playback.js';

const file = name => ({ name, size: 1000, arrayBuffer: async () => new ArrayBuffer(1000) });

function harness(t, options = {}) {
  const original = globalThis.AudioContext;
  const sources = [], tracks = [], errors = [], statuses = [];
  let context, gain;
  globalThis.AudioContext = class {
    constructor({ sampleRate }) {
      context = this;
      this.state = 'running';
      this.currentTime = 0;
      assert.equal(sampleRate, 44100);
    }
    createGain() {
      gain = { setTargetAtTime(value) { this.value = value; } };
      return { gain, connect() {}, disconnect() {} };
    }
    createBufferSource() {
      const node = {
        connect() {}, disconnect() {}, stop() { this.stopped = true; },
        start(when, offset) { this.at = offset; },
      };
      sources.push(node);
      return node;
    }
    async decodeAudioData(bytes) {
      if (!bytes.byteLength) throw new Error('Corrupt audio');
      return { sampleRate: 8000, duration: 3, numberOfChannels: 1, length: 24000,
        getChannelData: () => new Float32Array(24000) };
    }
    async close() { this.state = 'closed'; }
  };
  const playback = createPlayback({
    onTrack: track => tracks.push(track),
    onStatus: status => statuses.push(status),
    onError: message => errors.push(message),
    ...options,
  });
  t.after(() => {
    playback.dispose();
    if (original) globalThis.AudioContext = original;
    else delete globalThis.AudioContext;
  });
  return { playback, tracks, sources, statuses, errors, context: () => context, gain: () => gain };
}

test('audio clock drives seek, pause, replay and bounded gain with a single source', async t => {
  const { playback: p, sources, context, gain, statuses } = harness(t);
  p.volume(.3);
  await p.load([file('one.flac')]);
  assert.equal(statuses.at(-1), '');
  assert.equal(gain().value, .3);
  p.volume(2);
  assert.equal(gain().value, 1);
  assert.ok(p.playing());
  context().currentTime = .7;
  assert.equal(p.time(), .7);
  p.seek(1.5);
  assert.ok(sources[0].stopped);
  assert.equal(sources.at(-1).at, 1.5);
  await p.toggle();
  context().currentTime = 12;
  assert.equal(p.time(), 1.5);
  p.seek(.2);
  assert.equal(p.playing(), false);
  await p.toggle();
  assert.equal(sources.at(-1).at, .2);
  await sources.at(-1).onended();
  assert.equal(p.time(), 3);
  assert.equal(p.playing(), false);
  await p.toggle();
  assert.equal(sources.at(-1).at, 0);
  p.dispose();
  assert.equal(context().state, 'closed');
  assert.equal(p.playing(), false);
});

test('folder input is sorted naturally, skips artwork and advances until the last recording', async t => {
  const { playback: p, tracks, sources } = harness(t);
  const files = ['10.ogg', '2.mp3', 'cover.jpg', '._extra.mp3', '1.wav'].map(name =>
    ({ ...file(name), webkitRelativePath: 'Album/' + name }));
  await p.load(files);
  assert.deepEqual([tracks[0].file.name, tracks[0].index, tracks[0].count], ['1.wav', 0, 3]);
  await sources.at(-1).onended();
  assert.equal(tracks.at(-1).file.name, '2.mp3');
  await p.next();
  assert.equal(tracks.at(-1).file.name, '10.ogg');
  await sources.at(-1).onended();
  assert.equal(p.playing(), false);
  await p.next();
  assert.equal(tracks.at(-1).file.name, '1.wav');
  await p.prev();
  assert.equal(tracks.at(-1).file.name, '10.ogg');
});

test('a replaced world cannot start playback, included corrupt tracks do not block good audio', async t => {
  const pending = Promise.withResolvers(), started = Promise.withResolvers();
  const { playback: p, sources } = harness(t, {
    async onTrack({ file, signal }) {
      if (file.name === 'old.mp3') {
        started.resolve(signal);
        await pending.promise;
      }
    },
  });
  const old = p.load([file('old.mp3')]);
  const signal = await started.promise;
  assert.equal(sources.length, 0);
  await p.load([{ ...file('bad.mp3'), arrayBuffer: () => new ArrayBuffer(0) }, file('new.wav')]);
  assert.ok(signal.aborted && p.playing());
  pending.resolve();
  await old;
  assert.equal(sources.length, 1);
  assert.ok(!sources[0].stopped);
});

test('recursive drag reads every directory page, then opens only the requested track', async t => {
  const { playback: p, tracks, errors } = harness(t);
  const opened = [];
  const audio = name => ({ name, isFile: true, file(cb) { opened.push(name); cb(file(name)); } });
  const pages = [[audio('B.ogg')], [audio('A.ogg')], []];
  const dir = { isDirectory: true, name: 'Set', createReader: () => ({ readEntries: cb => cb(pages.shift()) }) };
  await p.loadDrop({ items: [{ kind: 'file', webkitGetAsEntry: () => dir }] });
  assert.equal(tracks[0].count, 2);
  assert.deepEqual(opened, ['A.ogg']);
  await p.load([file('text.txt')]);
  assert.equal(errors.length, 1);
  assert.ok(p.playing());
});

test('a newer file wins over a slow native folder scan and closing the picker keeps playback', async t => {
  const original = globalThis.showDirectoryPicker;
  t.after(() => {
    if (original) globalThis.showDirectoryPicker = original;
    else delete globalThis.showDirectoryPicker;
  });
  const { playback: p, tracks, errors } = harness(t);
  const directory = Promise.withResolvers();
  globalThis.showDirectoryPicker = () => directory.promise;
  const pending = p.pickFolder();
  await p.load([file('latest.ogg')]);
  directory.resolve({ kind: 'directory', name: 'old', async *values() {
    yield { kind: 'file', name: 'old.mp3', getFile: () => file('old.mp3') };
  } });
  await pending;
  globalThis.showDirectoryPicker = async () => { throw new DOMException('Cancelled', 'AbortError'); };
  await p.pickFolder();
  assert.ok(p.playing());
  assert.deepEqual(tracks.map(track => track.file.name), ['latest.ogg']);
  assert.deepEqual(errors, []);
});

test('oversize files fail before reading bytes and the error survives clearing loading state', async t => {
  let opened = false, message;
  const show = update => { message = update; };
  const { playback: p } = harness(t, { onError: show, onStatus: show });
  await p.load([{ ...file('large.wav'), size: 300 * 1024 ** 2, arrayBuffer() { opened = true; } }]);
  assert.equal(opened, false);
  assert.equal(p.playing(), false);
  assert.match(message, /byte limit/);
});
