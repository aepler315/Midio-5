# Master implementation roadmap

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

**Implementation baseline: main at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`.** This is a future implementation plan; no package was implemented by this audit. The preserved local checkout remains on its old Plex branch. Start future `codex/` work from the pinned main or inspect the subsequent delta for each package. Do not work blindly from that preserved branch.

There is **no established P0**. P1 is for strong-evidence high-impact work; P2 includes medium defects and bounded validation opportunities; P3 is optional, dormant or longer-term work. Priority is not severity, and neither is model confidence. In particular, a P2 experiment does not authorize an unsupported architectural rewrite. Estimates are focused engineering time, exclude external review/device availability, and are not calendar promises.

## Execution sequence and concurrency

1. **Begin independent correctness streams:** WP01 CPU ownership, WP03 transactions, WP04 motion preferences, WP05 downbeat phase. Do the small WP09 interval fix before WP06 live adoption/identity. WP06 is P1 in this master because its ordinary browser behavior was reproduced; it is medium severity, not Argon's P0.
2. **Finish dependent lifecycle work:** WP02 follows WP01; WP07/WP08 can proceed independently but sequence their shared `main.js` integration with WP06. WP18 copy is immediate; its font commit coordinates with WP08. Preserve #450–#452 behavior.
3. **Land bounded corrections independently:** WP10 shader math, WP11 draw eligibility, WP13 Ridgeview quality, WP14 staging, WP15 request pacing and WP19 toolchain contracts. WP12/WP16 are small lower-impact optional-surface corrections. Keep unrelated fixes in separate reversible commits even when grouped in one package.
4. **Collect one performance baseline and run controlled visual pilots:** WP21 measurements may start early, but lifetime-changing optimizations wait for WP01/WP02. WP22 follows shader/preference correctness. Run one dominant visual change at a time, with matching evidence. Passing smoke tests is not visual acceptance.
5. **Simplify after behavior stabilizes:** WP20 extracts one demonstrated owner, then optional WP23 reel, WP24 restrained cue, WP25 DSP experiments, WP26 shared primitives and WP27 scoped security work. WP17 remains deferred until a real restore/retire use case exists.

Ordinary implementation steps need no artificial approval pauses. Required runtime/listening/owner acceptance is evidence needed to claim a visual improvement, not a reason to stop producing a reviewable candidate. When a prerequisite experiment rejects an idea, close that experiment with its evidence rather than escalating to a larger rewrite automatically.

```mermaid
flowchart LR
  WP01 --> WP02
  WP09 --> WP06
  WP05 --> WP24
  WP04 --> WP22
  WP04 --> WP24
  WP10 --> WP22
  WP01 --> OP[WP21 ownership-changing optimization]
  WP02 --> OP
  WP21 --> WP22
  WP06 --> WP20
  WP07 --> WP20
  WP18 --> WP20
  WP08 --> FONT[WP18 font integration]
  WP07 --> WP25
  WP22 -. visual-technique port .-> WP26
  WP20 -. owner-boundary extraction .-> WP26
