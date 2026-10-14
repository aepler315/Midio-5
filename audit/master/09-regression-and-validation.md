# Baseline validation and regression requirements

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

Target: **6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89**, observed main on 13 October 2026, America/Los_Angeles (execution logs use 14 October UTC). All application commands ran against an unmodified archive of that commit. [Repository provenance](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/repository-state.json), [before/after integrity](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/integrity-final.json), [input hashes](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audit-input-manifest.json) and [package instructions](08-master-implementation-plan.md) distinguish source identity, actual execution and future acceptance.

## Supported environment and provenance

| Item | Actual environment |
|---|---|
| Host | Linux x86_64, WSL 2; kernel `6.18.33.1-microsoft-standard-WSL2`, MSI-Workstation |
| Node | Native `/tmp/node-v24.10.0-linux-x64/bin/node`, **24.10.0**; no Node 18 globals/loaders or test compatibility shims |
| npm / zlib | **11.6.1**; Node zlib **1.3.1-470d3a2** |
| Browser | Playwright **1.63.0**, Chromium **153.0.8010.12**; existing installed browser reused |
| Rendering | ANGLE Vulkan **SwiftShader Device (Subzero)**; this is software rendering, not physical integrated/discrete GPU acceptance |
| Reported browser values | DPR 1; deviceMemory 32. These do not establish actual free RAM/VRAM or a device budget. |
| Installed direct packages | slsk-client 2.0.2, ESLint 10.12.0, @eslint/js 10.0.1, globals 17.13.0, three 0.186.1, esbuild 0.28.2 |
| Dependencies | Existing BASE/node_modules linked into the archive; lock comparison found zero version mismatches and zero missing required packages. Only optional other-platform esbuild packages absent. No installation or lockfile change. |
| Installation limitation | This was **not** a fresh `npm ci`. `npm ls` reports some extraneous transitive entries through the reused/symlinked tree. [Exact comparison](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/dependency-validation.json) and [installed listing](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/installed-dependencies.json) are retained. |
| Source archive | `/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/source`; original checkout remained `codex/plex-live-compatibility` at Astra 841603d |
| Capture Git metadata | `GIT_DIR=/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/target-metadata.git`, `GIT_WORK_TREE=/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/source`. An archive has no `.git`; these prevent upward discovery of the old parent checkout. |
| Capture source digest | `05caf040e36d555dbc4a8269cac2b034872112ce7afe22014f86ead0f62c72a8`; report HEAD equals target. Raw dirty string is `?? node_modules`, reflecting the reuse symlink; source bytes were checked independently. |

The [runner](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/run-validation.py) records the exact command array, cwd, start UTC, exit status, elapsed wall time, runtime and target for each parent validation. Root commands use the archive root; Ridgeview uses its `ridgeview/` child. Parent suites overlapped some CPU work; their wall times are **test-run durations, not controlled performance measurements**. Browser capture/export jobs can also contend. Do not compare these wall times to real-device frame budgets.

## Publication verification environment correction

The documentation-publication rerun initially reused the capture-only `GIT_DIR`/`GIT_WORK_TREE` overrides for `npm test`. Three Git-fixture tests failed because those variables overrode their own `git -C` repositories; the affected files were `archiveServe.test.mjs` and `version-history.test.mjs`. This is an audit-wrapper error, not a newly established application defect. Run native unit suites with `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` unset. Keep provenance metadata overrides restricted to capture commands. The earlier capture reports retain their recorded target/digest; their disposable metadata directory was changed by fixture commands during this failed attempt and must not be reused as source authority. Use the explicit isolated `history.git` for source history.

The PR description records the fresh clean-environment result. No application, dependency, lockfile or configuration fix was applied to make validation pass.

## Executed baseline

