# Midio-5 independent cross-audit: executive summary

[Summary](00-executive-summary.md) · [Comparison](01-audit-comparison.md) · [Matrix](02-finding-matrix.md) · [Findings](03-verified-findings.md) · [Architecture](04-architecture-and-root-causes.md) · [Performance](05-rendering-and-performance.md) · [Visuals](06-visual-quality.md) · [Audio](07-audio-and-reactivity.md) · [Roadmap](08-master-implementation-plan.md) · [Validation](09-regression-and-validation.md) · [Open questions](10-unresolved-questions.md)

> **Publication note:** This audit records the verification phase at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, before the documentation PR was created. Statements that no commits or publication occurred describe that verification phase. Absolute filesystem links identify retained local source reports and disposable evidence; those artifacts are not downloadable from GitHub and are intentionally excluded from this PR. Relative document links and immutable GitHub source links are portable. The original finding sections are preserved in [the matrix](02-finding-matrix.md#original-evidence-register).

**The verified implementation baseline is main at `6c1a3d76a9f1ba7b3c444063a65fe03060fe8b89`, including #446, #451 and #452. The strongest next work is targeted correctness and lifecycle repair, followed by measured rendering and visual pilots. No P0 was established, and the evidence does not justify a wholesale renderer replacement.**

All 18 supplied documents were read in full across the lead and domain reviews. Every original M01–M22 and F-01–F-20 finding is preserved in [the complete matrix](02-finding-matrix.md), including exact original sections and current immutable source links. Both audits were treated as investigative leads. Agreement was not counted as independent proof.

## Disposition of all 42 original findings

| Current classification | Count | Meaning |
|---|---:|---|
| Confirmed unresolved |25| Valid remaining correctness, lifecycle, maintenance or portability issue, sometimes narrower than the original claim |
| Partially resolved |3| M01, M03 and M09: landed fixes address material/target, preference and memory parts; specific residuals remain |
| Resolved |1| M10: selected 30 fps cadence is included in governor voting |
| Unsupported as a whole |0| Some component claims are unsupported, retained explicitly under their parent finding |
| Incorrect as stated |5| F-10, F-14, F-16, F-18, F-19; valid narrower observations/optional experiments remain distinguished |
| Intentional behavior |2| F-01 and F-17: landscape-only scope and “Big moments only” terrain restraint |
| Requires further validation |6| M22, F-05, F-06, F-07, F-09, F-20: bounded visual/performance experiments before conclusions |

**28 IDs therefore retain valid outstanding work**, including the three partial findings. This is not 28 independent bugs: M05/F-04 overlap on late lyrics, and M21/F-02 overlap on entry-copy drift. The [27-package roadmap](08-master-implementation-plan.md) consolidates duplicates and separates optional experiments from required repairs.

## Most consequential independent evidence

- **Library metadata loss is reproducible in real IndexedDB (M02).** Both simultaneous single/single and single/batch disjoint patches lost one field in 5/5 trials; an aborted write returned success while persisted data stayed unchanged. Fix transaction ownership and count increments together.
- **Downbeat phase depends incorrectly on recording duration (M04).** Exact 120 BPM fixtures shift initial phase from 11.61 ms on short files to 603.72 ms at ten minutes and 1,102.95 ms at twenty minutes. Correct BPM/confidence does not establish correct bar alignment.
- **Late lyrics and local identity cross a broken adoption boundary (M05/F-04).** A real-browser delayed response updates identity but leaves live lyric inputs null until seek. Even an immediate response leaves Complete using the raw filename despite successful ID3 title resolution. Extend the active session contract; do not merely lengthen network waits.
- **Graphics ownership is improved but incomplete (M01/M09/F-11).** Material/target fixes and several Canvas charges landed. CPU data can still remain live after its charge is evicted; transient forest peaks and legacy scratch owners remain incomplete. Reused scratch slots demonstrate bounded retention/accounting gaps, not a proven cumulative leak or measured VRAM recovery.
- **Specific visual contracts remain wrong (M03/M11/M12/M14/M16).** Some spatial consumers ignore motion-only preference; the active mesh shader differentiates after divergent discard; rung 5 constellations can update without drawing; Foundry solar coordinates depend on lunar state; optional wash interpolation has reversed edges. These need narrow fixes, not an architecture rewrite.
- **Several confident Argon premises were already false at its own SHA.** Illustrated worlds do not universally use the expensive alpine strip slicer; root Playwright is declared; the bundles are different 0.186.1 builds; tracked melody already covers MIDI 52–95 with harmonics; pitch results already transfer; Vision keys already avoid persistence. Its depth-reuse recommendation can violate current transparency ownership.

## Highest-priority implementation

| Priority package | Result | Key prerequisite or safeguard |
|---|---|---|
| [WP01](08-master-implementation-plan.md#wp01) CPU terrain ownership | Live dependencies remain charged through prepare/retire | Extend exact reservation/holder identity; avoid permanent pinning |
| [WP03](08-master-implementation-plan.md#wp03) Library transactions | No lost metadata or false commit success | Compute increments inside the transaction; real-browser tests |
| [WP04](08-master-implementation-plan.md#wp04) Reduced motion | Remaining spatial consumers honor the independent preference | Preserve musical light and reduced-flash independence |
| [WP05](08-master-implementation-plan.md#wp05) Downbeat phase | Stable phase with duration and honest confidence | Version analysis cache; annotated audio and listening |
| [WP06](08-master-implementation-plan.md#wp06) Identity and late lyrics | Current metadata and generation-safe live adoption | Small [WP09](08-master-implementation-plan.md#wp09) interval fix first; preserve committed geography |

P2 then covers remaining graphics admission, worker/synth lifecycle, shaders/draw gates, Ridgeview input, staging, pacing, product copy and toolchain contracts. Performance and visual work begins with a controlled current baseline. Every package includes objective, proof, exact approach/modules, dependencies, effort, risk, automated/runtime tests, acceptance and rollback. Ordinary planning introduces no approval pauses.

## Architecture and artistic decisions

Use explicit owners and commit/adoption boundaries before broad refactoring. Keep separate responsibilities for raw musical evidence, accessible motion, admitted geometry and rendering policy. Preserve the deliberate default Range, absent performers and calm terrain between significant section moments. Late data must not rebuild committed geography or replay expired cues.

Keep current depth/reflection/alpha partitions until a measured equivalent is proven. Improve illustrated worlds incrementally; screen-space composition is not automatically a projection defect. Ridgeview can contribute a small shared mathematical or visual technique, but its appearance does not justify merging renderer ownership. For terrain tests, favor decoded/semantic reproducibility plus actual artifact hash integrity over incidental compressor bytes. Defer dormant remote-audio work until a concrete reuse/retirement case.

## Validation and practical limits

Native Node 24.10.0 ran the full root suite: **4,229 passed, six GDAL-dependent skips, zero failures (4,235 total)**. Ridgeview: **24/24 passed**. Lint, staging, staged bootstrap, 23-check upload smoke, all-eight-world smoke, nine separate v2 fixture captures and both-backend pixel/export/context-recovery smoke passed. Audio/graphics focused suites passed 185/111 tests; these overlap the root suite and are not added as unique tests. npm audit reported zero advisories. [Document 09](09-regression-and-validation.md) provides exact commands, versions, timings, skips, warnings and logs.

Dependencies were reused and checked against the lock; no install, source patch or compatibility shim was used. Rendering ran on SwiftShader, so physical-device GPU timing, memory, frame pacing and driver acceptance remain open. Fresh baseline images were inspected; sustained real-music listening, annotated pitch accuracy, every artistic claim and production service/security configuration were not verified. V2 captures had zero errors and nine headless wake-lock/fallback-video warnings. Those limits are part of the result, not hidden completion claims.

## Repository preservation and reading order

The original clean checkout remains `codex/plex-live-compatibility` at Astra 841603d. The current main source was archived into disposable evidence without changing that checkout's branch or tracked files. Phase 6 PR#445 is merged into a different branch and absent from main; its billboard fix also leaves the current mesh derivative issue. Earlier history is shallow, but the full Astra→Argon→target interval is available. Live PR state, source identity and deployment are separate facts; no deployment was performed or certified.

Start with [the roadmap](08-master-implementation-plan.md), consult [verified findings](03-verified-findings.md) for evidence and [validation](09-regression-and-validation.md) for acceptance. [Comparison](01-audit-comparison.md) explains source/report discrepancies. [Architecture](04-architecture-and-root-causes.md), [performance](05-rendering-and-performance.md), [visuals](06-visual-quality.md) and [audio](07-audio-and-reactivity.md) explain the design constraints. [Open questions](10-unresolved-questions.md) identifies experiments and insufficiently covered subsystems.

The deliverables are the 11 Markdown files in **`/home/aepler315/midio-work/plex-integration/audit/master/`**. All 18 source audits remain intact. No existing application code, dependency, lockfile or configuration was modified; no commit, branch change, merge, reset, rebase or deployment occurred. [Final integrity evidence](/home/aepler315/midio-work/plex-integration/.smoke/master-audit-20261013/integrity-final.json) records the checks.
