// The title/loader backdrop: the one moment in Midio that used to be a
// dead, static gradient. Before a song starts the stage canvas is never
// drawn (frame() returns early while !running), so the player's very first
// impression was a flat #0a0a14 rectangle behind the loader panel. This
// module paints the blue-hour range behind the loader: a moon, forested
// ridges, stars in the upper sky, and the cyan star beside the rose fox.
// No audio, no sim.
//
// Everything is seeded (mulberry32) so the composition is deterministic
// per page load and unit-testable without a canvas.
import { mulberry32 } from '../utils/math.js';
import { drawBlueHourTitle, drawBlueHourDuo } from '../world/alpine/BlueHour.js';

export const STAR_COUNT = 140;
export const NEBULA_COUNT = 3;

/** Where the trio stands on the title stage. Kept in the lower band so
 *  they read around (not under) the title card, which sits top-center. */
export function trioLayout(w = 1280, h = 720) {
  return {
    midasus: { x: w * 0.78, y: h * 0.70, scale: 3.1 },
    midio:   { x: w * 0.50, y: h * 0.78, scale: 2.2 },
    broshi:  { x: w * 0.22, y: h * 0.80, scale: 1.9 },
  };
}

/** Build the deterministic starfield + nebula layout for a given seed. */
export function buildBackdropLayout(seed = 1, w = 1280, h = 720) {
  const rand = mulberry32(seed >>> 0);
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: rand() * w,
      // Full stage: the trio is wireframe, so stars behind them still read
      // as sky. A 0.72 cut left the lower third empty and the field looked
      // like a cluster hovering in the middle of the title.
      y: rand() * h,
      r: 0.4 + rand() * 1.3,
      phase: rand() * Math.PI * 2,
      speed: 0.6 + rand() * 1.4,
      hue: rand() < 0.5 ? 0 : 200 + rand() * 60, // warm gold vs cool blue
    });
  }
  const nebulae = [];
  for (let i = 0; i < NEBULA_COUNT; i++) {
    nebulae.push({
      x: rand() * w,
      y: rand() * h * 0.6,
      r: 120 + rand() * 160,
      hue: rand() * 360,
      alpha: 0.05 + rand() * 0.05,
    });
  }
  return { stars, nebulae };
}

export class TitleBackdrop {
  constructor({ seed = 1, width = 1280, height = 720, tonic = null } = {}) {
    this.width = width;
    this.height = height;
    this.layout = buildBackdropLayout(seed, width, height);
    this.tonic = tonic;
  }

  /** Draw one frame at time tSec. The plate is the blue-hour range; stars
   *  stay in the upper sky so they don't speckle the forest. */
  draw(ctx, tSec) {
    const { width: w, height: h } = this;
    ctx.save();
    drawBlueHourTitle(ctx, w, h, tSec);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h * 0.4);
    ctx.clip();
    this._drawStars(ctx, tSec);
    ctx.restore();
    const duo = {
      cyan: { x: w * 0.36, y: h * 0.68, scale: w * 0.058 },
      rose: { x: w * 0.52, y: h * 0.73, scale: w * 0.046 },
    };
    if (this.tonic != null) duo.cyan.kick = ((this.tonic % 12) / 12) * 0.2;
    drawBlueHourDuo(ctx, { ...duo, timeMs: tSec * 1000 });
    ctx.restore();
  }

  _drawStars(ctx, tSec) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.layout.stars) {
      const tw = 0.5 + 0.5 * Math.sin(tSec * s.speed * 2 + s.phase);
      const alpha = 0.25 + 0.55 * tw;
      ctx.fillStyle = `hsla(${s.hue.toFixed(0)},70%,${(70 + 20 * tw).toFixed(0)}%,${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (0.7 + 0.5 * tw), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
