# Independently verified current-state findings

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

All source locations below refer to **6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89**. Original-source claims are preserved separately in [the matrix](02-finding-matrix.md). A high-confidence source invariant or injected failure does not establish production frequency, physical memory consumption, visual severity, audible quality, or device frame time. The detailed distinction is retained per finding.

The domain evidence packets are [graphics](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/graphics/findings.json), [audio](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/findings.json), and [tooling](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/findings.json). These disposable files retain executable probe references and original-source extraction. This document is self-contained for the engineering decision; rerunnable validation and artifact provenance are in [document 09](09-regression-and-validation.md). All baseline suites passed while the missing edge cases below still reproduced.

<a id="m01"></a>

## M01 — Residency ownership: material and target fixes landed; CPU terrain lease remains missing

**Disposition:** Partially resolved. **Severity:** Medium under pressure. **Priority:** P1. **Confidence:** High for residual ownership/accounting gap; user incidence unmeasured.

[Original record](02-finding-matrix.md#original-m01); packages [WP01](08-master-implementation-plan.md#wp01).

**Exact current implementation and consumers**

- [src/world/alpine/RangeAssets.js:125](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeAssets.js#L125)
- [src/world/alpine/RangeAssets.js:142](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeAssets.js#L142)
- [src/world/alpine/RangeAssets.js:154](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeAssets.js#L154)
- [src/world/alpine/RangeScene.js:193](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L193)
- [src/world/alpine/RangeScene.js:227](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L227)
- [src/world/alpine/RangeScene.js:645](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L645)
- [src/world/alpine/RangeScene.js:683](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L683)
- [src/world/alpine/RangeScene.js:848](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L848)
- [src/world/alpine/RangeScene.js:914](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L914)
- [src/world/alpine/RangeScene.js:1010](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1010)
- [src/world/alpine/RangeScene.js:1023](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1023)
- [src/render/GraphicsResidency.js:126](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/GraphicsResidency.js#L126)

**Root cause or limit of the claim:** The byte ledger can independently evict a CPU terrain entry while an asynchronous preparation or published PreparedView still retains its data. Material holders and target identity were fixed; CPU lifetime edges remain absent.

**Independent evidence and realistic impact**

- Material hits now verify live ledger identity; leases protect preparations and named holders support safe pressure retirement. Disposing a material removes its cache entry and retires published users. Equal-size target reuse checks ledger presence and disposal nulls this.target. Existing lifecycle tests exercise these fixes.
- Decoded CPU terrain still commits with null disposer and default evictable=true. prepare() keeps cpu across material loading and placement; PreparedView.data retains cpu.data after publication, without any CPU retain lease. Current pinning protects active frames, not every preparation/cached view.
- Fresh real-ledger modeled-owner probe: budget 100; CPU 40 + GPU 40; a new 40-byte reservation evicted CPU only while GPU owner and 40-byte CPU array remained. This reproduces missing accounting, not disposed CPU memory or measured GPU corruption.

**Component dispositions**

- claim: Disposed material cache hits; status: Resolved
- claim: Equal-size reuse of disposed target; status: Resolved
- claim: Prepared/preparing CPU dependency charge survives pressure; status: Confirmed unresolved

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Finish CPU terrain ownership with a preparation lease upgraded/transferred to the prepared view holder. Retire dependent views before releasing CPU charge, or explicitly retain CPU accounting until every user is gone. Use exact reservation identity for asynchronous teardown.
- Keep landed material-cache and target fixes. Do not raise the budget as a substitute.

**Tests required to establish resolution**

- Selective CPU-only pressure before material await, during forest placement and after publication; shared CPU consumers if supported; cancellation/context restore; repeated same-view reprepare.
- Assert every live PreparedView.data has a matching live CPU owner and total charges survive selective pressure.

**Acceptance**

- No live preparation or prepared view references uncharged CPU terrain. Existing material/target lifecycle regressions remain green; bounded reprepare/cancel/restore cycles do not double-dispose or drop replacement owners.

**Implementation and regression risk**

- A naive anonymous permanent lease can prevent all eviction; missing lease release can force fallback. Releasing by key can delete a replacement owner.

**Effort:** 1–2 days including adversarial lifetime tests; device pressure review additional.

**Rollback:** Revert the isolated CPU-lifetime commit if pressure/cancellation invariants fail; preserve the existing material/target improvements.

<a id="m02"></a>

## M02 — Library patches can overwrite each other and report rolled-back writes as successful

**Disposition:** Confirmed unresolved. **Severity:** Medium. **Priority:** P1. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-m02); packages [WP03](08-master-implementation-plan.md#wp03).

**Exact current implementation and consumers**

- [src/library/LibraryDB.js:75](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/LibraryDB.js#L75)–89 — Request completion differs from transaction completion; done already exists.
- [src/library/LibraryDB.js:210](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/LibraryDB.js#L210)–226 — Scanner merge reads precede write transaction.
- [src/library/LibraryDB.js:316](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/LibraryDB.js#L316)–349 — Single and batch patch paths have the same read/write race.
- [src/library/MusicLibrary.js:306](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/MusicLibrary.js#L306)–315 — Play count is computed from an in-memory record and optimistically exposed.
- [src/library/MusicLibrary.js:325](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/MusicLibrary.js#L325)–349 — AutoTag mutates in-memory metadata before batch persistence.

**Current assessment:** Current LibraryDB still performs read/merge/write in separate transactions. updateTrack resolves request success before commit; batch patch and scan merge paths also read before the writing transaction. Real Chromium on the pinned source reproduced premature true after abort and lost disjoint field patches. This loses library metadata, not source audio.

**Root cause or limit of the claim:** Read/merge/write is split across transactions, and one path equates request success with transaction commit. Caller-computed play counts add a separate stale-value race inside the same persistence contract.

**Independent evidence and realistic impact**

- M02: real IDB abort returned true; stored playCount remained 0. All 5/5 simultaneous updateTrack pairs and 5/5 updateTrack+updateTracks pairs lost one disjoint update. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.json)
- LibraryDB content is unchanged between Astra 841603d, Argon 85016b3 and current main. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Validation actually performed**

- `node tooling/browser-probes.mjs` — Exit 0; Chromium 153; abort and 10/10 combined race pairs reproduced.

**Limits**

- Injected abort is a controlled fault at real request success, not a measured quota-failure incidence.
- No real user library data was accessed.

**Recommended correction or experiment**

- Use one readwrite transaction for each read/merge/write unit, register completion/abort listeners before issuing requests, and resolve persistence only on commit.
- Apply the same transaction discipline to scanner merges and batch patches; compose duplicate patches for one key.
- For count increments, move the increment into the transaction or use a reducer; merely merging a stale playCount value atomically is insufficient. Decide how failed optimistic UI updates are reverted or marked unsaved.

**Tests required to establish resolution**

- Extend test/libraryDb.test.js and test/musicLibrary.test.js for commit outcomes, preserving existing scan merge rules.
- Add a real Chromium IndexedDB regression covering concurrent disjoint patches, batch-vs-single writes, scan/autotag/play overlap, duplicate keys, late abort, and two count increments. The existing synchronous fake cannot establish real transaction isolation.

**Acceptance**

- Both disjoint fields survive every concurrent case.
- A rolled-back write returns false and persisted row is unchanged.
- Two plays increment twice; scanner changes preserve earned metadata; connections close after completion.

**Implementation and regression risk**

- IndexedDB auto-close semantics prohibit arbitrary async waits within transactions.
- Changing merge ordering can lose scanner or manually supplied fields if carryForward rules drift.

**Effort:** 0.5–1.5 days plus real browser regression review

**Rollback:** Keep the DB schema stable; revert the isolated transaction implementation commit if necessary. Do not erase or migrate user data as a workaround.

<a id="m03"></a>

## M03 — Reduced motion still misses shared musical movement and Foundry/Fathom consumers

**Disposition:** Partially resolved. **Severity:** Medium. **Priority:** P1. **Confidence:** High.

[Original record](02-finding-matrix.md#original-m03); packages [WP04](08-master-implementation-plan.md#wp04).

**Exact current implementation and consumers**

- [src/ui/Accessibility.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/ui/Accessibility.js#L20)
- [src/ui/Accessibility.js:32](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/ui/Accessibility.js#L32)
- [src/world/WorldMusic.js:16](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldMusic.js#L16)
- [src/world/WorldMusic.js:56](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldMusic.js#L56)
- [src/world/WorldMusic.js:63](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldMusic.js#L63)
- [src/world/foundry/drawFoundry.js:139](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L139)
- [src/world/foundry/drawFoundry.js:166](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L166)
- [src/world/fathom/drawFathom.js:108](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/fathom/drawFathom.js#L108)
- [src/world/fathom/drawFathom.js:129](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/fathom/drawFathom.js#L129)
- [src/world/understory/drawUnderstory.js:129](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/understory/drawUnderstory.js#L129)
- [src/world/city/drawCity.js:186](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/city/drawCity.js#L186)
- [src/world/redline/drawRedline.js:196](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L196)
- [src/render/Renderer.js:958](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L958)

**Root cause or limit of the claim:** Preference fallback now works, but a shared musical current and several spatial consumers lack an explicit reduced-motion mapping. Reduced flash is being used where motion policy is also required.

**Independent evidence and realistic impact**

- Storage-denied OS fallback now works for both preferences: actual getter probe returns motion=true, flash=true. City traffic, Redline travel, Understory canopy, legacy ridge dance, and heat have new motion gates.
- sampleManagerMusic/sampleWorldMusic still pass and use only reducedFlash. Changing reducedMotion alone leaves the whole sample identical; probe current=0.25169840776720664 at 4 s.
- Actual drawMachinery geometry is identical with motion-only toggled and changes with flash toggled. Foundry ram and mill displacement still gates only reducedFlash. Fathom shafts/living lights and Understory spores use music.current without independent motion permission.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Complete an explicit motion policy at moving consumers, or add separate motion-safe values to the shared music sample. Keep brightness/reveal evidence and flash limits distinct from spatial motion.
- Audit every current/current-time consumer rather than treating setting propagation or aggregate changed pixels as complete coverage.

**Tests required to establish resolution**

- Four preference combinations with identical audible time; Foundry ram/mill coordinates, Fathom shaft/living-light coordinates, Understory spores; City/Redline regressions.
- Storage denied, saved false over OS true, seek/pause reconstruction, continuous all-world clips.

**Acceptance**

- Document which small motion remains intentional; motion-only removes/reduces requested spatial motion without depending on flash and preserves intended slow light/music cues.

**Implementation and regression risk**

- Zeroing a shared scalar may unintentionally remove luminous musical cues or alter other world timing. Reduced motion need not mean freezing every signal.

**Effort:** 0.5–2 days plus clip review.

**Rollback:** Revert per-consumer changes independently if world identity or musical readability regresses; retain storage and already-correct gates.

<a id="m04"></a>

## M04 — Global integer-period phase search moves the downbeat in long steady recordings

**Disposition:** Confirmed unresolved. **Severity:** Medium. **Priority:** P1. **Confidence:** High for numerical failure; recording incidence and perceptual impact unmeasured.

[Original record](02-finding-matrix.md#original-m04); packages [WP05](08-master-implementation-plan.md#wp05).

**Exact current implementation and consumers**

- [src/audio/OnsetDetector.js:397](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/OnsetDetector.js#L397)–425 — estimateTempo fractional BPM but integer phase/downbeat comb
- [src/audio/OnsetDetector.js:453](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/OnsetDetector.js#L453)–468 — firstBarMs
- [src/audio/OnsetDetector.js:528](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/OnsetDetector.js#L528)–541 — buildDriftAwareBarGrid
- [src/audio/AudioAdapter.js:211](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L211)–246 — bar-grid/chord windows
- [src/core/Conductor.js:23](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/core/Conductor.js#L23)–28 — beatMetadata
- [src/core/Conductor.js:82](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/core/Conductor.js#L82)–85 — bar dispatch

**Root cause or limit of the claim:** The global beat-phase/downbeat comb rounds a fractional feature-frame period, accumulating phase drift; the later local-tempo grid inherits the wrong origin.

**Independent evidence and realistic impact**

- Current OnsetDetector/AudioAdapter are byte-identical to Astra 841603d and Argon 85016b3.
- 120 BPM impulses with stronger four-beat downbeats at 44100/512 Hz: first bar 11.60998 ms (20/60s),104.48980 ms (120/240s),603.71882 ms (600s),1102.94785 ms (1200s), expected 0.
- Gaussian peaks independently give 603.71882 ms at 600s and 1102.94785 ms at 1200s; their 600s BPM 120.0431/confidence 0.84648 do not certify phase.
- buildDriftAwareBarGrid starts at the erroneous value; 185 existing targeted tests all pass.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs` — Exit 0; direct module probes; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json Limits: Feature/sine fixtures and fake audio graph/Worker fault injection. No real-music accuracy, physical-device performance, or audible-tail claim.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Use fractional/local-period phase scoring with interpolated evidence, distinguish beat/meter/phase confidence, and re-anchor against measured events rather than extrapolating one rounded whole-song comb. Version analysis cache identity for changed outputs; retain compatible transport contracts.

**Tests required to establish resolution**

- 20/60/120/240/600/1200s, offsets, fractional periods, subdivisions/offbeat hats, 3/4, rubato, sparse/free-time and quiet intros.
- End-to-end raw-audio/downbeat annotations; PAD windows, structure boundaries, Conductor callbacks, seek/export and cache cold/warm parity.

**Acceptance**

- Synthetic duration changes cannot shift initial phase by more than a documented feature/interpolation tolerance.
- Report beat and downbeat error separately from BPM on held-out annotated recordings; no real-song accuracy claim from this probe.

**Implementation and regression risk**

- Medium/high: meter choice, chord windows, structural boundaries and every cached song can change.
- Do not hide phase uncertainty behind current tempo confidence.

**Effort:** 1–3 days algorithm/regression work plus annotated-recording review.

**Rollback:** Keep estimator behind an analysis revision; retain before/after fixtures and invalidate/revert only the affected analysis-cache revision without changing transport time.

<a id="m05"></a>

## M05 — Lyrics arriving after startup are not adopted until reconstruction

**Disposition:** Confirmed unresolved. **Severity:** Medium. **Priority:** P1. **Confidence:** High: current real-browser reproduction.

Master priority is P1 because real-browser evidence affects ordinary playback data and completion/export identity. Severity remains medium; this is not the original Argon P0 claim.

[Original record](02-finding-matrix.md#original-m05); packages [WP06](08-master-implementation-plan.md#wp06).

**Exact current implementation and consumers**

- [src/main.js:1741](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1741)–1757 — bounded lyric startup wait
- [src/main.js:1941](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1941)–1955 — Simulation takes current lyric arrays
- [src/main.js:2786](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2786)–2801 — late continuation only mutates data
- [src/main.js:3796](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L3796)–3812 — full analysis has live adoption
- [src/world/BiomeManager.js:558](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L558)–568 — captured lyric inputs
- [src/world/BiomeManager.js:1422](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L1422) — fuseSections
- [src/world/BiomeManager.js:2257](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L2257)–2268 — lyric cursor

**Root cause or limit of the claim:** Asynchronous identity/lyric results mutate shared data after the active BiomeManager copied its inputs. The session has no generation-checked live adoption boundary for those fields.

**Independent evidence and realistic impact**

- Chromium 153, default one-world flow with explicit legacy Range renderer, 12s tagged WAV: response delayed 3600 ms; world starts at 2855 ms and response arrives 4188 ms after probe start.
- After successful response trackIdentity updates but _syncedLyrics and _lyricSections remain null; seek 4000 creates two timed lyric lines and one labeled section. Zero pageerrors.
- Immediate 0 ms response case starts with lyrics, showing bounded startup logic works when data arrives in time.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/lyrics-browser.mjs` — Exit 0; Chromium 153, generated 12s WAV with ID3v1 tail; synthetic LRCLIB responses at 0 and 3600 ms; no pageerrors; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/lyrics-browser-results.json Limits: Actual served source; explicit legacy Range/Canvas renderer to bound cost. Functional state/UI check; not v2 visual acceptance or provider latency measurement.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Introduce generation-checked live lyric adoption at current heard time. Update labels/section fusion and lyric cursors without restarting playback, changing committed geography, or replaying historic cues. Define immutable adoption history for seeks and export.

**Tests required to establish resolution**

- Before start, after two-second grace, after full-analysis cached/uncached completion, short/stem songs, after replacement, pause, resume, seek/backseek, replay, export, no-lyrics, timeout and failure.
- Assert the active owning session adopts once; while replacement B downloads/fails/cancels, playing A may still adopt its own data. After actual handoff/retirement, A cannot publish over B. Past glyph hints do not replay.

**Acceptance**

- Late successful data reaches the running current world without seek/restart.
- Equal heard-time/seed/evidence/adoption-history queries reconstruct equal section/musical state; existing natural Range drawing gates remain respected.

**Implementation and regression risk**

- Medium: geography/section transition continuity, duplicate cues, stale generations, recording and deterministic reconstruction.
- Normal Range suppresses lyric-weaver drawing at BiomeManager 2690; this fix does not promise visible constellations.

**Effort:** 0.75–2 days with F-04 identity handling, plus browser timing matrix.

**Rollback:** Separate metadata adoption from visual policy; revert the adoption layer if transitions/cursors regress while preserving identity/title fixes and external-input validation.

<a id="m06"></a>

## M06 — Fingerprint work outlives selection cancellation and can hold loading indefinitely

**Disposition:** Confirmed unresolved. **Severity:** Medium. **Priority:** P2. **Confidence:** High for absent lifecycle handling; actual silent-worker frequency unknown.

[Original record](02-finding-matrix.md#original-m06); packages [WP07](08-master-implementation-plan.md#wp07).

**Exact current implementation and consumers**

- [src/audio/FingerprintWorkerClient.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/FingerprintWorkerClient.js#L21)–33 — fingerprintBufferOffThread
- [src/audio/SongFingerprint.js:199](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SongFingerprint.js#L199)–215 — synchronous preparation
- [src/main.js:2690](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2690)–2705 — cache lookup awaits fingerprint
- [src/main.js:2709](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2709)–2716 — short/stem startup waits lookup
- [src/main.js:2726](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2726)–2739 — full-analysis upgrade waits lookup
- [src/audio/StructureWorkerClient.js:15](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/StructureWorkerClient.js#L15)–37 — bounded-worker lifecycle comparison

**Root cause or limit of the claim:** An awaited optional fingerprint worker has no cancellation/deadline/single cleanup contract; creation precedes preparation and postMessage failure can leave it alive.

**Independent evidence and realistic impact**

- Source API has no signal/deadline/messageerror; same bytes in both audit roots.
- Fake silent Worker after standalone signal abort: promise unsettled, worker unterminated after 80 ms; an explicit diagnostic reply was supplied for cleanup. Absence of deadline is source proof, not an 80 ms timeout inference.
- Injected postMessage failure rejects with worker still unterminated.
- No supported browser worker was observed hanging. PitchWorkerClient also lacks a silence deadline (it does have abort); StructureWorkerClient has 15s watchdog.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs` — Exit 0; direct module probes; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json Limits: Feature/sine fixtures and fake audio graph/Worker fault injection. No real-music accuracy, physical-device performance, or audible-tail claim.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Thread selection signal through fingerprint preparation/execution; one settled cleanup path terminates on abort, error, messageerror, post failure and a bounded deadline. Avoid any fallback after cancellation; use cooperative fallback or let a failed cache optimization yield to analysis. Audit pitch-worker silence handling separately.

**Tests required to establish resolution**

- Abort before/during resampling and worker work;silent worker, error, messageerror, throwing postMessage, valid completion, module unsupported, IDB unavailable.
- Rapid replacement must terminate old workers and suppress stale progress/cache publication;short/stem loading still completes when cache fingerprinting fails.

**Acceptance**

- Every worker ends or times out; abort rejects promptly and performs no fallback work.
- Fingerprint bytes/cache keys identical on successful paths; current selection loads under injected worker faults.

**Implementation and regression risk**

- Low/medium: false watchdog expiry on constrained hardware; abort must never trigger expensive stale fallback.
- Native decode/offline band rendering remains non-interruptible; generation guards do not measure work saved.

**Effort:** 0.5–1 day client/lifecycle work; extra profiling if preparation must become cooperative.

**Rollback:** Keep existing numeric fingerprint unchanged; revert client lifecycle integration independently. A bounded cache miss fallback remains available if a platform rejects workers.

<a id="m07"></a>

## M07 — Fallback synth has no stop-all implementation for the current sample path

**Disposition:** Confirmed unresolved. **Severity:** Low–Medium. **Priority:** P2. **Confidence:** High for interface/graph scheduling; audible bleed untested.

[Original record](02-finding-matrix.md#original-m07); packages [WP08](08-master-implementation-plan.md#wp08), [WP18](08-master-implementation-plan.md#wp18).

**Exact current implementation and consumers**

- [src/audio/SimpleSynth.js:64](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SimpleSynth.js#L64)–73 — plain tone stop schedule
- [src/audio/SimpleSynth.js:80](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SimpleSynth.js#L80)–131 — patched oscillators/LFO
- [src/audio/SoundfontLibrary.js:271](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SoundfontLibrary.js#L271)–279 — SynthRouter.stopAll only SF2
- [src/main.js:1210](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1210) — stopTimeline teardown
- [src/main.js:3243](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L3243)–3263 — sample unmuted synthesis
- [src/core/DemoSong.js:180](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/core/DemoSong.js#L180)–190 — sample PAD duration

**Root cause or limit of the claim:** SynthRouter.stopAll delegates only to the SoundFont engine. SimpleSynth has no owned active-voice registry or teardown release for its scheduled nodes.

**Independent evidence and realistic impact**

- Actual buildDemoSong max PAD duration 1920 ms.
- Fake graph at currentTime 10: PAD schedules stop 11.97; router.stopAll adds no fade/stop and SimpleSynth.stopAll is undefined.
- Normal recording load sets muteTimelineSynth=true; supported impact is synthesized sample/other synth-backed paths, not the already-muted recording analysis voice.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs` — Exit 0; direct module probes; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json Limits: Feature/sine fixtures and fake audio graph/Worker fault injection. No real-music accuracy, physical-device performance, or audible-tail claim.
- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/semantic-probes.mjs` — Exit 0; instantiated current Simulation; missing actor/salience fields confirmed, actual sample PAD max 1920 ms, VISUAL_LEAD_MS=52; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/semantic-probes.json
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Track voice nodes and per-voice output gain; implement short fade/stop with ended cleanup for oscillator, noise, unison and LFO sources; router forwards to both engines. Stop only outgoing registered voices so a teardown cannot silence newly scheduled voices or kept recording audio.

**Tests required to establish resolution**

- Sample→seek/title/new recording during actual PAD sustain;repeated stop, ended voices, drums, patch LFO/unison, disabled synth and SF2 fallback transitions.
- Real OfflineAudioContext/waveform check for bounded outgoing tail and no introduced discontinuity;actual listening for clicks/tail.

**Acceptance**

- After teardown only the documented short release remains;no outgoing note reaches the new song and new voices continue.
- Audible click/tail acceptance on actual audio output, not fake graph alone.

**Implementation and regression risk**

- Low/medium: click-producing abrupt stop;leaked nodes/LFOs;shared-master fade would silence preserved/new audio.

**Effort:** 0.5–1 day plus waveform and listening checks.

**Rollback:** Revert fallback voice management independently of routing;keep cleanup tests and no-master-gain-muting constraint.

<a id="m08"></a>

## M08 — Out-of-duration lyric stamps can create negative-duration sections

**Disposition:** Confirmed unresolved. **Severity:** Low. **Priority:** P2. **Confidence:** High: current numeric invariant reproduction.

[Original record](02-finding-matrix.md#original-m08); packages [WP09](08-master-implementation-plan.md#wp09), [WP06](08-master-implementation-plan.md#wp06).

**Exact current implementation and consumers**

- [src/lyrics/LyricsClient.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/LyricsClient.js#L21)–51 — parseLrc
- [src/lyrics/LyricStructure.js:154](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/LyricStructure.js#L154)–166 — block time construction
- [src/lyrics/LyricStructure.js:276](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/LyricStructure.js#L276)–319 — timed labels and instrumental gaps
- [src/lyrics/SectionFusion.js:12](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/SectionFusion.js#L12)–19 — no-bar snapping passes raw time
- [src/lyrics/SectionFusion.js:91](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/SectionFusion.js#L91)–119 — unbounded boundary insertion/final intervals

**Root cause or limit of the claim:** Lyric timestamps are trusted during admission and final section fusion without a duration-bounded, finite, strictly ordered interval invariant.

**Independent evidence and realistic impact**

- Current 60s no-bar input with lyric stamps 0 and 70000 ms produces [0,8000],[8000,70000],[70000,60000].
- The last interval is backward and preceding extends 10000 ms past recording.
- Same code in Astra and Argon roots;provider prevalence unmeasured.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs` — Exit 0; direct module probes; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json Limits: Feature/sine fixtures and fake audio graph/Worker fault injection. No real-music accuracy, physical-device performance, or audible-tail claim.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Define timestamp clip/omit policy at lyric admission and independently enforce finite ordered 0<=start<end<=duration in final section fusion. Sort/deduplicate boundaries;omit/merge zero-length results;preserve plain-lyrics low-confidence behavior.

**Tests required to establish resolution**

- Negative offsets, NaN/Infinity/strings at public boundary, out-of-order, duplicates, empty/single-line, exact-duration/beyond-duration, missing/irregular bars and valid lyrics.
- Property/invariant tests for all fused schedules;timed-lyric regression plus seek/export around last section.

**Acceptance**

- No fused schedule interval is negative, empty or outside recording;valid song-aligned inputs preserve expected labels and evidence provenance.

**Implementation and regression risk**

- Low: blunt clipping can merge distinct lines or manufacture a zero-length final section;do not silently invent timing for plain lyrics.

**Effort:** 2–4 hours plus integration edge cases.

**Rollback:** Keep final invariant guard even if admission policy is tuned later;fixture golden comparisons expose accidental removal of valid last lines.

<a id="m09"></a>

## M09 — Graphics accounting now covers stage/post effects and retained buffers, but allocation peaks remain incomplete

**Disposition:** Partially resolved. **Severity:** Medium. **Priority:** P2. **Confidence:** High for residual allocation order; physical net deficit unmeasured.

[Original record](02-finding-matrix.md#original-m09); packages [WP02](08-master-implementation-plan.md#wp02).

**Exact current implementation and consumers**

- [src/render/CanvasResidency.js:9](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/CanvasResidency.js#L9)
- [src/render/CanvasResidency.js:39](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/CanvasResidency.js#L39)
- [src/render/Renderer.js:225](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L225)
- [src/render/Renderer.js:974](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L974)
- [src/render/Renderer.js:1066](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L1066)
- [src/world/alpine/RangeScene.js:528](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L528)
- [src/world/alpine/RangeScene.js:534](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L534)
- [src/world/alpine/RangeScene.js:681](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L681)
- [src/world/alpine/RangeScene.js:683](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L683)
- [src/world/alpine/RangeScene.js:685](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L685)
- [src/world/alpine/RangeScene.js:706](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L706)
- [src/world/alpine/ForestCover.js:211](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L211)
- [src/world/alpine/ForestCover.js:250](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L250)
- [src/world/alpine/ForestCover.js:255](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L255)
- [src/world/alpine/ForestGL.js:414](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L414)

**Root cause or limit of the claim:** Final retained GPU/Canvas charges do not admit every intermediate forest chunk, worker output, upload overlap and replacement peak before allocation. Admission must precede shared-lane conversion and initial/current/next/ahead worker dispatch. Keep temporary charges until output disposal/ownership handoff or confirmed worker termination, not merely a cancel request.

**Independent evidence and realistic impact**

- CanvasResidency reserves the stage before resizing and reserves heat/bloom storage before sizing; heat/bloom now use CanvasBuffers. Targeted tests confirm denial-before-allocation and disposal behavior.
- Range GPU/tour-window estimates now multiply retained geometry/forest buffers by two, explicitly covering CPU BufferAttributes and uploads. Original one-copy assertion is superseded.
- Forest placement still builds chunks and final 8-float records before GPU/window reservation. ForestGL builds 7-float instance arrays while source placement records and grouping indexes can overlap. Worker result arrives before _buildTourWindow computes/reserves its final charge. Ahead prefetch has a reservation, but its estimate is previous-window-sized; it is not a demonstrated worst-case bound.
- Legacy travel/relief/unpublished bake surfaces remain untracked (F-11). Nominal w*h*4 estimates are owner accounting, not measured RSS/VRAM. Existing conservative CPU charges prevent deriving an exact aggregate deficit.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Unify residual owner inventory and high-water categories; reserve conservative build/transient budgets before placement/window build, then shrink to exact live size after handoff.
- Account or deliberately bound legacy Canvas scratch; avoid double-counting shared BufferAttributes and context-restoration copies. Finish M01 ownership first.

**Tests required to establish resolution**

- Fault allocation admission before placement; large forest count and next-window size spikes; staging counters before/after transfer; 720p/1080p/4K resize and presentation cycles.
- Compare diagnostic owner totals with isolated process/GPU measurements where available, recording implementation overhead separately.

**Acceptance**

- Every known backing owner and temporary peak has a named accounting policy; denials happen before large build allocation; equivalent quality does not begin failing from double-counted memory.

**Implementation and regression risk**

- Honest totals can lower admission or trigger fallback more often; disposal policy can introduce churn; pessimistic maxima can deny scenes unnecessarily.

**Effort:** 1–3 days plus isolated memory measurements.

**Rollback:** Revert owner classes individually if measured budgets/fallback behavior regress while retaining truthful diagnostic counters.

<a id="m10"></a>

## M10 — Selected 30 fps is now reflected in governor voting

**Disposition:** Resolved. **Severity:** No current defect established. **Priority:** Regression maintenance. **Confidence:** High.

[Original record](02-finding-matrix.md#original-m10); packages [WP21](08-master-implementation-plan.md#wp21).

**Exact current implementation and consumers**

- [src/render/PerfGovernor.js:276](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/PerfGovernor.js#L276)
- [src/render/PerfGovernor.js:277](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/PerfGovernor.js#L277)
- [src/main.js:3485](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L3485)
- [test/perf-governor.test.js:768](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/perf-governor.test.js#L768)
- [test/perf-governor.test.js:785](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/perf-governor.test.js#L785)

**Root cause or limit of the claim:** No outstanding defect: the governor now receives the selected presentation cadence. Slower intentional 30 fps output is not itself evidence of overload.

**Independent evidence and realistic impact**

- sample accepts capFps; 30 fps uses its requested period plus jitter allowance and changing the sample budget resets recovery history. main passes 1000/fpsCapMs before cadence.
- Fresh deterministic period probe: 1,000 samples of 33.333 ms at cap 30 retain level 0; same gaps at cap 60 reach level 6. Existing actual-FrameCadence cap test and floating-point roundtrip test pass. This is policy verification, not a device benchmark.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Retain current implementation and regression tests. Add missed-deadline/device coverage only where actual behavior warrants it.

**Tests required to establish resolution**

- Continue 30/60 caps with 60/120 Hz opportunities; native 30 Hz; real work under each cap; cap switches, warmup, hidden tab and recovery.

**Acceptance**

- Healthy selected cadence retains quality; genuine missed selected deadlines still shed.

**Implementation and regression risk**

- Do not loosen thresholds further on the assumption that any 30 fps callback rate is healthy.

**Effort:** No implementation work; device verification as part of performance package.

**Rollback:** No fix required; if further tuning occurs, retain the current cap-aware implementation as baseline.

<a id="m11"></a>

## M11 — Active forest mesh shader still differentiates after nonuniform coverage discard

**Disposition:** Confirmed unresolved. **Severity:** Medium portability. **Priority:** P2. **Confidence:** High source/specification; device symptoms unmeasured.

[Original record](02-finding-matrix.md#original-m11); packages [WP10](08-master-implementation-plan.md#wp10).

**Exact current implementation and consumers**

- [src/world/alpine/ForestGL.js:245](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L245)
- [src/world/alpine/ForestGL.js:255](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L255)
- [src/world/alpine/ForestGL.js:268](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L268)
- [src/world/alpine/ForestGL.js:359](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L359)
- [src/world/alpine/ForestGL.js:502](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L502)

**Root cause or limit of the claim:** MESH_FRAG evaluates a phase derivative after coverage-dependent discard. Nonuniform termination makes that derivative undefined under GLSL ES.

**Independent evidence and realistic impact**

- MESH_FRAG computes coverage, performs FOREST_CORE/FOREST_BLEND/other coverage-dependent discard, then evaluates fwidth(phase) for needle lighting. meshCoverage derivatives are earlier and do not make the later lighting derivative safe.
- GLSL ES 3.00 revision 6 section 6.4 (PDF page 86) explicitly makes later implicit/explicit derivatives undefined after nonuniform discard. Primary specification opened and verified during this audit: https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf
- New branch-spray assets and MSAA from #446 do not remove this ordering. Shader compilation or software rendering cannot prove language-defined results. The separate phase 6 branch fixes billboard top-light derivative ordering, but its mesh fragment still contains this same defect; reuse the derivative invariant, not a wholesale phase 6 patch.

**Validation actually performed**

- Current assembled shader-source inspection
- Fresh primary GLSL ES specification check

**Limits**

- No shader hardware artifact reproduced. Existing forest tests passing does not guard this separate lighting derivative.

**Recommended correction or experiment**

- Compute lighting phase and derivative-dependent detail before the first possible nonuniform discard; reuse stored values afterwards. Guard actual assembled mesh material variants, not only helper snippets.

**Tests required to establish resolution**

- Source/callgraph guard for core/blend mesh shaders, negative controls, moving partial-coverage crowns on physical ANGLE/Chrome and another browser/driver.

**Acceptance**

- No derivative-dependent lighting computation occurs after divergent discard; same-camera stills and continuous crown clips show no new shading/coverage regression.

**Implementation and regression risk**

- Moving the derivative may change previously undefined results on individual drivers; image difference is expected but requires review.

**Effort:** 2–4 hours code/tests plus device review.

**Rollback:** Revert isolated shader-order fix only if a defined alternative replaces it; retain baseline/candidate artifacts and failing-source regression.

<a id="m12"></a>

## M12 — City, Far Side and Redline still hide rung-5 constellations while stepping them

**Disposition:** Confirmed unresolved. **Severity:** Low. **Priority:** P2. **Confidence:** High.

[Original record](02-finding-matrix.md#original-m12); packages [WP11](08-master-implementation-plan.md#wp11).

**Exact current implementation and consumers**

- [src/world/city/drawCity.js:70](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/city/drawCity.js#L70)
- [src/world/farside/drawFarside.js:100](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/farside/drawFarside.js#L100)
- [src/world/redline/drawRedline.js:34](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L34)
- [src/world/BiomeManager.js:4652](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L4652)
- [src/world/BiomeManager.js:4666](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L4666)
- [src/world/BiomeManager.js:4689](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L4689)
- [src/render/PerfGovernor.js:406](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/PerfGovernor.js#L406)

**Root cause or limit of the claim:** Quality policy allows constellation updates at rung 5 while three world painters gate their draws on the stricter phenomenaFull flag.

**Independent evidence and realistic impact**

- The three draw guards still require phenomenaFull; stepOptionalEffects uses constellationsEnabled via optionalEffectsActive.
- Actual City draw prefix at fixture level 5: updateEligible=true, constellationsEnabled=true, phenomenaFull=false, weaver.draw calls=0. Source confirms the same mismatched guards in Far Side and Redline.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Use the shared constellation permission for these three draw paths; retain identity, sky-opacity and reduced-flash rules. Do not add constellations to enclosed worlds or narrative-owned Range by implication.

**Tests required to establish resolution**

- Levels 4/5/6 with fixture that actually seeds visible weaver strokes; draw and update eligibility in all three worlds; deliberate enclosed-world exclusions.

**Acceptance**

- Rung 5 lightweight constellation strokes remain eligible and rung 6 consistently disables the optional work/draw.

**Implementation and regression risk**

- A fixture with no constellation could falsely pass a pixel-liveness check.

**Effort:** 2–4 hours.

**Rollback:** Revert the small painter gate change if cost exceeds budget, then change the shared policy deliberately with matched update/draw tests.

<a id="m13"></a>

## M13 — Drop heat remains centered on invisible performers in illustrated worlds

**Disposition:** Confirmed unresolved. **Severity:** Low/medium spatial ownership risk. **Priority:** P3. **Confidence:** High source/method proof; artistic impact requires clips.

[Original record](02-finding-matrix.md#original-m13); packages [WP12](08-master-implementation-plan.md#wp12).

**Exact current implementation and consumers**

- [src/world/LandscapePresentation.js:2](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L2)
- [src/render/Renderer.js:953](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L953)
- [src/render/Renderer.js:963](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L963)
- [src/render/Renderer.js:999](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L999)
- [src/render/Renderer.js:1017](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L1017)

**Root cause or limit of the claim:** A non-alpine drop heat path inherits retired performer coordinates without an explicit landscape-world owner; ambient fire heat has a separate valid owner.

**Independent evidence and realistic impact**

- All registered worlds resolve performers=false. Heat disables performer-centered dropS only when world.kind is alpine; non-alpine continues to derive the radial origin from pose.midioDrawX and sim.midio.groundY.
- Actual heat method with drop at 100 ms and environmental heat zero produced 1 source copy and 83 displaced blits in City, but zero in alpine. Reduced-motion early exit is fixed separately.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Derive drop-origin eligibility from presentation policy, or author an explicit visible world-owned drop origin. Preserve ambient fire/ember heat with its own owner.

**Tests required to establish resolution**

- Same drop clips City/Foundry/Redline with owner marker diagnostics; ambient fire-only fixture, motion/flash combinations, transformed/output-fit origin.

**Acceptance**

- Every radial drop warp has an intentional spatial owner; ambient fire heat survives; no unintended empty-point distortion.

**Implementation and regression risk**

- Removing an unowned effect can change intended musical emphasis; reauthoring may be preferable to deletion.

**Effort:** 2–4 hours plus artistic clip comparison.

**Rollback:** Keep the former heat path behind a diagnostic comparison only; revert scoped ownership rule if approved world-owned cue is lost.

<a id="m14"></a>

## M14 — Foundry sun coordinates still depend on lunar state

**Disposition:** Confirmed unresolved. **Severity:** Low. **Priority:** P3. **Confidence:** High.

[Original record](02-finding-matrix.md#original-m14); packages [WP12](08-master-implementation-plan.md#wp12).

**Exact current implementation and consumers**

- [src/world/foundry/drawFoundry.js:30](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L30)
- [src/world/foundry/drawFoundry.js:36](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L36)

**Root cause or limit of the claim:** Foundry chooses a sun appearance while reusing moon-derived position/visibility rather than selecting the complete celestial body state first.

**Independent evidence and realistic impact**

- sunUp chooses the solar draw, but altitude, azimuth and horizon fade were calculated from moonAlt/moonAz 01. moonAlt is also clamped to 0.30, so the intended solar horizon fade is not represented.
- Actual draw prefix with solar alt=.8 and az=.1 fixed: changing only lunar inputs changed solar y/x arguments from .287765/.752 to .17162/.164. No visual incident timestamp is inferred from this method proof.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Choose the active celestial body first and derive its altitude/azimuth/fade from that body; preserve deliberate Foundry smoke attenuation.

**Tests required to establish resolution**

- Distinct solar/lunar coordinates, sun just below/above horizon, night branch and smoke-veiled timestamped captures.

**Acceptance**

- Solar draw is invariant to lunar-only coordinate changes and fades with the solar horizon; moon branch preserves lunar behavior.

**Implementation and regression risk**

- Do not remove intentional smoke dimming while correcting coordinate inputs.

**Effort:** 1–2 hours.

**Rollback:** Revert isolated celestial argument change if composition changes unexpectedly; keep independent body-input test.

<a id="m15"></a>

## M15 — Ridgeview trusts arbitrary quality keys before dereferencing the preset

**Disposition:** Confirmed unresolved. **Severity:** Medium within Ridgeview only. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-m15); packages [WP13](08-master-implementation-plan.md#wp13).

**Exact current implementation and consumers**

- [ridgeview/src/main.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/main.js#L21)–24 — Unvalidated URL or stored preset reaches constructor.
- [ridgeview/src/engine/Engine.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/Engine.js#L20)–39 — Partial renderer/tile setup precedes unchecked preset dereferences.
- [ridgeview/src/engine/Engine.js:59](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/Engine.js#L59)–65 — setQuality repeats unchecked dereferences.
- [ridgeview/src/engine/TerrainTiles.js:16](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/TerrainTiles.js#L16)–20 — Allowed quality keys.
- [ridgeview/src/engine/TerrainTiles.js:77](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/TerrainTiles.js#L77)–80 — Tiles fallback is not shared with Engine.

**Current assessment:** An unknown URL/stored quality is passed directly to Engine. TerrainTiles falls back internally, but Engine immediately dereferences QUALITY[quality].shadowSize. Real Chromium WebGL initialization with low succeeds; bogus, HIGH and an explicitly empty programmatic value throw at Engine.js:34. The actual /ridgeview/?quality=bogus entry also throws.

**Root cause or limit of the claim:** External quality strings index QUALITY before validation, so missing presets are dereferenced during Engine construction.

**Independent evidence and realistic impact**

- M15 + M15Url: valid low constructs with real WebGL context; invalid keys and actual query route throw shadowSize TypeError. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.json)

**Validation actually performed**

- `node tooling/browser-probes.mjs` — Exit 0; low constructor success, bogus/HIGH/empty direct input failure, bogus URL failure.

**Limits**

- The empty-string reproduction is a direct Engine input; an empty URL currently falls through via || to stored/default quality.
- No rendered-image acceptance or hardware timing was claimed.

**Recommended correction or experiment**

- Create one quality-normalization helper shared by entry and Engine constructors/setters. Use an own-key allowlist and an explicit fallback; decide whether mixed case is normalized or rejected.
- Resolve the preset before resource allocation to avoid leaving partially constructed workers/GL objects on invalid programmatic inputs.

**Tests required to establish resolution**

- Add focused quality normalization/constructor tests beside ridgeview/test/scene.test.mjs.
- Browser startup matrix for valid low/medium/high/ultra, unknown/mixed-case stored value, empty URL value, inherited keys such as constructor/__proto__, and no stored value.

**Acceptance**

- Every public input resolves to an allowed preset; valid presets preserve settings and startup succeeds.
- Unknown input has a documented fallback and no partial-init leak.

**Implementation and regression risk**

- A policy that normalizes casing changes previously invalid inputs; be consistent between UI and API.
- GPU/device performance remains separate from startup success.

**Effort:** 1–3 hours

**Rollback:** Revert the small normalization change; retain existing quality names and avoid stored-data migration.

<a id="m16"></a>

## M16 — Optional hue-wash shader still uses undefined reversed smoothstep edges

**Disposition:** Confirmed unresolved. **Severity:** Low portability; opt-in overlay. **Priority:** P3. **Confidence:** High source/specification.

[Original record](02-finding-matrix.md#original-m16); packages [WP10](08-master-implementation-plan.md#wp10).

**Exact current implementation and consumers**

- [src/render/WebGLRenderer.js:19](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/WebGLRenderer.js#L19)
- [src/render/WebGLRenderer.js:41](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/WebGLRenderer.js#L41)

**Root cause or limit of the claim:** The optional overlay calls smoothstep with descending edges, outside its defined GLSL domain.

**Independent evidence and realistic impact**

- Current optional WebGL hue overlay still evaluates smoothstep(.95,.25,r). This is not the default Range terrain renderer.
- GLSL ES 3.00 section 8.3, PDF page 96, says results are undefined for edge 0>=edge 1; primary reference verified: https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf

**Validation actually performed**

- Current shader source inspection
- Fresh primary GLSL ES specification check

**Limits**

- No claimed observed device corruption.

**Recommended correction or experiment**

- Use 1.0-smoothstep(.25,.95,r) and preserve current time/energy/fallback behavior.

**Tests required to establish resolution**

- Ascending-edge shader guard; center/edge alpha on opt-in renderer; context loss and Canvas passthrough; at least two GPU drivers for portability.

**Acceptance**

- Defined inverse radial falloff with expected center/edge brightness and preserved optional-renderer fallback.

**Implementation and regression risk**

- Some drivers may expose brightness differences because original behavior was undefined.

**Effort:** Under 2 hours plus device confirmation.

**Rollback:** Revert overlay change only with a defined equivalent alternative; fallback remains available.

<a id="m17"></a>

## M17 — Malformed/missing runtime metadata silently bypasses Range staging checks

**Disposition:** Confirmed unresolved. **Severity:** Medium. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-m17); packages [WP14](08-master-implementation-plan.md#wp14).

**Exact current implementation and consumers**

- [tools/stage-site.mjs:32](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L32)–47 — Historical no-Range skip and blanket parse/read catch are conflated.
- [tools/stage-site.mjs:63](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L63)–89 — Catalog and payload checks are unreachable after the early skip.
- [tools/stage-site.mjs:115](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L115)–135 — Successful stageSite ignores whether verification was skipped.
- [test/stageSite.test.mjs:62](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/stageSite.test.mjs#L62)–80 — Existing tamper/catalog cases start with valid runtime metadata.

**Current assessment:** verifyRangeRuntime catches every runtime.json read/parse failure and returns checked:false. A malformed manifest or a missing manifest beside a broken renderer thus bypasses all Range integrity checks. Valid current staging passed in the parent baseline; this finding is a fail-open corruption-detection gap, not evidence of corrupt current assets.

**Root cause or limit of the claim:** Runtime-manifest read/parse failures are caught as a broad compatibility skip without establishing that the tree genuinely predates Range.

**Independent evidence and realistic impact**

- T-01: malformed manifest and removed manifest with broken bundle both return {checked:false}. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/tooling-probes.json)
- Stage helper is unchanged across both audit SHAs and current main. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Validation actually performed**

- `node tooling/tooling-probes.mjs <source>` — Exit 0; 2/2 fail-open fixtures reproduced.

**Recommended correction or experiment**

- Permit checked:false only when there is positively no Range runtime/source/catalog footprint.
- Treat malformed metadata, read errors, missing metadata in a Range-enabled tree, and invalid manifest schema as staging failures. Keep support for intentionally old no-Range trees.

**Tests required to establish resolution**

- Extend test/stageSite.test.mjs with no-Range historical fixture, malformed JSON, manifest removed with bundle/catalog/source present, missing runtime.files, valid tree, and existing payload tampering.

**Acceptance**

- No-Range historical fixture stages.
- Every Range-enabled incomplete/corrupt fixture fails before publication.
- Current valid artifact retains all bundle/catalog/material/terrain checks.

**Implementation and regression risk**

- History publishing may stage old trees without Range; a blanket requirement for runtime.json would break them.
- A file-existence predicate must cover all supported Range entry paths.

**Effort:** 2–4 hours

**Rollback:** Revert the isolated gate change; preserve historical fixture behavior. Never bypass a failed check in production to roll back.

<a id="m18"></a>

## M18 — AutoTag fallback bypasses its per-request pacing floor

**Disposition:** Confirmed unresolved. **Severity:** Low–Medium. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-m18); packages [WP15](08-master-implementation-plan.md#wp15).

**Exact current implementation and consumers**

- [src/library/AutoTag.js:214](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/AutoTag.js#L214)–224 — Fallback performs a second fetch inside one lookup.
- [src/library/AutoTag.js:227](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/AutoTag.js#L227)–264 — Request-floor comment but per-track scheduling.
- [test/autoTag.test.js:163](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/autoTag.test.js#L163)–175 — Existing test replaces the whole lookup and never observes fallback fetches.
- [src/library/MusicLibrary.js:325](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/MusicLibrary.js#L325)–330 — New queue is created for each autoTag run.

**Current assessment:** The queue enforces its 1100 ms documented request floor only around each track lookup. lookupTags can make artist/title and title-only HTTP attempts inside one lookup without pacing. Actual helper plus queue issued two synthetic fetches about 0.092 ms apart. No live service throttling or ban was tested.

**Root cause or limit of the claim:** Pacing surrounds tracks rather than individual HTTP attempts, so the artist/title to title-only fallback bypasses the interval.

**Independent evidence and realistic impact**

- T-02: two actual lookup/queue calls to fake fetch at gap <1100 ms, no external requests. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/tooling-probes.json)

**Validation actually performed**

- `node tooling/tooling-probes.mjs <source>` — Exit 0; 2 requests, gap 0.09162 ms vs MIN_INTERVAL_MS 1100.

**Recommended correction or experiment**

- Put pacing at the outbound request boundary, including fallback, and inject clock/sleep for deterministic tests.
- Make delay and pending work abortable; define whether independent queue instances share one MusicBrainz-origin limiter.

**Tests required to establish resolution**

- Test actual lookupTags with fake fetch and clock, first miss/fallback, multiple tracks and simultaneous queues.
- Verify abort during delay causes no next request, HTTP errors/no results preserve existing tags, and slow fetches do not incur an unnecessary full extra interval.

**Acceptance**

- Every pair of request starts obeys the chosen shared floor, including fallback.
- Cancellation prevents subsequent attempts; no-result behavior stays unchanged.

**Implementation and regression risk**

- Fallback intentionally becomes slower.
- A global limiter can couple unrelated library views unless its ownership and lifetime are explicit.

**Effort:** 2–4 hours

**Rollback:** Revert only the request scheduler; avoid any bulk rewrite of saved tags.

<a id="m19"></a>

## M19 — Visible audio aliases can expose hidden files inside a music-server root

**Disposition:** Confirmed unresolved. **Severity:** Low, conditional local exposure. **Priority:** P3. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-m19); packages [WP16](08-master-implementation-plan.md#wp16).

**Exact current implementation and consumers**

- [tools/music-server.mjs:84](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/music-server.mjs#L84)–106 — Raw hidden-path rejection and canonical root containment.
- [tools/music-server.mjs:156](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/music-server.mjs#L156)–180 — Listing follows symlinks but keeps only alias-name visibility/extension policy.
- [tools/music-server.mjs:283](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/music-server.mjs#L283)–293 — Serving applies alias audio extension after realpath.
- [tools/serve.js:218](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L218)–224 — Stronger canonical hidden-path precedent.

**Current assessment:** The optional music server rejects hidden segments before symlink resolution but checks only root containment afterward. A visible .mp 3 symlink to a hidden file inside the chosen root is listed and served. This neither escapes the root nor supplies an attacker with a symlink-creation mechanism.

**Root cause or limit of the claim:** Containment is rechecked after realpath, but hidden-path policy is applied only to the visible alias rather than the resolved root-relative target.

**Independent evidence and realistic impact**

- T-03: synthetic hidden direct path 403, visible alias 200 with hidden synthetic bytes, alias listed, encoded parent traversal 403. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/tooling-probes.json)

**Validation actually performed**

- `node tooling/tooling-probes.mjs <source>` — Exit 0; expected direct/alias/traversal/listing differential reproduced, fixture server closed and fixture removed.

**Limits**

- Only synthetic fixture data inside the evidence directory was served.
- No successful DNS rebinding or cross-origin data theft was demonstrated.

**Recommended correction or experiment**

- Reject hidden segments in the root-relative canonical path for listing and serving.
- Keep the requested-name audio-extension rule so visible song.mp 3 aliases to visible extensionless blobs continue to work.

**Tests required to establish resolution**

- Add an isolated tools/music-server integration test for hidden file/dir alias, out-of-root target, visible target, symlinked root, and visible extensionless audio blob.
- Verify HEAD/range semantics and origin allowlist are unchanged.

**Acceptance**

- Hidden canonical content is neither listed nor served through a visible alias.
- Legitimate visible aliases and symlinked music roots still work; no external containment regression.

**Implementation and regression risk**

- Some users may intentionally alias hidden files; the documented hidden-file policy must govern this choice.
- CORS is a separate boundary and is not filesystem authorization.

**Effort:** 2–4 hours

**Rollback:** Revert canonical hidden-file filtering only; no filesystem mutation or user symlink deletion.

<a id="m20"></a>

## M20 — Dormant Jamendo helpers leave body consumption unbounded

**Disposition:** Confirmed unresolved. **Severity:** Low, dormant. **Priority:** P3. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-m20); packages [WP17](08-master-implementation-plan.md#wp17).

**Exact current implementation and consumers**

- [src/net/JamendoSource.js:29](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/net/JamendoSource.js#L29)–39 — Timeout covers headers only.
- [src/net/JamendoSource.js:74](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/net/JamendoSource.js#L74)–80 — Search body read happens after timeout cleanup.
- [src/net/JamendoSource.js:101](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/net/JamendoSource.js#L101)–113 — Unbounded blob download.
- [tools/stage-site.mjs:124](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L124)–128 — Physical staging of all src does not establish runtime loading.

**Current assessment:** JamendoSource clears its timeout after response headers, so json()/blob() completion has no remaining deadline. The download path has no declared/streamed size cap. No production importer of the module was found; it is staged because all src is copied but is outside the bounded main-app import graph.

**Root cause or limit of the claim:** The timeout is cleared after headers; body consumption lacks the same deadline and size bound. The module has no active main-app importer in the bounded graph.

**Independent evidence and realistic impact**

- T-04: fake stalled JSON body is still pending after 60 ms with timeoutMs 10; request signal is not aborted. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/tooling-probes.json)
- No current main-app path reaches JamendoSource; repository search finds its tests and a historical explanatory comment. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/module-graph.json)

**Validation actually performed**

- `node tooling/tooling-probes.mjs <source>` — Exit 0; stalled body remains pending after 6x the configured timeout.

**Limits**

- The timeout was a controlled fake response; no real Jamendo account/API or oversized allocation was used.

**Recommended correction or experiment**

- Treat as deferred maintenance unless the feature will be restored. If retired, remove with tests/docs after checking alternate entrypoints; if retained, require a body-spanning deadline and streamed/declared byte limits before reconnection.
- Use cancellation through the full response lifecycle, while preserving Jamendo response-specific validation.

**Tests required to establish resolution**

- Extend test/jamendoSource.test.js with stalled headers/body, content-length and streamed over-limit bodies, caller abort and valid download.
- Verify no UI import before claiming removal is safe.

**Acceptance**

- Any retained request settles within its defined whole-operation bound and stops body consumption on size/abort.
- No claim of a current UI hang is introduced.

**Implementation and regression risk**

- Consolidating with URL audio helpers can lose different response contracts.
- Deleting dormant code may affect historical consumers or isolated tests.

**Effort:** 2–4 hours if retained; low-priority removal review otherwise

**Rollback:** Revert dormant helper removal or bounded-fetch change independently; do not connect the module to UI as part of this fix.

<a id="m21"></a>

## M21 — Documentation and policy ownership no longer match the current entry flow

**Disposition:** Confirmed unresolved. **Severity:** Medium maintainability; low direct runtime impact. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-m21); packages [WP18](08-master-implementation-plan.md#wp18), [WP20](08-master-implementation-plan.md#wp20).

**Exact current implementation and consumers**

- [Readme.md:3](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L3)–11 — Cast and rendering architecture summary is stale.
- [Readme.md:26](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L26)–50 — World chooser and removed demo claims disagree with current entry.
- [src/main.js:173](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L173)–178 — Intentional single-world default and opt-in query.
- [src/main.js:1480](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1480)–1492 — Actual default path waits for terrain and selects alpine.
- [src/main.js:3242](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L3242)–3279 — Live sample synthesis entry.
- [src/world/LandscapePresentation.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L1)–3 — Shared no-performer policy.

**Current assessment:** Entry documentation still promises an automated cast and ordinary world selection, calls synthesis/demo removed, and describes WebGL as merely an optional overlay. Current startup intentionally selects Range without chooser by default; sample synthesis remains live and Range v2 is substantial. main.js/BiomeManager concentration raises change risk, but it does not justify a rewrite or a line-count target.

**Root cause or limit of the claim:** Entry-copy and capability documentation still describe retired cast/chooser behavior and omit current Range/sample behavior; large owners duplicate policy knowledge.

**Independent evidence and realistic impact**

- F02 verifies hidden default world menu and visible Play a sample; F03 verifies live synthesis modules. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.json)
- main.js 5065 lines, BiomeManager 8616; current source identities recorded. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Validation actually performed**

- Source/history inspection at the target plus the shared baseline described in document 09.

**Limits**

- No broad architecture is inherently superior merely because files are shorter.

**Recommended correction or experiment**

- First align README/title/help with current default, opt-in, optional and dormant capabilities. Retain current equal-choice design for the opt-in chooser.
- After concrete bugs are fixed, extract one generation-owned session/adoption boundary and one shared resolved presentation/quality policy with behavior fixtures. Preserve DSP/world boundaries.

**Tests required to establish resolution**

- Default/sample/?worlds=all browser entry cases, stale-generation and late-adoption cases, source-preserving seek/restart/export, and existing world/landscape tests.
- Documentation review against observed routes; avoid brittle prose-matching tests for simple wording.

**Acceptance**

- Visible copy accurately describes default Range and live sample/optional features.
- Any extraction preserves timing, generation checks, source audio, world selection, and historical publishing.

**Implementation and regression risk**

- Large main/BiomeManager extraction has medium/high regression risk despite broad unit coverage.
- UI access to all worlds is a product choice separate from correcting misleading copy.

**Effort:** 0.5 day documentation; 2–5 days for a separately scoped extraction

**Rollback:** Ship docs and each domain extraction separately so they can be reverted independently without data migration.

<a id="m22"></a>

## M22 — Current visual hierarchy and composition need a bounded owner-reviewed pilot

**Disposition:** Requires further validation. **Severity:** Artistic opportunity; no objective severity. **Priority:** P2 diagnostic pilot. **Confidence:** High structure/source; medium proposed direction.

No measured regression or accepted candidate justifies a P1 implementation rewrite; a bounded current-baseline pilot is P2.

[Original record](02-finding-matrix.md#original-m22); packages [WP22](08-master-implementation-plan.md#wp22).

**Exact current implementation and consumers**

- [src/world/alpine/ForestSpeciesAssets.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestSpeciesAssets.js#L1)
- [src/world/alpine/TerrainMaterial.js:513](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMaterial.js#L513)
- [src/world/alpine/TerrainMaterial.js:597](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMaterial.js#L597)
- [src/world/alpine/ForestCover.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L20)
- [src/world/understory/drawUnderstory.js:142](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/understory/drawUnderstory.js#L142)
- [src/world/nave/drawNave.js:110](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/nave/drawNave.js#L110)
- [src/world/foundry/drawFoundry.js:153](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L153)
- [src/world/redline/drawRedline.js:182](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L182)
- [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7)

**Root cause or limit of the claim:** No single visual defect is established. Current compositional hierarchy, contrast and material distribution require controlled owner/listening comparison after #446 modernization.

**Independent evidence and realistic impact**

- #446 has landed, bringing newer branch-spray forests, material and shadow work, sample-aware targets and ownership-aware composition; do not reimplement the pre-modernization proposals wholesale.
- Fresh parent captures inspected: Foundry and Understory q0 at requested 18 s (heard 17.784390 and 17.776390 s, generated worlds fixture, construction seed 315,1280x720) show three repeated machinery frames and related canopy/trunk masses, respectively. Shaded strata and planted contact are visible; they are not entirely flat fills.
- Far Side at heard 17.800390 s shows a rear-only ring and clipped stripe bands. Large translucent ellipses recur in several worlds, but this audit did not attribute their exact pass and does not call them atmospheric failure.
- Current v2 contrast 12 s, seed 315,q0,640x360,Teton/Jackson Lake is a dark reflective scene with detailed skyline and bright musical accents; it does not establish that low-slope material detail or added geometry is the dominant issue. Earlier Astra observations belong to 841603d.

**Validation actually performed**

- Fresh source/history inspection
- Viewed parent-generated current Foundry, Understory, Far Side energetic images and v2 contrast 12 s image

**Limits**

- Sparse images do not establish temporal quality; no physical-device or owner artistic acceptance.

**Recommended correction or experiment**

- Choose one current Range view plus one illustrated world; diagnose masks, contact, negative space, repeated spacing and light/value hierarchy before increasing asset complexity.
- Use current #446 output as baseline. Evaluate silhouette/temporal cues independently from realism preference; retain illustrated identity if desired.

**Tests required to establish resolution**

- Same audio hash, seed, heard times, camera, presentation, quality and device; baseline/candidate stills plus continuous matching audio clips; one variable per pilot.
- Measure CPU/GPU/memory impact, reduced-motion behavior, pause/seek and rung shedding.

**Acceptance**

- Owner accepts depth/contact, focal hierarchy, musical legibility and identity; no unacceptable shimmer, cue loss or budget regression. Numeric difference alone is insufficient.

**Implementation and regression risk**

- Broad redesign can erase world identity and amplify performance/lifetime issues. Fixed signatures may be intentional camera composition.

**Effort:** 1–3 days for one Range/one-world pilot; expansion separately scoped.

**Rollback:** Keep every pilot independently reversible and retain unmodified current baseline; expand only after explicit visual acceptance.

<a id="f-01"></a>

## F-01 — Landscape-only scope is intentional; narrow residual imports and tables remain

**Disposition:** Intentional behavior. **Severity:** Low for retained cleanup; no confirmed high-severity visual regression. **Priority:** P3. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-01); packages [WP20](08-master-implementation-plan.md#wp20).

**Exact current implementation and consumers**

- [docs/superpowers/plans/2026-09-30-landscape-performance.md:17](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/superpowers/plans/2026-09-30-landscape-performance.md#L17)–21 — Explicit user decision removes trio/incidental actors while retaining musical source signals.
- [docs/superpowers/plans/2026-09-30-landscape-performance.md:58](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/superpowers/plans/2026-09-30-landscape-performance.md#L58)–66 — Preserve lane compatibility and do not add nostalgia selector.
- [src/world/LandscapePresentation.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L1)–3 — Intentional all-world landscape policy.
- [src/sim/Simulation.js:347](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/sim/Simulation.js#L347)–355 — Hype and Key also drive mandala and weather.
- [src/sim/Simulation.js:378](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/sim/Simulation.js#L378)–407 — Live biome palette/surge/heat/drop, film finish and camera consumers.
- [src/render/Renderer.js:195](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L195)–198 — Four unconditional rest-length tables remain.
- [src/render/Renderer.js:476](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L476)–499 — Performer-specific draw paths remain gated.
- [tools/stage-site.mjs:124](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L124)–128 — Stage copies complete src tree.
- [src/world/alpine/RangePresentation.js:100](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangePresentation.js#L100)–101 — Retry-wrapped dynamic imports require explicit graph handling.

**Current assessment:** The primary lockout allegation is intentional: the Sept 30 design explicitly removes performers/incidental actors and forbids a nostalgia selector. The blanket wasted-Hype/Key claim is incorrect because their state feeds live weather, palette, heat, biome surge/drop state, mandala, camera and film/bloom. Gated screen effects and four rest-length precomputations exist; InhabitedShore is fetched at boot although its pass is disabled. These support narrow cleanup review, not re-enabling performers or all effects. Staging all src is not equivalent to downloading/executing all of it.

**Root cause or limit of the claim:** The primary suppression is an intentional landscape product contract. A narrower maintainability residue exists in retired tables/imports; live Hype/Key consumers contradict the universal dead-director claim.

**Independent evidence and realistic impact**

- 457 first-party modules; 393 main-root reachable under documented literal/worker-URL plus explicit retry-boundary traversal; 64 outside that graph totaling 12299 lines. This is not a deletion list or a universal dead-code count. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/module-graph.json)
- 281 JS module requests during fresh default boot/unlock; InhabitedShore and synth modules actually fetched. Files copied by staging but absent from requests are not shown to execute. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.json)
- Original code snippets use several wrong field/table names despite matching broad policy facts. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Component dispositions**

- claim: Actor/incidental-figure lockout is a defect; status: Intentional behavior
- claim: Hype/Key updates have no active visual consumers; status: Incorrect
- claim: Disabled passes retain some imports/rest tables and all src is staged; status: Confirmed unresolved; scope: Low-priority cleanup; no measured material startup cost
- claim: 44 files is a safe dead-code deletion set; status: Unsupported

**Validation actually performed**

- `node tooling/module-graph.mjs` — Exit 0, all 457 first-party modules parsed; 393 reachable with known dynamic retry boundary included.

**Limits**

- No physical CPU/GPU waste or visual regression was measured.
- Graph roots were explicitly main.js plus discovered worker URLs, not all possible alternate pages.

**Recommended correction or experiment**

- Retain actor-free presentation and active Hype/Key musical channels. Audit only retired per-effect state and constructor tables for measured costs before removing them.
- If packaging reduction is desired, generate a deployment manifest that includes all supported entrypoints, dynamic modules, worker/worklet URLs, assets and historical routes; validate the staged app.
- Do not introduce ?cast=on or rank/preselect worlds as a cleanup fix.

**Tests required to establish resolution**

- Preserve test/landscapePresentation.test.js guarantees; add constructor-allocation assertion only if changing allocation.
- Run all-world playback, default Range v2, sample, seek/export and historical/staged bootstrap after packaging changes.
- Measure actual fetched bytes/allocation rather than treating shipped LOC as startup cost.

**Acceptance**

- Landscape actors remain absent and musical weather/palette/motion/bloom remain responsive.
- No missing runtime resource in every supported entry path; any performance claim has measured evidence.

**Implementation and regression risk**

- Stopping HypeDirector/KeyDirector wholesale would remove live musical expression.
- Deleting from a simplistic static graph can break dynamic Range recovery, worker entrypoints or history pages.
- Original 2–4 hour/low-risk estimate is inappropriate for packaging or behavior changes.

**Effort:** 1–3 hours for rest-table/import audit; 1–2 days or more for separately validated packaging work

**Rollback:** Revert cleanup/packaging manifest independently; keep historical source availability and avoid restoring cast behavior.

<a id="f-02"></a>

## F-02 — Default Range entry copy still promises an ordinary world chooser

**Disposition:** Confirmed unresolved. **Severity:** Low–Medium UX/documentation mismatch. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-02); packages [WP18](08-master-implementation-plan.md#wp18).

**Exact current implementation and consumers**

- [index.html:43](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/index.html#L43)–44 — Visible title promises world choice.
- [index.html:80](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/index.html#L80)–92 — Sample and world select markup.
- [src/main.js:173](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L173)–178 — Single-world behavior is explicitly intentional.
- [src/main.js:1428](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1428)–1440 — Title choice is hidden by default and enabled by worlds=all.
- [src/main.js:1480](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1480)–1515 — Default Range wait versus opt-in picker.
- [Readme.md:26](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L26)–50 — Chooser/sample documentation drift.

**Current assessment:** The title and README invite users to pick among worlds, but default code intentionally starts alpine and hides the chooser. The contradiction is confirmed; categorizing intentional single-world mode as a P0/P1 defect and restoring chooser by default is unsupported. The original quoted implementation is not exact: current and claimed-baseline path waits for terrain and calls playSelectedWorld, rather than the shown immediate startConfirmedWorld snippet.

**Root cause or limit of the claim:** User-facing copy still promises a chooser that the deliberate default Range path hides; the opt-in all-world path remains supported.

**Independent evidence and realistic impact**

- Default titleWorldRowHidden true, Play a sample exists; exact current HTML/source confirms copy. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.json)
- Pinned code paths distinguish actual source from the original audit pseudocode. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Component dispositions**

- claim: Default alpine selection is accidental; status: Intentional behavior
- claim: Copy and README promise a chooser and omit live sample; status: Confirmed unresolved
- claim: Quoted immediate-start implementation is exact at claimed SHA; status: Incorrect

**Validation actually performed**

- Source/history inspection at the target plus the shared baseline described in document 09.

**Recommended correction or experiment**

- Resolve copy and documentation under M21 around the existing default and optional all-worlds mode.
- If an Explore worlds UI affordance is desired, scope it as a product change with equal creative choices and explicit defaults; do not assume audit author recommendation authorizes altering the default.

**Tests required to establish resolution**

- Browser checks for default and ?worlds=all after local file, URL and sample selection; verify labels and keyboard paths.

**Acceptance**

- Title/help/README and actual entry behavior agree.
- Opt-in world choice still offers equally presented worlds.

**Implementation and regression risk**

- Changing entry behavior can affect fast-start/terrain readiness, lyrics and existing smoke assumptions.
- Default recommendation emphasis may reintroduce ranking psychology.

**Effort:** 1–3 hours copy/docs; separate product work for a new UI affordance

**Rollback:** Revert copy or isolated affordance independently; preserve default route unless intentionally changed.

<a id="f-03"></a>

## F-03 — First-unlock legacy font setup and absent controls remain coupled to live sample audio

**Disposition:** Confirmed unresolved. **Severity:** Low–Medium maintenance and avoidable boot work. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-03); packages [WP18](08-master-implementation-plan.md#wp18), [WP08](08-master-implementation-plan.md#wp08).

**Exact current implementation and consumers**

- [src/main.js:203](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L203)–234 — 15 orphaned DOM IDs within these groups.
- [src/main.js:816](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L816)–855 — Once-only audio boot and SoundFont library load.
- [src/main.js:871](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L871)–875 — Recorded audio timeline synth mute policy.
- [src/main.js:1099](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1099)–1106 — Missing modal causes no-op.
- [src/main.js:3242](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L3242)–3279 — Sample explicitly unmutes timeline synth.
- [src/main.js:4126](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L4126) — G opens the absent modal.
- [src/audio/SoundfontLibrary.js:91](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SoundfontLibrary.js#L91)–119 — One directory-list fetch then listed font downloads; no manifest.json request.

**Current assessment:** The 15 missing literal DOM IDs and first-audio-unlock SoundFont setup are real. However, bootAudio is a page-lifetime singleton, not an initialization on every load. The current loader requests ./soundfonts/ only; it does not probe manifest.json. The live sample uses synthesis, so deleting all synth ownership would break an advertised entry. Retain the valid legacy-UI/SF2 cleanup, with corrected scope.

**Root cause or limit of the claim:** Legacy optional font/UI setup is coupled to first audio unlock despite absent controls. It is not repeated on every audio load; live sample synthesis must remain.

**Independent evidence and realistic impact**

- Exact missing DOM-ID set: 15. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)
- F03 first unlock requests /soundfonts/ once; second unlock requests none; no page errors; SimpleSynth/Sf 2Synth/SoundfontLibrary/FontRecommender modules fetched. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.json)

**Component dispositions**

- claim: 15 DOM lookups lack matching markup; status: Confirmed unresolved
- claim: Font/SF2 setup and discovery occur at first audio boot; status: Confirmed unresolved
- claim: Every audio load reinitializes and requests manifest.json; status: Incorrect
- claim: All synthesis is dormant; status: Incorrect

**Validation actually performed**

- Source/history inspection at the target plus the shared baseline described in document 09.

**Limits**

- Probe covers boot/unlock networking, not decoded-song audio quality or the cost of a populated real SoundFont directory.

**Recommended correction or experiment**

- Remove or gate retired SoundFont UI, shortcut and SF2 discovery ownership after deciding whether any supported non-main entry still uses it.
- Keep the sample synth functional; if lazy initialization is useful, initialize the demo voice path at sample entry and explicitly preserve audio unlock/LoadingShow behavior.
- Do not measure absent DOM lookups as a major performance problem without profiling.

**Tests required to establish resolution**

- Existing test/simpleSynth.test.js and test/soundfontLibrary.test.js; browser local/URL load should make zero SoundFont requests after cleanup.
- Sample must still play using fallback synth; switching sample to recording, stop/replay and synth mute behavior remain correct.

**Acceptance**

- Recorded-audio entry avoids retired font work.
- Live sample remains audible, recorded source has no synthesized overlay, dead shortcut is removed or deliberately implemented.

**Implementation and regression risk**

- Synth removal can silently break sample audio or stop/mute lifecycles.
- Directory auto-loading may serve legacy/internal usage not represented by current DOM.

**Effort:** 0.5–1 day including entry and audio lifecycle checks

**Rollback:** Keep changes split between DOM cleanup and initialization; revert sample-specific lazy ownership if lifecycle tests regress.

<a id="f-04"></a>

## F-04 — ID3 title metadata and late lyric completion are not adopted consistently

**Disposition:** Confirmed unresolved. **Severity:** Medium. **Priority:** P1. **Confidence:** High for confirmed parts; several original timing/control-flow claims are incorrect.

Master priority is P1 because real-browser evidence affects ordinary playback data and completion/export identity. Severity remains medium; this is not the original Argon P0 claim.

[Original record](02-finding-matrix.md#original-f-04); packages [WP06](08-master-implementation-plan.md#wp06).

**Exact current implementation and consumers**

- [src/main.js:2474](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2474)–2503 — identity and lyric fetch coupled
- [src/main.js:2745](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2745)–2746 — placeholder lyric identity
- [src/main.js:2786](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2786)–2801 — async identity/lyric continuation
- [src/main.js:2825](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2825)–2830 — copied title before promise callback
- [src/main.js:1480](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1480)–1491 — default startup calls playSelectedWorld
- [src/main.js:1549](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1549)–1572 — playSelectedWorld calls confirmWorld
- [src/main.js:1741](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1741)–1757 — two-second wait
- [src/main.js:4295](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L4295)–4297 — Complete title
- [src/main.js:4850](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L4850)–4855 — export filename

**Root cause or limit of the claim:** Late lyric data lacks live adoption (M05). Separately, lastSongName is synchronously copied before a promise callback publishes ID3 identity, even when lookup is already resolved.

**Independent evidence and realistic impact**

- 3600 ms and 0 ms synthetic response cases both resolve tag title Tagged Audit Title, but Complete shows raw-filename. The 0 ms result disproves a network-delay-only root cause.
- M05 browser evidence demonstrates late runtime state omission and seek adoption.
- Original assertion that default one-world startup bypasses confirmWorld is false: it calls playSelectedWorld→confirmWorld;current main is byte-identical to Argon 85016b3.
- FETCH_TIMEOUT_MS is 4000,not 6000. Normal prompt:false path calls fetchLyricsCached, not the 8-rung prompt-only ladder.100% of cached-song late failure and~150 ms cache timing are not general guarantees.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/lyrics-browser.mjs` — Exit 0; Chromium 153, generated 12s WAV with ID3v1 tail; synthetic LRCLIB responses at 0 and 3600 ms; no pageerrors; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/lyrics-browser-results.json Limits: Actual served source; explicit legacy Range/Canvas renderer to bound cost. Functional state/UI check; not v2 visual acceptance or provider latency measurement.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Split local identity resolution from optional network lyrics. Use one authoritative current title resolver for Complete/export and update safely on metadata arrival. Add live lyrics adoption as M05;retain existing bounded startup wait instead of adding a redundant default-path wait.

**Tests required to establish resolution**

- Tagged/untagged local file, sourceMetadata/ID3 precedence, no-lyrics, immediate/late/cached/failing lyrics, short/long/stem andreplacement cases.
- Check Complete label and actual export filename input from same authoritative identity.

**Acceptance**

- Embedded title is used independently of lyric network response speed/preference.
- Same M05 live-state and stale-generation guarantees;ordinary playback remains nonblocking.

**Implementation and regression risk**

- Medium for live lyric scheduling, low for title accessor.
- Do not restore actor/constellation rendering or introduce another startup wait to fix this defect.

**Effort:** 0.75–2 days combined with M05;original 1–2h/low-risk estimate understates state-history coverage.

**Rollback:** Separate metadata/title fix from section-adoption changes;title can land safely first. Preserve sourceMetadata precedence during revert.

<a id="f-05"></a>

## F-05 — Illustrated-world repetition is real; flat/unshaded universal diagnosis and forced parallax rewrite overreach

**Disposition:** Requires further validation. **Severity:** Artistic opportunity; low objective ring/perspective candidates. **Priority:** P2 pilot; P3 isolated geometry corrections. **Confidence:** High source structure; medium visual cause/desired remedy.

[Original record](02-finding-matrix.md#original-f-05); packages [WP22](08-master-implementation-plan.md#wp22).

**Exact current implementation and consumers**

- [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7)
- [src/world/SilhouetteGenerator.js:693](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L693)
- [src/world/SilhouetteGenerator.js:704](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L704)
- [src/world/SilhouetteGenerator.js:729](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L729)
- [src/world/SilhouetteGenerator.js:863](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L863)
- [src/world/BiomeManager.js:7081](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L7081)
- [src/world/foundry/drawFoundry.js:121](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L121)
- [src/world/foundry/drawFoundry.js:164](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L164)
- [src/world/farside/drawFarside.js:39](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/farside/drawFarside.js#L39)
- [src/world/farside/drawFarside.js:49](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/farside/drawFarside.js#L49)
- [src/world/redline/drawRedline.js:165](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L165)
- [src/world/redline/drawRedline.js:182](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/redline/drawRedline.js#L182)
- [src/world/understory/drawUnderstory.js:142](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/understory/drawUnderstory.js#L142)

**Root cause or limit of the claim:** There are reusable static strips and some screen-space shapes; their presence does not establish defective projection. Far Side rear-only rings are a specific geometric lead, while broader parallax/stylization choices need pilot evidence.

**Independent evidence and realistic impact**

- All seven worlds share tiled silhouette mechanics, but drawStaticStrip immediately calls live ridge-volume shading; hanging ceilings have their own shaded volume, world-specific rims vary, and City has windows. A flat bake is not an unshaded final scene. Paths src/world/painters/*.js in the report do not match actual module paths.
- Signature motifs and some fixed screen-x placements are present; the Foundry code explicitly anchors assemblies to the ground transform, so fixed screen space is not by itself proof of floating or broken perspective. Understory uses moving worldX tree indexing; it is not wholly screen-locked.
- The Far Side ring is drawn only behind the disc; its shading includes a radial limb-darkening gradient, contrary to an entirely unshaded primitive characterization. A physically continuous ring can be improved with a front arc if that is intended.
- Fresh q0 captures confirm repeated vocabulary and broad forms, not a universal requirement for realism or zero screen-fixed foreground props.

**Validation actually performed**

- Current source callgraph inspection
- Fresh Foundry/Understory/Far Side images from parent all-world capture

**Limits**

- No camera-space error isolated for all 7 worlds; no owner rejection of illustrated style.

**Recommended correction or experiment**

- Fold art direction into M22 and split concrete ring occlusion/road-coordinate candidates from general style critiques. Establish camera/world ownership before moving every signature with worldX.

**Tests required to establish resolution**

- Current all-world still/clip baselines; road/reflector travel against intended camera direction; front/back ring layer probe; planted contact through zoom, pan and transitions.

**Acceptance**

- Chosen world remains legible and distinct; geometric candidate fixes have explicit intended projection and preserve music cues. No blanket criterion of zero screen-fixed objects.

**Implementation and regression risk**

- Claimed low regression risk is not justified by a read-allowlist contract test. Parallax rewrites change composition and motion accessibility.

**Effort:** 1–3 days for selected-world pilot; 7-world redesign is a larger project.

**Rollback:** Revert individual painter pilot or geometry commit; retain old composition until paired evidence is reviewed.

<a id="f-06"></a>

## F-06 — Range hybrid composition is deliberate; daytime cloud shadows are absent, but cutoff cause and full rewrite need proof

**Disposition:** Requires further validation. **Severity:** Artistic/architectural opportunity. **Priority:** P2 diagnostic pilot. **Confidence:** High architecture/gates; low claimed causal attribution.

[Original record](02-finding-matrix.md#original-f-06); packages [WP22](08-master-implementation-plan.md#wp22).

**Exact current implementation and consumers**

- [src/world/BiomeManager.js:2787](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L2787)
- [src/world/BiomeManager.js:2946](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L2946)
- [src/world/BiomeManager.js:5464](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L5464)
- [src/world/alpine/RangeSkyComposition.js:49](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeSkyComposition.js#L49)
- [src/world/alpine/RangeSkyComposition.js:77](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeSkyComposition.js#L77)
- [src/world/alpine/RangeSkyComposition.js:96](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeSkyComposition.js#L96)
- [src/world/alpine/RangeSkyComposition.js:136](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeSkyComposition.js#L136)
- [src/world/alpine/RangeScene.js:1378](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1378)
- [src/world/alpine/TerrainMesh.js:154](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMesh.js#L154)

**Root cause or limit of the claim:** The hybrid scenic/Canvas pipeline is real. The alleged cutoff cause and whole-sky replacement benefit are not localized; current sun/camera/sky mappings and reflections must be traced per pass.

**Independent evidence and realistic impact**

- Canvas sky/cloud/aurora and WebGL terrain partitions do interleave; daylight cloud-to-terrain occlusion is intentionally absent because _setCloudUniforms admits only moon. That is an enhancement candidate, not evidence of a broken universal lighting contract.
- Camera integration is already present: cloud banks accept panX/panY; skyTurn derives pose-relative direction; tour celestial bodies use world directions and perspective projection. The report statement that the whole sky fails to share camera projection is too broad.
- A horizontal lake/ocean/reflection boundary in historical screenshots does not locate the finite DEM box edge. Exact view/camera/depth/water/pass attribution is missing. Cited evidence paths use docs/superpowers/plans/evidence, while files reside under docs/evidence/range-v2.
- The current Teton assets are not universally 385x385. Current contrast 12 s shows a dark reflective lake scene; it does not isolate outer-edge termination. A generic fade could conceal valid shore/water geometry.

**Validation actually performed**

- Current source and historical source inspection

**Limits**

- No physical GPU timing, process-memory peak, owner artistic acceptance or new production incident measurement.

**Recommended correction or experiment**

- Add diagnostic captures for depth, water mask, DEM perimeter and crest-light pass first. Treat solar cloud projection as a bounded lighting experiment using existing pose/occluder definitions.
- Only consider sky migration if measured/artistic evidence shows a benefit worth preserving all existing scenic/ground/music contracts.

**Tests required to establish resolution**

- Teton/Jackson Lake and Tombstone matched current snapshots, turn/tilt/zoom, day/night, water/no-water, travel; pass ablation for alleged band.
- Solar/lunar occluder projection comparison, continuous cloud motion, weather and reduced motion.

**Acceptance**

- Confirmed boundary root cause eliminated without hiding water/contact; cloud shadows align with displayed clouds and chosen lighting style; GPU and memory targets remain met.

**Implementation and regression risk**

- A full sky/renderer port is high integration risk: projection, exposure, alpha, reflection feedback and between-band effects. Four-hour/2–3-day estimates and low-medium risk are unsupported.

**Effort:** 1–2 days diagnosis; 1–3 days bounded pilot; full migration separately estimated.

**Rollback:** Ship any confirmed boundary or shadow change independently; retain hybrid baseline and revert each pilot if projection/exposure fails.

<a id="f-07"></a>

## F-07 — Forest/tour limitations remain, but stand-mask, terrain-resolution and timing claims are inaccurate

**Disposition:** Requires further validation. **Severity:** Visual opportunity and intentional budget limits. **Priority:** P2 measured pilot. **Confidence:** High source facts; visual severity and cost unmeasured.

[Original record](02-finding-matrix.md#original-f-07); packages [WP22](08-master-implementation-plan.md#wp22).

**Exact current implementation and consumers**

- [src/world/alpine/ForestCover.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L20)
- [src/world/alpine/ForestCover.js:66](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L66)
- [src/world/alpine/ForestCover.js:79](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L79)
- [src/world/alpine/ForestCover.js:224](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L224)
- [src/world/alpine/ForestGL.js:134](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L134)
- [src/world/alpine/RangeScene.js:693](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L693)
- [src/world/alpine/RangeScene.js:704](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L704)
- [src/world/alpine/TerrainMaterial.js:519](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMaterial.js#L519)
- [src/world/alpine/TerrainMaterial.js:530](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainMaterial.js#L530)
- [src/world/alpine/TerrainOcclusion.js:17](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainOcclusion.js#L17)
- [src/world/alpine/TerrainOcclusion.js:49](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainOcclusion.js#L49)
- [src/world/alpine/RangeRenderPolicy.js:78](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeRenderPolicy.js#L78)
- [src/assets/range/v2/terrain/teton-range-tour.terrain.json:105](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/assets/range/v2/terrain/teton-range-tour.terrain.json#L105)
- [docs/teton-tour-validation.md:127](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/teton-tour-validation.md#L127)

**Root cause or limit of the claim:** Existing jittered placement/terrain masks and near/far LOD have deliberate limits. Several cited masks, resolutions and timing claims are inaccurate; additional habitat, overhead support and tour lighting need controlled measurements.

**Independent evidence and realistic impact**

- 13m jittered lattice with independent density acceptance is real, but treeline/floor have 90 m stand breakup, slope/water constraints and variable low-vigor krummholz species/shape. Claim of no timberline variation is false. No standNoise or chute identifiers exist in alpine TerrainMaterial at 85016b3 or current; their alleged CPU/shader mismatch is not established. ridgeview does have a separate chute landcover model.
- Tour horizonCost=0 is explicit; no baked inter-terrain direct-light occlusion on tour. Current bake has 8 azimuths, not 4. Actual tour grid 2401x3801 at 20m; a desktop bake would be 162x256x8=331,776 nominal bytes, excluding retained/upload/staging ownership. Its default 28 ray samples imply millions of height samples; <40 ms has no measurement here.
- Billboards still zero toCam.y and have no overhead top cap in this snapshot. Nearby trees already use species-family/variant branch-spray geometry and two LODs; earlier cone-only criticism is obsolete. High-angle artifact needs matched mesh/card footage.
- Tour surface normals sample 40 m desktop / 80 m mobile, independently of near geometry 20 m and window LOD. Sampling stride does not itself coarsen silhouette vertices. Current MSAA policy q0/1=4x, q2=2x, q3+=0 on supported desktop; DPR alone is not a policy gate. These facts also held at Argon baseline for several claims.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Separate three experiments: measured horizon bake/admission; shared deterministic habitat/stand masks; high-pitch billboard support. Preserve IDs, 35m tour cap, ring handoffs and far-dot/CPU parity.
- Inspect previously authored forest changes for reusable pieces, but evaluate against current #446 branch-spray implementation. Parent verified that PR 445 merged into codex/naturalistic-forest-phase 5, while its phase 6 commit is not an ancestor of this main snapshot; the overhead work is not active here.

**Tests required to establish resolution**

- Real tour horizon bake cost/cancellation, output ownership, low-angle sun/day/night windows; CPU/GLSL habitat parity incl far dots; window-boundary and keep-subset determinism.
- Orthographic/perspective high-pitch trees with slope/overlap, mesh-to-board handoff, fixed-size coverage and tone, continuous flicker on hardware.

**Acceptance**

- Owner-approved targeted visual gain with stable identity/coverage, honest staging budget and measured CPU/GPU costs. Tour shadow enables only after global terrain data and startup budget are validated.

**Implementation and regression risk**

- Changing placement can break far-forest parity and accepted identity; naive horizon startup adds millions of samples; pitch compensation can widen/smooth crowns differently from mesh. Estimated 3–4h and low risk understate scope.

**Effort:** 1–3 days per bounded experiment plus artistic/device review.

**Rollback:** Independent flags/commits per experiment; revert masks, shadow enablement or billboard projection separately with baseline fixtures retained.

<a id="f-08"></a>

## F-08 — Highlight reel still checks three retired performer event paths

**Disposition:** Confirmed unresolved. **Severity:** Low. **Priority:** P3. **Confidence:** High for unreachable trigger conditions; perceived highlight quality unmeasured.

[Original record](02-finding-matrix.md#original-f-08); packages [WP23](08-master-implementation-plan.md#wp23).

**Exact current implementation and consumers**

- [src/render/Renderer.js:571](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L571)–580 — five reel.notify calls
- [src/render/HighlightReel.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/HighlightReel.js#L1)–42 — 8-frame edge-trigger reel with 5s gap
- [src/sim/Simulation.js:86](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/sim/Simulation.js#L86)–166 — landscape simulation owners
- [src/world/LandscapePresentation.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L1)–3 — intentional no performers
- [docs/superpowers/plans/2026-09-30-landscape-performance.md:15](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/superpowers/plans/2026-09-30-landscape-performance.md#L15)–23 — owner-requested actor retirement

**Root cause or limit of the claim:** Three supplemental highlight predicates still read retired performer properties. Drop/finale captures remain reachable; the quoted salience implementation is absent.

**Independent evidence and realistic impact**

- Instantiated current Simulation: midasus, broshi, skyVoyage, fever,_atlasDetonated all absent;highlightReel, hype, fracture present. Three production predicates false.
- Renderer still has drop and finale triggers, so reel is not completely broken.
- Argon excerpts claiming frameSalience, three Polaroids, sim.skyVoyage and frozen fever stub do not match Argon 85016b3 or current snapshot. HighlightReel has MAX_FRAMES8/MIN_GAP5000 ms.
- Current Renderer/Simulation/HighlightReel match Argon base;not a recent partial fix.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/semantic-probes.mjs` — Exit 0; instantiated current Simulation; missing actor/salience fields confirmed, actual sample PAD max 1920 ms, VISUAL_LEAD_MS=52; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/semantic-probes.json
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Replace obsolete predicates with a small explicit set of actual visible landscape events (admitted section/land moment, eligible drop/finale and optionally storm),or remove unsupported categories. Derive selection from immutable heard-time event evidence;retain capture cap/gap. Do not wire nonexistent sim.skyVoyage.

**Tests required to establish resolution**

- Integration test actual Renderer.notify inputs against real Simulation state, not only direct fake reel flags.
- No eligible events, short/quiet song, reduced-flash visibility, seek/backseek, replay/export, duplicate event edges, cap/gap and thumbnail memory.

**Acceptance**

- Every advertised category can be generated by a current visible runtime event;no capture label claims retired invisible activity.
- Human review of song/timestamp thumbnails establishes useful diversity;no fixed number of categories promised for songs that lack them.

**Implementation and regression risk**

- Low/medium: capturing invisible or repeated moments, using frame history instead of event history, or increasing retained canvas memory.

**Effort:** 0.5–1 day mapping/integration tests plus selected-song thumbnail review.

**Rollback:** Feature-flag or isolate new trigger mapping;revert to existing drop/finale triggers if selection quality regresses.

<a id="f-09"></a>

## F-09 — Range compositing has measurable candidates, but universal stalls, redundant-depth diagnosis and 35% gain are unproven

**Disposition:** Requires further validation. **Severity:** Potential performance issue; correctness constraints confirmed. **Priority:** P2 isolated profiling first. **Confidence:** High callgraph/count bounds; low unmeasured bottleneck/savings.

[Original record](02-finding-matrix.md#original-f-09); packages [WP21](08-master-implementation-plan.md#wp21).

**Exact current implementation and consumers**

- [src/world/alpine/RangeScene.js:380](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L380)
- [src/world/alpine/RangeScene.js:405](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L405)
- [src/world/alpine/RangeScene.js:452](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L452)
- [src/world/alpine/RangeScene.js:926](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L926)
- [src/world/alpine/RangeScene.js:1546](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1546)
- [src/world/alpine/RangeScene.js:1550](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1550)
- [src/world/alpine/RangeScene.js:1587](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1587)
- [src/world/alpine/RangeScene.js:1598](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1598)
- [src/world/alpine/RangePresentation.js:824](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangePresentation.js#L824)
- [src/world/alpine/RangePresentation.js:896](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangePresentation.js#L896)
- [src/world/alpine/RangePresentation.js:917](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangePresentation.js#L917)
- [src/world/BiomeManager.js:5563](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L5563)
- [src/world/alpine/TerrainOcclusion.js:158](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/TerrainOcclusion.js#L158)

**Root cause or limit of the claim:** Multiple compositing and depth partitions have distinct alpha, reflection and occlusion roles. Source shows candidate costs but neither the critical path nor net savings; proposed blanket depth reuse would break ownership of depth.

**Independent evidence and realistic impact**

- Three scenic partitions/copies exist. Backdrop upload is gated by context, waterMirror quality and a prepared mirror level; mirror is rendered once per frame/view/side and disappears at rung 4+. getImageData reads a 96x54 view-alpha mask up to 4 Hz, after two small copies. A Canvas drawImage is not proof of CPU readback on every browser; actual synchronization cost needs tracing.
- Actual seam compositor probe totals across three passes:6,94,105,51,28,6 blits at p=0,.2,.4,.6,.8,1. The 105 case is a valid interior upper scenario, not every transition frame; each source draw is clipped to a narrow span, so 105 full-frame bandwidth cost is not established.
- Depth invalidation is deliberate: layer 0 holds terrain/opaque core depth, layer 1 accumulates fractional crown color, layer 2 installs hard crown cuts for ink/actors/shafts. Reusing layer 2 depth for a later layer 1 would occlude rear color incorrectly. Travel has different per-pass nearer-band columns, so its depth also must reflect that ownership. Tests explicitly require 1 opaque prepass when no consumers, 3 rebuilds for ink/actors, 2 for solar-only.
- Current docs/teton-tour-validation.md does not contain 38.6–41.3 ms figures and explicitly says hardware frame time is unverified. Its historical software captures cannot attribute cost to compositing. The visibility-horizon texture is directional terrain-to-light occlusion, not the displayed camera skyline; substituting it directly is incorrect.
- RangeFrame freezeDeep and temporary uniforms exist; their measured contribution is unknown and immutable snapshot semantics support reproducible frame ownership.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Instrument submitted passes and GPU/disjoint timer queries plus presented intervals; isolate settled/travel, mirror, skyline, heat and preparation before redesign.
- Prototype travel blend in GPU only if dominant, preserving premultiplied additive alpha and late-arrival/partition ownership. Preserve opaque depth separately if profiling justifies reducing rebuilds; simply deleting depth.frame=-1 is rejected.
- CPU skyline projection must reproduce deformed rendered geometry, view/camera, LOD, travel and mask semantics. Do not replace with horizon texture or musical ridge polyline by name alone.

**Tests required to establish resolution**

- Single physical GPU session at 720p/1080p/4K and q0/2/6; cold/warm and settled/travel; CPU+GPU+presented timings with identical audible/camera windows.
- Overlapping fractional crowns with ink/actors/shafts; MSAA ownership seams; no hidden nearer-band holes during travel; mirror/backdrop feedback and storm/rain.

**Acceptance**

- Retain image and musical parity while measured per-pass/presented cost improves reproducibly. Choose gain gate from baseline distributions; no promised 35% target without measurement.

**Implementation and regression risk**

- GPU blend needs target/source lifetime management; removing rebuilds breaks coverage; unified scene can misorder 2D interleaving and reflections. Source call counts are not GPU time.

**Effort:** 1–2 days instrumentation; 1–3 days per validated optimization; renderer consolidation separately designed.

**Rollback:** Keep existing per-partition path as controlled baseline/fallback; revert each ablation if coverage/occlusion/alpha or physical timing regresses.

<a id="f-10"></a>

## F-10 — Universal non-alpine strip-slicing counts are incorrect; remaining allocation hypotheses need profiles

**Disposition:** Incorrect. **Severity:** Unmeasured performance hypothesis. **Priority:** P2 profiling; no blanket rewrite. **Confidence:** High callgraph disproof.

[Original record](02-finding-matrix.md#original-f-10); packages [WP21](08-master-implementation-plan.md#wp21).

**Exact current implementation and consumers**

- [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7)
- [src/world/SilhouetteGenerator.js:837](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L837)
- [src/world/SilhouetteGenerator.js:863](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/SilhouetteGenerator.js#L863)
- [src/world/BiomeManager.js:6414](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L6414)
- [src/world/BiomeManager.js:6549](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L6549)
- [src/world/BiomeManager.js:6554](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L6554)
- [src/world/BiomeManager.js:7025](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L7025)
- [src/world/BiomeManager.js:7081](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L7081)
- [src/world/BiomeManager.js:4898](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L4898)
- [src/world/BiomeManager.js:4963](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L4963)
- [src/world/BiomeManager.js:4999](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L4999)
- [src/world/WaveField.js:90](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WaveField.js#L90)

**Root cause or limit of the claim:** The audit attributes the legacy alpine dancing-strip implementation to all seven illustrated painters, which actually use static tiled blits. Remaining allocation/GC claims need profiles.

**Independent evidence and realistic impact**

- All seven illustrated-world draw modules import/call drawStaticStrip, which uses whole tiled-strip blits and static shading geometry. Actual helper at 1472-wide viewport and 2048-wide strip issues 1–2 blits per layer (4–8 for four layers), not 368 per layer. Shading/signatures add work but not the claimed dancing-strip path.
- _drawDancingStrip is an active legacy alpine path; per-column cost there is legitimate to investigate. _crestPoints has a per-frame geometry cache for dancing callers. Static ridge geometry still allocates projected points, and ridge shading can allocate paths/gradients/peak candidates depending on quality/geometry.
- Ocean code uses N=48 (49 samples), variable row budget, alpha skipping, quality/contour gates and inland/world draw reachability, not a universal 28x65 loop in every world. Therefore 43,680 trig evaluations is not an established current per-frame count.
- No allocation profile or GC/frame-time correlation demonstrates 70% heap reduction potential. Peak prominence and shading can depend on current deformation/camera/viewport; blindly caching forever at bake time changes behavior.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Keep residual hotspots as named hypotheses. Profile legacy alpine separately from static illustrated worlds. Reuse buffers or cache stable topology only after measuring hot paths and defining invalidation keys.

**Tests required to establish resolution**

- Profile per-world active passes and true blit/gradient/allocation counts under quiet, dense, travel and quality; align long-task/GC pauses with presented-frame misses.
- Any cache must vary with geometry, scroll, viewport, light, section/energy deformation, seek and preference inputs as relevant; wave approximations require temporal/spectral comparison.

**Acceptance**

- Evidence identifies dominant cost and a scoped optimization reduces it without losing geometry/music determinism. No arbitrary 70% quota.

**Implementation and regression risk**

- Static geometry reuse can anchor lighting incorrectly; reducing wave components changes authored spectrum. Existing scalar/unit tests alone do not prove visual parity.

**Effort:** 0.5–1 day profiling per representative mode; 1–2 days for justified scoped optimization.

**Rollback:** Revert individual caching/buffer changes on source-pose/audio mismatch; retain uncached diagnostic path for A/B.

<a id="f-11"></a>

## F-11 — Legacy travel/relief/bake canvases are untracked and not explicitly retired; cumulative leak is unproved

**Disposition:** Confirmed unresolved. **Severity:** Medium accounting/cleanup defect. **Priority:** P2. **Confidence:** High methods; low cumulative-leak inference.

[Original record](02-finding-matrix.md#original-f-11); packages [WP02](08-master-implementation-plan.md#wp02).

**Exact current implementation and consumers**

- [src/world/BiomeManager.js:982](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L982)
- [src/world/BiomeManager.js:1802](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L1802)
- [src/world/BiomeManager.js:1811](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L1811)
- [src/world/BiomeManager.js:5813](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L5813)
- [src/world/BiomeManager.js:5917](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L5917)
- [src/world/BiomeManager.js:6060](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L6060)
- [src/world/BiomeManager.js:7739](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L7739)
- [src/sim/Simulation.js:285](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/sim/Simulation.js#L285)
- [src/main.js:1179](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1179)

**Root cause or limit of the claim:** Legacy transition, relief and unpublished bake surfaces are outside the new Canvas residency owner contract and are not explicitly retired. Reused bounded slots do not establish cumulative leaked references.

**Independent evidence and realistic impact**

- dispose still only unsubscribes, clears published strips and releases crest/skyline buffers. It neither cancels unpublished _bakeJob nor zeros travel/relief surfaces. These owners are absent from shared residency.
- Actual methods with fake Canvas dimensions: 100 same-size travel acquisition cycles reuse 3 slots; adding relief pair and unpublished bake makes 6 canvas objects. dispose leaves nominal 103,275,520 bytes (98.49 MiB) of dimensions in this 4K scenario while ledger is 0. This is allocation arithmetic on stubs, not browser memory.
- Each instance retains bounded A/B/mix and relief slots; resizing replaces references; main drops old sim after dispose. Missing dimension reset does not prove cumulative retained objects or RSS growth across songs. A GC/retainer trace is needed for that stronger claim.
- Report estimates conflict: three 3840x2160 RGBA surfaces are 99,532,800 bytes (94.92 MiB) before any overscan; overscan needs explicit width/height and should not be silently mixed with nominal 4K.

**Validation actually performed**

- /tmp/node-v24.10.0-linux-x64/bin/node graphics/probe.mjs: exit 0; assertions passed; graphics/probe-results.json
- /tmp/node-v24.10.0-linux-x64/bin/node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js: 111 passed, 0 failed, 0 skipped; graphics/targeted-tests.log

**Limits**

- Node probes use actual methods with modeled owners/fake Canvas objects; no GPU rendering, physical backing memory, or runtime cost is measured.

**Recommended correction or experiment**

- Account these surfaces and pending bake high-water; call _cancelBake and explicitly release/zero owned scratch on dispose. Decide idle travel-cache policy from reuse/memory data, rather than force deallocation after every transition.

**Tests required to establish resolution**

- Method owner/dimension tests for dispose and denied allocations; repeated actual song/viewport/transition cycles with heap-retainer and process-memory samples after settling/GC where available.
- Ensure no active composite or bake is invalidated and no fresh allocations recur every frame after release.

**Acceptance**

- Ledger represents active scratch; disposed instance retains no large owned Canvas dimensions or unpublished bake; repeated real cycles plateau within documented cache policy.

**Implementation and regression risk**

- Risk is not none: premature release invalidates painting, post-transition release can cause repeat allocation/upload hitches; accounting alters admission.

**Effort:** 0.5–1 day owner/cleanup implementation plus memory-cycle validation.

**Rollback:** Revert each owner release policy independently if transition/cancel correctness or churn regresses; preserve explicit dispose cleanup.

<a id="f-12"></a>

## F-12 — Terrain compressed and whole-manifest goldens depend on compressor bytes

**Disposition:** Confirmed unresolved. **Severity:** Low tooling portability hazard. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-12); packages [WP19](08-master-implementation-plan.md#wp19).

**Exact current implementation and consumers**

- [test/tourTerrainPackage.test.mjs:136](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/tourTerrainPackage.test.mjs#L136)–142 — Actual test uses bakeTerrain and compressed/whole-manifest golden hashes.
- [tools/lib/terrain-bake.mjs:754](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/lib/terrain-bake.mjs#L754)–758 — Actual compressor normalizes mtime and OS header byte.
- [tools/lib/terrain-bake.mjs:804](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/lib/terrain-bake.mjs#L804)–807 — Manifest includes compressed and decoded size/hash fields.

**Current assessment:** The test really hardcodes compressed gzip and entire-manifest hashes. Both stock Node 24.10 and 24.21 pass, so it is not a current CI failure. Independently recompressing the exact current decoded fixture with local stock Python zlib 1.3.1, level 9, mtime 0 and OS byte 255 yields a different compressed hash while decoding byte-identically. This validates compressor-dependent brittleness. The original quoted code, helper path and full hashes do not match its claimed SHA; canonical OS/mtime normalization is already present.

**Root cause or limit of the claim:** Compressed-byte and whole-manifest goldens encode compressor-dependent bytes even though canonical headers and decoded semantics agree. Current supported Node runs pass; the issue is contract portability.

**Independent evidence and realistic impact**

- Second stock Node runtime: focused golden test 1/1 passes. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/gzip-node24.21.log)
- Node 24.10 exact fixture decoded SHA 5de6e16059c87ce0f1ece10396f8d5d75a8e434e68a517c030db513f5a169c2b; compressed SHA 379c2a29503ca05803d8bb53dfbe60b0f0e26e64c15a17042680500b18c91595. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/hash-and-key-probe.json)
- Python zlib 1.3.1 produces 34543b5e326bdcc28c7ef494c2af19b13ea3d9a28c15b8f4c635f93f75c4b37b, same decoded bytes and canonical gzip header. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/gzip-portability.json)
- At 85016b3 the quoted tools/terrain/bake-range-package.mjs does not exist; real test body differs. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Component dispositions**

- claim: Compressed-byte golden depends on compressor output; status: Confirmed unresolved
- claim: Current Node 24 configured test fails; status: Incorrect
- claim: Original quoted code/path/full hashes match 85016b3; status: Incorrect
- claim: Failure across supported native OS/Node matrix; status: Requires further validation

**Validation actually performed**

- `/tmp/node-v24.21.0-linux-x64/bin/node --test --test-name-pattern="default rail bake" test/tourTerrainPackage.test.mjs` — 1 test, 1 pass, 0 fail.
- `node tooling/hash-probe.mjs plus Python canonical gzip comparison` — Different compressed hashes; identical decompressed bytes.

**Limits**

- Python is an alternate local zlib producer, not proof that every supported stock Node build fails.
- No macOS/Windows Node matrix was run.

**Recommended correction or experiment**

- Choose whether compressor bytes are intentionally a pinned toolchain contract. If not, assert decoded-content/schema golden data and validate that the compressed hash matches the bytes actually emitted and decompresses correctly.
- Canonicalize or exclude compressed byteLength/sha 256 before asserting a semantic manifest golden, otherwise the second full-manifest hash retains the same portability defect.
- If exact bytes are a release requirement, pin and record the compressor build rather than claiming every OS/Node variant must match.

**Tests required to establish resolution**

- Run focused test/tourTerrainPackage.test.mjs under the supported toolchain(s).
- Exercise a second valid compressor output over the same decoded fixture; corrupt compressed and decoded payloads must still fail integrity checks.

**Acceptance**

- Semantic terrain regressions are caught while valid compressor variation is handled according to the declared contract.
- Manifest hashes remain self-consistent with emitted bytes; decoded golden remains stable.

**Implementation and regression risk**

- Dropping compressed integrity checks entirely would weaken artifact validation.
- Original proposal forgets the actual full-manifest golden and quotes a decoded hash absent from this source.

**Effort:** 1–3 hours including preserving semantic-manifest parity

**Rollback:** Revert only test contract changes; do not rewrite shipped terrain assets or their release manifests to satisfy an environment.

<a id="f-13"></a>

## F-13 — Root Node engines metadata does not state the already documented Node 24 policy

**Disposition:** Confirmed unresolved. **Severity:** Low developer-experience gap. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-13); packages [WP19](08-master-implementation-plan.md#wp19).

**Exact current implementation and consumers**

- [package.json:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/package.json#L1)–53 — Root package has no engines and includes modern locked tooling dependencies.
- [Readme.md:13](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L13)–19 — Node 24 is already documented.
- [.github/actions/setup/action.yml:17](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/.github/actions/setup/action.yml#L17)–24 — CI explicitly installs Node 24 and locked root dependencies.
- [ridgeview/package.json:19](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/package.json#L19)–21 — Separate sub-app says >=20.
- [test/rendererDrawables.test.js:260](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/rendererDrawables.test.js#L260)–264 — Root test uses fs.globSync.
- [test/stageSite.test.mjs:62](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/stageSite.test.mjs#L62)–68 — Fixture imports JS outside the root package scope through verification.
- [test/terrainBuilder.test.mjs:18](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/terrainBuilder.test.mjs#L18)–38 — Copied build/import fixtures use Node module detection.

**Current assessment:** Root package.json lacks an engines field, while README and the shared CI setup already explicitly say Node 24. Ridgeview independently declares >=20. The root globSync and temporary .js-module tests rely on modern Node behavior, but the archive did not establish the precise >=22.12 minimum across the declared dependency tree; its ci.yml path does not exist. The actionable gap is machine-readable root runtime consistency, not a need to retrofit the app to Node 18/20.

**Root cause or limit of the claim:** Root package metadata omits engines while README and CI already select Node 24. Exact older minimum-version and compatibility claims are unverified.

**Independent evidence and realistic impact**

- Both audit SHAs already document/use the actual package metadata; .github/workflows/ci.yml is absent. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)
- Second modern runtime works for focused tooling case; broader Node 18/20 claims not rerun. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/gzip-node24.21.log)

**Component dispositions**

- claim: Root machine-readable engines requirement absent; status: Confirmed unresolved
- claim: Node version is undocumented; status: Incorrect
- claim: Precise >=22.12 minimum and native Node 20 failure count established; status: Requires further validation

**Validation actually performed**

- Source/history inspection at the target plus the shared baseline described in document 09.

**Limits**

- No native Node 18/20 root suite was run here; parent executed full root under Node 24.10.
- Node shims in the original audit cannot prove a Node 24 runtime result.

**Recommended correction or experiment**

- Declare a root supported Node engine consistent with the project-supported Node 24 policy, and align contributor/CI runtime selection.
- If older Node support is wanted, treat it as explicit compatibility work: audit dependency engines, replace unsupported helpers and put package type metadata in temporary fixture roots; then run that actual runtime matrix.

**Tests required to establish resolution**

- Check package/lock metadata consistency and root npm ci/test/lint under the declared supported runtime.
- A compatibility matrix is required before advertising Node 20/22 support; shims are not equivalent to those native runtimes.

**Acceptance**

- README, package metadata and CI specify a coherent supported runtime.
- Unsupported runtime messages are understandable; existing Node 24 behavior remains green.

**Implementation and regression risk**

- A new engines declaration changes installation warnings/tooling expectations.
- Lowering support without testing dependency and test-fixture behavior would create a false promise.

**Effort:** 1–2 hours for metadata/docs; separate compatibility scope if required

**Rollback:** Revert engine metadata if needed; do not change application APIs just to satisfy an unrequested old-runtime target.

<a id="f-14"></a>

## F-14 — Root Playwright is declared; pure CLI-helper extraction is optional

**Disposition:** Incorrect. **Severity:** None for claimed missing dependency; Low optional modularity work. **Priority:** P3. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-14); packages [WP19](08-master-implementation-plan.md#wp19).

**Exact current implementation and consumers**

- [package.json:45](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/package.json#L45)–52 — Root Playwright is explicitly declared with esbuild/Three/ESLint.
- [.github/actions/setup/action.yml:22](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/.github/actions/setup/action.yml#L22)–28 — npm ci installs deps; browser installation is separate and conditional.
- [tools/forest-closeup-smoke.mjs:6](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/forest-closeup-smoke.mjs#L6)–20 — Actual helper/CLI path statically imports Playwright.
- [tools/range-landscape-smoke.mjs:2](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/range-landscape-smoke.mjs#L2)–10 — Actual landscape harness statically imports Playwright.
- [test/forestCloseup.test.mjs:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/forestCloseup.test.mjs#L1)–7 — Actual unit import target.
- [test/landscapeEvidence.test.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/landscapeEvidence.test.js#L1)–5 — Actual pure library and CLI imports.

**Current assessment:** The missing-root-Playwright/clean-npm-ci failure claim is false at the claimed 85016b3 and at current main: root devDependencies include playwright ^1.63.0 and lockfile installation is the CI setup path. The cited tools/forest-closeup.mjs and tools/landscape-evidence.mjs do not exist at that SHA. Real counterparts forest-closeup-smoke.mjs and range-landscape-smoke.mjs do import Playwright at top level, so isolating pure helpers is optional modularity improvement, not a broken configured install.

**Root cause or limit of the claim:** No missing-dependency defect: root Playwright was already declared at the stated audit commit. Top-level helper imports are an optional modularity concern.

**Independent evidence and realistic impact**

- git show at both 85016b3 and current proves root Playwright exists and the cited paths do not. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Component dispositions**

- claim: Root Playwright dependency absent at 85016b3; status: Incorrect
- claim: Helper imports transitively require Playwright; status: Confirmed unresolved; scope: Optional modularity; installed dependency is part of configured environment

**Validation actually performed**

- Source/history inspection at the target plus the shared baseline described in document 09.

**Recommended correction or experiment**

- Correct the audit record; do not add a dependency that is already declared.
- If dependency-free helper imports are a project goal, move pure helpers into existing tools/lib modules or lazy-load browser dependencies inside runners, including transitive harness imports.

**Tests required to establish resolution**

- Configured npm ci and relevant helper tests must pass.
- Only if pursuing standalone no-dependency helpers: import them from a genuinely isolated no-node_modules fixture and verify no browser launch occurs.

**Acceptance**

- No current missing-dependency defect is claimed.
- Optional helper extraction preserves CLI behavior and existing pure helper contracts.

**Implementation and regression risk**

- Moving one import alone may leave transitive Playwright imports.
- Dependency-free operation is not currently a supported clean root-install premise.

**Effort:** No corrective implementation required for the false claim; 2–4 hours optional helper modularity

**Rollback:** Revert any optional helper extraction independently; keep declared Playwright dependency for browser harnesses.

<a id="f-15"></a>

## F-15 — Large session/biome owners and an explicit lint baseline create bounded maintenance debt

**Disposition:** Confirmed unresolved. **Severity:** Medium maintainability risk. **Priority:** P2. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-15); packages [WP20](08-master-implementation-plan.md#wp20).

**Exact current implementation and consumers**

- [src/main.js:173](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L173)–178 — Entry policy is one example of the large session owner.
- [src/main.js:3242](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L3242)–3279 — Sample/session orchestration in same owner.
- [src/world/BiomeManager.js:2142](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L2142)–2146 — Large manager combines update and scenic concerns; complete line count retained in evidence.
- [eslint.config.js:12](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/eslint.config.js#L12)–20 — Explicit countable debt baseline, not disabled lint rules.
- [eslint-suppressions.json:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/eslint-suppressions.json#L1)–218 — Current suppression ledger has 101 counts across 39 files.

**Current assessment:** Large stateful owners are real: current main.js has 5065 lines and BiomeManager.js 8616. The claimed suppression ledger is not accurate at Argon’s stated SHA: 101 recorded suppression counts across 39 files, not 73 across 40, spanning five rules and including tools/tests; current src-only count is 40. The baseline intentionally keeps new violations as errors. The sizes/counts support debt management, not a demonstrated runtime defect, arbitrary <2000-line cap or low-risk multi-day rewrite.

**Root cause or limit of the claim:** Large session and biome owners combine several state/lifecycle responsibilities. The explicit lint baseline is larger/differently distributed than reported and does not disable new violations.

**Independent evidence and realistic impact**

- Astra baseline 104 counts/41 files; Argon stated SHA and current 101/39; rules: unused 44, useless-assignment 37, control-regex 2, useless-escape 16, sparse-arrays 2. Source files carry 40 of current total counts. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Component dispositions**

- claim: Large main/BiomeManager owners concentrate change risk; status: Confirmed unresolved; scope: Maintainability evidence, not standalone runtime bug
- claim: 73 suppressions in 40 files, only no-unused/no-empty; status: Incorrect
- claim: Low-risk rewrite and under-2000-line limit establish correctness; status: Unsupported

**Validation actually performed**

- Source/history inspection at the target plus the shared baseline described in document 09.

**Recommended correction or experiment**

- Fix concrete lifecycle/adoption/policy bugs first, then extract a cohesive boundary whose invariants already have tests.
- Prune suppressions when related files are legitimately changed; retain the ledger until remaining entries are resolved instead of disabling rules or forcing cosmetic edits.
- Measure success by smaller ownership surfaces and preserved behavior, not a per-file line cap.

**Tests required to establish resolution**

- Run affected behavioral fixtures plus root/ridge/lint for each extraction.
- No additional or stale suppression counts; source runtime/browser paths preserve outputs, scheduling, cancellation and disposal.
- Visual extracts require matched actual playback evidence under AGENTS, not unit parity alone.

**Acceptance**

- Changed modules have explicit ownership and unchanged observable behavior.
- Lint debt decreases in verified areas and new violations still fail.

**Implementation and regression risk**

- Extracting main or BiomeManager has medium/high regression risk; unit count does not prove visual/audio equivalence.
- Bulk rename/move work obscures concrete fixes and can break dynamic imports.

**Effort:** 0.5–1 day for scope/debt inventory; each ownership extraction separately estimated, typically 1–3 days

**Rollback:** Use one boundary per commit/PR; revert independently with no bundled behavior change.

<a id="f-16"></a>

## F-16 — Two renderers exist, but byte-identical r183 duplicate-bundle premise is false

**Disposition:** Incorrect. **Severity:** Maintainability opportunity; no established high-impact defect. **Priority:** P3 evaluate shared primitives. **Confidence:** High file/hash/history proof.

[Original record](02-finding-matrix.md#original-f-16); packages [WP26](08-master-implementation-plan.md#wp26).

**Exact current implementation and consumers**

- [ridgeview/vendor/VERSION:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/vendor/VERSION#L1)
- [src/vendor/range/runtime.json:2](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vendor/range/runtime.json#L2)
- [src/vendor/range/three-range.module.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vendor/range/three-range.module.js#L1)
- [ridgeview/vendor/three.module.js:6](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/vendor/three.module.js#L6)
- [ridgeview/src/engine/Engine.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/Engine.js#L1)
- [ridgeview/src/engine/landcover.glsl.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/engine/landcover.glsl.js#L1)
- [src/world/alpine/RangeScene.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1)

**Root cause or limit of the claim:** Separate Range and Ridgeview renderers have different bundles and roles. The claimed identical r183 duplication is false; common math reuse is an optional experiment.

**Independent evidence and realistic impact**

- Both at Argon baseline 85016b3 and current 6c1a3d7, ridgeview/VERSION and Range runtime metadata say 0.186.1. Range is a 539,390-byte bundled subset; ridgeview renderer module is 662,772 bytes and imports a separate 1,458,113-byte core. Modules have distinct SHA256 hashes. Original two identical 1,303,750-byte r183 copies assertion is incorrect at its own cited baseline.
- Separate terrain/sky/tree/water stacks are real. Range integrates heard-time music, scenic partitions, travel, deterministic frames, budget/cancellation and Canvas composition; ridgeview has a different globe/HDR/tile architecture. Similar domain does not demonstrate interchangeable contracts or a runtime download of both entrypoints.
- Current alpine already incorporates richer materials, branch-spray forest, light visibility and sample-aware composition. A claim that no improvements are shared cannot substitute for component/history analysis.

**Validation actually performed**

- sha 256sum and wc for current modules
- git --git-dir=../history.git show 85016b3:<path> and 6c1a3d7:<path> via Python: same distinct hashes/sizes at both SHAs
- Metadata version inspection

**Limits**

- Repository duplication is not equivalent to downloading both stacks in one player session.

**Recommended correction or experiment**

- Inventory genuinely identical portable primitives and vendor build policy; share pure math or data contracts where it reduces verified maintenance. Treat landcover/micro-relief as scoped visual experiments, not automatic ports.
- Do not inflate Range to the full renderer dependency merely to reduce repository file count. Keep separate entrypoint/runtime budgets visible.

**Tests required to establish resolution**

- Vendor manifest/hash staging checks and actual entrypoint network imports; shared pure-function parity in both suites if a module is extracted; Range frame/camera/terrain coverage tests plus ridgeview tests.

**Acceptance**

- Any extraction reduces duplication while preserving separate runtime budgets and rendering contracts; visual ports pass their own baseline/device/owner gates.

**Implementation and regression risk**

- Cross-engine units, projection, terrain masks, LOD, shader uniforms and color domains differ; low regression risk and 2–3 days for broad integration are not substantiated.

**Effort:** 0.5–1 day inventory; scoped primitives 1–2 days; full renderer convergence separately designed.

**Rollback:** Revert shared extraction independently and preserve two working entrypoints; vendor upgrade/dedup separately reversible.

<a id="f-17"></a>

## F-17 — Range terrain suppresses continuous deformation by explicit artistic policy

**Disposition:** Intentional behavior. **Severity:** No defect established. **Priority:** Future/P3. **Confidence:** High for intentional geometry contract; no evidence for 85–90% or perceived under-reactivity.

[Original record](02-finding-matrix.md#original-f-17); packages [WP24](08-master-implementation-plan.md#wp24).

**Exact current implementation and consumers**

- [src/world/alpine/RangeFrame.js:153](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeFrame.js#L153)–220 — owner request and landMotion
- [src/world/alpine/RangeFrame.js:366](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeFrame.js#L366)–377 — retained source channels then land motion
- [src/world/alpine/RangeScene.js:427](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L427) — kick/groove water response
- [src/world/alpine/RangeScene.js:1235](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1235)–1245 — uniform deformation upload
- [src/world/alpine/RangeScene.js:1290](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L1290) — solar transmission
- [docs/range-v2-progress.md:222](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/range-v2-progress.md#L222)–227 — Big moments only decision
- [src/world/WorldMusic.js:16](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldMusic.js#L16)–31 — fixed causal trailing window

**Root cause or limit of the claim:** Section-gated land deformation follows the explicit Big moments only decision. Claims about the percentage of unresponsive time and whole-scene inactivity are unmeasured.

**Independent evidence and realistic impact**

- Direct numeric probe: strong source kick/melody/groove at a section middle gives terrain totalBoundM 0;at admitted change it is positive;same-label repeat 0;authored repeat positive.
- Current RangeFrame/doc bytes match both audit roots;source explicitly attributes the policy.
- 14s windows and zeroed kick/gesture/melody geometry are factual;85–90% of song duration is unsupported without a corpus. Whole scene static/only actor lights claim is overbroad:water and shared ridges/environment remain active;current frames publish no personal emitters.
- No baseline/candidate images with matching music were compared in this audit;no aesthetic deficiency established.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs` — Exit 0; direct module probes; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json Limits: Feature/sine fixtures and fake audio graph/Worker fault injection. No real-music accuracy, physical-device performance, or audible-tail claim.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Preserve Big moments only terrain. If desired as a later artistic pilot, route one bounded sustained/phrase signal into existing landscape light/atmosphere using current evidence contracts and static heard-time sampling. Measure current response first. Treat shader removal as measured optimization, not restoration;melody phase uniforms may share other use/tests.

**Tests required to establish resolution**

- Matched quiet/transition/peak audio+continuous images for a small holdout set;pause, seek/backseek, analysis-handoff, 30/60 fps/export at equal heard-time/evidence.
- Reduced-motion and reduced-flash independently;existing geometry bounds, silence behavior, geography and old section-history continuity.

**Acceptance**

- Owner accepts one more readable musical cue while land remains stable between admitted moments.
- No synthetic-test/per-pass-liveness result substituted for artistic or physical-GPU acceptance.

**Implementation and regression risk**

- Medium visual/design risk, not low just because geometry tests pass:glare, breathing at wrong cadence, conflated accessibility anduniformly pumping every feature.
- Argon proposed source.melody.activity is not an existing rangeMusicState field;define a correct raw musical contract rather than reading nonexistent fields or reduced-motion-scaled displacement as lighting.

**Effort:** 0.5–2 day bounded pilot only after baseline;3–4h claim does not include musical/visual evaluation.

**Rollback:** Keep optional mapping isolated with neutral defaults;restore original lighting mapping independently while preserving current terrain policy.

<a id="f-18"></a>

## F-18 — Claimed C4 pitch floor and absent harmonic scoring misidentify the actual tracker

**Disposition:** Incorrect. **Severity:** No defect as stated; lower-register limitation remains. **Priority:** P3 investigation. **Confidence:** High: source and generated signal reproduction contradict central claim.

[Original record](02-finding-matrix.md#original-f-18); packages [WP25](08-master-implementation-plan.md#wp25).

**Exact current implementation and consumers**

- [src/audio/AudioAdapter.js:170](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L170)–175 — pseudo-lane fallback range
- [src/audio/AudioAdapter.js:187](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L187)–197 — tracked pitch overrides pseudo pitch
- [src/audio/PitchTracker.js:127](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchTracker.js#L127)–135 — separate phase-safe channel FFTs
- [src/audio/PitchTracker.js:141](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchTracker.js#L141)–153 — maximum peak per semitone
- [src/audio/PitchTracker.js:218](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchTracker.js#L218)–275 — harmonic-series scoring;loMidi 52
- [test/pitchTracker.test.js:63](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/pitchTracker.test.js#L63)–76 — existing weak-fundamental A3 test

**Root cause or limit of the claim:** The report confuses pseudo-lane fallback bounds with the tracked melody estimator, which already searches MIDI 52–95 and scores harmonics. A lower-register corpus and correctly normalized packed FFT remain optional research.

**Independent evidence and realistic impact**

- PitchTracker/AudioAdapter byte-identical in Argon 85016b3/current;missing-harmonic-scoring claim was already incorrect at original base.
- Generated weak-fundamental tones 52..71 track their actual fundamental, including all 53..59.48..51 default to their second harmonic 60..63;explicit estimator loMidi 48 recovers 48..51 on these simple fixtures.
- Changing AudioAdapter pseudoLane pitchLo alone cannot change tracked estimator bounds. Low-register onset coverage also depends on bands 2..4 and polyphonic competition.
- Two-real packed FFT identity requires division by 2 for combined channel power;raw summed pair power is ~2x. Probe maximum relative Float32 error 8.87e-7 after proper normalization. No 1.8x orhalf-CPU speedup measured.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs` — Exit 0; direct module probes; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json Limits: Feature/sine fixtures and fake audio graph/Worker fault injection. No real-music accuracy, physical-device performance, or audible-tail claim.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Reject proposed fix as written. If lower-register melody matters, review actual estimator loMidi 52 and onset coverage on annotated sources before adjusting. Existing harmonic-series heuristic is not polyphonic transcription. Benchmark a separate packed-FFT prototype only if pitch FFT is significant in production traces;preserve exact channel-power normalization and anti-phase safety.

**Tests required to establish resolution**

- 48..95 fundamentals, loud harmonics, missing fundamentals, dyads/chords, noise, drums, phase-inverted/asymmetric stereo, mono/multichannel, cooperative cancellation and worker split boundaries.
- Octave-error/voicing/confidence metrics on held-out annotated recordings;actual browser whole-analysis timings and longest tasks for any optimization.

**Acceptance**

- No claimed regression until a current producer-to-output failure is demonstrated;synthetic 48..51 limitation labeled narrowly.
- Any packed FFT preserves pitch/chroma/brightness within documented numeric tolerance and measured end-to-end performance benefit;cache revision if outputs shift.

**Implementation and regression risk**

- Medium/high for changing source interpretation:subharmonic hallucination, bass contamination, phase cancellation, threshold changes andcached output drift.
- Per-semitone maximum aggregation is intentional;the original title cites overwrite/sub 100 Hz confusion without a corresponding reproduced defect.

**Effort:** 0.5–1 day profiling/prototype;1–3 days meaningful pitch-range evaluation and regression coverage, plus corpus acquisition.

**Rollback:** Keep algorithm and FFT changes separate;retain old estimator/FFT reference for A/B and revert independently. Bump analysis identity only for behavior changes.

<a id="f-19"></a>

## F-19 — Persisted-key and protected-route allegations are contradicted; host hardening needs scope

**Disposition:** Incorrect. **Severity:** Low for residual defense-in-depth opportunities. **Priority:** P3. **Confidence:** High unless a specific limitation below says otherwise.

[Original record](02-finding-matrix.md#original-f-19); packages [WP27](08-master-implementation-plan.md#wp27).

**Exact current implementation and consumers**

- [tools/serve.js:67](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L67)–83 — Protected bridge authorization checks origin or token.
- [tools/serve.js:153](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L153)–171 — Wildcard generic 404/preflight helper.
- [tools/serve.js:181](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L181)–193 — Soulseek branches before wildcard helper; helper is also visited for static paths.
- [tools/serve.js:296](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L296)–299 — Unauthorized protected routes return before handling.
- [src/vision/config.js:10](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vision/config.js#L10)–33 — No stored key restoration; legacy key removal.
- [src/main.js:2037](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2037)–2040 — VisionLoop receives safe reader and non-secret persistence callback.
- [src/vision/providers.js:58](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/vision/providers.js#L58)–64 — Explicit user-key direct-browser header.
- [index.html:74](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/index.html#L74)–80 — Inline onclick handlers would require migration/allowance under proposed strict script policy.

**Current assessment:** The security conclusion combines real hardening opportunities with false claims. Generic /api/unknown and static responses do emit wildcard CORS and local index/server supply no CSP; protected /api/soulseek routes branch before handleApi and reject foreign-origin unauthenticated requests with 401 and no CORS, both with and without an operator token. Vision keys are memory-only: readVisionConfig returns an empty key and persistVisionConfig removes legacy keys. This was already true at 85016b3, not a new fix. Direct-browser provider calls are explicit opt-in user-key behavior, not a bundled leaked credential.

**Root cause or limit of the claim:** Stored-key/auth-bypass premises contradict source and local protected-route tests. Public CORS/CSP are separate defense-in-depth opportunities requiring a real deployment threat model.

**Independent evidence and realistic impact**

- Foreign-origin /api/unknown OPTIONS 204/GET 404 and public src GET 200 carry *. Protected Soulseek GET/OPTIONS both return 401 with no ACAO in both no-token and synthetic-token processes. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/security-probe.json)
- Actual config helper returns empty key, removes synthetic legacy key and never persists supplied synthetic new key. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/hash-and-key-probe.json)
- Safe config helper is present at original Argon SHA; original src/main.js cited line block is actually library/export code. [Evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/static-provenance.json)

**Component dispositions**

- claim: Generic/public routes emit wildcard CORS; status: Confirmed unresolved; scope: Defense in depth, not protected-route bypass
- claim: Wildcard generic handler bypasses Soulseek auth/CORS; status: Incorrect
- claim: Vision API keys are persisted in local/session storage; status: Incorrect
- claim: Direct-browser provider calls use user keys; status: Intentional behavior
- claim: Local source index/server has no CSP; status: Confirmed unresolved; scope: Defense in depth
- claim: Deployed hosting has no CSP; status: Requires further validation

**Validation actually performed**

- `node tooling/security-probe.mjs` — Exit 0; 10 bounded local requests across two synthetic auth configurations.
- `node tooling/hash-probe.mjs` — Actual storage helpers restore no key, erase legacy key, persist no supplied key.

**Limits**

- No exploit or real credential exfiltration was demonstrated.
- Live deployment headers and private provider services were not queried.

**Recommended correction or experiment**

- Correct API-key persistence and auth-bypass claims. Keep keys in current memory-only flow; do not move them into sessionStorage as a supposed improvement.
- Optionally remove needless wildcard CORS from generic/public local routes, with separate origin-policy tests.
- If adding CSP, inventory worker/WASM/blob/media/connect/inline-handler needs and actual hosting headers, migrate inline handlers, then validate every supported loading/provider/export path. Do not paste the proposed one-line policy untested.

**Tests required to establish resolution**

- Use actual test/serve.test.js and test/credentialStorage.test.js, not nonexistent test/serveSecurity.test.js.
- Add generic-route versus protected-route foreign-origin/preflight assertions with and without configured tokens.
- CSP trial must cover local/URL/library/Plex/sample, worker analysis, Range, fonts and capture/export; preserve provider opt-in behavior without using real keys in test.

**Acceptance**

- Protected routes remain authenticated and unreadable cross-origin.
- No API secret is persisted; a tested CSP or explicit documented hosting limitation replaces conjecture.

**Implementation and regression risk**

- A restrictive CSP can break inline handlers, workers/WASM, blob media/export, or user-selected audio/provider origins.
- Source inspection cannot establish headers injected by deployed hosting.
- Original one-hour/low-risk CSP estimate is unsupported.

**Effort:** No key-storage fix needed; 1–3 hours CORS cleanup; CSP requires a separate tested scope

**Rollback:** Revert CORS/CSP changes independently if functional routes regress; never weaken bridge auth or re-enable key persistence.

<a id="f-20"></a>

## F-20 — Pitch features are object-heavy and resent to structure, but first worker result already transfers buffers

**Disposition:** Requires further validation. **Severity:** Low performance opportunity. **Priority:** P3. **Confidence:** High for transfer/copy topology; speedup/peak-memory value unmeasured.

[Original record](02-finding-matrix.md#original-f-20); packages [WP25](08-master-implementation-plan.md#wp25).

**Exact current implementation and consumers**

- [src/audio/PitchTracker.js:117](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchTracker.js#L117)–153 — one Float32Array60 per frame
- [src/audio/pitchWorker.js:10](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/pitchWorker.js#L10)–14 — existing result transfer list
- [src/audio/PitchWorkerClient.js:103](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchWorkerClient.js#L103)–111 — split result concatenation
- [src/audio/StructureWorkerClient.js:30](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/StructureWorkerClient.js#L30)–33 — full object sent without transfers
- [src/audio/StructureAnalyzer.js:694](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/StructureAnalyzer.js#L694)–700 — points capped but full pitch arrays retained
- [src/audio/AudioAdapter.js:281](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L281)–286 — physical RMS copies
- [src/audio/EnergyCurves.js:29](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/EnergyCurves.js#L29)–38 — extra endpoint frame

**Root cause or limit of the claim:** Pitch worker output already transfers ownership. Full pitch is subsequently cloned into the structure worker and RMS is copied; cost and safe replacement layout require measurement.

**Independent evidence and realistic impact**

- Actual current pitchWorker invoked with 1s silence:20 frames, 21 transferred buffers, all frames and brightness present in transfer list. This transfer code already exists in Argon 85016b3.
- Actual analyzeStructureOffThread postMessage gets one argument and contains all pitch frames;no transfer list. boundedStructureInput reducespointsMs only.
- Source-derived arithmetic at 44100 Hz:300s=6458 frames, 1549920 semitone bytes plus 25832 brightness bytes;1200s=25838 frames, 6201120 bytes plus 103352 brightness bytes. Object overhead and peak resident memory not measured.
- No browser structured-clone profile, allocation/GC trace, long-file peakmemory or end-to-end speedup measured.

**Validation actually performed**

- `/tmp/node-v24.10.0-linux-x64/bin/node /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs` — Exit 0; direct module probes; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json Limits: Feature/sine fixtures and fake audio graph/Worker fault injection. No real-music accuracy, physical-device performance, or audible-tail claim.
- `/tmp/node-v24.10.0-linux-x64/bin/node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js` — 185 pass, 0 fail, 0 skip; /home/aepler 315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log

**Recommended correction or experiment**

- Profile realistic long stereo/stem loads first. Small isolated improvement can replace callback copying with typed-arrayset plus last-value fill while preserving length. If clone cost matters, send bounded prepared structure features or use a carefully versioned flat pitch representation. Do not detach buffers still needed by fallback/main-thread consumers.

**Tests required to establish resolution**

- For performance-only layout/RMS changes, preserve pitch/chroma/brightness/structure decisions and RMS endpoint interpolation; allow explicitly bounded floating-point spectral error for a separate FFT optimization;mono/stereo, short/zero-length/fallback, worker split, abort/post failure/timeout andcache cold/warm.
- Browser stage timings, main-thread long tasks, clone/GC allocations andpeak memory on realistic durations/devices;repeat enough to distinguish noise.

**Acceptance**

- Measured improvement in the actual bottleneck with unchanged analysis behavior and no detached-buffer fallback failures.
- Do not call this a confirmed performance defect orpromise 1–2h/low-risk zero-copy rewrite before measurement.

**Implementation and regression risk**

- Medium for representation change:many consumers expectframes arrays, worker half-concatenation andfallback ownership;object-graph serialization remains even with transferredArrayBuffers.
- Full PCM/band/pitch-input copies can dominate memory;these 1.55 MB feature bytes do not establish anOOM or peakmemory problem.

**Effort:** 0.5–1 day profiling;fewhours forRMS copy;1–2 days flat/prepared-featureownership work and regression coverage if justified.

**Rollback:** Land RMS copy and feature-layout changes independently;keep compatible reference/fallback and revert representation without altering algorithm. No cache invalidation needed if outputs are bit-identical.
