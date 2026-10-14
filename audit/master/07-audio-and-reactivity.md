# Audio correctness, synchronization and musical response

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

The highest-confidence audio work is **phase stability and complete current-session lifecycle**, not a new DSP stack. Original recording playback, confidence/provenance data and heard-time scheduling remain valuable existing contracts. See [detailed findings](03-verified-findings.md) and [work packages](08-master-implementation-plan.md).

## Actual ingestion and adoption path

File/library/URL/Plex input reaches selection-generation/abort guards, bounded decode and original recording playback. Long single files can analyze a 15-second opening before full-song analysis/cache adoption; short files and stems use other paths. Local metadata and optional lyrics start asynchronously. `confirmWorld` waits up to two seconds for lyrics, including default Range flow through `offerWorldsThenStart → playSelectedWorld → confirmWorld`. Argon's claimed default-path bypass is false at its stated SHA.

Normal `prompt:false` lyric lookup uses the cached lookup path with a 4000 ms client timeout, not an unavoidable eight-rung 6000 ms ladder. Cached-analysis and provider timing should be controlled by fixtures; a hardcoded 150 ms cache-hit assertion is not a general runtime guarantee.

## M04: bar phase is not tempo confidence

The current global phase/downbeat comb uses an integer feature-frame period after tempo refinement. A longer observation changes the selected initial phase even when the intended beat pattern is unchanged. A fresh 120 BPM exact impulse fixture, stronger every fourth beat, 44100/512 feature Hz produced:

| Duration | First bar returned | Expected |
|---|---:|---:|
|20/60s |11.60998 ms |0 ms within one feature frame |
|120/240s |104.48980 ms |0 ms within one feature frame |
|600s |603.71882 ms |0 ms within one feature frame |
|1200s |1102.94785 ms |0 ms within one feature frame |

Gaussian peaks reproduce the long-duration shift. `buildDriftAwareBarGrid` inherits it; later local integration does not repair the initial error. This affects bar callbacks, harmonic windows and structural snapping. Existing 185 targeted audio tests pass despite this defect. Synthetic proof does not establish prevalence or perceived error across real recordings.

Use fractional/local phase evidence with interpolation and a distinct phase/meter confidence contract. Test offsets, subdivisions, silence, irregular meter, rubato and ambiguous accents. Version analysis-cache semantics. Do not change the display lead to compensate for a wrong analysis grid.

## M05/F-04: local identity and late lyric state

Real Chromium ran a 12-second tagged WAV through current source with a controlled lyric response. In the 3600 ms-delay case playback began at 2855 ms after probe start; the response arrived at 4188 ms. `trackIdentity` updated, but the running manager's lyric arrays stayed null. Seeking to 4000 ms reconstructed the world and adopted two timed lyric lines and a labeled section. No page errors occurred.

A separate 0 ms-response case also exposes the title defect: resolved identity is `Tagged Audit Title`, but completion remains `raw-filename`. The title copy runs before the promise callback even if the promise is already settled. Network delay aggravates identity availability, but it is not the sole cause. Complete/export should resolve one authoritative current identity instead of keeping a stale copied name. Local tags should not wait for optional remote lyrics. Session identity must remain separate from selection identity: current main keeps A playing and analyzing while a replacement B URL downloads. A may still adopt its own data if B fails or is canceled; reject A callbacks only after actual handoff or retirement. A bare loadGen/ticket equality check would break that behavior.

For late lyrics, use a generation-checked adoption operation that updates appropriate future/current labels, section evidence and cue cursors at heard time. Preserve current audio, camera/tour commitments and already committed history. A blind full rebuild can move geography or replay past cues; adding another startup wait merely masks the race. Normal Range currently suppresses lyric-weaver drawing, so correcting adoption does not itself promise visible lyric constellations.

## M06–M08: bounded lifecycle and input invariants

