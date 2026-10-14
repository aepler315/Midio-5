# Visual quality, style and controlled pilots

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

Current source contains substantial terrain, material, forest and composition work. The evidence supports **small, controlled visual experiments**, not a wholesale renderer replacement. See the [finding matrix](02-finding-matrix.md) for M22/F-05/F-06/F-07/F-16 and [performance](05-rendering-and-performance.md) for prerequisites.

## Fresh rendered evidence inspected

The new all-world smoke used generated `worlds-fixture.wav`, construction seed 315, songSeed 3281249952,1280×720,q0 and real upload/selection/seek. Eight energetic images were inspected individually. Requested time is 18s; actual heard times are recorded below. This suite intentionally exercises **legacy Range**, so its alpine image is not evidence of current default v2 quality.

| World | Actual heard time | Source-grounded observation |
|---|---:|---|
| Range, legacy |17.784390s | Layered illustrated peaks, ocean band and crest accent; retain as fallback evidence only |
| After Hours |17.792390s | Lit windows and a broad haze/light composition; it is not a single unshaded silhouette fill |
| Far Side |17.800390s | Large cropped ringed body; ring appears behind disc only; limb shading and stripe bands are visible |
| Fathom |17.808390s | Strong vertical shafts and sparse bubbles against subdued terrain; current drift/motion policy requires its own check |
| Redline |17.784390s | Forward road convergence over the shared ground vocabulary; the travel-coordinate contract needs a continuous clip comparison |
| Foundry |17.784390s | Three recurring machinery assemblies with shaded contact; repetition is visible, but a fixed assembly is not automatically floating |
| Understory |17.776390s | Related trunk/crown forms and broad canopy masses; a silhouette-spacing pilot is reasonable, not proof of missing geometry |
| Nave |17.792390s | Large arches and segmented window establish identity; more ornate detail is an artistic alternative, not a correctness requirement |

The [inspection ledger](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/inspected-world-images.json) links exact images. The source fixture is in [world evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/worlds).

Fresh **default Range v2** used Teton/Jackson Lake, CONIFER, seed 315,q0,640×360,DPR 1,24 fps fixed export clock. Nine sparse images cover silence, isolated kicks and contrast at 6/12/20s. The 12s image of each fixture was inspected directly: dark metric terrain, a detailed mountain skyline, lake reflection and bright accent forms are visible. In these views, shadow/value range limits evaluation of fine forest/material detail. They do not isolate an alleged finite-DEM cutoff or certify continuous musical timing. [Range report](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/visual/index.html).

No source edit/candidate was produced. No listening or artistic approval is claimed. All new images remain ignored evidence, not committed documentation assets.

## Reconcile the architecture claims

- **Illustrated worlds:** Shared strips are real, but final painting includes volume shading, strata/contact/rims, City windows and world-specific geometry. Understory already indexes trees with world travel. Screen-anchored composition can be deliberate. Test planted contact and coherent motion before globally adding parallax.
- **Range sky:** Canvas clouds/sky and GL terrain interleave. Existing cloud pan, sky turn and tour celestial projection already respond to the camera. “All sky is screen locked” is too broad. A band in an old image needs water/depth/DEM-edge/pass diagnostics before a horizon fade is justified.
- **Forest:** Current near trees use branch-spray family/variant meshes and lighter LOD assets from #446. The 13m jittered lattice and density selection remain, but treeline/floor breakup, slope/water constraints and species/vigor variation already exist. Neither alleged identifier occurs in Alpine’s material implementation. Ridgeview has a separate `chute` model, while `standNoise` was not found there either. Share an explicit habitat contract only if a newly measured mismatch requires it.
- **Terrain:** The tour is 2401×3801 at 20m; normal sampling stride 40/80m is not equivalent to geometry resolution. Procedural microrelief can improve shading but cannot recover missing geographic information. Preserve skyline fidelity and distinguish artistic detail from sourced DEM accuracy.
- **Lighting:** Static horizon visibility and material response exist; tour horizon bake and daytime cloud-terrain shadowing are absent/limited. These are bounded enhancement candidates with admission, cost, continuity and artistic questions.
- **Ridgeview:** Two separate render stacks exist, but their vendored modules are not identical r183 copies. Both are 0.186.1 and Range uses a smaller subset. Reuse portable techniques where their coordinate, mask, LOD, color and ownership contracts fit; do not expand root dependencies merely to unify repository files.

## Recommended pilot order

**First, correct defined behavior.** Fix remaining motion consumers, shader ordering, constellation rung agreement and Foundry celestial coordinates. Test ring front/back occlusion as an isolated painter candidate. These corrections need less design uncertainty than a new renderer.

**Then one illustrated pilot.** Choose Foundry or Understory and vary only spacing/scale grouping, contact/value separation or silhouette vocabulary. Establish whether a motif is a screen-framing element or a world object before changing its travel transform. For Redline, compare a coherent forward-travel layer against a coherent side-travel layer; preserve the current world identity and choose from actual clips. Do not hardcode Argon's viaduct replacement as the only solution.

**Then one Range pilot.** Use diagnostic masks/albedo/key/fill/slope/sun and forest representation colors in Teton plus an inland view. Rank the visible cause: material value contrast, contact/stand distribution, distant silhouette, card-versus-mesh coverage or atmosphere integration. Change one cause. More polygons, shadow maps or volumetric clouds must earn their cost.

**Only then optional architecture.** A GPU travel blend or unified GL sky prototype must preserve interleaving, alpha, depth ownership, reflections, export/pixel output and fallback. A benefit limited to one favorable still is insufficient. Ridgeview's globe/HDR design does not automatically replace Range's offline planar/tour/music contracts.

## Controlled comparison protocol

Use `docs/visual-evaluation-loop.md` as the execution contract. Prepare manifests before viewing candidates. Keep identical audio hashes, seed, view/tour, camera trajectory, quality, presentation, viewport/DPR, driver and requested/actual heard times. Include quiet, attack, climax and return plus an unchanged held-out recording. For history, transitions, camera or weather changes use continuous draws, not sparse samples.

Capture 1280×720 or higher for final detail review. Include high-pitch/slope/overlap tree cases, near/mid/far handoff, day/night/backlit water and inland cases, and all independent motion/flash settings. Inspect actual images with matching audible clips. Log a concrete observation and retain/revert decision for each targeted change; pixel differences and scalar liveness never constitute a beauty threshold.

Objective gates: no shader/page errors, correct requested backend/quality/preferences, no blank/frozen output, valid depth/alpha/coverage, stable pause and deterministic seek/export at equal evidence. Visual gates: intended focal hierarchy, coherent parallax/contact, preserved world identity, fewer unwanted repeated motifs and clearer musical cues without glare or continuous terrain heave. Physical cost gates follow the profiling protocol; owner visual preference remains an explicit human judgment.