| Validation | Exact command | Exit / wall time | Result | Logs |
|---|---|---|---|---|
| root-tests | `npm test` | 0; 20.692 s | 4,235 total; 4,229 passed; 6 skipped; 0 failed | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/root-tests.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/root-tests.json) |
| ridgeview | `npm test` | 0; 8.098 s | 24 passed; 0 failed/skipped | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/ridgeview.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/ridgeview.json) |
| lint | `npm run lint` | 0; 8.984 s | Passed with the existing explicit suppression baseline | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/lint.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/lint.json) |
| stage | `node tools/stage-site.mjs . /home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/staged` | 0; 1.174 s | Passed; output outside source in disposable staged/ | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/stage.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/stage.json) |
| dependency-audit | `npm audit --json` | 0; 0.302 s | Zero reported advisories at query time; not a security proof | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/dependency-audit.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/dependency-audit.json) |
| bootstrap | `node tools/bootstrap-smoke.mjs http://127.0.0.1:8237` | 0; 0.900 s | Passed: staged app loads; Browse opens chooser | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/bootstrap.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/bootstrap.json) |
| upload | `node tools/smoke.mjs http://127.0.0.1:8236 ../upload` | 0; 13.908 s | 23 checks passed; no browser/user-facing errors | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/upload.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/upload.json) |
| worlds | `node tools/worlds-smoke.mjs http://127.0.0.1:8236 ../worlds` | 0; 39.355 s | 8 worlds and desktop/narrow preference flows passed | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/worlds.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/worlds.json) |
| visual | `node tools/visual-evaluate.mjs --manifest ../capture-manifest.json --out ../visual` | 0; 478.058 s | 9 sparse fixed-clock v2 frames; 3 generated fixtures; passed | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/visual.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/visual.json) |
| retro | `RETRO_OUT=/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/retro npm run test:retro` | 0; 213.820 s | v2/legacy pixel/export/recovery smoke passed | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/retro.log), [metadata](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/retro.json) |

**Six root skips, all environmental:** sloped-plane orientation/labeled heights; rotated source grid; no-data validity; non-square geographic pixels; downsampling resolution; and local names-dump projection/clipping/content hash. Each requires Python GDAL bindings that were unavailable. They were not silently shimmed or counted as passing. Minimum completion: use the repository-supported Python/GDAL environment and rerun the existing GDAL-tagged tests, then record the native version and results. No GDAL installation was necessary for this audit's other evidence.

There is no conventional root `build` script to substitute. The supported staging tool and staged bootstrap were used. Argon's named `smoke`, `smoke:worlds` and `build:site` aliases do not exist at its stated source; actual package names include `test:smoke`, `test:worlds`, and `stage:site`. Direct tool commands above express the exact tested output locations.

Source serving used `node tools/serve.js 8236` from the archive. Staged serving used `python3 -m http.server 8237 --bind 127.0.0.1` from the evidence `staged/` directory. Browser probes used fresh contexts and synthetic inputs. Audit-owned servers/browsers are stopped at completion. No real provider credential, real library record or original music file was needed for fault injection.

## Browser and visual scope

The all-world smoke exercised **The Range, After Hours, Far Side, The Fathom, Redline, The Foundry, Understory and The Nave** with selection, three passages, rhythm/dynamic response, backward seek, reduced flash/motion and per-pass liveness. Preference controls were tested at 1280×800 and 390×844, including pointer/keyboard, persistence and blocked storage. Its alpine run uses the **legacy Canvas** path. It is not full default-v2 coverage.

The separate [v2 evidence index](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/visual/index.html), [report](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/visual/report.json) and [manifest](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/capture-manifest.json) use Teton Jackson Lake, CONIFER, seed 315, quality 0,640×360,DPR 1,24 fps sparse capture. Generated 24-second contrast/kicks/silence fixtures were captured at 6,12,20 seconds. Requested and reported heard times match those nine checkpoints. The lead inspected all eight energetic all-world images and each v2 fixture at 12 seconds. [Visual analysis](06-visual-quality.md) records these observations without claiming they localize every visual complaint.

V2 reports **zero errors and nine warnings**: repeated denied Wake Lock requests and interrupted fallback-video play requests in the headless context. They are retained rather than described as a warning-free run. No shader crash occurred in these captures; this does not make undefined derivatives portable across real drivers.

The [retro report](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/retro/report.json) checks both v2 and legacy, preferences, title/playback transitions, pixel raster, palette membership, temporal content, context recovery and export failure. For **each backend**, it checks six export profiles:800×480 natural, 800×480 pixel, 1920×1080 palette, 1080×1080 palette, 1080×1920 palette and 160×90 pixel. It uses a generated 16-second pilot. Export behavior is exercised; codec fidelity, audible output quality and real-time device throughput are not established by these assertions.

No source changes or candidate visual improvements were made, so there is no baseline/candidate artistic comparison to accept. This review inspected fresh baseline pixels. Physical-device frame pacing, sustained real-music listening, mobile thermal behavior and owner acceptance remain future work.

## Independent targeted reproductions

