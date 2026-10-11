# Naturalistic forest — Phase 4

Phase 4 is a separate change stacked on Phase 3 draft PR #440, commit `8d6edd62be044eb2879edf5639beb6037bd50296`. The owner requested opening that PR and proceeding to Phase 4. Phase 5 has not started.

## Expected cover and handoff

The far terrain replaces painted canopy crowns with the expected cover of vertical crowns along the view ray: `1 - exp(-lambda * n.y * S / max(abs(dot(w,n)), .05))`, with `lambda = forest / (13 * 13)` and silhouette area `S = pi*r*r*sin(e) + r*H*cos(e)`. The existing forest mask, density, slope limits, floor, treeline and glacier eligibility remain authoritative.

Mean radius and crown height follow Phase 2’s elevation-dependent species weights, height/width ranges, slope vigor, krummholz mats, tree scale and the tour’s 35 m height cap. A JS reference and GPU math probe agree. Crown lighting uses the average visible cone normal and the shared palette, with a mean profile albedo factor of .78; storm, snow, water, narrative and aerial-perspective paths retain their existing stages. The canopy texture is removed from forest tone and normals.

Inside 6.5 km camera distance, terrain supplies the dark understory while instances supply crowns. From 6.5–7.8 km it fades into expected cover. Soil and rock enter the open-ground blend before the shaded forest blend, preventing the later sunlit-rock overwrite found during Phase 3 diagnosis. Habitat fades still allow open ground. Outside the forest mask, original open-ground materials remain.

One packed `uFarForest` vec4 carries ring start/end, tree scale and height cap. `RangeScene` resets start/end to zero for coarse, absent, empty or narrative-hidden forest, so the expected model supplies every distance when instances are unavailable. The terrain uses Three’s actual `cameraPosition` for the forest view ray, distance and palette in both normal and mirror draws. The terrain fragment uses 245 uniform vectors against the 248-vector test ceiling.

Billboard silhouettes also retain integrated triangular pixel coverage at every projected width. The former transition to a point-sampled edge for wider crowns changed covered area as trees crossed pixels. Lighting still resolves from the same mean to flank normals; physical dimensions, species, proportions and one-pixel raster padding remain. Colour and depth share the coverage function, and opaque-depth reuse remains valid.

## Evidence protocol

The generated 120 bpm / 96 s Teton tour keeps seed 315, quality 0, 1920×1080 output and all original 512×512 crops at 2, 20, 40, 54, 68 and 76 seconds. Closest/high-downward/treeline views retain their approved substitute labels. The three-track corpus keeps silence, isolated kicks and contrast at the same checkpoints and consecutive clip frames. Captures and JSON/HTML reports remain in ignored `.smoke/` directories and CI artifacts, never Git.

The 76-second ring probe renders the production terrain vertex and habitat mask separately to locate the same 17 placement rail chords. It reads luminance from the original untinted stage in 7.5–8.0 and 8.0–8.5 km strips, with a forest-mask minimum .35 and two-pixel sampling stride. It renders at scenic backing dimensions and maps output pixel centers through the exact inverse scenic Canvas transform, including overscan, zoom, shake and roll. Nearest diagnostic sampling preserves packed distance bytes. The initial unaligned measurement is rejected and preserved as a diagnostic record.

The full fixed-40-second flicker protocol remains the accepted 17 positions across one pixel; Phase 1 is the required reference. Motion difference remains a record rather than a gate. CI retains captures and executes the full terrain, cover and billboard probes.

## Verification and retain decision

The original 76-second ring comparison passes: **0.820113%**, versus **11.816866%** on published Phase 3, within the 5% limit. Both runs classify the same 2,258 inside and 2,679 outside terrain pixels after the corrected scenic transform. Baseline mean luminance is 91.741936 / 102.582958; candidate is 86.751448 / 87.462908 (inside / outside).

The final fixed 40-second sweep **passes the unchanged Phase 1 gate**: mean absolute brightness change **0.0019264412** versus **0.0019577958**, a **1.6015% decrease**. All 17 original positions, the crop, camera movement, frozen time and final pause parity match. It also passes the fresh published Phase 3 base: **0.0023158909**, a **16.8164% decrease**. The previous Phase 4 source failed by 1.6699%; its captures remain a record. Neither the comparator nor the accepted threshold was relaxed.

