// Who is on stage, per world.
//
// The Range: its inhabited shore (Midio's ship, Broshi on the beach, Midasus
// in the sky) is the only place the three characters are drawn. Performers
// stay off there: their effects (drop impact, fever aura, motion blur) anchor
// to the standalone Midio, who is not drawn in the Range.
//
// Every other world: the trio performs the song in front of the scenery, as
// it did before playback went actor-free (#341). createSimulation() runs
// PerformerSimulation for these worlds, which owns the cast.
//
// Decorative actors and artificial near props stay off everywhere: their
// owners (sky ensemble, far vignettes) are not constructed, and those code
// paths would dereference null.
import { listWorlds } from './Worlds.js';

const landscape = Object.freeze({ performers: false, decorativeActors: false, artificialNearProps: false, inhabitants: true });
const stage = Object.freeze({ performers: true, decorativeActors: false, artificialNearProps: false, inhabitants: false });

/** A world object, a world id, or a world kind. */
function kindOf(world) {
  if (typeof world === 'string') return listWorlds().find((w) => w.id === world)?.kind ?? world;
  return world?.kind ?? 'alpine';
}

export function resolveLandscapePresentation(world = null) {
  return kindOf(world) === 'alpine' ? landscape : stage;
}
