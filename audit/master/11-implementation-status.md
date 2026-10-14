# Master audit implementation status

Roadmap: [08-master-implementation-plan.md](08-master-implementation-plan.md). This is an execution ledger, not a replacement audit or plan.

Implementation branch: `codex/implement-master-audit`. Starting commit: `6a84c04162ef6826dd87e82f51d67d7ca48c24ae` (PR #453). Original checkout branch `work` at `6c1a3d7` preserved. Starting working tree clean. Freshly fetched `origin/main`; audit baseline `6c1a3d7` differs only by the eleven master documents. No package was implemented after that baseline.

Project instructions: root `AGENTS.md`; rendered/music changes use `docs/visual-evaluation-loop.md`. Evidence and logs stay in ignored `.smoke/master-implementation/`; no captured assets are committed. Native Node `v24.19.0`, npm `11.9.0`; existing lockfile dependencies reused. No deployment or merge is authorized/performed.

Baseline: `npm test`: 4,235 tests, 4,234 pass, one failure in `yieldToMain resolves on the next task without a timer clamp` (8.413 ms exceeds its wall-clock threshold under suite load). No GDAL skips in this environment. Isolated rerun and lint/Ridgeview results recorded below when available.

Ruling: continue independent fixes with the pre-existing timing failure documented, as explicitly authorized by the user. Preserve the test and investigate in isolation; do not weaken its threshold.

Pre-flight dependencies: WP01→WP02 and ownership-changing WP21; WP09→WP06; WP04/WP10→WP22; WP05/WP04→WP24; WP06/WP07/WP18→WP20; WP08 coordinates WP18 fonts; WP07→WP25. Shared main.js integration remains sequential. Existing material/target/#452 fixes, default Range, landscape-only policy, calm terrain and heard-time synchronization remain binding.

## Package ledger

Pending: WP01–WP16, WP18–WP23. Experimental WP21/WP22 require measurement/visual gates before promotion. WP24–WP27 are optional experiments with documented prerequisite evidence. WP17 remains dormant until a concrete restore/retire use case.

### WP01 — CPU terrain ownership

Implemented preparation leases acquired synchronously before cache-hit Promise handoff, named GPU holders, dependency retirement callbacks, shared-owner release and exact reservation cleanup. The last owner retires CPU storage; pressure can evict the complete idle view closure, so there is no permanent pin or budget increase. Existing material and target ownership remains intact.

Regression evidence: new cache-hit pressure, material-await pressure and stale replacement cleanup tests failed against baseline; final focused command `node --test test/rangeAssets.test.js test/rangeSceneLifecycle.test.js test/graphicsResidency.test.js test/rangePresentation.test.js`: **93/93 passed**. Includes shared owners, pinned/unpinned closure retirement, forced release, cancellation, #452 context restoration, material sharing and exact replacement identity. Scoped ESLint and diff check passed.

Broader run overlapped newly introduced WP04 red tests: 4,239/4,241 passed; expected WP04 regression plus load-sensitive `test/plex-server.mjs` header deadline (504 versus 200). This moving-source run is not final acceptance. Final root/lint/staging and real-browser constrained prepare/context-loss cycles remain due. No physical-memory savings or driver certification claimed.

Baseline follow-up: isolated yield test **4/4 passed**; root lint passed; Ridgeview **24/24 passed**. Immutable detached baseline worktree `/workspace/midio-audit-baseline` at `6a84c04` preserves pre-change sources for captures. Dependencies are linked to the existing lockfile installation. Captures are software-renderer evidence, independent of branch edits.

Ruling: disjoint correctness streams may execute concurrently as the roadmap specifies; stage and commit files explicitly, serialize shared main.js integration and inspect the combined branch before final acceptance. This avoids cross-package ownership collisions; an integration error would require a separately verified fix.
