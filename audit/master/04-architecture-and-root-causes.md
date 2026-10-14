# Current architecture and root causes

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

Target: **6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89**. The architecture below reflects actual runtime boundaries. A module on disk, a successful import, an update call and a visible draw are separate facts. Related detail: [verified findings](03-verified-findings.md), [audio](07-audio-and-reactivity.md), [rendering](05-rendering-and-performance.md), [work packages](08-master-implementation-plan.md).

## Runtime and trust map

```mermaid
flowchart TD
  Entry[Upload / local library / URL / Plex / sample] --> Selection[Selection ticket, load generation and abort]
  Selection --> Decode[AudioEngine decode and original playback]
  Decode --> Analysis[Opening/full analysis and cache]
  Analysis --> Workers[Pitch / structure / fingerprint workers]
  Selection --> Identity[Local metadata and optional lyric grounding]
  Workers --> Data[Timeline, energy, rhythm, pitch, structure]
  Identity --> Data
  Data --> Session[Prepared versus running session adoption]
  Session --> Conductor[Conductor and heard-time policy]
  Conductor --> Sim[120 Hz fixed-step Simulation]
  Sim --> Biomes[BiomeManager world schedule, cues and history]
  Biomes --> Canvas[Seven illustrated painters / legacy Range]
  Biomes --> Range[RangePresentation -> RangeScene WebGL2]
  Range --> Compose[Canvas partition compositor]
  Canvas --> Compose
  Compose --> Present[PresentingRenderer / PixelPresentation / optional wash]
  Present --> Export[Screen / SongRecorder / fixed-clock export]
  Prefs[Independent flash and motion choices] --> Sim
  Prefs --> Present
  Budget[GraphicsResidency + CanvasResidency] --> Range
  Budget --> Present
  Cadence[FrameCadence + PerfGovernor] --> Biomes
  Library[IndexedDB metadata + file handles] --> Entry
  Ridge[Ridgeview separate app] -. candidate techniques only .-> Range
```

The root is browser-native ESM, Canvas 2D, Web Audio and IndexedDB. Range v2 is active WebGL2 inside the Canvas presentation; a `canvas` presentation backend does not mean CPU-only terrain. Root publication uses `tools/stage-site.mjs`, not an invented frontend build/typecheck command. It verifies a locally bundled Three subset and terrain/material assets. Ridgeview has a separate entry, streaming terrain, units and renderer; it is not included in normal root staging.

Normal audio playback uses the original recording and mutes timeline synthesis. Multiple uploaded files are aligned stems. The built-in sample still needs synthesis. Default entry deliberately selects Range; `?worlds=all` exposes the eight-world chooser. `LandscapePresentation` deliberately disables performers, decorative actors, artificial near props and inhabitants. Old actor algorithms and test fixtures are not automatic runtime features or automatic deletion candidates.

The fixed live display lead is **52 ms**, not Argon's stated 16.7 ms; `src/core/ChoreoClock.js` documents its empirical origin. Export uses its own explicit clock/lead policy. A fixed value is not a measurement of every display or Bluetooth device.

## Root cause 1: a byte ledger does not automatically own a dependency graph

Prepared terrain retains decoded data, material packs, geometry and other resources. #450/#451 add material leases and holder-aware reclamation and correct render-target reuse. They do not establish a complete lifetime contract for every decoded CPU terrain owner. A ledger can evict a CPU record and remove its charge while a live prepared view still references the underlying typed arrays. This is a demonstrated accounting/lifetime invariant failure; it is not a measured GPU leak rate.

Use explicit holder/lease relationships at acquisition and retirement, with reservation identity checked on stale completion. A usable prepared view must imply live dependencies. Current/protected/preparing holders must be accounted and protected, while an idle cache may be reclaimed through its full ownership closure. Reserve before allocation and release exactly once. Never solve newly visible pressure by blindly raising budgets.

Travel, relief and in-progress bake Canvas owners need the same discipline. Their persistence across an owner's `dispose()` is demonstrable; cumulative retention after the whole owner becomes unreachable requires heap evidence. Avoid conflating their untracked scratch with RangePresentation's already-accounted travel scratch. Ownership work precedes compositing optimizations because a new target/pass otherwise creates another untracked lifetime.

