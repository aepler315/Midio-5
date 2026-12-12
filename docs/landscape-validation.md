# MIDIO LANDSCAPE validation

The [historical review](landscape-history.md) traces the reel back to the code that drew it. The new player keeps the inland view of #235 as its composition reference. The old terrain packages framed a particular view. A flight that crosses behind the ridge needs a continuous surface on both sides. Landscape generates that surface in metres and uses it for drawing, water, ecology, visibility and camera clearance.

## From recording to frame

1. `Playback.js` stores a queue of local file references and decodes one track for playback at 44.1 kHz. Output latency enters the transport clock. A replacement selection cancels obsolete analysis and generation. The inherited per-file limits include 256 MiB encoded, 512 MiB decoded, two channels and 20 minutes. Codec support depends on the browser.
2. `Score.js` runs in a worker. It derives 16 bands from stereo FFT data at 40 samples per second, follows attacks, beat phase, longer phrases and timbral change, and hashes quantized audio features into the region seed. Silence contributes no invented beat. The score supports random access, allowing the camera and lights to recover on the first frame after a seek. Identical decoded samples are the reproducibility boundary. Different encoders and browser decoders can change the samples.
3. `Region.js` runs in a second worker. It builds a 24.576 km square watershed, with a 385 × 385 lattice and 13 erosion passes coupling drainage incision and slope creep. A broad glacial trough narrows into a gorge. The channel profile establishes the spill, pools and lake level. Tributaries join at matched elevations. The bed varies across the current to expose bars and islands. About 12% of seeds open the outlet to an estuary. Moisture, hardness, elevation, exposure and slope govern the forest and surface shading.
4. `Director.js` surveys features and composes an audio-clock flight. A cubic spline rounds the route. Integrated speed changes the distance covered per phrase. The planner samples at approximately 8 Hz, bounds the ground and water over each swept interval, allows for canopy, and smooths altitude while preserving its clearance bound. Visibility probes, landmarks and light influence aim. Reduced motion fixes the view. Reduced flashes attenuates attacks and spectral highlights independently.
5. `World.js` supplies the same time, atmosphere and spectrum to all passes. Bands light selected locations on the rock, forest and water. Fast accents fade locally. Longer cues affect wind, fog, sun, storm cover and framing. `Air.js` samples terrain beneath sight lines to concentrate mist in low ground. `Sky.js` places clouds, stars, constellations, aurora and precipitation relative to the camera and light.

## Drawing and resource limits

- Desktop uses a 1,537 × 1,537 field at 16 m spacing. Compact touch devices use 769 × 769 at 32 m. The seven single-precision grids require about 63 MiB or 16 MiB before textures, render targets, audio and temporary allocations. The region remains resident for the track. Terrain visibility and forest stands stream within it.
- `Terrain.js` shares four indexed grid resolutions across 32 × 32 tiles of 768 m. Fine vertices collapse to the coarse triangular surface over an 800 m transition. A conservative ridge bound and the view frustum reject hidden tiles. Triplanar materials avoid a single stretched projection on cliffs. Slope and aspect break up the snowline.
- `Forest.js` partitions trees into 360 m stands. Instanced crowns, wind, a local shadow field and a distant density treatment share habitat inputs. Profile radii are 960, 1,560 and 2,280 m. Stand lifetime is bounded around the camera.
- `Water.js` draws the wetted part of the channel. The dominant visible lake uses a clipped reflected camera for terrain, crowns and sky on Native and Balanced. Flowing reaches, other elevations and Mobile use a cheaper approximation with the actual height field and sky. Individual tree reflections are limited to the mirror pass. Current vectors, depth, gradient and foam drive the surface. Water movement approximates a hydraulic profile.
- The public build stages only the player dependency graph and its verified material maps. The offline build embeds the workers and maps in one HTML file. Old Range browser tests explicitly open the historical fixture. The deployment check exercises the staged player.

## Visual comparison

The baseline used main at `9ee777f` with the worker filename disambiguated for Windows. Both renderers received the same 640 × 360 manifest with three 24 s fixtures, stills at 6, 12 and 20 s, and short 12 Hz windows for kicks and contrast. The comparison contains 31 distinct frame positions. All 31 changed from the historical app. A second independent Landscape capture reproduced **31 of 31 PNGs byte for byte** on the same browser and renderer. This is a sparse capture with short motion windows. Real-time playback was tested separately.

| Recording and time | What was visible |
| --- | --- |
| Contrast, 12 s, baseline | A boat and brightly colored figures sat on a straight blue strip across the lower view, in front of a dark central peak. This is the obstruction visible after #235. |
| Silence, 6 s, Landscape | The near slope cuts across the right side. Trees lead down into layered blue mist, with the lake well below distant snow channels. The unlit hillside keeps its shadow detail. |
| Contrast, 5 s, Landscape | Stars and aurora are reflected inside the irregular lake boundary. A wooded headland and island break up the silhouette, recalling #186–187 and #233. |
| Contrast, 12–12.92 s, Landscape | As the loud passage arrives, rain crosses the view and turquoise light picks out pockets of forest and rock on the right bank. The lake darkens under the clouds. No horizontal trace crosses the peaks. |
| Contrast, 21 s, Landscape | Warm light returns on the rock. The far waterfall and its drainage become visible behind the lake. Measured score energy at 5, 12.5 and 21 s was 0.202, 0.826 and 0.266. |

The second inspection used a 180 s stereo excerpt of the historical Midio recording, seed `1502273134`, rendered at 1920 × 1080. The time is relative to the excerpt. Overrides isolate a lighting condition while preserving the same score, route and world. No recording is shipped.

