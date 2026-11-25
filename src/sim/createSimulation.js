// Picks the simulation engine for a world. Worlds whose presentation has
// performers (every world but The Range) run PerformerSimulation, which owns
// Midio, Broshi and Midasus; The Range runs the listening Simulation, whose
// trio lives on the inhabited shore (LandscapePresentation.js).
import { Simulation } from './Simulation.js';
import { PerformerSimulation } from './PerformerSimulation.js';
import { getWorld } from '../world/Worlds.js';
import { resolveLandscapePresentation } from '../world/LandscapePresentation.js';

export function simulationClassFor(worldId) {
  return resolveLandscapePresentation(getWorld(worldId)).performers ? PerformerSimulation : Simulation;
}

export function createSimulation(conductor, paramBus, options = {}) {
  const Engine = simulationClassFor(options.worldId);
  return new Engine(conductor, paramBus, options);
}
