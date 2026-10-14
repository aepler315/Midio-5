/** @typedef {{id: string, width: number, height: number, pixels: number}} PixelGrid */
/** @typedef {{active: boolean, grid: PixelGrid|null, unit: number, minGlyphHeight: number, heatMaxOffset: number, materialMinPeriodPx: number}} PixelPolicy */

const CLASSIC = Object.freeze({ id: 'classic', width: 320, height: 180, pixels: 57600 });
const INACTIVE = Object.freeze({ active: false, grid: null, unit: 0, minGlyphHeight: 0, heatMaxOffset: 0, materialMinPeriodPx: 0 });
export const PIXEL_POLICY_VERSION = 1;

/** Resolve only supported grids; preferences and legacy callers default to Classic. @returns {PixelGrid} */
export function pixelGrid(id = 'classic') { return CLASSIC; }

/** Pixel-space dimensions only. Simulation, camera and quality remain independent. @returns {PixelPolicy} */
export function pixelRenderPolicy({ pixelated = false, grid = null, reducedMotion = false, reducedFlash = false } = {}) {
  if (!pixelated) return INACTIVE;
  const resolved = pixelGrid(typeof grid === 'string' ? grid : grid?.id);
  const unit = resolved.width / CLASSIC.width;
  return Object.freeze({ active: true, grid: resolved, unit, minGlyphHeight: 7 * unit,
    heatMaxOffset: reducedMotion ? 0 : unit, materialMinPeriodPx: 2 });
}