| Time | Sky setting | Composition checked |
| --- | --- | --- |
| 0 and 8 s | Golden, then Day | Snow grooves, a sunlit foreground spur and a river down to the left. Shadowed land overlaps the far peaks, as in #175 and #234–235. |
| 18 and 29 s | Night, then Mist | Moonlit rock gives way to a warm inversion against the mountain shoulder. The fog follows low ground below the pass, taking the cue from #245–246. |
| 45 s | Storm | The river remains readable through the rain. Cloud obscures the high divide first. |
| 58 and 79 s | Golden, then Day | The changing peninsula and its reflection enter from the right. The lake follows the basin while the camera passes the headland. |
| 114 and 129 s | Follow music, then Night | A deep V-shaped valley, aurora and slope-bound illumination at 114 s. A waterfall below a dark spur at 129 s. |
| 149 and 172 s | Golden, then Day | The camera passes close to a dark wall and reaches the high snow. The distant valley gives way to foreground alpine rock. |

Early iterations had conspicuous repeating rock texture, broad luminous patches and a triangular gray seam on the falls. The review led to changes in projection, shadow color and light coverage, followed by interpolated hydraulic gradients and a split crest around exposed rock. The reference still has finer natural detail in some near cliffs. Steep banks can show facets and the nearest trees reveal their impostor silhouettes. The common lake and spill structure can become recognizable across seeds. Long trips can revisit the finite watershed.

## Tests and measurements

`npm test` ran 4,567 tests across the repository. 4,561 passed, six were skipped and none failed. ESLint passed. New tests cover stereo cancellation, silence, timbral changes, worker cancellation, drainage connectivity, shared samples across detail levels, camera clearance, tile boundaries, habitat, atmospheric effects and transport. Legacy suites continue to cover their own application.

- The 769-grid flood fill for seed 315 reached all 12,159 wet samples. Checks also covered seeds 1, 42, 100, 775 and 9632. A local Node run generated seed 315 at desktop detail in about 0.95 s and compact detail in 0.54 s.
- A separate 20 Hz collision probe used seed 315 and a varying test score on the desktop grid. It checked the highest of four adjacent ground and water samples. Over 180 s the camera traveled 16.54 km, with minimum clearance 79.6 m and peak yaw speed 6.4 degrees/s. A 3,600 s simulated route covered 338.47 km in the same region and retained 79.6 m minimum clearance. This longer probe tested the planner alone. A 20-minute buffer separately exercised score analysis and 72,000 random reads.
- The staged browser check passed on hardware and SwiftShader. It verified seek recovery, visible travel, music contrast, stationary reduced motion, GL status and absence of the old cast and sample player. The normal transport advanced about 11.01 s in 11.01 s, held during pause and resumed after a seek to 84.3 s. File drop, folder ordering and queue advance were exercised. Directory handles were tested with a stand-in for the OS chooser. The native chooser dialog itself remains unverified.
- The portable build opened from disk with networking disabled and played a local WAV. Fullscreen and keyboard pause worked. A 392 × 825 touch viewport at device scale 2 exercised the compact profile. Physical mobile hardware remains untested.

### Real-time browser playback

Windows, headless Chromium, WebGL 2, ANGLE Direct3D 11, NVIDIA GeForce RTX 3060, device scale 1, Native profile. The staged player decoded the 180 s WAV and ran on the audio clock with browser output muted. Sampling started once playback passed 0.12 s. These are intervals between browser animation callbacks. GPU execution time and physical display presentation were not measured.

| Drawing buffer | Time (s) | Callbacks | Per second | Median (ms) | p95 | p99 | Max |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1920 × 1080 | 179.808 | 10,789 | 60.00 | 16.6 | 18.0 | 18.5 | 24.4 |
| 2560 × 1440 | 12.015 | 721 | 60.01 | 16.6 | 18.1 | 18.5 | 19.3 |
| 3840 × 2160 | 12.013 | 721 | 60.02 | 16.6 | 18.1 | 18.6 | 19.0 |

The 1080p transport advanced 179.86 s. No interval exceeded 50 ms, no GL error occurred and the context stayed live in all three runs. Coarse Chromium heap readings every ten seconds remained at 148 MB during the 1080p run. This metric excludes GPU memory. The two larger sizes are opening-section spot checks. Sustained performance depends on the scene, driver and browser.

### Reproduce

Install the dependencies and Chromium as described in the [README](../Readme.md). Use unused output paths. Keep the WAV and all captures outside version control. The environment variables below use POSIX shell syntax. In PowerShell set `$env:SITE_ROOT = '_site'` and `$env:VISUAL_ANGLE = 'd3d11'` before the profiling command. Use `gl` or `swiftshader` for the smoke and visual capture tools. Confirm the actual renderer in the report.

```sh
npm run build:offline
SITE_ROOT=_site node tools/landscape-check.mjs
npm run visual:eval -- --out .smoke/first
npm run visual:eval -- --out .smoke/second
npm run visual:eval -- --compare .smoke/first .smoke/second --require-identical --out .smoke/repeat-check
SITE_ROOT=_site VISUAL_ANGLE=d3d11 npm run profile:landscape -- /path/to/recording.wav 180 1920 1080
```

Use `--compare-renderers` only for the historical Range-to-Landscape comparison. Review images and motion alongside the matching audio. Keep the `visual` label on appearance-changing pull requests so CI retains the browser evidence.
