# Forest Phase 2: species and physical proportions

This phase starts from main `d53c6c9`, after the owner merged Phase 1
(#437). The dark understory was introduced in that PR. This change
implements species, size and krummholz, and calibrates the understory tone from
`docs/naturalistic-forest-plan.md`; Phase 3 near geometry remains later work.

## Placement contract

`treeTraits(ix, iz, seed, yRoot, slopeDeg, rules, view)` returns the stable
position, species, height, width and ID. Placement calls it after eligibility
and rail checks. The treeline helper is shared by eligibility and traits, so
species follows elevation below each tree's own broken treeline rather than
the nominal elevation alone. The `seed + 5` hash chooses the prescribed mixes:

| Distance below own treeline | Lodgepole | Spruce | Subalpine fir | Douglas fir |
| --- | ---: | ---: | ---: | ---: |
| More than 900 m | 50% | 20% | 0% | 30% |
| More than 300 m, up to 900 m | 20% | 45% | 35% | 0% |
| Within 300 m | 0% | 30% | 70% | 0% |

Each species uses the plan's base height and crown W/H ranges. Upright
heights retain the existing treeline and slope vigor multiplier. Below vigor
0.55, the authored height becomes 2–6 m and W/H becomes 0.7–1.0 for low,
wide krummholz. `treeScale` applies once to both kinds, followed by the tour's
35 m cap; width uses the final height. The XOR used for width variation is
converted to unsigned before normalization, so negative signed bitwise values
cannot violate these ranges.

The lattice, jitter, IDs, density acceptance, habitat, water exclusion and
rail/ring selection retain their original behavior. The CPU stride remains
8 floats and GPU packing remains 7. No uniforms, settings, buffers,
dependencies, crown profiles or new mesh classes are introduced.

The existing forest mask includes density and smooth habitat fades. That
leaves a ground fraction in partially covered stands even after mixing
understory into the canopy layer. Smaller crowns reveal this bright meadow
contribution. The colour block now shadows that residual ground
toward understory, weighted by the same `forest * (1 - cn.b)` inputs, before
the existing final forest blend. The understory itself keeps Phase 1's
45–55% factor. Full-forest gaps, full-canopy crowns and ground outside the
forest mask retain their original colours. The habitat/density variables,
rock/snow/storm/glacier processing and ring representation are unchanged.

A production GPU fixture adds a 70%-density stand with an empty canopy
sample. It reproduced the remaining bright-ground contribution before the
shadow, then passed afterward. The final partial gap is RGB [43,52,21];
full gap [27,40,12], crown [51,76,25], and outside-mask ground [204,178,102]
are unchanged. The probe also verifies premultiplied copy, coverage/depth
agreement, overlap ordering, actor occlusion, safe depth reuse and pause
parity with the production shaders.

## Behavioral verification

A fixture was recorded from main before changing production code. It locks
all 20,737 synthetic-terrain roots, IDs and terrain bands with a SHA-256 of
their Float32 bytes, plus ten explicitly recorded bit-pattern samples. The
placement result matches byte for byte after the change. Existing forest
behavior tests remain intact. Added tests cover species distributions across
10,000 cells per elevation band, per-species dimensions, deterministic traits,
trait-to-placement agreement, scaling, krummholz, the tour cap, and height
response to the broken treeline and slope.

Focused forest tests: 13 pass. Full unit suite: 3,964 pass, six skips, zero
failures. Lint passes; Ridgeview: 24 pass. Fresh whole-branch code review found
no Critical, Important or Minor issues. These checks establish behavioral
contracts; the rendered comparisons below establish the visual findings.

## Raster support for narrow trees

Before the raster-support correction, the candidate passed the tone target
but failed the
unchanged fixed-40s flicker comparison against verified merged-Phase-1 evidence:
0.002925040 mean adjacent crop-brightness change versus 0.001957796 (+49.405%).
The failed captures are preserved. The original Phase 0 reference is a
separate historical result, not a replacement baseline for this regression.

A controlled production-shader sweep isolated an existing raster-support
limitation. A two-pixel minimum quad can clip the half-pixel support of its
filtered silhouette near two-pixel physical widths. Across all four species,
six widths (1.2, 1.8, 2, 2.2, 3, 4 px) and 17 lateral positions, the old
coverage integral varied by as much as 10.410%. The billboard vertex shader
now expands its quad to `max(2, widthPx + 1)` pixels, reserving half a pixel
on each side. World geometry and `vLocal.x` expand together, so the authored
silhouette and dimensions are unchanged. Colour and depth still share the
same vertex and coverage functions and 0.5 depth cutoff. No new geometry
class, render target, setting or uniform is introduced.

The strengthened GPU probe watched RED before the correction and GREEN after
it: all 24 cases remain below 2%, with a worst variation of 1.328%. The
controlled 1,000 m fixture height isolates horizontal sampling; it is not a
production tree height. Existing coverage/depth, copy, overlap, actor, safe
reuse, shading, profile and pause checks remain green. A fresh code review
found no Critical, Important or Minor issues in this correction; matched
full-scene acceptance is still required.

## Rendered evidence

**Draft: fixed-camera flicker fails against main; Phase 2 acceptance is unresolved.**

The raster-corrected fixed-40s sweep is complete and still fails against
merged Phase 1. Six approved views and the standard corpus are complete; runtime regression checks are complete. Evidence stays in `.smoke/` and CI
artifacts; no captures are committed. The six approved timestamps and 512×512
crops remain 2, 20, 40, 54, 68 and 76 seconds for the generated 120 bpm,
96-second Teton tour, seed 315, at 1920×1080. Existing substitute labels
remain: 2s is the closest available pass at about 780 m; 68s has 561 m ground
clearance; 54s is a forested face about 205 m below nominal treeline at 11.9 km.
Actual treeline krummholz visibility cannot be established by this tour.

The sweep baseline is reused final Phase 1 evidence, verified equivalent to
merged main, not a newly captured main sweep. Its original dirty commit
metadata remains intact. A fresh main 40s capture has matching inputs and
326-file loaded-source identity and a byte-identical PNG. The reuse manifest
verifies production-code hashes against merged main. Fresh six-view and
three-track baseline captures are separate.

Tone uses mean Rec.709 weighted sRGB byte brightness in the original crops.
Forest-only rows were fixed from baseline before candidate capture: all rows
at 20s, 256–511 at 40s and 320–511 at 54s. Both whole-crop and fixed forest-row
changes are reported; no adaptive masks or changed crops are used. Flicker
uses the absolute difference of adjacent crop means, not per-pixel temporal
MAD, over the original full 40s crop and 16 lateral steps across one pixel
at a 6 km reference depth. Time, orientation, gusts and history stay frozen.

Phase 1's safe opaque-depth reuse remains unchanged. Three-sample sequential
SwiftShader timings are relative software-renderer measurements, not device
FPS or a claim of a hardware speedup. This phase stops before Phase 3.

After the raster correction, mean adjacent crop-brightness change is
0.002683946 versus main's 0.001957796, **+37.090% (FAIL)**. It improves
8.243% over the pre-correction Phase 2 candidate, but does not meet the unchanged
comparison against main. Maximum step is 0.012965668 (3.227% lower than
main), while brightness range is 0.034143936. These secondary measures do
not replace the mean-step gate. The original crop, offsets and threshold
remain unchanged. This regression is unresolved; this phase is not ready
for acceptance or merge on the strength of the other checks.

Final tone checkpoints after the raster correction are +0.466% at 20s,
+9.817% at 40s forest rows and +9.093% at 54s forest rows. All meet the
plan's approximately ±10% target. The 40s result is close to that boundary.
Actual images show narrower crowns and more varied heights, with more pale
ground gaps than main at 40s despite the residual-ground shadow. Retaining
this implementation for owner review is not an assertion of visual acceptance.

| Tour time | Whole-crop brightness change | Fixed forest-row change | Main frame median | Candidate median |
| --- | ---: | ---: | ---: | ---: |
| 2s | +5.813% | — | 16,154.8 ms | 12,031.3 ms |
| 20s | +0.466% | +0.466% | 15,515.7 ms | 12,140.7 ms |
| 40s | +4.186% | +9.817% | 18,400.0 ms | 16,175.9 ms |
| 54s | +3.774% | +9.093% | 23,930.6 ms | 16,953.2 ms |
| 68s | +3.812% | — | 17,929.6 ms | 17,364.2 ms |
| 76s | +0.941% | — | 19,159.0 ms | 16,821.4 ms |

All six views match inputs, quality, window and tree counts; every repeated
paused frame is byte-identical. The 40s SwiftShader median is 12.09% lower
than main. The matched corpus has passed with 31 frames, no browser errors and immutable
source. Runtime regressions pass as listed below.

Corpus inspection: `silence@12s` retains the dark mountain/water/sky
composition without a new bright forest wash. The generated fixtures are
controlled diagnostics, not real-genre or artistic acceptance evidence.

At `kicks@12s`, actor lights and mountain/water framing retain the baseline
composition without a new flare or lost foreground response. Consecutive
clip frames remain part of the review; these observations do not claim
real-song musical acceptance.

At `contrast@6s`, mountain lighting, water highlight and on-screen framing
remain readable; the foreground stand becomes less uniform with the new
dimensions. This is a visual observation from the matched image pair.

At `contrast@12s`, actor lights, precipitation and mountain silhouette retain
the baseline composition. The input/state comparison and consecutive frames
remain required alongside this checkpoint inspection.

Quick Teton tour: eight poses passed clearance and pause parity; toggling
the tour restores the original song biomes and re-enables the conifer tour.
Forest and terrain shader fault injections select labelled legacy scenery
and release rejected view resources. Retro passes v2/legacy preferences, title/playback transitions, raster checks,
six export profiles/sizes, palette membership, temporal content, context
recovery and controlled export failure. The worker-path check without cross-origin isolation passes with shared
terrain disabled, zero browser errors and pause parity.

The final production billboard probe passes all 24 raster-support cases and
existing colour/depth/copy/overlap/actor/cache/profile/shading/pause assertions.
All required local behavioral/runtime checks pass except the explicitly
failed fixed-40s flicker comparison against main. This is a draft for owner
review, not completed Phase 2 acceptance. Phase 3 has not started.

Evidence locations (ignored, no captures committed):

- Matched six views: `.smoke/forest-p2-closeup-raster-final/`.
- Sweep and failed comparison: `.smoke/forest-p2-flicker-raster-candidate/`
  and `.smoke/forest-p2-flicker-raster-comparison/`.
- Corpus: `.smoke/forest-p2-visual-raster-final/` and
  `.smoke/forest-p2-visual-raster-comparison/`.
- Runtime reports: `.smoke/forest-p2-tour-candidate/`,
  `.smoke/forest-p2-fault-forest/`, `.smoke/forest-p2-fault-terrain/`,
  `.smoke/forest-p2-retro/`, `.smoke/forest-p2-no-isolation/`,
  `.smoke/forest-p2-billboard/`.
- Baseline captures and verified reuse manifest remain in the detached
  baseline worktree's `.smoke/` directory. Original metadata is preserved.

At `contrast@20s`, the returning composition retains the mountain, aurora,
water and actor light balance in the matched image pair. Real-song playback
and hardware timing were not evaluated in this phase.
