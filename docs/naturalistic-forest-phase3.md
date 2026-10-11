# Naturalistic forest — Phase 3

Base main `b6e45de62cdb5456f955ecf5518e1e4820c11b09` (owner merged PR439). Phase 3 replaces the stacked cones with indexed near conifers. This phase is published as a draft at the owner’s request before Phase 4 begins. The owner's final look and device checks remain required.

## Geometry and placement

LOD0 uses seven six-spoke star whorls and a tapered six-sided trunk: 96 triangles. LOD1 uses five five-spoke whorls and the same trunk: 62 triangles. The indexed geometry carries smooth normals and `aBranch` coordinates for whorl, spoke, tip and part. Drooping skirts overlap vertically. The shared crown profile maps the unit geometry to each species; deterministic ID/whorl rotations and ±15% radius variation make individuals differ. The tapered bole reaches a thin leader.

The new `meshDetail` lane holds trees within 450 m of the eight-second window rail. `mesh` still ends at 1,200 m and billboards at 8,000 m. Positions, roots, dimensions, species, IDs, habitat, density and band assignment are unchanged. The worker transfers all three lanes. All instance data still use eight CPU/seven GPU floats; existing `count * 7 * 4` reservations include detail trees. Shared base geometry increases from 3,096 to 7,820 bytes per forest (+4,724); every core/edge/depth object reuses those buffers. Older/coarse `placed` objects without `meshDetail` remain accepted.

## Coverage, depth and lighting

Wind, gusts and parting remain heard-time functions. Both vertex paths reject thinning/glacier-hidden trees before wind work. Needle normal noise and tip serration fade using derivatives of their own phase. Smooth-normal facing coverage softens the geometric silhouette, and colour/depth share the same branch fringe and vertex source. Species tint, darker interiors/bases, lit tips and sky response use the shared forest lighting.

The meshes use an opaque-core stage (coverage ≥254.5/255) before soft edges. A simple move into transparent instancing lost solid tree occlusion because object sorting cannot order individual instances. Core colour/depth restore depth-protected solid interiors and self-occluding skirts on layer0; the premultiplied layer1 excludes those cores. Layer2 retains the shared coverage≥0.5 depth cut for ink, actors and shafts. The normal, travel and mirror paths use these stages. No new settings, render targets, terrain uniforms or instance attributes are added. Partial-edge mutual ordering retains the existing unsorted-instancing limitation.

## Verification and review

The complete unit suite passes 3,969 tests with six skips and zero failures; lint and Ridgeview 24/24 pass. New tests cover record-preserving rail splits, star/droop structure, indexed budgets, outward trunk winding, material/depth sharing, mesh-only draw staging and transferring each forest lane once. Original placement fixture hashes remain unchanged.

A fresh reviewer identified inward trunk winding, solid forest overpaint and a Bash timestamp variable; each was corrected. The near GPU probe covers all species at both LODs, premultiplied edges, standalone colour/depth agreement, opaque receiver coverage, pause parity, thinning, and 49 consecutive gust frames at24fps. With identical separated near/far trees, an isolated negative control removing only the core stage fails all916 overlap pixels; the production core stage passes all916.

The complete baseline uses the controlled three-track corpus and six approved 1920×1080 views with the original 512² crops. The candidate six-view capture was interrupted after 54 seconds; it is partial and is not acceptance evidence. Closest/high-downward/treeline checkpoints retain their approved substitute labels. The controlled near/above fixture supplements these gaps; it is not a replacement crop or proof of real-song/device acceptance.

## Draft status and outstanding gates

The owner asked to open the PR and proceed to Phase 4 before these gates were completed. This draft is not an accepted Phase 3 result.

The retained billboard change integrates narrow crown coverage with a triangular pixel filter, extending raster support by one pixel on either side without changing physical tree dimensions or the approved crop. A controlled four-species, 17-position probe passes its coverage and brightness checks. The full fixed-40-second forest crop still fails the accepted Phase 1 comparison: mean adjacent brightness change is 0.0023158909 versus 0.0019577958 (+18.29%). The merged Phase 2 reference is 0.0026839461. CI now compares against both Phase 1 and the PR base; motion captures remain records rather than acceptance gates.

The pre-filter near-mesh cost check was 12,487.535 ms versus the unchanged baseline 12,145.820 ms (+2.81%). It is a SwiftShader comparison, not device FPS, and must be repeated for the final candidate. Final complete candidate corpus, six views, window-boundary motion, runtime/fallback checks and artistic/device review remain outstanding.

Further experiments with all-width filtering, half-float targets and rock-floor shading were kept outside production. All-width filtering remained above the Phase 1 limit (+14.76%); half-float targets also failed (+35.27%). Do not count these experiments as fixes. The exposed rock-floor colour bypass is recorded for the terrain work in Phase 4.

Evidence remains under ignored `.smoke/` directories in the working clone and detached baseline. CI uploads captures as artifacts; no captures, reports or screenshots are committed. Preserve the original crop and both historical references when continuing verification.
