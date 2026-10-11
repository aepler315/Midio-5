# Midio-5 Plex / Plexamp Library Integration — Implementation Plan

> **For the implementing agent:** Implement this plan task by task, using test-driven development and the repository's `AGENTS.md`. Use `superpowers:executing-plans`, or `superpowers:subagent-driven-development` when independent workers are available. Do not insert approval checkpoints. Preserve unrelated changes. This document authorizes planning decisions, not disclosure of secrets or unrelated infrastructure changes.

**Goal:** Let an anonymous visitor browse and search the owner's Plex music collection, select a recording, and experience that recording through Midio's existing analysis and playback pipeline.

**Architecture:** Keep the existing static frontend. Add a small, separately deployed Node.js Plex adapter on the owner's home computer, accessible through a public HTTPS endpoint. The adapter authenticates to Plex Media Server privately; visitors receive sanitized catalog data, artwork, and audio without logging in.

**Tech stack:** Node.js 24, native ESM JavaScript, native HTTP/fetch/streams, existing Web Audio pipeline, `node:test`, existing Playwright tooling. No frontend framework migration and no new production dependency for the initial implementation.

**Spec:** The design and contracts in Sections 1–7 of this document.

**Repository baseline:** `aepler315/Midio-5`, `main` at `aa52fe6027bdf839fe06fc64150d487dd87e01f8`, inspected October 10, 2026. Re-read changed integration points on the actual execution branch; do not reset current work to this snapshot.

**Suggested repository destination:** `docs/superpowers/plans/2026-10-10-plex-integration.md`.

**Validation status:** Source-reviewed implementation plan. No connection to the live Plex server, browser execution, dependency installation, deployment, or repository modification was performed while preparing it.

## Global constraints

- Anonymous read access to the owner's configured music libraries is an explicit requirement. Do not add visitor accounts, Plex sign-in, invitations, access requests, or membership checks.
- PMS credentials stay exclusively in the backend process environment. Never expose them in the browser, generated site, URLs, screenshots, source control, logs, or exception responses.
- Limit public access to explicitly configured music sections. Keep Plex settings, other media libraries, account information, playback sessions/history, and all mutation operations inaccessible.
- Keep `tools/serve.js` and its Soulseek authorization policy intact. Do not expose the whole development server as the public Plex service.
- Preserve local folder playback, dropped files, URL loading, multi-stem behavior, visual analysis, audio synchronization, and existing video export.
- Preserve `AUDIO_LOAD_LIMITS`: 8 files per stem load; 256 MiB per encoded file; 512 MiB total encoded; 512 MiB per decoded buffer; 768 MiB total decoded; 1,200 seconds; at most 2 channels.
- The default remains The Range / `alpine`; preserve the optional `?worlds=all` behavior.
- Do not put secrets under `src/`: the staging script publishes that entire directory.
- Keep runtime captures in `.smoke/` or CI artifacts, never committed under `docs/evidence/` or elsewhere.
- Missing live-server credentials may block deployment verification, but must not block implementation and testing against a realistic local mock.

## Review focus

1. A slow Plex download followed by a local, URL, or newer Plex selection must never replace the newer choice. Test both directions and cancellation during decode/analysis.
2. A guessed rating key, artwork key, or upstream redirect must not reveal another library or send the token to another origin.
3. A replaced file, duplicate title, missing tag, or disabled lyric lookup must not produce a stale identity or an incorrect analysis-cache hit.
4. A large or stalled transfer must remain bounded through actual body consumption; metadata size claims are not sufficient.
5. A clean browser, keyboard-only activation, blocked storage, or failed backend must still allow normal local playback and a recoverable UI.

---

## 1. Product scope and intended experience

“Plexamp integration” means access to the Plex Media Server collection that Plexamp uses. Midio remains responsible for audible playback and visualization. The initial release does not embed Plexamp, observe its live playback, control another device, or capture system audio.

A visitor opens Midio, chooses **Plex library**, searches or browses artists/albums/tracks, and selects one track. Midio fetches the original recording through the adapter, decodes it, runs the existing analysis, and starts the normal experience. Existing replay, seek, world selection where enabled, and video capture remain available through the same pipeline.

The public library entry is available on the title screen and through a small **Music** action during playback. Opening the catalog does not interrupt the current song. Selecting a new track supersedes any pending load; the existing playback pipeline determines when the current song is replaced.

Include title, track artist, album, album artist where available, duration, disc/track numbers, and artwork. Missing artwork gets a placeholder. Missing metadata stays visibly unknown or falls back to a safe filename; do not manufacture confident metadata.

Keep the local-folder library separate internally for this release. Reuse visual conventions without migrating `LibraryDB` or designing a generic multi-provider framework.

### Explicitly outside this release

Automatic album/playlist queues, gapless playback, crossfade, Plex playlist editing, listening-history writeback, Plexamp remote control, now-playing mirroring, Sonic analysis integration, multiple owners' servers, a persistent audio mirror, and transparent codec transcoding. Read-only playlist browsing is a follow-on once the core source works.

Do not pass an album's files together to `handleFiles`: Midio interprets multiple files as simultaneous stems of one recording.

### Format policy

Fetch original files in v1. Supported playback is whatever the target browser can actually decode within Midio's existing limits. Test representative formats from the real library; do not promise universal FLAC/ALAC/OGG/AAC compatibility. An unsupported format gets a recoverable explanation and leaves other music sources usable.

