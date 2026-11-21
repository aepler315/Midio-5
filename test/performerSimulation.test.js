// PerformerSimulation: the engine that owns Midio, Broshi and Midasus in every
// world but The Range (see src/sim/PerformerSimulation.js). These pin that the
// right engine is chosen, that the cast exists and keeps transport through
// every start mode, and that authored cues still reach the cast's entry points.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Simulation } from '../src/sim/Simulation.js';
import { PerformerSimulation } from '../src/sim/PerformerSimulation.js';
import { createSimulation, simulationClassFor } from '../src/sim/createSimulation.js';
import { Conductor } from '../src/core/Conductor.js';
import { ParamBus } from '../src/core/ParamBus.js';
import { Midio } from '../src/sim/Midio.js';
import { Broshi } from '../src/sim/Broshi.js';
import { Midasus } from '../src/sim/Midasus.js';
import { CueKind } from '../src/core/ConductorTrack.js';
import { makeNoteEvent, Role } from '../src/core/NoteEvent.js';
import { listWorlds } from '../src/world/Worlds.js';

const PERFORMER_WORLDS = ['nocturne', 'farside', 'fathom', 'redline', 'foundry', 'understory', 'nave'];
const timeline = [0, 1000, 2000, 30000, 59900].map(tMs => makeNoteEvent({ tMs, durMs: 600, pitch: 48, vel: .8, role: Role.RHYTHM, kick: true, src: 'midi' }));

function scene(worldId, silent = false) {
  const conductor = new Conductor();
  conductor.load({ timeline: silent ? [] : timeline, durationMs: 60000, bpm: 120, barGrid: [] });
  const sim = createSimulation(conductor, new ParamBus(), { worldId, songSeed: 3 });
  // Offscreen raster allocation needs a browser; world logic remains real.
  sim.biomes.pumpStripPrewarm = () => {};
  return sim;
}

test('the Range runs the listening Simulation; every other world runs PerformerSimulation', () => {
  assert.deepEqual(listWorlds().map(w => w.id).filter(id => id !== 'alpine').sort(), [...PERFORMER_WORLDS].sort());
  assert.equal(simulationClassFor('alpine'), Simulation);
  for (const id of PERFORMER_WORLDS) assert.equal(simulationClassFor(id), PerformerSimulation, id);
  // An unknown or removed id resolves to The Range (Worlds.resolveWorldId).
  assert.equal(simulationClassFor('cathode'), Simulation);
});

test('the listening Simulation reports no performers in any world; PerformerSimulation does', () => {
  const conductor = new Conductor();
  conductor.load({ timeline, durationMs: 60000, bpm: 120, barGrid: [] });
  const listening = new Simulation(conductor, new ParamBus(), { worldId: 'foundry', songSeed: 3 });
  try { assert.equal(listening.presentation.performers, false); } finally { listening.dispose(); }
  const sim = scene('foundry');
  try {
    assert.equal(sim.presentation.performers, true);
    assert.equal(sim.rangeNarrativeAt(), null, 'no Range listening narrative in a performer world');
  } finally { sim.dispose(); }
});

for (const world of PERFORMER_WORLDS) {
  for (const mode of ['opening', 'silence', 'middle', 'seek', 'restart']) {
    test(`${world} ${mode}: the trio exists, keeps transport and releases its subscriptions`, () => {
      const sim = scene(world, mode === 'silence');
      const conductor = sim.conductor;
      try {
        assert.ok(sim instanceof PerformerSimulation);
        assert.ok(sim.midio instanceof Midio);
        assert.ok(sim.broshi instanceof Broshi);
        assert.ok(sim.midasus instanceof Midasus);
        assert.ok(sim.performer && sim.ensemble, 'performer and ensemble are built');
        const at = mode === 'middle' || mode === 'seek' ? 30000 : 0;
        if (mode === 'seek' || mode === 'restart') sim.startAt(at);
        else sim.step(0, at);
        sim.step(10, at + 10);
        assert.ok(Math.abs(sim.heardTimeMs - (at + 10)) < 1, `heard ${sim.heardTimeMs}`);
        // Simulation's interface for Sync and recalibration.
        assert.deepEqual(sim.kickTimes, mode === 'silence' ? [] : timeline.map(e => e.tMs));
        assert.equal(sim.stageAnchor.groundY, sim.midio.groundY);
        const pose = sim.lerpState(.5);
        assert.ok(Number.isFinite(pose.midioDrawX) && Number.isFinite(pose.midioY));
      } finally {
        sim.dispose();
      }
      const remaining = [...conductor.listeners.values()].reduce((n, s) => n + s.size, 0);
      assert.equal(remaining, 0, 'dispose tears down every conductor subscription');
    });
  }
}

