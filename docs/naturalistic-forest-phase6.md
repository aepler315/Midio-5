# Phase 6: overhead billboard crowns

Phase 6 is stacked on Phase 5 PR #444 at
`28c45e3803bc0b8cf7952ef879fd2fcb50087236`. The owner authorized a separate
PR for evidence-driven overhead polish, leaving Phase 5 unmerged. The
original six tour poses, 512-square crops and both fixed-camera flicker
comparators remain fixed. No capture evidence belongs in Git.

## Observation and scope

The generated 120 bpm / 96 s tour at 68 s still shows flat triangular
crowns. That original checkpoint remains a substitute: 561 m above ground,
camera pitch -7.9 degrees. A controlled production-shader view from
89 degrees confirms the missing top: all four 20 m tall / 8 m wide
billboards collapse to four pixels of vertical support in a 256-square
view spanning 30 m. This controlled view supplements the original crop.
It does not change the tour or establish representative-song acceptance.

The 54 s face is still about 205 m below nominal treeline, at 11.9 km.
Actual treeline coverage remains unavailable. Existing species, vigor,
krummholz dimensions and placement stay unchanged. A controlled wide
3 m tall / 4 m wide mat tests overhead support without claiming that the
original tour reached the krummholz zone.

## Retained implementation

Above 25 degrees of root-to-eye elevation, billboards smoothly extend toward
a crown top; by 70 degrees they show a star footprint. The full projected
span is height times cosine plus width times sine. The existing front
coverage and shading path remains at low elevation. Colour and depth share
identical geometry and coverage; standalone alpha testing remains at 0.5.
The shader reserves vertical filter support as well as the existing lateral
support, and keeps premultiplied colour blending beneath narrative ink.

Resolved tops use a five-spoke outline with the lowest near whorl's
world rotation from the unchanged tree ID. The phase does not follow
an arbitrary billboard yaw at the overhead pole. Angular detail fades
using its own derivative. Unresolved tops integrate circle/pixel overlap
in screen-pixel axes, retaining average covered area during subpixel motion.
The circle is a frequency-filtered approximation of the star, and the
pixel rectangle approximates a perspective footprint.

The star edge width uses an analytic first-order gradient, holding its
frequency-clamped amplitude fixed. Lighting resolution derivatives are
computed before either coverage-dependent discard. Final review found
both the original derivative-dependent `fwidth` and post-discard lighting
calculation nonportable; the actual-material regression guards failed
before the fix and pass afterwards. SwiftShader need not expose undefined
derivatives, so the guards verify derivative order and dependencies,
with deliberately invalid shader snippets as negative controls.

The top samples wind at a representative whorl height rather than the
virtual card endpoints. This retains heard-time gust motion and avoids
artificial shear as the camera crosses overhead. Physical shade height
and eye cosine reuse otherwise unused components of the existing vSize
and vRight varyings. Radial branch-fan normals resolve toward a mean normal
for tiny tops; the mean retains its length instead of being normalized
into an over-bright flat plane. Small downward-interior dimming calibrates
near/billboard tone while upward tips retain sky/key light.

There are no changes to placement, hashes, species/proportions, near mesh
geometry, far terrain dots, the 8 km ring, persistent instance strides,
terrain uniforms, render targets, depth passes, settings or dependencies.
Tour heights remain capped by the existing 35 m producer/clearance bound.

## Controlled verification

The collapse regression fails at four pixels before the change and passes
at 65 pixels at 89 degrees. All 28 four-species/view-angle cases retain
colour/depth agreement, exact paused repeats and correct premultiplication.
The disabled-overhead negative control still collapses to four pixels.
Low-angle pixels match that reference. The wide mat retains 33 pixels of
vertical support. A heard-time gust moves the crown 1.3213 pixels and its
paused frame repeats exactly.

A one-pixel translation at the overhead pole exposed rotating crowns:
aligned footprint difference was 43.6438% before world anchoring and is
0.0231% afterwards. This is a controlled orientation regression, distinct
from the original crop's brightness flicker gate. Coverage variation over
17 positions at 2/4/8 pixel widths is 2.3389% / 1.5146% / 1.4451%, within
the unchanged 2.5% controlled test. These tiny integrals include RGBA8
quantization and do not certify every camera/slope combination.