Do not feed an HLS manifest to `decodeAudioData`, rename unsupported content `.mp3`, or analyze a different recording from the one playing. A future transcoding milestone must demonstrate complete-file delivery and preserve the analyze/playback identity relationship before being enabled.

## 2. Repository integration points

| Existing path | Relevant behavior / planned treatment |
| --- | --- |
| `src/main.js` | `handleFiles`, `loadAudioFiles`, `loadGen`, `playingFromLibrary`, URL-load controllers, `bootAudio`/`unlockAudio`, `backToTitle`, and metadata/lyrics handoff. Make narrow wiring changes; do not restructure the whole file. |
| `src/net/UrlAudioSource.js` | Reuse `fetchAudioAsFile(url, options)` and its body-aware timeout/byte cap. Add optional progress, HTTP-status information, and credential/content-type options without changing existing callers' defaults. |
| `src/audio/loadLimits.js` | Single source of resource limits; import it on client and backend. |
| `src/audio/AnalysisCache.js` | Keep decoded-audio fingerprint plus existing analysis inputs as cache identity. No rating-key cache replacement. |
| `src/library/MusicLibrary.js`, `src/ui/LibraryPanel.js` | Read existing patterns; retain local folder behavior and storage. |
| `index.html`, `src/ui/style.css` | Add accessible Plex entry/dialog and scoped styles. |
| `tools/serve.js` | Remains the local development server. No public-network relaxation and no new public Soulseek routes. |
| `tools/stage-site.mjs` | Write only a public Plex endpoint configuration into the staged site. Preserve staging allowlists and terrain validation. |
| `.github/workflows/static.yml` | Supply a nonsecret repository variable to the staging step; preserve existing validation/deployment. |
| `package.json` | Add Plex server, probe, and browser smoke commands. Preserve current scripts. |

New modules:

| New path | Responsibility |
| --- | --- |
| `tools/plex/config.mjs` | Validate private runtime configuration and derive safe public capabilities. |
| `tools/plex/client.mjs` | PMS requests, discovery, timeouts, path validation, private authentication. |
| `tools/plex/catalog.mjs` | Music-section authorization, paging, search normalization, sanitized track identity. |
| `tools/plex/media.mjs` | Original-file/artwork resolution and bounded backpressure-aware transfer. |
| `tools/plex/server.mjs` | Import-safe HTTP server factory, exact public routes, CORS, concurrency and errors. |
| `tools/plex-server.mjs` | CLI entry point only; starts the adapter. |
| `tools/plex-probe.mjs` | Operator-only compatibility checks; sanitized output and no public route. |
| `tools/write-plex-public-config.mjs` | Emit the public endpoint config from one explicit nonsecret input. |
| `src/config/plex.json` | Committed disabled configuration; no private server URL. |
| `src/net/PlexSource.js` | Public API client; converts a selected track into a File and source metadata. |
| `src/audio/AudioSelection.js` | Testable selection tickets and shared cancellation. |
| `src/audio/SourceMetadata.js` | Normalize source identity and merge it with tag-derived identity. |
| `src/ui/PlexLibraryPanel.js` | Catalog/search/dialog state and rendering, independent of audio internals. |
| `test/helpers/plex-fixtures.mjs` | Fake PMS, synthetic audio, hostile and malformed fixtures. |
| `test/plex-client.mjs`, `test/plex-server.mjs`, `test/plex-source.mjs` | Private-client, public-adapter and browser-client contracts. |
| `test/audio-selection.mjs`, `test/source-metadata.mjs` | Lifecycle and identity behavior. |
| `test/plex-public-config.mjs` | Disabled defaults and secret-free staging configuration. |
| `tools/plex-smoke.mjs` | Real-browser end-to-end fixture and regression checks. |
| `.env.plex.example`, `docs/plex-integration.md` | Private setup template and operating instructions. |

## 3. Deployment design

```text
Browser: existing static Midio site
        |
        | HTTPS; no Plex token or visitor sign-in
        v
Public TLS reverse proxy / suitable tunnel
        |
        | only the dedicated adapter listener
        v
Node Plex adapter: 127.0.0.1:8787 on the home PC
        |
        | private authenticated request
        v
Plex Media Server: configured private origin
```

Prior project context places PMS on the owner's Windows computer at `http://127.0.0.1:32400`. Treat that as the deployment starting point and verify it. Do not assume a public adapter hostname, TLS ingress, or usable token already exists.

The static site's GitHub Pages deployment stays in place. The adapter must run separately. Public availability requires the home computer, PMS, adapter, and HTTPS ingress to remain running.

Private `.env.plex` configuration:

```dotenv
MIDIO_PLEX_ENABLED=false
PLEX_BASE_URL=http://127.0.0.1:32400
PLEX_TOKEN=
PLEX_MUSIC_SECTION_IDS=
PLEX_CLIENT_IDENTIFIER=
PLEX_HOST=127.0.0.1
PLEX_PORT=8787
PLEX_ALLOWED_ORIGINS=https://supermaudio.com,http://127.0.0.1:8080
```

`MIDIO_PLEX_ENABLED=true` requires a token, stable adapter client identifier, and a nonempty section allowlist. Startup must verify those sections are music. Do not interpret an empty allowlist as “all sections.” When intentionally disabled, `/status` reports disabled and media/catalog routes return a typed 503.

