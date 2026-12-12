# MIDIO LANDSCAPE coding workflow

Keep the public player in `src/landscape/` and `index.html`. Build #235 is
the inland reference. Preserve the view through the valley, the shaded
forest on each slope, the snow channels and the changing light. Ground,
forest roots, fog and water use one metric coordinate system. Keep cameras
clear of the finest visible surface. Do not introduce an unconditional
shoreline, cast, boats, waveform overlays, global colour flashes, pixel
presentation or a generated soundtrack. Keep startup silent.

Preserve local file and folder playback, seek, fullscreen, keyboard access
and independent motion and flash controls. Derive geography and the
camera from the recording. Seeks and lost frames must reproduce the same
score and pose. Bound the lifetime of decoded audio, workers, terrain,
textures and stands. Test the full-resolution desktop path first and
the reduced-cost profile separately.

Review `docs/landscape-history.md` for the old visual paths. The Range lab
is historical test infrastructure. Keep it out of production staging.
`npm run build:offline` must yield a local file that works with network
access disabled. Check the staged site with `SITE_ROOT=_site node
tools/landscape-check.mjs`. Include new worker entry points and texture
URLs in both delivery paths.

For work that changes rendered appearance or its relationship to music, use
`docs/visual-evaluation-loop.md` before editing. Capture a baseline with
`npm run visual:eval -- --out .smoke/<unique-baseline>`, inspect the actual
images and matching audio, make a scoped change, then capture the identical
manifest as a candidate and run `--compare`.

State the song and timestamp for each finding. Judge musical legibility,
composition and motion from rendered evidence. Numeric controls, passing
unit tests, or changed pixels alone are not visual acceptance. Use continuous
capture when changing render history; sparse captures skip draws between
windows. Preserve baseline evidence and unrelated work. Do not auto-promote
an aesthetic change merely because the capture command passed.

Never commit captured evidence (PNG, GIF, MP4, ZIP, HTML reports, capture
JSON) to the repository: every byte stays in git history forever. Keep it in
`.smoke/`, retain it as a CI artifact (`actions/upload-artifact`), or attach
anything that must outlive artifact retention to a GitHub Release, and link
it from the PR description. `docs/evidence/` is closed to new files; see its
README.

The heavy visual CI workflows run on a pull request only while it carries
the `visual` label. Add that label to every PR that changes rendered
appearance.

Run relevant behavior tests and `npm test`/`npm run lint` before completion.
Document unavailable browser/device checks accurately. For nonvisual changes,
use the tests relevant to the change; a visual capture is unnecessary.

Use the desktop GPU for performance claims. Record the renderer, resolution,
actual playback duration and frame-time distribution. Distinguish animation
callback intervals from GPU timings. Run the same-renderer repeat with
`--require-identical`. Only use `--compare-renderers` for the one-way
historical v2 to Landscape comparison. Never use it to relax repeat checks.