| Area | Actual method/result | Scope limit / evidence |
|---|---|---|
| Graphics regression selection | Native `node --test test/forestDepthReuse.test.mjs test/graphicsResidency.test.js test/rangeSceneLifecycle.test.js test/canvasResidency.test.js test/motionPreference.test.js test/perf-governor.test.js`: **111 passed**,0 failed/skipped | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/graphics/targeted-tests.log); overlaps root suite, not additional unique baseline coverage |
| Graphics methods | Real ledger/methods with modeled owners and fake Canvas dependencies; CPU-only charge eviction, residual preference consumers, rung draw mismatch, solar inputs, heat copy, bounded scratch and depth-partition counts | [probe](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/graphics/probe.mjs), [results](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/graphics/probe-results.json); no physical backing memory/GPU timing |
| Audio regression selection | Native `node --test test/onset.test.js test/pitchTracker.test.js test/songFingerprint.test.js test/structureWorker.test.js test/structureAnalyzer.test.js test/lyricStructure.test.js test/lyricsPipelineEndToEnd.test.js test/lyricsClient.test.js test/simpleSynth.test.js test/highlightReel.test.js test/rangeFrame.test.js test/choreoClock.test.js test/captureClock.test.js test/ridgeMotionHistory.test.js`: **185 passed**,0 failed/skipped | [log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/targeted-tests.log); overlaps root suite |
| Downbeat/section/worker/synth probes | Actual module feature trains; duration-dependent phase; backward interval; silent/throwing fake workers; sample PAD graph; real pitch-handler transfer list; normalized packed-FFT identity | [probe](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe.mjs), [results](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/probe-results.json); no real-song accuracy, actual silent-worker incidence or audible-tail claim |
| ID3/late lyrics | Two real Chromium scenarios using tagged generated 12-second WAV and synthetic provider delay 0/3600 ms. Late inputs remain null until seek; both cases finish with stale filename. Zero pageerrors | [script](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/lyrics-browser.mjs), [results](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/lyrics-browser-results.json); controlled provider and legacy Canvas, not real network/export filename measurement |
| Real library transactions | Abort at request success returns true but row unchanged; disjoint single/single and single/batch patches lose one field in 5/5 trials each | [script](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.mjs), [results](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/browser-probes.json); real IDB with synthetic rows, no quota-incidence estimate |
| Ridgeview and unlock | Real WebGL low succeeds, invalid constructor/URL input fails; first unlock makes one /soundfonts/ request, second none | Same browser probe; only startup/interface behavior, not quality/performance |
| Stage/pacing/aliases/body | Real modules with disposable trees/controlled fetch/server: fail-open manifest, 0.092 ms fallback attempt spacing, hidden alias 200 versus direct 403, body outliving deadline | [script](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/tooling-probes.mjs), [results](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/tooling-probes.json) |
| Security boundary |10 local requests, foreign protected GET/OPTIONS 401 without CORS permission, with and without synthetic token configuration | [script](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/security-probe.mjs), [results](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/security-probe.json); no production-host/header audit |
| Gzip portability | Second already-installed native Node 24.21 focused default rail bake:1 pass. Python stock zlib 1.3.1 produces different canonical-header gzip for same decoded bytes | [Node log](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/gzip-node24.21.log), [comparison](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/gzip-portability.json); not a native supported-Node failure |
| Reachability |457 parsed first-party modules, 393 in bounded main-root graph including known worker/dynamic retry boundaries;64 outside it;281 JS requests on default boot/unlock | [graph](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/module-graph.json); alternate entrypoints/later playback can load more; not a deletion list |
| Historical/current identity | Graphics 41, audio 23 and tooling 37 cited-file checks match target Git blobs; overlaps are not summed into a unique count | [graphics](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/graphics/verification.json), [audio](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/audio/artifact-validation.json), [tooling](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/tooling/validation.json) |

Run diagnostic scripts with the native Node 24 PATH and the retained evidence source/server configuration. Their exact commands and cwd are also in each finding's **Validation actually performed** section in [document 03](03-verified-findings.md). They import current source without patching it. The diagnostic fixtures intentionally inject errors; a reproduced defect is an expected probe outcome, not a failing root-suite assertion.

Diagnostic development errors are not hidden app failures: the first audio harness guessed a nonexistent helper and was corrected in the disposable harness; the first tooling browser observation timed out while waiting on a resource-timing entry and was replaced with direct request-event capture. Both final scripts completed. No production shim or source repair made the baseline pass.

## Regression contract for future packages