test('a song plays through: Midio leaves the ground and lands again', () => {
  // A steady 120 BPM kick; the opening director holds the world until the
  // song has got going, so give it twelve seconds.
  const beat = [];
  for (let t = 0; t < 20000; t += 500) beat.push(makeNoteEvent({ tMs: t, durMs: 200, pitch: 36, vel: .9, role: Role.RHYTHM, kick: true, src: 'midi' }));
  const conductor = new Conductor();
  conductor.load({ timeline: beat, durationMs: 20000, bpm: 120, barGrid: [] });
  const sim = createSimulation(conductor, new ParamBus(), { worldId: 'nocturne', songSeed: 3 });
  sim.biomes.pumpStripPrewarm = () => {};
  try {
    sim.step(0, 0);
    let airborne = false, landed = false;
    for (let t = 8; t <= 12000; t += 8) {
      sim.step(8, t);
      if (sim.jump.airborne) airborne = true;
      else if (airborne) landed = true;
    }
    assert.ok(airborne, 'he jumps');
    assert.ok(landed, 'and lands');
  } finally { sim.dispose(); }
});

/** A bare-prototype PerformerSimulation with every cue target replaced by a
 *  recorder. _applyCues touches nothing else, so the full graph isn't needed.
 *  These are the cast's cue cases #341 removed along with the cast. */
function bareSimWithCues(cues) {
  const calls = [];
  const rec = (name) => (...args) => calls.push([name, ...args]);
  const sim = Object.create(PerformerSimulation.prototype);
  sim.cues = { fired: cues };
  sim.hype = { cueDrop: rec('cueDrop') };
  sim.apotheosis = { forceTrigger: rec('forceTrigger') };
  sim.ensemble = { maybeDisc: rec('maybeDisc') };
  sim.keyDirector = { forceChange: rec('forceChange') };
  sim.calm = { cueCalm: rec('cueCalm') };
  sim.biomes = { cueMeteors: rec('cueMeteors'), cueLightning: rec('cueLightning') };
  sim.weather = { cueKind: rec('cueKind') };
  sim.camera = { shake: rec('shake') };
  sim.groundField = { impulse: rec('impulse') };
  sim.rippleFX = { trigger: rec('trigger') };
  sim.fever = { spark: rec('spark') };
  sim.perf = { particleMul: 1 };
  sim.vibe = { epic: 0.5 };
  sim.worldX = 100;
  sim.midio = { groundY: 500 };
  sim._pendingDiscReason = null;
  return { sim, calls };
}
const cue = (kind, value = 1, tMs = 1000) => ({ tMs, kind, value, bucket: 8 });

test('the cast cues reach their entry points in a performer world', () => {
  for (const [kind, expected] of [[CueKind.APOTHEOSIS, 'forceTrigger'], [CueKind.FEVER, 'spark']]) {
    const { sim, calls } = bareSimWithCues([cue(kind)]);
    sim._applyCues(1000);
    assert.equal(calls[0]?.[0], expected, `${kind} -> ${expected}`);
  }
});

test('a flourish or drop cue arms the deferred disc spin', () => {
  for (const kind of [CueKind.FLOURISH, CueKind.DROP]) {
    const { sim, calls } = bareSimWithCues([cue(kind, .75)]);
    sim._applyCues(1000);
    assert.equal(sim._pendingDiscReason, 'cue', kind);
    assert.ok(!calls.some((c) => c[0] === 'maybeDisc'), 'the disc waits for the slot after ensemble.update');
  }
});

test('a ground-pulse cue shocks the terrain and echoes it as a ripple', () => {
  const { sim, calls } = bareSimWithCues([cue(CueKind.GROUND_PULSE, .5)]);
  sim._applyCues(1000);
  assert.deepEqual(calls.map((c) => c[0]), ['impulse', 'trigger']);
});
