import { analyzeRecording, validateAudioFiles } from './Score.js';

const audioName = /\.(mp3|wav|wave|flac|oga|ogg|opus|m4a|aac|aiff?|wma|weba)$/i;
const byPath = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const noop = () => {};

// A queue retains file references, never a library of decoded buffers.
// Native directory handles and WebKit drag entries open only when selected.
function filesIn(files) {
  return Array.from(files ?? [], file => ({
    path: file.webkitRelativePath || file.name, open: () => file,
  }));
}

async function walk(entry, tracks, active, prefix = '') {
  if (!active() || !entry || entry.name.startsWith('.')) return;
  const path = prefix + entry.name;
  if (entry.kind === 'directory') {
    for await (const child of entry.values()) {
      if (!active()) return;
      await walk(child, tracks, active, path + '/');
    }
  } else if (entry.isDirectory) {
    // Chromium returns at most 100 entries per read.
    const reader = entry.createReader();
    while (active()) {
      const children = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
      if (!children.length) return;
      for (const child of children) await walk(child, tracks, active, path + '/');
    }
  } else if (audioName.test(path)) {
    const open = entry.getFile ? () => entry.getFile()
      : () => new Promise((resolve, reject) => entry.file(resolve, reject));
    tracks.push({ path, open });
  }
}