1. Record the candidate commit, dirty state/source digest, native tool versions, input/fixture hashes, flags, browser/renderer, viewport/DPR, quality/FPS cap and relevant preferences. If main advanced, compare only the relevant delta before applying the package.
2. Add a failing regression that exercises the actual defective boundary where practical: real IDB commit/abort; real queue plus fallback; assembled active shader; actual Renderer predicates; current session metadata/adoption; generation/lease identity. Avoid tests that merely mirror a helper implementation.
3. Implement the scoped package, run its owner tests and relevant browser/fault cases, then the root suite/lint and staging/bootstrap when code or release inputs change. Ridgeview changes run its suite and real entry; audio/graphics changes run the affected broad smoke/export paths.
4. Keep existing tests green while requiring the new invariant. Passing old tests is insufficient, as the current 4235-test baseline demonstrates. Distinguish test pass from bug closure, visual acceptance and deployment.
5. Recheck capture source identity after the final candidate changes. Earlier screenshots do not prove final bytes. Keep evidence outside commits in `.smoke/` or an external review bundle.

### Correctness and lifecycle matrix

| Contract | Required observations beyond a happy-path unit test |
|---|---|
| Residency | CPU-only/material-only/target pressure; replacement identity; every await/cancel boundary; shared users; context loss during prepare; no uncharged live owners or permanent leaked leases |
| Library | Real transaction commit/abort; two increments; duplicate-key batch; simultaneous scan/tag/play; failed optimistic state; connection close |
| Lyrics/identity | Immediate/late/missing/timeout, cached/uncached, replaced load, preference off, free time, invalid stamps, pause/seek/export and committed adoption history |
| Audio workers | Abort before creation/during prep/after post; silence deadline; thrown post; error/messageerror; late reply; no stale fallback/adoption |
| Voices | Natural end, stop twice, rapid old/new generations, noise/unison/LFO and actual sample PAD; waveform release and listening |
| Policies | Quality 4/5/6,30/60 cap, independent motion/flash, OS fallback/storage denial, explicit override and world-specific draw eligibility |
| Build | Valid current output, genuine no-Range legacy tree, missing/corrupt metadata, wrong bundle/hash, semantic terrain changes, different valid compression |

### Determinism and musical acceptance

Use one authoritative **heard-time** coordinate with fixed input hashes, seed, analysis/cache revision and admitted event/lyric history. Compare playback at 24/30/60 fps, pause/resume, backward/forward seek and deterministic export. A frame captured before lyric adoption is not equivalent to a frame after adoption merely because the displayed timestamp is equal. Record the boundary, not an arbitrary RAF count.

For phase changes, use annotated raw-audio downbeats and separately report BPM, beat phase, meter and downbeat errors/confidence. Synthetic steady impulses prove a numerical defect but not musical accuracy. For synth teardown, render/record audio and inspect/listen to the release. For expressive cues, inspect continuous quiet/transition/peak passages with sound and judge whether the intended cue is understandable without terrain chaos or flashes.

### Performance protocol

Use [document 05](05-rendering-and-performance.md) and WP21/WP25. Warm assets/shaders, run repeated isolated intervals on identified physical devices, and retain raw traces. Separate CPU task time, GPU timer query results/disjoint flags, readback, compositor cost, presented interval p50/p95/p99, dropped frames, JS/worker memory, allocation/GC and ledger estimates. Compare identical active passes, reflection state, transition phase, resolution, quality and FPS cap. A30 fps cap is not overload; script wall time or draw count is not frame time.

Set numerical improvement and no-regression thresholds from the measured baseline and its variance **before** accepting an optimization. No physical-device measurements in this review support a fixed 35%,70%,1.8× or byte-for-byte VRAM saving. Retain correctness and visual parity even if a microbenchmark improves.

### Visual acceptance protocol

Use [document 06](06-visual-quality.md) and WP22/WP24. Same audio, seed, view/camera, resolution/DPR, renderer/quality, exposure, heard time and admitted analysis history; capture baseline and candidate continuous clips plus matched close-up stills. Review terrain/water ownership, canopy silhouette/LOD, transparency, material/value hierarchy, atmospheric depth, perspective and temporal stability. Test independent motion/flash settings and representative hardware. The owner’s accepted landscape restraint is part of the contract. More texture, pixel change or brighter activity is not by itself an improvement.

## Final integrity and evidence retention

The completion check compares all original tracked bytes, all archived target source bytes, all 18 original audit hashes, both protected branch identities, exact 11 output filenames, all 42 findings, all 27 package records, current citation ranges and internal links. [Integrity result](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/integrity-final.json) is the machine-readable record. Only the new master documents and clearly identified `.smoke/master-audit-20261013` evidence are audit outputs. No commits/deployment/dependency installs occurred.

The disposable evidence tree contains full archives/logs/captures and can be large. Keep it while reproductions or review need it. It is not application source and should not be committed; the master documents preserve the conclusions, exact current Git links, procedures and source-audit references even if captures later move to an external review bundle.