Use a PMS access token suitable for the selected server, held in a private environment file. The setup documentation should describe operator-only token provisioning using Plex's documented authentication flow. Never request that the owner paste a token into a GitHub issue or a public chat artifact. Do not describe an owner token as intrinsically read-only; the adapter's route and section rules provide this restriction.

Public configuration has exactly this schema:

```json
{"version":1,"apiBase":""}
```

An empty `apiBase` disables the frontend entry. A configured value is the absolute HTTPS base of the adapter including `/api/plex/v1`; HTTP is accepted only for loopback development. It is public information. The staging input is `MIDIO_PLEX_PUBLIC_API_BASE`, supplied through GitHub Actions `vars`, never by injecting `PLEX_TOKEN` into the site.

For local development, a separate command may write `src/config/plex.json` from the same public input. Committed defaults remain disabled. For production, the staging script writes the generated config only into `_site/src/config/plex.json` after copying source files.

Configure restart-on-failure/autostart on Windows, a private working directory for `.env.plex`, bounded logs, and graceful shutdown. The public ingress must point only to port 8787, not PMS port 32400, the development server, or a general file server. Validate its file-transfer limits before selecting it; no particular ingress vendor is required.

## 4. Public API contract

Prefix: `/api/plex/v1`. No browser-supplied upstream URL, PMS path, token, or arbitrary Plex query parameter is accepted.

| Method and route | Contract |
| --- | --- |
| `GET /status` | `{enabled, available, access:"public-read-only", capabilities, limits}`. No account info, host, token, raw error, or server version. |
| `GET /libraries` | Approved music sections only: `{items:[{id,title}]}`. |
| `GET /items` | Parameters: `libraryId`, `kind=artist|album|track`, optional `parentId`, `offset=0`, `limit=50`. Returns `{items,offset,nextOffset,total}`. `total` may be null when unknown. |
| `GET /search` | Parameters: `libraryId`, `q`, `limit=20`. Returns `{artists,albums,tracks,truncated}`. Search is grouped suggestions; do not pretend Plex hub search provides exhaustive offset pagination. |
| `GET /tracks/:id` | Fresh normalized track metadata and a media revision; missing or unauthorized item returns 404. |
| `GET /tracks/:id/audio?revision=...` | Complete original audio for one approved track. Stale revision returns 409 before sending audio. |
| `HEAD /tracks/:id/audio?revision=...` | The same validation and metadata headers, without retrieving/streaming the file body. |
| `GET /artwork/:id` | Artwork resolved privately from an authorized artist/album/track. Missing artwork returns 404. |
| `OPTIONS` on known routes | Validated CORS preflight only. |

Reject other methods on known routes with 405, unknown routes with 404, and malformed inputs with 400. Do not create a generic proxy endpoint.

**Input rules:** decimal Plex IDs kept as strings; offset must be a nonnegative safe integer; browse limit 1–100; search limit 1–50; trimmed query length 2–200 characters. Reject duplicate, unknown, and prototype-like query parameters. Build upstream queries with `URLSearchParams`, never string concatenation of raw input.

**Browse behavior:** root artist, album and track lists are paged. An artist parent yields albums; an album parent yields tracks. Validate the parent belongs to the selected allowed section and has the correct type. Order album tracks by disc then track number, with a stable ID tie-break. Deduplicate page boundaries by ID and signal uncertain totals honestly.

**Search behavior:** use the discovered PMS search feature, normally `/hubs/search`, and a selected-library context. Independently filter results by allowed section and music type; a section hint is not an authorization boundary. Entries without enough membership information must be verified before publication or omitted. Do not recursively fetch the entire library to answer each keystroke. A truncated result shows “Refine your search for more results”; complete browsing remains available.

**Public identity:** a catalog item carries a stable `id` scoped to a nonsecret hash of the PMS identity plus its rating key. URLs take the validated rating key; the browser's stored/UI IDs include the namespace. If the backend changes to a different PMS, the namespace changes.

Track JSON shape:

```js
{
  id, ratingKey, libraryId, title, artist, album, albumArtist,
  durationMs, discNumber, trackNumber,
  revision, fileName, container, audioCodec, sizeBytes,
  artworkPath, // adapter-relative route, or null
  loadability: { allowed: true } // or { allowed: false, reason: string }
}
```

Unknown numeric metadata is `null`, not zero masquerading as a real value. `fileName` is a safe synthetic basename with the actual container extension. Do not include `Part.file`, absolute disk paths, PMS keys, Plex URLs, or an account/server object. Do not return arbitrary upstream metadata verbatim.

`revision` is an opaque hash of the chosen media/part identity, changestamp and size. It detects stale catalog selections; it is not a substitute for Midio's decoded-audio fingerprint.

Error shape: `{error:{code,message,retryable}}`. Map upstream authorization failure to `LIBRARY_UNAVAILABLE`/503 for visitors and a redacted operator diagnostic; a file download disallowed by PMS becomes `MEDIA_UNAVAILABLE`, not a request that visitors sign in. Use 413 for size/duration policy rejection, 415 for an unsupported media shape, 429 for capacity, 502 for malformed upstream data, and 504 for a timeout. Once a streamed response has started, terminate it on failure instead of appending JSON to audio.

## 5. Private PMS and transfer rules

Use JSON responses and private authentication headers. Discover the local library provider using `/media/providers`; keep only its content, metadata and search capabilities. Validate discovered keys as rigorously as media keys. The current official PMS documentation provides section listings, section items, metadata/children, search and media-part retrieval; Task 1 captures the actual server's response shapes rather than assuming all PMS versions match.

