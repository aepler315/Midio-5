# Naturalistic forest: implementation plan

Written 2026-10-10 for the agent that will implement it. Repository:
`aepler315/Midio-5`, base `main` at or after `ab0285b` (#434). Read
`AGENTS.md` and `docs/visual-evaluation-loop.md` before any edit; both
apply to every phase below.

## 1. Goal and the owner's decisions

The Range v2 trees look boxy, with straight edges, and they do not show
how big the mountains are. Make them read as real Teton conifers at every
distance, so their size gives the mountains a scale.

Decisions the owner has made. Do not reopen them.

| Decision | Choice |
| --- | --- |
| Look | **Naturalistic conifers**: narrow spruce and fir spires, ragged branch layers, varied heights, a dark shadow side against a lit side. |
| In scope | Tree shape and shading at all distances (near meshes, mid-distance cut-outs), **and the forest beyond 8 km**: replace the pale painted canopy with a fine tree-dot texture that continues the near trees up the far mountainsides. |
| Out of scope | Where trees stand: no clumps, meadow gaps or lone-tree placement changes. The lattice, the acceptance rules and the tree positions and ids stay as they are. No cast tree shadows on the ground. No deciduous trees. |
| Memory | The device-sized budgets from #434 stay (desktop 512 MiB, or 256 when the device reports under 8 GB; phones 320 MiB, or 192). |

Every merge to `main` deploys to the live site (`.github/workflows/static.yml`
runs after `test.yml`). Ship each phase as its own PR, and leave the site
better or unchanged after each one.

## 2. How the forest works today

Read these before changing anything.

- **Placement** (`src/world/alpine/ForestCover.js`):
  - One candidate tree per 13 m lattice cell (`LATTICE_M`). Hashes of the
    cell (`hash2(ix, iz, seed + k)`) decide acceptance, jitter, size,
    `variant` (0–3) and `id` (0..1).
  - The habitat rules (treeline with 90 m breakup, forest floor, slope,
    water) mirror the terrain shader's forest mask.
  - Each instance is 8 floats: `x, yRoot, z, height, width, variant, id01,
    band` (`stride` 8).
  - Trees within `FOREST_RINGS.meshM` (1200 m) of the camera **rail** become
    meshes; those within `billboardM` (8000 m) become billboards. Nothing
    is placed beyond that.
  - Heights are `(18 + 30u) * vigor * treeScale`, capped at 35 m in tours.
    Widths are 0.42–0.58 × height.
- **Tours** place trees per 8-second window, in a worker
  (`src/world/alpine/terrainWindowWorker.js`; `placed.mesh` and
  `placed.billboard` go in the transfer list). A window holds about 740k
  trees.
  - The 35 m cap is a clearance bound: `treeHeightBoundM` in
    `tools/lib/tour-stations.mjs` keeps the eye above the treetops.
  - The eye flies 0–1000 m above the clearance floor, and the floor is only
    about 35 m plus slack above the ground. In low passes the nearest trees
    are tens to a few hundred metres away.
  - Field of view is 40–70° horizontal.
- **GPU** (`src/world/alpine/ForestGL.js`):
  - `createForest` builds instanced meshes per terrain band (`far`, `mid`,
    `near`), plus depth-only twins.
  - Near trees use `coniferGeometry`: 7 sides, 4 stacked cones, 42
    triangles, non-indexed.
  - Mid trees use `billboardGeometry`: a quad that turns to face the camera
    around the vertical axis only. Its fragment shader cuts a procedural
    silhouette (`treeMask`) with a hard `discard`.
  - `TREE_COMMON` carries the root deformation, wind, gust fronts, the
    parting, glacier hiding and quality thinning (`uForestKeep`).
  - `shadeTree` lights both kinds with the terrain's light, sky, mist and
    storm terms.
- **Pipeline** (`src/world/alpine/RangeScene.js`):
  - Each band is drawn into its own partition image, and
    `RangePresentation` composites the partitions in 2D.
  - A depth pre-pass (`depthScene` / `depthScenes`) draws all bands first.
    Colour passes then draw with `depthFunc = LessEqual` and
    `depthWrite = false`.
  - The forest vertex shaders declare `invariant gl_Position` so both
    passes agree exactly.
  - The renderer is created with `antialias: false`. Render targets are
    single-sample with nearest filtering, so **nothing is anti-aliased**.
  - The narrative "ink" lines are a transparent material with
    `renderOrder = 2`.
- **Terrain under the trees** (`src/world/alpine/TerrainMaterial.js`, the
  forest block around the `forest` / `crowns` / `forestCol` lines):
  - Wherever the forest mask is on, the terrain paints canopy blobs from
    `tCanopy`. That is a baked 70 m procedural tile from
    `tools/build-range-materials.mjs` (`proc-canopy`).
  - The gaps between blobs get `ground * 0.9`, which is meadow or soil
    colour.
  - This paint sits under every instanced tree. Beyond 8 km it is all that
    is left of the forest.
- **Budgets and guards**:
  - The tour forest's GPU bytes are estimated as `placed.count * 7 * 4` in
    `RangeScene`.
  - `test/mobileUniformBudget.test.js` holds the terrain fragment shader to
    248 conservative uniform vectors. **It uses 244 today: 4 vectors of
    headroom.** The forest colour fragment uses about 63, so it has room.
  - `tools/range-shader-failure-smoke.mjs` injects faults after the literal
    markers ``const MESH_FRAG = /* glsl */` `` and
    ``export const SCENE_FRAG = /* glsl */` ``. Keep those exact
    declarations, or update its `FAULTS` table in the same PR.
- **Quality ladder** (`src/world/alpine/RangeQuality.js`): rungs 2–6 thin
  the forest to a stable subset by id (`forestKeepFraction`: 1, 1, .85,
  .7, .55, .4, .3). Rung changes never rebuild the forest.

### What makes the trees look wrong

1. **Near trees are toy cones.** Seven-sided stacked cones with straight
   edges, every tree the same shape. In low passes they are 100–800 px
   tall, so the facets and straight lines are obvious.
2. **Mid trees are stair-stepped boxes.** The hard alpha test with no
   anti-aliasing turns every flank into pixel stairs. Trees 1–3 px wide (5–8
   km away) pop in and out between frames as the camera moves (twinkle).
3. **The silhouettes are too clean.** The envelope is nearly a straight
   line (`pow(1 - v, 0.85)`), symmetric, with only ±10% raggedness.
4. **The proportions are wrong.** Crowns 0.42–0.58 × height everywhere give
   fat "Christmas tree" shapes. Heights of 18–48 m are above typical Teton
   conifers, which makes the mountains read smaller (a miniature effect).
5. **There are no individuals against the ground.** Instanced trees stand
   on painted crown blobs of the same tone, so single trees do not
   separate.
   - Beyond 8 km the paint's meadow-coloured gaps make the far forest
     pale.
   - At the ring edge the look changes abruptly.
6. **Cardboard from above.** At 600–1000 m above the ground, the yaw-only
   billboards are foreshortened slivers with no crown top.

### Pixel sizes to design for

At 1920×1080 with a 55° horizontal field of view there are about
`1844 / distance` pixels per metre. Multiply by 1.33 at 2560×1440. For a
25 m tree, 8 m wide:

| Distance | Tall × wide (px) | Drawn as |
| --- | --- | --- |
| 150 m | 307 × 98 | near mesh |
| 500 m | 92 × 30 | near mesh |
| 1.2 km | 38 × 12 | mesh → billboard edge |
| 3 km | 15 × 5 | billboard |
| 8 km | 6 × 2 | billboard → far forest edge |
| 15 km | 3 × 1 | far forest |
| 25 km | 2 × 0.6 | far forest (texture only) |

## 3. Hard constraints for every phase

- **Placement stays put:**
  - Do not change `LATTICE_M`, the acceptance and habitat rules,
    `FOREST_RINGS.billboardM`, or how `x, z, id` are computed.
  - Do not change the one-tree-per-cell property.
  - `test/forestCover.test.js` must keep passing unchanged, except where a
    step below says to extend it.
- **Memory:** keep 7 GPU floats per instance and 8 CPU floats per instance,
  unless you also update the `forestBytes` estimate and show the windows
  still fit the budgets. Do not add MSAA to the Range targets: at 1440p it
  costs over 100 MiB.
- **Tour clearance:** never let a tour tree exceed 35 m.
- **Terrain uniforms:** stay at or under 248 vectors under the existing
  test. Prefer `#define`s, packing into existing `vec4`s, or the built-in
  `cameraPosition` over new uniforms.
- **Determinism:**
  - Identical inputs must render byte-identical frames. CI runs
    `visual:eval --require-identical`, and `tools/teton-tour-smoke.mjs`
    asserts pause parity.
  - No `Math.random`, no wall-clock time; wind uses heard time (`uTime`).
  - Reduced motion (`uTime = 0`) must still hold the trees still.
- **Depth agreement:** any cut-out in a colour pass must be the same
  function, from the same inputs, in its depth-only twin. The depth twin
  keeps a fragment where coverage ≥ 0.5. Otherwise the terrain shows holes
  or halos.
- **Ordering:** the forest must stay under the narrative ink. Keep the tree
  materials' `renderOrder` below 2 when they become transparent.
- **The fallback still works:** `RANGE_SHADER_FAULT=forest` and
  `RANGE_SHADER_FAULT=terrain` must still select legacy scenery
  (`tools/range-shader-failure-smoke.mjs`).
- **Frequency clamping:** every procedural detail (raggedness, needle
  serration, branch teeth, tree dots) must fade out before its period drops
  below about 2 px. Use `fwidth` of the detail's own parameter. This rule
  is what stops shimmer; apply it everywhere.
- **Code style:** match the surrounding code. Dense code, short comments
  that say why, no new dependencies, no binary assets in git.

## 4. Target look

The species follow the real Teton zones. `variant` (0–3) becomes the
species index. It is chosen by elevation relative to the tree's own
treeline `edge`, from a hash that does not move the tree (salt `seed + 5`).

| Species | Where (y below `edge`) | Height before vigor (m) | Crown W/H | Shape |
| --- | --- | --- | --- | --- |
| 0 Lodgepole pine | mostly > 900 m below | 14–26 | 0.24–0.32 | Straight bare bole for the lower 40–55%, short narrow crown on top |
| 1 Engelmann spruce | 300–900 m below, some lower | 18–32 | 0.32–0.40 | Narrow cone, drooping lower branches, ragged |
| 2 Subalpine fir | within 600 m, most near the line | 12–24 | 0.22–0.28 | Very narrow dense spire, branches to the ground |
| 3 Douglas fir | > 600 m below, drier | 18–30 | 0.36–0.44 | Broader cone, layered |

- **Mix:**
  - More than 900 m below the edge: lodgepole 50%, Douglas 30%, spruce 20%.
  - 300–900 m below: spruce 45%, fir 35%, lodgepole 20%.
  - Within 300 m: fir 70%, spruce 30%.
- **Heights:** multiply by the existing `vigor` and `treeScale`, then apply
  the 35 m tour cap.
- **Krummholz:** when `vigor < 0.55`, trees become low, wide mats (W/H
  0.7–1.0, 2–6 m tall).
- **Shading cues:**
  - A dark interior and base (self-shadow).
  - Lit branch tips on the sun side; the shadow side clearly darker.
  - A cool sky sheen on upward-facing tips.
  - Species tints within about ±8% of the palette's `pForestNear` and
    `pForestFar` (lodgepole yellower, spruce bluer, firs darker).
- **Silhouettes:**
  - Left and right sides are not mirror images.
  - The branch layers droop.
  - The tip is a thin leader, not a point of the cone.
- **Gaps between trees** inside forest read as dark understory (shaded
  needle litter and saplings), not meadow. Narrower crowns on the same
  lattice show more of the ground, and real forest gaps are dark. Without
  this the forest would look thin.

One shared GLSL function, `crownHalfWidth(species, v, id, side)`, defines
the crown outline. `v` runs 0..1 up the tree; `side` is ±1. It must be
continuous in `v`: no jumps, so `fwidth`-based anti-aliasing works. The
near mesh profile, the billboards and the far tree dots all use it, so a
tree keeps its outline as it changes representation.

- Keep a JS twin of `crownHalfWidth` in `ForestGL.js` for unit tests
  (continuity, proportions).
- Keep a JS `treeTraits(ix, iz, seed, yRoot, slopeDeg, rules, view)` in
  `ForestCover.js` that returns `{ x, z, height, width, species, id }`.
  Placement calls it, and Phase 5 needs a GLSL twin of it.

## 5. Phases

Each phase is one branch and one PR, in this order. Every phase follows
the loop in §6:

1. Capture a baseline.
2. Make the scoped change.
3. Capture the identical manifest as the candidate and compare.
4. Record retain or revert, with song and time for each finding.

### Phase 0: Baseline and tools (no visual change)

1. Measure and record in the PR:
   - Mesh and billboard counts per tour window (`p.stats.trees`) for
     windows 0–2.
   - Window build time.
   - SwiftShader frame time at the frames chosen below. This is a relative
     cost only, not a device measurement.
2. Add `tools/forest-closeup-smoke.mjs`, built on `openSong` and
   `captureFrame` from `tools/range-scene-smoke.mjs`. It should:
   - Render the Teton tour (`params: { rangeTour: 'tetons', seed: '315' }`)
     at 1920×1080.
   - Use a generated song (`tools/gen-test-wav.mjs`, 120 bpm, 96 s).
   - Wait until the active window is not coarse, then capture.
   - Save full frames plus 512×512 crops, and write the pose and tree
     counts to JSON.
   - Take its times from a `--times` argument.
3. Pick six times by sampling `tour.poseAt` every 2 s and checking what is
   in view. Write the times into the PR and reuse them in every later
   phase:
   - (a) the lowest pass with trees within 300 m;
   - (b) trees 1–3 km away;
   - (c) a forested face 4–8 km away;
   - (d) a forested face crossing the 8 km edge, 6–14 km away;
   - (e) a steep downward view from 600 m or more above the ground;
   - (f) the treeline.
4. Add a developer-only `?forestDebug=1` that compiles a `#define` (no
   uniform), so it costs nothing in normal use. It tints near meshes red,
   billboards blue and the terrain's far forest green.
5. Capture and keep the baselines (§6).

### Phase 1: Billboard silhouettes and anti-aliasing

**Files:** `ForestGL.js`, `RangeScene.js` (one uniform), plus tests.

Until Phase 2, `variant` is still a random 0–3. Treat it as the species
index already; Phase 2 makes the choice follow elevation.

1. **Silhouette.** Replace `SILHOUETTE` / `treeMask` with
   `crownHalfWidth` (§4):
   - Use a continuous droop "tooth" per branch layer, for example
     `tooth(t) = smoothstep(0., .15, t) * pow(1. - t, .5)` on
     `t = fract(v * tiers + phase)`. It is 0 at both ends, so it does not
     jump at the wrap.
   - Use different phases on the left and right sides.
   - Add a thin leader at the top.
   - Draw the bare bole below the crown base for lodgepole. Its width is in
     metres, so pass `iSize` to the fragment shader as a varying.
2. **Coverage.** Replace the hard `discard` with coverage:
   - For trees at least 4 px wide:
     `cov = clamp(0.5 + sd / fwidth(sd), 0., 1.)` with
     `sd = halfWidth - abs(l.x)`.
   - For narrower trees, use the exact overlap of the pixel span with the
     crown span, so sub-pixel trees keep the right average darkness:

     ```glsl
     float fw = fwidth(l.x);
     float cov = clamp((min(l.x + .5 * fw, hw) - max(l.x - .5 * fw, -hw)) / fw, 0., 1.);
     ```

   - Blend the two with `smoothstep(2., 4., widthPx)`.
   - Discard only when `cov < 1. / 255.`.
3. **Minimum width.** In `BOARD_VERT`:
   - Compute the tree's projected width in pixels:
     `widthPx = iSize.y * projectionMatrix[1][1] * .5 * uViewportPx.y / clip.w`.
     This adds one forest uniform; the forest shader has room. Set it each
     frame from the size of the target being drawn (the lake mirror's
     target can differ from the partitions').
   - Widen the quad by `grow = max(1., 2. / widthPx)`, so the rasterizer
     always produces the pixels a tiny tree overlaps.
   - Evaluate the true-size silhouette inside the widened quad. That stops
     the twinkle at 5–8 km.
4. **Blending:**
   - Make the colour material `transparent`, with premultiplied output
     (`vec4(color * cov, cov)`), `CustomBlending` (ONE,
     ONE_MINUS_SRC_ALPHA) for colour and alpha, and `renderOrder` 1.
   - The depth twin evaluates the same `cov` and discards below 0.5.
   - Keep the non-partitioned path (`createForest(..., { partitioned:
     false })`, currently unused) as an alpha test at 0.5.
   - Confirm the partition copy and the 2D composite treat alpha as
     premultiplied. Look at `_createCopy` and the drawImage in
     `RangePresentation`. A half-covered edge over an empty partition must
     composite as a soft edge over the farther partition, not as a dark or
     bright fringe.
5. **Normals and shading:**
   - Rebuild the cone normal from `l.x / halfWidth` with a species-specific
     up-tilt.
   - Darken the interior and base, light the sun side.
   - Fade the raggedness and teeth with pixel size (frequency clamping).
6. **Tests:**
   - `crownHalfWidth` JS twin: continuous (no step above 0.02 per 0.001 of
     `v`), W/H inside the species ranges, sides differ.
   - The existing forest and gust tests still pass.

**Acceptance:**
- At frames (b) and (c), the 512 px crops show ragged, asymmetric spires
  with soft edges and no pixel stairs.
- Retain the continuous 2-second capture at (c), 24 fps, with its original
  forest crop and mean absolute frame-to-frame RGB difference. It is a
  motion record for review, not an acceptance gate.
- Owner revision (2026-10-10): hold time and orientation at the 40-second
  pose, translate sideways in 16 equal steps across one pixel at a 6 km
  reference depth, and compare the original forest crop's mean absolute
  step-to-step brightness change. Candidate must equal or improve baseline.
  Freeze gust/music state and render history; match camera offsets and inputs.
- Pause parity holds.
- Trees have no halos or holes against the terrain or sky.

### Phase 2: Species, proportions and dark understory

**Files:** `ForestCover.js`, `TerrainMaterial.js`, plus tests.

Owner revision (2026-10-10): step 2 moves into the Phase 1 PR to address
bright ground exposed between the narrower outlines. Species assignment and
physical proportions remain in Phase 2.

1. Add `treeTraits` and route placement through it:
   - Species by elevation (§4).
   - Height and width per species, krummholz at low vigor, the 35 m tour
     cap.
   - `x`, `z` and `id` stay exactly as computed today. Only `height`,
     `width` and `variant` change meaning.
2. In the terrain shader's forest block, the gaps between canopy blobs
   become a dark understory instead of `ground * 0.9`. Derive it from
   `pForestNear` and `pForestFar` and the ground colour, about 40–55% of the
   crown albedo. Keep slope, treeline, storm, glacier and narrative
   behaviour. Do not add uniforms; this is a colour change inside the
   existing block.
3. **Tests** (extend `test/forestCover.test.js`):
   - The species mix follows elevation bands.
   - W/H and height ranges hold per species.
   - Tour heights stay ≤ 35 m.
   - Positions and ids are byte-identical to the pre-change placement for
     the same seed. Record a small fixture from `main` first.

**Acceptance:**
- Frames (b), (c) and (f) show narrow spires, height variety and
  krummholz at the treeline.
- Forested regions' mean luminance stays within about ±10% of the
  baseline at the same frames, so the forest does not look thin or washed
  out. Report the numbers.
- Visual check that single trees separate from the ground between them.

### Phase 3: Near conifer mesh

**Files:** `ForestGL.js`, `ForestCover.js`, `terrainWindowWorker.js`,
`RangeScene.js`, plus tests.

1. **New indexed `coniferGeometry`** with smooth normals and extra
   attributes (`aBranch = (whorl01, spoke01, tip01, part)`, where part is 0
   for trunk and 1 for foliage):
   - A tapered 6-sided trunk to near the top.
   - Whorls of drooping branch "spokes". Each whorl's rim is a star:
     alternate long tips and short gaps, not a circle. From above, the
     whorls read as stars.
   - **LOD0** (rail distance < 450 m): at most 200 triangles, for example
     7 whorls × 6 spokes.
   - **LOD1** (450–1200 m): at most 64 triangles, for example 5 whorls with
     a 5-point star rim.
2. **Vertex shader:**
   - Re-map the unit tree to the species profile through `crownHalfWidth`:
     crown base, radius by height, droop.
   - Rotate the whole tree and each whorl by hashes of `id` and whorl;
     jitter radius per whorl by ±15%.
   - Add a thin leader.
   - Keep `windAt` and the gust and parting terms.
   - Move the thinning and glacier test (`uForestKeep`, `hiddenByGlacier`)
     to the top and collapse early, so hidden trees skip the wind and gust
     work.
3. **Fragment shader:**
   - Needle-clump normal noise in `aBranch` space, frequency-clamped.
   - Darken toward the trunk and the lower whorls (occlusion from
     `tip01`).
   - Light the tips.
   - Cut a serrated fringe near the branch tips with `fwidth`-based
     coverage.
   - Fade trunk and skirt edges with
     `clamp(abs(dot(N, V)) / fwidth(dot(N, V)), 0., 1.)`, which
     anti-aliases geometric silhouettes that have no alpha edge.
   - Use premultiplied blending, as in Phase 1.
   - `MESH_DEPTH_FRAG` is a no-op today. It must now evaluate the same cut
     (discard below 0.5).
4. **Placement split:**
   - Add `FOREST_RINGS.detailM = 450`.
   - Return `placed.meshDetail` (same stride) alongside `mesh` and
     `billboard`. `count` includes it.
   - Add its buffer to the worker transfer list.
   - Build it with LOD0 in `createForest` and include it in
     `forest.counts`. `createForest` must still accept a `placed` without
     `meshDetail`: the coarse stand-in in `RangeScene._ensureTourWindow`
     builds an empty forest without it.
   - Update the `all()` helper in `test/forestCover.test.js`.
5. **Pops at window switches.** LOD classes are fixed per 8 s window by
   rail distance, so at a switch some trees 450 m and 1.2 km from the eye
   change representation. LOD0, LOD1 and the billboard must share the
   outline (`crownHalfWidth`), the mean tone and the size, so the switch is
   not visible.
6. **Cost.** Compare SwiftShader frame time at frame (a) with the baseline.
   If it rises by more than about 15%, reduce LOD0 (whorls or spokes) or
   `detailM` before asking for review.

**Acceptance:**
- At frames (a) and (e), near trees show whorled, drooping, ragged
  branches and no long straight cone edges. From above they show star
  whorls.
- No holes or halos.
- Gusts still lean the crowns: check a continuous capture across a kick.
- A continuous capture across a window boundary (for example 7.5–8.5 s at
  24 fps) shows no visible pop of trees 0.4–1.5 km away. Report the frame
  difference at the switch frame against its neighbours.

### Phase 4: Far forest tone and ring handoff

**Files:** `TerrainMaterial.js`, `RangeScene.js`, plus tests.

1. **Expected cover.** Replace the painted crowns-and-gaps look beyond the
   instanced ring with the expected cover of vertical trees seen along the
   view ray. Use the built-in `cameraPosition`, which is correct in the
   mirror pass too:

   ```glsl
   // Poisson forest of vertical cones: radius r, crown height H,
   // lambda trees per horizontal m2. w points from the ground to the eye.
   float e = asin(clamp(w.y, 0., 1.));
   float S = 3.14159 * r * r * sin(e) + r * H * cos(e);   // silhouette area
   float cover = 1. - exp(-lambda * n.y * S / max(abs(dot(w, n)), .05));
   albedo = mix(understory, crownLit, cover);
   ```

   - `lambda = forest / (13. * 13.)`, where `forest` is the existing mask,
     which already includes `rForestDensity`.
   - `r` and `H` are the mean crown radius and height that Phase 2 gives at
     that elevation. Compute them in the shader from the distance to the
     treeline, matching `treeTraits`' vigor.
   - `crownLit` is the tree albedo lit with an average visible cone normal,
     roughly `normalize(towardEyeHorizontal * .6 + up * .5)`. Calibrate it
     against `shadeTree`.
   - Keep the canopy texture only as a faint stand-scale tone variation, or
     drop it.
2. **Handoff:**
   - Inside camera distance `ringStart`, the terrain shows understory only,
     because the instanced trees supply the crowns.
   - Cross-fade to the cover model over `ringStart`–`ringEnd`, about
     6.5–7.8 km.
   - `RangeScene` sets both to 0 when no instanced forest is drawn: a
     coarse window, the narrative hiding the forest, or an empty forest.
     The far model then covers every distance and the ground never goes
     bare.
   - Pack the values into one `vec4` (`uFarForest`), and check the uniform
     test.
3. **Tests:**
   - The uniform budget test still passes.
   - A unit test for the JS reference of the cover formula: monotonic in
     view angle, about 1 at grazing angles, the right value from straight
     above.

**Acceptance:**
- At frame (d), forest pixels just inside and just outside the 8 km rail
  ring differ in mean luminance by 5% or less. Measure with the
  `forestDebug` tint off; use it only to find the ring.
- No pale band on the far mountainsides.
- The treeline, snow, storms, glacier ice and narrative states read as
  before.

### Phase 5: Far tree dots

**Files:** `ForestCover.js`, `TerrainMaterial.js`, a parity probe in
`tools/`, plus tests.

The owner asked for "a fine tree-dot texture that continues the near trees
up the far mountainsides". Draw the **same trees**, from the same lattice
hashes, as view-projected silhouettes in the terrain shader:

1. **GLSL hash.** Export `FOREST_HASH_GLSL` from `ForestCover.js`, a
   bit-exact twin of `hash2`:

   ```glsl
   uint hash2u(int ix, int iz, uint salt) {
     uint h = (uint(ix) * 0x27d4eb2du) ^ (uint(iz) * 0x165667b1u) ^ (salt * 0x9e3779b9u);
     h = (h ^ (h >> 15u)) * 0x85ebca6bu;
     h = (h ^ (h >> 13u)) * 0xc2b2ae35u;
     return h ^ (h >> 16u);
   }
   ```

   - Pass the seed as an unsigned integer uniform (one vector). Form the
     salts with uint addition (`seed + 1u`); that wraps the same way as
     JS's `(seed + k) | 0`.
   - Add a GLSL twin of `treeTraits`: root `x`, `z`, height, width,
     species and id from the hashes. Estimate the root height from the
     pixel's tangent plane.
2. **Parity probe.** Write a browser parity check:
   - Render a 64×64 target whose pixels hold `hash2u` bytes (RGBA8) and the
     traits for known cells.
   - Read them back and compare with JS: hashes exactly, traits within
     1e-3.
   - Run it in CI next to the shader-failure smoke in
     `landscape-visual.yml`.
3. **Per pixel** (ground point `P`, eye direction `w`, normal `n`):
   - A vertical tree at root `R`, height `H`, hides `P` when `R` lies
     toward the eye from `P`, within `L = H / (tanα + tanβ)`:
     - α is the ray's descent angle.
     - β is the slope rising away from the eye along the ray's horizontal
       direction.
     - The ray's height above `R` at that point is between 0 and `H`.
     - The sideways offset is under `crownHalfWidth` at that height.
   - Walk `K = clamp(ceil(L / 13), 1, Kmax)` lattice cells toward the eye,
     with ±1 cell sideways, and combine the candidates as
     `1 - Π(1 - cov_i)`.
   - Anti-alias each candidate with the pixel footprint
     (`fwidth(vWorld.xz)`).
   - Shade a covered pixel as that tree:
     - Use its species tint.
     - Light or shade it by which side of the tree the pixel is on relative
       to the sun.
     - Brighten the tips and darken the base.
     - Override `nShade` with the reconstructed cone normal. Keep terrain
       shadowing.
4. **Fallbacks:**
   - Where `L > K * 13` (flat ground at grazing angles), or where the pixel
     footprint exceeds about 0.6 × 13 m, fade from dots to the Phase 4
     cover. This is frequency clamping; it stops shimmer past about 15 km.
   - `Kmax` comes from a `#define` per budget: desktop 4, mobile 2.
   - Quality rung 3 or higher uses the cover model only. Pack the rung
     into `uFarForest`, or recompile per rung if that is cheaper.
5. **Fading.** Fade the dots in over the same `ringStart`–`ringEnd`.
   - Each painted tree covers exactly the ground its instanced twin hides,
     so where both draw the instanced one covers it. The handoff cannot
     double a tree.
   - When there is no instanced forest (`ringStart = 0`), fade the dots in
     from about 1 km. Closer than that, the cover model applies.
   - Known limit: a ridge-crest tree beyond 8 km has sky behind it, so the
     terrain cannot paint its silhouette. Report it; do not solve it here.
6. **Budget:**
   - Seed (`uvec` / `uint`) plus `uFarForest` must fit within 248 vectors.
     Count before and after.
   - Measure SwiftShader frame time at (d). If the cost is out of
     proportion, lower `Kmax` before review.

**Acceptance:**
- The parity probe passes.
- At (d), a continuous capture in which a forested slope crosses the 8 km
  ring shows no pop or doubling.
- Single trees read as dots or strokes up the far faces at 8–14 km,
  continuous with the billboards.
- No twinkle beyond 15 km.

### Phase 6: From above, and polish (only if the evidence calls for it)

- If frame (e) still shows cardboard slivers:
  - Make the billboard silhouette depend on the eye's elevation angle.
  - Extend the quad to fit `H cos e + 2 r sin e`.
  - Blend the outline toward a star-shaped crown footprint as the angle
    grows.
  - Brighten the crown top.
- Check krummholz and treeline texture at (f).
- Update `docs/range-v2-device-runs.md` with a short note on the forest
  cost, and the device runs still to do.

## 6. Evidence for each phase

Follow `AGENTS.md`. Evidence lives in `.smoke/` and CI artifacts, never in
git.

```sh
npm ci
HOST=127.0.0.1 PORT=8092 node tools/serve.js > .smoke/serve.log 2>&1 &   # dev server
# Baseline before editing (keep it; never overwrite it):
npm run visual:eval -- --out .smoke/forest-pN-baseline
TETON_SMOKE_QUICK=1 node tools/teton-tour-smoke.mjs http://127.0.0.1:8092 .smoke/forest-pN-tour-baseline
node tools/forest-closeup-smoke.mjs http://127.0.0.1:8092 .smoke/forest-pN-closeup-baseline --times <the six Phase 0 times>
# After the change, the identical runs into -candidate directories, then:
npm run visual:eval -- --compare .smoke/forest-pN-baseline .smoke/forest-pN-candidate --out .smoke/forest-pN-compare
```

- Open the images themselves. Numbers and passing tests are not visual
  acceptance.
- Use continuous capture (24 fps) for twinkle, pops and wind; sparse
  captures skip the frames in between.
- In the PR description, give song and time for every finding, the
  measurements, the retain or revert decision and the regressions you
  checked. Link the CI artifacts; `landscape-visual.yml` uploads `.smoke/`.
- The dev server sends COOP/COEP; the live site cannot. For anything about
  memory or the worker, also check without cross-origin isolation, where
  the worker holds its own terrain copy.

## 7. Checks before every push

- `npm test`, `npm run lint`, `npm --prefix ridgeview test`.
- `RANGE_SHADER_FAULT=forest` and `RANGE_SHADER_FAULT=terrain` with
  `node tools/range-shader-failure-smoke.mjs http://127.0.0.1:8092 .smoke/sf-<name>`.
- The quick tour smoke: pause parity and clearance assertions.
- `npm run test:retro`. The 320×180 Pixel presentation must still render
  trees sensibly.
- Re-read the diff for:
  - colour and depth cut functions that differ;
  - new terrain uniforms;
  - non-determinism;
  - transfer-list or byte-estimate misses;
  - the shader-fault markers.

## 8. Do not

- Move, add or remove trees. Change the lattice, the acceptance rules or
  the 8 km instanced ring.
- Raise tour trees above 35 m.
- Add MSAA, new render targets, or per-instance GPU attributes beyond 7
  floats without updating the byte estimates.
- Commit captures (PNG, JSON reports, ZIP).
- Promote an aesthetic change only because a command passed.
- Rename the shader declarations the fault smoke depends on.

## 9. What stays unverified until the owner checks

- **No real devices.** All timings here come from SwiftShader. The owner
  must run `docs/range-v2-device-runs.md` on a desktop GPU and the Galaxy
  S26. Targets: steady p95 at most 20 ms on desktop; at most 34 ms on
  phones, with the governor holding a level.
- **Final look.** The owner signs off on frames (a)–(f) from each phase's
  evidence.