**Fingerprinting:** The cache lookup waits for a worker with no AbortSignal, silence deadline or messageerror handling; a throwing postMessage rejects without terminating the new worker. The fault-injection probe confirms ignored cancellation and a live worker after post failure. Implement one cleanup/settlement path and let a failed cache optimization yield to actual analysis. Reuse bounded-worker patterns, preserving cancellation rather than entering stale synchronous fallback. PitchWorkerClient has abort but also warrants a separate silence-deadline check; this is an adjacent source-supported risk, not part of an invented original finding.

**Sample synthesis:** The generated sample has a 1920 ms PAD. At audio time 10, fallback schedules its stop at 11.97; router `stopAll` does not add any fade/stop because it only forwards to SoundFont. Track fallback voices, including noise/unison/LFO nodes, and fade/stop outgoing voices individually. Do not fade a shared master that also carries preserved or new recording audio. The current probe uses a fake graph; actual waveform/listening checks remain necessary.

**Lyric intervals:** A60-second no-bar fixture with stamps 0 and 70000 ms produces `[0,8000]`, `[8000,70000]`, `[70000,60000]`. Enforce finite ordered recording bounds at input admission and final fusion; sort/deduplicate, omit out-of-duration starts and prevent zero/backward sections. Preserve valid plain-lyrics uncertainty instead of inventing exact timing.

## F-18/F-20: DSP claims corrected

`extractPseudoLane` has a C4 fallback range, but actual melodic events call `melodyPitchAt` with default low MIDI 52 and existing six-harmonic scoring. Generated weak-fundamental 52–71 fixtures track their fundamentals, including 53–59.48–51 select second harmonics under the default bound and recover when the actual estimator bound is explicitly 48. That is a narrower low-register design/evaluation question, not Argon's alleged 53–59 blind spot. Changing only the fallback bound will not change the estimator.

Separate stereo FFTs exist. A two-real packed transform can reproduce summed channel power only with correct symmetry/normalization, including DC/Nyquist handling; the probe observed maximum relative Float32 difference about 8.87e-7 with proper normalization. No 1.8× end-to-end speedup was measured. Prioritize corpus correctness and real whole-analysis cost before adding complexity.

The pitch worker **already transfers** every semitone frame buffer and brightness. A one-second silent fixture produced 20 frames and 21 transferred buffers. The structure worker subsequently clones the full pitch object, while its bounded-input helper caps time points rather than truncating those arrays. At 44100 Hz, five minutes implies 6458×60 float values, 1,549,920 semitone bytes plus 25,832 brightness bytes;20minutes implies 6,201,120 plus 103,352 bytes. Object/GC/peak overhead remains unmeasured. Do not detach arrays still needed by main-thread fallback/cache/consumers. A typed-array `.set` optimization must preserve EnergyCurves' extra endpoint frame.

## Musical expressiveness and intentional restraint

F-17's zero terrain deformation between admitted moments matches an explicit **Big moments only** product decision: continuous kick/phrase heaving looked accidental. Source channels remain available and water/environment still respond. Neither a constant `totalBoundM` nor a disabled actor pass proves the whole scene is musically static. Preserve stable geography.

F-08 has a narrower valid issue: three highlight predicates reference retired voyage/burrow/detonation owners. The reel still captures drop/finale, keeps up to eight frames and enforces a five-second gap. It is not the claimed three-frame salience-ranking implementation, and wiring `sim.skyVoyage` would reference another absent owner. Map any added categories to actual visible landscape events and stable heard-time event identity; do not add irrelevant screenshots just to fill the reel.

Optional expressive work should pilot one sustained/phrase cue in light, mist, water or foliage, with meaningful silence/quiet behavior and independent flash/motion limits. Use current feature fields and confidence; do not copy nonexistent suggested fields. Keep this separate from analysis fixes so an art rejection does not undo correctness.

## Determinism and acceptance

Test each adoption/worker/analysis change across 30/60 fps opportunities, pause/resume, backseek/forward seek, replacement, full-analysis handoff, replay and fixed-clock export. Compare equal heard time, immutable analysis revision and event history, not wall-clock callbacks. A newly arriving lyric must never replay historic cues or overwrite a newer selection. Raw audio analysis accuracy requires annotated holdout songs; physical A/V alignment and musical readability require real output/listening. Existing generated fixtures and root tests establish neither on their own.
