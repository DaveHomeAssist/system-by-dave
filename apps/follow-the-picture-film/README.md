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
- `arena-upgrade.mjs` — the December 9 FMP amphitheatre rebuild: instanced seats (cushion
  and frame meshes on the venue's seat placements, with colour variation), aisle handrails,
  step lights and nosings, roof girders and downlights raycast onto the pavilion roof, a
  stage truss with fixtures and haze, IMAG screens showing the programme feed, and PBR
  materials in place of the simulator's Lambert ones.
- Motion blur and depth of field (`window.filmFrameBlurred(t, fps)` in `stage.mjs`): a
  180° shutter integrated by averaging sub-frames in linear light. Block matching between
  the two shutter ends measures on-screen motion and sets the sub-frame count (spacing
  ≤ 3.5 px, 2–12 samples); during the opening push-in (`pushAt`) the PTZ lens is sampled
  across a 0.18 m entrance pupil with focus on the presenter. `render.cjs --no-blur`
  renders single pinhole frames for quick checks. While the feed only plays in a small
  window (1.75–8.4 s) it renders at half resolution.
- `vendor/meshopt-simplifier.mjs` (meshoptimizer 1.3, MIT) and `vendor/wst-visibility.mjs`.

## Render the homepage cuts

```sh
npm ci
sh apps/follow-the-picture-film/prepare.sh
cd apps/follow-the-picture-film
# On a shared box, hold the browser lock only while rendering.
flock -w 1200 /tmp/mixmash-browser-ci.lock sh -c '
  node render.cjs --crop desktop --scale 1.5 --fps 30 --out frames/desktop &
  node render.cjs --crop phone   --scale 1.5 --fps 30 --out frames/phone; wait'
sh encode.sh frames/desktop frames/phone out
cp out/* ../../av-home/
```

Then bump the `?v=` on the `#heroFilm` poster, `data-src` and `data-compact-src`
in `av-home/index.html`. Quick checks: `node render.cjs --crop desktop --times 2,6.25,13`
renders just those instants (add `--no-blur` for speed). With motion blur, the 1.5×
desktop render averages about 12 s per frame on SwiftShader (about 30 s during the
full-frame push-in, 3–5 s on still frames).

Current delivery (desktop CRF 26, phone CRF 26): desktop 1440×1500, phone 1080×994 (both rendered with `--scale 1.5`), 30 fps, 540 frames, 18.000 s, H.264 High Level 4.2.