For full original-file retrieval, resolve the media part from fresh authorized track metadata and use the documented download mode (`download=1`). Honor a download-permission failure; do not bypass it. Do not depend on a streaming session's implicit bandwidth decision.

Before any catalog, audio, or artwork response, establish music-section membership. For direct item requests, a caller's `libraryId` cannot establish permission. Fetch and check the item. Recheck immediately before audio retrieval, even when the browser obtained the row from a prior authorized listing.

The initial media policy accepts an available, complete, single-part audio representation. When several eligible representations exist, choose deterministically using stable media/part IDs; do not choose by incidental response order. Mark multipart-only or unavailable items unsupported. Never send just the first part of a multipart recording as if it were the whole track.

`resolvePlexKey(key)` must reject userinfo, unexpected protocols, a different origin, path traversal after decoding, control characters, and keys outside the capability/media families in use. Token-bearing upstream requests use `redirect: 'manual'`; v1 refuses redirects instead of risking a credential-bearing follow. Public responses never redirect to PMS.

Media proxying must use stream backpressure rather than buffering the whole recording in Node. Enforce the encoded-file cap against both the declared length and actual received bytes. Abort upstream work when the downstream request is cancelled or the adapter shuts down. Reject empty, truncated, non-audio, or unexpected partial bodies. Prefer correct original MIME/container metadata; do not trust an HTML error carrying HTTP 200.

Full-file GET is the v1 browser contract. Do not implement range-based playback in this release. Ignore a client `Range` header and return a complete 200 response with `Accept-Ranges: none`; never forward the range upstream. The client fetch does not send Range. This avoids accidentally decoding a partial file or introducing unused seek-streaming machinery.

Defaults, defined once in backend configuration and injected with smaller values in tests:

- Metadata response cap: 4 MiB. Artwork cap: 4 MiB. Maximum page: 100 items.
- Metadata/artwork header-and-body deadline: 15 seconds. Media inactivity deadline: 45 seconds, rearmed as bytes progress. Media absolute transfer ceiling: 15 minutes.
- At most 8 simultaneous upstream metadata/artwork requests and 4 audio transfers. Excess requests receive 429 and `Retry-After: 5`; no unbounded pending queue.
- Metadata cache: at most 100 entries, at most 16 MiB combined, 30-second TTL. Coalesce identical reads without one cancelled subscriber cancelling other subscribers. Do not persist audio or artwork to disk in v1.

Use exact configured browser origins, `Vary: Origin`, GET/HEAD/OPTIONS only, no credentialed CORS, and `Cross-Origin-Resource-Policy: cross-origin` on public media/artwork. Browser requests use `credentials: 'omit'`. Origins without permission get no allow-origin header. Nonbrowser clients can still access the public API; CORS is not an authentication or anti-download mechanism.

Use `Cache-Control: no-store` for status, errors, catalog and audio in v1; artwork may have a short bounded cache lifetime. Strip upstream cookies, authentication challenges, locations and other nonessential headers. Public access intentionally allows retrieval of approved recordings; do not claim playback-only download prevention.

## 6. Frontend and playback contracts

### `PlexSource`

```js
new PlexSource({ apiBase, fetchImpl = fetch })
status({ signal })
listLibraries({ signal })
listItems({ libraryId, kind, parentId = null, offset = 0, limit = 50, signal })
search({ libraryId, query, limit = 20, signal })
getTrack(ratingKey, { signal })
loadTrack(ratingKey, { signal, onProgress })
// -> Promise<{ file: File, sourceMetadata: SourceMetadata }>
```

`loadTrack` fetches current metadata, rejects known resource-limit violations, and uses `fetchAudioAsFile` for the adapter audio URL. It may refresh and retry once after a 409 revision change, only while the same selection is current. It must not repeat arbitrary failed downloads automatically.

Extend `fetchAudioAsFile` with optional `onProgress({receivedBytes,totalBytes})`, `fetchImpl`, `credentials`, and `requireAudioContentType` options. Pass the injected fetch implementation through the existing private request helper as well. Existing defaults remain compatible. Attach an optional numeric `status` to HTTP `UrlAudioError`s so the Plex client can classify 409/429 without parsing error-message text. Wire progress through body reads and retain cancellation/stall protection throughout them.

### Shared selection ownership

```js
const selections = createAudioSelection();
const ticket = selections.begin('plex');
// ticket: { id, source, signal }
selections.isCurrent(ticket); // boolean
selections.cancel();
```

`begin` aborts the preceding pending ticket synchronously. Claim a ticket before the first await for an actual file/folder-track/URL/Plex selection. Route all audio ingress through the same ownership rule. Catalog navigation and search use their own request cancellation and do not claim playback.

Extend the existing handoff to `handleFiles(files, { selection, sourceMetadata } = {})`, and propagate that context to `loadAudioFiles`. Ordinary drop/picker calls create a selection; a remote handoff uses its existing ticket and never claims a newer ticket on arrival. Invalid or cancelled handoffs are no-ops.

Keep `loadGen` and the existing decode/analysis AbortController checks. Link ticket cancellation to existing pending work and guard every asynchronous commit, world start, progress write, and metadata write. `backToTitle` cancels pending selection. Audio decoding itself may finish after cancellation; its result must be discarded. Do not abort another selection from an older operation's `finally` block.

