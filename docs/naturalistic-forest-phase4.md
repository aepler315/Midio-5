# Naturalistic forest — Phase 4

Phase 4 is a separate change stacked on Phase 3 draft PR #440, commit `8d6edd62be044eb2879edf5639beb6037bd50296`. The owner requested opening that PR and proceeding to Phase 4. Phase 5 has not started.

## Expected cover and handoff

The far terrain replaces painted canopy crowns with the expected cover of vertical crowns along the view ray: `1 - exp(-lambda * n.y * S / max(abs(dot(w,n)), .05))`, with `lambda = forest / (13 * 13)` and silhouette area `S = pi*r*r*sin(e) + r*H*cos(e)`. The existing forest mask, density, slope limits, floor, treeline and glacier eligibility remain authoritative.

Mean radius and crown height follow Phase 2’s elevation-dependent species weights, height/width ranges, slope vigor, krummholz mats, tree scale and the tour’s 35 m height cap. A JS reference and GPU math probe agree. Crown lighting uses the average visible cone normal and the shared palette, with a mean profile albedo factor of .78; storm, snow, water, narrative and aerial-perspective paths retain their existing stages. The canopy texture is removed from forest tone and normals.

Inside 6.5 km camera distance, terrain supplies the dark understory while instances supply crowns. From 6.5–7.8 km it fades into expected cover. Soil and rock enter the open-ground blend before the shaded forest blend, preventing the later sunlit-rock overwrite found during Phase 3 diagnosis. Habitat fades still allow open ground. Outside the forest mask, original open-ground materials remain.

One packed `uFarForest` vec4 carries ring start/end, tree scale and height cap. `RangeScene` resets start/end to zero for coarse, absent, empty or narrative-hidden forest, so the expected model supplies every distance when instances are unavailable. The terrain uses Three’s actual `cameraPosition` for the forest view ray, distance and palette in both normal and mirror draws. The terrain fragment uses 245 uniform vectors against the 248-vector test ceiling.

## Evidence protocol

The generated 120 bpm / 96 s Teton tour keeps seed 315, quality 0, 1920×1080 output and all original 512×512 crops at 2, 20, 40, 54, 68 and 76 seconds. Closest/high-downward/treeline views retain their approved substitute labels. The three-track corpus keeps silence, isolated kicks and contrast at the same checkpoints and consecutive clip frames. Captures and JSON/HTML reports remain in ignored `.smoke/` directories and CI artifacts, never Git.

The 76-second ring probe renders the production terrain vertex and habitat mask separately to locate the same 17 placement rail chords. It reads luminance from the original untinted stage in 7.5–8.0 and 8.0–8.5 km strips, with a forest-mask minimum .35 and two-pixel sampling stride. It renders at scenic backing dimensions and maps output pixel centers through the exact inverse scenic Canvas transform, including overscan, zoom, shake and roll. Nearest diagnostic sampling preserves packed distance bytes. The initial unaligned measurement is rejected and preserved as a diagnostic record.

The full fixed-40-second flicker protocol remains the accepted 17 positions across one pixel; Phase 1 is the required reference. Motion difference remains a record rather than a gate. CI retains captures and executes the full terrain, cover and billboard probes.

## Verification and retain decision

The original 76-second ring comparison passes: **0.820113%**, versus **11.816866%** on published Phase 3, within the 5% limit. Both runs classify the same 2,258 inside and 2,679 outside terrain pixels after the corrected scenic transform. Baseline mean luminance is 91.741936 / 102.582958; candidate is 86.751448 / 87.462908 (inside / outside).

The fixed 40-second flicker sweep completes all 17 positions and final pause parity, but **fails the accepted Phase 1 gate**: mean absolute brightness change **0.0019904884** versus **0.0019577958**, a **1.6699% increase**. It improves on the historical Phase 3 tent diagnostic (0.0023158909), but that recording has a different loaded-source digest from the published Phase 3 baseline despite the same unshifted 40-second PNG. It is a diagnostic comparison, not source-identical reuse or a substitute acceptance gate. Keep this change a draft while the Phase 1 regression remains unresolved. A separate diagnostic fading rock-normal detail with habitat instead of far crowns reached 0.001981335 (+1.2023% against Phase 1), still failed, and was not retained. Its timing overlapped a pixel-only corpus job and is excluded from the cost table.

Three-sample SwiftShader medians include compositor export, GPU completion and one-pixel readback, excluding PNG encoding. These paired samples were collected without another GPU capture competing:

| Original pose | Phase 3 ms | Phase 4 ms | Change |
| --- | ---: | ---: | ---: |
| 2 s | 12,499.3 | 12,452.6 | -0.37% |
| 20 s | 12,486.7 | 12,537.1 | +0.40% |
| 40 s | 16,860.9 | 16,748.8 | -0.67% |
| 54 s | 17,539.2 | 17,387.9 | -0.86% |
| 68 s | 17,902.5 | 17,726.0 | -0.99% |
| 76 s | 17,212.2 | 17,221.6 | +0.05% |

Phase 4 adds no depth draw. Phase 1's safe opaque-depth reuse remains. The earlier [per-layer redraw comparison](naturalistic-forest-phase1.md#matched-swiftshader-timing) measured +47.9% before reuse and +2.1% after reuse against its Phase 0 reference; those are historical measurements, not attribution of the entire change to depth work.

The matched three-track corpus completes 31 frames (silence 3, kicks 14, contrast 14). Audio hashes, actual timestamps, camera, music and weather controls match. The review retains matching audio and all consecutive clip samples; artistic judgment is unreviewed. In the 120 bpm / 96 s tour at 76 s, the pale far hillside is replaced by a muted forest tone; at 68 s, the treeline substitute retains narrow trees and the lake. In contrast at 6 s, snow peaks, water reflection and title composition remain; the selected 12–13 s consecutive passage preserves dark terrain, actor glows and the bright return. These observations do not establish representative-song or device acceptance.

Fresh `npm test`: **3,975 passed, six skipped, zero failures**; `npm run lint`: pass; Ridge tests: **24/24**. The complete terrain/GPU cover probe passes 72 elevation/slope/view-angle/scale cases, near floor versus bright rock, 6.5/7.8 km endpoints, empty-forest fallback and actual overhead/reflected draw cameras. Replacing its forest view ray with the lighting-camera uniform fails the overhead negative control; the production version passes. Billboard coverage, receiver/actor occlusion, pause parity and safe reuse also pass.

The fresh 120 bpm / 96 s Teton runtime run passes eight hero poses with exact pause parity, tour toggling and all 44 review-page primary views. Intentional compiler rejection in both terrain and forest selects legacy scenery and releases rejected-view resources. A fresh non-isolated 1920×1080 run passes with no runtime errors and exact pause parity. The unchanged Phase 3 baseline also passes the same eight tour hero poses, toggling and 44 review-page primaries. Retro smoke passes both Range v2 and explicit legacy, title/playback transitions, pixel raster, six export profiles/sizes, palette membership, temporal content, context recovery and export failure. Captures and failed diagnostics stay outside Git.

Retain the expected-cover implementation as a **draft for review**: it removes the observed pale far face and meets the ring target, with software-renderer cost between -0.99% and +0.40% across the six original poses. This is not acceptance of the outstanding Phase 1 flicker regression or of artistic quality.

The fresh reviewer found no Critical production defect and one Important measurement alignment defect. A padded, scaled and rolled camera-transform test failed before the correction and passes afterwards. The owner’s artistic approval, representative-song playback and desktop/mobile GPU runs remain separate from controlled SwiftShader evidence. No change from Phase 5 or later is included.
