# Rendering, ownership and performance

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

The current renderer has **confirmed ownership/accounting gaps and plausible optimization candidates**. This review has no physical-device frame-time measurement. Preserve that distinction when implementing [the roadmap](08-master-implementation-plan.md). Exact locations and proof for M01/M03/M09–M14/M16 and F-09–F-11 are in [verified findings](03-verified-findings.md).

## What actually renders

`Renderer` composes the stage. Illustrated worlds call `WorldDraw.drawStaticStrip`, which tiles full cached strips and adds ridge-volume shading; their signatures, lights and foregrounds follow. Legacy alpine additionally has the expensive dancing-strip path. Default Range v2 renders far/mid/near partitions in `RangeScene`, presents them through `RangePresentation`, and interleaves Canvas sky, scenic accents and weather/life. Reflection captures a composed backdrop only where water and the quality policy enable it. The optional hue wash is a separate renderer from Range terrain.

The top-level root test suite and real all-world smoke pass, but those tests do not establish that each existing allocation is accounted or each visible effect respects every preference. Targeted tests reproduce surviving gaps despite those passes.

## Ownership before optimization: M01/M09 and F-11

#450/#451 already fix material-map identity, preparation material leases, holder-aware reclamation, cached-target reuse and a number of stage/post/geometry charges. Repeating those fixes would waste work and risk undoing context-recovery behavior from #452.

The remaining CPU terrain problem is smaller and more precise: `RangeAssets` commits decoded terrain with a null disposer; `RangeScene.prepare` retains that data across awaits and in the published view without a corresponding CPU lease. A real-ledger modeled-owner probe used a 100-byte budget, 40-byte CPU entry and 40-byte GPU-owner entry. A new 40-byte reservation evicted CPU accounting while the GPU parent and typed-array reference survived. It proves a charge/lifetime mismatch. It does not prove freed CPU memory is accessed, an actual 40-byte production allocation size, GPU corruption or an OOM incident.

Transient build peaks also remain incompletely admitted: placement chunks, final eight-float records, seven-float GPU instance records, grouping indexes and worker/window handoff can overlap before the final resource reservation. A conservative existing charge may cover some bytes incidentally; that is not an explicit worst-case ownership contract. Instrument live, retained CPU, estimated uploaded GPU and temporary build categories separately; reserve a conservative build ceiling before shared-lane conversion and worker dispatch on initial, current/next and ahead-prefetch paths, then shrink after ownership transfers. Keep the temporary charge through completion/output disposal or confirmed worker termination; sending cancel alone does not end allocation lifetime. Avoid counting shared backing buffers twice.

F-11 identifies three legacy travel slots, two relief scratch canvases and an unpublished bake job outside the shared ledger. The current disposer neither cancels the bake nor zeros/releases travel and relief storage. One **fake-Canvas dimension** probe retained nominal 103,275,520 bytes after disposal in its 4K scenario while the ledger read zero. One hundred same-size acquisitions reused the same three travel slots. Therefore the defect is missing explicit cleanup/admission; a cumulative leak after all old managers become unreachable is unproved.

| Nominal RGBA backing estimate | One surface | Three surfaces |
|---|---:|---:|
| 1280×720 | 3.52 MiB | 10.55 MiB |
| 1920×1080 | 7.91 MiB | 23.73 MiB |
| 2560×1440 | 14.06 MiB | 42.19 MiB |
| 3840×2160 | 31.64 MiB | 94.92 MiB |

These are `width × height × 4` estimates without overscan, extra compositor copies, alignment, CPU/GPU residency duplication or allocator overhead. They are not RSS/VRAM measurements. RangePresentation's separately tracked travel scratch must not be conflated with BiomeManager's untracked surfaces.

## F-09: copy and depth evidence