```

Solid graph edges show mandatory or stated evidence prerequisites; dashed WP26 edges are conditional. The graph does not show every integration test. WP03/WP13/WP14/WP15/WP19 have independent owners. WP06/WP07/WP08/WP18/WP20 touch session entry and should not be implemented concurrently against a moving `main.js` without integration coordination.

## Package index

| Package | Priority / class | Original IDs | Expected outcome |
|---|---|---|---|
| [WP01](#wp01) — Complete CPU terrain residency ownership | P1; Correctness / accounting | M01 | Keep every live terrain preparation and prepared view represented in the residency budget, while preserving safe eviction. |
| [WP02](#wp02) — Admit transient graphics peaks and retire legacy canvases | P2; Resource reliability / accounting | M09, F-11 | Bound allocation peaks and give transition, relief and bake surfaces a documented lifetime without pretending estimates are physical GPU measurements. |
| [WP03](#wp03) — Make library metadata transactions atomic and truthful | P1; Data correctness | M02 | Prevent lost library metadata and false success after rollback; preserve original audio and existing database schema. |
| [WP04](#wp04) — Complete the motion-preference consumer contract | P1; Accessibility / behavior | M03 | Make remaining world motion honor reduced motion independently of reduced flash while retaining musical lighting. |
| [WP05](#wp05) — Correct downbeat phase and version analysis outputs | P1; Audio numerical correctness | M04 | Keep bar phase stable with duration and expose phase uncertainty separately from tempo confidence. |
| [WP06](#wp06) — Publish authoritative identity and adopt late lyrics live | P1; Session synchronization / product correctness | M05, F-04 | Use resolved local metadata consistently and adopt valid late lyrics without restarting the song or rewriting committed geography. |
| [WP07](#wp07) — Bound optional worker lifetime and cancellation | P2; Loading reliability | M06 | Prevent fingerprint cache work from blocking or outliving a replaced load, while preserving numeric outputs. |
| [WP08](#wp08) — Stop live fallback synth voices safely | P2; Audio lifecycle | M07, F-03 | Give sample synth teardown an audible and testable lifecycle without interrupting newly created voices or recording playback. |
| [WP09](#wp09) — Enforce bounded lyric-section invariants | P2; Data correctness; prerequisite for P1 adoption | M08 | Prevent malformed timestamps from producing backward or out-of-song structure intervals. |
| [WP10](#wp10) — Make forest derivatives and overlay interpolation defined | P2; Shader correctness | M11, M16 | Remove two specification-level undefined operations with minimal visual change. |
| [WP11](#wp11) — Unify constellation update and draw eligibility | P2; Rendering correctness | M12 | Keep permitted rung-5 constellations visible without doing work for a layer that cannot draw. |
| [WP12](#wp12) — Correct celestial coordinates and explicit heat ownership | P3; Small visual correctness / product policy | M13, M14 | Use the selected celestial body consistently and remove invisible-performer origins from landscape heat. |
| [WP13](#wp13) — Normalize Ridgeview quality inputs before allocation | P2; Input reliability | M15 | Make invalid external quality values recover through a documented preset instead of crashing Engine construction. |
| [WP14](#wp14) — Fail closed for broken Range staging metadata | P2; Release integrity | M17 | Ensure a Range-enabled tree cannot bypass runtime checks through missing or malformed metadata. |
| [WP15](#wp15) — Pace every AutoTag HTTP attempt | P2; External-service reliability | M18 | Honor the request floor for fallbacks, concurrent queues and cancellations. |
| [WP16](#wp16) — Apply hidden-file policy to resolved audio aliases | P3; Conditional local-server security | M19 | Prevent visible aliases from exposing hidden targets inside the selected music root while retaining valid audio aliases. |
| [WP17](#wp17) — Bound dormant remote-audio helper bodies before reuse | P3; Deferred dormant-code reliability | M20 | Prevent a future Jamendo restore from inheriting unbounded body reads, without prioritizing inactive code over live defects. |
| [WP18](#wp18) — Align entry copy and optional font setup with the real product | P2; Product coherence / targeted simplification | M21, F-02, F-03, M07 | Explain default Range accurately and avoid unnecessary legacy font setup while preserving the built-in sample and opt-in worlds. |
| [WP19](#wp19) — Make toolchain and terrain goldens express the real contract | P2; Portability / validation integrity | F-12, F-13, F-14 | Declare the supported native runtime and distinguish terrain semantics from incidental compressor bytes. |
| [WP20](#wp20) — Extract one demonstrated ownership boundary after fixes | P2; Maintainability; later sequence | F-01, F-15, M21 | Reduce the practical cost of session/presentation changes without a broad rewrite or restoration of retired actors. |
| [WP21](#wp21) — Profile renderer candidates while preserving depth and cadence | P2; Experiment first; optimization only if measured | F-09, F-10, M10 | Find the actual dominant frame cost on target hardware and optimize one demonstrated bottleneck at a time. |
| [WP22](#wp22) — Run controlled current-baseline visual pilots | P2; Visual experiments; bounded implementation | M22, F-05, F-06, F-07 | Improve accepted depth, silhouette, material hierarchy and coherence without replacing intentional illustration or rebuilding already-modernized forest code. |
| [WP23](#wp23) — Replace obsolete highlight categories with visible events | P3; Supplemental feature maintenance | F-08 | Make end-of-song thumbnails correspond to actual visible moments, retaining the bounded reel. |
| [WP24](#wp24) — Evaluate one restrained additional musical cue | P3; Optional artistic experiment; intentional behavior retained | F-17, M04, M03 | Improve perceived musical legibility only if a calm lighting/material cue adds value without continuous terrain heaving. |
| [WP25](#wp25) — Measure real DSP and payload limits before changing algorithms | P3; Performance/accuracy experiments | F-18, F-20, M06 | Investigate actual low-register errors and remaining worker copies without implementing the false C4/first-transfer fixes. |
| [WP26](#wp26) — Evaluate small shared Ridgeview primitives | P3; Optional architecture experiment | F-16, M22 | Reuse proven common math or metadata only when it reduces maintenance or enables a validated visual improvement. |
| [WP27](#wp27) — Assess deployment-specific defense in depth | P3; Optional security hardening; rejected main claim | F-19, M19 | Reduce unnecessary exposure only under a verified deployment threat model, preserving protected routes and current memory-only key handling. |

## Work packages

Every package includes all fourteen requested planning fields. Immutable source links identify the exact inspected modules; proposed tests are marked by imperative wording and are not represented as already present. Detailed original/current proofs remain in document 03. Common release checks are defined in document 09.

<a id="wp01"></a>

### WP01 — Complete CPU terrain residency ownership

**1. Master ID and priority:** WP01 · P1 · Correctness / accounting.

**2. Original finding IDs:** [M01](03-verified-findings.md#m01). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Keep every live terrain preparation and prepared view represented in the residency budget, while preserving safe eviction.

**4. Verified current behavior:** Material holders, cache invalidation and target identity are fixed. CPU terrain still commits an independently evictable entry and remains referenced through preparation and PreparedView.data without a matching lease. Selective pressure removes its charge while the data and GPU view survive.

**5. Root cause / hypothesis boundary**

- M01: The byte ledger can independently evict a CPU terrain entry while an asynchronous preparation or published PreparedView still retains its data. Material holders and target identity were fixed; CPU lifetime edges remain absent.

**6. Exact implementation approach**

1. Extend the existing lease/holder vocabulary to CPU terrain. Acquire a preparation lease as part of acquisition, before any await can expose an evictable dependency; return or retain the exact reservation identity with the data.
2. Transfer that lease to the published prepared-view owner, or use a shared holder count if more than one view consumes the same entry. A safe retirement must retire dependent views or wait for their releases before dropping the CPU charge.
3. Release exactly once on cancellation, rejected preparation, replacement, normal retirement and context loss. Do not release a newly replaced entry merely because its key matches an older request.
4. Preserve landed material/target logic and fallback. Do not permanently pin all decoded data or raise budgets to hide missing edges.

**7. Files and modules affected / inspected**

- [src/world/alpine/RangeAssets.js:125](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeAssets.js#L125)
- [src/world/alpine/RangeScene.js:193](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L193)
- [src/render/GraphicsResidency.js:126](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/GraphicsResidency.js#L126)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** No package prerequisite. Establish this contract before WP02 and before any WP21 caching/reuse optimization. Coordinate the same RangeScene tests, rather than editing that owner concurrently.

**9. Effort estimate:** 1–2 engineering days plus real-device pressure review.

**10. Regression risk:** Medium/high lifecycle risk: leaked leases can deny all admissions; release by key can destroy a replacement; shared data can be double-retired.

**11. Automated tests required**

- Selective CPU-only pressure before material await, during forest placement and after publication; shared CPU consumers if supported; cancellation/context restore; repeated same-view reprepare.
- Assert every live PreparedView.data has a matching live CPU owner and total charges survive selective pressure.
- Cache-hit Promise handoff: acquire cached CPU terrain, create pressure before the caller resumes, and assert that acquisition already retained the exact lease.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Exercise repeated prepare/cancel/replace and context restoration with constrained budgets in a real browser. Record ledger ownership, live view IDs and fallback/reprepare count; physical memory is a separate observation.

**13. Objective acceptance criteria**

- Selective CPU-only pressure before material await, during forest placement and after publication never leaves a live data reference uncharged.
- Every terminal path releases its own lease exactly once; replacement owners survive stale callbacks.
- Existing material/target lifecycle, pressure and #452 restore tests stay green, with no unbounded retained-owner growth.

**14. Rollback strategy:** Revert the isolated CPU-owner change if its invariants fail; retain existing material/target fixes and diagnostic evidence.

<a id="wp02"></a>

### WP02 — Admit transient graphics peaks and retire legacy canvases

**1. Master ID and priority:** WP02 · P2 · Resource reliability / accounting.

**2. Original finding IDs:** [M09](03-verified-findings.md#m09), [F-11](03-verified-findings.md#f-11). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Bound allocation peaks and give transition, relief and bake surfaces a documented lifetime without pretending estimates are physical GPU measurements.

**4. Verified current behavior:** Stage/post-effect canvases and retained geometry buffers are now charged. Temporary forest chunks, worker/upload overlap and legacy transition/relief/unpublished bake canvases remain incomplete. A 100-cycle probe reuses three scratch slots; it does not establish a cumulative leak.

**5. Root cause / hypothesis boundary**

- M09: Final retained GPU/Canvas charges do not admit every intermediate forest chunk, worker output, upload overlap and replacement peak before allocation.
- F-11: Legacy transition, relief and unpublished bake surfaces are outside the new Canvas residency owner contract and are not explicitly retired. Reused bounded slots do not establish cumulative leaked references.

**6. Exact implementation approach**

1. Inventory simultaneously live CPU arrays, GPU uploads and canvases by owner. Define conservative byte formulas, peak overlap and ownership handoff; avoid charging shared buffers twice.
2. Reserve temporary peak capacity before shareTerrainLanes/SAB conversion and before dispatching each initial, current/next-window or ahead-prefetch build, as well as before main-thread forest chunk generation. Include chunk-to-final flattening and upload overlap. On denial, use the existing lower-quality/cancel path. A cancel request alone does not release this charge: retain it until completion/output disposal or confirmed worker termination, then transfer or release exact ownership.
3. Wrap the three travel scratch slots, relief pair and cancellable unpublished bake in CanvasResidency-compatible owners. Reuse while active, release/zero backing dimensions on cancellation, disposal or a documented idle eviction boundary, and clear references.
4. Instrument requested/admitted bytes and high-water counters. If one whole-window bound is too conservative, prototype chunk admission; do not change forest distribution in this package.

**7. Files and modules affected / inspected**

- [src/render/CanvasResidency.js:9](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/CanvasResidency.js#L9)
- [src/render/Renderer.js:225](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L225)
- [src/world/alpine/RangeScene.js:528](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L528)
- [src/world/alpine/ForestCover.js:211](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L211)
- [src/world/alpine/ForestGL.js:414](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L414)
- [src/world/BiomeManager.js:982](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L982)
- [src/sim/Simulation.js:285](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/sim/Simulation.js#L285)
- [src/main.js:1179](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1179)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** WP01 ownership contract first. Can be split into two commits: transient forest admission and legacy Canvas owners. WP21 may collect a baseline in parallel but must not optimize these lifetimes concurrently.

**9. Effort estimate:** 2–4 engineering days plus pressure and cycle validation.

**10. Regression risk:** Medium/high: conservative peaks can create unnecessary fallback; early zeroing can corrupt travel or baked output; stale bake callbacks may recreate released surfaces.

**11. Automated tests required**

- Fault allocation admission before placement; large forest count and next-window size spikes; staging counters before/after transfer; 720p/1080p/4K resize and presentation cycles.
- Compare diagnostic owner totals with isolated process/GPU measurements where available, recording implementation overhead separately.
- Method owner/dimension tests for dispose and denied allocations; repeated actual song/viewport/transition cycles with heap-retainer and process-memory samples after settling/GC where available.
- Ensure no active composite or bake is invalidated and no fresh allocations recur every frame after release.
- Inject pressure before initial build, current/next-window request, ahead-prefetch and shareTerrainLanes conversion. Cancel while a worker is executing; its temporary charge remains until completion/output disposal or confirmed termination.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Repeat settled/travel/cancel/context-loss cycles at 1080p and 4K, capture browser retainer/process-memory evidence after warm-up, and compare ledger high-water with retained backing-store estimates. Inspect transition images and cancellation boundaries.

**13. Objective acceptance criteria**

- Every enumerated allocation has one charge or an explicit non-overlapping temporary charge before allocation.
- All owned scratch surfaces retire when their owner retires; repeated equivalent cycles return to a bounded baseline after warm-up.
- No new travel seams, blank relief, pressure oscillation or lost replacement surface. No physical-memory reduction claim without measured evidence.

**14. Rollback strategy:** Revert an owner/admission policy independently if it introduces denial or visual regression; retain explicit disposal/counters where correct.

<a id="wp03"></a>

### WP03 — Make library metadata transactions atomic and truthful

**1. Master ID and priority:** WP03 · P1 · Data correctness.

**2. Original finding IDs:** [M02](03-verified-findings.md#m02). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Prevent lost library metadata and false success after rollback; preserve original audio and existing database schema.

**4. Verified current behavior:** Real Chromium lost a disjoint patch in five of five single/single and five of five single/batch pairs. Aborting at put success returned true while the persisted record remained unchanged.

**5. Root cause / hypothesis boundary**

- M02: Read/merge/write is split across transactions, and one path equates request success with transaction commit. Caller-computed play counts add a separate stale-value race inside the same persistence contract.

**6. Exact implementation approach**

1. Create a transaction-scoped merge/reducer helper. Attach complete/error/abort listeners before requests, perform get/merge/put within one readwrite transaction, and resolve only after commit.
2. Apply it to updateTrack, updateTracks and scanner putTracks merge paths; compose duplicate-key patches deterministically and preserve carryForward rules.
3. Move play-count increments inside the transaction as a reducer, not a caller-computed stale value. Return committed values needed to reconcile MusicLibrary memory.
4. On failed optimistic updates, restore committed state or mark it unsaved; define one policy across scan/tag/play. Avoid arbitrary awaits that auto-close IndexedDB transactions.

**7. Files and modules affected / inspected**

- [src/library/LibraryDB.js:75](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/LibraryDB.js#L75)
- [src/library/MusicLibrary.js:306](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/MusicLibrary.js#L306)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent P1 stream. WP15 request pacing is separate but must be tested with scan/autotag/play concurrency after both land.

**9. Effort estimate:** 0.5–1.5 days plus real-browser regression integration.

**10. Regression risk:** Medium: transaction auto-close, conflicting merge precedence and optimistic in-memory state can remain wrong while unit mocks pass.

**11. Automated tests required**

- Extend test/libraryDb.test.js and test/musicLibrary.test.js for commit outcomes, preserving existing scan merge rules.
- Add a real Chromium IndexedDB regression covering concurrent disjoint patches, batch-vs-single writes, scan/autotag/play overlap, duplicate keys, late abort, and two count increments. The existing synchronous fake cannot establish real transaction isolation.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Use a real fresh Chromium IndexedDB database with synthetic rows, real transaction abort injection, simultaneous plays/tags/scans and connection lifecycle observation.

**13. Objective acceptance criteria**

- Both fields survive every disjoint concurrent patch case.
- Two concurrent plays increment twice; scan updates preserve earned/manual metadata.
- An aborted write reports failure and leaves persisted data unchanged; in-memory state follows the documented failed-save policy.
- No database reset, schema migration or user-audio mutation is required.

**14. Rollback strategy:** Revert transaction implementation only if necessary; retain schema and all user data. Do not erase the store to recover.

<a id="wp04"></a>

### WP04 — Complete the motion-preference consumer contract

**1. Master ID and priority:** WP04 · P1 · Accessibility / behavior.

**2. Original finding IDs:** [M03](03-verified-findings.md#m03). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Make remaining world motion honor reduced motion independently of reduced flash while retaining musical lighting.

**4. Verified current behavior:** OS fallback and several consumers were fixed. Shared music.current and Foundry machinery, Fathom drift and Understory spores still miss motion-only policy in the tested paths.

**5. Root cause / hypothesis boundary**

- M03: Preference fallback now works, but a shared musical current and several spatial consumers lack an explicit reduced-motion mapping. Reduced flash is being used where motion policy is also required.

**6. Exact implementation approach**

1. Inventory actual spatial consumers of shared WorldMusic fields. Define a motion-safe field or explicit consumer scaling; keep raw musical evidence available to non-spatial lighting.
2. Apply the policy to the remaining consumers without using reducedFlash as a substitute. Preserve explicit app overrides and denied-storage OS fallback.
3. Keep position/phase reconstruction based on heard time and stable seeds so seek, pause and export remain coherent. Document which slow background motions deliberately remain.

**7. Files and modules affected / inspected**

- [src/ui/Accessibility.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/ui/Accessibility.js#L20)
- [src/world/WorldMusic.js:16](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldMusic.js#L16)
- [src/world/foundry/drawFoundry.js:139](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L139)
- [src/world/fathom/drawFathom.js:108](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/fathom/drawFathom.js#L108)
- [src/world/understory/drawUnderstory.js:129](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/understory/drawUnderstory.js#L129)
- [src/world/city/drawCity.js:186](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/city/drawCity.js#L186)
- [src/world/redline/drawRedline.js:196](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L196)
- [src/render/Renderer.js:958](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L958)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent of persistence/audio algorithm work. Any WP22/WP24 pilot must consume this policy; do not reintroduce motion through new effects.

**9. Effort estimate:** 0.5–2 days plus continuous visual review.

**10. Regression risk:** Medium: blanket zeroing can erase identity or change unrelated light, while pixel-difference tests can pass on a scene whose motion remains excessive.

**11. Automated tests required**

- Four preference combinations with identical audible time; Foundry ram/mill coordinates, Fathom shaft/living-light coordinates, Understory spores; City/Redline regressions.
- Storage denied, saved false over OS true, seek/pause reconstruction, continuous all-world clips.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Capture identical audio/heard-time clips for all four motion/flash combinations at desktop and narrow viewport; inspect actual machinery, particles and camera displacement, including pause/seek and storage denial.

**13. Objective acceptance criteria**

- A motion-only preference changes every enumerated spatial consumer to the documented safe behavior.
- Flash-only and motion-only settings remain independent; quiet musical light and intentional ambient identity survive.
- All-world liveness, OS overrides, seek/export reconstruction and preference tests remain green.

**14. Rollback strategy:** Revert individual consumer mappings if necessary; preserve the fixed OS fallback and independent policy inputs.

<a id="wp05"></a>

### WP05 — Correct downbeat phase and version analysis outputs

**1. Master ID and priority:** WP05 · P1 · Audio numerical correctness.

**2. Original finding IDs:** [M04](03-verified-findings.md#m04). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Keep bar phase stable with duration and expose phase uncertainty separately from tempo confidence.

**4. Verified current behavior:** At exact 120 BPM, the current initial downbeat shifts from 11.61 ms on short impulse fixtures to 603.72 ms at ten minutes and 1,102.95 ms at twenty minutes, despite near-correct BPM.

**5. Root cause / hypothesis boundary**

- M04: The global beat-phase/downbeat comb rounds a fractional feature-frame period, accumulating phase drift; the later local-tempo grid inherits the wrong origin.

**6. Exact implementation approach**

1. Replace integer global-comb phase scoring with fractional/local-period sampling and interpolated onset evidence. Score beat phase and meter/downbeat alignment separately; do not merely subtract a duration-dependent empirical offset.
2. Re-anchor long-file phase against measured events with a bounded confidence rule. Preserve free-time/low-confidence behavior and avoid fabricating a stable pulse from noise.
3. Keep the AudioAdapter/Conductor transport-time contract stable. Version the analysis-cache identity for changed bar grids and reconcile existing chord/section consumers.
4. Evaluate shifted starts, subdivisions and meter ambiguity on held-out annotated recordings before claiming musical accuracy. Choose the least complex scoring method that meets those tests.

**7. Files and modules affected / inspected**

- [src/audio/OnsetDetector.js:397](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/OnsetDetector.js#L397)
- [src/audio/AudioAdapter.js:211](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L211)
- [src/core/Conductor.js:23](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/core/Conductor.js#L23)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent algorithm stream. Integrate with WP09 section invariants and WP06 adoption tests; complete before evaluating improved bar-driven expressiveness in WP24.

**9. Effort estimate:** 1–3 days plus annotated-recording/listening review.

**10. Regression risk:** Medium/high: meter, chord windows, structures and cached song geography can all change. BPM agreement alone cannot validate phase.

**11. Automated tests required**

- 20/60/120/240/600/1200s, offsets, fractional periods, subdivisions/offbeat hats, 3/4, rubato, sparse/free-time and quiet intros.
- End-to-end raw-audio/downbeat annotations; PAD windows, structure boundaries, Conductor callbacks, seek/export and cache cold/warm parity.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Analyze raw audio with annotated downbeats, then listen to and inspect existing bar-driven cues through pause, seek, full-analysis handoff and export at 24/30/60 fps.

**13. Objective acceptance criteria**

- For exact generated fixtures from 20 to 1,200 seconds, initial phase stays within one feature frame (about 11.61 ms here) or a tighter justified interpolation tolerance across duration.
- Report beat/downbeat error and confidence separately from BPM on held-out recordings; require no material regression on the agreed corpus rather than inventing an accuracy percentage.
- Cold/warm cache parity uses the new revision; stale outputs cannot silently survive.

**14. Rollback strategy:** Keep estimator revision isolated and retain before/after fixtures. Revert the affected analysis revision and invalidate only its cache entries; do not change transport time.

<a id="wp06"></a>

### WP06 — Publish authoritative identity and adopt late lyrics live

**1. Master ID and priority:** WP06 · P1 · Session synchronization / product correctness.

**2. Original finding IDs:** [M05](03-verified-findings.md#m05), [F-04](03-verified-findings.md#f-04). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Use resolved local metadata consistently and adopt valid late lyrics without restarting the song or rewriting committed geography.

**4. Verified current behavior:** The delayed browser response updates identity but leaves live lyric inputs null until seek. Both immediate and delayed responses finish under the raw filename because lastSongName is copied before the promise callback publishes ID3 identity. The default lyric wait already exists.

**5. Root cause / hypothesis boundary**

- M05: Asynchronous identity/lyric results mutate shared data after the active BiomeManager copied its inputs. The session has no generation-checked live adoption boundary for those fields.
- F-04: Late lyric data lacks live adoption (M05). Separately, lastSongName is synchronously copied before a promise callback publishes ID3 identity, even when lookup is already resolved.

**6. Exact implementation approach**

1. Resolve local source/ID3/filename precedence independently of optional lyric network work. Make Complete and export names read one authoritative session identity instead of a stale scalar copy.
2. Add an explicit generation-checked BiomeManager/session lyric-adoption operation. Re-fuse future labels and bounded sections, update the current cursor, and preserve camera, audio clock, committed geography and prior transitions.
3. Do not replay expired lyric hints; specify whether the active line may be adopted once. Respect disabled-lyrics preference and key adoption to the owning active session, not only the latest selection ticket/loadGen. Keep song A eligible while a replacement B URL is downloading; reject A only after actual handoff/retirement, so a failed or canceled B download does not freeze A.
4. Record the adoption boundary/revision in session evidence so seek, replay and export reconstruct the same admitted data history. Reuse the existing full-analysis handoff pattern without rebuilding the entire simulation for metadata alone.
5. Preserve intentional normal-Range lyric-weaver suppression. Successful live data adoption is not a promise that every world renders lyric glyphs.

**7. Files and modules affected / inspected**

- [src/main.js:1741](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1741)
- [src/world/BiomeManager.js:558](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L558)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** WP09 interval admission first. Coordinate shared main/session ownership with WP07/WP08/WP18; apply small commits sequentially in that file. WP05 may proceed independently with versioned outputs.

**9. Effort estimate:** 0.75–2 days plus browser transport/export review.

**10. Regression risk:** Medium: stale generations, past-event replay, changed tour geography or unsynchronized export labels can survive naive field-mutation fixes.

**11. Automated tests required**

- Before start, after two-second grace, after full-analysis cached/uncached completion, short/stem songs, after replacement, pause, resume, seek/backseek, replay, export, no-lyrics, timeout and failure.
- Assert current generation adopts once; old pending results cannot publish or cache over the replacement; past glyph hints do not replay.
- Tagged/untagged local file, sourceMetadata/ID3 precedence, no-lyrics, immediate/late/cached/failing lyrics, short/long/stem andreplacement cases.
- Check Complete label and actual export filename input from same authoritative identity.
- A plays while B remote download is pending, then fails/cancels: A identity/lyrics/analysis must still adopt to A. After actual handoff/retirement, A cannot publish into B. Do not equate latest selection ticket with active-session ownership.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Use immediate/delayed/timeout provider fixtures with tagged local WAV, cached analysis and short/stem inputs. Replace selection mid-lookup; pause, backseek and export; verify actual Complete text and output filename.

**13. Objective acceptance criteria**

- Local ID3 title reaches Complete/export even with immediate resolved promises, timeout or no lyrics.
- A current late response updates live inputs at a recorded boundary without restarting audio or replaying past cues.
- While B is pending and then fails/cancels, still-playing A can adopt its own late identity/lyrics/analysis. After actual handoff to B or retirement of A, A callbacks cannot alter B or overwrite current state. Seeks/export reproduce admitted-history state.

**14. Rollback strategy:** Revert identity/adoption commits independently; preserve the bounded startup wait and original source metadata. No cache/database deletion workaround.

<a id="wp07"></a>

### WP07 — Bound optional worker lifetime and cancellation

**1. Master ID and priority:** WP07 · P2 · Loading reliability.

**2. Original finding IDs:** [M06](03-verified-findings.md#m06). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Prevent fingerprint cache work from blocking or outliving a replaced load, while preserving numeric outputs.

**4. Verified current behavior:** FingerprintWorkerClient lacks signal/deadline/messageerror handling and post-failure cleanup. Controlled silent/throwing workers reproduce unsettled work and unterminated instances. No real-browser silent-worker frequency was measured.

**5. Root cause / hypothesis boundary**

- M06: An awaited optional fingerprint worker has no cancellation/deadline/single cleanup contract; creation precedes preparation and postMessage failure can leave it alive.

**6. Exact implementation approach**

1. Accept AbortSignal and a bounded deadline; terminate and clear listeners/timer through one idempotent settle function on message, error, messageerror, abort, timeout and postMessage throw.
2. Check cancellation before worker creation/preparation and at cooperative preparation boundaries; never start fallback calculation after abort.
3. Treat a non-abort fingerprint failure as a cache miss so current analysis can proceed. Keep fallback outputs and generation checks stable.
4. Audit neighboring pitch client silence handling as a bounded follow-up; StructureWorkerClient already has a deadline. Avoid a broad worker-framework rewrite unless repeated ownership logic demonstrably warrants it.

**7. Files and modules affected / inspected**

- [src/audio/FingerprintWorkerClient.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/FingerprintWorkerClient.js#L21)
- [src/audio/SongFingerprint.js:199](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SongFingerprint.js#L199)
- [src/main.js:2690](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2690)
- [src/audio/StructureWorkerClient.js:15](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/StructureWorkerClient.js#L15)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent of phase computation; coordinate main loading callbacks with WP06. Complete worker ownership before WP25 transfer experiments.

**9. Effort estimate:** 0.5–1 day; longer-file cooperative preparation may add measured work.

**10. Regression risk:** Medium: an overly short watchdog can discard useful caching on slow devices; timeout/abort races can settle twice or start expensive fallback.

**11. Automated tests required**

- Abort before/during resampling and worker work;silent worker, error, messageerror, throwing postMessage, valid completion, module unsupported, IDB unavailable.
- Rapid replacement must terminate old workers and suppress stale progress/cache publication;short/stem loading still completes when cache fingerprinting fails.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Inject silence, delayed replies, postMessage throws, errors, messageerror and selection replacement in real loading flow. Measure preparation responsiveness on the maximum supported duration separately.

**13. Objective acceptance criteria**

- Every created worker terminates exactly once on every terminal path.
- Abort prevents stale adoption and fallback; timeout permits startup through a documented cache-miss path.
- Successful fingerprints remain identical, and listener/timer counts do not accumulate.

**14. Rollback strategy:** Revert the client change while retaining failure fixtures; keep successful fingerprint format/cache identity unchanged unless mathematically necessary.

<a id="wp08"></a>

### WP08 — Stop live fallback synth voices safely

**1. Master ID and priority:** WP08 · P2 · Audio lifecycle.

**2. Original finding IDs:** [M07](03-verified-findings.md#m07), [F-03](03-verified-findings.md#f-03). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Give sample synth teardown an audible and testable lifecycle without interrupting newly created voices or recording playback.

**4. Verified current behavior:** SynthRouter stops SF2 only. The current sample schedules a PAD up to 1,920 ms; calling stopAll adds no action to SimpleSynth nodes. This establishes scheduling, not auditioned audible bleed.

**5. Root cause / hypothesis boundary**

- M07: SynthRouter.stopAll delegates only to the SoundFont engine. SimpleSynth has no owned active-voice registry or teardown release for its scheduled nodes.
- F-03: Legacy optional font/UI setup is coupled to first audio unlock despite absent controls. It is not repeated on every audio load; live sample synthesis must remain.

**6. Exact implementation approach**

1. Track per-voice gain/source/LFO/noise/unison ownership in SimpleSynth and remove registry entries on normal completion.
2. Implement idempotent stopAll using a short per-voice release and scheduled source stops; forward router teardown to both engines.
3. Avoid fading the shared master across sessions. Old teardown must not silence voices created by a replacement simulation, and recordings retain their existing muted timeline-synth policy.

**7. Files and modules affected / inspected**

- [src/audio/SimpleSynth.js:64](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SimpleSynth.js#L64)
- [src/audio/SoundfontLibrary.js:271](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SoundfontLibrary.js#L271)
- [src/main.js:1210](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1210)
- [src/core/DemoSong.js:180](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/core/DemoSong.js#L180)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Coordinate with WP18 optional font initialization; neither may remove live sample synthesis. Can land before metadata/phase changes.

**9. Effort estimate:** 0.5–1 day plus waveform/listening review.

**10. Regression risk:** Medium: clicks, stale registry entries, already-ended node exceptions and old-session teardown silencing new voices.

**11. Automated tests required**

- Sample→seek/title/new recording during actual PAD sustain;repeated stop, ended voices, drums, patch LFO/unison, disabled synth and SF2 fallback transitions.
- Real OfflineAudioContext/waveform check for bounded outgoing tail and no introduced discontinuity;actual listening for clicks/tail.
- Post-WP18 integration assertion only (not WP08-alone acceptance): Existing test/simpleSynth.test.js and test/soundfontLibrary.test.js; browser local/URL load should make zero SoundFont requests after cleanup.
- Sample must still play using fallback synth; switching sample to recording, stop/replay and synth mute behavior remain correct.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Capture or render waveform/audio for sample→seek, sample→title and sample→upload with actual PAD length, unison/noise/LFO patches, repeated stop and rapid new voices. Listen to release/click behavior.

**13. Objective acceptance criteria**

- Active owned voices end within the documented release envelope after teardown.
- No abrupt discontinuity beyond the agreed release/click tolerance; no newly created voice is stopped by an old generation.
- Registry returns to empty after natural or forced completion, and sample playback remains functional.

**14. Rollback strategy:** Revert the isolated per-voice teardown; retain the live synth engine and avoid shared-master workarounds.

<a id="wp09"></a>

### WP09 — Enforce bounded lyric-section invariants

**1. Master ID and priority:** WP09 · P2 · Data correctness; prerequisite for P1 adoption.

**2. Original finding IDs:** [M08](03-verified-findings.md#m08). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Prevent malformed timestamps from producing backward or out-of-song structure intervals.

**4. Verified current behavior:** A 60-second track with lines at 0 and 70 seconds currently creates [0,8000], [8000,70000], [70000,60000], even while existing tests pass.

**5. Root cause / hypothesis boundary**

- M08: Lyric timestamps are trusted during admission and final section fusion without a duration-bounded, finite, strictly ordered interval invariant.

**6. Exact implementation approach**

1. Define admission behavior for negative/late stamps: clip only if semantics are meaningful, otherwise omit. Reject nonfinite values and normalize ordered duplicate boundaries.
2. Enforce finite 0 ≤ start < end ≤ duration at final section fusion regardless of input source or bar-grid availability. Merge/omit zero-length spans explicitly.
3. Keep plain-text lyrics uncertain and preserve ordinary valid inputs. Do not repair by fabricating extra track duration.

**7. Files and modules affected / inspected**

- [src/lyrics/LyricsClient.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/LyricsClient.js#L21)
- [src/lyrics/LyricStructure.js:154](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/LyricStructure.js#L154)
- [src/lyrics/SectionFusion.js:12](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/SectionFusion.js#L12)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Run early as the small WP06 prerequisite. Recheck with WP05 changed bar-grid snapping.

**9. Effort estimate:** 2–4 hours plus integration edge cases.

**10. Regression risk:** Low/medium: careless clipping can duplicate or erase meaningful opening/closing lines; only sanitizing the parser leaves alternate producers unsafe.

**11. Automated tests required**

- Negative offsets, NaN/Infinity/strings at public boundary, out-of-order, duplicates, empty/single-line, exact-duration/beyond-duration, missing/irregular bars and valid lyrics.
- Property/invariant tests for all fused schedules;timed-lyric regression plus seek/export around last section.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Use no-bar/free-time and ordinary bar-grid browser fixtures, late adoption and seek near the final line; confirm no negative interval or repeated expired cue.

**13. Objective acceptance criteria**

- Every final interval is finite, nonempty, sorted, nonoverlapping and within duration.
- NaN/Infinity, negative, exact-end, duplicate, empty and out-of-range cases follow the documented policy.
- Valid existing lyric timing retains its expected boundaries.

**14. Rollback strategy:** Revert the isolated normalization policy if necessary; retain the final invariant guard where it is correct.

<a id="wp10"></a>

### WP10 — Make forest derivatives and overlay interpolation defined

**1. Master ID and priority:** WP10 · P2 · Shader correctness.

**2. Original finding IDs:** [M11](03-verified-findings.md#m11), [M16](03-verified-findings.md#m16). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Remove two specification-level undefined operations with minimal visual change.

**4. Verified current behavior:** Current mesh forest lighting calls fwidth after a nonuniform coverage discard; Phase 6 fixes a billboard path but leaves this mesh issue. Optional hue wash uses reversed smoothstep edges.

**5. Root cause / hypothesis boundary**

- M11: MESH_FRAG evaluates a phase derivative after coverage-dependent discard. Nonuniform termination makes that derivative undefined under GLSL ES.
- M16: The optional overlay calls smoothstep with descending edges, outside its defined GLSL domain.

**6. Exact implementation approach**

1. In the actual assembled MESH_FRAG variants, compute required derivatives before any divergent discard; carry their values through coverage/lighting. Preserve coverage, depth ownership and branch-spray LOD behavior.
2. Change the radial wash to 1.0 - smoothstep(0.25, 0.95, r), preserving endpoint intent. Keep it a separate small commit because its consumer/rollback differs.
3. Check actual shader strings/assembly and compile on supported drivers; do not copy Phase 6 wholesale or treat one passing compiler as specification compliance.

**7. Files and modules affected / inspected**

- [src/world/alpine/ForestGL.js:245](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L245)
- [src/render/WebGLRenderer.js:19](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/WebGLRenderer.js#L19)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent narrow fixes; complete before forest visual pilots in WP22. Maintain F-09 depth partition contract.

**9. Effort estimate:** 0.5–1 day combined plus physical-driver clips.

**10. Regression risk:** Low/medium: derivative placement may alter interpolated lighting, and a text test can inspect the wrong shader variant.

**11. Automated tests required**

- Source/callgraph guard for core/blend mesh shaders, negative controls, moving partial-coverage crowns on physical ANGLE/Chrome and another browser/driver.
- Ascending-edge shader guard; center/edge alpha on opt-in renderer; context loss and Canvas passthrough; at least two GPU drivers for portability.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Compile/draw real near/far trees with grazing partial crowns, both mesh variants and optional overlay on physical GPUs. Compare matched close-up clips for edges, shadow/lighting continuity and flashes.

**13. Objective acceptance criteria**

- Every relevant derivative executes before nonuniform discard in assembled active variants.
- Overlay interpolation uses defined ordered edges with intended center/edge values.
- No new crown speckles, edge halos, clipping or shader compilation errors on the tested devices.

**14. Rollback strategy:** Revert the two commits independently if visual regressions appear; preserve captured shader/driver evidence. Never solve by suppressing all coverage.

<a id="wp11"></a>

### WP11 — Unify constellation update and draw eligibility

**1. Master ID and priority:** WP11 · P2 · Rendering correctness.

**2. Original finding IDs:** [M12](03-verified-findings.md#m12). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Keep permitted rung-5 constellations visible without doing work for a layer that cannot draw.

**4. Verified current behavior:** City, Far Side and Redline step constellations at rung 5 but gate drawing with phenomenaFull. A method probe reports eligible update and zero draws.

**5. Root cause / hypothesis boundary**

- M12: Quality policy allows constellation updates at rung 5 while three world painters gate their draws on the stricter phenomenaFull flag.

**6. Exact implementation approach**

1. Share the constellation quality permission between the manager and the three affected painters. Preserve their distinct skyA > 0.02, identity exclusions, other visibility gates and reduced-flash behavior; preserve the default narrative-owned Range suppression of the generic weaver.
2. Preserve the intended rung-5 enablement and rung-6 suppression; make tests observe actual renderer calls and meaningful visual output at identical heard time.

**7. Files and modules affected / inspected**

- [src/world/city/drawCity.js:70](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/city/drawCity.js#L70)
- [src/world/farside/drawFarside.js:100](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/farside/drawFarside.js#L100)
- [src/world/redline/drawRedline.js:34](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L34)
- [src/world/BiomeManager.js:4652](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L4652)
- [src/render/PerfGovernor.js:406](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/PerfGovernor.js#L406)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent small change. Coordinate policy naming with WP04 without bundling unrelated world motion.

**9. Effort estimate:** 2–4 hours plus short clips.

**10. Regression risk:** Low/medium: loosening a generic phenomena gate could unintentionally enable other costly layers.

**11. Automated tests required**

- Levels 4/5/6 with fixture that actually seeds visible weaver strokes; draw and update eligibility in all three worlds; deliberate enclosed-world exclusions.
- Preserve sky opacity/identity visibility exclusions and default narrative-owned Range generic-weaver suppression while fixing only the affected painters quality permission.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Inspect the three affected worlds at rungs 4, 5 and 6 with eligible constellations, quiet/no-cue input, seek and reduced flash.

**13. Objective acceptance criteria**

- At rung 5, constellations allowed by the existing visibility/presentation conditions update and draw; quality-disabled rungs stop both. Default narrative-owned Range still suppresses the generic weaver.
- No unrelated full-phenomena layer is enabled by the fix.
- Visual liveness checks identify the constellation pass, not arbitrary pixel differences.

**14. Rollback strategy:** Revert the isolated eligibility change while retaining cross-consumer regression tests.

<a id="wp12"></a>

### WP12 — Correct celestial coordinates and explicit heat ownership

**1. Master ID and priority:** WP12 · P3 · Small visual correctness / product policy.

**2. Original finding IDs:** [M13](03-verified-findings.md#m13), [M14](03-verified-findings.md#m14). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Use the selected celestial body consistently and remove invisible-performer origins from landscape heat.

**4. Verified current behavior:** Foundry solar position changes when only lunar state changes. A non-alpine drop still performs a heat copy centered on an invisible performer; ambient fire is independently valid.

**5. Root cause / hypothesis boundary**

- M13: A non-alpine drop heat path inherits retired performer coordinates without an explicit landscape-world owner; ambient fire heat has a separate valid owner.
- M14: Foundry chooses a sun appearance while reusing moon-derived position/visibility rather than selecting the complete celestial body state first.

**6. Exact implementation approach**

1. Commit A: choose sun or moon first, then derive altitude, azimuth and visibility from that selected body throughout Foundry drawing.
2. Commit B: give non-alpine drop heat an explicit valid landscape origin, or suppress only that retired-performer contribution under the existing landscape policy. Prefer suppression until a meaningful visible origin is demonstrated.
3. Preserve ambient fire heat, existing alpine behavior and motion/flash limits. Do not restore actor coordinates to justify the effect.

**7. Files and modules affected / inspected**

- [src/world/LandscapePresentation.js:2](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L2)
- [src/render/Renderer.js:953](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L953)
- [src/world/foundry/drawFoundry.js:30](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L30)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent commits; WP04 preference behavior must be preserved. The artistic origin alternative can be evaluated in WP24 instead of blocking the solar fix.

**9. Effort estimate:** 0.25–0.75 day plus matched scene review.

**10. Regression risk:** Low for solar inputs; medium artistic risk for heat because ambient and event-owned contributions share rendering machinery.

**11. Automated tests required**

- Same drop clips City/Foundry/Redline with owner marker diagnostics; ambient fire-only fixture, motion/flash combinations, transformed/output-fit origin.
- Distinct solar/lunar coordinates, sun just below/above horizon, night branch and smoke-veiled timestamped captures.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Hold solar inputs fixed while varying lunar state, inspect day/night transition, and compare drop versus ambient-fire clips with all motion/flash preferences.

**13. Objective acceptance criteria**

- Solar draw coordinates/visibility are invariant under lunar-only changes.
- No heat contribution is centered on a nonexistent owner; valid ambient heat remains.
- No sunrise jump, invalid coordinates or preference regression.

**14. Rollback strategy:** Revert solar and heat changes independently; retain fixed input-contract tests.

<a id="wp13"></a>

### WP13 — Normalize Ridgeview quality inputs before allocation

**1. Master ID and priority:** WP13 · P2 · Input reliability.

**2. Original finding IDs:** [M15](03-verified-findings.md#m15). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Make invalid external quality values recover through a documented preset instead of crashing Engine construction.

**4. Verified current behavior:** Real WebGL construction works for low but fails for bogus, HIGH and explicitly empty constructor input at shadowSize; the bogus URL entry also fails.

**5. Root cause / hypothesis boundary**

- M15: External quality strings index QUALITY before validation, so missing presets are dereferenced during Engine construction.

**6. Exact implementation approach**

1. Add one own-key quality resolver with the documented default. Decide whether supported names are case-sensitive; normalize constructor, URL and setQuality consistently.
2. Resolve before creating renderer/shadows/workers and use the resolved preset for all settings. Include prototype-key inputs, undefined and direct empty input.

**7. Files and modules affected / inspected**

- [ridgeview/src/main.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/main.js#L21)
- [ridgeview/src/engine/Engine.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/Engine.js#L20)
- [ridgeview/src/engine/TerrainTiles.js:16](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/TerrainTiles.js#L16)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent Ridgeview change; no requirement to unify its renderer with Range.

**9. Effort estimate:** 2–4 hours plus browser startup check.

**10. Regression risk:** Low: inconsistent fallback between setter and constructor or inherited object keys can keep the crash path open.

**11. Automated tests required**

- Add focused quality normalization/constructor tests beside ridgeview/test/scene.test.mjs.
- Browser startup matrix for valid low/medium/high/ultra, unknown/mixed-case stored value, empty URL value, inherited keys such as constructor/__proto__, and no stored value.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Open actual Ridgeview URLs and direct Engine cases for each valid/invalid value with real WebGL; confirm requested valid quality still applies.

**13. Objective acceptance criteria**

- Invalid inputs never dereference an undefined preset or leak partial allocations.
- All supported presets retain their expected shadow/quality settings.
- Root/Ridgeview suites and real entry startup pass.

**14. Rollback strategy:** Revert only the input normalization; preserve the independent renderer and public preset names.

<a id="wp14"></a>

### WP14 — Fail closed for broken Range staging metadata

**1. Master ID and priority:** WP14 · P2 · Release integrity.

**2. Original finding IDs:** [M17](03-verified-findings.md#m17). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Ensure a Range-enabled tree cannot bypass runtime checks through missing or malformed metadata.

**4. Verified current behavior:** Current valid staging passes. Malformed runtime JSON or a missing manifest beside a broken Range bundle returns checked:false and skips integrity verification.

**5. Root cause / hypothesis boundary**

- M17: Runtime-manifest read/parse failures are caught as a broad compatibility skip without establishing that the tree genuinely predates Range.

**6. Exact implementation approach**

1. Establish a positive legacy/no-Range predicate from the source/bundle/catalog footprint; allow compatibility skip only for that case.
2. When Range evidence exists, require parseable manifest, supported schema, matching files/hashes and required runtime exports. Propagate explicit failures instead of broad catch-as-skip.
3. Test partial staging and corrupt inputs in temporary fixture trees; preserve the current successful stage output.

**7. Files and modules affected / inspected**

- [tools/stage-site.mjs:32](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L32)
- [test/stageSite.test.mjs:62](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/stageSite.test.mjs#L62)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent. Coordinate artifact-contract tests with WP19; no dependency installation or runtime rebuild is needed for this policy change.

**9. Effort estimate:** 0.5–1 day.

**10. Regression risk:** Low/medium: historical no-Range trees can be rejected accidentally; output-copy success can hide an unchecked runtime.

**11. Automated tests required**

- Extend test/stageSite.test.mjs with no-Range historical fixture, malformed JSON, manifest removed with bundle/catalog/source present, missing runtime.files, valid tree, and existing payload tampering.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Stage the valid source, serve the staged output and run bootstrap smoke; separately execute every negative fixture and a genuine supported legacy fixture.

**13. Objective acceptance criteria**

- Malformed/missing metadata in a Range-enabled tree exits nonzero with a useful cause.
- A broken bundle cannot pass by removing metadata.
- Valid current output and positively identified legacy compatibility still work.

**14. Rollback strategy:** Revert the checker policy if needed, retaining fixture coverage; do not relax integrity globally or modify vendor bytes to make tests pass.

<a id="wp15"></a>

### WP15 — Pace every AutoTag HTTP attempt

**1. Master ID and priority:** WP15 · P2 · External-service reliability.

**2. Original finding IDs:** [M18](03-verified-findings.md#m18). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Honor the request floor for fallbacks, concurrent queues and cancellations.

**4. Verified current behavior:** The actual artist/title then title-only lookup issued two synthetic fetch attempts about 0.092 ms apart despite a 1,100 ms floor. Existing tests stub the whole lookup.

**5. Root cause / hypothesis boundary**

- M18: Pacing surrounds tracks rather than individual HTTP attempts, so the artist/title to title-only fallback bypasses the interval.

**6. Exact implementation approach**

1. Move spacing to the individual MusicBrainz HTTP-attempt boundary. Define ownership across queues sharing that origin and account for retries/fallbacks consistently.
2. Use an abort-aware delay/reservation that does not consume stale work after cancellation; retain response/error handling and avoid live service calls in tests.
3. Test the actual queue plus lookup with injected clock/fetch, including multiple queues, not a mocked lookup that hides the second request.

**7. Files and modules affected / inspected**

- [src/library/AutoTag.js:214](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/AutoTag.js#L214)
- [test/autoTag.test.js:163](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/autoTag.test.js#L163)
- [src/library/MusicLibrary.js:325](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/MusicLibrary.js#L325)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent of WP03; integrate concurrent tag/play/scan after transaction correctness is fixed.

**9. Effort estimate:** 0.5 day.

**10. Regression risk:** Low/medium: duplicated limiters can over-throttle; canceled reservations can block the queue; a per-track fix leaves fallback bursts.

**11. Automated tests required**

- Test actual lookupTags with fake fetch and clock, first miss/fallback, multiple tracks and simultaneous queues.
- Verify abort during delay causes no next request, HTTP errors/no results preserve existing tags, and slow fetches do not incur an unnecessary full extra interval.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Run controlled attempt logs through real queue/lookup paths with synthetic service responses and cancellation; no live rate-enforcement claim is required.

**13. Objective acceptance criteria**

- Every pair of admitted HTTP attempts satisfies the configured minimum interval across fallbacks and shared queues.
- Cancellation promptly prevents future attempts and does not deadlock other queued work.
- Lookup results and tag persistence remain equivalent.

**14. Rollback strategy:** Revert the request scheduler in isolation; keep service fixtures and persistence fixes.

<a id="wp16"></a>

### WP16 — Apply hidden-file policy to resolved audio aliases

**1. Master ID and priority:** WP16 · P3 · Conditional local-server security.

**2. Original finding IDs:** [M19](03-verified-findings.md#m19). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Prevent visible aliases from exposing hidden targets inside the selected music root while retaining valid audio aliases.

**4. Verified current behavior:** A synthetic visible .mp 3 symlink to a hidden in-root target is listed and served with 200; direct hidden access and parent traversal return 403. No root escape or remote symlink-creation capability was demonstrated.

**5. Root cause / hypothesis boundary**

- M19: Containment is rechecked after realpath, but hidden-path policy is applied only to the visible alias rather than the resolved root-relative target.

**6. Exact implementation approach**

1. After canonical containment succeeds, apply the same hidden-segment policy to the resolved root-relative path in listing and serving.
2. Preserve supported visible aliases to extensionless blobs; do not substitute target extension checks that break that use case.
3. Document the local-library threat boundary and test nested aliases, broken links, loops and outside-root links with temporary fixtures.

**7. Files and modules affected / inspected**

- [tools/music-server.mjs:84](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/music-server.mjs#L84)
- [tools/serve.js:218](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L218)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent optional-server change. Do not combine with speculative global CSP architecture.

**9. Effort estimate:** 2–4 hours.

**10. Regression risk:** Low: path/alias policy can diverge between listing and serving, or over-restrict legitimate extensionless targets.

**11. Automated tests required**

- Add an isolated tools/music-server integration test for hidden file/dir alias, out-of-root target, visible target, symlinked root, and visible extensionless audio blob.
- Verify HEAD/range semantics and origin allowlist are unchanged.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Use a temporary local music root and actual server requests on supported OS path conventions; inspect status and returned bytes.

**13. Objective acceptance criteria**

- Hidden canonical targets are omitted/denied through aliases exactly as direct hidden paths are.
- Visible valid aliases still work; outside-root traversal remains denied.
- No real user files or server roots are changed by tests.

**14. Rollback strategy:** Revert the isolated canonical-path policy if compatibility fails; preserve containment checks.

<a id="wp17"></a>

### WP17 — Bound dormant remote-audio helper bodies before reuse

**1. Master ID and priority:** WP17 · P3 · Deferred dormant-code reliability.

**2. Original finding IDs:** [M20](03-verified-findings.md#m20). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Prevent a future Jamendo restore from inheriting unbounded body reads, without prioritizing inactive code over live defects.

**4. Verified current behavior:** Its timer ends at response headers; a synthetic stalled body exceeds the deadline. The bounded main-app graph has no importer, so this is not an established active UI hang.

**5. Root cause / hypothesis boundary**

- M20: The timeout is cleared after headers; body consumption lacks the same deadline and size bound. The module has no active main-app importer in the bounded graph.

**6. Exact implementation approach**

1. If the feature is being restored, keep one deadline through JSON/stream completion, enforce byte limits incrementally, and cancel readers/controllers on failure.
2. If retiring it, first verify alternate imports, docs and public/tool use; remove it in a separate scoped change only after that evidence. Until then retain the dormant finding in the backlog.
3. Test advertised length, unknown/chunked length, body stall, malformed JSON, caller abort and over-limit responses.

**7. Files and modules affected / inspected**

- [src/net/JamendoSource.js:29](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/net/JamendoSource.js#L29)
- [tools/stage-site.mjs:124](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L124)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** No current package needs this helper. Execute only alongside a concrete restore/retire use case; this is dependency-based deferral, not an approval pause in this audit.

**9. Effort estimate:** 0.25–0.5 day once activated.

**10. Regression risk:** Low active-product risk while dormant; restore risk includes reader cleanup and overly strict limits.

**11. Automated tests required**

- Extend test/jamendoSource.test.js with stalled headers/body, content-length and streamed over-limit bodies, caller abort and valid download.
- Verify no UI import before claiming removal is safe.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Local streaming response fixture with controlled header/body timing; no live service token required.

**13. Objective acceptance criteria**

- Before any restored use, deadlines include body consumption and enforce a documented maximum size.
- All failure paths cancel/release resources.
- If removed, remaining entrypoints/tests/docs have no unresolved import.

**14. Rollback strategy:** Revert the helper-only change or leave it dormant; never restore the feature with the known unbounded path.

<a id="wp18"></a>

### WP18 — Align entry copy and optional font setup with the real product

**1. Master ID and priority:** WP18 · P2 · Product coherence / targeted simplification.

**2. Original finding IDs:** [M21](03-verified-findings.md#m21), [F-02](03-verified-findings.md#f-02), [F-03](03-verified-findings.md#f-03), [M07](03-verified-findings.md#m07). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Explain default Range accurately and avoid unnecessary legacy font setup while preserving the built-in sample and opt-in worlds.

**4. Verified current behavior:** Default Range is deliberate, but copy promises a chooser and README describes a retired cast/removed sample. Fifteen absent DOM references remain. First audio unlock probes /soundfonts/ once; it does not repeat on each load.

**5. Root cause / hypothesis boundary**

- M21: Entry-copy and capability documentation still describe retired cast/chooser behavior and omit current Range/sample behavior; large owners duplicate policy knowledge.
- F-02: User-facing copy still promises a chooser that the deliberate default Range path hides; the opt-in all-world path remains supported.
- F-03: Legacy optional font/UI setup is coupled to first audio unlock despite absent controls. It is not repeated on every audio load; live sample synthesis must remain.
- M07: SynthRouter.stopAll delegates only to the SoundFont engine. SimpleSynth has no owned active-voice registry or teardown release for its scheduled nodes.

**6. Exact implementation approach**

1. Commit A: update title/help/README to describe default Range v2, live sample, supported requirements and the existing ?worlds=all path. Treat future default changes as product scope, not an audit fix.
2. Commit B: trace the missing-control references and active sample engine. Remove inert UI hookups with no reachable owner; defer optional SoundFont discovery until an actual font-dependent feature requests it.
3. Keep idempotent audio unlock and fallback sample synthesis. Coordinate voice ownership with WP08 and preserve export/player flows.

**7. Files and modules affected / inspected**

- [Readme.md:3](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L3)
- [src/main.js:173](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L173)
- [src/world/LandscapePresentation.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L1)
- [index.html:43](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/index.html#L43)
- [src/audio/SoundfontLibrary.js:91](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SoundfontLibrary.js#L91)
- [src/audio/SimpleSynth.js:64](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SimpleSynth.js#L64)
- [src/core/DemoSong.js:180](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/core/DemoSong.js#L180)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Copy can proceed immediately. Font changes coordinate with WP08; shared main edits should be sequential with WP06/WP07. Do not make completion depend on the later WP20 refactor.

**9. Effort estimate:** 0.5–1.5 days plus entry/sample browser review.

**10. Regression risk:** Low copy risk; medium initialization risk because seemingly unused synth modules support the sample.

**11. Automated tests required**

- Default/sample/?worlds=all browser entry cases, stale-generation and late-adoption cases, source-preserving seek/restart/export, and existing world/landscape tests.
- Documentation review against observed routes; avoid brittle prose-matching tests for simple wording.
- Browser checks for default and ?worlds=all after local file, URL and sample selection; verify labels and keyboard paths.
- Existing test/simpleSynth.test.js and test/soundfontLibrary.test.js; browser local/URL load should make zero SoundFont requests after cleanup.
- Sample must still play using fallback synth; switching sample to recording, stop/replay and synth mute behavior remain correct.
- Sample→seek/title/new recording during actual PAD sustain;repeated stop, ended voices, drums, patch LFO/unison, disabled synth and SF2 fallback transitions.
- Real OfflineAudioContext/waveform check for bounded outgoing tail and no introduced discontinuity;actual listening for clicks/tail.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Fresh page, first/second unlock, sample, local upload, all-world opt-in, title return and export; record actual requests and visible controls, not only static deployed files.

**13. Objective acceptance criteria**

- UI/docs describe the real default and live sample without misleading chooser/cast promises.
- No font network request occurs until an actual font consumer requires it; that consumer still loads correctly.
- Sample sound and teardown work, unlock remains once-per-page, and valid alternate entrypoints survive.

**14. Rollback strategy:** Revert copy and font initialization independently; retain live synth and the existing default world.

<a id="wp19"></a>

### WP19 — Make toolchain and terrain goldens express the real contract

**1. Master ID and priority:** WP19 · P2 · Portability / validation integrity.

**2. Original finding IDs:** [F-12](03-verified-findings.md#f-12), [F-13](03-verified-findings.md#f-13), [F-14](03-verified-findings.md#f-14). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Declare the supported native runtime and distinguish terrain semantics from incidental compressor bytes.

**4. Verified current behavior:** Root README/CI already use Node 24 but package engines is absent. Node 24.10 and 24.21 both pass the current gzip golden; another canonical-header zlib encodes the same decoded fixture differently. Root Playwright was already declared at Argon’s SHA.

**5. Root cause / hypothesis boundary**

- F-12: Compressed-byte and whole-manifest goldens encode compressor-dependent bytes even though canonical headers and decoded semantics agree. Current supported Node runs pass; the issue is contract portability.
- F-13: Root package metadata omits engines while README and CI already select Node 24. Exact older minimum-version and compatibility claims are unverified.
- F-14: No missing-dependency defect: root Playwright was already declared at the stated audit commit. Top-level helper imports are an optional modularity concern.

**6. Exact implementation approach**

1. Declare the tested root Node 24 support policy in engines and align contributor/CI instructions. Do not claim a 22.12 minimum or promise older support without a tested matrix; preserve Ridgeview’s separate contract or document any justified change.
2. Replace the compressor-byte goldens with semantic reproducibility tests: gunzip the actual emitted payload, compare those bytes with baked.decoded and a fixed decoded golden, and verify both compressed and decoded lengths/hashes against the manifest. Compare a semantic manifest normalizing only payload.sha 256 and payload.byteLength; retain decodedSha 256, decodedByteLength, encoding, URL, tile metadata and every other semantic field. Cover both the direct gzip and whole-manifest assertions.
3. If release distribution truly requires exact compressed bytes, instead pin a compressor/build image and keep that test in an explicit release lane. Document the tradeoff; the default recommendation is semantic tests plus artifact integrity.
4. F-14 requires no dependency repair. Extract a pure CLI helper only when it improves a concrete boundary, without removing the declared Playwright dependency needed by browser validation.

**7. Files and modules affected / inspected**

- [test/tourTerrainPackage.test.mjs:136](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/tourTerrainPackage.test.mjs#L136)
- [tools/lib/terrain-bake.mjs:754](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/lib/terrain-bake.mjs#L754)
- [package.json:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/package.json#L1)
- [Readme.md:13](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L13)
- [.github/actions/setup/action.yml:17](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/.github/actions/setup/action.yml#L17)
- [ridgeview/package.json:19](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/package.json#L19)
- [test/rendererDrawables.test.js:260](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/rendererDrawables.test.js#L260)
- [test/stageSite.test.mjs:62](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/stageSite.test.mjs#L62)
- [test/terrainBuilder.test.mjs:18](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/terrainBuilder.test.mjs#L18)
- [tools/forest-closeup-smoke.mjs:6](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/forest-closeup-smoke.mjs#L6)
- [tools/range-landscape-smoke.mjs:2](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/range-landscape-smoke.mjs#L2)
- [test/forestCloseup.test.mjs:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/forestCloseup.test.mjs#L1)
- [test/landscapeEvidence.test.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/landscapeEvidence.test.js#L1)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent of app fixes. Coordinate manifest semantics with WP14 without weakening staging integrity. No dependency-version refresh belongs in this package.

**9. Effort estimate:** 0.5–1 day plus available OS/runtime matrix.

**10. Regression risk:** Low/medium: deleting every hash assertion would conceal corrupt assets; retaining whole-manifest byte hashes would preserve brittleness after a superficial fix.

**11. Automated tests required**

- Run focused test/tourTerrainPackage.test.mjs under the supported toolchain(s).
- Exercise a second valid compressor output over the same decoded fixture; corrupt compressed and decoded payloads must still fail integrity checks.
- Check package/lock metadata consistency and root npm ci/test/lint under the declared supported runtime.
- A compatibility matrix is required before advertising Node 20/22 support; shims are not equivalent to those native runtimes.
- Configured npm ci and relevant helper tests must pass.
- Only if pursuing standalone no-dependency helpers: import them from a genuinely isolated no-node_modules fixture and verify no browser launch occurs.
- Mutate decoded content, regenerate a valid gzip and update compressed metadata consistently: the decoded golden must still fail. Recompress original decoded bytes with different valid encoding: semantic comparison must pass.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Run the actual default rail bake on the supported native Node versions and available OSes, recompress identical decoded bytes, and stage the result. Engines metadata may produce an unsupported-version warning; it is not an enforced runtime preflight. Document that unsupported runtimes are outside the tested contract. Do not promise hard rejection or add compatibility shims in this package.

**13. Objective acceptance criteria**

- Supported native runs pass; package metadata and CI documentation agree.
- A valid gzip with changed decoded content fails even when its compressed hash/length are updated consistently. Gunzipped emitted bytes match baked.decoded, the fixed decoded golden and manifest decoded length/hash; compressed artifact length/hash also match.
- Different valid compression of the original decoded bytes passes semantic tests; only payload.sha 256/byteLength vary in the normalized manifest. No F-14 missing-dependency claim remains.

**14. Rollback strategy:** Revert metadata/test-contract commits separately; preserve artifact hash verification and deterministic decoded fixtures.

<a id="wp20"></a>

### WP20 — Extract one demonstrated ownership boundary after fixes

**1. Master ID and priority:** WP20 · P2 · Maintainability; later sequence.

**2. Original finding IDs:** [F-01](03-verified-findings.md#f-01), [F-15](03-verified-findings.md#f-15), [M21](03-verified-findings.md#m21). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Reduce the practical cost of session/presentation changes without a broad rewrite or restoration of retired actors.

**4. Verified current behavior:** main and BiomeManager total 13,681 lines. The actual suppression ledger is 101 counts in 39 files, including 40 src counts; new lint violations remain errors. Hype/Key still have live weather, palette, heat and bloom consumers.

**5. Root cause / hypothesis boundary**

- F-01: The primary suppression is an intentional landscape product contract. A narrower maintainability residue exists in retired tables/imports; live Hype/Key consumers contradict the universal dead-director claim.
- F-15: Large session and biome owners combine several state/lifecycle responsibilities. The explicit lint baseline is larger/differently distributed than reported and does not disable new violations.
- M21: Entry-copy and capability documentation still describe retired cast/chooser behavior and omit current Range/sample behavior; large owners duplicate policy knowledge.

**6. Exact implementation approach**

1. After WP06/WP07/WP18 stabilize, select one concrete boundary: preferably session identity/adoption lifecycle, or one clearly owned presentation-policy group. Document inputs, generation ownership, teardown and consumers.
2. Move behavior without changing public timing/side effects, then remove only the responsibility duplication and suppressions made obsolete by that extraction.
3. Use the bounded module graph as a lead, not a deletion list. Confirm alternate entrypoints, dynamic retry imports and runtime fetches before removing any residual tables/imports.
4. Keep actors intentionally absent and directors with live consumers. Avoid a 2,000-line ceiling or generalized event framework as acceptance criteria.

**7. Files and modules affected / inspected**

- [docs/superpowers/plans/2026-09-30-landscape-performance.md:17](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/superpowers/plans/2026-09-30-landscape-performance.md#L17)
- [src/world/LandscapePresentation.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L1)
- [src/sim/Simulation.js:347](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/sim/Simulation.js#L347)
- [src/render/Renderer.js:195](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L195)
- [tools/stage-site.mjs:124](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L124)
- [src/world/alpine/RangePresentation.js:100](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangePresentation.js#L100)
- [src/main.js:173](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L173)
- [src/world/BiomeManager.js:2142](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L2142)
- [eslint.config.js:12](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/eslint.config.js#L12)
- [eslint-suppressions.json:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/eslint-suppressions.json#L1)
- [Readme.md:3](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L3)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** After relevant correctness packages, especially WP06/WP07/WP18. Do not delay live defect fixes to perform this refactor. One owner per change; no concurrent edits across a moving extraction.

**9. Effort estimate:** 1–3 days for one boundary; separately estimate further extraction only after demonstrated benefit.

**10. Regression risk:** Medium/high: broad movement can obscure lifecycle fixes, break dynamic imports or alter analysis/seek side-effect order.

**11. Automated tests required**

- Preserve test/landscapePresentation.test.js guarantees; add constructor-allocation assertion only if changing allocation.
- Run all-world playback, default Range v2, sample, seek/export and historical/staged bootstrap after packaging changes.
- Measure actual fetched bytes/allocation rather than treating shipped LOC as startup cost.
- Run affected behavioral fixtures plus root/ridge/lint for each extraction.
- No additional or stale suppression counts; source runtime/browser paths preserve outputs, scheduling, cancellation and disposal.
- Visual extracts require matched actual playback evidence under AGENTS, not unit parity alone.
- Default/sample/?worlds=all browser entry cases, stale-generation and late-adoption cases, source-preserving seek/restart/export, and existing world/landscape tests.
- Documentation review against observed routes; avoid brittle prose-matching tests for simple wording.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Run the affected real entry/lyrics/sample/seek/export flow before and after at identical evidence history; compare network imports and teardown counters.

**13. Objective acceptance criteria**

- A named owner has explicit inputs/outputs/generation/cleanup and fewer duplicated responsibility paths.
- Actual behavior, alternate entrypoints and capture provenance remain equivalent.
- Lint debt decreases only where the underlying rule violation is removed; no blanket suppression disable or unproven mass deletion.

**14. Rollback strategy:** Revert the extraction independently of earlier behavior fixes; do not mix vendor, formatter or asset changes into it.

<a id="wp21"></a>

### WP21 — Profile renderer candidates while preserving depth and cadence

**1. Master ID and priority:** WP21 · P2 · Experiment first; optimization only if measured.

**2. Original finding IDs:** [F-09](03-verified-findings.md#f-09), [F-10](03-verified-findings.md#f-10), [M10](03-verified-findings.md#m10). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Find the actual dominant frame cost on target hardware and optimize one demonstrated bottleneck at a time.

**4. Verified current behavior:** Range has distinct backdrop/depth partitions and conditional reflections, transfer/composite paths and a small readback. Travel seam draw counts depend on progress; many are narrow clipped strips. Seven illustrated worlds already use whole strip blits. Selected 30 fps governor behavior is fixed.

**5. Root cause / hypothesis boundary**

- F-09: Multiple compositing and depth partitions have distinct alpha, reflection and occlusion roles. Source shows candidate costs but neither the critical path nor net savings; proposed blanket depth reuse would break ownership of depth.
- F-10: The audit attributes the legacy alpine dancing-strip implementation to all seven illustrated painters, which actually use static tiled blits. Remaining allocation/GC claims need profiles.
- M10: No outstanding defect: the governor now receives the selected presentation cadence. Slower intentional 30 fps output is not itself evidence of overload.

**6. Exact implementation approach**

1. Add or use isolated counters for active passes, drawImage destination/clip area, readbacks, allocations/GC, CPU tasks and ledger high-water. Separate settled/travel, reflection on/off, legacy/v2, quality and selected 30/60 fps.
2. Capture repeated warm traces on physical integrated and discrete/mobile devices where available; report CPU, GPU timer/disjoint status and presented intervals separately. Keep software-renderer results in their own class.
3. Test one ablation/prototype at a time. Candidates include copy/compositor topology, reduced readback work and measured hot allocations. Current no-consumer hard-crown depth admission is already gated: retain it as regression coverage unless profiling identifies a distinct remaining gap. Preserve hard-crown versus opaque/core depth for soft color; never blanket-remove depth.frame invalidation.
4. Preserve snapshot immutability semantics before changing freezes/allocations. Reject any optimization whose confidence interval or correctness/visual parity does not justify complexity. Set a numerical improvement gate from the measured baseline, not the audit’s 35%/70% claims.

**7. Files and modules affected / inspected**

- [src/world/alpine/RangeScene.js:380](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L380)
- [src/world/alpine/RangePresentation.js:824](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangePresentation.js#L824)
- [src/world/BiomeManager.js:5563](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L5563)
- [src/world/alpine/TerrainOcclusion.js:158](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainOcclusion.js#L158)
- [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7)
- [src/world/SilhouetteGenerator.js:837](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L837)
- [src/world/WaveField.js:90](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WaveField.js#L90)
- [src/render/PerfGovernor.js:276](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/PerfGovernor.js#L276)
- [src/main.js:3485](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L3485)
- [test/perf-governor.test.js:768](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/perf-governor.test.js#L768)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Baseline profiling can begin independently. Ownership-changing optimizations wait for WP01/WP02; WP10 shader fixes establish defined visuals first. Preserve M10/#452 regressions throughout.

**9. Effort estimate:** 1–2 days instrumentation/baseline, then 1–3 days per justified isolated optimization.

**10. Regression risk:** High if draw count is mistaken for cost or shared depth is reused across incompatible alpha ownership. Readback/copy savings are hardware/browser dependent.

**11. Automated tests required**

- Single physical GPU session at 720p/1080p/4K and q0/2/6; cold/warm and settled/travel; CPU+GPU+presented timings with identical audible/camera windows.
- Overlapping fractional crowns with ink/actors/shafts; MSAA ownership seams; no hidden nearer-band holes during travel; mirror/backdrop feedback and storm/rain.
- Profile per-world active passes and true blit/gradient/allocation counts under quiet, dense, travel and quality; align long-task/GC pauses with presented-frame misses.
- Any cache must vary with geometry, scroll, viewport, light, section/energy deformation, seek and preference inputs as relevant; wave approximations require temporal/spectral comparison.
- Continue 30/60 caps with 60/120 Hz opportunities; native 30 Hz; real work under each cap; cap switches, warmup, hidden tab and recovery.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Continuous 30–60-second matched traces after warm-up, repeated isolated runs with actual audio, settlements/travel/seeks/export and physical-device screenshots. Record pass gates and source digest with each result.

**13. Objective acceptance criteria**

- A reproducible profile identifies a dominant cost and its confidence/variance before optimization begins.
- Chosen candidate improves the agreed measured metric beyond baseline noise, without worse p95/p99 presentation, ownership churn or visual/depth/reflection errors.
- Rung/30 fps policy, transitions, context recovery and deterministic capture remain correct. No optimization is required if the candidate fails its experiment.

**14. Rollback strategy:** Revert each optimization independently while retaining useful counters and profiles; preserve source-defined depth/ownership contracts.

<a id="wp22"></a>

### WP22 — Run controlled current-baseline visual pilots

**1. Master ID and priority:** WP22 · P2 · Visual experiments; bounded implementation.

**2. Original finding IDs:** [M22](03-verified-findings.md#m22), [F-05](03-verified-findings.md#f-05), [F-06](03-verified-findings.md#f-06), [F-07](03-verified-findings.md#f-07). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Improve accepted depth, silhouette, material hierarchy and coherence without replacing intentional illustration or rebuilding already-modernized forest code.

**4. Verified current behavior:** Current source includes branch-spray conifers, habitat constraints, LOD, materials, fog/sky mapping and MSAA. Fresh images show the current baseline, but do not isolate alleged DEM cutoff or prove a style should change. Specific ring, road perspective, habitat and overhead-coverage leads survive as experiments.

**5. Root cause / hypothesis boundary**

- M22: No single visual defect is established. Current compositional hierarchy, contrast and material distribution require controlled owner/listening comparison after #446 modernization.
- F-05: There are reusable static strips and some screen-space shapes; their presence does not establish defective projection. Far Side rear-only rings are a specific geometric lead, while broader parallax/stylization choices need pilot evidence.
- F-06: The hybrid scenic/Canvas pipeline is real. The alleged cutoff cause and whole-sky replacement benefit are not localized; current sun/camera/sky mappings and reflections must be traced per pass.
- F-07: Existing jittered placement/terrain masks and near/far LOD have deliberate limits. Several cited masks, resolutions and timing claims are inaccurate; additional habitat, overhead support and tour lighting need controlled measurements.

**6. Exact implementation approach**

1. Choose one Range view and one illustrated world, with the exact audio/camera/seed/timestamps from document 06. Review continuous baseline before selecting one dominant cue per pilot.
2. For Range, first diagnose exact terrain/water/perimeter/depth ownership and high-angle forest coverage. Test one of material/value hierarchy, deterministic habitat breakup, near/far silhouette or camera-angle coverage at a time; preserve current 20 m tour geometry and height/ring constraints.
3. For illustrated worlds, keep the established dimensional style. A Far Side front/back ring arc is a bounded geometry candidate; road forward perspective versus side-scroll parallax is a separate coherence experiment. Do not add parallax to every strip by default.
4. If horizon lighting or cloud shadows is chosen, measure bake/runtime/memory cost and preserve tour-skip rationale before enabling it. Do not equate horizon lighting occlusion with camera skyline clipping.
5. Promote only candidates accepted for composition, temporal stability, musical legibility and measured device cost. Full GL sky, universal renderer migration and seven-world restyling require evidence that smaller candidates cannot meet the objective.

**7. Files and modules affected / inspected**

- [src/world/alpine/ForestSpeciesAssets.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestSpeciesAssets.js#L1)
- [src/world/alpine/TerrainMaterial.js:513](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMaterial.js#L513)
- [src/world/alpine/ForestCover.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L20)
- [src/world/understory/drawUnderstory.js:142](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/understory/drawUnderstory.js#L142)
- [src/world/nave/drawNave.js:110](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/nave/drawNave.js#L110)
- [src/world/foundry/drawFoundry.js:153](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L153)
- [src/world/redline/drawRedline.js:182](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L182)
- [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7)
- [src/world/SilhouetteGenerator.js:693](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L693)
- [src/world/BiomeManager.js:7081](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L7081)
- [src/world/farside/drawFarside.js:39](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/farside/drawFarside.js#L39)
- [src/world/alpine/RangeSkyComposition.js:49](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeSkyComposition.js#L49)
- [src/world/alpine/RangeScene.js:1378](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1378)
- [src/world/alpine/TerrainMesh.js:154](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMesh.js#L154)
- [src/world/alpine/ForestGL.js:134](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L134)
- [src/world/alpine/TerrainOcclusion.js:17](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainOcclusion.js#L17)
- [src/world/alpine/RangeRenderPolicy.js:78](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeRenderPolicy.js#L78)
- [src/assets/range/v2/terrain/teton-range-tour.terrain.json:105](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/assets/range/v2/terrain/teton-range-tour.terrain.json#L105)
- [docs/teton-tour-validation.md:127](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/teton-tour-validation.md#L127)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Use WP10 defined shader behavior and WP04 preference policy; any new surface uses WP01/WP02 ownership. WP21 supplies cost measurements. Pilots are separable; no need to complete all candidate ideas.

**9. Effort estimate:** 1–3 days per bounded pilot plus listening/owner/device review; do not sum every optional idea into mandatory scope.

**10. Regression risk:** Medium/high artistic risk: denser detail can flatten hierarchy, erase negative space, shimmer, hide music or increase memory. Screen-space illustration alone is not a defect.

**11. Automated tests required**

- Common for the selected pilot: deterministic seeds/camera/heard time, independent motion/flash, seek/export, alpha/depth ownership, quality transitions and source/capture provenance.
- Conditional on selecting this technique: Same audio hash, seed, heard times, camera, presentation, quality and device; baseline/candidate stills plus continuous matching audio clips; one variable per pilot.
- Conditional on selecting this technique: Measure CPU/GPU/memory impact, reduced-motion behavior, pause/seek and rung shedding.
- Conditional on selecting this technique: Current all-world still/clip baselines; road/reflector travel against intended camera direction; front/back ring layer probe; planted contact through zoom, pan and transitions.
- Conditional on selecting this technique: Teton/Jackson Lake and Tombstone matched current snapshots, turn/tilt/zoom, day/night, water/no-water, travel; pass ablation for alleged band.
- Conditional on selecting this technique: Solar/lunar occluder projection comparison, continuous cloud motion, weather and reduced motion.
- Conditional on selecting this technique: Real tour horizon bake cost/cancellation, output ownership, low-angle sun/day/night windows; CPU/GLSL habitat parity incl far dots; window-boundary and keep-subset determinism.
- Conditional on selecting this technique: Orthographic/perspective high-pitch trees with slope/overlap, mesh-to-board handoff, fixed-size coverage and tone, continuous flicker on hardware.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Document 06 matched baseline/candidate protocol: quiet/transition/peak continuous playback, close/far/high-angle views, all quality/pref states, seek/export and physical device. Inspect both images and sound; use side-by-side/blind ordering where practical.

**13. Objective acceptance criteria**

- The selected, stated visual objective improves in matched playback with no unaccepted style change.
- No new water/forest seam, alpha halo, LOD pop, horizon discontinuity, temporal shimmer or inaccessible motion.
- Measured costs remain within the baseline-derived budget; the owner accepts depth/identity/musical readability. A rejected pilot is a completed experiment, not permission to expand architecture.

**14. Rollback strategy:** Revert each visual mapping/module independently, keeping original assets and baseline evidence. Do not bake a failed experiment into shared data formats.

<a id="wp23"></a>

### WP23 — Replace obsolete highlight categories with visible events

**1. Master ID and priority:** WP23 · P3 · Supplemental feature maintenance.

**2. Original finding IDs:** [F-08](03-verified-findings.md#f-08). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Make end-of-song thumbnails correspond to actual visible moments, retaining the bounded reel.

**4. Verified current behavior:** Voyage, burrow and detonation predicates read retired properties; drop/finale still work. The real reel holds up to eight edge-triggered captures with a five-second gap, not the quoted salience algorithm.

**5. Root cause / hypothesis boundary**

- F-08: Three supplemental highlight predicates still read retired performer properties. Drop/finale captures remain reachable; the quoted salience implementation is absent.

**6. Exact implementation approach**

1. Remove unsupported predicates or replace them with a small explicit set of current landscape event descriptors. Require the event to be admitted and visible at the current quality/preferences.
2. Build stable semantic candidates from immutable song evidence and heard time; resolve simultaneous categories by documented priority then event ID, and apply the five-second gap to candidate event time rather than callback time. Capture a selected candidate only within its documented visible window; if a stall misses that window, record it as missed instead of photographing an unrelated later frame. Preserve semantic winner/time separately from actual captured-frame time.
3. Keep cap/gap and existing valid drop/finale behavior; do not restore actors or reference nonexistent sim.skyVoyage.

**7. Files and modules affected / inspected**

- [src/render/Renderer.js:571](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L571)
- [src/render/HighlightReel.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/HighlightReel.js#L1)
- [src/sim/Simulation.js:86](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/sim/Simulation.js#L86)
- [src/world/LandscapePresentation.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L1)
- [docs/superpowers/plans/2026-09-30-landscape-performance.md:15](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/superpowers/plans/2026-09-30-landscape-performance.md#L15)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Independent after current session event/adoption contracts in WP06 are settled if those events are used. Optional WP24 cues are not a prerequisite.

**9. Effort estimate:** 0.5–1 day plus thumbnail review.

**10. Regression risk:** Low/medium: synthetic boolean unit tests can pass while actual renderer predicates remain unreachable; indiscriminate cues can flood the reel.

**11. Automated tests required**

- Integration test actual Renderer.notify inputs against real Simulation state, not only direct fake reel flags.
- No eligible events, short/quiet song, reduced-flash visibility, seek/backseek, replay/export, duplicate event edges, cap/gap and thumbnail memory.
- Actual Renderer arbitration: events 4999/5000/5001 ms apart, coincident categories, repeated seeks and a frame stall spanning the sub-100 ms drop window. Compare stable semantic winners separately from captured/missed frames and their actual times.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Play and seek through actual visible events in a real Simulation/Renderer at 24/30/60 fps and preference/quality variants; inspect captured thumbnails.

**13. Objective acceptance criteria**

- Every retained category has a reachable real producer and a visible consumer.
- No hidden/rejected event produces a misleading thumbnail; cap/gap remain bounded.
- The same event history selects the same semantic winning IDs/times across frame rates/export. A missed visible window is explicitly recorded, never silently replaced by a later unrelated frame; actual frame time is recorded separately.

**14. Rollback strategy:** Revert the category mapping while retaining valid drop/finale captures and the existing bounded reel.

<a id="wp24"></a>

### WP24 — Evaluate one restrained additional musical cue

**1. Master ID and priority:** WP24 · P3 · Optional artistic experiment; intentional behavior retained.

**2. Original finding IDs:** [F-17](03-verified-findings.md#f-17), [M04](03-verified-findings.md#m04), [M03](03-verified-findings.md#m03). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Improve perceived musical legibility only if a calm lighting/material cue adds value without continuous terrain heaving.

**4. Verified current behavior:** Big moments only land deformation is explicit owner intent. Other raw music/water/light consumers remain; the reported 85–90% inactive duration has no measured corpus.

**5. Root cause / hypothesis boundary**

- F-17: Section-gated land deformation follows the explicit Big moments only decision. Claims about the percentage of unresponsive time and whole-scene inactivity are unmeasured.
- M04: The global beat-phase/downbeat comb rounds a fractional feature-frame period, accumulating phase drift; the later local-tempo grid inherits the wrong origin.
- M03: Preference fallback now works, but a shared musical current and several spatial consumers lack an explicit reduced-motion mapping. Reduced flash is being used where motion policy is also required.

**6. Exact implementation approach**

1. Keep the landMotion section gate and neutral terrain mass. Choose one existing non-displacing light/material/atmosphere control and document its actual producer field, confidence, range and smoothing.
2. Preserve raw musical evidence separately from reduced-motion displacement. Define restrained amplitude and independent flash limits; do not use nonexistent source.melody.activity.
3. Compare the neutral mapping against the candidate on quiet, peak and transition passages. Drop the candidate if it is distracting, illegible or not worth its cost; do not expand to old screen effects automatically.

**7. Files and modules affected / inspected**

- [src/world/alpine/RangeFrame.js:153](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeFrame.js#L153)
- [src/world/alpine/RangeScene.js:427](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L427)
- [docs/range-v2-progress.md:222](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/range-v2-progress.md#L222)
- [src/world/WorldMusic.js:16](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldMusic.js#L16)
- [src/audio/OnsetDetector.js:397](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/OnsetDetector.js#L397)
- [src/audio/AudioAdapter.js:211](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L211)
- [src/core/Conductor.js:23](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/core/Conductor.js#L23)
- [src/ui/Accessibility.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/ui/Accessibility.js#L20)
- [src/world/foundry/drawFoundry.js:139](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L139)
- [src/world/fathom/drawFathom.js:108](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/fathom/drawFathom.js#L108)
- [src/world/understory/drawUnderstory.js:129](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/understory/drawUnderstory.js#L129)
- [src/world/city/drawCity.js:186](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/city/drawCity.js#L186)
- [src/world/redline/drawRedline.js:196](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L196)
- [src/render/Renderer.js:958](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L958)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** After WP05 phase and WP04 motion correctness; use WP06 immutable adoption history. Requires current baseline clips from WP22 but not a renderer redesign.

**9. Effort estimate:** 0.5–2 days for one pilot plus human listening review.

**10. Regression risk:** Medium artistic risk: constant breathing can recreate the exact rejected terrain aesthetic; numerically responsive pixels do not prove better music expression.

**11. Automated tests required**

- Matched quiet/transition/peak audio+continuous images for a small holdout set;pause, seek/backseek, analysis-handoff, 30/60 fps/export at equal heard-time/evidence.
- Reduced-motion and reduced-flash independently;existing geometry bounds, silence behavior, geography and old section-history continuity.
- 20/60/120/240/600/1200s, offsets, fractional periods, subdivisions/offbeat hats, 3/4, rubato, sparse/free-time and quiet intros.
- End-to-end raw-audio/downbeat annotations; PAD windows, structure boundaries, Conductor callbacks, seek/export and cache cold/warm parity.
- Four preference combinations with identical audible time; Foundry ram/mill coordinates, Fathom shaft/living-light coordinates, Understory spores; City/Redline regressions.
- Storage denied, saved false over OS true, seek/pause reconstruction, continuous all-world clips.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Matched continuous audio/video on representative music, repeated at 24/30/60 fps and reduced-motion/flash combinations, pause/backseek/full-analysis handoff/export.

**13. Objective acceptance criteria**

- Terrain remains calm between admitted section moments.
- The owner can identify the intended musical cue without added chaos or flash; quiet passages retain negative space.
- Equal admitted evidence and heard time reconstruct the same state across playback and export, within defined numerical tolerance.

**14. Rollback strategy:** Return the mapping to neutral immediately; preserve the existing section-gated terrain contract.

<a id="wp25"></a>

### WP25 — Measure real DSP and payload limits before changing algorithms

**1. Master ID and priority:** WP25 · P3 · Performance/accuracy experiments.

**2. Original finding IDs:** [F-18](03-verified-findings.md#f-18), [F-20](03-verified-findings.md#f-20), [M06](03-verified-findings.md#m06). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Investigate actual low-register errors and remaining worker copies without implementing the false C4/first-transfer fixes.

**4. Verified current behavior:** Tracked melody already searches MIDI 52–95 with harmonic scoring; simple weak-fundamental 52–71 fixtures pass. MIDI 48–51 is a narrower demonstrated bound. Pitch result buffers already transfer; the later structure hop clones them and RMS has an extra endpoint frame.

**5. Root cause / hypothesis boundary**

- F-18: The report confuses pseudo-lane fallback bounds with the tracked melody estimator, which already searches MIDI 52–95 and scores harmonics. A lower-register corpus and correctly normalized packed FFT remain optional research.
- F-20: Pitch worker output already transfers ownership. Full pitch is subsequently cloned into the structure worker and RMS is copied; cost and safe replacement layout require measurement.
- M06: An awaited optional fingerprint worker has no cancellation/deadline/single cleanup contract; creation precedes preparation and postMessage failure can leave it alive.

**6. Exact implementation approach**

1. First build an annotated low-register/voicing corpus and report octave/voicing errors in the real melody/onset path. Adjust the actual tracker bound/contract only if it improves the corpus without bass leakage; version changed analysis outputs.
2. Instrument long-track worker transfer/structure-clone time, JS heap high-water, fallback cancellation and total analysis time before flattening layout. Consider passing a compact pre-folded structure feature summary if it preserves semantics; never detach main-thread arrays still used by fallback or rendering.
3. If FFT cost is dominant, prototype packed real-channel FFT with correct combined-power normalization, DC/Nyquist handling and mono/odd-channel behavior. Verify spectral equivalence before timing end-to-end.
4. Compare RMS reuse with endpoint/interpolation semantics explicitly. Keep accuracy, FFT and payload experiments in separate reversible commits; none inherits a guaranteed 1.8× gain.

**7. Files and modules affected / inspected**

- [src/audio/AudioAdapter.js:170](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L170)
- [src/audio/PitchTracker.js:127](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchTracker.js#L127)
- [test/pitchTracker.test.js:63](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/pitchTracker.test.js#L63)
- [src/audio/pitchWorker.js:10](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/pitchWorker.js#L10)
- [src/audio/PitchWorkerClient.js:103](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchWorkerClient.js#L103)
- [src/audio/StructureWorkerClient.js:30](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/StructureWorkerClient.js#L30)
- [src/audio/StructureAnalyzer.js:694](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/StructureAnalyzer.js#L694)
- [src/audio/EnergyCurves.js:29](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/EnergyCurves.js#L29)
- [src/audio/FingerprintWorkerClient.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/FingerprintWorkerClient.js#L21)
- [src/audio/SongFingerprint.js:199](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SongFingerprint.js#L199)
- [src/main.js:2690](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2690)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** WP07 worker cleanup first for ownership changes. Coordinate analysis revision with WP05. Profiling itself is independent and may reject every optimization.

**9. Effort estimate:** 1–2 days baseline/corpus setup; 1–3 days per supported prototype plus audio review.

**10. Regression risk:** Medium/high: packed FFT scaling changes magnitudes, flattened buffers can detach live consumers, lower pitch floors can track bass instead of melody, endpoint loss shifts energy curves.

**11. Automated tests required**

- 48..95 fundamentals, loud harmonics, missing fundamentals, dyads/chords, noise, drums, phase-inverted/asymmetric stereo, mono/multichannel, cooperative cancellation and worker split boundaries.
- Octave-error/voicing/confidence metrics on held-out annotated recordings;actual browser whole-analysis timings and longest tasks for any optimization.
- For performance-only FFT/layout/RMS changes: bound floating-point spectral error with a stated tolerance; preserve RMS endpoint/interpolation and discrete pitch/chord/section decisions on the performance corpus. Test mono/stereo/short/fallback/split/abort/cache paths.
- Browser stage timings, main-thread long tasks, clone/GC allocations andpeak memory on realistic durations/devices;repeat enough to distinguish noise.
- Abort before/during resampling and worker work;silent worker, error, messageerror, throwing postMessage, valid completion, module unsupported, IDB unavailable.
- Rapid replacement must terminate old workers and suppress stale progress/cache publication;short/stem loading still completes when cache fingerprinting fails.
- For estimator accuracy changes: document expected changed outputs, demonstrate held-out low-register/voicing improvement, measure regressions and version the cache. Do not demand unchanged pitch results from an intentional accuracy improvement.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Use 5/20-minute inputs and annotated mono/asymmetric/antiphase stereo, chords, weak fundamentals, noise/percussion; compare worker and cooperative fallback, browser CPU/heap, cancellation and rendered musical cues.

**13. Objective acceptance criteria**

- Any musical change improves held-out actual-path accuracy with explicit octave/voicing metrics and no material agreed regression.
- Any performance change exceeds measured noise in end-to-end stage time/peak memory while preserving spectral/feature/endpoint equivalence.
- Transferred ownership is valid for every consumer and aborted selections adopt nothing. No lower bound or layout change is required if evidence does not support it.

**14. Rollback strategy:** Revert individual estimator/layout/FFT changes and their cache revision; retain fixtures and profiling evidence.

<a id="wp26"></a>

### WP26 — Evaluate small shared Ridgeview primitives

**1. Master ID and priority:** WP26 · P3 · Optional architecture experiment.

**2. Original finding IDs:** [F-16](03-verified-findings.md#f-16), [M22](03-verified-findings.md#m22). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Reuse proven common math or metadata only when it reduces maintenance or enables a validated visual improvement.

**4. Verified current behavior:** Range and Ridgeview use different 0.186.1 bundles/build roles; separate apps do not incur a shared-page double download merely because both are staged. The identical r183 premise is false.

**5. Root cause / hypothesis boundary**

- F-16: Separate Range and Ridgeview renderers have different bundles and roles. The claimed identical r183 duplication is false; common math reuse is an optional experiment.
- M22: No single visual defect is established. Current compositional hierarchy, contrast and material distribution require controlled owner/listening comparison after #446 modernization.

**6. Exact implementation approach**

1. Inventory an actual duplicate primitive and consumers, such as a coordinate/lighting helper, with identical semantic requirements. Measure each entrypoint import/bundle boundary.
2. Prototype the smallest pure shared module with parity tests in both apps. Keep renderer/context, resource residency, camera and export ownership separate.
3. Consider broader convergence only if repeated incremental failures establish a concrete unmet requirement and a prototype proves compatibility/cost. Do not schedule a whole renderer replacement as cleanup.

**7. Files and modules affected / inspected**

- [ridgeview/vendor/VERSION:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/vendor/VERSION#L1)
- [src/vendor/range/runtime.json:2](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vendor/range/runtime.json#L2)
- [src/vendor/range/three-range.module.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vendor/range/three-range.module.js#L1)
- [ridgeview/vendor/three.module.js:6](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/vendor/three.module.js#L6)
- [ridgeview/src/engine/Engine.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/Engine.js#L1)
- [ridgeview/src/engine/landcover.glsl.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/landcover.glsl.js#L1)
- [src/world/alpine/RangeScene.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1)
- [src/world/alpine/ForestSpeciesAssets.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestSpeciesAssets.js#L1)
- [src/world/alpine/TerrainMaterial.js:513](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMaterial.js#L513)
- [src/world/alpine/ForestCover.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L20)
- [src/world/understory/drawUnderstory.js:142](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/understory/drawUnderstory.js#L142)
- [src/world/nave/drawNave.js:110](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/nave/drawNave.js#L110)
- [src/world/foundry/drawFoundry.js:153](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L153)
- [src/world/redline/drawRedline.js:182](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L182)
- [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** Pure primitive inventory and an identical pure-helper extraction are independently schedulable. Require WP22 only for a visual-technique port, and WP20 only when an extraction crosses an unresolved owner boundary. No current correctness package depends on convergence.

**9. Effort estimate:** 0.5–1 day inventory; 1–2 days for one justified extraction.

**10. Regression risk:** Medium: coupling independent app releases, larger loaded bundles and coordinate/ownership drift can outweigh reduced source duplication.

**11. Automated tests required**

- Vendor manifest/hash staging checks and actual entrypoint network imports; shared pure-function parity in both suites if a module is extracted; Range frame/camera/terrain coverage tests plus ridgeview tests.
- Same audio hash, seed, heard times, camera, presentation, quality and device; baseline/candidate stills plus continuous matching audio clips; one variable per pilot.
- Measure CPU/GPU/memory impact, reduced-motion behavior, pause/seek and rung shedding.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Load each app independently, compare requests/bytes and matched visual outputs; run both suites and affected capture/export paths.

**13. Objective acceptance criteria**

- A documented duplicate responsibility is reduced with identical required semantics in both consumers.
- No added cross-app runtime/context dependency or unmeasured bundle penalty.
- If no suitable primitive exists, record that outcome and leave architectures separate.

**14. Rollback strategy:** Revert the extraction independently; keep vendor updates and visual behavior changes outside it.

<a id="wp27"></a>

### WP27 — Assess deployment-specific defense in depth

**1. Master ID and priority:** WP27 · P3 · Optional security hardening; rejected main claim.

**2. Original finding IDs:** [F-19](03-verified-findings.md#f-19), [M19](03-verified-findings.md#m19). Rejected/intentional IDs in this list supply constraints or experiments, not presumed defects.

**3. Objective and expected benefit:** Reduce unnecessary exposure only under a verified deployment threat model, preserving protected routes and current memory-only key handling.

**4. Verified current behavior:** Protected Soulseek foreign unauthenticated GET/OPTIONS returned 401 without CORS permission in both tested token configurations. Vision keys already avoid persistence. Generic/public wildcard CORS and no local CSP are narrower hardening opportunities.

**5. Root cause / hypothesis boundary**

- F-19: Stored-key/auth-bypass premises contradict source and local protected-route tests. Public CORS/CSP are separate defense-in-depth opportunities requiring a real deployment threat model.
- M19: Containment is rechecked after realpath, but hidden-path policy is applied only to the visible alias rather than the resolved root-relative target.

**6. Exact implementation approach**

1. Read actual production host headers and intended access patterns before claiming a deployment gap. Document local developer server, public static host and authenticated API boundaries separately.
2. Remove unnecessary generic wildcard CORS only where supported clients do not require it; keep protected-route authentication and origin handling explicit.
3. If CSP is justified, inventory inline handlers, worker/blob/WASM/media and custom connection origins, deploy report-only in a reviewable environment, then enforce the tested policy. Do not adopt the original one-line policy blindly.
4. Make no change that persists API keys in sessionStorage; the memory-only behavior is already correct. M19’s concrete canonical-path issue remains a separate small package.

**7. Files and modules affected / inspected**

- [tools/serve.js:67](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L67)
- [src/vision/config.js:10](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vision/config.js#L10)
- [src/main.js:2037](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2037)
- [src/vision/providers.js:58](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vision/providers.js#L58)
- [index.html:74](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/index.html#L74)
- [tools/music-server.mjs:84](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/music-server.mjs#L84)

These are the current owning/consuming locations, not a requirement to edit every listed file. Keep the change to the smallest stated boundary. Any new helper/test name is an implementation choice within this contract.

**8. Dependencies and prerequisites:** No prerequisite for ordinary app correctness. WP16 handles the demonstrated optional music-server policy issue independently.

**9. Effort estimate:** 0.5–1 day threat/header inventory; separately estimate CSP cleanup/enforcement from observed violations.

**10. Regression risk:** Medium: an overbroad policy can break workers, audio, custom providers, export or inline controls while leaving a real trust boundary unchanged.

**11. Automated tests required**

- Use actual test/serve.test.js and test/credentialStorage.test.js, not nonexistent test/serveSecurity.test.js.
- Add generic-route versus protected-route foreign-origin/preflight assertions with and without configured tokens.
- CSP trial must cover local/URL/library/Plex/sample, worker analysis, Range, fonts and capture/export; preserve provider opt-in behavior without using real keys in test.
- Add an isolated tools/music-server integration test for hidden file/dir alias, out-of-root target, visible target, symlinked root, and visible extensionless audio blob.
- Verify HEAD/range semantics and origin allowlist are unchanged.

Run existing tests for the affected owner, add the missing actual-path regression above, and run the common root/lint/staging checks when relevant. Do not accept mocks alone for IndexedDB, shader/driver, audible or compositor claims.

**12. Runtime or visual validation required:** Run allowed/foreign-origin request matrices, authenticated/unauthenticated protected routes and all applicable browser features against the actual host policy; avoid real credentials in logs.

**13. Objective acceptance criteria**

- Every proposed restriction maps to a stated exposure and supported client contract.
- Protected unauthorized routes remain denied without CORS permission; required legitimate routes and browser workflows pass.
- CSP enforcement, if chosen, has no unexplained required-feature violations; no false claim of repaired key persistence.

**14. Rollback strategy:** Revert CORS/CSP changes separately using host configuration/version control; preserve authentication and memory-only keys.

## Adversarial review of this roadmap

| Failure mode challenged | Decision / guard |
|---|---|
| Fixing a symptom of missing ownership by raising a budget | WP01 establishes lifetime edges; WP02 admits peaks. Permanent anonymous pinning is explicitly rejected. |
| Atomic write still loses two plays | WP03 moves increments into the transaction rather than atomically writing stale caller values. Real browser races are mandatory. |
| Field assignment fixes data but current world never observes it | WP06 introduces a generation-checked adoption boundary, cursor/history behavior and actual Complete/export assertions. |
| Longer waits hide late data and slow every startup | Preserve bounded startup; fix identity/adoption rather than extending network waits universally. |
| Good BPM hides bad downbeat phase | WP05 measures phase and meter separately, across duration and annotated audio, with cache revision. |
| Passing screenshots conceal ignored reduced motion | WP04 measures relevant spatial consumers and continuous clips across independent preferences. |
| Deleting apparently redundant depth changes crown alpha/occlusion | WP21 must preserve hard-crown/core/soft-color roles and prove ablation parity. |
| All drawImage calls counted as full-screen copies | Instrument clip/destination area and actual timing; the transition count varies and many strips are narrow. |
| Good node tests imply audible, artistic or physical-device acceptance | Those outcomes have separate required listening/clip/device evidence in WP08/WP21/WP22/WP24. |
| Reimplementing landed fixes | M10 is regression-only; material/target, stage/post buffers, default OS fallback, inland strip, forest LOD/MSAA and #452 restore changes are retained. |
| Phase 6 treated as a ready-made current patch | It is absent from main and its billboard fix leaves the mesh derivative issue. WP10 works on assembled current mesh variants. |
| Modern-looking Ridgeview justifies universal renderer replacement | WP26 is optional primitive reuse. Larger convergence needs an unmet requirement plus a compatible measured prototype. |
| Dead-code deletion breaks lazy imports/sample/directors | WP18/WP20 trace actual entrypoints and live consumers. Graph reachability and deployed bytes alone are insufficient. |
| Easier tests conceal gzip or staging corruption | WP19 keeps semantic goldens and actual artifact integrity; WP14 fails closed for corrupt current metadata. |
| Security work fixes nonexistent key persistence | WP27 retains memory-only keys, verifies host policy, and separates protected API boundaries from public CORS. |
| Performance acceptance is an invented fixed percentage | WP21/WP25 set improvement thresholds from repeated native/device baseline distributions; no 35%, 70% or 1.8× promise. |
| All original findings counted as distinct engineering problems | The 42-row matrix preserves history; duplicate lyric/copy and shared ownership work consolidate into packages. |

**Coverage challenge:** Neither original audit nor this bounded verification establishes production Plex/Soulseek/provider compatibility, physical-device GPU behavior, actual vocal/transcription accuracy, codec fidelity, every mobile interaction or an accessibility assistive-technology review. These are explicit open areas in [document 10](10-unresolved-questions.md), with minimum experiments. Their absence is not converted into speculative defects or surprise architecture work.

**Smallest-solution rule:** Each implementation candidate starts with the narrow invariant named above. Where two approaches remain plausible—CPU holder versus closure retirement, semantic goldens versus pinned compressor, restrained Canvas improvements versus GL migration, compact structure features versus flattened full payload—the preferred approach is stated and the alternative requires concrete evidence. Nothing in this roadmap requires restoring retired performers, increasing continuous terrain motion, rewriting every painter, changing the default world, or migrating all audio analysis to a new engine.