A wider-crown GPU negative control fails the published shader at a 12-pixel lodgepole: relative brightness variation 0.0075638. Integrated coverage reduces it to 0.0060670. The final four-species probe covers 4, 8, 12 and 20 pixel widths at 17 positions each; all 16 cases pass. Both original four-pixel limits remain unchanged. A separate rejected rock-normal trial still failed by 1.2023% against Phase 1 and is retained only as diagnostic evidence; its contended timing is excluded.

Three-sample SwiftShader medians include compositor export, GPU completion and one-pixel readback, excluding PNG encoding. These paired samples were collected without another GPU capture competing:

| Original pose | Phase 3 ms | Phase 4 ms | Change |
| --- | ---: | ---: | ---: |
| 2 s | 12,499.3 | 12,604.7 | +0.84% |
| 20 s | 12,486.7 | 12,547.9 | +0.49% |
| 40 s | 16,860.9 | 16,801.3 | -0.35% |
| 54 s | 17,539.2 | 17,277.1 | -1.49% |
| 68 s | 17,902.5 | 17,717.4 | -1.03% |
| 76 s | 17,212.2 | 17,218.3 | +0.04% |

Phase 4 adds no depth draw. Phase 1's safe opaque-depth reuse remains. The earlier [per-layer redraw comparison](naturalistic-forest-phase1.md#matched-swiftshader-timing) measured +47.9% before reuse and +2.1% after reuse against its Phase 0 reference; those are historical measurements, not attribution of the entire change to depth work.

The matched three-track corpus completes 31 frames (silence 3, kicks 14, contrast 14). Audio hashes, actual timestamps, camera, music and weather controls match. The review retains matching audio and all consecutive clip samples; artistic judgment is unreviewed. In the 120 bpm / 96 s tour at 76 s, the pale far hillside is replaced by a muted forest tone; at 68 s, the treeline substitute retains narrow trees and the lake. In contrast at 6 s, snow peaks, water reflection and title composition remain; the selected 12–13 s consecutive passage preserves dark terrain, actor glows and the bright return. These observations do not establish representative-song or device acceptance.

Fresh `npm test`: **3,975 passed, six skipped, zero failures**; `npm run lint`: pass; Ridge tests: **24/24**. The complete terrain/GPU cover probe passes 72 elevation/slope/view-angle/scale cases, near floor versus bright rock, 6.5/7.8 km endpoints, empty-forest fallback and actual overhead/reflected draw cameras. Replacing its forest view ray with the lighting-camera uniform fails the overhead negative control; the production version passes. Fresh widened billboard coverage, receiver/actor occlusion, pause parity and safe reuse pass. The fresh near-mesh probe passes both LODs and all four species, solid overlap ordering and heard-time gusts.

The fresh 120 bpm / 96 s Teton runtime run passes eight hero poses with exact pause parity, tour toggling and all 44 review-page primary views. Fresh intentional forest compiler rejection selects legacy scenery and releases rejected-view resources. The unchanged terrain compiler-failure path passed on the previous Phase 4 source. A fresh non-isolated 1920×1080 run passes with no runtime errors and exact pause parity. The unchanged Phase 3 baseline also passes the same eight tour hero poses, toggling and 44 review-page primaries. Retro smoke on the previous Phase 4 source passes both Range v2 and explicit legacy, title/playback transitions, pixel raster, six export profiles/sizes, palette membership, temporal content, context recovery and export failure. Captures and failed diagnostics stay outside Git.

Retain expected cover and integrated billboard edges for **owner review**: the original ring target and both fixed-camera flicker gates pass. Uncontended software-renderer cost is between **-1.49% and +0.84%** across the six original poses. Numeric controls do not establish artistic approval or device FPS.

The coverage-fix reviewer found no Critical, Important or Minor code defects. The original Phase 4 reviewer found no Critical production defect and one Important measurement alignment defect. A padded, scaled and rolled camera-transform test failed before the correction and passes afterwards. The owner’s artistic approval, representative-song playback and desktop/mobile GPU runs remain separate from controlled SwiftShader evidence. No change from Phase 5 or later is included.

Final captures use frozen public-source digest `1c3ab15d4dfea55b762450aeab34df9d5646e607c1eabc9c272e506947001090`. The matching 31-frame corpus, six views, full fixed-pose sweep, terrain/forest GPU probes, Teton runtime, forest compiler fallback and non-isolated rendering were repeated on this source. Captures remain ignored or CI artifacts.
