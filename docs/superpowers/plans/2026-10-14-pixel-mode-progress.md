# Pixel mode implementation progress

Starting revision: `8832fd651dd0fc56208455c3496bcbef631bd38e` (the handoff's inspected revision). The working tree was clean; Node is 24.19.0. PR #454 is already present. Implement in the task-owned checkout; preserve its ownership, landscape-only, accessibility, cadence and shader fixes.

The supplied handoff's Design D1–D7 is the specification. Execute P00–P08 inline, without a new planning or approval cycle. Captures and logs live under ignored `.smoke/pixel-mode/`; no generated evidence enters git.

## Decisions and evidence

- Interface review: one resolved grid feeds display, layout, capture and export; world resolution happens before frame start; caption/effect resources use the same policy; Selective owns one admitted original-RGB mask; v1 retains Classic/Ordered. No interface conflict found.
- Range material edits require an observed v2 detail problem. Without such evidence, P06 concludes with no shader change.
- Browser evidence uses the focused matrix in `test/fixtures/visual-evaluation-pixel.json`. Baseline/candidate comparisons retain unchanged v1 requests; new settings require separately labeled runs.
- The execution skill's cloud package does not expose its ledger scripts. Track task starts, verification and commits directly in the ignored ledger instead.

- P00 baseline: production Range v2, Chromium 151.0.7922.173/SwiftShader, DPR 1, 1280×720 output, Classic, q0. `baseline-caption/` passes at contrast-opening 4.5 s; names are very small and the attribution raster is largely unreadable. The separate 1.5 s opening frame has no caption yet. Audio SHA-256 `bb12db8491e04ca67c68eac85ce658b218951398194bc8ca11d24ae806ab347f`; construction seed 315; actual song seed 1300355259. No audio listening claim.
- The visual harness incorrectly equated construction seed with song identity after PR #454. Failure-first tests now validate them independently and strengthen comparison to reject different actual song seeds (20/20 harness tests). Production song identity is unchanged.
- `baseline-landscape-lake/` saved contrast 6 s, showing Bayer stipple across sky/shadows, but the longer run hit its 180-second external bound (exit 137). It is partial evidence, not a successful motion run; inland, continuous and Natural controls were not reached. Do not repeat the stalled matrix.
- Initial palette/placement baseline: 42/42 tests pass.

## Tasks

- P00: complete.
- P01: complete. Shared frozen Classic grid/policy reaches Canvas and Range before drawing. Allocation, governor width and integer CSS use it; obsolete working surfaces release when output becomes grid-sized. Identical frame context retains capture/generation; existing backing-reset invalidation remains. Focused suite including composition: 72/72 pass.
- P02: complete. 5×7 glyph bodies, integral placement, six-line/54-pixel pages and full accessible details. Required names and attribution wrap without shrinking; Unicode fallback is explicit `[U+XXXX]`, while details retain the original spelling. Natural keeps its painter. 27/27 caption/composition tests pass; completed-export regression also passes.
- Caption retain decision: contrast-opening at 4.5 s, `candidate-caption/` and matched `caption-comparison/`. The exported Classic raster now has clearly legible names and attribution; scenery outside the block is preserved in this inspected still. No continuous/listening/decoded-video acceptance claim.
- P03: complete. Chroma32 and stable World selection; v2 storage with independent field validation and v1/legacy Classic/Ordered migration; UI/CLI/strict manifest integration. 92/92 focused tests pass. Palette lookup preparation only occurs for authored Palette contexts.
- Non-Range capture: After Hours, contrast 6 s, `chroma-captures-ready/`, actual native and enlarged Range32/Chroma/World frames. Chroma adds violet/cyan coverage while World resolves to Chroma. This is a new palette reference comparison, not an identical-settings comparison; no motion or hardware speed verdict. Range scenery is unchanged by P03.
- P04: complete. Original-RGB four-neighbor mask, exact 16/48 thresholds, deterministic Bayer phase, no additional readback. Admission/commit failure falls back to Ordered once per generation. RGB332 remains Ordered; Off allocates no mask. Controls, CLI, migration, manifests and diagnostics agree. 103/103 focused tests pass.
- Dither evidence: `selective-captures/` versus `chroma-captures-ready/`, After Hours at contrast 6 s, same strength. These stills preserve the gradient/color composition; moving Range boundary acceptance remains unreviewed after the bounded baseline failure. Keep Selective as the specified candidate/option, without a motion-quality claim.
- Warm Classic arithmetic (`p04-bench.json`): authored transform about 1.0–1.1 ms; Selective adds about 1.05 ms for the mask; RGB332 about 0.16 ms. Excludes Canvas and GPU costs; no device-performance claim.
- P05: complete. One admitted instantaneous glow snapshot, four nearest-neighbor offsets with total strength ≤0.10 (≤0.05 reduced flash), eight-pixel heat cells and integer ±unit offsets on heard time. Motion disables/releases heat. Title stars have fixed grid clusters and retain transparent backing. Existing gates and Natural painters remain. 46/46 focused/guard tests pass.
- Effect evidence: title at 3/3.5/4 s (`title-baseline/`, `title-candidate/`) retains nebula/layout while replacing changing circle radii with fixed small clusters; transparency is preserved. `effects-captures/`, After Hours contrast 6 s, preserves legibility/composition after restrained glow. Retain these variants; real heat-owning musical passage and continuous motion/listening remain unreviewed.
- P06: no justified material change. The valid v2 stills do not establish an unresolved-detail problem in motion; the longer baseline was bounded and stopped. Keep terrain, normals, habitat masks, reflected geometry, forest/water filters and Natural uniforms unchanged. No dead pilot module/uniform is introduced.
- P06 verification: 23/23 existing shader/material/Natural-policy/water tests pass. The production v2 stills compiled/rendered the unchanged shaders. No new shader is claimed or needed for the no-change decision.
- P07: complete. Detailed is opt-in; all allocation, CSS, masks, captions/effects, capture metadata, CLI and strict manifests use the resolved grid. Active palette frames require one supported grid and at most 230,400 pixels. Paused settings redraw without advancing song time; recording dimensions stay fixed. Evidence helpers use actual frame palette/grid; physical checkerboards cover both grids. 224/224 focused tests and touched-source lint pass.
- Detailed reference: After Hours, contrast 6 s, `detailed-captures/` contains 640×360 source rasters and output frames. Four times the pixel work is explicit; `p07-bench.json` separates masks/transforms at both grids. Loaded warm timings vary (about 4–6 ms Detailed authored transform, 6–7 ms mask in this run); these are host arithmetic, not device/GPU improvements.
- P08: complete. Integration, browser checks, review fixes and documentation are complete; final full suite passes 4,528/4,528 with no failures, cancellations or skips. Full lint and diff checks pass.

## Integration evidence

- `retro/report.json`: passed, Chromium 151.0.7922.173, explicit legacy and actual active Range v2; 36 frame records. Both-grid raster checks cover four DPRs/eight layouts. Raw palette membership, title transparency, live mode changes, temporal content, context loss/restoration, shader fallback and export rejection pass. Actual v2 stays active for successful scenic captures; no silent legacy substitution. Inspected Detailed/Chroma/Selective v2 at fixture 6 s: readable paged credits and preserved terrain silhouette in that still.
- `natural-control/report.json`: exact matched Natural PNG hashes at 0.25/1.5/4.5/6 s, four of four identical against `8832fd6`. Same uploaded 24-second contrast, q0, DPR 1, 1280×720, v1 request, construction seed 315 and actual song seed 1300355259. Explicit legacy; candidate snapshot is `94dec8d` before the subsequent HUD-only review fix. This is not a matched v2 Natural comparison.
- `worlds/report.json`: all eight worlds pass runtime, selection, dynamic response, backward seek, q0/q6 and independent reduced preferences. Held-out 32-second generated quiet/loud/quiet fixture, requested 6/18/27 s (actual 6.010/18.010/27.010 s), actual song seed 4128441393; explicitly legacy Natural. Inspected City and Foundry at 18.010 s for composition. This supplies held-out runtime/still evidence, not Pixel motion or listening acceptance.
- `export-final/report.json`: 27/27 live recording/decode checks pass using a complete admitted 32-second generated 120-bpm fixture. H.264 decodes the HUD recording, both Classic/Integer → Detailed/Fit look transitions at fixed 800×480, and the 33-second full-song export with decoded audio. Exact opaque pre-encode membership passes; original lossy bar brightness/coverage bounds are unchanged. The captured public-source digest matches final implementation commit `f8abb5b`. Explicit legacy recording; actual v2 raster/export ownership and recovery are checked by retro, not by this recording run.
- Initial recording failures are retained in `export/`, `export-diagnosis/`, and `export-state/`. Diagnostics established that the provisional 15-second opening ended before later cases; they were not palette or encoder failures. The harness now pauses during setup/decode, waits for the complete analysis in both consumers via `worldAnalysisReady`, and requires recording to remain active through the transition. No production ending/timing rule or codec tolerance changed; readiness/recorder/control focused tests pass 29/29.
- Browser cost examples from `retro/report.json`, not device benchmarks: Classic Range32/Ordered at 6 s reports readback 7.73 ms, transform 1.46 ms, writeback 0.03 ms; Detailed Chroma/Selective reports readback 13.11 ms, mask 12.42 ms, transform 5.95 ms, writeback 0.065 ms. Those are individual loaded software-browser samples, exclude scene/GPU work, and do not establish delivered FPS. Grid/mask/effect ownership and disposal tests return residency to zero and reject stale capture.

## Review and final checks

One fresh whole-branch review covered `8832fd6..94dec8d`. Its Important finding was confirmed by two failing production-handler regression cases: Landscape details faded during reading and keyboard focus did not wake it. The fix holds the HUD while visible details is open/focused and wakes it on toggle/focus. HUD/caption/control checks pass 13/13; closing or hiding details still restores ordinary fade behavior.

The review's Minor copied-graphics-report allowlist gap is deferred: the copy omits new grid/style/resolved-palette/fallback fields, while the debug overlay and frame reports contain them. This limits copied support diagnostics, not rendering or capture; the documentation calls it out. No Critical finding. No second review cycle.

The original complete candidate suite passed 4,525/4,525. The post-review suite exposed an existing `fingerprintLoadLifecycle` test's 100-immediate polling race; it failed in isolation too. Fingerprint preparation yields through timers, so the poll count could expire before worker start. Replaced only that wait with the actual first-worker postMessage event, bounded by the unchanged client deadline/load completion. All cancellation, stale-result and cache-publication assertions remain; focused fingerprint/HUD checks pass 9/9. Production fingerprint code is unchanged. Final full suite: 4,528/4,528, no failures/cancellations/skips, 51.8 seconds (`final-tests-green.log`). Full lint and diff checks pass (`final-lint.log`).

## Remaining limits and execution rulings

The Range material pilot made no change. Bitmap captions, the expanded palette and the effect variants are retained based on the identified still observations. Selective moving-boundary appearance, a real heat-owning musical passage, representative private music, listening/synchronization review, and physical desktop/phone frame intervals remain unreviewed. The bounded partial v2 motion run is retained as failed evidence. No software timing is advertised as a speedup.

The user authorized inline work in the current task-owned checkout and a reviewable candidate without approval checkpoints. Keep `codex/pixel-mode`; do not merge or deploy. This overrides the skill's optional finishing menu/worktree default. Cost if isolation is later needed: move this branch into a separate worktree before shared edits. Missing cloud ledger scripts were replaced by equivalent direct task/test/commit records; the cost is manual ledger maintenance. The seed-harness correction preserves construction and song identities separately; weakening actual-song-seed comparison would invalidate A/B evidence, so it remains strict.

All evidence paths above are relative to ignored `.smoke/pixel-mode/`. PNGs, videos, generated reports and fixture audio remain uncommitted. [Display documentation](../../pixel-presentation.md) lists controls and CLI choices; [visual evaluation](../../visual-evaluation-loop.md) documents strict matching and the focused matrix.

```sh
npm test
npm run lint
PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/chromium RETRO_BACKENDS=legacy,v2 RETRO_OUT=.smoke/pixel-retro npm run test:retro
node tools/serve.js 8091
# In another terminal; choose a fresh output directory:
PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/chromium EXPORT_FIXTURE_SECONDS=32 node tools/export-smoke.mjs http://127.0.0.1:8091 .smoke/pixel-export
PLAYWRIGHT_CHROMIUM_PATH=/usr/bin/chromium node tools/worlds-smoke.mjs 'http://127.0.0.1:8091/?rangeRenderer=legacy' .smoke/pixel-worlds
npm run visual:eval -- --manifest test/fixtures/visual-evaluation-pixel.json --case classic-pixel-opening --out .smoke/pixel-opening
```

Use the installed browser path on the target machine. The visual runner starts its own server; export/world smoke use the separately running one. New palette/grid/style cases require complete v2 manifests and separately labeled references when comparing against the old revision.
