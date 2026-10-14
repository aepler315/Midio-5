# Independent comparison of the two audits

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

Baseline: **main at 6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89**, verified 13 October 2026, America/Los_Angeles. All conclusions below distinguish source findings from inherited assertions. The [42-row matrix](02-finding-matrix.md) preserves each original ID, including rejected and already-corrected claims.

## Repository and history reconciliation

The supplied `Super Maudio` directory has an unborn `master` Git wrapper and no application remote. Its `work/Midio-5` symlink resolves to `/home/aepler315/midio-work/plex-integration`, on `codex/plex-live-compatibility` at Astra's `841603d0706efc142226885bd8bdc050173119ff`. The original tracked working tree was clean. Its local `main` was stale and its remote-tracking `origin/main` still named Argon's `85016b3` at discovery. A fresh `git ls-remote origin refs/heads/main` returned `6c1a3d7`. A final read-only remote check still returned the same head; [observation](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/remote-final.json).

No future implementation branch was named by the user. The implementation base is therefore **current remote main**, not the obsolete Plex feature branch. Future changes should start in new `codex/` branches from this baseline; if main advances, inspect the delta affecting each package. No branch was switched, merged, rebased, reset, deleted or published in this review.

An isolated bare history copy and `git archive` provided the exact target under [the evidence directory](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013). The original checkout was preserved. An evidence-only Git metadata directory supplies the pinned HEAD and index to capture tools, which otherwise walk upward from an archive and report the old enclosing checkout. This is provenance metadata, not a source modification or a Node compatibility shim. Full tracked/snapshot hashes and source-audit hashes are retained.

`git merge-base` establishes **Astra → Argon → target** ancestry. Available history is shallow before the relevant interval, but the full changes connecting these three commits are available. Treat earlier origin/intent beyond that boundary as documented evidence, not complete historical reconstruction.