Matched production partitions compare all four species at 0/45/75/89
degrees with identical dimensions and light. The initial flat-top lighting
produced a 42% near/billboard tone mismatch. Physical shade height,
branch-fan normals and interior calibration reduce the worst of the
16 pairs to 7.9810%, within the controlled 10% check. The original tour's
forest/ring/flicker checks remain independent acceptance evidence.
The top footprint is broader and smoother than the near-mesh whorls;
opaque-pixel mean luminance agreement does not prove silhouette or
integrated-coverage matching across the LOD handoff. That approximation
remains subject to owner artistic review.

Final public-source candidate digest:
`f53ca0567b4dbcfd72c6c48b61d2cd3f61d4323aadd81ea4e8c0a455849fd965`.
Captured baseline digest:
`05d6b460216fa9abb146e12130e9536c1d9bb03f88273c32e16980ce5ffc59a1`.
The final matched corpus, original poses, dual flicker comparisons,
window motion and isolated cost checks are recorded with the review bundle.
Capture metadata retains its actual pre-publication commit/dirty state;
source hashes identify the rendered implementation.

## Matched final evidence

The complete three-track diagnostic corpus (silence, isolated kicks and
quiet/loud/quiet contrast) passes, with all 31 PNGs byte-identical to Phase 5.
The generated 120 bpm / 96 s tour's original six 512-square crops at
2/20/40/54/68/76 s are likewise byte-identical. These unchanged images
establish preservation; the visible improvement is confined to the
supplemental overhead views. Artistic acceptance remains unreviewed.

At the fixed 40 s pose, 17 lateral samples spanning one pixel at the
original 6 km reference retain mean step brightness change
0.0019226597787156408. That equals a fresh Phase 5 capture and is 1.7947%
below accepted Phase 1's 0.0019577958107648286. Both comparisons pass with
the original crop and limit. The 8 km ring tone difference is 0.873729%,
and the far layer retains 7,200 active dots with none beyond 15 km.

The retained pre-review 24 fps capture at 7.5–9.4583 s crosses the 8 s window
boundary. All 48 full-compositor PNGs are byte-identical to Phase 5;
mean absolute RGB frame difference is 0.827019062448055 on the 0–255 scale
in both captures. The candidate uses the initial Phase 6 source digest
`0fa3a91b183fbfd0b2a69d1c7a7f155148dac68d5caa1315a8c8c60c61341fb6`;
it predates the derivative portability fixes and remains a motion record
only, with its original provenance. Its opening history is
sparse; it does not certify a full uninterrupted 96 s playback.

After all other GPU jobs stopped, a sequential SwiftShader pair at the
unchanged 68 s pose measured median frame draw 17,900.825 ms for Phase 5
and 17,727.325 ms for Phase 6: −0.9692%, below the owner's 25% threshold.
Camera, crop, audio, parameters, environment and depth work match; both
use nine depth passes. Phase 6 adds no redraw. This single software-renderer
pair is relative cost evidence, not physical-device FPS, a worst-case
bound or a measurement isolating each shader operation. Existing safe
layer-depth reuse remains in place. The 68 s pose is still a non-overhead
substitute; cost in representative high-elevation views remains unverified.

Final local verification: 4,103 unit tests passed, six skipped, zero failed;
lint passed; Ridgeview passed 24/24. Production mesh, billboard, far cover,
lattice parity, far dots, deliberate forest/terrain compile fallback,
quick tour and retro presentation checks passed. The new overhead probe
runs in the landscape workflow and uploads its actual PNGs with shader
fallback evidence. Local captures and reports remain ignored under
`.smoke/`; a self-contained review copy is retained in the owner's workspace
at `.smoke/forest-phase6-final-review`. Matching audio is preserved for review;
this run does not claim an audio audition.

## Remaining acceptance

The controlled pole view and mat do not replace the original nearest,
highest and treeline substitutes. Billboard tops approximate whorls; they
are not new 3D branches. Physical GPU/phone performance, non-Chromium
behaviour, representative recordings and owner artistic acceptance remain
unverified. Use [the device procedure](range-v2-device-runs.md), and retain
reports outside Git. Motion frame difference remains a record, never a gate.
