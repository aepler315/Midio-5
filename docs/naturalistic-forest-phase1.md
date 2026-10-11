# Forest Phase 1: billboard edges

This PR changes the billboard representation only. It follows Phase 0 (#436)
on main `a750ba1`; the same generated 120 bpm / 96-second song, Teton tour,
seed 315, construction seed 315, 1920×1080 resolution and six checkpoints
are retained. Species selection still uses the existing random variant.
Elevation mixes, placement traits, near geometry and far canopy belong to
later phases.

## Rendering change

`crownHalfWidth` returns half-width in tree-height units. Its JS reference
and GLSL implementation share reference species proportions, independent left/right
branch phases, continuous drooping teeth, raggedness, crown bases and a
thin leader. The profile is normalized to the existing placed crown width in
this phase; Phase 2 owns the physical proportions. Lodgepole has a physical bare bole below its crown. Teeth
and raggedness lose contrast before their own period falls below two pixels.

Unresolved crown normals and interior shading converge to their mean before
the crown narrows below two pixels; stable alpha alone cannot prevent a
flashing sun/shadow flank. Billboards use derivative coverage for resolved edges and exact pixel-span
overlap for narrow crowns. Their quad expands to at least two raster pixels,
while the fragment profile retains the tree's true dimensions. Colour uses
premultiplied ONE / ONE_MINUS_SRC_ALPHA blending; the depth twin uses the
same coverage function with a 0.5 cutoff. The unused standalone path retains
an opaque 0.5 alpha test. Billboard colour is below narrative ink.

The forest uses the existing shared `uViewportPx`; terrain uniform usage is
unchanged. Mirror draws temporarily use the mirror target dimensions, then
restore partition dimensions.

## Pass ordering and review finding

A fractional edge must blend over the opaque receiver behind it. Writing
billboard depth before terrain colour instead erases that receiver wherever
coverage is at least 0.5, leaving a translucent hole over the sky. The first
GPU probe verified an empty partition's premultiplied Canvas copy but did not
exercise that interaction. Whole-branch review found it; the new production
partition probe reproduced 80 incorrectly translucent pixels over an opaque
plane before the fix and zero afterward.

Render layers now separate opaque receivers, billboard colour, billboard
depth and narrative ink. Each partition paints receivers against their own
depth before adding billboard depth and drawing coverage colour/ink. Receiver
depth is rebuilt per partition so combined depth cannot erase the next
partition's ground. Mirror rendering applies the same order across all bands;
travel applies the same column masks to both depth stages. This uses existing
targets and geometry, but adds draw work. Measurements below must be considered
alongside the improvement; hardware performance is still unverified.

## Evidence and decision

Decision: retain the implementation as a **draft for review**, with visual
acceptance unmet. Do not merge or advance to Phase 2 on the strength of the
unit tests or isolated GPU probe. The corrected coverage is useful in isolation,
but the full forest must satisfy the continuous-motion gate before promotion.

Fresh normal captures: `.smoke/forest-p1-closeup-baseline` and
`.smoke/forest-p1-closeup-final`. Standard corpus:
`.smoke/forest-p1-visual-baseline` and `.smoke/forest-p1-visual-final`.
The first candidate directories are preserved as superseded diagnostics.
No captures are committed. The default 640×360 corpus completes on both
versions with matching inputs and all 31 frames present; all 31 PNGs change.
The comparison tool leaves aesthetic judgment unreviewed. At the contrast
track's 12s checkpoint the lake/ridge layout is preserved while some particle
occlusion changes with the crown/depth profile. This corpus is a regression
diagnostic, not fine-detail forest acceptance.

The continuous comparison uses `--motion 40`: 48 consecutive full-compositor
frames from 40.000 to 41.958 seconds at 24 fps. It begins after a full-window
seek and therefore does not certify opening render history. Both runs preserve
full frames, the original 512×512 forest crop, audio, per-frame poses and times,
mean absolute RGB frame difference (0–255), and final-frame pause parity.

At 20s in the full frame, the ridge has more separated, asymmetric crowns;
the fixed 512px crop includes unchanged foreground cones, so it is limited
evidence for billboard detail. At 40s, the fixed crop resolves individual crowns
more clearly, but the forest face becomes more speckled and exposes more bright
ground between trees. That is a visual concern, not an accepted naturalism
improvement. Near cones and distant painted canopy remain later-phase work.
The changed forest also feeds the existing skyline-derived sky echo; its
appearance changes although that effect's implementation is untouched.

The completed 48-frame motion comparison fails the requested clear-drop
gate: baseline crop MAD is **4.551088**, candidate **5.368405** RGB levels
out of 255, an **increase of 17.96%**. All 48 requested/actual/heard
times, camera poses and window indices match, as do audio hashes, seeds,
viewport and browser. Both sequences pass final-frame pause parity and have
no runtime errors. A secondary lower-half forest diagnostic also increases,
from 7.064386 to 8.696853; sky alone does not explain the regression. No-twinkle
acceptance is not established. Leave this PR in draft for further Phase 1 work;
do not compensate by changing the crop or introducing Phase 2 understory.

The Phase 0 substitutions remain: 2s is the closest available view (nearest
probed root about 780m), 68s the highest available view (561m above ground),
and 54s is about 205m below the nominal treeline. None becomes genuine close
or steep/treeline coverage in this phase.

## Timing and scope limits

These are three-sample medians of full-compositor export plus GPU completion
and one-pixel readback, excluding PNG encoding. The runs shared the machine
with different concurrent captures. They are raw SwiftShader observations,
not a matched performance ratio or desktop/phone FPS evidence.

| Song time | Baseline frame ms | Candidate frame ms |
| --- | ---: | ---: |
| 2s | 18050.1 | 30747.9 |
| 20s | 18587.8 | 30940.2 |
| 40s | 18945.9 | 29739.7 |
| 54s | 24179.6 | 30352.9 |
| 68s | 28251.6 | 30394.7 |
| 76s | 21398.6 | 26278.3 |

Window 0/1/2 placement counts are unchanged: 8,807/10,913/13,002 near trees
and 596,503/599,603/602,807 billboards. Candidate construction times are
1,209.4/1,301.3/1,214.6ms; baseline times are 966.5/1,058.9/998.7ms under
different load. The instance layout stays at seven GPU floats and eight worker
floats per tree, with the same cap and device budgets. Terrain uniform usage
stays at 244 vectors; MSAA remains disabled. No new render targets are added.

## Checks

The real GPU probe covers soft edges, a moving sub-pixel crown, premultiplied
partition copy into Canvas, standalone alpha testing, shared colour/depth cuts,
opaque terrain under edges, consecutive partition depth reuse, travel, pause
parity and JS/GPU profile agreement. The measured sub-pixel coverage integral
varies by 0%; shaded radiance varies by 0.56%. Halving placed width changes
coverage area by a factor of 0.503. Maximum JS/GPU profile error is 0.00000913.

The unchanged forest-placement, gust and terrain-uniform tests remain part of
the complete suite. Real GPU and phone measurements and final owner visual
acceptance remain outstanding. CI retains six close-ups as `forest-closeups`
and the matched continuous sequences as `forest-motion-baseline` and
`forest-motion-candidate`, each for 14 days.

Local behavior validation passes: 3,951 tests, six skips, zero failures; lint;
24 Ridgeview tests; final forest and terrain shader-failure fallback checks;
the Retro presentation suite; and the eight-checkpoint tour check, including
pause parity and the tour toggle regression. An existing timing test intermittently failed
under software-renderer load. Its test-only assertion now verifies that each
frame total equals that frame's measured passes rather than comparing busy-spin
wall-clock totals between frames. The production presentation code is unchanged.

An earlier iteration scaled the crown from tree height, prematurely narrowing
the physical forest. Its partial 13-frame motion comparison increased crop MAD
from 3.474 to 5.913. It was reverted: the final profile scales from placed width.
A new GPU width regression failed with area ratio 0.917 and passed at 0.503;
an unresolved-lighting regression failed at 17.7% variation and passed at 0.56%.
Those original diagnostic captures remain separate from final evidence.