At every source change, clear stale local-folder bookkeeping. Only an actual local-library track may call `musicLibrary.notePlayed`. Plex playback must not accidentally increment a previously selected local track's counter or write back to Plex.

### Source metadata

```js
// Public, normalized data only
SourceMetadata = {
  provider: 'plex', id, revision,
  title, artist, album, albumArtist, durationMs, artworkUrl
};

normalizeSourceMetadata(value) // -> SourceMetadata | null
mergeSourceIdentity({ sourceMetadata, tagIdentity, durationSec })
// -> identity compatible with the existing title/artist/album lookup path
```

Nonempty Plex identity fields take precedence over filename guesses; tag data fills absent fields. The decoded duration is authoritative. Apply display/source identity even when lyric lookup is disabled. Keep it in a distinct `sourceTrack` field/context and feed the merged identity into lyric lookup when that feature is enabled.

Do not overwrite `data.songIdentity`: that object carries Midio's visual identity, seed and profile. Do not let a cached bundle's previous source metadata override the currently selected track. Keep analysis-cache keys based on decoded audio and the existing analysis settings. Preserve opening-first analysis and the full-analysis adoption/export checks.

### Panel behavior

`PlexLibraryPanel` consumes `PlexSource` and callbacks `onSelectTrack(ratingKey)` and `onUnlockAudio()`. It never imports the audio engine or stores private credentials.

Use a native dialog consistent with the existing library panel. Provide search, library selector when needed, Artists/Albums/Tracks navigation, breadcrumbs, paged Show more, retry/cancel controls, and text progress during a download. Search debounce is 250 ms; cancel the previous query and discard stale responses. Limit appended result DOM to a bounded page window or reuse the existing list's batching pattern; do not render the whole library at once.

Use `createElement`/`textContent` for every remote label. Artwork URLs must resolve only against the configured public adapter and approved artwork routes. Lazy-load artwork; failure never blocks music.

Call audio unlock synchronously from both pointer and keyboard activation before network work begins. Preserve focus trapping/restoration and Escape-to-close. Search keystrokes must not trigger global music shortcuts.

When config is absent/disabled, do not show a broken primary control or wait for Plex at startup. When the configured service is offline, show “Plex library unavailable” with Retry and retain Browse files/URL loading. Once a file is fully loaded, losing the adapter must not stop that song.

## 7. Task sequence and acceptance checks

For each task: add a failing behavioral test, run that test and observe the expected failure, implement the smallest change, rerun the targeted tests, and commit the completed unit. Exact file responsibilities and interfaces above are the contract between tasks. Tests must perform behavior, not just search source strings.

### Task 1 — Establish the private client and compatibility fixtures

**Files:** `tools/plex/config.mjs`, `tools/plex/client.mjs`, `tools/plex-probe.mjs`, `.env.plex.example`, `test/helpers/plex-fixtures.mjs`, `test/plex-client.mjs`, `package.json`, `.gitignore`.

**Consumes:** Private environment variables from Section 3.

**Produces:** `readPlexConfig(env) -> config`; `createPlexClient(config, {fetchImpl, now}) -> client` with `discover({signal})`, `getJson(key, {query, signal})`, and `openBody(key, {query, signal})`. `openBody` returns a Response under a caller-managed transfer deadline. All three methods enforce private token/header/origin rules.

- [ ] Record the execution HEAD and read `AGENTS.md`, existing loader symbols and deployment scripts. Do not edit unrelated visualizer code.
- [ ] Create a fake PMS using an ephemeral loopback port and synthetic responses for approved music, forbidden video, forbidden second music section, artist, album and tracks. Generate a short stereo WAV in memory; commit no copyrighted recording.
- [ ] Add tests named `disabled-config-needs-no-secret`, `enabled-config-requires-section-allowlist`, `token-only-in-upstream-header`, `rejects-cross-origin-provider-key`, `rejects-token-bearing-redirect`, `metadata-body-timeout`, and `rejects-oversized-json`. Assert rejected origins receive zero requests.
- [ ] Run `node --test test/plex-client.mjs` and observe failure before the implementation.
- [ ] Implement config/client, including stable client identifier, startup music-section verification, JSON parsing and redacted errors. Add `.env.plex` to ignore rules; keep `.env.plex.example` safe to publish.
- [ ] Implement `npm run plex:probe` as an operator-only command reading `.env.plex`. Probe discovery, selected music section, one artist/album/track, artwork, and original-file download eligibility. Never print a token, complete PMS URL with secrets, raw response, or file path. Save only a redacted compatibility summary when requested.
- [ ] When the live environment is accessible, capture sanitized response shapes and verify actual installed formats. Otherwise use the official-contract fixtures and mark live verification pending; continue all remaining implementation tasks.
- [ ] Rerun the targeted test and commit: `feat: add private Plex client and compatibility probe`.

### Task 2 — Implement the anonymous catalog boundary

**Files:** `tools/plex/catalog.mjs`, `tools/plex/server.mjs`, `tools/plex-server.mjs`, `test/plex-server.mjs`, `package.json`.

**Consumes:** Task 1 client/config.

**Produces:** `createPlexCatalog(client, config)` with `libraries({signal})`, `items(params)`, `search(params)`, `track(ratingKey,{signal,fresh})`, and `authorizedItem(ratingKey,{signal,fresh})`; `createPlexServer({config,client}) -> http.Server`. The catalog normalizes public objects; private media descriptors never pass directly to response serialization.

