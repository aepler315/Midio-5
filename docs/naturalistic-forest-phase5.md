# Phase 5: far tree silhouettes

Phase 5 implements lattice-matched crowns in the terrain material. Placement,
acceptance salts, ids, dimensions, CPU/GPU instance strides and the 8 km
instanced ring remain unchanged. This follows the approved Phase 5 plan;
Phase 6 is outside this change.

## Implementation

`FOREST_HASH_GLSL` uses the same unsigned 32-bit hash as placement. The
seed is the unsigned `hashSeed(view.terrainSourceId || view.id)` used by
both the worker and non-tour placement. Salts wrap with uint addition.
`FOREST_TRAITS_GLSL` reconstructs jitter, species, vigor, height, width and
id. Root height is estimated on the pixel's source tangent plane. Ray
height uses the rendered tangent plane, so musical terrain deformation
and the actual draw camera, including reflections, remain consistent.

The unchanged JS/GLSL crown profiles live in `ForestProfile.js` and are
re-exported from `ForestGL.js`. This breaks a material/forest import cycle
without changing near trees or billboard edges. The painter uses the
billboard's physical right vector, integrated lateral coverage, vertical
footprint filtering and the profile's frequency-filtered raggedness.
Species tint, flank normal, tip lift and base occlusion continue the
instanced shading; terrain light, shadows, snow, ice and atmosphere still
apply afterward.

The walk visits three unique sideways cells per primary-axis slab. It
counts the initial partial slab before full cells, avoiding omitted crown
tips. Desktop permits at most four slabs; mobile permits two. It fades
back to Phase 4 cover before reach exceeds `(Kmax - 1) * 13 m`, which is
conservative when the first slab is almost empty. The footprint is
`length(fwidth(vWorld.xz))`, including rotated pixels. Dot detail vanishes
by a 7.8 m footprint, and quality rung 3 or higher uses cover only.

Dots use the existing 6.5–7.8 km handoff. With no instanced forest, they
fade in at 1–1.5 km. Crown colour and normal contributions are weighted by
coverage before blending, so an uncovered painted pixel cannot darken
or tilt the remaining expected-cover contribution. The packed
`uFarForest.w` contains quality rung plus eight for the 35 m tour cap;
non-tour trees retain the uncapped authoring range. The additional uint
seed raises conservative terrain allocation from 245 to 246 vectors,
within the existing 248-vector guard. There are no new render targets,
passes, instance attributes, settings or dependencies.

## Verification

The GPU parity probe checks 16,384 hashes exactly, including signed cells
and wrapping seeds, and 16,384 known-cell trait cases within 1e-3. The
largest trait error is 0.0002197614 m. This is known-cell parity, not a
claim of exact reconstruction of every original DEM root.

Controlled GPU negative checks reproduce and catch partial-slab tip
omission, mirrored asymmetric profiles, dark colour/normal cross terms,
bilinear shoreline acceptance and unresolved rotated footprints. The
fixed painter retains all seven selected crown tips, matches left/right
profile coverage, rejects shoreline and unresolved samples, and preserves
colour and normal during a half-weight uncovered blend. Desktop and
mobile shaders compile, quality/near/grazing/footprint fallbacks work,
and identical inputs repeat exactly. The parity and painter probes run
in CI beside the shader-failure checks.

The immutable integrated Phase 4 baseline has tree
`63006aba6711717bb0aa13359b114fb87ae46d36`. Integration PR #442 merged
before Phase 5 publication, so this PR targets main directly. The final
captured public-source digest is
`07f22d3aff67e95fb3cc03d52ff64dbf5fbd886c5becd52aac89a607e283216d`;
before/after snapshots match. Capture metadata retains the truthful
integration-branch head plus dirty state, rather than being rewritten to
the later publication commit.

The original 40-second, 512-square crop and all 17 positions are unchanged.
Mean absolute brightness change is 0.0019264411927455427: exactly equal
to fresh Phase 4 and 1.601526% below accepted Phase 1's
0.0019577958107648286. All 17 candidate crop PNGs match Phase 4 byte for
byte. Neither comparator nor its threshold was changed.

The corrected 76-second ring-tone difference is 0.8201131314981902%,
unchanged from Phase 4 and below the existing 5% limit. All six original
1920-by-1080 tour PNGs match the baseline. The 76–78-second sequence has
48 consecutive compositor draws at 24 fps after a full-window seek;
opening history remains sparse. All 48 PNGs match Phase 4, and recorded
motion MAD RGB is 1.0307747320080483/255. Motion difference has no gate.
The original labelled near-tree and overhead substitutes are retained.

The identical three-recording corpus (silence, kicks and contrast) passes
with 31/31 identical PNGs. The unit suite passes 4,097 tests with six
skipped and no failures; lint and Ridge's 24 tests pass. Near mesh,
billboard depth/occlusion/reuse, expected cover, tour activation/pause,
terrain and forest shader-failure fallbacks, non-isolated transfers and
retro v2/legacy checks pass on this final source. Sequential, uncontended
76-second SwiftShader median cost is 17,019.985 ms for Phase 4 and
17,046.935 ms for Phase 5, a +0.158343% change. No new depth passes are
added and depth-work records match. Concurrent capture timings are
excluded. Dots fall back at this pose, so this is not their worst-case
active cost or a device FPS measurement.

Captures, generated audio and reports stay in ignored `.smoke/` folders
or CI artifacts, never Git. Matching audio is preserved; in-app audition
was unavailable because the browser connection failed. These generated
fixtures do not establish representative-song or artistic acceptance.

## Limits and review

**The visible-dot acceptance target is unmet on the original tour.** The
six fixed views, the ring sequence and the corpus preserve Phase 4, but
do not demonstrate new dots at 8–14 km. A separate shader diagnostic at
the original 76-second pose confirms the reach/footprint fallback; even a
diagnostic using the full safe four-cell span does not reveal a useful
resolved far-forest dot region. That diagnostic is an investigation, not
a production change or replacement gate. The bounded painter works in
controlled GPU fixtures, but that is not visual acceptance on this tour.
The review draft keeps the prescribed limits while the owner decides
whether to revise the Phase 5 walk/filter. Phase 6 has not started.

The terrain painter cannot put a distant ridge-crest silhouette against
sky. Original root height/slope is approximated by a local tangent plane.
Water rejection checks all four surrounding samples of the existing
GPU surface, which is downsampled and has a derived half-coverage water
contour; this is conservative source-resolution approximation, not exact
CPU water-field parity. Tiny wind displacement is not reconstructed in
the terrain dots. The inspected ring sequence preserves the baseline;
owner artistic/representative-song and physical GPU/phone acceptance
remains separate from numeric and headless checks.
