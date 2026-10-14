# Master audit implementation status

Roadmap: [08-master-implementation-plan.md](08-master-implementation-plan.md). This is an execution ledger, not a replacement audit or plan.

Implementation branch: `codex/implement-master-audit`. Starting commit: `6a84c04162ef6826dd87e82f51d67d7ca48c24ae` (PR #453). Original checkout branch `work` at `6c1a3d7` preserved. Starting working tree clean. Freshly fetched `origin/main`; audit baseline `6c1a3d7` differs only by the eleven master documents. No package was implemented after that baseline.

Project instructions: root `AGENTS.md`; rendered/music changes use `docs/visual-evaluation-loop.md`. Evidence and logs stay in ignored `.smoke/master-implementation/`; no captured assets are committed. Native Node `v24.19.0`, npm `11.9.0`; existing lockfile dependencies reused. No deployment or merge is authorized/performed.

Baseline: `npm test`: 4,235 tests, 4,234 pass, one failure in `yieldToMain resolves on the next task without a timer clamp` (8.413 ms exceeds its wall-clock threshold under suite load). No GDAL skips in this environment. Isolated rerun and lint/Ridgeview results recorded below when available.

Ruling: continue independent fixes with the pre-existing timing failure documented, as explicitly authorized by the user. Preserve the test and investigate in isolation; do not weaken its threshold.

Pre-flight dependencies: WP01→WP02 and ownership-changing WP21; WP09→WP06; WP04/WP10→WP22; WP05/WP04→WP24; WP06/WP07/WP18→WP20; WP08 coordinates WP18 fonts; WP07→WP25. Shared main.js integration remains sequential. Existing material/target/#452 fixes, default Range, landscape-only policy, calm terrain and heard-time synchronization remain binding.

## Package ledger

Pending: WP01–WP16, WP18–WP23. Experimental WP21/WP22 require measurement/visual gates before promotion. WP24–WP27 are optional experiments with documented prerequisite evidence. WP17 remains dormant until a concrete restore/retire use case.

### WP01 — CPU terrain ownership

Implemented preparation leases acquired synchronously before cache-hit Promise handoff, named GPU holders, dependency retirement callbacks, shared-owner release and exact reservation cleanup. The last owner retires CPU storage; pressure can evict the complete idle view closure, so there is no permanent pin or budget increase. Existing material and target ownership remains intact.

Regression evidence: new cache-hit pressure, material-await pressure and stale replacement cleanup tests failed against baseline; final focused command `node --test test/rangeAssets.test.js test/rangeSceneLifecycle.test.js test/graphicsResidency.test.js test/rangePresentation.test.js`: **93/93 passed**. Includes shared owners, pinned/unpinned closure retirement, forced release, cancellation, #452 context restoration, material sharing and exact replacement identity. Scoped ESLint and diff check passed.

Broader run overlapped newly introduced WP04 red tests: 4,239/4,241 passed; expected WP04 regression plus load-sensitive `test/plex-server.mjs` header deadline (504 versus 200). This moving-source run is not final acceptance. Final root/lint/staging and real-browser constrained prepare/context-loss cycles remain due. No physical-memory savings or driver certification claimed.

Baseline follow-up: isolated yield test **4/4 passed**; root lint passed; Ridgeview **24/24 passed**. Immutable detached baseline worktree `/workspace/midio-audit-baseline` at `6a84c04` preserves pre-change sources for captures. Dependencies are linked to the existing lockfile installation. Captures are software-renderer evidence, independent of branch edits.

Ruling: disjoint correctness streams may execute concurrently as the roadmap specifies; stage and commit files explicitly, serialize shared main.js integration and inspect the combined branch before final acceptance. This avoids cross-package ownership collisions; an integration error would require a separately verified fix.

### WP03 — Atomic library metadata transactions

Commit `cf951dc`. One readwrite get/reduce/put transaction with commit/abort settlement now owns single, batch and scanner merge paths. Duplicate-key patches compose in input order; play increments read the durable row. Failed saves retain usable session edits with an explicit in-memory `unsaved` marker; committed updates reconcile displayed replacement rows without claiming unrelated unsaved tags persisted. Schema and original audio are preserved.

65 focused owner tests and 16 real Chromium checks passed: disjoint single/single and single/batch races, duplicate-key batches, scan/tag/play overlap, two increments, late abort, synchronous clone failure rollback, failed-memory policy and connection closure. The browser regression repeats 30 race cases and observed 178 opens/178 closes with no page errors. Regression tool: `node tools/library-transactions-smoke.mjs --out .smoke/master-implementation/WP03-browser-green.json`. Scoped lint/diff checks passed. Coordinator re-run and final common checks are recorded in final validation.

### WP04 — Independent reduced-motion consumers

Shared musical sampling now receives reducedMotion independently: moving current and spatial `motionScale` neutralize, while bass, energy, accent, reveal and musical light retain their evidence. Foundry mills/rams suppress displacement; Fathom shafts/colonies and Understory spores suppress musical drift/radius expansion. Existing world-anchored travel/parallax and slow ambient identity remain; City/Redline and OS/storage behavior are preserved.

Nine new actual-consumer/sample regressions first failed against baseline. Focused motion/accessibility/world/City/Redline/Foundry/Understory suite: **85/85 passed**. Initial scoped ESLint caught an implicit return in the test geometry recorder's setter; corrected in a follow-up before further package commits and rechecked. Immutable all-eight-world baseline completed, including desktop/narrow preference flows and actual pass liveness. Inspected Foundry, Fathom and Understory reduced-motion images from `worlds-fixture.wav` at the report's 18-second passage; these establish baseline composition only, not motion improvement or audible/visual acceptance. Candidate clips and final source-pinned comparison remain due; software rendering cannot certify physical GPU or accessibility device quality.

### WP05 — Fractional downbeat phase

Commit `f12aab4`. Bounded local fractional comb/peak fitting and confidence-gated re-anchoring replace the duration-biased integer phase search; kick harmonic scoring uses measured intervals. Tempo, phase, downbeat and meter uncertainty are separate. Cache and bundles use `analysis-v3`; transport and the 52 ms display lead are preserved.

166 focused phase/onset/cache/bundle/profile/Conductor/structure/choreography tests passed, including generated PCM, offsets, subdivisions, 3/4, ambiguity, sparse/free-time, rubato and quiet openings. Exact 120 BPM fixtures at 20/60/120/240/600/1,200 seconds return first bar 0 ms; final-bar errors are below 0.9 ms versus an 11.61 ms feature frame. Scoped lint passed. Coordinator rerun was interrupted because concurrent WP06 temporarily moved a function outside the existing lifecycle harness extraction; that harness is now corrected and WP06's 84-test final suite passes. Final combined suite remains due. Annotated real recordings, real cache cold/warm full-adapter parity, listening and physical audible synchronization remain unverified; numerical confidence is not calibrated accuracy.

### WP09 — Lyric interval admission and fusion

Invalid/nonfinite/nonnumeric onsets are omitted; exact timestamp/text pairs deduplicate, meaningful crossing intervals clip to duration, empty/inverted/exact-end/late spans are omitted, overlaps truncate at the next sorted onset. Final fusion sanitizes every producer and malformed grids, including no/plain-lyrics paths, while valid no-lyrics arrays retain identity and plain lyrics retain low confidence.

Actual 60-second no-bar pipeline with stamps 0 and 70 seconds now yields `[0,8000]`, `[8000,60000]`. New failure-first tests plus 1,200 seeded fusion invariant checks and valid timing/provenance fixtures passed: **57/57 focused tests**, scoped lint and diff check. WP06's actual late/history browser tests exercise the integration; a dedicated final-line/no-bar browser matrix remains unverified. No fabricated song duration.
