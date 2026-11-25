// The song's world Songprint (songprint/worldPrint.js) off the main thread:
// about 0.2s of FFTs per minute of audio. Pure numeric code, so the worker
// returns exactly what worldPrint returns on the main thread.
import { worldPrint } from './songprint/worldPrint.js';

self.onmessage = (e) => {
  try {
    const { mono, sampleRate } = e.data || {};
    self.postMessage({ ok: true, print: worldPrint([mono], sampleRate) });
  } catch (err) {
    self.postMessage({ ok: false, error: String(err?.message || err) });
  }
};