- [ ] Add tests `anonymous-catalog-without-cookies`, `music-sections-only`, `guessed-foreign-rating-key-is-404`, `parent-type-and-section-checked`, `search-context-does-not-grant-access`, `paging-cannot-skip-duplicate-titles`, `disc-order-is-stable`, `unknown-fields-never-serialized`, `unsupported-methods-denied`, and `disabled-service-does-not-contact-PMS`.
- [ ] Run `node --test test/plex-server.mjs` and observe failure.
- [ ] Implement exact routes, query validation, sanitized public IDs, search groups, music-only authorization, 30-second bounded metadata cache and capacity limits. Use provider-derived keys; never proxy raw user query parameters.
- [ ] Cover missing optional metadata, empty libraries, Unicode/HTML labels, absent total count, malformed upstream JSON, PMS token failure and search result membership verification. A 404 caused by missing/unauthorized media must not disclose which one occurred.
- [ ] Add CORS tests for allowed/disallowed origins, OPTIONS on known/unknown routes, no credentials, and public nonbrowser requests. Confirm the service does not import or mount the Soulseek bridge.
- [ ] Add `plex:server` script using `node --env-file=.env.plex tools/plex-server.mjs`. Direct module import must not bind a port. Tests use the factory and ephemeral ports.
- [ ] Rerun `node --test test/plex-client.mjs test/plex-server.mjs`; commit: `feat: expose anonymous read-only Plex music catalog`.

### Task 3 — Deliver complete audio and artwork safely

**Files:** `tools/plex/media.mjs`, `tools/plex/catalog.mjs`, `tools/plex/server.mjs`, `test/plex-server.mjs`, fixture helper.

**Consumes:** `authorizedItem(...,{fresh:true})`, private client `openBody`, limits from `src/audio/loadLimits.js`.

**Produces:** `createPlexMedia({client,catalog,config})` with `sendAudio(req,res,{ratingKey,revision})` and `sendArtwork(req,res,{ratingKey})`; both settle only after transfer completion or cancellation. The catalog's `track` response exposes the deterministic media revision/loadability.

- [ ] Add `original-bytes-arrive-unchanged`, `audio-rechecks-library-membership`, `stale-revision-is-409`, `multipart-only-track-is-not-truncated`, `range-request-returns-full-200`, `head-has-no-audio-body`, `over-limit-stream-is-aborted`, `stall-after-headers-times-out`, `disconnect-cancels-upstream`, `capacity-is-released-after-every-exit`, and `artwork-cannot-become-an-arbitrary-proxy`.
- [ ] Use deliberately small injected limits and deadlines; do not allocate hundreds of megabytes to test the cap. Assert full delivered fixture bytes and explicit socket/abort cleanup.
- [ ] Run `node --test test/plex-server.mjs` and observe failures in the new cases.
- [ ] Implement original-file download mode, deterministic single-part selection, MIME validation, stream backpressure, actual-byte limits, no-range contract, bounded artwork and header stripping. Check `Content-Length` against completed transfer length where available.
- [ ] Test normal end, empty body, HTTP 200 HTML error, mid-body disconnect, 403/503/509 upstream failures, shutdown, and repeated requests after capacity errors. No partial failure may append a JSON error to audio bytes.
- [ ] Rerun targeted tests; commit: `feat: proxy bounded Plex audio and artwork`.

### Task 4 — Add the public browser source and metadata utilities

**Files:** `src/net/PlexSource.js`, `src/net/UrlAudioSource.js`, `src/audio/SourceMetadata.js`, `test/plex-source.mjs`, `test/source-metadata.mjs`, existing URL-source tests where applicable.

**Consumes:** Section 4 public API and existing `fetchAudioAsFile`.

**Produces:** `PlexSource`, `normalizeSourceMetadata`, `mergeSourceIdentity`, and backward-compatible download options from Section 6.

- [ ] Add `track-becomes-one-file-with-correct-extension`, `browser-requests-omit-credentials`, `progress-counts-received-bytes`, `bad-audio-content-type-is-rejected`, `revision-refresh-retries-only-once`, `retry-obeys-cancel`, `metadata-is-not-a-Plex-url`, and `limits-apply-without-content-length`.
- [ ] For identity, assert `mergeSourceIdentity` prefers a Plex title over a filename guess, preserves a known tag artist when Plex lacks one, uses decoded duration, rejects unsafe artwork URLs through PlexSource, and carries duplicate-title tracks as distinct IDs.
- [ ] Run `node --test test/plex-source.mjs test/source-metadata.mjs` before implementation and observe failure.
- [ ] Implement the source and utility functions. Keep `UrlAudioSource` default credentials/content-type behavior unchanged for existing callers. Only the Plex path requests the stricter options.
- [ ] Rerun targeted tests and `npm test` to detect URL helper regressions; commit: `feat: add Plex browser source and explicit track metadata`.

### Task 5 — Connect the source to one cancellation-safe audio pipeline

**Files:** `src/audio/AudioSelection.js`, `src/main.js`, `test/audio-selection.mjs`, `test/source-metadata.mjs`.

**Consumes:** `PlexSource.loadTrack`, normalized `SourceMetadata`, existing boot/load/analysis functions.

**Produces:** `createAudioSelection`, the context-aware `handleFiles`/`loadAudioFiles` handoff, and merged display/lyric identity without altering visual identity or cache semantics.

