// The world picker is the default flow (src/main.js). `?worlds=all` pins it
// even when a URL also names a Range view; `?worlds=range` is one-world mode,
// where every song starts straight in The Range.
export function withAllWorlds(url) {
  const u = new URL(url);
  u.searchParams.set('worlds', 'all');
  return u.href;
}

export function withOneWorld(url) {
  const u = new URL(url);
  u.searchParams.set('worlds', 'range');
  return u.href;
}

// Range v2 (real terrain on WebGL2) is the default Range renderer. Headless
// CI has only software GL, where one v2 frame takes seconds, so live
// playback cannot keep up with a short fixture song. Tools that test the app
// shell (transport, HUD, pickers) rather than the Range scenery pin legacy;
// v2 itself is covered by tools/range-scene-smoke.mjs on the export clock.
export function withLegacyRange(url) {
  const u = new URL(url);
  u.searchParams.set('rangeRenderer', 'legacy');
  return u.href;
}