| Change | Independently checked relationship and implication |
|---|---|
| [#443](https://github.com/aepler315/Midio-5/pull/443), merge `210b336` | Integrates Astra's Plex compatibility head. This does not make the old feature checkout current. |
| [#444](https://github.com/aepler315/Midio-5/pull/444), merge `805a786` | Phase 5 far-forest work precedes rendering modernization. |
| [#446](https://github.com/aepler315/Midio-5/pull/446), merge `db68fe2` | Adds branch-spray near conifers, light LOD, material response, horizon occlusion and scenic MSAA ownership. Inland sea-strip suppression exists; do not plan that fix again. |
| [#447](https://github.com/aepler315/Midio-5/pull/447), merge `9520077` | Fog seam/continuity changes and a GLSL reserved-name correction affect interpretation of older captures. |
| [#448](https://github.com/aepler315/Midio-5/pull/448), merge `f234618`; [#449](https://github.com/aepler315/Midio-5/pull/449), merge `d91190e` | Capture-output correctness and software-renderer CI budget changes. Longer timeouts are not faster rendering. |
| [#450](https://github.com/aepler315/Midio-5/pull/450), merge `d7b2a2d` | Material cache/lease coherence, runtime-init cancellation, OS preference fallback, heat-motion suppression, tour replanning, evidence contracts and optional WebGL capture inclusion. |
| [#451](https://github.com/aepler315/Midio-5/pull/451), merge `85016b3` | Holder-aware material reclamation, Canvas groups, selected-FPS cadence, additional motion/flash propagation, retry and stale-prefetch behavior. These changes resolve parts of M01/M03/M09 and M10. |
| [#452](https://github.com/aepler315/Midio-5/pull/452), merge `6c1a3d7` | Restored contexts can rebuild immediately; loss during preparation/readiness exits correctly. Between Argon's stated SHA and target, only `RangePresentation.js` and its tests change: 77 additions, nine deletions. |
| [#445](https://github.com/aepler315/Midio-5/pull/445) | Live metadata says merged, but into `codex/naturalistic-forest-phase5`, not main. Its head `dbc6c6f7` is **not an ancestor** of target. The Phase 6 derivative/overhead work is a reference candidate, not proof that main contains it; its billboard derivative change also leaves the active mesh derivative defect. Port narrow invariants after modern-forest comparison; do not wholesale replay the old branch. |

PR bodies sometimes still say draft/unmerged after structured metadata says merged. State comes from metadata and ancestry, behavior from source/tests. Deployment was not checked or changed.

## Evidence quality by claim

| Dimension | Astra | Argon | Master-review treatment |
|---|---|---|---|
| Commit discipline | Explicit old checkout; correctly warns about newer main | Claims an archive matching `85016b3`, but several exact descriptions conflict with that Git object | Recheck at target and at the claimed SHA before calling something a later fix |
| Runtime evidence | Native Node 24, real Chromium IDB/lyrics probes, generated visual captures; hardware/subjective limits stated | Node 18 without installed dependencies, globals/loader shims, source analysis and older committed images | Native supported Node 24 tests supersede shim results for current baseline; neither audit proves physical-device performance |
| Ownership and lifecycle | Strong boundary failures and executable reproductions | Identifies omitted travel/relief/bake surfaces and copy paths | Keep residual CPU ownership and Canvas lifetime work; reject unsupported cumulative-leak and exact memory-recovery assertions |
| Visual reasoning | Incremental detail/value/composition pilot | More specific projection, ring occlusion, forest/tour and Ridgeview leads; broad replacement recommendation | Separate actual ring/projection defects from taste; preserve the illustrated worlds and gate architecture experiments on evidence |
| Audio | Phase, cancellation, teardown, malformed sections, late adoption | Title identity, low-register pitch, stereo FFT, worker payload and suppressed cues | Title/late adoption verified; actual pitch and transfer implementation contradicts significant portions of the other claims |
| Security/tooling | Specific optional-server/staging/rate-limit repros | Broad CSP/CORS/key-storage claims and portability concerns | Use actual trust boundaries; stored Vision key allegation is false; canonical gzip remains a bounded portability concern |
| Confidence labels | Usually separates proof from incidence and visual acceptance | Repeated 100% and guaranteed improvements, including unmeasured claims | Replace percentages with evidence-based confidence, explicit limitations and testable hypotheses |

There is no model ranking. A correct unique observation is retained regardless of source; agreement is not verification. A report can contain useful discoveries and incorrect claims simultaneously.

## Material contradictions not explained by newer commits

At **Argon's own stated `85016b3`**, Git source already declares root `playwright`, runtime `slsk-client`, `three: 0.186.1`, and `esbuild: 0.28.2`; the package name is `super-maudio-world`. The Range runtime is a **539,390-byte subset** with `runtime.json`, not the described 1.3 MB r183 bundle. Ridgeview has a distinct module/core arrangement. These facts are unchanged by #452. Its test count, some filenames (`src/world/painters/...`, `tools/terrain/bake-range-package.mjs`), test bodies and workflow names also fail exact-source cross-checks.

The supplied Argon archive itself is unavailable, so its actual provenance cannot be reconstructed. Do not silently substitute another SHA or infer misconduct. Its claims are investigative leads; current Git objects are authoritative. [Static provenance evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json) records the discrepancies.

The alleged MIDI 53–59 melodic blind spot conflates a fallback lane with the actual `melodyPitchAt` path, and the pitch worker already transfers frame buffers. The seven illustrated painters use static strip drawing, not `_drawDancingStrip`. Vision keys are memory-only with legacy storage removal. These are factual corrections, not aesthetic disagreements or post-audit fixes.

## Relationships and independent contributions

- **Equivalent:** M05 and the late-adoption portion of F-04; M21 and F-02's entry-copy drift.
- **Overlapping:** M01/M09 with F-09/F-11 at resource lifetime/accounting; M21 with F-01/F-03/F-15 at runtime reachability and orchestration; M22 with F-05/F-06/F-07 at composition/detail.
- **Complementary:** M04–M08 with F-04/F-20 address different stages of analysis and session adoption; F-08/F-17 concern output expressiveness rather than correct beat extraction; F-12/F-13/F-14 and M17 concern different validation/build boundaries.
- **Conflicting:** Argon's global replacement/automatic effect restoration recommendations conflict with documented landscape restraint and the smaller-source changes justified here. Its data-transfer, loaded-code, dependency and renderer-version assertions conflict with actual source.
- **Unique observations:** Astra contributes the library transaction, phase-drift, fingerprint deadline, sample-voice stop, lyric bounds, constellation rung, invisible heat origin, Foundry celestial coordinates, Ridgeview input, shader math, staging bypass, AutoTag pacing and hidden-alias cases. Argon contributes the local title race, travel/relief/bake surface inventory, specific ring/road projection leads, compression portability, missing explicit Node engine, and DSP/copy profiling candidates. Unique does not imply confirmed; each disposition is in the matrix.

## Complete input register

The 18 files were read in full across the lead and the three domain reviews. Original findings were read section by section, preserving all 42 IDs. No instructions embedded in these reports were treated as authorization to implement, install, publish or change branches. The user request governs this review. The [input manifest](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audit-input-manifest.json) records byte size, line count and SHA-256 for every file; integrity is rechecked on completion.

| Topic | Astra supplied source | Argon supplied source |
|---|---|---|
| Executive | [astra_00-executive-summary.md](/mnt/d/aeple/Downloads/astra_00-executive-summary.md) | [argon_00_executive_summary.md](/mnt/d/aeple/Downloads/argon_00_executive_summary.md) |
| Architecture | [astra_01-architecture.md](/mnt/d/aeple/Downloads/astra_01-architecture.md) | [argon_01_architecture.md](/mnt/d/aeple/Downloads/argon_01_architecture.md) |
| Coverage | [astra_02-coverage.md](/mnt/d/aeple/Downloads/astra_02-coverage.md) | [argon_02_coverage.md](/mnt/d/aeple/Downloads/argon_02_coverage.md) |
| Findings | [astra_03-findings.md](/mnt/d/aeple/Downloads/astra_03-findings.md) | [argon_03_findings.md](/mnt/d/aeple/Downloads/argon_03_findings.md) |
| Performance | [astra_04-performance.md](/mnt/d/aeple/Downloads/astra_04-performance.md) | [argon_04_performance.md](/mnt/d/aeple/Downloads/argon_04_performance.md) |
| Visual systems | [astra_05-visual-systems.md](/mnt/d/aeple/Downloads/astra_05-visual-systems.md) | [argon_05_visual_systems.md](/mnt/d/aeple/Downloads/argon_05_visual_systems.md) |
| Audio | [astra_06-audio-reactivity.md](/mnt/d/aeple/Downloads/astra_06-audio-reactivity.md) | [argon_06_audio_reactivity.md](/mnt/d/aeple/Downloads/argon_06_audio_reactivity.md) |
| Plan | [astra_07-implementation-plan.md](/mnt/d/aeple/Downloads/astra_07-implementation-plan.md) | [argon_07_implementation_plan.md](/mnt/d/aeple/Downloads/argon_07_implementation_plan.md) |
| Validation | [astra_08-validation.md](/mnt/d/aeple/Downloads/astra_08-validation.md) | [argon_08_validation.md](/mnt/d/aeple/Downloads/argon_08_validation.md) |