- [ ] Unit-test ticket ownership: begin A, begin B, assert A is aborted and only B is current; cancel B, assert neither is current; stale cleanup must not cancel C.
- [ ] Add coordinator integration tests with promise barriers and injected fetch/decode/commit callbacks for slow Plex A followed by local B, local pending A followed by Plex B, URL A followed by Plex B, Plex A followed by URL B, Plex A followed by Plex B, and cancellation during each phase. Assert only the current ticket can commit. The actual main.js/browser versions of these scenarios are required in Task 6 once the UI exists.
- [ ] Run `node --test test/audio-selection.mjs test/source-metadata.mjs` and observe failure before wiring.
- [ ] Thread tickets and source metadata through ingress before the first await. Preserve existing load generation/analysis cancellation protections and current source behavior. Do not rewrite the audio engine or renderer.
- [ ] Feed metadata into display and optional lyric lookup independently. Test lyrics disabled, cache restored from a previous source, metadata changed with identical PCM, and file replaced under the same rating key. Different decoded fingerprints must not reuse an old analysis bundle.
- [ ] Preserve opening-first analysis and prevent export while full analysis is pending. Assert a Plex load cannot call the local-library play-count path with a stale local track.
- [ ] Rerun selection/identity tests and URL smoke checks; commit: `feat: load Plex tracks through the existing audio lifecycle`.

### Task 6 — Build the public library UI

**Files:** `src/ui/PlexLibraryPanel.js`, `index.html`, `src/ui/style.css`, `src/config/plex.json`, narrow `src/main.js` wiring, `tools/plex-smoke.mjs`, `package.json`.

**Consumes:** `PlexSource` and `onSelectTrack`/`onUnlockAudio` callbacks. Public config loading is finalized in Task 7.

**Produces:** An optional title-screen entry, playback Music action, accessible catalog dialog, and clear load/unavailable states.

- [ ] Add `test:plex: node tools/plex-smoke.mjs`. Its initial harness starts fixture PMS, adapter and app servers on ephemeral ports, intercepts only the public config response to enable the test endpoint, and always cleans up. Support `--case ui` and `--case selection`; no arguments runs every implemented case.
- [ ] Add browser tests for clean-browser anonymous browsing, artist→album→track navigation, paged browsing, grouped search, out-of-order search replies, keyboard activation, cancellation, focus return, malicious labels, missing artwork, and backend unavailability. Add the actual main.js selection races enumerated in Task 5; assert identity, active audio buffer and eventual world belong to the winning selection.
- [ ] Run `npm run test:plex -- --case ui` after adding the script/harness and observe failure before UI implementation.
- [ ] Commit the disabled `src/config/plex.json` default and implement optional config loading in main.js. Implement the panel with 250 ms search debounce, separate catalog cancellation, synchronous audio unlock, scoped styles and a real progress/cancel state. No placeholder “Connect Plex” login flow.
- [ ] Verify no catalog request happens when the config is disabled, no file chooser is required for Plex playback, and opening/closing the panel leaves current playback alone. A retry must remain tied to the currently selected track.
- [ ] Capture the new UI at desktop size and 800×480. Inspect overflow, touch targets, scroll areas, focus and whether a user can recover from every error. Store captures under `.smoke/` only.
- [ ] Run UI and selection smoke cases; commit: `feat: add anonymous Plex library browser`.

### Task 7 — Wire staging and prove the full release path

**Files:** `src/config/plex.json`, `tools/write-plex-public-config.mjs`, `tools/stage-site.mjs`, `.github/workflows/static.yml`, `test/plex-public-config.mjs`, `tools/plex-smoke.mjs`, `package.json`, `docs/plex-integration.md`, `Readme.md`.

**Consumes:** Working adapter/source/panel and existing staged-site workflow.

**Produces:** Deployable public config, tested release artifact, private operator setup, rollback procedure, and accurate evidence report.

- [ ] Add `writePlexPublicConfig(outputFile,{apiBase}) -> Promise<void>` with exact schema validation. Test disabled default, HTTPS public URL, loopback development URL, and rejection of embedded credentials, token query strings, fragments, private-LAN HTTP and unrelated config keys.
- [ ] Add a canary secret to test process env and assert it appears nowhere in generated config or staged-site content. Verify `.env.plex`, `tools/plex`, raw fixtures, logs and private PMS addresses are absent from `_site`.
- [ ] Run `node --test test/plex-public-config.mjs` and observe failure before staging changes.
- [ ] Generate production config only in `_site`; pass `MIDIO_PLEX_PUBLIC_API_BASE: ${{ vars.MIDIO_PLEX_PUBLIC_API_BASE }}` to the Pages staging step. Preserve existing checks. A missing variable builds a working local-file-only site.
- [ ] Extend the Task 6 smoke harness to test generated staged configuration as well as intercepted fixture configuration. Keep the all-cases default and the UI/selection filters; test cleanup after browser/server errors.
- [ ] Add a full fixture run: select a track anonymously, verify decoded audio time advances, reach normal Alpine playback, pause/resume, seek, replay, and export after full analysis. Verify exactly one audible playback path and zero Plex writeback requests. Repeat with IndexedDB unavailable and with the adapter disconnected after the download completes.
- [ ] Compare the same synthetic recording loaded locally and through Plex under the same seed, settings and timestamps. Verify the same fingerprint/analysis identity and inspect rendered/audio evidence using `docs/visual-evaluation-loop.md` when the pipeline change affects musical presentation. Do not accept screenshots alone as audio-sync proof.
- [ ] Run the verification commands below and record actual outcomes, including pre-existing failures. Do not suppress unrelated test failures or describe unrun hardware tests as passed.
- [ ] On the owner's authorized deployment environment, configure the private token/sections, verify `plex:probe`, bring up the dedicated adapter and HTTPS ingress, and test from outside the home LAN using a clean browser. Publish the nonsecret endpoint config only when the endpoint is operational.
- [ ] Document original-format limitations, resource limits, home-PC uptime, token replacement, logs, and rollback. Disable the backend first with `MIDIO_PLEX_ENABLED=false` and restart, then clear the public endpoint variable/redeploy. Local uploads remain operational.
- [ ] Commit: `feat: deploy and verify Plex library integration`; produce a handoff report with source changes, test results, evidence links, and any specific remaining deployment inputs. Do not claim live integration is verified solely from mock tests.

