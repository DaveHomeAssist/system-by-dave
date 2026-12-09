# Follow the Picture film

Source for the 18-second silent loop at the top of the AV by Dave homepage
(`av-home/follow-the-picture.mp4`, `av-home/follow-the-picture-phone.mp4` and
the poster `av-home/follow-the-picture.jpg`). A performer is framed by a
virtual P240 at FMP, the ATEM takes Camera 4 to Program, and a Barco projects
the same picture at WST.

The film is a deterministic three.js r184 scene: `window.filmFrame(t)` draws the
frame for time `t` (seconds, wrapping at 18), so any frame rate loops seamlessly.
This directory is application source; `apps/**` is not published to Pages.

## Files

- `stage.html`, `stage.mjs` — the render stage. Query parameters: `crop=desktop|phone`,
  `scale` (output scale over the 960×1000 / 720×662 layout), `feedScale` (camera-feed
  buffer scale, defaults to `scale`), `captions=1` (restores the FMP/ATEM/WST chapter
  cards; the homepage cut is captions-clean).
- `render.cjs` — headless Chromium (SwiftShader) frame renderer writing lossless PNGs.
- `encode.sh` — H.264 delivery encode (deband, BT.709, faststart) and the poster.
- `prepare.sh` — copies three.js from `node_modules`, the GLTF addons from
  `ProjectorThrow/vendor`, the ATEM and Barco models from Equipment Lab and the WST
  room from `wst/stage/room.glb`, then derives `input/wst-preview.glb` with
  `prepare-room.py` and checks `inputs.sha256`. Those copies are git-ignored.
- `vendor/fmp.mjs`, `vendor/performer.mjs` — pinned esbuild bundles of
  `apps/fmp-camera-sim` render modules (entries in `vendor/*-entry.ts`), kept as
  released on December 4, 2026 so the scene does not drift with simulator changes.
- `performer-hd.mjs` — the presenter (replaces `vendor/performer.mjs` in the film): sculpted
  head, fingers, cloth maps, and `createGait()`, which turns the stage path into planted
  footfalls (heel strike, foot flat, toe-off) solved with two-bone leg IK; a whole number
  of gait cycles per loop keeps the film seamless.
- `scene-upgrade.mjs` — the December 8 look pass: animated LED wall with cabinet seams
  and pixel lattice plus RectAreaLight spill, glossy black deck reflecting the wall,
  folded velour upstage and WST house drapes, overhead truss with fixtures and haze
  beams, key/rim spots with shadows, PBR room materials and wood planks at WST, studio
  environment reflections on the ATEM and Barco, and a light bloom pass.
- `vendor/meshopt-simplifier.mjs` (meshoptimizer 1.3, MIT) and `vendor/wst-visibility.mjs`.

## Render the homepage cuts

```sh
npm ci
sh apps/follow-the-picture-film/prepare.sh
cd apps/follow-the-picture-film
# On a shared box, hold the browser lock only while rendering.
flock -w 1200 /tmp/mixmash-browser-ci.lock sh -c '
  node render.cjs --crop desktop --scale 2 --fps 30 --out frames/desktop &
  node render.cjs --crop phone   --scale 2 --fps 30 --out frames/phone; wait'
sh encode.sh frames/desktop frames/phone out
cp out/* ../../av-home/
```

Then bump the `?v=` on the `#heroFilm` poster, `data-src` and `data-compact-src`
in `av-home/index.html`. Quick checks: `node render.cjs --crop desktop --times 2,6.25,13`
renders just those instants. The 2× desktop render takes about 2.7 s per frame on
SwiftShader.

Current delivery (desktop CRF 26, phone CRF 26): desktop 1440×1500, phone 1080×994 (both rendered with `--scale 1.5`), 30 fps, 540 frames, 18.000 s, H.264 High Level 4.2.
