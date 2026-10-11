# Forest Phase 0 capture protocol

Established on 2026-10-10 from `main` at `aa52fe6027bdf839fe06fc64150d487dd87e01f8`.
This phase adds evidence tools and an opt-in representation tint. It does not
change the normal forest, tree placement, LOD rings, memory budgets or depth cuts.

## Fixed inputs and checkpoints

Use `tools/gen-test-wav.mjs` at 120 bpm for 96 seconds, Teton tour, seed 315,
1920×1080, DPR 1. Construction RNG is also seeded to 315, then reset before
the measured export is constructed, matching the existing visual-evaluation
protocol. This fixes the compositor camera's otherwise random impact-shake
seed without changing the production camera.
`tools/lib/forest-checkpoints.mjs` records the six times and 512×512 crop centres. Keep these fixed for later phases.

| Plan view | Seconds | What the pose survey supports |
| --- | ---: | --- |
| (a) Closest / lowest | 2 | Lowest sampled pass: 249 m above ground; nearest probed visible mesh root about 780 m away. **Approved substitute**, not a ≤300 m close-up. |
| (b) Mid-distance | 20 | Visible billboards at 1–3 km. |
| (c) Distant face | 40 | Visible forest at 4–8 km. |
| (d) Ring handoff | 76 | Forested faces at 6–14 km; terrain ray hits on the distant face include 8.3, 8.9, 11.9 and 12.3 km. |
| (e) Downward | 68 | Highest sampled pass: 561 m above ground, pitch −7.9°. **Approved substitute**, not a steep view from ≥600 m. |
| (f) Treeline probe | 54 | Highest probed forested face: about 2895 m elevation / 11.9 km distance, 205 m below the nominal 3100 m treeline. **Actual treeline coverage remains unavailable.** |

The survey evaluates `tour.poseAt` every two seconds. It projects every mesh
root and a stable 1-in-16 sample of billboard roots, checks candidate visibility
against the DEM, and samples terrain rays across the frustum. Its `bins` are
capped representative visibility probes, not total visible-tree counts.
Habitat-qualified terrain ray hits are probes, not measured land cover. The
saved full images determine whether the chosen crop contains useful detail.
These inputs provide limited coverage of near-mesh detail and top-down crowns;
the tooling does not alter the tour to manufacture those views.

## Measurements and outputs

Windows 0–2 contain the following counts, read from `p.stats.trees` after
requesting each complete resource and checked against the worker arrays:

| Window | Mesh | Billboard | Total |
| --- | ---: | ---: | ---: |
| 0 | 8,807 | 596,503 | 605,310 |
| 1 | 10,913 | 599,603 | 610,516 |
| 2 | 13,002 | 602,807 | 615,809 |

Local complete-window worker round trips (baseline / candidate): window 0 865.6 / 866.4 ms; window 1 862.5 / 866.1 ms; window 2 856.5 / 975.0 ms.
These exclude GPU resource creation.

| Checkpoint (seconds) | Baseline median frame (ms) | Candidate median frame (ms) |
| ---: | ---: | ---: |
| 2 | 18894.8 | 18419.1 |
| 20 | 20245.7 | 19911.5 |
| 40 | 17918.9 | 17924.3 |
| 54 | 18102.3 | 18110.3 |
| 68 | 18368.9 | 18381.0 |
| 76 | 17980.8 | 17973.0 |

These local measurements ran alongside other software-renderer checks. They
record GPU completion cost under that load; do not interpret small differences
as an optimization or a device-performance result. The CI pair runs sequentially.

Each `report.json` contains window build time, three frame timing samples and
their median per checkpoint, heard and export times, pose, rendered and compositor cameras, shader inputs, tree counts, window
index, pause parity, image/audio hashes, loaded-source digest, browser and GL
identity, residency budget and terrain sharing status. Window build time is a
worker round trip including terrain construction, placement and buffer transfer;
it excludes GPU resource creation. Frame time covers `renderExportFrame` plus
`gl.finish` and a one-pixel readback to force GPU completion, excluding PNG
encoding. SwiftShader measures relative software cost, not desktop or phone
performance. Debug captures are untimed.

The harness waits for the full **requested heard-time window**, including a
pending replacement of a coarse seek stand-in. After swapping the full window,
it invalidates the first draw's cached skyline and lets the existing
`rangeSettle` redraw the sky with that window's terrain. This prevents a stable
paused frame from retaining a held-window aurora echo. It checks identical
repeated frames at pause. Requested and heard time can differ by the existing
visual lag; an eight-second boundary must not be mistaken for a window-load failure.

Outputs are a copied generated WAV, full PNGs, 512×512 PNG crops, `report.json`,
and an offline `index.html`. `--sample` also writes `survey.json`. Every run
requires a new output directory so a retry cannot overwrite a baseline.

```sh
npm ci
mkdir -p .smoke
HOST=127.0.0.1 PORT=8092 node tools/serve.js > .smoke/forest-server.log 2>&1 &
node tools/forest-closeup-smoke.mjs http://127.0.0.1:8092 .smoke/forest-survey --sample
node tools/forest-closeup-smoke.mjs http://127.0.0.1:8092 .smoke/forest-baseline --times 2,20,40,54,68,76
# Identical inputs after a later scoped change:
node tools/forest-closeup-smoke.mjs http://127.0.0.1:8092 .smoke/forest-candidate --times 2,20,40,54,68,76
node tools/forest-closeup-smoke.mjs http://127.0.0.1:8092 .smoke/forest-debug --times 2,76 --debug
node tools/forest-closeup-smoke.mjs http://127.0.0.1:8092 .smoke/forest-worker-copy --times 2 --no-isolation
```

Use the normal `visual:eval` baseline/candidate comparison and quick tour smoke
as described in the implementation plan. The close-up captures are sparse:
they establish fixed views, not continuous playback, wind or twinkle acceptance.
Later phases still require the continuous captures specified by the plan.

## Debug tint and retained evidence

`?forestDebug=1` compiles `FOREST_DEBUG` into colour materials only: mesh trees
red, billboards blue, terrain canopy green. The green is terrain canopy paint,
including paint beneath nearby instances; it is not a geometric 8 km boundary
or an exact copy of the placement acceptance mask. Existing lighting, snow,
rock and atmosphere still affect terrain green. Depth twins retain their exact
normal coverage. With the query absent, the define is absent and tint branches
compile out; no uniforms, per-instance attributes or render targets are added.

The `Forest close-ups` workflow captures the PR base using the new harness,
then the candidate at the same six times, two debug views, and a non-isolated
worker-copy check. Download the **forest-closeups** artifact and open each
`index.html` with its sibling files. Artifacts are retained for 14 days. All
captures stay in `.smoke/` and CI artifacts; none belong in Git history.

Phase 1 awaits the owner's review. Real desktop GPU / phone cost and final
visual acceptance remain owner checks under `docs/range-v2-device-runs.md`.