| Claim | Verified current behavior | Decision |
|---|---|---|
| Three partition crossings | Present in source; additional A/B work during travel | Profile settled and transition windows separately |
| Every drawImage is a synchronous CPU readback | Not established; implementation can perform GPU-backed copies | Trace actual GPU/CPU synchronization before naming a bottleneck |
| Backdrop upload every frame everywhere | Gated by prepared water/reflection and quality; mirror disappears at rung 4+ | Compare reflection on/off at identical camera/light conditions |
| 105 full-frame blits on every travel frame | Actual compositor-method counts at progress 0/.2/.4/.6/.8/1 were 6/94/105/51/28/6 | The upper scenario is real; narrow clipped draws are not 105 full-frame memory transfers |
| Depth rebuild is redundant | Hard crown cuts alter depth after fractional-color accumulation; later bands require a clean compatible depth state | Keep the current invalidation until a separate opaque-depth design proves equivalent |
| Skyline readback | A96×54 alpha mask is read at up to 4 Hz with small staging copies | Potential synchronization point; cost and replacement fidelity unmeasured |
| Horizon texture can replace camera skyline | Horizon texture is terrain-to-light angular visibility; skyline is camera-visible deformed geometry | Reject direct substitution; a CPU projection must honor view, LOD, travel and deformation |
| Object freeze/vector allocation dominates | Present, but no allocation/long-task correlation was measured | Preserve immutable frame ownership until a profile justifies a safe lower-allocation interface |

Current depth-reuse tests intentionally expect different opaque-prepass counts for no-consumer, ink/actor and solar-only paths. An optimization cannot use a universal “one pass” target while silently dropping soft-crown coverage, nearer-band ownership, shadows, ink or reflection correctness.

Do not inherit Argon's 38–41 ms device attribution, 35% frame-time gain, fixed memory savings or <40 ms tour bake promise. The cited current tour document explicitly leaves physical hardware timing unverified. The current horizon bake uses eight azimuths; a 162×256×8 Teton case is 331,776 nominal output bytes before staging/ownership, not the proposed four-channel 256 KB calculation.

## F-10: allocation/per-vertex work

A method probe at a 1472-wide logical viewport and 2048-wide strip counted one or two whole-strip draws per layer, four to eight across four layers, in the illustrated static path. The claimed roughly 1500–3000 slicing draws across every non-alpine world are incorrect. Legacy alpine dancing strips remain a separate profiling candidate. Current ocean code also has quality, row, opacity, contour and reachability gates; a universal trigonometric count is unsupported.

Projected ridge points, peak selection, gradients, vectors and nested frozen frame objects may contribute CPU/GC cost. Cache only demonstrably stable topology; camera, scroll, deformation, lighting, viewport, quality, preference and seek state may invalidate derived output. Do not freeze a dynamic lighting result at bake time to reduce allocation count.

## Verified policy/shader corrections

M10 is resolved: selected cap enters governor voting, and the floating-point roundtrip has a regression. The fresh deterministic probe retained quality 0 for 1000 samples at 33.333 ms with a 30 fps cap and shed to 6 under a 60 fps target. This is a policy proof, not a frame-rate benchmark.

M12 remains: at rung 5, constellation update permission is true while City/Far Side/Redline draw guards use the stricter `phenomenaFull`. Share the quality permission while retaining sky-opacity, identity, visibility and default Range narrative gates; test an actually visible constellation fixture and continued generic-weaver suppression in default Range. M03's residual consumer gaps are independent of M10. M11/M16 remain defined-shader-math work: current mesh lighting calls derivatives after coverage discard, and the hue shader reverses smoothstep edges. GLSL ES specifies undefined results in these cases. See sections 6.4 and 8.3 of the [Khronos GLSL ES 3.00 specification](https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf). This proves portability risk, not a visible artifact on every GPU.

## Profiling protocol and release criteria

1. Pin target/source hash, audio hash, world/view/tour, seed, camera trajectory, heard-time windows, quality, presentation, resolution, DPR, browser, driver and power state. Retain warm/cold distinction.
2. On each intended physical desktop and phone class, collect three or more independent 60-second runs after warmup. Include settled lake, inland, transition, dense forest and illustrated/legacy cases. Run profiles sequentially; background browser captures invalidate comparative timing.
3. Record delivered frames and missed deadlines against selected 30/60 fps, not only rAF callbacks. Collect CPU tasks/long tasks/GC, GPU timer queries with disjoint rejection when supported, per-phase submitted draw/copy counts, active/peak ownership and process/GPU memory where available.
4. Identify a dominant cost. Prototype one change with a runtime fallback flag if necessary. Preserve same-output/depth tests, and compare continuous pixels/audio where the technique changes motion or appearance. Reject improvements within run noise.
5. Report median/p95/p99 distributions and confidence/variation, not a single FPS. Acceptance is repeatable benefit at fixed fidelity, no resource/cancellation regression and no newly missed target on the lowest intended class. Numeric device budgets must come from the selected release target and measured baseline, not these audits' guesses.

The existing software captures in [validation](09-regression-and-validation.md) are functional evidence. Their wall time includes software rendering and sometimes other audit work. No speed claim is made from them.
