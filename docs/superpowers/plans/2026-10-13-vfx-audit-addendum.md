# VFX audit addendum implementation plan

Goal: fix R1/R2 and M1-M9 from the supplied addendum on main d7b2a2d.
Architecture: keep the existing rendering and ownership boundaries. Use holder-aware leases, bounded retries, independent accessibility controls, cap-aware governor sampling and explicit CPU/Canvas charges.
Tech stack: browser JavaScript, three.js, Node test runner, Playwright Chromium.
Spec: user-supplied VFX audit addendum (R1/R2, M1-M9).

Global constraints: preserve unrelated work and deterministic capture; keep generated evidence under .smoke; physical-device and Safari/Firefox acceptance remain unverified.
Review focus: shared materials with pinned or preparing holders; stale async window completions; persistent HTTP and budget refusals; toggling preferences during playback; resize/release of Canvas memory under pressure.

1. R1: record lease holder key/identity; count the dependency only if every holder can be evicted, and evict holders before their dependency. Test the 100/50/30/85 MiB probe, pinned/shared holders and stale identities in graphicsResidency/rangeSceneLifecycle.
2. M4/M6: throttle refusal reclamation to one retry window and retain visible fallback strips; retry transient HTTP assets with bounded backoff, retaining permanent integrity failures. Test callback counts, fallback retention, recovery and exhaustion in rangePresentation.
3. M1/M2/M3: remove the reduced-flash cut overlay and lengthen cuts; route terrain/ridge/city/understory/cruise through reduced motion; skip/rebuild chooser clips under reduced motion. Test composed frames and motion at distinct times; extend worlds smoke.
4. M5: pass the active FPS cap into period sampling; use its period plus existing jitter allowance, reset evidence when cap changes. Test real FrameCadence plus simulated 20 ms capped work and missed deadlines.
5. M7: charge retained CPU geometry/instance arrays alongside GPU buffers, reserve stage/post canvases before allocating, and classify touch devices without memory as mobile. Test estimates and buffer lifecycle; inspect actual browser ownership.
6. M8/R2: label the legacy Range chooser image as an illustration; correct default/dormant VFX and quality documentation.
7. M9: sample ground response at heard time; release exact tour-prefetch reservations and delete only the matching map entry. Test late failure against a newer prefetch.

For each behavior change: add a failing regression, run it, implement the scoped fix, rerun the relevant tests. Finish with npm test, npm run lint, identical-manifest baseline/candidate visual comparison, worlds browser smoke, branch review and a GitHub PR.

Implementation record:
- [x] R1/R2 and M1-M9 implemented, with regression probes for ownership, retry, cut composition, timing, motion, preview and memory behavior.
- [x] Independent review; fixed slow-load retry handler duplication, cap roundtrip, idle ridge motion and disabled-effect buffer retention.
- [x] Full suite: 4,225 passed, six skipped, zero failed (4,231 tests); lint passed.
- [x] Chromium worlds smoke passed all eight worlds; City, Redline and Understory compare two rendered geometries with and without reduced motion.
- [x] Real Range v2 cut probe at generated contrast 12 s: normal white overlay alpha .35, reduced flash no overlay.
- [x] Published PR #451. Final matched q2 Panamint captures at 6/12/20 s are 3/3 pixel-identical; the controlled-cut browser regression fails on main and passes on the fixed source. GitHub Test, Landscape visual, Visual evaluation and Forest close-ups CI started; remote acceptance is pending.

Physical phones/tablets/desktop GPUs, material decoding in Safari/Firefox, and human audio/visual artistic acceptance remain unverified. Captures are diagnostics, not a new aesthetic design.
