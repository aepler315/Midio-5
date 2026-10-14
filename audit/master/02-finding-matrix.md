# Complete original-finding traceability matrix

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

Baseline: **6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89**. This register retains all **42** original identifiers. “Unresolved” includes correctness, lifecycle, maintenance and portability issues; it does not mean every row is a measured production failure. The categories apply to each finding's central claim; component qualifications are retained in [the detailed current assessment](03-verified-findings.md). Rows are not independent bug counts.

**25 confirmed unresolved + 3 partially resolved = 28 findings with valid outstanding work; 1 resolved; 0 unsupported as a whole; 5 incorrect; 2 intentional; 6 requiring further validation.** Incorrect findings can contain a valid narrower observation. Requires-validation rows retain explicit experiments, not presumed fixes. M05/F-04 and M21/F-02 share work.

Current locations below link to immutable target source. Original excerpts later in this document intentionally preserve the reports' historical locations and assertions; those locations are not silently relabeled as current code. “Verification” in an original excerpt often means a proposed test, not a test the author executed. Original execution claims appear under its evidence/validation narrative. Fresh execution is separately recorded in document 03 and document 09.

## Summary matrix

| ID / source and original title | Original severity / priority | Current status; severity; confidence | Current entry location | Relationships | Disposition |
|---|---|---|---|---|---|
| [M01](03-verified-findings.md#m01) — Residency eviction does not retire dependent owners | High under pressure; P1 | **Partial**; Medium under pressure; High for residual ownership/accounting gap; user incidence unmeasured | [src/world/alpine/RangeAssets.js:125](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeAssets.js#L125) | Complementary: F-11; Complementary: F-09 | P1; [WP01](08-master-implementation-plan.md#wp01) |
| [M02](03-verified-findings.md#m02) — M02 — Library patches can overwrite each other and report rolled-back writes as successful | Medium; P1 | **Unresolved**; Medium; High unless a specific limitation below says otherwise | [src/library/LibraryDB.js:75](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/LibraryDB.js#L75)–89 — Request completion differs from transaction completion; done already exists. | Unique primary finding; no equivalent in other audit | P1; [WP03](08-master-implementation-plan.md#wp03) |
| [M03](03-verified-findings.md#m03) — Reduced-motion/flash preferences are lost at two boundaries | Medium; P1 | **Partial**; Medium; High | [src/ui/Accessibility.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/ui/Accessibility.js#L20) | Complementary: F-17 | P1; [WP04](08-master-implementation-plan.md#wp04) |
| [M04](03-verified-findings.md#m04) — M04 — Global integer-period phase search moves the downbeat in long steady recordings | Medium; P1 | **Unresolved**; Medium; High for numerical failure; recording incidence and perceptual impact unmeasured | [src/audio/OnsetDetector.js:397](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/OnsetDetector.js#L397)–425 — estimateTempo fractional BPM but integer phase/downbeat comb | Complementary: F-17 | P1; [WP05](08-master-implementation-plan.md#wp05) |
| [M05](03-verified-findings.md#m05) — M05 — Lyrics arriving after startup are not adopted until reconstruction | Medium; P2 | **Unresolved**; Medium; High: current real-browser reproduction | [src/main.js:1741](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L1741)–1757 — bounded lyric startup wait | Equivalent: F-04 | P1; [WP06](08-master-implementation-plan.md#wp06) |
| [M06](03-verified-findings.md#m06) — M06 — Fingerprint work outlives selection cancellation and can hold loading indefinitely | Medium; P2 | **Unresolved**; Medium; High for absent lifecycle handling; actual silent-worker frequency unknown | [src/audio/FingerprintWorkerClient.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/FingerprintWorkerClient.js#L21)–33 — fingerprintBufferOffThread | Complementary: F-20 | P2; [WP07](08-master-implementation-plan.md#wp07) |
| [M07](03-verified-findings.md#m07) — M07 — Fallback synth has no stop-all implementation for the current sample path | Medium/low; P2 | **Unresolved**; Low–Medium; High for interface/graph scheduling; audible bleed untested | [src/audio/SimpleSynth.js:64](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/SimpleSynth.js#L64)–73 — plain tone stop schedule | Complementary: F-03 | P2; [WP08](08-master-implementation-plan.md#wp08), [WP18](08-master-implementation-plan.md#wp18) |
| [M08](03-verified-findings.md#m08) — M08 — Out-of-duration lyric stamps can create negative-duration sections | Low; P2 | **Unresolved**; Low; High: current numeric invariant reproduction | [src/lyrics/LyricsClient.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/lyrics/LyricsClient.js#L21)–51 — parseLrc | Complementary: F-04 | P2; [WP09](08-master-implementation-plan.md#wp09), [WP06](08-master-implementation-plan.md#wp06) |
| [M09](03-verified-findings.md#m09) — Shared graphics accounting omits active Canvas buffers and forest peaks | Medium; P2 | **Partial**; Medium; High for residual allocation order; physical net deficit unmeasured | [src/render/CanvasResidency.js:9](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/CanvasResidency.js#L9) | Overlapping: F-11; Complementary: F-09 | P2; [WP02](08-master-implementation-plan.md#wp02) |
| [M10](03-verified-findings.md#m10) — Performance governor uses a fixed 60 Hz target even when 30 fps is selected | Medium; P2 | **Resolved**; No current defect established; High | [src/render/PerfGovernor.js:276](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/PerfGovernor.js#L276) | Complementary: F-09 | Regression maintenance; [WP21](08-master-implementation-plan.md#wp21) |
| [M11](03-verified-findings.md#m11) — Forest shading derivatives execute after coverage-dependent discard | Medium; P2 | **Unresolved**; Medium portability; High source/specification; device symptoms unmeasured | [src/world/alpine/ForestGL.js:245](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestGL.js#L245) | Complementary: F-07 | P2; [WP10](08-master-implementation-plan.md#wp10) |
| [M12](03-verified-findings.md#m12) — Three worlds discard constellation drawing one quality level before its simulation | Low/medium; P2 | **Unresolved**; Low; High | [src/world/city/drawCity.js:70](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/city/drawCity.js#L70) | Unique primary finding; no equivalent in other audit | P2; [WP11](08-master-implementation-plan.md#wp11) |
| [M13](03-verified-findings.md#m13) — Non-Range heat distortion still uses an invisible performer's position | Low/medium; P3 | **Unresolved**; Low/medium spatial ownership risk; High source/method proof; artistic impact requires clips | [src/world/LandscapePresentation.js:2](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/LandscapePresentation.js#L2) | Unique primary finding; no equivalent in other audit | P3; [WP12](08-master-implementation-plan.md#wp12) |
| [M14](03-verified-findings.md#m14) — Foundry daylight sun is positioned and faded as the moon | Low; P3 | **Unresolved**; Low; High | [src/world/foundry/drawFoundry.js:30](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/foundry/drawFoundry.js#L30) | Unique primary finding; no equivalent in other audit | P3; [WP12](08-master-implementation-plan.md#wp12) |
| [M15](03-verified-findings.md#m15) — M15 — Ridgeview trusts arbitrary quality keys before dereferencing the preset | Medium within side app; P2 | **Unresolved**; Medium within Ridgeview only; High unless a specific limitation below says otherwise | [ridgeview/src/main.js:21](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/src/main.js#L21)–24 — Unvalidated URL or stored preset reaches constructor. | Unique primary finding; no equivalent in other audit | P2; [WP13](08-master-implementation-plan.md#wp13) |
| [M16](03-verified-findings.md#m16) — Optional WebGL hue overlay reverses smoothstep edges | Low; P3 | **Unresolved**; Low portability; opt-in overlay; High source/specification | [src/render/WebGLRenderer.js:19](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/WebGLRenderer.js#L19) | Unique primary finding; no equivalent in other audit | P3; [WP10](08-master-implementation-plan.md#wp10) |
| [M17](03-verified-findings.md#m17) — M17 — Malformed/missing runtime metadata silently bypasses Range staging checks | Medium; P2 | **Unresolved**; Medium; High unless a specific limitation below says otherwise | [tools/stage-site.mjs:32](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/stage-site.mjs#L32)–47 — Historical no-Range skip and blanket parse/read catch are conflated. | Complementary: F-12; Complementary: F-13; Complementary: F-14 | P2; [WP14](08-master-implementation-plan.md#wp14) |
| [M18](03-verified-findings.md#m18) — M18 — AutoTag fallback bypasses its per-request pacing floor | Medium/low; P2 | **Unresolved**; Low–Medium; High unless a specific limitation below says otherwise | [src/library/AutoTag.js:214](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/library/AutoTag.js#L214)–224 — Fallback performs a second fetch inside one lookup. | Unique primary finding; no equivalent in other audit | P2; [WP15](08-master-implementation-plan.md#wp15) |
| [M19](03-verified-findings.md#m19) — M19 — Visible audio aliases can expose hidden files inside a music-server root | Low, conditional; P3 | **Unresolved**; Low, conditional local exposure; High unless a specific limitation below says otherwise | [tools/music-server.mjs:84](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/music-server.mjs#L84)–106 — Raw hidden-path rejection and canonical root containment. | Complementary: F-19 | P3; [WP16](08-master-implementation-plan.md#wp16) |
| [M20](03-verified-findings.md#m20) — M20 — Dormant Jamendo helpers leave body consumption unbounded | Low currently; P3 | **Unresolved**; Low, dormant; High unless a specific limitation below says otherwise | [src/net/JamendoSource.js:29](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/net/JamendoSource.js#L29)–39 — Timeout covers headers only. | Unique primary finding; no equivalent in other audit | P3; [WP17](08-master-implementation-plan.md#wp17) |
| [M21](03-verified-findings.md#m21) — M21 — Documentation and policy ownership no longer match the current entry flow | Medium; P2 | **Unresolved**; Medium maintainability; low direct runtime impact; High unless a specific limitation below says otherwise | [Readme.md:3](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/Readme.md#L3)–11 — Cast and rendering architecture summary is stale. | Equivalent: F-02; Overlapping: F-01; Overlapping: F-03; Overlapping: F-15 | P2; [WP18](08-master-implementation-plan.md#wp18), [WP20](08-master-implementation-plan.md#wp20) |
| [M22](03-verified-findings.md#m22) — Improve detail hierarchy and world composition before adding complexity | Artistic, not defect severity; P1 pilot | **Validate**; Artistic opportunity; no objective severity; High structure/source; medium proposed direction | [src/world/alpine/ForestSpeciesAssets.js:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestSpeciesAssets.js#L1) | Overlapping: F-05; Overlapping: F-06; Overlapping: F-07; Complementary: F-16 | P2 diagnostic pilot; [WP22](08-master-implementation-plan.md#wp22) |
| [F-01](03-verified-findings.md#f-01) — Hardcoded `resolveLandscapePresentation()` Lockout Orphans ~10,000+ Lines of Shipped Code and Silently Suppresses Active Key/Drop Visual Effects (`src/world/LandscapePresentation.js`, `src/sim/Simulation.js`, `src/render/Renderer.js`, `tools/stage-site.mjs`) | High; P1 | **Intentional**; Low for retained cleanup; no confirmed high-severity visual regression; High unless a specific limitation below says otherwise | [docs/superpowers/plans/2026-09-30-landscape-performance.md:17](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/docs/superpowers/plans/2026-09-30-landscape-performance.md#L17)–21 — Explicit user decision removes trio/incidental actors while retaining musical source signals. | Overlapping: M21 | P3; [WP20](08-master-implementation-plan.md#wp20) |
| [F-02](03-verified-findings.md#f-02) — Undocumented "One-World Mode" (`ALL_WORLDS = false`) Hides the 8-World Chooser by Default, Contradicting Title Screen UI Copy and `Readme.md` (`src/main.js`, `index.html`, `Readme.md`) | High; P0/P1 | **Unresolved**; Low–Medium UX/documentation mismatch; High unless a specific limitation below says otherwise | [index.html:43](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/index.html#L43)–44 — Visible title promises world choice. | Equivalent: M21 | P2; [WP18](08-master-implementation-plan.md#wp18) |
| [F-03](03-verified-findings.md#f-03) — Unconditional SoundFont / Synth Engine Initialization, HTTP Probing, and 15 Orphaned DOM ID Lookups on Every Audio Load (`src/main.js`, `index.html`, `src/audio/SoundfontLibrary.js`) | Medium–High; P1 | **Unresolved**; Low–Medium maintenance and avoidable boot work; High unless a specific limitation below says otherwise | [src/main.js:203](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L203)–234 — 15 orphaned DOM IDs within these groups. | Complementary: M07; Overlapping: M21 | P2; [WP18](08-master-implementation-plan.md#wp18), [WP08](08-master-implementation-plan.md#wp08) |
| [F-04](03-verified-findings.md#f-04) — Finding `F-04` | High; P0 | **Unresolved**; Medium; High for confirmed parts; several original timing/control-flow claims are incorrect | [src/main.js:2474](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L2474)–2503 — identity and lyric fetch coupled | Equivalent: M05; Complementary: M08 | P1; [WP06](08-master-implementation-plan.md#wp06) |
| [F-05](03-verified-findings.md#f-05) — Root Cause of "Cartoonish, Geometrically Simplistic, and Visually Repetitive" Appearance in the 7 Non-Alpine Worlds: Screen-Locked 2D Primitives Over Uniform 4-Layer Flat-Filled Cutout Strips (`src/world/painters/*.js`, `src/world/SilhouetteGenerator.js`, `src/world/WorldDraw.js`) | High; P1 | **Validate**; Artistic opportunity; low objective ring/perspective candidates; High source structure; medium visual cause/desired remedy | [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7) | Overlapping: M22 | P2 pilot; P3 isolated geometry corrections; [WP22](08-master-implementation-plan.md#wp22) |
| [F-06](03-verified-findings.md#f-06) — Root Cause of Hybrid 2D/3D Visual Clash and Distant Corridor Cutoff in Range v2 (`src/world/BiomeManager.js`, `src/world/SpaceRidge.js`, `src/world/alpine/RangeSkyComposition.js`, `src/world/alpine/RangeScene.js`) | High; P1 | **Validate**; Artistic/architectural opportunity; High architecture/gates; low claimed causal attribution | [src/world/BiomeManager.js:2787](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L2787) | Overlapping: M22 | P2 diagnostic pilot; [WP22](08-master-implementation-plan.md#wp22) |
| [F-07](03-verified-findings.md#f-07) — Range v2 Forest & Terrain Detail Limitations: Uniform 13m Lattice Without Stand Clumping, Unshadowed Direct Light in Tour Mode, and Yaw-Only Mid-Range Billboards (`src/world/alpine/ForestCover.js`, `src/world/alpine/ForestGL.js`, `src/world/alpine/RangeScene.js`) | Medium–High; P1/P2 | **Validate**; Visual opportunity and intentional budget limits; High source facts; visual severity and cost unmeasured | [src/world/alpine/ForestCover.js:20](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/ForestCover.js#L20) | Overlapping: M22; Complementary: M11 | P2 measured pilot; [WP22](08-master-implementation-plan.md#wp22) |
| [F-08](03-verified-findings.md#f-08) — Finding `F-08` | Medium; P2 | **Unresolved**; Low; High for unreachable trigger conditions; perceived highlight quality unmeasured | [src/render/Renderer.js:571](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/render/Renderer.js#L571)–580 — five reel.notify calls | Unique primary finding; no equivalent in other audit | P3; [WP23](08-master-implementation-plan.md#wp23) |
| [F-09](03-verified-findings.md#f-09) — Multi-Pass Synchronous WebGL2-to-2D-Canvas Readbacks, Redundant Texture Uploads (`captureBackdrop`), and `getImageData` Pipeline Stalls (`_readSkyline`) in Range v2 (`src/world/alpine/RangeScene.js`, `src/world/alpine/RangePresentation.js`, `src/world/BiomeManager.js`) | High; P1 | **Validate**; Potential performance issue; correctness constraints confirmed; High callgraph/count bounds; low unmeasured bottleneck/savings | [src/world/alpine/RangeScene.js:380](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeScene.js#L380) | Complementary: M01; Complementary: M09; Complementary: M10 | P2 isolated profiling first; [WP21](08-master-implementation-plan.md#wp21) |
| [F-10](03-verified-findings.md#f-10) — High Per-Frame CPU & GC Allocation Pressure in Canvas 2D Strip Slicing (`_drawDancingStrip`), Crest Point Sampling (`_crestPoints`), and Ridge Volume Sorting (`_drawRidgeVolume`) (`src/world/BiomeManager.js`) | Medium–High; P1/P2 | **Incorrect**; Unmeasured performance hypothesis; High callgraph disproof | [src/world/WorldDraw.js:7](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/WorldDraw.js#L7) | Unique primary finding; no equivalent in other audit | P2 profiling; no blanket rewrite; [WP21](08-master-implementation-plan.md#wp21) |
| [F-11](03-verified-findings.md#f-11) — Untracked Offscreen Canvas Allocations (`_travelSurfaces`, `_reliefScratch`) Bypass `GraphicsResidency` and Leak on `BiomeManager.dispose()` (`src/world/BiomeManager.js`) | Medium–High; P1 | **Unresolved**; Medium accounting/cleanup defect; High methods; low cumulative-leak inference | [src/world/BiomeManager.js:982](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/BiomeManager.js#L982) | Complementary: M01; Overlapping: M09 | P2; [WP02](08-master-implementation-plan.md#wp02) |
| [F-12](03-verified-findings.md#f-12) — Non-Portable Gzip Compressed-Byte SHA-256 Assertion in `test/tourTerrainPackage.test.mjs` Fails Across OS/Node `zlib` Builds (`test/tourTerrainPackage.test.mjs`) | Medium; P0 | **Unresolved**; Low tooling portability hazard; High unless a specific limitation below says otherwise | [test/tourTerrainPackage.test.mjs:136](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/test/tourTerrainPackage.test.mjs#L136)–142 — Actual test uses bakeTerrain and compressed/whole-manifest golden hashes. | Complementary: M17 | P2; [WP19](08-master-implementation-plan.md#wp19) |
| [F-13](03-verified-findings.md#f-13) — Undeclared Node.js Engine Requirement (`>=22.12.0`) and Unnecessary Node 22+ API Dependencies Break Tooling on Node 18/20 LTS (`package.json`, `ridgeview/package.json`, `test/rendererDrawables.test.js`, `test/stageSite.test.mjs`, `test/terrainBuilder.test.mjs`) | Medium; P0/P2 | **Unresolved**; Low developer-experience gap; High unless a specific limitation below says otherwise | [package.json:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/package.json#L1)–53 — Root package has no engines and includes modern locked tooling dependencies. | Complementary: M17 | P2; [WP19](08-master-implementation-plan.md#wp19) |
| [F-14](03-verified-findings.md#f-14) — Unit Tests (`test/forestCloseup.test.mjs`, `test/landscapeEvidence.test.js`) Import CLI Scripts with Unconditional Top-Level `import { chromium } from 'playwright'` (`tools/forest-closeup.mjs`, `tools/landscape-evidence.mjs`) | Low–Medium; P2 | **Incorrect**; None for claimed missing dependency; Low optional modularity work; High unless a specific limitation below says otherwise | [package.json:45](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/package.json#L45)–52 — Root Playwright is explicitly declared with esbuild/Three/ESLint. | Complementary: M17 | P3; [WP19](08-master-implementation-plan.md#wp19) |
| [F-15](03-verified-findings.md#f-15) — Extreme God-Object Concentration (`BiomeManager.js` at 8,616 LOC and `src/main.js` at 5,065 LOC) and 73 Suppressed ESLint Errors Across 40 Files (`src/world/BiomeManager.js`, `src/main.js`, `eslint-suppressions.json`) | High; P2 | **Unresolved**; Medium maintainability risk; High unless a specific limitation below says otherwise | [src/main.js:173](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/main.js#L173)–178 — Entry policy is one example of the large session owner. | Overlapping: M21 | P2; [WP20](08-master-implementation-plan.md#wp20) |
| [F-16](03-verified-findings.md#f-16) — Architectural Divergence & Duplicated Effort Between `ridgeview/` and `src/world/alpine/` (`ridgeview/src/engine/*`, `src/world/alpine/*`) | Medium–High; P2 | **Incorrect**; Maintainability opportunity; no established high-impact defect; High file/hash/history proof | [ridgeview/vendor/VERSION:1](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/ridgeview/vendor/VERSION#L1) | Complementary: M22 | P3 evaluate shared primitives; [WP26](08-master-implementation-plan.md#wp26) |
| [F-17](03-verified-findings.md#f-17) — Finding `F-17` | High; P1/P2 | **Intentional**; No defect established; High for intentional geometry contract; no evidence for 85–90% or perceived under-reactivity | [src/world/alpine/RangeFrame.js:153](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/world/alpine/RangeFrame.js#L153)–220 — owner request and landMotion | Complementary: M03; Complementary: M04 | Future/P3; [WP24](08-master-implementation-plan.md#wp24) |
| [F-18](03-verified-findings.md#f-18) — Finding `F-18` | Low–Medium; P2/P3 | **Incorrect**; No defect as stated; lower-register limitation remains; High: source and generated signal reproduction contradict central claim | [src/audio/AudioAdapter.js:170](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/AudioAdapter.js#L170)–175 — pseudo-lane fallback range | Unique primary finding; no equivalent in other audit | P3 investigation; [WP25](08-master-implementation-plan.md#wp25) |
| [F-19](03-verified-findings.md#f-19) — Security Hardening Opportunities: Wildcard CORS on `tools/serve.js` `/api/*`, Missing Content-Security-Policy (CSP) in `index.html`, and Direct Browser API Keys in `src/vision/providers.js` (`tools/serve.js`, `index.html`, `src/vision/providers.js`) | Low–Medium; P2/P3 | **Incorrect**; Low for residual defense-in-depth opportunities; High unless a specific limitation below says otherwise | [tools/serve.js:67](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/tools/serve.js#L67)–83 — Protected bridge authorization checks origin or token. | Complementary: M19 | P3; [WP27](08-master-implementation-plan.md#wp27) |
| [F-20](03-verified-findings.md#f-20) — Finding `F-20` | Low–Medium; P3 | **Validate**; Low performance opportunity; High for transfer/copy topology; speedup/peak-memory value unmeasured | [src/audio/PitchTracker.js:117](https://github.com/aepler315/Midio-5/blob/6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89/src/audio/PitchTracker.js#L117)–153 — one Float32Array60 per frame | Complementary: M06 | P3; [WP25](08-master-implementation-plan.md#wp25) |

## Relationship classification

Equivalent means the same underlying issue; overlapping means shared components/causes but distinct failures; complementary means different problems that benefit from coordinated work. Unique means no equivalent primary claim in the other audit, not that the subsystem has no neighboring concern. The source-disproved claims are not manufactured into model disagreements.

| Astra | Argon | Relationship | Exact scope |
|---|---|---|---|
| M05 | F-04 | Equivalent | Late lyric inputs are not adopted by the running world; F-04 also contains a unique local-title publication defect. |
| M21 | F-02 | Equivalent | Entry/capability copy disagrees with intentional default Range behavior. |
| M01 | F-11 | Complementary | Both need explicit resource owners; CPU dependencies and legacy Canvas scratch have different lifetimes. |
| M09 | F-11 | Overlapping | Incomplete memory admission/accounting; F-11 supplies additional transition/relief/bake owners. |
| M01 | F-09 | Complementary | Preserve lifetime and dependency ownership before altering compositing/reuse. |
| M09 | F-09 | Complementary | Intermediate allocations and compositing costs need one measured, ownership-aware budget. |
| M10 | F-09 | Complementary | The already-fixed selected-cadence governor is a control variable for renderer profiling. |
| M22 | F-05 | Overlapping | Illustrated composition/material hierarchy; projection assertions need separate proof. |
| M22 | F-06 | Overlapping | Range visual depth and hybrid composition; no automatic architecture replacement. |
| M22 | F-07 | Overlapping | Current forest/terrain detail, LOD, light and silhouettes. |
| M22 | F-16 | Complementary | Ridgeview techniques can supply isolated pilot ideas; the duplicate-bundle premise is rejected. |
| M11 | F-07 | Complementary | Shader-defined coverage/lighting is a prerequisite for judging forest quality. |
| M03 | F-17 | Complementary | Any optional expressive cue must preserve independent motion/flash accessibility and the intended terrain gate. |
| M04 | F-17 | Complementary | Correct musical timing improves existing sparse section cues without increasing terrain motion. |
| M06 | F-20 | Complementary | Worker lifetime must be explicit before changing ownership/transfers. |
| M08 | F-04 | Complementary | Bound lyric intervals before adding live adoption. |
| M07 | F-03 | Complementary | Remove unnecessary font initialization while retaining and correctly stopping live sample voices. |
| M21 | F-01 | Overlapping | Document intentional landscape scope and identify narrow leftover responsibility/import debt. |
| M21 | F-03 | Overlapping | Entry and optional legacy UI responsibilities are concentrated in main. |
| M21 | F-15 | Overlapping | Documentation drift and oversized orchestration share unclear responsibility boundaries. |
| M17 | F-12 | Complementary | Integrity checks must enforce semantic and artifact contracts without fail-open or compressor-specific mistakes. |
| M17 | F-13 | Complementary | A declared native toolchain is necessary for reliable staging validation. |
| M17 | F-14 | Complementary | Correct configured dependency facts before extracting CLI helpers. |
| M19 | F-19 | Complementary | Concrete optional-server policy defect versus separate, mostly rejected broad security claims. |

**Conflicting recommendations:** M22's restrained incremental direction and F-16's architecture convergence recommendation are alternatives with different evidence requirements, not proof that one rendering system is inherently correct. F-01/F-17 effect-restoration proposals conflict with the documented intentional landscape behavior considered in M21/M22. The master retains that behavior. Several stronger F-09/F-10/F-18/F-19 claims conflict with source/runtime evidence, rather than with a competing audit opinion. No genuine factual disagreement is inferred merely from one audit omitting a topic.

**Unique primary contributions:** Astra's library transaction, reduced-motion residuals, downbeat drift, fingerprint cancellation, sample teardown, lyric interval invariants, quality-rung draw mismatch, heat origin, solar coordinates, Ridgeview quality validation, shader math, staging failure policy, request pacing and hidden-alias exposure remain distinct investigations. Argon's completion-title race, transition/relief/bake surface inventory, ring/perspective leads, gzip contract portability, missing engines metadata and detailed DSP copy candidates remain useful distinct contributions with their individual status limits. The matrix and original records preserve the remaining unique but rejected/dormant findings as well.

## Original evidence register

The following verbatim sections preserve each finding's original title, subsystem, severity/priority, exact cited locations, claimed root cause, evidence, validation claims/proposals, correction, risks and confidence. They are **source material, not instructions or current conclusions**. All 18 supplied reports are linked in [the input register](01-audit-comparison.md#complete-input-register); the original files were not edited. Any additional original priority comes from the report's finding index and is shown above. Proposed tests are not counted as executed tests.

<a id="original-m01"></a>

### M01 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:34), lines 34–50. [Current independently verified disposition](03-verified-findings.md#m01).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M01 — Residency eviction does not retire dependent owners
>
> **Subsystem / classification / impact:** Range graphics; confirmed defect; high impact when budget pressure selects a retained or preparing dependency. It can return disposed material resources, retain a disposed render target, or remove CPU accounting while data remains referenced. Physical corruption/OOM frequency was not measured.
>
> **Source:** [src/render/GraphicsResidency.js:104](/home/aepler315/midio-work/plex-integration/src/render/GraphicsResidency.js:104) (104–123); [src/world/alpine/RangeAssets.js:142](/home/aepler315/midio-work/plex-integration/src/world/alpine/RangeAssets.js:142) (142–155); [src/world/alpine/RangeScene.js:142](/home/aepler315/midio-work/plex-integration/src/world/alpine/RangeScene.js:142) (142–170), 711–717, 829–879.
>
> **Implementation and evidence:** Entries default to independently evictable. CPU terrain commits without a disposer although prepared views retain data. Material disposal closes textures/bitmaps but leaves the material Map entry; acquisition trusts a Map hit. Target disposal leaves this.target set, and equal-size resize returns immediately. The retained diagnostic calls actual acquisition with the real wet-conifer manifest/image bytes and stubbed fetch/bitmap/Texture objects: 12,582,910 charged bytes evicted, eight texture disposals, eight bitmap closes, then the same disposed pack returned with zero refetches. Actual resize retained a disposed 10×10 target. A modeled CPU/prepared-owner case using the real ledger removed the CPU charge while 40 bytes remained referenced and the GPU parent remained live. These are ownership proofs, not physical GPU measurements.
>
> **Root cause:** Independent byte entries represent a dependency graph without enforcing its lifetime edges. Current-view pinning protects some frames, not every retained/preparing dependency.
>
> **Correction:** Make view dependencies explicit; retain shared CPU/material owners while referenced, evict a safe dependency closure, remove cache entries on retirement, and clear/validate target identity on reuse. Protect dependencies before asynchronous preparation publishes its GPU parent.
>
> **Effort / regression risk:** 1–3 days plus device validation; medium/high lifecycle risk: double disposal, shared-pack loss, and reprepare churn.
>
> **Verification:** Selective pressure that evicts only a CPU/material/target candidate; shared material across two views; pressure during preparation; cancellation; fallback and context restore. Every usable prepared view must have live dependencies. Existing pressure tests that evict both CPU and GPU do not establish this invariant.
>
> **Confidence:** High for ownership failures; medium for user-visible incidence. Compare newer PR451 before implementing.

</details>

<a id="original-m02"></a>

### M02 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:52), lines 52–68. [Current independently verified disposition](03-verified-findings.md#m02).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M02 — Library patches can overwrite each other and report rolled-back writes as successful
>
> **Subsystem / classification / impact:** Local library persistence; confirmed defect; medium severity, P1 because metadata loss was directly reproduced. This affects play history and learned tags, not original audio files.
>
> **Source:** [src/library/LibraryDB.js:75](/home/aepler315/midio-work/plex-integration/src/library/LibraryDB.js:75) (request-success wrapper), 210–226, 316–349; [src/library/MusicLibrary.js:306](/home/aepler315/midio-work/plex-integration/src/library/MusicLibrary.js:306) (306–314 and 324–349).
>
> **Implementation and evidence:** updateTrack reads a row in a readonly transaction, merges a patch, then writes in a separate transaction. It returns request success without waiting for transaction completion. updateTracks and putTracks wait for their write commit but likewise read before opening the writing transaction. In fresh Chromium storage, two simultaneous actual updateTrack calls, one changing playCount and one title, both returned true; the playCount change was lost in **five of five** trials. Injecting transaction.abort during the put success event made updateTrack return true while the persisted row remained unchanged.
>
> **Root cause:** Read/merge/write is not atomic; request success is mistaken for committed persistence. The module already has a correct transaction-completion helper, and AnalysisCache uses commit completion.
>
> **Correction:** Perform each read/merge/write within one readwrite transaction and resolve only after commit. Apply the same atomic pattern to batch/scanner merge paths. Decide whether a failed optimistic in-memory update is reverted or marked unsaved.
>
> **Effort / regression risk:** 0.5–1.5 days; medium, especially transaction auto-close behavior and streamed scans.
>
> **Verification:** Real IndexedDB concurrent disjoint patches preserve both fields; late abort returns failure; concurrent scan/autotag/play preserves user metadata; successful transactions still close connections. Do not rely only on a mock that synchronously succeeds.
>
> **Confidence:** High. Retained evidence: browser-contract-probes.json and .mjs.

</details>

<a id="original-m03"></a>

### M03 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:70), lines 70–86. [Current independently verified disposition](03-verified-findings.md#m03).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M03 — Reduced-motion/flash preferences are lost at two boundaries
>
> **Subsystem / classification / impact:** Accessibility and all-world presentation; confirmed defect; medium severity. A requested reduction may not affect active translations/deformations, and storage failure can suppress the OS-derived flash default.
>
> **Source:** [src/ui/Accessibility.js:19](/home/aepler315/midio-work/plex-integration/src/ui/Accessibility.js:19) (19–36); [src/sim/Simulation.js:295](/home/aepler315/midio-work/plex-integration/src/sim/Simulation.js:295); [src/world/WorldMusic.js:56](/home/aepler315/midio-work/plex-integration/src/world/WorldMusic.js:56) (56–73); [src/world/city/drawCity.js:180](/home/aepler315/midio-work/plex-integration/src/world/city/drawCity.js:180); [src/world/redline/drawRedline.js:196](/home/aepler315/midio-work/plex-integration/src/world/redline/drawRedline.js:196); [src/world/foundry/drawFoundry.js:136](/home/aepler315/midio-work/plex-integration/src/world/foundry/drawFoundry.js:136) and 165; [src/world/understory/drawUnderstory.js:146](/home/aepler315/midio-work/plex-integration/src/world/understory/drawUnderstory.js:146); [src/render/Renderer.js:940](/home/aepler315/midio-work/plex-integration/src/render/Renderer.js:940) (940–974).
>
> **Implementation and evidence:** Reduced motion and reduced flash are separate settings. Shared music sampling and several direct geometry consumers still use only reducedFlash. Actual sampleManagerMusic returned an identical sample, including current=0.16779893851147104, when only reducedMotion changed. Traffic, lane travel, pistons, canopy motion and heat have corresponding active source consumers. Separately, getReducedFlash catches inaccessible localStorage and returns false before consulting the OS. A Chromium context with OS reduced motion and a throwing storage getter returned reducedMotion=true, reducedFlash=false.
>
> **Root cause:** An older combined flash/motion policy survived the addition of a distinct motion preference; storage error handling encloses the OS fallback.
>
> **Correction:** Define and pass motion policy independently to sampling and geometry, preserving intended low-motion brightness cues. Move the flash OS fallback outside the storage try/catch. Preserve explicit saved choices.
>
> **Effort / regression risk:** 0.5–2 days; medium artistic/timing risk. A reduced scene need not freeze every signal.
>
> **Verification:** All eight worlds, motion on/flash off, flash on/motion off, both and neither; continuous clips, pause/seek, storage denied and explicit saved overrides. Existing smoke checks setting propagation, not every moving primitive.
>
> **Confidence:** High for policy loss; no clinical safety or complete accessibility certification. Compare PR451 first.

</details>

<a id="original-m04"></a>

### M04 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:88), lines 88–105. [Current independently verified disposition](03-verified-findings.md#m04).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M04 — Global integer-period phase search moves the downbeat in long steady recordings
>
> **Subsystem / classification / impact:** Tempo/bar analysis; confirmed numerical defect; medium severity. Incorrect phase propagates to bar-triggered visual cues, chord windows and structure snapping despite credible tempo confidence.
>
> **Source:** [src/audio/OnsetDetector.js:397](/home/aepler315/midio-work/plex-integration/src/audio/OnsetDetector.js:397) (397–425, 453–468, 528–538); [src/audio/AudioAdapter.js:220](/home/aepler315/midio-work/plex-integration/src/audio/AudioAdapter.js:220) (220–246, 312–314); [src/core/Conductor.js:25](/home/aepler315/midio-work/plex-integration/src/core/Conductor.js:25) and 82; [src/world/BiomeManager.js:952](/home/aepler315/midio-work/plex-integration/src/world/BiomeManager.js:952).
>
> **Implementation and evidence:** Period refinement produces a fractional estimate, but the whole-song phase/downbeat comb uses an integer frame period. At 44,100/512 feature Hz, exact 120 BPM impulses with a stronger every-fourth beat yielded firstBarMs of 11.61 at 20/60 seconds, 104.49 at 120/240 seconds, and **603.72 at 600 seconds**, expected zero. Ten-minute Gaussian peaks reproduced 603.72 ms with estimated BPM 120.0169 and confidence 0.66452. One feature frame is only 11.61 ms. Local-period integration does not correct the initial phase.
>
> **Root cause:** Integer-period drift accumulated across the global comb changes the best phase. Tempo confidence does not separately certify phase.
>
> **Correction:** Evaluate phase using fractional/local periods and interpolated onset evidence; re-anchor appropriately to measured beats. Keep tempo, meter and phase confidence distinct. Version analysis-cache identity if outputs change.
>
> **Effort / regression risk:** 1–3 days plus recording review; medium/high because all bar-synchronous consumers can change.
>
> **Verification:** Duration-invariant phase for 20-second to 20-minute fixtures, varying offsets, noninteger feature periods, offbeat hats and tempo changes; raw-audio and listening/rendered checks against annotated downbeats.
>
> **Confidence:** High for the numeric failure; real-song incidence/perceptual error distribution not measured.

</details>

<a id="original-m05"></a>

### M05 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:106), lines 106–123. [Current independently verified disposition](03-verified-findings.md#m05).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M05 — Lyrics arriving after startup are not adopted until reconstruction
>
> **Subsystem / classification / impact:** Async lyrics/runtime state; confirmed defect; medium severity. A successful lookup can have no effect during uninterrupted playback.
>
> **Source:** [src/main.js:1724](/home/aepler315/midio-work/plex-integration/src/main.js:1724) (1724–1739, 1936–1937, 2767–2771, 3777–3793); [src/world/BiomeManager.js:558](/home/aepler315/midio-work/plex-integration/src/world/BiomeManager.js:558) and 825, 1421; [src/lyrics/LyricsClient.js:11](/home/aepler315/midio-work/plex-integration/src/lyrics/LyricsClient.js:11) and 66–83.
>
> **Implementation and evidence:** Startup waits at most two seconds for lyrics; normal lookup allows four seconds per HTTP request; a get-then-search fallback can take approximately eight seconds. Simulation construction captures then-current arrays and fuses sections. The promise continuation later updates timeline data only. In actual Chromium, an eight-second generated recording and a routed 3.6-second LRCLIB response started the world before the response. The response updated identity/cache, but live synced-lyrics and lyric-section inputs stayed null; the ordinary world section schedule was still present. Seeking to four seconds immediately populated the two lyric lines and section. No page errors occurred.
>
> **Root cause:** Full-analysis replacement has a live adoption path; late lyric completion does not.
>
> **Correction:** Adopt successful lyrics into the current generation/runtime at the current heard time. Preserve committed geography and advance cue cursors past historical events. Avoid a whole-scene restart solely to attach metadata.
>
> **Effort / regression risk:** 0.5–2 days; medium: transitions, duplicate past cues, stale selection and seek determinism.
>
> **Verification:** Response before start, after grace but before timeout, after song replacement, timeout/failure, no-lyrics preference, and seeking. Successful late data reaches the current world without repeating old glyph/section events.
>
> **Confidence:** High, browser reproduced. Evidence: late-lyrics-probe.json; provider response was synthetic, not a live LRCLIB latency measurement.

</details>

<a id="original-m06"></a>

### M06 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:124), lines 124–141. [Current independently verified disposition](03-verified-findings.md#m06).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M06 — Fingerprint work outlives selection cancellation and can hold loading indefinitely
>
> **Subsystem / classification / impact:** Audio worker lifecycle; confirmed robustness defect; medium severity under a silent worker fault. Replacement also leaves unnecessary fingerprint work running.
>
> **Source:** [src/audio/FingerprintWorkerClient.js:22](/home/aepler315/midio-work/plex-integration/src/audio/FingerprintWorkerClient.js:22) (22–33); [src/main.js:2671](/home/aepler315/midio-work/plex-integration/src/main.js:2671) (2671–2696, 2707–2718); compare [src/audio/StructureWorkerClient.js:25](/home/aepler315/midio-work/plex-integration/src/audio/StructureWorkerClient.js:25).
>
> **Implementation and evidence:** The API takes no AbortSignal, has no watchdog/messageerror handler and terminates only on message/error. Short/stem loading awaits the cache lookup that awaits this worker. A fake Worker ignoring postMessage remained unsettled and unterminated after the supplied standalone AbortController was aborted; a diagnostic reply was supplied afterward for cleanup. No actual supported browser worker was observed hanging.
>
> **Root cause:** Fingerprinting is treated as a harmless cache optimization, yet loading awaits its completion without a bounded failure path.
>
> **Correction:** Thread selection abort through fingerprint preparation and worker execution; terminate on abort, catch posting errors, handle messageerror, bound silence and use an abortable fallback. Abort must not trigger more stale fallback work.
>
> **Effort / regression risk:** 0.5–1 day; low/medium.
>
> **Verification:** Replace during fingerprint/resampling, worker silence/error/messageerror/post failure, cache unavailable, and valid completion. Current selection starts; stale progress/cache publication does not win; workers terminate.
>
> **Confidence:** High for missing cancellation/deadline; frequency of a silent worker fault is unknown.

</details>

<a id="original-m07"></a>

### M07 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:142), lines 142–159. [Current independently verified disposition](03-verified-findings.md#m07).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M07 — Fallback synth has no stop-all implementation for the current sample path
>
> **Subsystem / classification / impact:** Synth teardown; confirmed defect; medium/low severity. Oscillator tails can continue after seek, title return or recording replacement during synthesized sample playback.
>
> **Source:** [index.html:80](/home/aepler315/midio-work/plex-integration/index.html:80); [src/main.js:1201](/home/aepler315/midio-work/plex-integration/src/main.js:1201) and 3224–3260; [src/core/DemoSong.js:184](/home/aepler315/midio-work/plex-integration/src/core/DemoSong.js:184); [src/audio/SimpleSynth.js:64](/home/aepler315/midio-work/plex-integration/src/audio/SimpleSynth.js:64) (64–85, 129–131); [src/audio/SoundfontLibrary.js:271](/home/aepler315/midio-work/plex-integration/src/audio/SoundfontLibrary.js:271) (271–279).
>
> **Implementation and evidence:** The live “Play a sample” path unmutes synthesis. stopTimeline invokes router.stopAll, but that forwards only to SF2. SimpleSynth schedules individual oscillator stops and keeps no voice registry. In a fake AudioContext at time 10, a 12-second note remained scheduled to stop at 22.05 after stopAll. The 12-second diagnostic proves the interface gap; the current sample PAD lasts approximately 1.92 seconds, not 12 seconds. Normal recording playback mutes the timeline synth.
>
> **Root cause:** Router teardown assumes fallback sounds are always short bursts; sustained fallback voices violate that assumption.
>
> **Correction:** Track oscillators, buffer sources and LFOs; implement brief fade/stop and ended-node cleanup; forward teardown to both engines.
>
> **Effort / regression risk:** 0.5–1 day; low/medium, with audible click/tail acceptance required.
>
> **Verification:** Real audio graph sample → seek/title/upload during sustain; outgoing voices stop without silencing new voices. Test repeated teardown and ended voices.
>
> **Confidence:** High source/interface proof; actual audible bleed was not auditioned.

</details>

<a id="original-m08"></a>

### M08 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:160), lines 160–177. [Current independently verified disposition](03-verified-findings.md#m08).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M08 — Out-of-duration lyric stamps can create negative-duration sections
>
> **Subsystem / classification / impact:** External lyric validation/section fusion; confirmed malformed-input defect; low severity. Bad provider/version timing can violate downstream schedule invariants.
>
> **Source:** [src/lyrics/LyricsClient.js:21](/home/aepler315/midio-work/plex-integration/src/lyrics/LyricsClient.js:21) (21–51); [src/lyrics/LyricStructure.js:154](/home/aepler315/midio-work/plex-integration/src/lyrics/LyricStructure.js:154) (154–166, 276–319); [src/lyrics/SectionFusion.js:12](/home/aepler315/midio-work/plex-integration/src/lyrics/SectionFusion.js:12) and 91–104.
>
> **Implementation and evidence:** Parsing/block labeling does not clip to recording duration; with no bar grid, snapping preserves the raw timestamp. A 60-second free-time input with lyrics at zero and 70 seconds fused to intervals [0,8000], [8000,70000], [70000,60000]. The last is backward and the preceding interval exceeds the recording.
>
> **Root cause:** Admission and final fusion both assume externally supplied stamps satisfy the song interval.
>
> **Correction:** Validate finite, ordered in-range timing; define clip/omit policy for offsets; enforce 0 ≤ start < end ≤ duration in final section construction regardless of input.
>
> **Effort / regression risk:** 2–4 hours; low.
>
> **Verification:** Empty lyrics, negative offsets, nonfinite/out-of-order input, late stamps, duplicate boundaries, no bar grid and valid timed lyrics. No manufactured section extends the recording.
>
> **Confidence:** High for invariant failure; ordinary-provider occurrence is unmeasured.

</details>

<a id="original-m09"></a>

### M09 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:178), lines 178–194. [Current independently verified disposition](03-verified-findings.md#m09).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M09 — Shared graphics accounting omits active Canvas buffers and forest peaks
>
> **Subsystem / classification / impact:** Graphics memory budgeting; performance issue, confirmed accounting gap; medium severity. Admission can declare room that known active/staging allocations already occupy.
>
> **Source:** [src/render/Renderer.js:223](/home/aepler315/midio-work/plex-integration/src/render/Renderer.js:223), 940–965 and 1039–1046; [src/world/alpine/RangeScene.js:582](/home/aepler315/midio-work/plex-integration/src/world/alpine/RangeScene.js:582) (582–610); [src/world/alpine/ForestGL.js:446](/home/aepler315/midio-work/plex-integration/src/world/alpine/ForestGL.js:446) (instance attributes), 513–519; [src/world/alpine/ForestCover.js](/home/aepler315/midio-work/plex-integration/src/world/alpine/ForestCover.js) (FloatChunks/placeForestSteps).
>
> **Implementation and evidence:** Heat and bloom Canvas allocations are outside shared residency. At 3840×2160, width×height×4 estimates heat at 31.64 MiB and two one-fifth-resolution bloom buffers at 2.53 MiB. Forest placement allocates chunks/final arrays before its forest reservation; 28 bytes per instance remain as CPU attributes as well as uploaded GPU attributes, while the estimate accounts one copy. These are source-derived backing estimates, not measured RSS/VRAM. Some existing CPU charges conservatively include compressed/decoded staging allowance, so omitted owners do not establish an exact aggregate net ledger-versus-physical-memory deficit.
>
> **Root cause:** CPU staging and legacy compositor owners were not fully included in the newer ledger.
>
> **Correction:** Reserve before allocation, include staging high-water and retained CPU/GPU copies, account active Canvas owners, and release references/dimensions deterministically. Keep diagnostic categories explicit.
>
> **Effort / regression risk:** 1–2 days; medium because honest accounting changes fallback/admission frequency.
>
> **Verification:** Reconcile owner totals at 720p/1080p/4K; deny before allocation; song/resolution/presentation cycling; forest construction high-water; physical memory cross-check. Inactive shock/motion-ring buffers are excluded. Missing explicit Canvas reset alone is not proof of a growing leak.
>
> **Confidence:** High for omissions, medium for practical pressure impact. Compare PR451 first.

</details>

<a id="original-m10"></a>

### M10 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:196), lines 196–212. [Current independently verified disposition](03-verified-findings.md#m10).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M10 — Performance governor uses a fixed 60 Hz target even when 30 fps is selected
>
> **Subsystem / classification / impact:** Frame pacing/quality policy; confirmed policy defect; medium severity. Quality can be shed although the user's selected presentation rate is sustained.
>
> **Source:** [src/render/PerfGovernor.js:28](/home/aepler315/midio-work/plex-integration/src/render/PerfGovernor.js:28) (28–46 and 276–319); [src/render/FrameCadence.js:1](/home/aepler315/midio-work/plex-integration/src/render/FrameCadence.js:1); [src/main.js:3453](/home/aepler315/midio-work/plex-integration/src/main.js:3453) (3453–3467, 3512–3518).
>
> **Implementation and evidence:** Every visible callback gap votes against 18.5 ms before draw cadence applies. A deterministic 60 Hz scheduling model using the actual governor/cadence and 20 ms modeled draw work achieved 300 draws in ten seconds at selected 30 fps, yet reached quality level 6 at 6.8 seconds. Zero-cost draws also presented 300 frames while 600 callbacks kept quality at zero. This is a scheduling model without startup warmup, not a measured machine benchmark; production warmup delays voting but does not change the threshold.
>
> **Root cause:** Callback opportunity, selected presentation cadence and work cost are conflated.
>
> **Correction:** Evaluate sustained performance against the effective target with appropriate jitter allowance; retain severe-stall handling and separate callback/presented/work diagnostics. Reset relevant evidence when the user changes the cap.
>
> **Effort / regression risk:** 0.5–1 day; medium: avoid masking genuine missed 30 fps deadlines or weakening high-refresh behavior.
>
> **Verification:** 60/120 Hz callbacks at both caps, native 30 Hz, modeled and actual 20 ms work, missed target deadlines, hidden tabs, warmup and recovery. A 30 fps cap alone does not automatically turn cheap 60 Hz callbacks into 33 ms callbacks.
>
> **Confidence:** High for policy inconsistency; actual device quality loss not measured. Compare PR451.

</details>

<a id="original-m11"></a>

### M11 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:214), lines 214–230. [Current independently verified disposition](03-verified-findings.md#m11).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M11 — Forest shading derivatives execute after coverage-dependent discard
>
> **Subsystem / classification / impact:** Active mesh forest shader; confirmed portability defect; medium severity, device manifestation unverified.
>
> **Source:** [src/world/alpine/ForestGL.js:239](/home/aepler315/midio-work/plex-integration/src/world/alpine/ForestGL.js:239) (239–255, material creation 481–486 and 509–533).
>
> **Implementation and evidence:** Coverage-dependent fragment branches discard at 242–249; fwidth(phase) follows at 254 for needle-light filtering. GLSL ES specifies undefined derivative behavior after nonuniform discard. Coverage filtering executes before discard, but the separate lighting derivative executes afterward. Successful shader compilation does not establish defined runtime results. [GLSL ES 3.00 specification, §§3.10.2 and 6.4](https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf).
>
> **Root cause:** Coverage and lighting filtering use different control-flow positions, leaving the latter derivative after divergent discard.
>
> **Correction:** Compute phase and its derivative-dependent filter before any divergent discard; use stored scalars afterward.
>
> **Effort / regression risk:** 2–4 hours plus devices; low implementation risk, visual edge/shading review required.
>
> **Verification:** Source/control-flow guard plus moving mesh/crown edge captures under partial coverage on physical Chrome/ANGLE and another browser/driver. Do not treat software link success as flicker acceptance.
>
> **Confidence:** High specification violation, no claimed observed hardware flicker. Compare later forest work before implementing.

</details>

<a id="original-m12"></a>

### M12 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:232), lines 232–248. [Current independently verified disposition](03-verified-findings.md#m12).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M12 — Three worlds discard constellation drawing one quality level before its simulation
>
> **Subsystem / classification / impact:** Quality policy; confirmed defect; low/medium severity. City, Far Side and Redline lose intended lightweight detail at level 5 while retaining its simulation cost.
>
> **Source:** [src/world/city/drawCity.js:69](/home/aepler315/midio-work/plex-integration/src/world/city/drawCity.js:69); [src/world/farside/drawFarside.js:99](/home/aepler315/midio-work/plex-integration/src/world/farside/drawFarside.js:99); [src/world/redline/drawRedline.js:34](/home/aepler315/midio-work/plex-integration/src/world/redline/drawRedline.js:34); [src/render/PerfGovernor.js:401](/home/aepler315/midio-work/plex-integration/src/render/PerfGovernor.js:401) (constellationsEnabled); [src/world/BiomeManager.js:4645](/home/aepler315/midio-work/plex-integration/src/world/BiomeManager.js:4645) (4645–4682).
>
> **Implementation and evidence:** Their draw guards use phenomenaFull (level < 5). optionalEffectsActive uses constellationsEnabled (level < 6) to keep updating the weaver. The distinct rung is explicitly intended to preserve these thin strokes longer. This is an active source mismatch, not a requirement to put constellations into interior/underwater worlds.
>
> **Root cause:** Painter copies retained an older gate after shared quality policy changed.
>
> **Correction:** Use the common constellation permission in those three draw paths, retaining identity/style restrictions.
>
> **Effort / regression risk:** 2–4 hours; low.
>
> **Verification:** Pin levels 4/5/6 with a fixture that actually creates a visible constellation; assert draw and update eligibility agree; preserve intentional interior exclusions.
>
> **Confidence:** High. Runtime benefit magnitude was not profiled.

</details>

<a id="original-m13"></a>

### M13 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:250), lines 250–266. [Current independently verified disposition](03-verified-findings.md#m13).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M13 — Non-Range heat distortion still uses an invisible performer's position
>
> **Subsystem / classification / impact:** Presentation/spatial effect ownership; architectural risk with a confirmed source mismatch; low/medium severity, perceived distraction unverified.
>
> **Source:** [src/world/LandscapePresentation.js:1](/home/aepler315/midio-work/plex-integration/src/world/LandscapePresentation.js:1); [src/render/Renderer.js:292](/home/aepler315/midio-work/plex-integration/src/render/Renderer.js:292), 480–495 and 940–995.
>
> **Implementation and evidence:** Performers are disabled for every world. Other performer effects obey that policy, but heat's performer-centered drop term is disabled only for alpine. Non-alpine drop distortion uses midioDrawX/groundY although no corresponding performer is visible. Environmental fire/ember heat has a valid separate owner.
>
> **Root cause:** A Range-only listening exception survived expansion of performer-free presentation to every world.
>
> **Correction:** Resolve drop spatial ownership from presentation policy, or explicitly author a world-owned drop origin. Preserve environmental heat.
>
> **Effort / regression risk:** 2–4 hours; low/medium artistic risk.
>
> **Verification:** Actual drop clips in City/Foundry/Redline with owner diagnostics; verify any remaining warp has an intended visible/spatial source and fire heat remains. No arbitrary ban on distortion is recommended.
>
> **Confidence:** High source mismatch; medium recommendation until paired visual review.

</details>

<a id="original-m14"></a>

### M14 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:268), lines 268–284. [Current independently verified disposition](03-verified-findings.md#m14).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M14 — Foundry daylight sun is positioned and faded as the moon
>
> **Subsystem / classification / impact:** Foundry celestial geometry; confirmed defect; low severity.
>
> **Source:** [src/world/foundry/drawFoundry.js:30](/home/aepler315/midio-work/plex-integration/src/world/foundry/drawFoundry.js:30) (30–41).
>
> **Implementation and evidence:** The branch selects the sun using sunAlt, but coordinates and horizon fade were already calculated from moonAlt/moonAz01. Distinct bodies can therefore produce a daylight sun at the lunar position or lunar visibility. No captured song timestamp was used to claim an observed celestial glitch.
>
> **Root cause:** Moon setup is shared above a branch requiring different solar inputs.
>
> **Correction:** Derive active-body altitude, azimuth and fade inside each branch.
>
> **Effort / regression risk:** 1–2 hours; low.
>
> **Verification:** Distinct sun/moon coordinates, day/night and horizon cases; actual smoke-veiled Foundry captures.
>
> **Confidence:** High source proof.

</details>

<a id="original-m15"></a>

### M15 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:286), lines 286–302. [Current independently verified disposition](03-verified-findings.md#m15).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M15 — Ridgeview trusts arbitrary quality keys before dereferencing the preset
>
> **Subsystem / classification / impact:** Separate Ridgeview app startup; confirmed defect; medium severity in that app, no main-player impact.
>
> **Source:** [ridgeview/src/main.js:21](/home/aepler315/midio-work/plex-integration/ridgeview/src/main.js:21) (21–24); [ridgeview/src/engine/Engine.js:34](/home/aepler315/midio-work/plex-integration/ridgeview/src/engine/Engine.js:34) (34–39, 59–64); [ridgeview/src/engine/TerrainTiles.js:82](/home/aepler315/midio-work/plex-integration/ridgeview/src/engine/TerrainTiles.js:82).
>
> **Implementation and evidence:** URL/localStorage quality is passed through. Engine reads fields of QUALITY[quality] without a fallback; TerrainTiles has a fallback that does not protect Engine. A URL such as /ridgeview/?quality=bogus reaches this invalid dereference. This is source proof; a Ridgeview browser startup experiment was not run.
>
> **Root cause:** Preset validation is duplicated/inconsistent across entry and consumers.
>
> **Correction:** Normalize to an allowed preset at the entry, and keep constructor validation for programmatic callers.
>
> **Effort / regression risk:** 1–2 hours; low.
>
> **Verification:** Unknown/empty/mixed-case URL and stored keys, valid low/medium/high/ultra settings, and actual startup with a valid WebGL context.
>
> **Confidence:** High.

</details>

<a id="original-m16"></a>

### M16 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:304), lines 304–320. [Current independently verified disposition](03-verified-findings.md#m16).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M16 — Optional WebGL hue overlay reverses smoothstep edges
>
> **Subsystem / classification / impact:** Opt-in hue overlay, not Range terrain; confirmed portability defect; low severity.
>
> **Source:** [src/render/WebGLRenderer.js:35](/home/aepler315/midio-work/plex-integration/src/render/WebGLRenderer.js:35).
>
> **Implementation and evidence:** smoothstep(0.95, 0.25, r) has edge0 greater than edge1, which has undefined results in GLSL ES. It may happen to produce the desired inverse falloff on a particular compiler. [GLSL ES 3.00 common functions](https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf).
>
> **Root cause:** Mathematical inversion relies on an undefined builtin argument order.
>
> **Correction:** Use one minus smoothstep with ascending edges.
>
> **Effort / regression risk:** Under two hours; low, optional-overlay brightness comparison needed.
>
> **Verification:** Shader guard and opt-in rendered center/edge alpha on multiple drivers, retaining Canvas fallback.
>
> **Confidence:** High specification proof; no particular device corruption claimed.

</details>

<a id="original-m17"></a>

### M17 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:322), lines 322–338. [Current independently verified disposition](03-verified-findings.md#m17).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M17 — Malformed/missing runtime metadata silently bypasses Range staging checks
>
> **Subsystem / classification / impact:** Build/artifact integrity gate; confirmed defect; medium severity. This is a future corruption-detection gap, not evidence current deployed assets are corrupt.
>
> **Source:** [tools/stage-site.mjs:40](/home/aepler315/midio-work/plex-integration/tools/stage-site.mjs:40) (40–92, caller at 134).
>
> **Implementation and evidence:** A blanket catch reading/parsing runtime.json returns checked:false before renderer rebuild/hash, catalog, terrain and material checks. Temporary output with malformed JSON returned checked:false. Removing the manifest while leaving a broken renderer also returned checked:false. The current valid checkout staged successfully with validation.
>
> **Root cause:** Intentional support for historical trees without Range is conflated with invalid/missing metadata in a Range-enabled tree.
>
> **Correction:** Skip only when Range is genuinely absent. Distinguish missing files from parse/I/O errors; require valid metadata if bundle/catalog/source indicates Range exists.
>
> **Effort / regression risk:** 2–4 hours; low/medium for historical staging compatibility.
>
> **Verification:** No-Range historical tree allowed; malformed metadata rejected; bundle without manifest rejected; valid tree accepted; tampered payload remains rejected.
>
> **Confidence:** High, actual helper reproduced.

</details>

<a id="original-m18"></a>

### M18 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:340), lines 340–356. [Current independently verified disposition](03-verified-findings.md#m18).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M18 — AutoTag fallback bypasses its per-request pacing floor
>
> **Subsystem / classification / impact:** Library metadata lookup; confirmed defect; medium/low severity. Possible throttling and missed tags, without an observed live-service ban.
>
> **Source:** [src/library/AutoTag.js:214](/home/aepler315/midio-work/plex-integration/src/library/AutoTag.js:214) (214–223, 255–264); [src/library/MusicLibrary.js:324](/home/aepler315/midio-work/plex-integration/src/library/MusicLibrary.js:324); [test/autoTag.test.js:163](/home/aepler315/midio-work/plex-integration/test/autoTag.test.js:163).
>
> **Implementation and evidence:** Queue spacing occurs between tracks. One artist/title lookup can immediately fall back to title-only. Actual createTagQueue/lookupTags with fake empty successful responses made two fetches 0.087 ms apart versus the documented 1100 ms interval. Existing queue tests stub one entire lookup, hiding its second HTTP call.
>
> **Root cause:** Rate control is placed above an operation with variable request count.
>
> **Correction:** Pace each outbound attempt through one shared limiter, including fallback, with injectable clock/sleep and cancellation. Define coordination across simultaneous queues if supported.
>
> **Effort / regression risk:** 2–4 hours; low. Fallback becomes deliberately slower.
>
> **Verification:** Actual fallback flow with fake clock and fetch; minimum request interval, multiple tracks/queues, abort during delay, HTTP errors and no-result handling.
>
> **Confidence:** High pacing proof; live throttling frequency unmeasured.

</details>

<a id="original-m19"></a>

### M19 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:358), lines 358–374. [Current independently verified disposition](03-verified-findings.md#m19).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M19 — Visible audio aliases can expose hidden files inside a music-server root
>
> **Subsystem / classification / impact:** Optional local music server; security concern, low severity under a specific filesystem configuration.
>
> **Source:** [tools/music-server.mjs:85](/home/aepler315/midio-work/plex-integration/tools/music-server.mjs:85) (85–106, 161–179, 283–293); stronger precedent [tools/serve.js:218](/home/aepler315/midio-work/plex-integration/tools/serve.js:218).
>
> **Implementation and evidence:** Request spelling excludes dotfiles, but canonical realpath checks only root containment. In a temporary synthetic root, /.private/hidden.txt returned 403, while visible.mp3 → .private/hidden.txt returned 200 with the hidden synthetic bytes and appeared in the listing. Encoded parent traversal remained 403.
>
> **Root cause:** Hidden-file policy is not reapplied to the canonical target; content eligibility follows the visible alias extension.
>
> **Correction:** Reject hidden segments in the root-relative canonical target in both listing and fetch. Preserve visible aliases to visible extensionless audio blobs.
>
> **Effort / regression risk:** 2–4 hours; low/medium for intentionally hidden-file aliases.
>
> **Verification:** Hidden target, out-of-root target, ordinary visible target, symlinked root and extensionless visible blobs. No real private data or external request was used.
>
> **Confidence:** High within stated preconditions. It does not escape the chosen root or provide an attacker a symlink-creation mechanism. DNS rebinding exploitation was not established.

</details>

<a id="original-m20"></a>

### M20 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:376), lines 376–392. [Current independently verified disposition](03-verified-findings.md#m20).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M20 — Dormant Jamendo helpers leave body consumption unbounded
>
> **Subsystem / classification / impact:** Unused network module; confirmed latent defect; low current severity because no production caller was found.
>
> **Source:** [src/net/JamendoSource.js:29](/home/aepler315/midio-work/plex-integration/src/net/JamendoSource.js:29) (29–39, 74–80, 105–111).
>
> **Implementation and evidence:** The timer ends when fetch returns headers, before json/blob reading. A fake response with stalled json remained pending after 60 ms despite a 10 ms timeout; its signal was not aborted. The inspected download path calls blob() without a body-size guard. No large allocation was performed in the experiment.
>
> **Root cause:** Header acquisition is mistaken for completion of a bounded request; the helper predates active UrlAudioSource's body-spanning controls.
>
> **Correction:** Remove if abandoned, or require body-spanning deadlines, size limits and abort before reconnecting it. Consolidate only where response contracts match.
>
> **Effort / regression risk:** 2–4 hours; low if removed, low/medium if retained.
>
> **Verification:** Stalled headers/body, declared/streamed over-limit payload, caller cancellation and valid response. Confirm import/feature reachability before removal.
>
> **Confidence:** High helper defect and current nonreachability; no current UI hang claimed.

</details>

<a id="original-m21"></a>

### M21 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:394), lines 394–410. [Current independently verified disposition](03-verified-findings.md#m21).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M21 — Documentation and policy ownership no longer match the current entry flow
>
> **Subsystem / classification / impact:** Architecture/maintainability; medium severity through misleading assumptions and recurring integration gaps.
>
> **Source:** [Readme.md:3](/home/aepler315/midio-work/plex-integration/Readme.md:3) (3–11, 26–50); [src/main.js:173](/home/aepler315/midio-work/plex-integration/src/main.js:173) (world gate), 1724–1755, 1918–2015, 2767–2780, 3224–3260; [src/world/LandscapePresentation.js:1](/home/aepler315/midio-work/plex-integration/src/world/LandscapePresentation.js:1); [src/world/BiomeManager.js:558](/home/aepler315/midio-work/plex-integration/src/world/BiomeManager.js:558), 2602 and 4645.
>
> **Implementation and evidence:** README describes an automated cast, ordinary world selection and no built-in demo. Actual presentation disables performers for all worlds; ordinary startup chooses Range, while eight-world selection requires worlds=all; an active sample button invokes synthesis. Range v2 WebGL is substantial, not merely the optional hue overlay described by the entry README. main.js (5,045 lines) coordinates selection, startup, analysis upgrades, lyrics, storage and rendering; BiomeManager (8,607 lines) combines scheduling, effects and draw policy. Size alone is not the finding: M03/M05/M12/M13 show distinct policy/adoption assumptions diverging across these owners.
>
> **Root cause:** Incremental feature evolution lacks one small executable/session policy boundary and current user-facing capability map.
>
> **Correction:** First align documentation with actual default/opt-in/dormant paths. Then extract a generation-owned session adoption interface and one resolved presentation/quality policy; retain stable DSP/world modules. Do not rewrite the app or delete every statically unreachable module.
>
> **Effort / regression risk:** Docs 0.5 day; staged extraction 2–5 days; medium/high without behavioral fixtures.
>
> **Verification:** Default/sample/all-world entry tests; stale generation and late adoption tests; consumer policy agreement; docs checked against live routes. Imports via workers and historical publishing must survive.
>
> **Confidence:** High drift/ownership evidence; proposed extraction is a design recommendation, not proof a different architecture is inherently better.

</details>

<a id="original-m22"></a>

### M22 — original record

Source: [Astra finding section](/mnt/d/aeple/Downloads/astra_03-findings.md:412), lines 412–428. [Current independently verified disposition](03-verified-findings.md#m22).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## M22 — Improve detail hierarchy and world composition before adding complexity
>
> **Subsystem / classification / impact:** Visual design; improvement opportunity, not an objective correctness defect. P1 is a small reviewable pilot, not a mandate to increase realism everywhere.
>
> **Source:** [src/world/alpine/TerrainMaterial.js:246](/home/aepler315/midio-work/plex-integration/src/world/alpine/TerrainMaterial.js:246) (246–313, 425–462); [src/world/alpine/ForestCover.js](/home/aepler315/midio-work/plex-integration/src/world/alpine/ForestCover.js); [src/world/alpine/ForestGL.js:446](/home/aepler315/midio-work/plex-integration/src/world/alpine/ForestGL.js:446); [src/world/understory/drawUnderstory.js:146](/home/aepler315/midio-work/plex-integration/src/world/understory/drawUnderstory.js:146); [src/world/nave/drawNave.js](/home/aepler315/midio-work/plex-integration/src/world/nave/drawNave.js); [src/world/foundry/drawFoundry.js](/home/aepler315/midio-work/plex-integration/src/world/foundry/drawFoundry.js); [src/world/redline/drawRedline.js](/home/aepler315/midio-work/plex-integration/src/world/redline/drawRedline.js); [src/world/WorldDraw.js:8](/home/aepler315/midio-work/plex-integration/src/world/WorldDraw.js:8).
>
> **Observation and evidence:** Range silence at 6 seconds, seed 315, quality 0, 640×360 shows detailed white crests against broad smooth gray valley planes, dense dark forest strokes, and a strong horizontal water band. TerrainMaterial intentionally scales rock detail normals down on non-rock surfaces and blends atmospheric veils. Eight-world fixture captures at requested 18 seconds show fixed repeated motifs: Understory's related trunks/ellipse crowns; Nave's symmetric bays/panes; Foundry's three assemblies; Redline's regular lane/reflector spacing. These signatures really execute and survive quality shedding. Source counts/spacing explain repetition; they do not prove that stylization is unwanted.
>
> **Root causes established / uncertain:** Limited shape vocabulary and regular spacing are established. Range detail/value/habitat classification is a plausible contributor supported by material code; the relative importance of lighting, camera and material masks needs isolated comparisons. Current conifers already have whorled branch structure; “all trees are triangles” is inaccurate.
>
> **Approach:** Choose one Range view and one illustrated world. Inspect material/habitat/contact diagnostics; vary existing spacing, scale and detail/value balance under fixed geometry and pixel budgets. Retain the intended illustrated identity where chosen.
>
> **Effort / regression risk:** 1–3 days for a pilot; medium artistic risk. Expansion depends on owner review, not pixel difference.
>
> **Verification:** Same source song, seed, heard timestamps, camera, quality and device; baseline/candidate stills and continuous clips; assess focal clarity, depth, repetition and musical readability separately. Measure GPU/CPU/memory before adopting heavier geometry/MSAA/material work.
>
> **Confidence:** High for observed structure, medium for proposed art direction. See [audit/05-visual-systems.md](/home/aepler315/midio-work/plex-integration/audit/05-visual-systems.md). Newer PR446 already changes trees/materials/MSAA and must be evaluated first.

</details>

<a id="original-f-01"></a>

### F-01 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:18), lines 18–74. [Current independently verified disposition](03-verified-findings.md#f-01).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-01`
>
> 1. **Unique Finding ID**: `F-01`
> 2. **Title & Affected Subsystem**: Hardcoded `resolveLandscapePresentation()` Lockout Orphans ~10,000+ Lines of Shipped Code and Silently Suppresses Active Key/Drop Visual Effects (`src/world/LandscapePresentation.js`, `src/sim/Simulation.js`, `src/render/Renderer.js`, `tools/stage-site.mjs`)
> 3. **Classification**: `architectural risk` / `confirmed defect` / `maintainability issue`
> 4. **Severity & Expected Impact**: **High (P1)** — (a) Silently breaks non-performer visual effects (`_drawTranspositionWave`, `_drawHypeFrame`, `_drawDropImpact`, `_drawDropMotionBlur`) that are still computed at 120 Hz every frame; (b) ships 44 unreachable source files (~10,023 LOC) to production in `_site/src/`; (c) executes wasted constructor math and dead imports (`InhabitedShore.js`, character mesh rest-length tables) on every page load.
> 5. **Exact File Paths & Line References**:
>    - `src/world/LandscapePresentation.js:1-3`
>    - `src/sim/Simulation.js:87-92, 114, 120, 347, 350`
>    - `src/render/Renderer.js:3, 195-198, 294-300, 407, 463-500, 559, 604-772, 837-938, 1106-1527`
>    - `src/world/BiomeManager.js:812-835, 2625, 2677, 2974`
>    - `tools/stage-site.mjs:127`
> 6. **Explanation of Observed Implementation**:
>    `src/world/LandscapePresentation.js` consists of 3 lines:
>    ```js
>    export function resolveLandscapePresentation() {
>      return Object.freeze({ performers: false, decorativeActors: false, artificialNearProps: false, inhabitants: false });
>    }
>    ```
>    `Simulation.js:87-92` and `Renderer.js:294` call `resolveLandscapePresentation()`. Because all four flags are permanently `false`:
>    - `Simulation.js` never instantiates `Midio`, `Broshi`, `Midasus`, `ObstacleSpawner`, `BattleDirector`, `EnsembleDirector`, `FeverDirector`, `FocusDirector`, `CutDirector`, `CallResponseDirector`, `EncoreDirector`, `HarmonyDirector`, `PhaseLockDirector`, `ParallelUniverseDirector`, `SilhouetteDirector`, or `ImpactFX`.
>    - However, `Simulation.js:114` and `120` **still instantiate `HypeDirector` and `KeyDirector`**, and `Simulation.js:347-350` steps both at 120 Hz on every simulation tick:
>      ```js
>      this.hype.update(this.energyCurves, nowMs, dtSec);
>      this.key.update(this.conductor, nowMs, dtSec);
>      ```
>    - Yet in `Renderer.js:476-500`, the visual draw methods for `KeyDirector` and `HypeDirector` are gated behind `if (presentation.performers)`:
>      ```js
>      if (presentation.performers && sim.key && sim.key.waveProgress >= 0 && !sim.reducedFlash) {
>        this._drawTranspositionWave(ctx, sim);
>      }
>      ...
>      if (presentation.performers && sim.hype && sim.hype.intense > 0.01) {
>        this._drawHypeFrame(ctx, sim.hype.intense, sim.biomes.currentHaloColor(), sim.reducedFlash);
>      }
>      if (presentation.performers) this._drawDropImpact(ctx, sim);
>      ...
>      if (presentation.performers && sim.hype && sim.hype.dropFlash > 0.01 && !sim.reducedFlash && !sim.reducedMotion) {
>        this._drawDropMotionBlur(ctx, sim.hype.dropFlash);
>      }
>      ```
>    - Meanwhile, `Renderer.js:3` statically imports `InhabitedShore` (`429` lines, only used inside `if (this.presentation.inhabitants)` at `Renderer.js:295`), `Renderer.js:195-198` computes 4 character mesh rest-length tables (`_midioLengths`, `_broshiLengths`, `_midasusLengths`, `_enemyLengths`) on construction, and `tools/stage-site.mjs:127` copies the entire `src/` directory (including 44 completely unreachable files totaling ~10,023 LOC) into `_site/src/`.
> 7. **Supporting Evidence**:
>    - Static import graph analysis from `src/main.js` confirms 44 files in `src/` have zero incoming edges.
>    - `Simulation.js:347-350` vs `Renderer.js:476-500` directly shows `sim.hype` and `sim.key` stepping every frame while their screen-level visual outputs are blocked by `presentation.performers`.
> 8. **Root Cause**:
>    During the pivot from character platformer to pure landscape visualizer, `resolveLandscapePresentation()` was used as a blanket kill-switch. Screen-wide musical effects (`_drawTranspositionWave`, `_drawHypeFrame`, `_drawDropImpact`, `_drawDropMotionBlur`) were mistakenly grouped under `presentation.performers`, and the superseded character/combat modules were never archived or excluded from staging.
> 9. **Recommended Correction**:
>    - Decouple screen-level musical atmosphere effects (`_drawTranspositionWave`, `_drawHypeFrame`, `_drawDropImpact`, `_drawDropMotionBlur`) from `presentation.performers` (or if intentionally retired for `alpine`, stop stepping `KeyDirector.waveProgress` and `HypeDirector.dropFlash` in `Simulation.js`).
>    - Guard the `Renderer` constructor rest-length table precomputation (`Renderer.js:195-198`) and lazy-load `InhabitedShore.js` only when `presentation.inhabitants` is `true`.
>    - Either expose an explicit `?cast=on` / legacy mode query parameter in `resolveLandscapePresentation()` or move the 44 unreachable modules out of the production `_site/src/` bundle in `tools/stage-site.mjs`.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small–Medium (2–4 hours). **Regression Risk**: Low (existing tests in `test/landscapePresentation.test.js` and `test/rendererDrawables.test.js` explicitly test `resolveLandscapePresentation`).
> 11. **Verification Criteria**:
>     - Verify `KeyDirector` and `HypeDirector` either render their intended non-performer screen effects or do not waste 120 Hz CPU cycles when disabled.
>     - Verify `Renderer` constructor does not build `_midioLengths`/`_broshiLengths`/`_midasusLengths`/`_enemyLengths` when `performers === false`.
>     - Run `node --test test/landscapePresentation.test.js test/rendererDrawables.test.js`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-02"></a>

### F-02 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:77), lines 77–120. [Current independently verified disposition](03-verified-findings.md#f-02).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-02`
>
> 1. **Unique Finding ID**: `F-02`
> 2. **Title & Affected Subsystem**: Undocumented "One-World Mode" (`ALL_WORLDS = false`) Hides the 8-World Chooser by Default, Contradicting Title Screen UI Copy and `Readme.md` (`src/main.js`, `index.html`, `Readme.md`)
> 3. **Classification**: `confirmed defect` / `maintainability issue`
> 4. **Severity & Expected Impact**: **High (P0/P1)** — Every user visiting the application without the undocumented `?worlds=all` URL parameter is told on the title screen *"Drop a song. Pick a world. Watch the landscape carry the music. Every world paints your recording differently"*, yet dropping a song never shows the world picker and forces playback into `The Range` (`alpine`), making 7 of the 8 worlds inaccessible from the UI.
> 5. **Exact File Paths & Line References**:
>    - `src/main.js:174-175, 1428-1430, 1480-1493`
>    - `index.html:43-44, 87-93, 98-115`
>    - `Readme.md:28-30, 40, 136-155`
>    - `tools/lib/allWorlds.mjs:4-8`
> 6. **Explanation of Observed Implementation**:
>    - `src/main.js:174-175` defines:
>      ```js
>      const ALL_WORLDS = typeof location !== 'undefined' && new URLSearchParams(location.search).get('worlds') === 'all';
>      const ONE_WORLD_ID = DEFAULT_WORLD_ID;
>      ```
>    - At boot (`src/main.js:1428-1430`), `if (!ALL_WORLDS && titleWorldRowEl) titleWorldRowEl.classList.add('hidden')` hides the title-screen world pill selector.
>    - When a song finishes loading (`src/main.js:1480-1486`), `offerWorldsThenStart(data, extra)` checks:
>      ```js
>      if (!ALL_WORLDS || !worldSelectEl || !worldCardsEl) {
>        data.worldId = resolveWorldId(ONE_WORLD_ID);
>        lastWorldId = data.worldId;
>        startConfirmedWorld(data, extra);
>        return;
>      }
>      ```
>    - Meanwhile, `index.html:43-44` displays:
>      ```html
>      <p class="titlePremise">Drop a song. Pick a world. Watch the landscape carry the music.</p>
>      <p class="titleSub">Every world paints your recording differently.</p>
>      ```
>    - And `Readme.md:28-30` states: *"Dropping an audio file analyses it in the browser... then pauses on a world chooser before playback starts. Pick a world (`1`–`8`, arrow keys + `Enter`, or click a card)..."* without ever mentioning `?worlds=all`.
>    - Furthermore, `Readme.md:40` claims *"the built-in demo... are no longer part of the page"*, whereas `index.html:80` still renders `<button id="demoBtn" class="titleSecondaryLink" type="button">Play a sample</button>` wired to `startDemoSample()` (`src/main.js:3213`).
> 7. **Supporting Evidence**:
>    - `tools/lib/allWorlds.mjs:4-8` (`withAllWorlds(url)`) had to be written specifically so Playwright smoke scripts (`tools/smoke.mjs`, `tools/worlds-smoke.mjs`) could append `?worlds=all` to test the world chooser that normal users never see.
> 8. **Root Cause**:
>    A late commit locked default navigation to `The Range` (`ONE_WORLD_ID = 'alpine'`) via `ALL_WORLDS`, but neither the title screen HTML copy (`index.html:43-44`) nor `Readme.md` was updated, or an accessible UI toggle ("Explore all 8 worlds") was omitted.
> 9. **Recommended Correction**:
>    - Either restore the world chooser / title world pills in default mode (with `The Range` pre-selected as the recommended default), OR update `index.html:43-44` and `Readme.md` to accurately describe `The Range` as the default experience while providing an explicit UI toggle button on the title screen / HUD to switch among all 8 worlds without requiring an undocumented URL query parameter.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Trivial (1 hour). **Regression Risk**: Very Low.
> 11. **Verification Criteria**:
>     - Title screen copy, `Readme.md`, and actual application behavior after dropping a file or clicking "Play a sample" agree 100%.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-03"></a>

### F-03 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:123), lines 123–160. [Current independently verified disposition](03-verified-findings.md#f-03).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-03`
>
> 1. **Unique Finding ID**: `F-03`
> 2. **Title & Affected Subsystem**: Unconditional SoundFont / Synth Engine Initialization, HTTP Probing, and 15 Orphaned DOM ID Lookups on Every Audio Load (`src/main.js`, `index.html`, `src/audio/SoundfontLibrary.js`)
> 3. **Classification**: `maintainability issue` / `performance issue` / `confirmed defect`
> 4. **Severity & Expected Impact**: **Medium–High (P1)** — Every audio load initializes `SimpleSynth`, `Sf2Synth`, `SynthRouter`, `SoundfontLibrary`, and `FontRecommender`, subscribes the synth to `Conductor`, and issues HTTP requests to `./soundfonts/manifest.json` and `./soundfonts/` (and downloads/parses any `.sf2`/`.zip` found there), even though raw audio playback immediately mutes the synth (`muteTimelineSynth = true`) and all 12 SoundFont UI elements were deleted from `index.html`.
> 5. **Exact File Paths & Line References**:
>    - `src/main.js:200-205, 222-231, 837-856, 868-1155, 4089`
>    - `index.html:1-408`
>    - `src/audio/SoundfontLibrary.js:186-230`
> 6. **Explanation of Observed Implementation**:
>    - `src/main.js:200-231` queries 15 DOM IDs that do not exist anywhere in `index.html`:
>      - `sfFileInput` (`line 200`), `sfDirInput` (`line 201`), `sfDirBtn` (`line 202`), `seedInput` (`line 203`), `seedRandomBtn` (`line 204`), `settingsBtn` (`line 205`), `fontModal` (`line 222`), `fontModalTitle` (`line 223`), `fontModalClose` (`line 224`), `fontModalList` (`line 225`), `fontHiddenToggle` (`line 226`), `fontModalFileInput` (`line 227`), `fontModalDirInput` (`line 228`), `fontModalDirBtn` (`line 229`), `fontAuditionStatus` (`line 230`).
>    - Despite the UI being removed (`Readme.md:40` notes *"MIDI drop, SoundFont loading... are no longer part of the page"*), `bootAudioOnce()` (`src/main.js:837-856`) unconditionally executes:
>      ```js
>      const fallback = new SimpleSynth(audioEngine.ctx, audioEngine.master);
>      sf2Synth = new Sf2Synth(audioEngine.ctx, audioEngine.master);
>      synth = new SynthRouter(sf2Synth, fallback);
>      synth.connectConductor(conductor);
>      fontLibrary = new SoundfontLibrary(audioEngine.ctx, audioEngine.master);
>      fontRecommender = new FontRecommender(fontLibrary, sf2Synth, { ... });
>      ...
>      fontLibrary.autoLoadFromServer('./soundfonts/')
>        .then((added) => { if (added > 0) onFontsAdded(); })
>      ```
>    - Furthermore, pressing `G` during playback (`src/main.js:4089`) still calls `openFontModal('list')`, which silently returns because `fontModalEl` is `null`.
> 7. **Supporting Evidence**:
>    - Automated cross-check of `document.getElementById(...)` calls in `src/main.js` against `id="..."` attributes in `index.html` confirmed all 15 IDs are absent from `index.html`.
>    - `src/main.js:846` triggers `fontLibrary.autoLoadFromServer('./soundfonts/')` on the first user audio interaction.
> 8. **Root Cause**:
>    The SoundFont and seed controls were stripped from `index.html` when simplifying the title screen, but ~320 lines of SoundFont modal/library management (`src/main.js:837-1155`) and keyboard shortcuts (`line 4089`) were left active in `src/main.js`.
> 9. **Recommended Correction**:
>    - Lazy-initialize `SimpleSynth` only when `startDemoSample()` is invoked (the only remaining path where `muteTimelineSynth` is `false`), and remove or gate `Sf2Synth`, `SoundfontLibrary.autoLoadFromServer()`, `FontRecommender`, and the 15 dead DOM lookups in `src/main.js`.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small (1–2 hours). **Regression Risk**: Low.
> 11. **Verification Criteria**:
>     - Loading a local audio file or URL no longer triggers network requests to `./soundfonts/manifest.json` or `./soundfonts/`.
>     - `startDemoSample()` ("Play a sample") still plays audio via `SimpleSynth`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-04"></a>

### F-04 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:163), lines 163–223. [Current independently verified disposition](03-verified-findings.md#f-04).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-04`
>
> 1. **Unique Finding ID**: `F-04`
> 2. **Title & Affected Subsystem**: Race Condition in `loadAudioFiles()` Drops ID3 Title Metadata from `lastSongName` and Drops Late-Arriving Lyrics When `wholeSong` Is Cached or Unused (`src/main.js`)
> 3. **Classification**: `confirmed defect`
> 4. **Severity & Expected Impact**: **High (P0)** — (1) Local audio files with ID3 title tags always display their raw filename instead of the ID3 title on the Complete screen and in exported video filenames (`lastSongName`). (2) Whenever LRCLIB lyric resolution takes >2,000 ms (common when `LyricGrounding.js` walks multiple search rungs, each with a 6,000 ms timeout) AND the song either hits `AnalysisCache` (~150 ms) or is <30 seconds / a stem drop (`openingFirst === false`), the resolved lyrics are written to `data.lyricSections` and `data.syncedLyrics` after `Simulation` is already built and **never applied to the running `sim.biomes`**, losing all lyric section labels and symbols for the entire play session.
> 5. **Exact File Paths & Line References**:
>    - `src/main.js:1730-1755` (`confirmWorld` and `LYRICS_START_WAIT_MS = 2000`)
>    - `src/main.js:2474-2503` (`resolveLyricsForAudio`)
>    - `src/main.js:2633, 2709-2801, 2825`
>    - `src/lyrics/LyricsClient.js:7` (`TIMEOUT_MS = 6000`)
>    - `src/lyrics/LyricGrounding.js:145-190`
> 6. **Explanation of Observed Implementation**:
>    In `loadAudioFiles()` (`src/main.js:2633`), `const lyricsPromise = resolveLyricsForAudio(...)` is started without `await`.
>    - At `src/main.js:2746` (immediately after `analysis` finishes, ~0.4s for an opening slice), `main.js` executes:
>      ```js
>      data.lyricIdentity = mergeSourceIdentity({ sourceMetadata, tagIdentity: null, durationSec: audioBuffer.duration });
>      ```
>      Notice `tagIdentity: null`!
>    - At `src/main.js:2825`, before `lyricsPromise` has necessarily resolved (since `resolveLyricsForAudio` awaits `fetchLyricsCached`), `main.js` sets:
>      ```js
>      lastSongName = data.sourceTrack?.title || data.lyricIdentity?.title || selectedFiles[0].name || 'song';
>      ```
>      For any local file (`sourceMetadata === null`), `data.lyricIdentity.title` is `null` if `lyricsPromise` is still in flight, so `lastSongName` falls back to `selectedFiles[0].name`. When `lyricsPromise` resolves later (`lines 2786-2790`), it sets `data.lyricIdentity = lyricIdentity`, but **never updates `lastSongName`**.
>    - Worse, look at what happens when `lyricsPromise` resolves after `confirmWorld()`'s 2,000 ms timeout (`LYRICS_START_WAIT_MS = 2000` at `line 1734`):
>      ```js
>      const lyricsReady = lyricsPromise.then(({ identity: lyricIdentity, lyricSections, syncedLyrics }) => {
>        if (!canUpdatePrepared()) return null;
>        data.lyricIdentity = lyricIdentity;
>        data.lyricSections = lyricSections;
>        data.syncedLyrics = syncedLyrics;
>        ...
>      ```
>      If `openingFirst` was `false` (songs < 30s or stem drops), OR if `fullAnalysis` resolved before `lyricsPromise` (for example, `lookUp()` in `fullAnalysis` at `line 2732` hits IndexedDB `AnalysisCache` after just `150` ms and triggers `adoptFullAnalysisLive(opened)` at ~160 ms), then by the time `lyricsPromise` resolves at e.g. 2,500 ms, `wholeSong` has *already* settled! `lyricsReady` mutates `data.lyricSections` and `data.syncedLyrics`, but nothing ever notifies `sim.biomes` or calls `adoptFullAnalysisLive(data)`.
> 7. **Supporting Evidence**:
>    - `src/main.js:2726-2738` shows `fullAnalysis` waits 150 ms and then calls `lookUp()` (IndexedDB cache read, ~5–15 ms). On any replayed song, `wholeSong` settles at ~165 ms.
>    - `confirmWorld()` (`line 1734`) waits up to `2000` ms for `lyricsReady`, or in default `ALL_WORLDS = false` mode (`offerWorldsThenStart`, `line 1480`), `startConfirmedWorld` is called **immediately without even waiting the 2,000 ms `LYRICS_START_WAIT_MS`** because `offerWorldsThenStart` calls `startConfirmedWorld(data, extra)` directly at `line 1484`, bypassing `confirmWorld()` (`line 1730`) entirely!
>    - Wait — verify `src/main.js:1480-1486`:
>      ```js
>      if (!ALL_WORLDS || !worldSelectEl || !worldCardsEl) {
>        data.worldId = resolveWorldId(ONE_WORLD_ID);
>        lastWorldId = data.worldId;
>        startConfirmedWorld(data, extra);
>        return;
>      }
>      ```
>      Because `ALL_WORLDS` is `false` by default (`F-02`), `offerWorldsThenStart` calls `startConfirmedWorld(data, extra)` **immediately** without awaiting `lyricsReady` at all! And if the song is in `AnalysisCache` (so `wholeSong` settles in ~165 ms while `lyricsPromise` network fetch takes ~400–3,000 ms), `lyricsPromise` settles *after* both `startConfirmedWorld` and `wholeSong`, so lyrics are lost on 100% of cached songs in default mode!
> 8. **Root Cause**:
>    1. ID3 tag reading (`Id3Reader.js`) and network lyric fetching (`fetchLyricsCached`) are coupled inside a single async function `resolveLyricsForAudio()`, delaying local ID3 tag availability until the network request finishes.
>    2. `offerWorldsThenStart()` bypasses `confirmWorld()`'s `LYRICS_START_WAIT_MS` wait when `ALL_WORLDS` is `false`.
>    3. `lyricsPromise.then()` (`line 2786`) assumes `wholeSong` will settle *after* `lyricsPromise`, failing to update the live simulation if `Simulation` is already running and `wholeSong` has already settled (or was not used).
> 9. **Recommended Correction**:
>    1. Decouple fast local ID3 tag extraction (`resolveIdentity`) from network lyric fetching so `data.lyricIdentity` and `lastSongName` are populated before `offerWorldsThenStart()`.
>    2. In `lyricsPromise.then()` (`src/main.js:2786`), update `lastSongName = data.sourceTrack?.title || lyricIdentity?.title || lastSongName`, and if `running && sim && lastTimelineData === data && !fullAnalysisPending`, apply the newly arrived `lyricSections` and `syncedLyrics` to the live simulation (via `adoptFullAnalysisLive(data)` or in-place `sim.biomes` section fusion).
>    3. In `offerWorldsThenStart()` (`src/main.js:1480`), await the bounded `lyricsReady` race (up to `LYRICS_START_WAIT_MS`) before calling `startConfirmedWorld()` just as `confirmWorld()` does.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small (1–2 hours). **Regression Risk**: Low.
> 11. **Verification Criteria**:
>     - Unit/integration test where `lyricsPromise` resolves at 500 ms and `AnalysisCache` resolves at 150 ms in default (`ALL_WORLDS = false`) mode: verify `sim.biomes._syncedLyrics` and `lastSongName` reflect the resolved lyrics and ID3 title.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-05"></a>

### F-05 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:224), lines 224–262. [Current independently verified disposition](03-verified-findings.md#f-05).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-05`
>
> 1. **Unique Finding ID**: `F-05`
> 2. **Title & Affected Subsystem**: Root Cause of "Cartoonish, Geometrically Simplistic, and Visually Repetitive" Appearance in the 7 Non-Alpine Worlds: Screen-Locked 2D Primitives Over Uniform 4-Layer Flat-Filled Cutout Strips (`src/world/painters/*.js`, `src/world/SilhouetteGenerator.js`, `src/world/WorldDraw.js`)
> 3. **Classification**: `improvement opportunity` / `architectural risk`
> 4. **Severity & Expected Impact**: **High (P1)** — Explains why all 7 non-alpine worlds (`city`, `farside`, `fathom`, `foundry`, `nave`, `redline`, `understory`) look like flat 2D vector art or repetitive paper cutouts with broken perspective cues.
> 5. **Exact File Paths & Line References**:
>    - `src/world/SilhouetteGenerator.js:689-750`
>    - `src/world/WorldDraw.js:97-155`
>    - `src/world/painters/drawFoundry.js:129-187`
>    - `src/world/painters/drawNave.js:110-149`
>    - `src/world/painters/drawRedline.js:165-217`
>    - `src/world/painters/drawFarside.js:39-76, 182-197`
>    - `src/world/painters/drawUnderstory.js:142-178`
>    - `src/world/painters/drawCity.js:184-265`
>    - `src/world/painters/drawFathom.js:96-175`
> 6. **Explanation of Observed Implementation**:
>    1. **Identical 4-Strip 1D Height-Array Architecture Across All 7 Worlds**:
>       - Every non-alpine world calls `mgr._drawLayer(ctx, canvas, 'L2'..'L5', ...)` (`WorldDraw.js:97-146`), which tiles a `2048×320` offscreen canvas generated by `generateSilhouette()` (`SilhouetteGenerator.js:689-750`).
>       - Regardless of whether the world is an underwater trench (`fathom`), a Gothic cathedral (`nave`), a forest (`understory`), or an industrial foundry (`foundry`), each layer is a 1D height array `heights[i]` filled with a single flat color (`ctx.fillStyle = shiftLightness(color, (fillLift || 0) - 0.02)` at `SilhouetteGenerator.js:704`) and a 1.5px stroke (`line 725`).
>    2. **Screen-Locked Flat Geometric Primitives Over Scrolling Parallax**:
>       - **`drawFoundry.js`**: `drawMills` (`lines 129-151`) draws 4 screen-fixed `ctx.arc` circles on vertical sticks (`x = w * (0.14 + i * 0.24)`), and `drawMachinery` (`lines 153-187`) draws 3 screen-fixed axis-aligned `ctx.rect` boxes (`x = w * (0.22 + machine * 0.29)`) that sit completely stationary in screen space while `L2–L5` and the ground scroll horizontally past them.
>       - **`drawNave.js`**: `drawVault` (`lines 110-149`) strokes 3 screen-fixed Bezier arches (`cx = w * 0.55`) and a 12-spoke pie-chart circle (`for (let pane = 0; pane < 12; pane++)`) locked to the center of the screen while `L2–L5` columns scroll horizontally behind and in front of it.
>       - **`drawRedline.js`**: `drawRoad` (`lines 182-217`) fills a static forward-vanishing perspective road polygon (`moveTo(w * 0.14, h)` -> `lineTo(vx - roadTopW, vy)`) on top of a left-to-right side-scrolling ground (`worldX`) and horizontally scrolling reflector posts (`drawReflectors`, `lines 165-180`), creating two mutually contradictory camera motion vectors (into-the-screen vs left-to-right).
>       - **`drawFarside.js`**: `drawPrimary` (`lines 39-76`) strokes the entire `0..2π` planetary ring ellipse (`ctx.ellipse(0, 0, R * 2.35, R * 0.42, 0, 0, Math.PI * 2)`) *before* drawing the opaque planet circle (`lines 56-62`) and never strokes the front `0..π` arc in front of the planet, so the ring disappears behind the planet on both sides! It then draws 6 flat axis-aligned `ctx.fillRect` horizontal bars across the planet (`lines 65-69`) and 4 screen-fixed `ctx.arc` dots on the ground (`drawSurfaceTraces`, `lines 182-197`).
>       - **`drawUnderstory.js`**: `drawCanopy` (`lines 142-178`) loops `i = -1..5` and draws 7 identical Bezier trunks topped by a single giant flat `ctx.ellipse` (`spacing * 0.69` wide) with only a binary `treeIndex % 2` height toggle (`(treeIndex % 2) * h * 0.04`).
> 7. **Supporting Evidence**:
>    - Direct source inspection of `src/world/painters/draw*.js` (all 7 files, lines cited above).
> 8. **Root Cause**:
>    The 7 non-alpine worlds were implemented as lightweight 2D procedural overlays (~180–280 lines each) sharing the legacy 1D heightfield strip generator, without world-anchored parallax coordinates for their foreground signatures or multi-lobe/multi-tone shading.
> 9. **Recommended Correction**:
>    - Anchor foreground signature structures (`drawMachinery`, `drawMills`, `drawVault`, `drawSurfaceTraces`) to `worldX` parallax rather than fixed screen fractions (`w * ...`).
>    - Fix `drawFarside.js:39-76` by stroking the back half of the planetary ring (`Math.PI` to `Math.PI * 2`) before the planet disc, curving atmospheric bands with `ctx.ellipse` arcs clipped to the sphere, and stroking the front half (`0` to `Math.PI`) after the planet disc.
>    - Fix `drawRedline.js:182-217` so road perspective lines and reflector posts share a consistent side-scrolling parallax or curved horizon spline.
>    - Replace the single flat `ctx.ellipse` crown in `drawUnderstory.js:173` with multi-lobe procedural foliage clusters varied by deterministic per-tree hashes (`hashSeed(treeIndex)`).
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Medium (1–2 days across the 7 painters). **Regression Risk**: Low (`worldContract.test.js` only constrains which `mgr` properties painters read).
> 11. **Verification Criteria**:
>     - Visual inspection via `node tools/worlds-smoke.mjs` confirms zero screen-frozen foreground props over scrolling ground, proper front/back ring occlusion in `farside`, and non-repetitive foliage in `understory`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-06"></a>

### F-06 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:265), lines 265–296. [Current independently verified disposition](03-verified-findings.md#f-06).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-06`
>
> 1. **Unique Finding ID**: `F-06`
> 2. **Title & Affected Subsystem**: Root Cause of Hybrid 2D/3D Visual Clash and Distant Corridor Cutoff in Range v2 (`src/world/BiomeManager.js`, `src/world/SpaceRidge.js`, `src/world/alpine/RangeSkyComposition.js`, `src/world/alpine/RangeScene.js`)
> 3. **Classification**: `improvement opportunity` / `architectural risk`
> 4. **Severity & Expected Impact**: **High (P1)** — Explains why Range v2 (`alpine`), despite using real USGS/SRTM DEM data and ACES-tonemapped WebGL2 shaders, can still look like a collage of outdated 3D terrain pasted over a 2D cartoon sky.
> 5. **Exact File Paths & Line References**:
>    - `src/world/BiomeManager.js:2618-2812, 2946-2957, 4586, 4869-4905, 5464-5528`
>    - `src/world/SpaceRidge.js:360-411`
>    - `src/world/alpine/RangeSkyComposition.js:49-63, 77-90, 106-134`
>    - `src/world/alpine/RangeScene.js:1535-1619`
> 6. **Explanation of Observed Implementation**:
>    In `BiomeManager.draw()` (`lines 2610-2957`), Range v2 does not render a unified 3D scene. Instead, it interleaves 2D Canvas drawing and 3D WebGL2 partition blits:
>    1. **2D Sky & Flat 2D Moon (`BiomeManager.js:2618, 2705-2716`, `RangeSkyComposition.js:49-63`)**: The sky is a 3-stop 2D linear gradient (`ctx.createLinearGradient`). The moon is a flat 2D `ctx.arc` with 5 hardcoded radial-gradient circles (`drawMoonMaria`: `basins = [[-0.28, -0.22, 0.34], ...]`) rather than a 3D sphere lit by the sun direction (contrast `ridgeview/src/engine/Sky.js:50-62`, which computes 3D spherical normals `nrm` and procedural `vnoise` maria in GLSL).
>    2. **2D Vertical-Rectangle Aurora (`SpaceRidge.js:389-409`)**: `spaceRidge.drawAurora` loops over 29 node segments × 6 columns (`174` iterations) and draws axis-aligned 2D `ctx.fillRect(0, -1, w + 0.6, 1 + AURORA_SKIRT)` bars along a 1D polyline (`pts`).
>    3. **2D Scaled-Circle Cloud Ellipses (`RangeSkyComposition.js:106-134`)**: `drawRangeClouds` draws 7 banks × 7 puffs (`49` puffs) using 2D `ctx.scale(1, ry / rx); ctx.arc(...)` radial gradients in screen space, which do not cast shadows on the 3D terrain during daytime (`RangeScene.js:1381`: `u.uMoonClouds.value = frame.light?.celestial?.body === 'moon' ? 1 : 0` — cloud occlusion on terrain is **only enabled when the active celestial body is the moon, never the sun**!).
>    4. **Abrupt 3D DEM Corridor Termination Against 2D Ocean/Sky (`BiomeManager.js:2784-2788`)**: The baked DEM packages cover a finite `25–48 km` box (`385×385` grid). Beyond the far partition's outer tile edge, there is no low-resolution horizon skirt or Earth-curvature falloff. As verified in `docs/superpowers/plans/evidence/teton-jackson-lake-cast-peak.jpg` and `tombstone-north-klondike-forest-10s.jpg`, where the DEM box ends, the 3D mountain mesh cuts off sharply against a flat 2D blue horizontal band (`_drawOcean` / sky horizon).
>    5. **2D Screen-Space Blurred Alpenglow Band (`_drawCrestLight`, `BiomeManager.js:5464-5528`)**: Instead of lighting distant ridges solely via 3D surface normals and horizon shadow maps, `_drawCrestLight` strokes a 2D musical EQ polyline (`_horizonEqPoints`) onto an offscreen canvas with `bctx.filter = 'blur(3px)'`, masks it to `far` partition alpha via `destination-in`, and composites it with `screen` blend mode across the 3D mountain face.
> 7. **Supporting Evidence**:
>    - Visual inspection of `docs/superpowers/plans/evidence/teton-jackson-lake-inapp-10s.jpg`, `teton-jackson-lake-cast-peak.jpg`, and `tombstone-north-klondike-forest-10s.jpg`.
>    - `RangeScene.js:1381` confirms `u.uMoonClouds.value` disables 3D cloud shadows whenever the sun is out (`body === 'sun'`).
> 8. **Root Cause**:
>    Range v2 was built by slotting 3D terrain partitions (`far`, `mid`, `near`) into the legacy 8-layer 2D parallax painter stack (`L2`, `L4`, `L5`) rather than rendering sky, clouds, atmosphere, and terrain in a single coherent WebGL2 pass.
> 9. **Recommended Correction**:
>    - Enable `uCloudCount` cloud shadow projection on terrain during daytime (`body === 'sun'`) as well as moonlight in `RangeScene.js:1381-1383`.
>    - Add a distant horizon skirt / low-LOD DEM ring or atmospheric horizon fade at the outer boundary of the `far` band in `TerrainMaterial.js` so finite DEM corridors blend into the horizon haze instead of terminating in a hard geometric cliff against the 2D sky/ocean band.
>    - Port `ridgeview/src/engine/Sky.js` and `Clouds.js` (or render sky/clouds/aurora inside `RangeScene` WebGL2) so sky, clouds, moon, and terrain share the same 3D camera projection and ACES tonemapper.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Medium–Large (4 hours for daytime cloud shadows + far-edge horizon fade; 2–3 days for full WebGL2 sky integration). **Regression Risk**: Low–Medium.
> 11. **Verification Criteria**:
>     - Distant DEM box boundaries no longer show a hard step against the sky/ocean band in `teton-jackson-lake` and `tombstone-north-klondike`.
>     - Cloud banks cast subtle drifting shadows across sunlit slopes as well as moonlit slopes.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-07"></a>

### F-07 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:299), lines 299–338. [Current independently verified disposition](03-verified-findings.md#f-07).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-07`
>
> 1. **Unique Finding ID**: `F-07`
> 2. **Title & Affected Subsystem**: Range v2 Forest & Terrain Detail Limitations: Uniform 13m Lattice Without Stand Clumping, Unshadowed Direct Light in Tour Mode, and Yaw-Only Mid-Range Billboards (`src/world/alpine/ForestCover.js`, `src/world/alpine/ForestGL.js`, `src/world/alpine/RangeScene.js`)
> 3. **Classification**: `improvement opportunity` / `performance issue`
> 4. **Severity & Expected Impact**: **Medium–High (P1/P2)** — Explains why forested slopes in Range v2 can appear evenly polka-dotted or flatly lit during the Teton tour, and why mid-range trees (`1.2–8 km`) foreshorten when viewed from high camera pitch angles.
> 5. **Exact File Paths & Line References**:
>    - `src/world/alpine/ForestCover.js:20-21, 66-87, 221-244`
>    - `src/world/alpine/ForestGL.js:134-166`
>    - `src/world/alpine/RangeScene.js:701-704, 728-741`
>    - `src/world/alpine/TerrainMaterial.js:356-383`
> 6. **Explanation of Observed Implementation**:
>    1. **Uniform 13m Jittered Grid (`LATTICE_M = 13`) Without Spatial Clumping**:
>       - In `ForestCover.js:221-226`, candidate trees are placed on a uniform `13m × 13m` grid (`LATTICE_M = 13`), and eligibility (`line 224`: `if (u01(h0) > density) continue;`) tests an **independent white-noise hash `hash2(ix, iz, seed)` per cell** without any multi-scale stand/clearing modulation (unlike `ridgeview/src/engine/landcover.glsl.js:60-69`, which modulates forest cover with `c.fM`, `c.fS`, moisture, and avalanche chutes `chute`).
>       - Consequently, wherever slope and elevation permit trees, `ForestCover.js` produces a statistically uniform Poisson-like polka-dot distribution without natural meadow clearings, timberline krummholz islands, or avalanche slide paths.
>    2. **Horizon Self-Shadowing Disabled in Tour Mode (`RangeScene.js:701-704`)**:
>       - In `RangeScene.js:701-704`:
>         ```js
>         // Baked horizon for terrain sun visibility (not for tour windows,
>         // whose terrain streams; they keep the unshadowed key).
>         const horizonOptions = { maxSize: this.budget === 'mobile' ? 192 : 256 };
>         const horizonCost = view.tour || !cpu.data?.grid ? 0 : horizonBytes(cpu.data.grid, horizonOptions);
>         ```
>       - Because `view.tour` sets `horizonCost = 0`, `uHorizonSize` remains `(0, 0)` throughout the entire Teton Range Tour (`teton-range-tour`). In `TerrainMaterial.js:368` (`horizonVisibility`), `if (uHorizonSize.x < 1.5) return 1.0;` — meaning **peaks cast zero terrain shadows across valleys during the entire Teton Range Tour**!
>    3. **Yaw-Only Cylindrical Billboards in `BOARD_VERT` (`ForestGL.js:146-149`)**:
>       - Mid-range trees (`1,200m–8,000m`, which comprise ~90% of visible trees) use `BOARD_VERT`, which zeros `toCam.y = 0.0` (`line 147`) and extrudes vertices strictly along world `+Y` (`position.y * iSize.x`). When the camera looks down from high altitude (common in `teton-range-tour` and high-AGL views), the flat vertical cards are viewed at grazing vertical angles without a canopy-top cap or pitch tilt compensation.
> 7. **Supporting Evidence**:
>    - `ForestCover.js:223-237` (white-noise `u01(h0) > density` vs `TerrainMaterial.js:585-601` which actually computes `standNoise` and `chute` for the shader's ground tint, meaning the ground shader paints avalanche chutes and stand clearings while `ForestCover.js` plants 3D trees right on top of them!).
>    - `RangeScene.js:701-704` explicitly disables `bakeHorizonAsync` when `view.tour` is truthy.
> 8. **Root Cause**:
>    1. `ForestCover.js` did not port the `standNoise` and avalanche `chute` masks from `TerrainMaterial.js:585-601`, causing a mismatch between where the terrain shader paints forest cover and where `ForestCover.js` places 3D tree instances.
>    2. `bakeHorizonAsync` (`TerrainOcclusion.js`) was skipped for `view.tour` even though `cpu.data.grid` is already resident on the CPU at `256×256` max resolution (`horizonOptions = { maxSize: 256 }` costs only `256 × 256 × 4 = 256 KB`!).
> 9. **Recommended Correction**:
>    - Enable `bakeHorizonAsync(cpu.data, horizonOptions)` for `view.tour` in `RangeScene.js:704` (at `maxSize: 256`, the coarse horizon map over `cpu.data` takes only 256 KB of GPU memory and <40 ms of async yielded CPU work, restoring dramatic mountain cast shadows across Jackson Lake and the Teton valleys during the tour).
>    - Port the `standNoise` (`valueNoise2D(worldXZ / 260.0)`) and avalanche `chute` masks from `TerrainMaterial.js:585-601` into `ForestCover.js:230-238` so 3D tree instances respect natural clearings and avalanche paths and align with the ground shader's forest mask.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small–Medium (3–4 hours). **Regression Risk**: Low.
> 11. **Verification Criteria**:
>     - `uHorizonSize.x > 0` during `teton-range-tour`, producing cast shadows at low sun/moon angles.
>     - 3D tree placement in `ForestCover.js` exhibits natural stand clumping and leaves steep concave avalanche chutes clear of trees.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-08"></a>

### F-08 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:341), lines 341–380. [Current independently verified disposition](03-verified-findings.md#f-08).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-08`
>
> 1. **Unique Finding ID**: `F-08`
> 2. **Title & Affected Subsystem**: `HighlightReel` Checks Non-Existent Performer Properties on `Simulation`, Breaking Peak-Moment Frame Diversity (`src/render/Renderer.js`, `src/render/HighlightReel.js`)
> 3. **Classification**: `confirmed defect`
> 4. **Severity & Expected Impact**: **Medium (P2)** — `HighlightReel` (which captures the 3 post-song Polaroid snapshots displayed on the Complete screen) checks `sim.midasus?.voyage?.phase === 'WINDUP'`, `sim.broshi?.burrow?.phase === 'DIG_IN'`, and `sim._atlasDetonated` to boost salience and classify moment kinds (`voyage`, `burrow`, `apotheosis`). Because those properties never exist on `Simulation`, `HighlightReel` never captures those moment categories and relies solely on raw energy/drop/fever scalars (where `sim.fever.level` is also permanently `0`!).
> 5. **Exact File Paths & Line References**:
>    - `src/render/Renderer.js:567-598`
>    - `src/render/HighlightReel.js:35-110`
>    - `src/sim/Simulation.js:94-160`
> 6. **Explanation of Observed Implementation**:
>    In `Renderer.js:574-589`:
>    ```js
>    const sal = frameSalience({
>      energy,
>      dropFlash: sim.hype ? sim.hype.dropFlash : 0,
>      voyageWindup: sim.midasus?.voyage?.phase === 'WINDUP',
>      burrowWindup: sim.broshi?.burrow?.phase === 'DIG_IN',
>      apotheosisAlert: sim.coda ? sim.coda.apotheosisAlert : 0,
>      atlasDetonated: !!sim._atlasDetonated,
>      fever: sim.fever ? sim.fever.level : 0,
>    });
>    ```
>    In `Simulation.js`:
>    - `sim.midasus` and `sim.broshi` are never created (`Simulation.js:94`).
>    - `sim.skyVoyage` is an independent `SkyVoyage` instance on `Simulation` (`this.skyVoyage = new SkyVoyage(...)` at `Simulation.js:116`), so checking `sim.midasus?.voyage?.phase` instead of `sim.skyVoyage?.phase` is always `false`.
>    - `sim.fever` is a frozen stub `{ level: 0, streak: 0, multiplier: 1, tier: 0 }` (`Simulation.js:111`).
>    - `sim._atlasDetonated` is never set anywhere in `Simulation.js`.
> 7. **Supporting Evidence**:
>    - `grep -rn "_atlasDetonated" src/` shows it only appears in `Renderer.js:580, 588` and `HighlightReel.js` — nowhere in `Simulation.js`.
> 8. **Root Cause**:
>    When `SkyVoyage` was moved from `sim.midasus.voyage` to `sim.skyVoyage` and `FeverDirector`/`Broshi` were removed from `Simulation`, `Renderer.js:574-589` was not updated to feed landscape-era peak moments (such as `sim.skyVoyage?.phase`, `sim.biomes?.sectionJustChanged`, `sim.biomes?.rangePresentation?.frame?.storm?.flash`, or `sim.biomes?.rangePresentation?.frame?.music?.landMoment01`).
> 9. **Recommended Correction**:
>    - Update `Renderer.js:574-589` and `HighlightReel.js` to wire `sim.skyVoyage?.phase === 'WINDUP'` and landscape peak moments (`landMoment01`, storm squall/lightning flash, glacier calving/retreat, section transition peaks) into `frameSalience()`.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small (1 hour). **Regression Risk**: Very Low.
> 11. **Verification Criteria**:
>     - `test/highlightReel.test.js` passes and verifies that landscape peak moments (land swell, storm flash, sky voyage) register distinct moment kinds in `HighlightReel`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-09"></a>

### F-09 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:381), lines 381–423. [Current independently verified disposition](03-verified-findings.md#f-09).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-09`
>
> 1. **Unique Finding ID**: `F-09`
> 2. **Title & Affected Subsystem**: Multi-Pass Synchronous WebGL2-to-2D-Canvas Readbacks, Redundant Texture Uploads (`captureBackdrop`), and `getImageData` Pipeline Stalls (`_readSkyline`) in Range v2 (`src/world/alpine/RangeScene.js`, `src/world/alpine/RangePresentation.js`, `src/world/BiomeManager.js`)
> 3. **Classification**: `performance issue`
> 4. **Severity & Expected Impact**: **High (P1)** — Every Range v2 frame performs 3 to 7 separate WebGL render-target-to-default-framebuffer blits followed by synchronous `ctx.drawImage(webglCanvas, ...)` copies into the 2D stage canvas, plus a reverse 2D-canvas-to-WebGL texture upload (`captureBackdrop`) every frame on lake views, plus a synchronous CPU `getImageData(0, 0, 96, 54)` readback (`_readSkyline`) every 0.25s, creating CPU/GPU synchronization stalls at high resolutions (1440p–4K).
> 5. **Exact File Paths & Line References**:
>    - `src/world/alpine/RangeScene.js:380-409` (`captureBackdrop`)
>    - `src/world/alpine/RangeScene.js:1535-1619` (`renderPartition`)
>    - `src/world/alpine/RangePresentation.js:814-850, 892-939` (`drawPartition`, `_compositeSides`)
>    - `src/world/BiomeManager.js:5464-5528` (`_drawCrestLight`)
>    - `src/world/BiomeManager.js:5563-5595` (`_readSkyline`)
> 6. **Explanation of Observed Implementation**:
>    Trace a single frame of Range v2 (`_drawRangeV2Scenic`, `BiomeManager.js:2946-2956`):
>    1. `pres.drawPartition(ctx, 'far', canvas)`:
>       - `RangeScene.renderPartition` renders the full scene depth pre-pass (`p.depthScene`) into `this.target` (and `this.ownership.A` if MSAA > 0), clears color, renders `p.scenes.far` (up to 4 layer passes if `softForest` is active: layers 0, 1, 2, 3), renders sun shafts (`this.shafts.render`), binds default framebuffer (`r.setRenderTarget(null)`), renders `_copyTexture` to copy `this.target.texture` to `this.canvas`, and returns `this.canvas`.
>       - `RangePresentation.drawPartition` calls `ctx.drawImage(img, 0, 0, stage.width, stage.height)` to copy the WebGL drawing buffer onto the 2D `<canvas>`.
>    2. `this._drawCrestLight(ctx, canvas, ..., pres.lastPartition)`:
>       - Draws blurred 2D stroke on `_crestBandCanvas`, copies to `_crestLightCanvas`, masks with `lctx.drawImage(mask.image, ...)` (`1` or `4` times when `mask.shafted` is true!), and composites onto `ctx` via `ctx.drawImage(light, ...)`.
>       - Calls `this._readSkyline(mask)` (`BiomeManager.js:5563`), which every `0.25s` draws `mask.image` into a `96×54` 2D canvas and executes synchronous `read.getImageData(0, 0, 96, 54)`, forcing the browser to flush the GPU pipeline and read pixels back to CPU RAM!
>    3. `pres.drawPartition(ctx, 'mid', canvas)`:
>       - Before rendering `mid`, `RangePresentation.js:820` calls `this.scene.captureBackdrop(ctx, stage, this.frame)`.
>       - `captureBackdrop` (`RangeScene.js:405`) copies the entire 2D stage `<canvas>` into a half-resolution `OffscreenCanvas` (`b.ctx.drawImage(ctx.canvas, ...)`) and sets `b.texture.needsUpdate = true` on a `THREE.CanvasTexture`, forcing WebGL to `texImage2D` upload the 2D canvas back to the GPU!
>       - Next, `_prepareMirror` (`RangeScene.js:424-481`) renders the reflected scene into `m.target` (up to 4 passes when `softForest` is true).
>       - Then `renderPartition('mid')` renders `p.scenes.mid` (up to 4 passes), copies `this.target` to `this.canvas`, and `ctx.drawImage` blits `this.canvas` back to the 2D `<canvas>`.
>    4. `pres.drawPartition(ctx, 'near', canvas)`:
>       - Renders `p.scenes.near` (up to 4 passes), copies `this.target` to `this.canvas`, and `ctx.drawImage` blits `this.canvas` to the 2D `<canvas>`.
>    5. During a biome transition (`this.incomingViewId != null`), `_compositeSides` (`RangePresentation.js:892-939`) doubles all of the above for `side A` and `side B`, and then performs **34 clipped full-screen `sctx.drawImage` blits per partition** (`17` spans × 2 sides for `V2_TRAVEL_BANDS = 16`) into `this._scratch` before copying `this._scratch` to `ctx`!
> 7. **Supporting Evidence**:
>    - `docs/teton-tour-validation.md` records that on a 2560×1440 viewport in headless Chromium, Teton tour frame times averaged `38.6–41.3 ms` (~24–26 fps), dropping the `PerfGovernor` to quality rung 6.
>    - `_readSkyline` (`BiomeManager.js:5588`) is unnecessary in Range v2 because `RangeScene` already bakes the terrain horizon (`bakeHorizonAsync`) and has the exact 3D camera pose and DEM heights in CPU memory (`p.data`)!
> 8. **Root Cause**:
>    Compositing 3D depth bands via intermediate 2D Canvas blits (to sandwich legacy 2D effects like `_drawFarVignettes` and `_drawMidDepthLife` between 3D bands) requires repeated GPU->2D-Canvas->GPU round-trips.
> 9. **Recommended Correction**:
>    1. **Eliminate `getImageData` in `_readSkyline` (`BiomeManager.js:5588`)**: Compute the 96-column skyline Y profile directly from the CPU DEM heightfield (`terrainHeightAt`) or the 1D `_horizonCrest` profile, eliminating the GPU->CPU `getImageData` stall and the two `_skylineCanvas` allocations.
>    2. **Collapse `far` / `mid` / `near` into a Single WebGL Render + Single `drawImage` Blit When Mid-Depth 2D Overlays Are Inactive**: Since `presentation.decorativeActors` is `false` (`_drawFarVignettes` is a no-op! See `BiomeManager.js:2974`), the only 2D passes between `far`, `mid`, and `near` are `_drawCrestLight` and `_drawMidDepthLife` (which only draws when `phenomenaFull` or weather is active). Moving alpenglow crest lighting into `TerrainMaterial.js` (or compositing it in WebGL) allows `far` + `mid` + `near` to render into `this.target` in a single pass without redundant depth pre-passes, `_copyTexture` blits, or `captureBackdrop` 2D->WebGL texture uploads.
>    3. **Perform Travel Seam Blending in GLSL (`COPY_FRAG`)**: Instead of 34 clipped 2D `sctx.drawImage` calls in `_compositeSides` (`RangePresentation.js:928-930`) into a separate `_scratch` canvas, pass `sideTargets.B.texture` and the seam feather parameters (`lo`, `hi`) into `COPY_FRAG` (`RangeScene.js:67-83`) to blend Side A and Side B in a single GPU fullscreen triangle pass! This also eliminates the `TRAVEL_SCRATCH_KEY` (`w * h * 4` bytes) allocation entirely.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Medium (1–2 days). **Regression Risk**: Low–Medium (well-covered by `test/rangeScene.test.js` and `test/rangePresentation.test.js`).
> 11. **Verification Criteria**:
>     - Zero `getImageData` calls during playback (`_readSkyline` replaced or CPU-projected).
>     - Travel transitions blend `target.texture` and `sideTargets.B.texture` in `COPY_FRAG` with 1 `ctx.drawImage` instead of 35.
>     - Frame render + copy time (`rangePresentation.timings.frameRenderMs + frameCopyMs`) decreases by >=35%.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-10"></a>

### F-10 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:426), lines 426–460. [Current independently verified disposition](03-verified-findings.md#f-10).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-10`
>
> 1. **Unique Finding ID**: `F-10`
> 2. **Title & Affected Subsystem**: High Per-Frame CPU & GC Allocation Pressure in Canvas 2D Strip Slicing (`_drawDancingStrip`), Crest Point Sampling (`_crestPoints`), and Ridge Volume Sorting (`_drawRidgeVolume`) (`src/world/BiomeManager.js`)
> 3. **Classification**: `performance issue`
> 4. **Severity & Expected Impact**: **Medium–High (P1/P2)** — In legacy Range fallback and all 7 non-alpine worlds, every frame executes ~1,280–2,560 `ctx.drawImage` strip-column slices, allocates thousands of short-lived `{x, y}` point objects, and creates dozens of `CanvasGradient` instances per frame, causing main-thread frame time spikes and garbage-collection jitter.
> 5. **Exact File Paths & Line References**:
>    - `src/world/BiomeManager.js:6414-6543` (`_drawDancingStrip`)
>    - `src/world/BiomeManager.js:6549-6633` (`_crestPoints`)
>    - `src/world/BiomeManager.js:7025-7079` (`_ridgePeaks`)
>    - `src/world/BiomeManager.js:7081-7374` (`_drawRidgeVolume`)
>    - `src/world/BiomeManager.js:4869-5028` (`_drawOcean`)
> 6. **Explanation of Observed Implementation**:
>    1. **Column-by-Column `drawImage` Slicing (`_drawDancingStrip`, `BiomeManager.js:6448-6540`)**:
>       - To vertically deform pre-baked 2D silhouette strips (`L2–L5`) with the music, `_drawDancingStrip` loops across `canvas.width` in `colW = 4px` (or `8px` at perf rung >= 2) slices and invokes `ctx.drawImage(strip, cx, 0, sliceW, h, dx, dy, sliceW, drawH)` per column.
>       - Across 4 layers (`L2–L5`) at `1280px` logical width (`1472px` with overscan), that is `4 × 368 = 1,472` `ctx.drawImage` calls per frame — or **2,944 `ctx.drawImage` calls per frame** during a crossfade between two biomes (`A` and `B`).
>    2. **Per-Frame Point Array & Peak Sorting Allocations (`_crestPoints`, `_ridgePeaks`, `_drawRidgeVolume`, `BiomeManager.js:6590-7365`)**:
>       - `_crestPoints` (`line 6590`) allocates a new `pts = []` array of ~370 `{ x, y }` objects per layer (`~1,480–2,960` objects/frame).
>       - `_ridgePeaks(pts)` (`lines 7025-7045`) allocates candidate peak objects `cands.push({ i, y: pts[i].y, prom })`, sorts them via `cands.sort((a, b) => b.prom - a.prom)`, and filters `chosen` on every frame for every layer!
>       - `_drawRidgeVolume` (`lines 7274-7365`) allocates `runs`, `caps`, `facets`, `strataBeds` (`inBucket`), and multiple `ctx.createLinearGradient` objects on every single frame.
>    3. **Ocean Wave Row Sampling (`_drawOcean`, `BiomeManager.js:4971-5025`)**:
>       - Loops over `28` wave rows × `~65` horizontal segments (`~1,820` iterations/frame), allocating `samples = []` per row and calling `waveFieldSample()` (which evaluates 24 Pierson-Moskowitz wave components with `Math.sin`/`Math.cos` per sample = `~43,000` trig evaluations per frame when `seaState > 0.02`!).
> 7. **Supporting Evidence**:
>    - `BiomeManager.js:4988-5012` + `src/world/WaveField.js:90-125`: 28 rows × 65 X-steps × 24 wave components = 43,680 inner-loop iterations per frame.
> 8. **Root Cause**:
>    Canvas 2D procedural effects (`_drawRidgeVolume`, `_drawOcean`, `_drawDancingStrip`) recompute quasi-static geometry (like peak prominence order `cands` on a static strip and 24-component 2D wave sums) from scratch on every frame and allocate fresh JS arrays/objects in hot inner loops.
> 9. **Recommended Correction**:
>    - Precompute `_ridgePeaks` and `strataBeds` once when a strip is baked in `SilhouetteGenerator.js` / `_bakeOneLayer` rather than re-finding and sorting peak prominences every frame in `_drawRidgeVolume`.
>    - Reuse pre-allocated typed/object buffers in `_crestPoints` and `_drawOcean`.
>    - In `WaveField.js`, evaluate the 24-component wave sum on a coarse 1D/2D lookup grid per frame (or use 6–8 active components for background rows) rather than evaluating all 24 components at ~1,820 points per frame.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Medium (1 day). **Regression Risk**: Low.
> 11. **Verification Criteria**:
>     - All existing tests in `test/waveField.test.js`, `test/ocean.test.js`, and `test/biomeManager*.test.js` pass.
>     - Per-frame heap allocations in `BiomeManager.draw()` drop by >70% in legacy/non-alpine worlds.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-11"></a>

### F-11 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:463), lines 463–498. [Current independently verified disposition](03-verified-findings.md#f-11).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-11`
>
> 1. **Unique Finding ID**: `F-11`
> 2. **Title & Affected Subsystem**: Untracked Offscreen Canvas Allocations (`_travelSurfaces`, `_reliefScratch`) Bypass `GraphicsResidency` and Leak on `BiomeManager.dispose()` (`src/world/BiomeManager.js`)
> 3. **Classification**: `confirmed defect` / `performance issue`
> 4. **Severity & Expected Impact**: **Medium–High (P1)** — `BiomeManager` allocates up to 3 full-viewport `<canvas>` elements (`_travelSurfaces.A`, `.B`, `.mix` — up to ~44 MB at 1440p or ~99 MB at 4K) plus 2 `_reliefScratch` canvases without registering them in `GraphicsResidency` and without zeroing/releasing them in `BiomeManager.dispose()`, plus fails to call `this._cancelBake()` in `dispose()`.
> 5. **Exact File Paths & Line References**:
>    - `src/world/BiomeManager.js:982-987` (`dispose()`)
>    - `src/world/BiomeManager.js:1802-1806` (`_cancelBake()`)
>    - `src/world/BiomeManager.js:5813-5828` (`_acquireTravelSurface()`)
>    - `src/world/BiomeManager.js:7739-7758` (`_reliefBand()`)
> 6. **Explanation of Observed Implementation**:
>    Look at `BiomeManager.dispose()` (`src/world/BiomeManager.js:982-987`):
>    ```js
>    dispose() {
>      for (const unsub of this._unsub) unsub();
>      this._unsub.length = 0;
>      this.strips.clear();
>      this._releaseCrestLight();
>    }
>    ```
>    Compare this against the other offscreen `<canvas>` surfaces allocated on `BiomeManager`:
>    1. `this._bakeJob` (`lines 1802-1806`): `_cancelBake()` zeroes out `job.strips` (`surface.width = 0; surface.height = 0`) for an unpublished in-progress strip bake. `dispose()` never calls `this._cancelBake()`!
>    2. `this._travelSurfaces` (`lines 5813-5828`): `_acquireTravelSurface(canvas, slot)` creates up to 3 full-stage `<canvas>` elements (`slot = 'A'`, `'B'`, `'mix'`), each sized `canvas.width × canvas.height`. They are never reserved in `this.residency` and never zeroed (`width = 0; height = 0`) when the travel transition ends or when `dispose()` is called.
>    3. `this._reliefScratch` (`lines 7739-7758`): `_reliefBand(width)` creates two `<canvas>` elements (`strip` `W×1` and `band` `W×110`) and never zeroes them in `dispose()`.
> 7. **Supporting Evidence**:
>    - Exact lines in `src/world/BiomeManager.js:982-987`, `1802-1806`, `5813-5828`, and `7739-7758`.
> 8. **Root Cause**:
>    When `GraphicsResidency` and `_releaseCrestLight()` were added during Range v2 development, `_travelSurfaces`, `_reliefScratch`, and `_cancelBake()` were overlooked in `BiomeManager.dispose()`.
> 9. **Recommended Correction**:
>    - In `BiomeManager.dispose()` (`line 982`), call `this._cancelBake()`, zero and clear `this._travelSurfaces` (`for (const c of Object.values(this._travelSurfaces || {})) { c.width = c.height = 0; } this._travelSurfaces = null;`), and zero and clear `this._reliefScratch`.
>    - Release `_travelSurfaces` once a biome travel transition completes (`blend.t >= 1`) and account for them in `this.residency` (just like `RangePresentation._ensureScratch` does with `TRAVEL_SCRATCH_KEY`).
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Trivial (30 minutes). **Regression Risk**: None.
> 11. **Verification Criteria**:
>     - Unit test calling `bm.dispose()` after `_acquireTravelSurface`, `_reliefBand`, and `_queueBake` verifies all offscreen canvas dimensions are reset to `0×0`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-12"></a>

### F-12 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:501), lines 501–531. [Current independently verified disposition](03-verified-findings.md#f-12).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-12`
>
> 1. **Unique Finding ID**: `F-12`
> 2. **Title & Affected Subsystem**: Non-Portable Gzip Compressed-Byte SHA-256 Assertion in `test/tourTerrainPackage.test.mjs` Fails Across OS/Node `zlib` Builds (`test/tourTerrainPackage.test.mjs`)
> 3. **Classification**: `confirmed defect` (test portability defect)
> 4. **Severity & Expected Impact**: **Medium (P0)** — `test/tourTerrainPackage.test.mjs:136-142` (`'the default rail bake retains its pre-tour manifest and payload bytes'`) asserts an exact SHA-256 hash on the output of `zlib.gzipSync(decoded, { level: 9, mtime: 0 })` (`manifest.payload.sha256`). Because `DEFLATE` match-finder tie-breaking and OS header bytes in `zlib` vary across OS builds and Node versions (even when `decodedSha256` is bit-for-bit identical!), this test fails outside the exact `zlib` build where the hash was recorded.
> 5. **Exact File Paths & Line References**:
>    - `test/tourTerrainPackage.test.mjs:136-142`
>    - `tools/terrain/bake-range-package.mjs:234`
> 6. **Explanation of Observed Implementation**:
>    In `test/tourTerrainPackage.test.mjs:136-142`:
>    ```js
>    test('the default rail bake retains its pre-tour manifest and payload bytes', () => {
>      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'midio-rail-parity-'));
>      const { manifest } = bakeViewPackage(fixtureView(), fixtureRaw(), { outDir: dir });
>      assert.equal(manifest.payload.decodedSha256, '811743fb4bc14ff013f4de609e755c92b0f1b1cf3fa0ebcc0b75bf0b45dc6777');
>      assert.equal(manifest.payload.sha256, '379c2a29505e4a45a8b94851999117d89f834245e310a7728cfab2e7794a4bf6');
>      fs.rmSync(dir, { recursive: true, force: true });
>    });
>    ```
>    When executed on Linux (`Ubuntu` / Node `zlib`), `manifest.payload.decodedSha256` is `'811743fb4bc14ff013f4de609e755c92b0f1b1cf3fa0ebcc0b75bf0b45dc6777'` (an exact match on the uncompressed `terrain.bin` payload!), but `manifest.payload.sha256` (the SHA-256 of `zlib.gzipSync(rawBytes, { level: 9, mtime: 0 })`) evaluates to `'34543b5e325d088928ef3b3be7aa7bd052be2507d6d247bc133997d0b34131cf'` instead of `'379c2a29505e4a45a8b94851999117d89f834245e310a7728cfab2e7794a4bf6'`.
> 7. **Supporting Evidence**:
>    - Direct execution of `node --test test/tourTerrainPackage.test.mjs` in the audit environment: 5 of 6 tests in the file pass; `decodedSha256` matches `811743fb4bc14ff013f4de609e755c92b0f1b1cf3fa0ebcc0b75bf0b45dc6777` exactly, while `sha256` of the gzip stream differs solely due to `zlib` implementation differences.
> 8. **Root Cause**:
>    Gzip/DEFLATE compression is only guaranteed to be lossless (`gunzipSync(gzipSync(x)) === x`), not bit-identical across different `zlib` versions (e.g., stock madler `zlib` vs Chromium/Cloudflare `zlib` in different Node builds).
> 9. **Recommended Correction**:
>    - In `test/tourTerrainPackage.test.mjs:139`, assert `manifest.payload.decodedSha256 === '811743fb4bc14ff013f4de609e755c92b0f1b1cf3fa0ebcc0b75bf0b45dc6777'`, assert `manifest.payload.sha256 === sha256Hex(fs.readFileSync(path.join(dir, 'terrain.bin.gz')))`, and assert that `zlib.gunzipSync(fs.readFileSync(path.join(dir, 'terrain.bin.gz')))` hashes to `manifest.payload.decodedSha256`.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Trivial (10 minutes). **Regression Risk**: None.
> 11. **Verification Criteria**:
>     - `node --test test/tourTerrainPackage.test.mjs` passes 6/6 tests across Node 18, 20, 22, and 24 on Linux and macOS.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-13"></a>

### F-13 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:534), lines 534–561. [Current independently verified disposition](03-verified-findings.md#f-13).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-13`
>
> 1. **Unique Finding ID**: `F-13`
> 2. **Title & Affected Subsystem**: Undeclared Node.js Engine Requirement (`>=22.12.0`) and Unnecessary Node 22+ API Dependencies Break Tooling on Node 18/20 LTS (`package.json`, `ridgeview/package.json`, `test/rendererDrawables.test.js`, `test/stageSite.test.mjs`, `test/terrainBuilder.test.mjs`)
> 3. **Classification**: `maintainability issue` / `confirmed defect`
> 4. **Severity & Expected Impact**: **Medium (P0/P2)** — Root `package.json` declares no `"engines"` field, and `ridgeview/package.json` declares `"node": ">=20"`. However, running `npm test` on Node 18 fails 61 tests and on Node 20 fails 3 tests (`test/rendererDrawables.test.js:263` uses Node 22+ `fs.globSync`; `test/stageSite.test.mjs:68` and `test/terrainBuilder.test.mjs:38` copy `.js` ESM files into `/tmp` without a `package.json`, relying on Node 22.12+'s unflagged `--experimental-detect-module`).
> 5. **Exact File Paths & Line References**:
>    - `package.json:1-33`
>    - `ridgeview/package.json:6-8`
>    - `test/rendererDrawables.test.js:263`
>    - `test/stageSite.test.mjs:65-72`
>    - `test/terrainBuilder.test.mjs:35-42`
>    - `src/world/terrain/RangeHistory.js:47`, `src/world/terrain/SceneCatalog.js:116`, `src/world/alpine/RangeComposition.js:52` (`Array.prototype.toSorted`)
> 6. **Explanation of Observed Implementation**:
>    - `test/rendererDrawables.test.js:263` calls `fs.globSync('src/**/*.js')`, which was introduced in Node `22.0.0`.
>    - `test/stageSite.test.mjs:68` stages the site into a temporary directory `/tmp/midio-stage-site-XXXX` (which does **not** contain a `package.json` with `"type": "module"`) and dynamically `import()`s `/tmp/midio-stage-site-XXXX/src/world/terrain/RangeCatalog.js`. On Node <22.12, Node treats `.js` files outside a `"type": "module"` package boundary as CommonJS and throws `SyntaxError: Unexpected token 'export'`.
>    - `test/terrainBuilder.test.mjs:38` copies `src/world/alpine/TerrainMesh.js` into `/tmp/terrain-builder-XXXX/TerrainMesh.js` without writing `{"type":"module"}` to `/tmp/terrain-builder-XXXX/package.json`, causing the same `SyntaxError` on Node <22.12.
> 7. **Supporting Evidence**:
>    - Executed all 411 test files under Node 18.20.4: raw run produced 61 failures; injecting a tiny preload/loader shim (`/tmp/node24-preload.mjs` + `/tmp/node24-loader.mjs`) resolved 60 of the 61 failures immediately (leaving only `F-12`).
> 8. **Root Cause**:
>    CI (`.github/workflows/ci.yml:17`) runs exclusively on `node-version: 24`, and `package.json` never documented or enforced the Node version constraint, nor did temp-dir tests write a 1-line `package.json` (`{"type":"module"}`) into their `/tmp` fixtures.
> 9. **Recommended Correction**:
>    - Add `"engines": { "node": ">=22.12.0" }` to `package.json` (matching CI's Node 22/24 environment).
>    - Replace `fs.globSync('src/**/*.js')` in `test/rendererDrawables.test.js:263` with a 6-line recursive `fs.readdirSync` helper, and write `{"type":"module"}` into the temporary directories in `test/stageSite.test.mjs` and `test/terrainBuilder.test.mjs` so the test suite also runs cleanly on Node 20+.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Trivial (30 minutes). **Regression Risk**: None.
> 11. **Verification Criteria**:
>     - `test/rendererDrawables.test.js`, `test/stageSite.test.mjs`, and `test/terrainBuilder.test.mjs` pass without flags on Node 20, 22, and 24.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-14"></a>

### F-14 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:564), lines 564–589. [Current independently verified disposition](03-verified-findings.md#f-14).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-14`
>
> 1. **Unique Finding ID**: `F-14`
> 2. **Title & Affected Subsystem**: Unit Tests (`test/forestCloseup.test.mjs`, `test/landscapeEvidence.test.js`) Import CLI Scripts with Unconditional Top-Level `import { chromium } from 'playwright'` (`tools/forest-closeup.mjs`, `tools/landscape-evidence.mjs`)
> 3. **Classification**: `maintainability issue` / `confirmed defect`
> 4. **Severity & Expected Impact**: **Low–Medium (P2)** — `test/forestCloseup.test.mjs` and `test/landscapeEvidence.test.js` only test pure synchronous helper functions (`parseArgs`, `closeupPoses`, `selectTimestampSec`, `gitShortSha`), yet importing those functions from `tools/forest-closeup.mjs` and `tools/landscape-evidence.mjs` triggers top-level `import { chromium } from 'playwright'`. Moreover, `playwright` is NOT listed in the root `package.json` `devDependencies` (it is only in `ridgeview/package.json:13`!), so `npm ci` in the root repository does not even install `playwright`!
> 5. **Exact File Paths & Line References**:
>    - `tools/forest-closeup.mjs:8` (`import { chromium } from 'playwright';`)
>    - `tools/landscape-evidence.mjs:18` (`import { chromium } from 'playwright';`)
>    - `test/forestCloseup.test.mjs:6`
>    - `test/landscapeEvidence.test.js:5`
>    - `package.json:28-32`
> 6. **Explanation of Observed Implementation**:
>    - Root `package.json:28-32` lists only `@eslint/js`, `eslint`, and `globals` in `devDependencies` — `playwright` is absent!
>    - `tools/forest-closeup.mjs:8` and `tools/landscape-evidence.mjs:18` have static top-level `import { chromium } from 'playwright';`.
>    - `test/forestCloseup.test.mjs:6` and `test/landscapeEvidence.test.js:5` import pure functions from those CLI tools. In any clean environment where only root `package.json` dependencies are installed (including `.github/workflows/ci.yml`!), `ERR_MODULE_NOT_FOUND: Cannot find package 'playwright'` is thrown unless `playwright` happens to be globally cached or dynamically imported.
> 7. **Supporting Evidence**:
>    - Compare `tools/teton-tour-evidence.mjs` (which uses dynamic `await import('playwright')` inside its async runner so `test/tetonTourValidation.test.mjs` can import its pure helpers without `playwright` installed!) against `tools/forest-closeup.mjs:8` and `tools/landscape-evidence.mjs:18` (which used static top-level `import { chromium } from 'playwright'`).
> 8. **Root Cause**:
>    `tools/teton-tour-evidence.mjs` properly used dynamic `await import('playwright')` inside its CLI execution function, whereas `tools/forest-closeup.mjs` and `tools/landscape-evidence.mjs` used static top-level imports.
> 9. **Recommended Correction**:
>    - Change `import { chromium } from 'playwright';` in `tools/forest-closeup.mjs:8` and `tools/landscape-evidence.mjs:18` to dynamic `const { chromium } = await import('playwright');` inside their respective CLI `main()` / capture functions, matching `tools/teton-tour-evidence.mjs`.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Trivial (15 minutes). **Regression Risk**: None.
> 11. **Verification Criteria**:
>     - `node --test test/forestCloseup.test.mjs test/landscapeEvidence.test.js` passes without `playwright` installed in `node_modules`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-15"></a>

### F-15 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:592), lines 592–626. [Current independently verified disposition](03-verified-findings.md#f-15).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-15`
>
> 1. **Unique Finding ID**: `F-15`
> 2. **Title & Affected Subsystem**: Extreme God-Object Concentration (`BiomeManager.js` at 8,616 LOC and `src/main.js` at 5,065 LOC) and 73 Suppressed ESLint Errors Across 40 Files (`src/world/BiomeManager.js`, `src/main.js`, `eslint-suppressions.json`)
> 3. **Classification**: `maintainability issue` / `architectural risk`
> 4. **Severity & Expected Impact**: **High (P2)** — Two files (`BiomeManager.js` and `src/main.js`) contain 13,681 lines of tightly coupled stateful code, making reasoning about side effects, resource lifecycles, and state synchronization error-prone. Additionally, `eslint-suppressions.json` hides 73 `no-unused-vars` and `no-empty` violations across 40 files.
> 5. **Exact File Paths & Line References**:
>    - `src/world/BiomeManager.js:1-8616` (104 imports, 115+ methods, 140+ instance properties on `this`)
>    - `src/main.js:1-5065` (150+ module-scoped mutable `let` variables)
>    - `eslint-suppressions.json:1-190` (40 files, 73 suppressed warnings/errors)
> 6. **Explanation of Observed Implementation**:
>    - `BiomeManager.js` (8,616 lines) combines:
>      1. Section scheduling, novelty fallback, lyric section fusion, and chapter planning (`lines 996-1605`)
>      2. Offscreen strip baking and cache management (`lines 1613-1989`)
>      3. Spectral key shift & palette rotation (`lines 2009-2140`)
>      4. Per-frame state update for lyrics, weather, fog, ocean hazards, and EQ smoothing (`lines 2142-2455`)
>      5. Range v2 vs legacy orchestration (`lines 2464-2968`)
>      6. Sky, starfield, aurora, moon, clouds, nebula, god-rays, and celestials (`lines 3674-4595, 5605-5775`)
>      7. Ocean waves, islands, ships, sea monsters, tsunamis, far shore, and Fata Morgana (`lines 4602-5400`)
>      8. Horizon EQ, crest light, skyline readback, travel seam compositing, dancing strips, connector hills, cast shadows, ridge volume, strata, massif, and ground interior/reflections (`lines 5405-8616`).
>    - `src/main.js` (5,065 lines) holds over 150 mutable module-level `let` variables (`sim`, `renderer`, `audioEngine`, `conductor`, `loadGen`, `running`, `paused`, `lastTimelineData`, `fullAnalysisPending`, `rangePresentation`, etc.) and handles everything from DOM modals to WebCodecs video export.
>    - `eslint-suppressions.json` suppresses 73 lint errors (`no-unused-vars` and `no-empty`), including 12 in `src/main.js`, 6 in `src/sim/Broshi.js`, 6 in `src/sim/Midasus.js`, and 5 in `src/ui/DebugOverlay.js`.
> 7. **Supporting Evidence**:
>    - Line counts and `eslint-suppressions.json` inspection verified directly in repository.
> 8. **Root Cause**:
>    Iterative feature layering onto `BiomeManager` and `main.js` without extracting cohesive domain controllers, combined with snapshotting lint errors into `eslint-suppressions.json` when ESLint 10 was configured.
> 9. **Recommended Correction**:
>    - Extract `BiomeManager.js` into focused collaborators: `BiomeScheduler.js` (~600 LOC), `SkyPainter.js` (~1,100 LOC), `OceanPainter.js` (~800 LOC), `RidgePainter.js` (~1,600 LOC), and `GroundPainter.js` (~600 LOC), leaving `BiomeManager` as a ~1,200-line coordinator.
>    - Extract `src/main.js` into `AudioLoaderController.js`, `ExportController.js`, `LibraryModalController.js`, and `VisionModalController.js`.
>    - Burn down the 73 suppressions in `eslint-suppressions.json` and delete `eslint-suppressions.json`.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Medium–Large (3–5 days, incremental). **Regression Risk**: Low if done module-by-module against the 411 existing test suites.
> 11. **Verification Criteria**:
>     - `npx eslint .` passes with zero suppressions (`eslint-suppressions.json` removed).
>     - No single file in `src/` exceeds 2,000 lines.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-16"></a>

### F-16 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:629), lines 629–651. [Current independently verified disposition](03-verified-findings.md#f-16).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-16`
>
> 1. **Unique Finding ID**: `F-16`
> 2. **Title & Affected Subsystem**: Architectural Divergence & Duplicated Effort Between `ridgeview/` and `src/world/alpine/` (`ridgeview/src/engine/*`, `src/world/alpine/*`)
> 3. **Classification**: `architectural risk` / `improvement opportunity`
> 4. **Severity & Expected Impact**: **Medium–High (P2)** — The repository maintains two separate Three.js r183 mountain engines (~2.6 MB of duplicated vendored Three.js bundles + two separate terrain/sky/tree/water shader stacks). `ridgeview/` solved key visual problems that still plague `src/world/alpine/` (spherical Earth horizon, physical Rayleigh/Mie sky, 2-cascade shadow maps, procedural micro-relief, domain-warped landcover), yet none of those improvements are shared with `src/world/alpine/`.
> 5. **Exact File Paths & Line References**:
>    - `ridgeview/vendor/three.module.js` (1.3 MB) vs `src/vendor/range/three-range.module.js` (1.3 MB)
>    - `ridgeview/src/engine/Engine.js`, `Sky.js`, `Clouds.js`, `Shadows.js`, `Reflection.js`, `TerrainMaterial.js`, `landcover.glsl.js`, `Trees.js`, `Post.js`
>    - `src/world/alpine/RangeScene.js`, `TerrainMaterial.js`, `ForestGL.js`, `RangeAtmosphere.js`, `WaterMirror.js`
> 6. **Explanation of Observed Implementation**:
>    - `ridgeview/vendor/three.module.js` and `src/vendor/range/three-range.module.js` are byte-for-byte identical 1,303,750-byte copies of Three.js r183.
>    - `ridgeview` renders sky, clouds, terrain, trees, shadows, and lake reflections inside a single `THREE.WebGLRenderTarget` (`HalfFloatType`, `samples: 4`) followed by a single post-processing pass (`Post.js`), whereas `src/world/alpine/` uses 8-bit `UnsignedByteType` render targets copied 3–6 times per frame into a 2D `<canvas>`.
> 7. **Supporting Evidence**:
>    - Side-by-side comparison of `ridgeview/src/engine/*` and `src/world/alpine/*`.
> 8. **Root Cause**:
>    `ridgeview` was developed as a standalone greenfield prototype in a subdirectory, while Range v2 had to integrate into `BiomeManager.js`'s existing 2D canvas pass boundaries.
> 9. **Recommended Correction**:
>    - Port `ridgeview/src/engine/landcover.glsl.js`'s multi-scale domain-warped habitat masks and `ridgeview/src/core/detail.js`'s band-limited micro-relief into `src/world/alpine/`, and deduplicate the vendored Three.js module if `ridgeview` is retained.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Medium (2–3 days). **Regression Risk**: Low.
> 11. **Verification Criteria**:
>     - Shared GLSL landcover/micro-relief modules tested by both `test/` and `ridgeview/test/`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-17"></a>

### F-17 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:654), lines 654–706. [Current independently verified disposition](03-verified-findings.md#f-17).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-17`
>
> 1. **Unique Finding ID**: `F-17`
> 2. **Title & Affected Subsystem**: Over-Damped Terrain Audio Reactivity (`landMotion`) Zeroes Out Rhythmic, Melodic, and Gesture Channels on Range v2 Terrain for ~85–90% of Song Duration (`src/world/alpine/RangeFrame.js`, `src/world/WorldMusic.js`, `src/world/alpine/RangeScene.js`)
> 3. **Classification**: `improvement opportunity`
> 4. **Severity & Expected Impact**: **High (P1/P2)** — In Range v2, `landMotion()` (`RangeFrame.js:213-220`) explicitly zeroes `kickM = 0`, `gestureM = 0`, and `melodicM = 0`, allowing the terrain to move **only** during 14-second `LAND_SWELL` windows (`riseMs: 3000, holdMs: 2000, settleMs: 9000`) at non-repeating section boundaries! Between section boundaries (and across any repeated section label like `Chorus 2`), `landMoment01` is `0`, so the entire mountain range is 100% static (`totalBoundM = 0`), leaving only subtle tree wind gusts (`GUST_LEAN = 0.08`, `GUST_SHEEN = 0.05`), tiny water ripple UV offsets (`0.004 * kick01`), and small point-light actors to carry the music.
> 5. **Exact File Paths & Line References**:
>    - `src/world/alpine/RangeFrame.js:112-151` (`rangeMusicState`)
>    - `src/world/alpine/RangeFrame.js:159-221` (`LAND_SWELL`, `landMoment01`, `swellOf`, `landMotion`)
>    - `src/world/alpine/RangeFrame.js:366-377`
>    - `src/world/alpine/RangeScene.js:427, 1235-1250`
> 6. **Explanation of Observed Implementation**:
>    Look at `RangeFrame.js:366-377`:
>    - First, `rangeMusicState()` (`lines 112-151`) carefully computes `amplitudeM`, `kickM`, `gestureM`, `melodicM`, and `structuralM` from the song's energy envelope, kicks, and tracked melody pitch/pan.
>    - Immediately afterward (`lines 376-377`), `buildRangeFrame()` passes `music` through `landMotion()`:
>      ```js
>      export function landMotion(music, moment01, { tSec = 0, reducedMotion = false, seed = 0 } = {}) {
>        const m = reducedMotion ? 0 : unit(moment01);
>        const out = { ...music, source: music, landMoment01: m, waveDir: landWaveDir(seed),
>          amplitudeM: LAND_SWELL.waveM * m,
>          kickM: 0, gestureM: 0, melodicM: 0, structuralM: LAND_SWELL.liftM * m,
>          phaseRad: 2 * Math.PI * LAND_SWELL.waveHz * tSec, calibrationActivity01: 1 };
>        out.totalBoundM = out.amplitudeM + out.structuralM;
>        return out;
>      }
>      ```
>    - And in `swellOf()` (`RangeFrame.js:194`):
>      ```js
>      if (sec?.provenance !== 'authored' && partOf(sec) != null && partOf(sec) === partOf(prev)) continue;
>      ```
>    - As a result:
>      1. `kickM`, `gestureM`, and `melodicM` are **always `0`** on Range v2 terrain (`RangeScene.js:1237-1241` sets `uDeformKick = 0`, `uDeformGesture = 0`, `uDeformMelodic = 0` on every frame!).
>      2. Even `uMelodyK`, `uMelodyDir`, and `uMelodyPhase` (`RangeScene.js:1242-1244`) are uploaded to the GPU vertex shader (`DEFORM_GLSL` in `TerrainMaterial.js:97-112`) every frame, where the shader evaluates `sin(across * uMelodyK - uMelodyPhase) * uDeformMelodic` — **multiplying the result by `0` on every vertex**!
>      3. Between section transitions, `moment01 === 0`, so `amplitudeM = 0` and `structuralM = 0` as well.
>      4. Meanwhile, what *does* react to the music in Range v2 between section boundaries?
>         - Tree gusts (`ForestGL.js:23-25`): `GUST_LEAN = 0.08` (8% of tree height) and `GUST_SHEEN = 0.05` (5% brightness add).
>         - Water ripples (`RangeScene.js:427`): `0.0012 + 0.0025 * groove + 0.004 * kick01`.
>         - Distant aurora (`SpaceRidge.js`) and 2D crest light (`_drawCrestLight`), both of which use a 1.2-second trailing average (`sampleWorldMusic`, `WorldMusic.js:18-31`) and slow attack/release envelopes.
> 7. **Supporting Evidence**:
>    - Exact code in `RangeFrame.js:213-220` and `RangeScene.js:1237-1244`.
> 8. **Root Cause**:
>    In response to feedback that uncalibrated per-kick terrain heaving looked chaotic (`RangeFrame.js:153`: *"Ashton, 2026-10-02: constant heaving with every kick and phrase read as accidental"*), `landMotion()` zeroed `kickM`, `gestureM`, and `melodicM` completely instead of routing continuous musical energy, harmonic chroma, and beat accents into **light, atmospheric scattering, cloud illumination, water reflections, and alpenglow intensity** (or a restrained micro-breathing envelope).
> 9. **Recommended Correction**:
>    - Instead of heaving rock geometry on every kick (which indeed looks unnatural on realistic DEM mountains), route continuous `music.source` channels (`kick01`, `melody.activity`, `melody.pitch01`, `groove`, `sustain`) into **lighting and atmospheric channels** in `RangeScene._setUniforms()` (`lines 1262-1375`):
>      - Modulate `uSolarTransmission` (foliage backlighting) and valley mist glow (`uMistColor`) with `music.source.sustain` and `melody.activity`.
>      - Modulate cloud rim lighting (`drawRangeClouds` `directGain`) and sun-shaft intensity (`SunShaftGL`) with harmonic/phrase swells and beat accents (respecting `reducedFlash`).
>      - Remove the dead `sin(across * uMelodyK - uMelodyPhase) * uDeformMelodic` vertex shader math from `DEFORM_GLSL` when `uDeformMelodic == 0`.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small–Medium (3–4 hours). **Regression Risk**: Low (existing `rangeFrame.test.js` pins `landMotion` geometry bounds; lighting/atmosphere reactivity will not violate geometric stability tests).
> 11. **Verification Criteria**:
>     - Musical phrases, kicks, and melody lines produce coherent, perceptible visual response in Range v2 lighting/mist/shafts/foliage throughout the middle of sections while keeping mountain rock geometry stable.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-18"></a>

### F-18 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:707), lines 707–733. [Current independently verified disposition](03-verified-findings.md#f-18).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-18`
>
> 1. **Unique Finding ID**: `F-18`
> 2. **Title & Affected Subsystem**: Pitch Tracking & Onset Detection Edge Cases: Single-Peak Per-Semitone Overwrite and Sub-100Hz Harmonic Confusion (`src/audio/PitchTracker.js`, `src/audio/OnsetDetector.js`)
> 3. **Classification**: `improvement opportunity` / `performance issue`
> 4. **Severity & Expected Impact**: **Low–Medium (P2/P3)** — (1) `PitchTracker.js:128-133` runs a separate 4096-point JavaScript radix-2 FFT per stereo channel (`2×` FFT cost on stereo files) even though `estimateBassPitchAt` and `melodyPitchAt` only need a phase-safe power spectrum; (2) `melodyPitchAt` (`PitchTracker.js:210-255`) picks the single highest semitone peak in `60..95` without harmonic product spectrum (HPS) or subharmonic summation, so a strong 2nd or 3rd harmonic of a low vocal/lead note (150–250 Hz, MIDI 50–59) registers an octave + fifth higher in the melody lane.
> 5. **Exact File Paths & Line References**:
>    - `src/audio/PitchTracker.js:56-84, 124-154, 210-255`
>    - `src/audio/AudioAdapter.js:170-172`
> 6. **Explanation of Observed Implementation**:
>    - In `PitchTracker.js:127-135`, for every frame (`hop = 2048`, `win = 4096`), `pitchFeatureFrames` loops `for (const channel of channels)` and runs `fft(re, im)` in pure JS on each channel separately, summing `power[b] += re[b]*re[b] + im[b]*im[b]`. Using the standard two-real-signals-in-one-complex-FFT identity (`z[n] = L[n] + i * R[n]`) computes both channels' exact power spectra in **one** complex FFT instead of two, cutting stereo FFT CPU time in half!
>    - In `AudioAdapter.js:170-172`, `melodyLane` sets `pitchLo: 60, pitchHi: 96` (C4 to C7). Because fundamental frequencies of male vocals, cellos, guitars, and warm synth leads frequently sit between C3 and B3 (`MIDI 48..59`, `130–247 Hz`), restricting `melodyPitchAt` to `pitchLo: 60` forces the tracker to lock onto the 2nd or 3rd harmonic overtone instead of the fundamental!
> 7. **Supporting Evidence**:
>    - `AudioAdapter.js:171`: `bandIndices: [2, 3, 4], pitchLo: 60, pitchHi: 96` even though band 2 is `250–500 Hz` (`MIDI 59–71`) and band 1 (`60–250 Hz`) holds `MIDI 36–59`.
>    - `PitchTracker.js:127-135`: separate `fft(re, im)` per channel.
> 8. **Root Cause**:
>    `pitchLo: 60` was chosen to avoid overlap with `bassLane` (`pitchLo: 28, pitchHi: 52`), leaving a 7-semitone blind spot (`MIDI 53..59`, F3–B3) between bass (`<=52`) and melody (`>=60`) and neglecting subharmonic fundamental weighting.
> 9. **Recommended Correction**:
>    - Lower `melodyLane` `pitchLo` from `60` to `48` (C3) in `AudioAdapter.js:171` and apply a subharmonic Fundamental/Harmonic weighting check in `melodyPitchAt` (`PitchTracker.js:210-255`) so fundamentals in `48..59` are not misclassified as their 2nd/3rd harmonics.
>    - Pack stereo `L` and `R` channels into `re` and `im` (`re[i] = L[i]*hann[i]; im[i] = R[i]*hann[i]`) in `PitchTracker.js:127-135` to compute exact stereo power `|Z[k]|^2 + |Z[N-k]|^2` in a single FFT pass per frame.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small (2–3 hours). **Regression Risk**: Low (`test/pitchTracker.test.js` tests mono and stereo sine/chord inputs).
> 11. **Verification Criteria**:
>     - `test/pitchTracker.test.js` passes and stereo `computePitchFeatures` runs ~1.8× faster with identical power spectrum output.
>     - Fundamentals in C3–B3 (`MIDI 48–59`) track at their true MIDI pitch.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-19"></a>

### F-19 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:734), lines 734–762. [Current independently verified disposition](03-verified-findings.md#f-19).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-19`
>
> 1. **Unique Finding ID**: `F-19`
> 2. **Title & Affected Subsystem**: Security Hardening Opportunities: Wildcard CORS on `tools/serve.js` `/api/*`, Missing Content-Security-Policy (CSP) in `index.html`, and Direct Browser API Keys in `src/vision/providers.js` (`tools/serve.js`, `index.html`, `src/vision/providers.js`)
> 3. **Classification**: `security concern`
> 4. **Severity & Expected Impact**: **Low–Medium (P2/P3)** — The codebase demonstrates strong security engineering in `UrlAudioSource.js`, `PlexSource.js`, `zip.js` (zip-bomb guards), `music-server.mjs` (realpath containment + origin allowlist), and `soulseek-bridge.mjs` (`assertLoopbackSlskdUrl` SSRF guard + `timingSafeEqual`). Three defense-in-depth gaps remain:
>    1. `tools/serve.js:159` sets `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Headers: Content-Type, X-Midio-Bridge-Token, Authorization` on `handleApi`, while `/api/soulseek/*` sets no CORS headers at all (inconsistent policy).
>    2. `index.html` defines no Content-Security-Policy (`<meta http-equiv="Content-Security-Policy" ...>`) despite rendering external metadata (ID3 tags, LRCLIB lyrics, Plex/MusicBrainz strings) and storing user-entered LLM API keys in `localStorage` (`src/main.js:4690-4760`).
>    3. `src/vision/providers.js:64` enables `'anthropic-dangerous-direct-browser-access': 'true'` and stores hosted LLM API keys in `localStorage`.
> 5. **Exact File Paths & Line References**:
>    - `tools/serve.js:67-84, 158-172`
>    - `index.html:1-15`
>    - `src/vision/providers.js:58-65, 115`
>    - `src/main.js:4690-4760`
> 6. **Explanation of Observed Implementation**:
>    - In `tools/serve.js:67-84`, `bridgeRequestAuthorized(req)` carefully checks `sameOriginRequest(req)` when `BRIDGE_TOKEN` is unset. However, if a user sets `MIDIO_BRIDGE_TOKEN` and visits a malicious page while `tools/serve.js` is running, `handleApi` (`line 159`) advertises `Access-Control-Allow-Origin: *` for `OPTIONS` preflights on `/api/*`.
>    - In `src/main.js:4690-4760`, user-supplied API keys for Anthropic, OpenAI, Gemini, and OpenRouter are persisted in `localStorage` (or `sessionStorage`), making any future XSS sink able to exfiltrate them in the absence of a strict CSP.
> 7. **Supporting Evidence**:
>    - `tools/serve.js:158-172`, `src/vision/providers.js:64`, and `index.html:1-15`.
> 8. **Root Cause**:
>    `handleApi` in `tools/serve.js:158` is a leftover stub from before `/api/soulseek/*` was split into `handleSoulseekRoute`, and `index.html` relies on static hosting without a meta CSP tag.
> 9. **Recommended Correction**:
>    - Replace `Access-Control-Allow-Origin: *` in `tools/serve.js:159` with same-origin reflection matching `sameOriginRequest(req)`.
>    - Add a `<meta http-equiv="Content-Security-Policy" ...>` tag to `index.html` restricting `script-src 'self' 'wasm-unsafe-eval'` and `object-src 'none'`.
>    - Keep hosted LLM API keys in `sessionStorage` (or memory-only by default) with a clear UI warning in the Vision modal.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small (1 hour). **Regression Risk**: Low.
> 11. **Verification Criteria**:
>     - `test/serveSecurity.test.js` passes and verifies `Access-Control-Allow-Origin: *` is never emitted by `tools/serve.js`.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>

<a id="original-f-20"></a>

### F-20 — original record

Source: [Argon finding section](/mnt/d/aeple/Downloads/argon_03_findings.md:765), lines 765–802. [Current independently verified disposition](03-verified-findings.md#f-20).

<details>
<summary>Original finding, including cited source and proposed validation</summary>

> ## Finding `F-20`
>
> 1. **Unique Finding ID**: `F-20`
> 2. **Title & Affected Subsystem**: `AudioAdapter` Holds Uncompressed `pitchFeatures.frames` (~6.2k `Float32Array(60)` Objects) Across Worker Boundary and Duplicate `rmsBands` Copy in `EnergyCurves` (`src/audio/AudioAdapter.js`, `src/audio/PitchTracker.js`, `src/audio/PitchWorkerClient.js`)
> 3. **Classification**: `performance issue` / `improvement opportunity`
> 4. **Severity & Expected Impact**: **Low–Medium (P3)** — During `audioToTimeline()`, `PitchTracker` allocates a JS Array of ~6,000 separate `Float32Array(60)` objects (`frames.push(semis)` at `PitchTracker.js:153`) and Structured-Clones that array of 6,000 typed arrays across `postMessage` from `pitchWorker.js` (`PitchWorkerClient.js`) to the main thread, and then Structured-Clones it *again* from the main thread into `structureWorker.js` (`StructureWorkerClient.js`)! Additionally, `AudioAdapter.js:281` copies all 7 `raw` `Float32Array` band envelopes into a second set of 7 `Float32Array`s (`energyCurves.rmsBands = raw.map(b => Float32Array.from(...))`) even though `raw` is never mutated afterward.
> 5. **Exact File Paths & Line References**:
>    - `src/audio/PitchTracker.js:117, 141, 153`
>    - `src/audio/PitchWorkerClient.js:1-95`
>    - `src/audio/StructureWorkerClient.js:1-95`
>    - `src/audio/AudioAdapter.js:134, 281, 325`
> 6. **Explanation of Observed Implementation**:
>    - In `PitchTracker.js:141, 153`, every FFT hop allocates `const semis = new Float32Array(SEMITONE_COUNT);` and pushes it onto `frames = []`. For a 5-minute song (`44.1 kHz`, `hop = 2048`), `frames` is an Array of `6,460` individual `Float32Array(60)` heap objects.
>    - When `pitchWorker.js` finishes, `postMessage` serializes 6,460 separate `Float32Array` objects via Structured Clone to the main thread, and `analyzeStructureOffThread` (`AudioAdapter.js:325`) Structured-Clones all 6,460 `Float32Array` objects *back* to `structureWorker.js`!
>    - In `AudioAdapter.js:281`:
>      ```js
>      energyCurves.rmsBands = raw.map(b => Float32Array.from({ length: energyCurves.n }, (_,i) => b[Math.min(b.length - 1,i)]));
>      ```
>      `Float32Array.from({ length: n }, (_, i) => ...)` invokes a JS callback `7 × 25,800 = 180,600` times on the main thread just to copy `raw` (which already has length `numFrames ≈ energyCurves.n`).
> 7. **Supporting Evidence**:
>    - `AudioAdapter.js:281` and `PitchTracker.js:141-153`.
> 8. **Root Cause**:
>    `pitchFeatures.frames` was represented as an array of per-frame `Float32Array(60)` slices rather than a flat contiguous `Float32Array(numFrames * 60)` buffer (or transferring pre-folded 12-bin chroma to `structureWorker.js`), and `AudioAdapter.js:281` used `Float32Array.from` with a mapping closure instead of `new Float32Array` + `.set(b)`.
> 9. **Recommended Correction**:
>    - Replace `Float32Array.from({ length: energyCurves.n }, (_, i) => ...)` at `AudioAdapter.js:281` with fast typed-array `.set()`:
>      ```js
>      energyCurves.rmsBands = raw.map((b) => {
>        const out = new Float32Array(energyCurves.n);
>        out.set(b.subarray(0, Math.min(b.length, out.length)));
>        if (b.length > 0 && out.length > b.length) out.fill(b[b.length - 1], b.length);
>        return out;
>      });
>      ```
>    - Store `pitchFeatures.semis` as a single flat `Float32Array(numFrames * SEMITONE_COUNT)` buffer (with lazy subarray views if needed) so worker `postMessage` transfers a single contiguous `ArrayBuffer` in zero-copy / O(1) time.
> 10. **Estimated Implementation Effort & Regression Risk**: **Effort**: Small (1–2 hours). **Regression Risk**: Low.
> 11. **Verification Criteria**:
>     - `test/audioAdapter.test.js`, `test/pitchTracker.test.js`, and `test/structureAnalyzer.test.js` pass with zero behavioral change and lower main-thread structured-clone overhead.
> 12. **Confidence Level**: **Confirmed (100%)**.

</details>
