# Phase 5: far tree silhouettes

Phase 5 continues the instanced forest across the distant terrain with crowns
from the same lattice hashes, species and traits. The owner authorized revising
the walk/filter within this phase because the original four/two-slab and
isotropic-footprint limits suppressed every original tour view. PR #442's
Phase 4 integration has merged; Phase 5 PR #444 targets main. Phase 6 has
not started. Placement, tree dimensions, proportions, instance strides,
settings, original cameras/crops and the 8 km instanced ring are unchanged.

## Painter and revised bounds

`FOREST_HASH_GLSL` is bit-exact with placement's unsigned hash. The seed
matches `hashSeed(view.terrainSourceId || view.id)`, and uint salts wrap.
`FOREST_TRAITS_GLSL` reconstructs jitter, species, vigor, height, width
and id. Root heights use the source tangent plane; ray height uses the
rendered tangent plane and the actual draw camera, including reflections.
Crown profiles were extracted unchanged into `ForestProfile.js` and
re-exported by `ForestGL.js`, avoiding an import cycle. Near tree shapes
remain the same.

The projected screen-pixel box is resolved into lateral and along-ray
widths. A long ground footprint can still resolve a vertical crown.
The painter integrates three vertical profile bins with exact projected-box
marginal mass and frequency-filtered profile detail. Coverage stays premultiplied
through the handoff; an uncovered painted sample cannot darken or tilt the
remaining expected-cover contribution. Species tint, flank normal, tip
brightness and base darkness feed the existing terrain light, shadows,
snow, ice and atmosphere.

Desktop/mobile now permit eight/four primary slabs. The walk reserves the
initial partial slab and includes the lateral crown/pixel projection at
both primary-axis endpoints, including diagonal rays. The conservative
radius includes capped low-vigor crowns, which can exceed mature-tree
width ratios. It visits an adaptive one to three cells on each side,
with rectangle rejection before hashing. Detail fades before the complete
primary span exceeds `(Kmax - 1) * 13 m`; unsupported sideways spans
return to expected cover. This bounds work without skipping supported crowns.

Lateral width still fades out by 7.8 m. Vertical pixel width fades between
0.35 and 0.8 of the maximum crown height. Distance filtering fades from
13 to 15 km, with cover only at or beyond 15 km. Quality rung three or
higher also uses cover only. Dots use the existing 6.5–7.8 km handoff;
without instances they fade in at 1–1.5 km. There are no new production
render targets, depth passes, instance attributes, settings or dependencies.
The uint seed raises conservative uniform allocation from 245 to 246,
within the unchanged 248-vector guard. The scanner now ignores comments,
preventing the word 'uniform' in a comment from being counted as a declaration.

## Final verification

The GPU probe compares 16,384 hashes exactly and 16,384 trait cases within
1e-3; maximum trait error is 0.00021976137077217572 m. Controlled GPU
negative checks catch mirrored profiles, dark uncovered blend terms,
interpolated shoreline acceptance, rotated unresolved pixels, partial-slab
tips, centre-only vertical filtering, missed near-pixel cells, scaled wide
crowns and diagonal primary-bound omissions. The diagonal fixture failed
with coverage zero, passes at 255, and returns to zero when its lateral
prefix is removed. The subpixel strip retains area within RGBA8 quantization.
Both desktop/mobile shaders compile; repeat draws and fallback checks pass.

The original 40-second 512-square crop and 17 offsets remain fixed. Mean
step brightness change is 0.0019226597787156408, versus
Phase 4's 0.0019264411927455427 (-0.196290%)
and accepted Phase 1's 0.0019577958107648286
(-1.794673%). Both original comparators pass; neither their
threshold nor crop changed.

At the original 76-second pose, the separate production-shader diagnostic
finds 7,200 active two-pixel-stride samples in the 8–14 km band:
4517 in 8–10 km, 1514 in 10–12 km, 1169 in 12–14 km.
The rejected four-slab/isotropic control contributes no samples, and
at or beyond 15 km the candidate contributes zero. Diagnostic rendering
runs after saving the untouched original PNG; it restores renderer state.
The actual distant slopes show small strokes continuing the forest.
Counts establish that the painter reaches the view; owner artistic judgment
still applies to the saved images and matching audio.

Original 76-second ring luminance differs by
0.873729004% (Phase 4: 0.8201131314981902%; limit 5%).
All six fixed tour poses are retained, including the labelled nearest/highest
substitutes. The ring record contains 48 consecutive compositor draws at
24 fps over 76–77.958 seconds, with pause parity; opening history is sparse.
Its motion RGB MAD is 1.03382483949/255, compared
with Phase 4's 1.0307747320080483/255. Motion difference is a record only.

The identical silence/kicks/contrast corpus passes all 31 captures and is
compared with immutable Phase 4 evidence. The full unit suite passes 4,101
tests, with six skips and no failures; lint and Ridge's 24 tests pass.
Near mesh, billboard depth/occlusion/reuse, expected cover, tour activation
and pause, terrain/forest shader-failure fallbacks, non-isolated transfers,
and retro v2/legacy checks pass. CI retains the original dual flicker gates
and now verifies painted contribution at the original 76-second pose.

Sequential uncontended SwiftShader median frame time at that active pose
is 16974.195 ms for Phase 4 and 17215.955 ms for Phase 5 (+1.424280%).
Audio, parameters, environment, camera, crop, quality and depth-work records
match. Concurrent capture timings are excluded. No depth redraw is added.
This is relative software-renderer cost, not physical-device FPS or a
worst-case performance bound.

Final captured public-source digest:
`05d6b460216fa9abb146e12130e9536c1d9bb03f88273c32e16980ce5ffc59a1`.
Before/after snapshots match. Baseline tree is
`63006aba6711717bb0aa13359b114fb87ae46d36`. Capture metadata truthfully retains
the prior branch head and dirty state; source hashes identify the captured
runtime rather than rewriting it to the later publication commit.

## Limits and owner review

The painter cannot draw ridge-crest crowns against sky. Root height/slope
is approximated by a local tangent plane. Shore rejection conservatively
checks four samples of the existing downsampled GPU surface and its derived
water contour, rather than claiming exact CPU-water-field parity. Tiny wind
is not reconstructed. Pixel-box marginals and three-bin profile integration
are filtering approximations.

All captures, matching generated audio and reports remain outside Git,
in ignored `.smoke/` folders or CI artifacts. The strict implementation's
8108 review bundle is preserved as history; the revised bundle is at
http://127.0.0.1:8109/index.html on the owner's machine. In-app browser/audio
audition was unavailable because the connection failed. Generated fixtures,
headless Chromium and software WebGL do not certify real-song, artistic,
non-Chromium or physical GPU/phone acceptance. PR #444 remains for owner
review before any Phase 6 work.
