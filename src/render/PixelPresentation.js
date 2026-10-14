import { applyPalette, compilePalette } from './PaletteQuantize.js';
import { sharedResidency } from './GraphicsResidency.js';
import { pixelGrid, PIXEL_POLICY_VERSION } from './PixelRenderPolicy.js';
import { PALETTES, resolvePaletteId } from './PaletteCatalog.js';

export function fitPixelRect(srcW, srcH, dstW, dstH, scaling = 'fit', origin = { x: 0, y: 0 }) {
  if (!(srcW > 0 && srcH > 0 && dstW > 0 && dstH > 0)) return { x: 0, y: 0, width: 0, height: 0, scale: 0 };
  const fit = Math.min(dstW / srcW, dstH / srcH);
  const scale = scaling === 'integer' && fit >= 1 ? Math.floor(fit) : fit;
  const width = srcW * scale, height = srcH * scale;
  let x = (dstW - width) / 2, y = (dstH - height) / 2;
  // All coordinates here are device pixels. A fractional parent origin
  // needs the opposite fractional local offset to align the absolute image.
  // Exact centering can leave opposite bars one physical pixel different.
  if (scaling === 'integer' && fit >= 1) {
    x = Math.round(origin.x + x) - origin.x;
    y = Math.round(origin.y + y) - origin.y;
  }
  return { x, y, width, height, scale };
}
let nextOwner = 0;
/** Owns only the bounded working buffer. The output belongs to the caller. */
export class PixelPresentation {
  constructor({ canvas, presentation, residency = sharedResidency() }) {
    this.canvas = canvas;
    this.residency = residency;
    this.key = `pixel-presentation:${++nextOwner}`;
    this.working = null;
    this.generation = 0;
    this.frameId = 0;
    this.failures = 0;
    this._securityGeneration = null;
    this._disposed = false;
    this.setPresentation(presentation);
  }
  _invalidateCapture() {
    this.source = null;
    this._pending = null;
    this._capture = null;
  }
  setPresentation(presentation) {
    this._invalidateCapture();
    if (JSON.stringify(presentation) === JSON.stringify(this.presentation)) return;
    this.presentation = { ...presentation };
    this.grid = presentation.pixelated ? pixelGrid(presentation.grid?.id) : null;
    this._preparePalette();
    this.generation++;
    this._securityGeneration = null;
    this.diagnostics = { requestedLook: presentation.pixelated ? (presentation.paletteId === 'none' ? 'pixel' : 'palette') : 'natural',
      effectiveLook: 'natural', paletteStatus: { applied: false, reason: null, pixels: 0 }, paletteCpuMs: 0, readbackCpuMs: 0,
      requestedGrid: this.grid?.id ?? null, effectiveGrid: this.grid, pixelPolicyVersion: PIXEL_POLICY_VERSION,
      requestedPalette: presentation.paletteId || 'none', resolvedPalette: this._resolvedPaletteId, effectivePalette: 'none',
      frame: { presented: false, generation: this.generation, reason: 'not-rendered' } };
    if (!presentation.pixelated || this.working && (this.working.width !== this.grid.width || this.working.height !== this.grid.height)) this._releaseWorking();
  }
  _preparePalette() {
    this._resolvedPaletteId = this.presentation.pixelated ? resolvePaletteId(this.presentation.paletteId, this.worldKind) : 'none';
    const colors = PALETTES[this._resolvedPaletteId]?.colors;
    this.compiledPalette = colors ? compilePalette(colors) : null;
  }
  setFrameContext({ worldKind = null } = {}) {
    if (worldKind === this.worldKind) return;
    this.worldKind = worldKind;
    const next = this.presentation.pixelated ? resolvePaletteId(this.presentation.paletteId, worldKind) : 'none';
    if (next === this._resolvedPaletteId) return;
    this._invalidateCapture();
    this.generation++; this._securityGeneration = null;
    this._preparePalette();
    this.diagnostics.resolvedPalette = next;
    this.diagnostics.frame = { presented: false, generation: this.generation, reason: 'context-changed' };
  }
  _releaseWorking() {
    this._invalidateCapture();
    this.residency.release(this.key);
    this.working = null;
  }
  failFrame(reason = 'unavailable') {
    this._invalidateCapture();
    this.failures = Math.min(Number.MAX_SAFE_INTEGER, this.failures + 1);
    const result = { presented: false, generation: this.generation, reason };
    this.diagnostics.frame = { ...result, failures: this.failures };
    return result;
  }
  beginFrame() {
    this._invalidateCapture();
    if (this._disposed) { this.failFrame('disposed'); return null; }
    const { canvas, presentation: p } = this;
    if (this._outputSize !== `${canvas.width}x${canvas.height}`) {
      this._outputSize = `${canvas.width}x${canvas.height}`;
      this.generation++; this._securityGeneration = null;
    }
    this.diagnostics.output = { width: canvas.width, height: canvas.height };
    this.diagnostics.frame = { presented: false, generation: this.generation, reason: 'in-progress' };
    let uncommitted = null;
    try {
      const outputContext = canvas.getContext('2d');
      if (!(canvas.width > 0 && canvas.height > 0) || !outputContext || outputContext.isContextLost?.()) {
        this.failFrame('output-context'); return null;
      }
      const grid = this.grid;
      if (!p.pixelated || canvas.width === grid.width && canvas.height === grid.height) {
        if (this.working) this._releaseWorking();
        this.source = canvas;
      } else {
        // A released buffer is not usable even if a JS reference survives.
        if (this.working && (this.residency.get(this.key) !== this.working || this.working.width !== grid.width || this.working.height !== grid.height)) this._releaseWorking();
        if (!this.working) {
          const reservation = this.residency.reserve({ key: this.key, bytes: grid.pixels * 4, owner: 'pixel-presentation', evictable: false });
          if (!reservation) {
            this.diagnostics.paletteStatus = { applied: false, reason: 'unavailable', pixels: 0 };
            this.failFrame('allocation-denied'); return null;
          }
          const buffer = (canvas.ownerDocument || globalThis.document).createElement('canvas');
          uncommitted = buffer;
          buffer.width = grid.width; buffer.height = grid.height;
          if (!buffer.getContext('2d')) throw Error('Working context unavailable');
          if (!this.residency.commit(reservation, buffer, c => { c.width = 0; c.height = 0; })) {
            buffer.width = 0; buffer.height = 0; uncommitted = null;
            this.residency.release(this.key);
            this.failFrame('reservation-commit'); return null;
          }
          uncommitted = null;
          this.working = buffer;
        }
        this.source = this.working;
      }
      const ctx = this.source.getContext('2d');
      if (!ctx || ctx.isContextLost?.()) throw Error('Source context unavailable');
      ctx.imageSmoothingEnabled = !p.pixelated;
      this.diagnostics.working = { width: this.source.width, height: this.source.height };
      this._pending = { generation: this.generation, outputSize: this._outputSize };
      return this.source;
    } catch {
      if (uncommitted) { uncommitted.width = 0; uncommitted.height = 0; }
      this._releaseWorking();
      this.diagnostics.paletteStatus = { applied: false, reason: 'unavailable', pixels: 0 };
      this.failFrame('source-unavailable'); return null;
    }
  }
  finishFrame() {
    if (!this.source || !this._pending || this._disposed) {
      return this.diagnostics.frame?.presented === false ? this.diagnostics.frame : this.failFrame('not-rendered');
    }
    const p = this.presentation, source = this.source, pending = this._pending;
    if (pending.generation !== this.generation || pending.outputSize !== `${this.canvas.width}x${this.canvas.height}`
      || source === this.working && this.residency.get(this.key) !== source) return this.failFrame('stale-frame');
    try {
      const sourceContext = source.getContext('2d'), outputContext = this.canvas.getContext('2d');
      if (!sourceContext || sourceContext.isContextLost?.() || !outputContext || outputContext.isContextLost?.()) return this.failFrame('context-lost');
      this.diagnostics.effectiveLook = p.pixelated ? 'pixel' : 'natural';
      let status = { applied: false, reason: null, pixels: 0 };
      if (this._resolvedPaletteId !== 'none' && p.pixelated) {
        if (this._securityGeneration === this.generation) status = { applied: false, reason: 'security', pixels: source.width * source.height };
        else status = applyPalette(source.getContext('2d'), source, { paletteId: this._resolvedPaletteId, dither: p.dither, compiled: this.compiledPalette });
        if (status.reason === 'security') this._securityGeneration = this.generation;
        if (status.applied) this.diagnostics.effectiveLook = 'palette';
      }
      this.diagnostics.paletteStatus = status;
      this.diagnostics.effectivePalette = status.applied ? this._resolvedPaletteId : 'none';
      this.diagnostics.paletteCpuMs = status.cpuMs || 0;
      this.diagnostics.readbackCpuMs = status.readbackMs || 0;
      if (source !== this.canvas) {
        const ctx = this.canvas.getContext('2d');
        if (!ctx) return this.failFrame('output-context');
        const fit = fitPixelRect(source.width, source.height, this.canvas.width, this.canvas.height, p.scaling);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.imageSmoothingEnabled = !p.pixelated;
        ctx.drawImage(source, fit.x, fit.y, fit.width, fit.height);
      }
      this._pending = null;
      const result = { presented: true, generation: this.generation, frameId: ++this.frameId };
      this.diagnostics.frame = result;
      this._capture = { ...result, canvas: source, pixelated: !!p.pixelated, scaling: p.scaling,
        grid: this.grid, paletteId: this.diagnostics.effectivePalette,
        width: source.width, height: source.height, outputSize: pending.outputSize };
      return result;
    } catch { return this.failFrame('presentation-failed'); }
  }
  getCaptureSource() {
    const c = this._capture;
    if (!c || this._disposed || c.generation !== this.generation || c.outputSize !== `${this.canvas.width}x${this.canvas.height}`
      || c.width !== c.canvas.width || c.height !== c.canvas.height
      || c.canvas === this.working && this.residency.get(this.key) !== c.canvas) return null;
    try {
      const sourceContext = c.canvas.getContext('2d'), outputContext = this.canvas.getContext('2d');
      if (!sourceContext || sourceContext.isContextLost?.() || !outputContext || outputContext.isContextLost?.()) return null;
    } catch { return null; }
    return c;
  }
  dispose() { if (this._disposed) return; this._disposed = true; this._releaseWorking(); }
}
