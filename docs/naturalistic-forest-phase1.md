# Forest Phase 1: silhouettes, coverage and understory

This PR follows Phase 0 (#436), main `a750ba1`. It retains the generated
120 bpm / 96-second song, Teton tour, seed 315, construction seed 315,
1920×1080 resolution and all six checkpoint crops. The owner moved the
colour-only dark understory from Phase 2 step 2 into this PR on 2026-10-10.
Species assignment, physical proportions, near geometry and far-canopy
representation remain later work.

## Rendering

The JS reference and GLSL crown profile share independent branch phases,
continuous drooping teeth, asymmetric raggedness, crown bases and a thin
leader. The profile remains normalized to existing placed width. Detail
contrast fades before its period drops below two pixels. Unresolved normals
and interior shading also converge to their mean; stable alpha alone cannot
prevent a flashing sun/shadow flank.

Billboard quads expand to at least two raster pixels without changing physical
crown dimensions. Resolved edges use derivative coverage; narrow crowns use
exact pixel-span overlap. Colour uses premultiplied ONE / ONE_MINUS_SRC_ALPHA
blending. Depth twins and standalone opaque rendering share a 0.5 cutoff.
The existing `uViewportPx` supplies the footprint; mirror draws temporarily
use their target dimensions and restore the partition dimensions.

Opaque receivers draw first against opaque depth. Soft crown colour accumulates
against that depth before the hard forest cut. Drawing hard depth first would
both erase ground under fractional edges and reject rear crowns under front
edges, exposing bright ground. Narrative ink and actor lights draw after the
completed forest depth. Travel applies its real column masks to both depth
stages; mirrors apply the ordering across all bands.

In `TerrainMaterial.js`, the existing forest palette supplies a dark
understory at 45–55% of crown albedo, modulated by existing ground colour.
Canopy coverage blends from this understory to crowns inside the existing
forest mask. Outside that mask, ground remains unchanged. Slope, elevation,
rock, snow, glacier, storm and narrative processing remain in place.
No settings, uniforms, targets or instance fields are added.

## Acceptance protocol

The owner replaced moving-frame RGB difference as a gate on 2026-10-10:
sharper moving trees can raise that number without aliasing. Existing 48-frame
motion captures remain records, including their original measurements and
matching audio; they do not decide acceptance.

The new flicker protocol fixes simulation time and camera orientation at
40 seconds and translates the eye along camera right in 16 equal steps
across one pixel at a 6 km reference plane (17 samples including endpoints).
The existing crop is exactly x=94, y=144, width=512, height=512. The metre
translation uses the actual partition width and projection matrix. Render
history is reset identically before each sample so skyline accumulation does
not advance with the sample index. Gusts, audio state, time and window remain
frozen. Final-step repeat rendering must be byte-identical.

Brightness is the mean Rec.709-weighted sRGB byte value in that crop. The
gate is the mean absolute change of this brightness between adjacent steps:
candidate must be equal to or lower than baseline. Maximum step, range and
relative change are also reported. The comparator rejects mismatched audio,
seeds, environment, viewport, crop, camera poses, steps, time, full-window
state or pause parity. This tests crop brightness stability under subpixel
translation; it does not certify every pixel or real-device playback.

The final paired comparison **passes**. All 17 samples, matching actual eye
positions/orientation, audio, time/window, seeds, viewport, environment and
quality agree; both final-step repeats are byte-identical. The original crop
and approved Phase 0 substitutes are retained.

| Brightness stability, byte levels / 255 | Baseline | Candidate |
| --- | ---: | ---: |
| Mean absolute adjacent change (gate) | 0.005233981 | 0.001957796 |
| Maximum adjacent change | 0.022740863 | 0.013398035 |
| Full sweep brightness range | 0.034548876 | 0.031324733 |
| Mean crop brightness | 83.736458 | 84.824199 |

The gate improves by **62.6%**. Relative mean step change also decreases,
from 0.00625% to 0.00231% of crop brightness. This is a crop-average stability
result; owner review still determines visual acceptance. In the 40s crop the
earlier dense bright speckling is substantially reduced; larger exposed ground
patches remain. The narrower, separated crowns and forest-driven sky echo remain
visible changes from Phase 0.

Final flicker runs: `.smoke/forest-p1-flicker-baseline2` in the unchanged
baseline checkout and `.smoke/forest-p1-flicker-candidate` in the candidate.
The paired slider/report is `.smoke/forest-p1-flicker-comparison/index.html`.
Original motion runs remain `.smoke/forest-p1-motion-baseline` and
`.smoke/forest-p1-motion-filtered` from the preceding draft: moving RGB MAD
4.551088 versus 5.368405 (+17.96%), retained as history, not a current gate.

## Matched SwiftShader timing

At 40 seconds, three-sample medians include full-compositor export, GPU
completion and one-pixel readback, excluding PNG encoding. Baseline, candidate
with per-layer redraw, and candidate with reuse each take these samples without
another GPU capture competing on the machine. These are software-renderer
cost observations, not desktop or phone FPS measurements.

| Version | Median frame ms | Change from baseline |
| --- | ---: | ---: |
| Phase 0 baseline | 16,277.1 | — |
| Phase 1 + understory, per-layer depth redraw | 24,076.5 | +47.9% |
| Same candidate, safe opaque-depth reuse | 16,621.0 | +2.1% |

The full-redraw candidate exceeds the owner's 25% threshold. Safe reuse
reduces its frame cost by 31.0% (full redraw costs 44.9% more than reuse),
with a byte-identical saved 40-second frame
before and after the optimisation. This isolates the reuse benefit in the
candidate; baseline-to-candidate also includes the changed crown shader and
understory colour, so 47.9% cannot be attributed solely to depth redraw.

Opaque depth is retained across partitions only when no visible actor light,
visible narrative ink or active sun-shaft effect consumes the hard forest cut.
If a consumer needs forest depth, it is rendered after crown colour and the
opaque cache is invalidated. The next partition rebuilds opaque depth before
its colour. Travel always rebuilds its column-masked depth. Mirrors keep their
own ordered composition and do not borrow partition depth. No buffers or
settings are added. The receiver-only GPU fixture changes from two depth
prepasses to one over consecutive partitions without changing its pixels.

## Regression evidence

A production GPU overlap probe reproduced 83 bright pixels with maximum
76-byte colour error before reordering. Both ordinary and travel partitions
have zero bright pixels and zero error afterward. An earlier receiver probe
reproduced 80 translucent holes and has zero afterward. Actor occlusion checks
666 covered pixels with a light behind and in front of a crown: both have zero
error. Actor lanterns, swarms and companions retain their geometry and now
share the post-forest render layer.

The controlled production terrain-albedo block gives gap RGB [27,40,12],
crown [51,76,25], and outside-mask ground [204,178,102]. Before the understory
change, gaps were [194,170,97]; crown and outside-mask values were unchanged.
The GPU probe also checks premultiplied Canvas copy, standalone coverage,
shared colour/depth cuts, true placed width, subpixel coverage and lighting,
pause parity and JS/GPU profile agreement. Coverage integral variation is 0%;
shaded variation is 0.56%; halving placed width gives area ratio 0.503;
maximum JS/GPU profile error is 0.00000913.

Phase 0 substitutions remain labelled: 2s is the closest available view
(about 780 m to a probed root); 68s is the highest (561 m above ground);
54s is about 205 m below nominal treeline. Genuine close, high and treeline
coverage is still unavailable in this tour.

The seven-float GPU and eight-float worker instance layouts, placement counts,
35 m tour cap, device budgets, 244-vector terrain uniforms and disabled MSAA
remain unchanged. No captures are committed. CI retains close-ups, motion
records and the paired `forest-flicker` comparison for 14 days. Owner review
is required before further Phase 2 work. Hardware timing remains unverified.

## Final validation

Local unit suite: 3,959 pass, six skips, zero failures; lint passes. Ridgeview:
24 tests pass. GPU coverage, overlap, receivers, actor occlusion, understory
and cache-invalidating consumer cases pass. All six refreshed close-ups have
matching crops, poses, audio, seeds, population, full-window state and quality,
with pause parity and no errors. The standard 31-frame corpus completes with
matching inputs; all 31 images change and aesthetic judgment remains unreviewed.
Forest and terrain compiler-rejection fallback tests pass, as do Retro
presentation/export/recovery, eight Teton checkpoints with pause parity, and
the tour toggle regression.

Final normal views: `.smoke/forest-p1-closeup-understory`; standard corpus:
`.smoke/forest-p1-visual-understory`; comparison:
`.smoke/forest-p1-compare-understory`. Six-view timing samples shared the
machine with other regression captures and are not used in the matched timing
table above. Earlier candidates and original motion records are preserved.

Fresh whole-branch review found no Critical or Important issues. An optional
additional comparator check could independently reconstruct camera-right eye
displacements from the report; it is deferred because the capture already
computes them from the actual projection matrix, and paired actual poses are
matched exactly. The endpoint displacement is 2.2871156737 m at the chosen
6 km reference plane, corresponding to one 2,112-pixel partition raster pixel.
The visible output remains 1920×1080 and the crop is unchanged.