## Root cause 2: completion at one layer is mistaken for completion at another

Library request success is not transaction commit. Reading a row in one transaction and writing a merged copy in another also loses concurrent disjoint updates. The smallest correction is one readwrite transaction with commit-aware resolution, including batch/scanner merge paths; no schema rewrite is necessary.

Similarly, a lyric promise mutating prepared data is not adoption by an already-constructed BiomeManager. A selection-generation guard prevents stale publication but does not provide current-session incremental adoption. Local identity should be published independently of slower network grounding. A late lyric revision needs an explicit generation-checked adoption path that preserves audio, tour/camera commitments, cue cursors and already displayed history.

A fingerprint worker promise is another missing completion contract: cancellation, startup/post failure, error/messageerror and a silent-worker deadline must all settle and release resources. Sample synth teardown must stop scheduled fallback voices, not only the SoundFont side of a router.

## Root cause 3: policies duplicated across producers and consumers

Motion and flashing are independent preferences. #450/#451 fixed storage fallback, major visible motion paths, cut flashes and selected-cap quality behavior. Shared `WorldMusic` and remaining Foundry/Fathom consumers still need a precisely defined motion contract. Preserve low-motion musical light cues; do not zero every signal indiscriminately.

Constellation eligibility differs between update and drawing at a quality boundary. Centralize that eligibility while retaining world identity. A broad smoke test can confirm that a page changes pixels while the specific constellation pass remains absent; tests must install a visible eligible fixture.

Actor presentation gates also wrap some legacy effects. This is documented restraint, not evidence that all musical behavior should be restored. Producers such as Hype/Key still have other live consumers. Any new landscape cue should use intentional scene semantics and heard time rather than copying actor positional assumptions.

## Root cause 4: approximation choices lack the right invariants

Integer-period global beat-phase search accumulates a long-observation bias. Fix the estimator's fractional phase/tempo contract and version dependent caches; do not patch a constant at the renderer.

External lyric timestamps need ordered, finite, duration-bounded intervals at admission and after fusion. Shader derivatives and smoothstep need defined mathematical/control-flow domains before visual tuning. Input normalization needs to happen at Ridgeview's public preset boundary. These are small invariants with direct tests, not reasons for a global architecture rewrite.

## Root cause 5: evidence boundaries are easy to overstate

A generated frame establishes rendered behavior for its captured settings. A draw-call count does not establish milliseconds, copying between GPU-backed canvases does not necessarily read pixels through CPU memory, and estimated RGBA bytes are not process/GPU memory measurements. Node 18 with emulated globals does not certify Node 24. Static staging size is not browser transfer size. A compression implementation may produce different valid bytes without different decoded terrain.

The master plan keeps separate gates for semantic correctness, real-browser lifecycle, artifact integrity, physical-device performance and human musical/visual acceptance. No numeric beauty score or blanket test count substitutes for the latter.

## Targeted simplification decisions

| Boundary | Recommended change | Why this scope |
|---|---|---|
| Running session adoption | Small explicit metadata/lyrics revision boundary near `main.js` after behavior is corrected | Prevents another prepare-only update without rewriting all loading/UI/export code |
| Graphics resource ownership | Extend existing material/holder mechanisms to missing CPU/Canvas owners | Reuses tested policy and preserves fallback/context semantics |
| Preferences/quality | Shared eligibility and resolved independent motion flags | Prevents update/draw disagreement without replacing painters |
| SoundFont/demo boot | Separate original-audio needs from sample/font needs, preserving conductor and demo behavior | Removes verified first-boot work without deleting useful synthesis |
| Large modules | Extract a proven lifecycle or renderer owner after tests exist; keep wrappers stable initially | Line count alone is not an executable design; broad extraction alongside bug fixes hides regressions |
| Ridgeview reuse | Prototype a bounded material/sky/forest technique with explicit coordinate, color and ownership adapters | Streaming globe and offline planar/tour requirements differ; wholesale convergence is not justified |

Security boundaries remain explicit: public static root, loopback development/bridge routes, optional user-selected music root, private Plex upstream credentials and memory-only Vision keys. Canonical hidden-file admission is an actual conditional music-server issue; broad CORS removal or moving secrets into sessionStorage is not the verified correction.