### Execution ownership

Use one integration owner for `src/main.js`, `index.html`, `package.json` and staging/CI. After Task 1 fixes the contracts and fixtures, the private adapter work in Tasks 2–3 and the browser-source work in Task 4 can proceed independently. Complete Task 5 before Task 6, then perform Task 7 as an integrated release verification. Parallel workers must not independently refactor the loader or redefine the public API.

## 8. Verification commands

Run from the repository root with Node 24. The new smoke harness owns its fixture servers. Existing smoke commands may require the normal app server; use their documented arguments and keep logs in `.smoke/`.

```sh
npm ci
node --test test/plex-client.mjs test/plex-server.mjs test/plex-source.mjs
node --test test/audio-selection.mjs test/source-metadata.mjs test/plex-public-config.mjs
npm test
npm run lint
npm run test:plex
npm run stage:site
```

Against a running normal or staged app, also run existing bootstrap, URL-load, and relevant export/car checks. The current Pages workflow demonstrates bootstrap invocation with the base URL:

```sh
npm run test:bootstrap -- http://127.0.0.1:8080
npm run test:smoke -- http://127.0.0.1:8080
npm run test:urlload
```

For musical/rendered evidence, read the repository's exact workflow before using its flags; capture a baseline with:

```sh
npm run visual:eval -- --out .smoke/plex-baseline
```

Then use the identical manifest for the candidate and comparison. Keep evidence out of Git history. For the real library, test one representative MP3, FLAC and M4A when present, one non-ASCII title, an album with multiple discs, one near-limit track, and a format the browser rejects. Record actual browser and PMS versions privately in the operator report.

## 9. Definition of done

An anonymous visitor on the public HTTPS site can find an approved library track, obtain a complete original recording, and play the normal Midio experience without a Plex account or file picker. Metadata, audio and visuals remain associated with the same current selection. A subsequent local/URL/Plex selection always wins over older pending work.

The published artifact and network trace contain no Plex credentials, private origin, raw filesystem paths or administrative capability. Guessed IDs and hostile keys cannot escape the music allowlist. Transfers remain bounded and cancellation releases their resources.

Local uploads, URL loading, stored local libraries, current default-world behavior, cache invalidation, lyrics preference, replay and export retain their expected behavior. Outages and unsupported tracks are recoverable. The report distinguishes fixture/browser verification from actual remote-server and head-unit verification.

## 10. Follow-on work, deliberately separate

After v1 is working, implement read-only Plex playlists and a proper sequential queue as a separate feature. A queue must submit one recording at a time, own next/previous/cancel behavior, respect the analysis/end-of-performance lifecycle, and avoid treating an album as stems. Investigate complete-file transcoding only against actual unsupported formats and target browsers. Live synchronization with Plexamp would require its own timing/transport design and acceptance tests.

## Source references

Repository references are pinned to the inspected snapshot; implementation tasks and numeric adapter defaults above are design decisions, not claims that these features already exist.

- Repository: https://github.com/aepler315/Midio-5/tree/aa52fe6027bdf839fe06fc64150d487dd87e01f8
- Workflow: https://github.com/aepler315/Midio-5/blob/aa52fe6027bdf839fe06fc64150d487dd87e01f8/AGENTS.md
- Loader: https://github.com/aepler315/Midio-5/blob/aa52fe6027bdf839fe06fc64150d487dd87e01f8/src/main.js
- Existing file-fetch source: https://github.com/aepler315/Midio-5/blob/aa52fe6027bdf839fe06fc64150d487dd87e01f8/src/net/UrlAudioSource.js
- Audio limits: https://github.com/aepler315/Midio-5/blob/aa52fe6027bdf839fe06fc64150d487dd87e01f8/src/audio/loadLimits.js
- Local development server: https://github.com/aepler315/Midio-5/blob/aa52fe6027bdf839fe06fc64150d487dd87e01f8/tools/serve.js
- Staging: https://github.com/aepler315/Midio-5/blob/aa52fe6027bdf839fe06fc64150d487dd87e01f8/tools/stage-site.mjs
- Pages workflow: https://github.com/aepler315/Midio-5/blob/aa52fe6027bdf839fe06fc64150d487dd87e01f8/.github/workflows/static.yml
- Official PMS API and authentication documentation: https://developer.plex.tv/pms/
- Plexamp's PMS relationship: https://www.plex.tv/plexamp/
- Complete-file decoding requirement: https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData
