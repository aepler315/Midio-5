# MIDIO LANDSCAPE

Choose a recording and fly through its mountains. The same decoded audio recreates the same basin, route and musical cues. The opening scene is silent. Playback uses your local recording and keeps the file on your device.

## Play

Use a modern WebGL 2 browser with hardware acceleration. In the portable build, open **MIDIO-Landscape.html** directly. For a checkout, use a recent Node.js release and run these commands at the repository root.

```sh
npm ci
npm start
```

Open [localhost:8080](http://localhost:8080/). Choose one or more recordings, open a music folder or drop files on the window. The player analyzes each track before starting it. Directory playback uses natural path order and advances to the next file. Browser codec support and decoded-audio limits apply. Browsers without a directory picker can use the file input.

| Control | Action |
| --- | --- |
| Space or the play button | Pause and resume |
| Left / right or the timeline | Seek five seconds or choose a time |
| F or the expand icon | Toggle fullscreen where supported |
| MIDIO | Replace the current queue |
| Sliders icon | Change the sky, rendering budget and accessibility preferences |
| Pointer movement, tap or keyboard focus | Reveal the controls during playback |

**Follow music** lets the fingerprint, arrangement and elapsed song time set the sky. The five weather overrides are useful for seeing a particular light over the same terrain. **Reduce motion** holds a stationary overlook. **Reduce flashes** attenuates fast lighting cues separately. The motion preference initially follows the OS. Preferences are stored locally when available.

**Native** uses the display's device-pixel ratio. **Adaptive** starts there on desktop, with a less expensive opening profile on small touch devices. Balanced and Mobile cap the drawing buffer at about 2.07 and 0.92 megapixels. The camera continues to use the recording clock when a draw is skipped.

## What the song controls

The inland view in historical build #235 guided the composition. Mountain valleys remain visible below the horizon. Water belongs to the drainage network. Each recording produces a finite 24.576 km square region with eroded divides, low meadows, branching rivers, falls, tarns and a central lake. Some regions drain into an estuary. A route may begin among trees, approach a waterfall or descend a tributary before climbing to the next divide.

Light follows the slopes. Sixteen spectral bands reach different rock and forest patches. Attacks add ripples and glints. Beat energy moves foliage, longer phrases alter haze and storm cover, and structural changes influence the flight. Clouds, precipitation, reflected stars and aurora share a moving sky.

The view widens gradually when the stereo image opens between 300 Hz and 9 kHz. A single sound panned to either side stays focused. In automatic weather, sustained energy across several bands clears some valley mist. Isolated hits leave the mist nearly unchanged. The player checks repeating accents over two and four beats when bass alone leaves the tempo uncertain. These cues follow the recording through seeks and dropped frames.

Counterform lighting passes emphasis from amber banks and shallows to green rock faces and then to the high snow and aurora. Width, spectral brightness, sustained texture and bass shape a 450 ms follower, calibrated against the recording's audible sections. The three areas share one envelope. Channel balance favors one slope, while the current spectrum and its 260 and 520 ms echoes pick out different edges of the rock. Short attacks keep their own glints. Reduced motion and reduced flashes both soften the handoffs independently.

- [Rendering history and branch attribution](docs/landscape-history.md)
- [Architecture, visual review and performance](docs/landscape-validation.md)
- [Capture and compare](docs/visual-evaluation-loop.md)

## Build and verify

```sh
npx playwright install chromium
npm run lint
npm test
npm run build:offline
npm run test:landscape
npm run visual:eval -- --out .smoke/review
npm run profile:landscape -- song.wav 180 1920 1080
```

`npm run stage:site` verifies the renderer and material hashes and stages a static release in `_site/`. Serve that directory over HTTP. `npm run build:offline` also creates `.smoke/MIDIO-Landscape.html`, including the workers and four surface maps. The portable file needs no server. It contains no audio. See the validation notes for GPU selection, timings and limitations.

The public entry is `index.html` → `src/landscape/App.js`. The previous Range application stays available as a test fixture in `test/fixtures/range-lab.html`. Its integration tools use `tools/lib/range-lab.mjs`. The old world chooser, performers, synthesized sample, exports and network music adapters belong to that historical application. Its tests do not verify the deployed Landscape player. Preserve historical work without introducing those dependencies into the public graph.

The code uses the [MIT license](LICENSE). Three.js licensing ships with the renderer. See the material metadata under `src/assets/range/v2/textures` and [NOTICE](NOTICE) for source credits.