export function createPlayback({ onTrack, onStatus = noop, onError = noop, onState = noop, folderInput } = {}) {
  let context, master, source, buffer;
  let volume = .85, offset = 0, started = 0;
  let tracks = [], index = 0, scan = 0, selection, disposed = false;
  let decodeTail = Promise.resolve();

  function unlock() {
    if (!context) {
      // Fixed decode rate keeps spectral bins and the acoustic seed independent
      // of whether the user is listening on headphones, Bluetooth or HDMI.
      context = new AudioContext({ sampleRate: 44100 });
      master = context.createGain();
      master.gain.value = volume;
      master.connect(context.destination);
      context.onstatechange = onState;
    }
    // Resume in the original user gesture, before file I/O or worker awaits.
    // If the browser still blocks autoplay, toggle retries on the next tap.
    if (context.state !== 'running') context.resume().catch(() => {
      if (!disposed) onError('Press play to enable audio.');
    });
  }
  function time() {
    if (!source) return offset;
    const latency = Math.min(.35, (context.baseLatency || 0) + (context.outputLatency || 0));
    return Math.min(buffer.duration, offset + Math.max(0, context.currentTime - started - latency));
  }
  function stop() {
    if (!source) return;
    source.onended = null;
    source.stop();
    source.disconnect();
    source = null;
  }
  function play() {
    if (offset >= buffer.duration) offset = 0;
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(master);
    node.onended = () => {
      if (node !== source) return;
      node.disconnect();
      source = null;
      offset = buffer.duration;
      if (index + 1 < tracks.length) return select(index + 1);
      onState();
    };
    started = context.currentTime;
    node.start(started, offset);
    source = node;
    onState();
  }

  // decodeAudioData cannot be aborted. Serialize just the file read and
  // decode so rapid next/previous taps cannot decode a dozen songs in parallel.
  function decode(item, signal) {
    const task = decodeTail.then(async () => {
      signal.throwIfAborted();
      const file = await item.open();
      validateAudioFiles([file]);
      signal.throwIfAborted();
      const bytes = await file.arrayBuffer();
      signal.throwIfAborted();
      const decoded = await context.decodeAudioData(bytes);
      return { file, decoded };
    });
    decodeTail = task.then(noop, noop);
    return task;
  }
  async function select(start) {
    if (disposed || !tracks.length) return;
    selection?.abort();
    selection = new AbortController();
    const { signal } = selection;
    stop();
    buffer = null;
    offset = 0;
    onState();
    try {
      unlock();
      for (index = start; index < tracks.length; index++) {
        const item = tracks[index];
        onStatus('Opening ' + item.path.split('/').pop());
        let file, decoded, score;
        try {
          ({ file, decoded } = await decode(item, signal));
          if (signal.aborted) return;
          onStatus('Listening for rhythm and phrasing');
          score = await analyzeRecording(decoded, signal);
        } catch (error) {
          if (signal.aborted) return;
          if (index + 1 === tracks.length) throw error;
          continue; // One unreadable file need not stop an entire folder.
        }
        if (signal.aborted) return;
        onStatus('Building the landscape');
        await onTrack({ file, score, index, count: tracks.length, signal });
        if (signal.aborted) return;
        buffer = decoded;
        play();
        if (!signal.aborted) onStatus('');
        return;
      }
    } catch (error) {
      if (signal.aborted) return;
      onStatus('');
      onError(error.message || 'Unable to play this recording.');
    }
  }
  function enqueue(list, sort = true) {
    const playable = list.filter(({ path }) => audioName.test(path) && !/(^|\/)\./.test(path));
    if (!playable.length) return onError('Choose a folder or file containing playable audio.');
    tracks = sort ? playable.sort((a, b) => byPath.compare(a.path, b.path)) : playable;
    return select(0);
  }
  function load(files) {
    if (disposed) return;
    scan++;
    const entries = filesIn(files);
    if (entries.length) return enqueue(entries, entries.some(item => item.path.includes('/')));
  }
  async function collect(entries, ticket) {
    const active = () => !disposed && ticket === scan;
    const list = [];
    try {
      for (const entry of entries) await walk(entry, list, active);
      if (active()) return enqueue(list);
    } catch (error) {
      if (active()) onError(error.message || 'Unable to read the selected folder.');
    }
  }
  async function pickFolder() {
    if (disposed) return;
    const ticket = ++scan;
    if (typeof globalThis.showDirectoryPicker === 'function') {
      try {
        unlock();
        const directory = await globalThis.showDirectoryPicker({ mode: 'read' });
        return collect([directory], ticket);
      } catch (error) {
        if (disposed || ticket !== scan || error.name === 'AbortError') return;
      }
    }
    if (folderInput && 'webkitdirectory' in folderInput) folderInput.click();
    else onError('Folder selection is unavailable here. Choose individual recordings instead.');
  }
  function loadDrop(dataTransfer) {
    if (disposed) return;
    // Entry objects are available only during the synchronous drop event.
    const entries = Array.from(dataTransfer.items || [], item => item.webkitGetAsEntry?.()).filter(Boolean);
    if (!entries.some(item => item.isDirectory)) return load(dataTransfer.files);
    try { unlock(); }
    catch (error) { return onError(error.message); }
    return collect(entries, ++scan);
  }
  function folderChanged() {
    load(folderInput.files);
    folderInput.value = '';
  }
  folderInput?.addEventListener('change', folderChanged);
  return {
    load, pickFolder, loadDrop, time,
    playing: () => !!source && context.state === 'running',
    next: () => select((index + 1) % tracks.length),
    prev: () => select((index + tracks.length - 1) % tracks.length),
    toggle() {
      if (!buffer || disposed) return;
      if (source && context.state === 'running') {
        offset = time();
        stop();
        onState();
      } else {
        unlock();
        if (!source) play();
      }
    },
    seek(seconds) {
      if (!buffer || !Number.isFinite(seconds)) return;
      const restart = !!source;
      stop();
      offset = Math.min(buffer.duration, Math.max(0, seconds));
      if (restart && offset < buffer.duration) play();
      else onState();
    },
    volume(value) {
      if (!Number.isFinite(value)) return;
      volume = Math.max(0, Math.min(1, value));
      master?.gain.setTargetAtTime(volume, context.currentTime, .01);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      selection?.abort();
      folderInput?.removeEventListener('change', folderChanged);
      stop();
      tracks = [];
      buffer = null;
      if (context) {
        context.onstatechange = null;
        master.disconnect();
        return context.close();
      }
    },
  };
}
