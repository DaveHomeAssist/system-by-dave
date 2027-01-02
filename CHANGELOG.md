# Changelog

## January 2, 2027. Field Note 067

Why does the 7 have teeth? Compare the same racing freeze with both fields visible and with one field retained. Change field order and motion to see which moment survives.

## January 1, 2027. PJLink keeps its power reading when a connection drops

If a PJLink projector answers the power query and the connection then drops, Projector Control now keeps that power value and any detail already received, and marks the rest unavailable until the next poll. Before, the whole reading was thrown away and the projector showed as offline. Panasonic projectors still move to their control port when PJLink drops, as before. Tested on stand-in projectors only. The relay at the venue has not been updated.

## January 1, 2027. Field Note 066

Nice blueberry. Test a red and blue channel swap with a strawberry, three color patches and a gray ramp.

## December 29, 2026. Field Note 065

Two feeds. Dead mono. Trace a missing vocal on the mono bus using two active input meters, polarity, trim and delay.

## December 29, 2026. The Philly prototype, old cover removed

The prototype at `/thephilly/` no longer names or shows the first special edition. Its cover slot shows The Philly logo, as thephilly.com does.

## December 29, 2026. Cross-Pollinate board shapes

December 27 has a new open garden, and the boards with four offset arms are no longer offered, including the November 28 challenge and Sunday night's board. Saved letters stay on the device.

## December 29, 2026. Cross-Pollinate's missed Monday

If you were served Monday's garden on Sunday evening, Monday now opens a puzzle you have not seen, and your Sunday board stays in the date picker. A game left open loads the new day when you come back to it.

## December 28, 2026. House Video front door on housevideo.app

housevideo.app/ now shows the House Video front door instead of forwarding to /fmp/. FMP Video Operations, its reference pages and the camera simulator stay on housevideo.app at their current paths, so FMP sign-in is unchanged; the move to fmp.housevideo.app waits for the FMP auth check. The front door points FMP users to /fmp/ and the preshow walk to walk.housevideo.app, and its contact is avbydave@gmail.com.

## December 28, 2026. Field Note 064

Who outlined LIVE? Compare the same airshow frame under two alpha interpretations and check a drawn outline before sending the file back to graphics.

## December 28, 2026. Portable garden backups

Open the Cross-Pollinate date picker to download a private progress file or add missing games from a backup. The file leaves out solve sharing credentials. Existing games stay in place. Short phone screens keep the opening clue and date tip visible without narrowing the garden. Tap a clue to open a larger reading view.

## December 28, 2026. Cross-Pollinate save recovery

The garden now recovers pending letters and wildcard moves when tabs close offline. A stale tab checks for newer progress before editing a saved puzzle.

## December 28, 2026. Cross-Pollinate on short phones

Short phone screens show the garden, the clue and the keys together with larger clue numbers. Home, Tools, help and the theme button are in the Clues view there.

## December 27, 2026. Cross-Pollinate phone review fixes

The December 28 to January 1 gardens use open diagonal grids, the puzzle changes at your own midnight and large system text no longer pushes letters out of their squares. A board you already started keeps its shape and your letters.

## December 27, 2026. Seven new Cross-Pollinate gardens

A new 11×11 puzzle opens each day through January 2 UTC. Use Open first grid in the date picker to return to earlier progress.

## December 27, 2026. Field Note 063

Sharp line. Blurry ball. Adjust shutter angle, recording rate and ball speed in a tennis replay. Switch off brightness matching to see how a shorter exposure affects the picture.

## December 26, 2026. Field Note 062

Who stole ten minutes? Compare the source clock with the lobby screen. Adjust the TV and the incoming feed separately to find out which one cut off the leading digit.

## December 24, 2026. Field Note 061

“Cam 2, you’re soft.” Are you sure? Compare the same eye on two NDI monitors before asking the operator to change focus. Switch Low Bandwidth independently and check the microphone grille at the same magnification.

## December 23, 2026. Projector Control becomes a shared component

The projector drivers, control engine and operator panel inside Projctl are now a component other venue apps can use, in `apps/shared/projector-control/`. It works with any number of zones, or none, in any time zone. A six-projector example runs on the simulator. Projctl now runs on the engine and panel, with its screens, rig files, cue addresses and API replies unchanged. Schedules, temperature, health reports and the all-four power run stay in Projctl. The relay at the venue has not been updated.

## December 23, 2026. Field Note 060

Who put a stripe on the whale? Try each projector’s edge blend in the reader, check the join on gray and switch to the grid to spot a shifted picture. The new story card shows what changes when both edges fade.

## December 22, 2026. Field Note 059

Did you hear the clap before the sticks touched? Step through an ATEM Mini sync check. Change the picture lag, Mic 1 delay and frame rate. The slate and waveform show when the clap lands. The story card compares the recorded frames before and after adding three frames of delay. The mirror now uses the blog’s canonical URL and share image so the two exporters produce the same release receipt. Only the canonical blog belongs in a sitemap. The mirror keeps its full metadata checks.

## December 22, 2026. systembydave.com audit fixes

The home page's "Open the console" button and the Tools page cards for Throwline, OnTrack, Teleprompter, Gear Reference, Video and PixelForge, plus its footer console link, now link straight to avbydave.com, and the Back Focus card links straight to housevideo.app/backfocus/. Before, each went through a systembydave.com page that only says it has moved. Those forwarding pages are unchanged. The leftover "Pen detected" console message is gone from Ballpark Scorecard. On touch screens, Scorecard's guided-play chips are at least 36 by 36 pixels with 12 pixel labels, and its in-app back link is 32 pixels tall; NoteForge's mobile bar buttons are 44 by 44 pixels, set in the systembydave shell so the next NoteForge sync keeps them. The privacy policy no longer says every typeface is self-hosted: it now says most are, and names the pages that load Google Fonts.

## December 21, 2026. Field Note 058

Why is the moon an egg? Change the pixel aspect of a widescreen playback loop and watch the moon go round. Compare the 1440 and 1920 versions on a 16:9 monitor and see how Stretch can hide a playback error. The story card shows both shapes at the same height.

## December 20, 2026. Field Note 057

Why is the forecast coming through his jacket? Adjust OBS Chroma Key Similarity on a simulated weather shot. Compare the camera, matte and program as the jacket returns, then try a dimmer green screen. The illustrated card shows the same shot before and after.

## December 18, 2026. Field Note 056

Why is the logo backwards? Compare the playback feed with the view from the house. Change the projector position, Projection setting and input orientation to isolate a mirrored title.

## December 18, 2026. Vite moved to 6.4.6 for a critical security fix

A critical advisory published for Vite (GHSA-p4f5-76q4-ffq7, remote code execution through a dev server exposed on the network) covers every version below 6.4.6. The dependency audit gate failed on it, which stopped the Pages deploy for 20a31b1. Vite is a build-time dev dependency; this moves it from 6.4.5 to the patched 6.4.6 with no other changes. The audit gate, its tests, the Vite file-access check and the AV workbook build pass locally.

## December 18, 2026. Live smoke check reads the Umami ID from the shared loader

The post-publish smoke check (`scripts/launch/smoke_live_domain.mjs`) now looks for the Umami website ID in `/js/sbd-umami.js`, where it has lived since December 14, instead of `demos/config.js`, which no longer reads it. While `analytics.umamiWebsiteId` in `scripts/launch/smoke-live.json` is null the analytics check is still skipped. Once the systembydave.com website ID exists, paste it into both files.

## December 15, 2026. AV by Dave source removed from system-by-dave

AV by Dave now builds and publishes avbydave.com from its own repository, DaveHomeAssist/avbydave. In system-by-dave, #741 froze the 115 systembydave.com pages that forward to avbydave.com, so they no longer depend on the AV by Dave source. #742 then removed that source: 956 files of AV by Dave pages, assets, console apps and the scripts and tests that only checked them, plus the AV-only deploy jobs (av-video, equipment-lab, panels, retained and retained-consoles), four AV-only workflows and 68 npm scripts. The staged systembydave.com, housevideo.app and walk outputs did not change, and the 115 forwarding pages are byte-identical to before.

This follow-up removes the Rehearsal Capture copies that were held until AV by Dave had its own: apps/rehearsal-capture/, scripts/build_rehearsal_capture.mjs, rehearsal-capture/index.html, run-review/index.html, av-home/rehearsal-example.zip and scripts/rehearsal_saved_data.test.mjs, with the rehearsal build and saved-data checks that only covered them. systembydave.com/rehearsal-capture/ and systembydave.com/run-review/ still forward to avbydave.com. The engineering-daily blog source, its generator and history checks, and the AV search sync script stay for now, so the Field Notes publisher can still publish here until it moves to the avbydave repository. ProjectorThrow stays because Projctl and WST read its source.

## December 15, 2026. Field Note 055

The AV by Dave calendar now opens a rolling shutter demonstration for December 15. Change the shutter, light pulse rate or sensor scan time and watch the bands across a dancer and the wall behind her. The story card compares half a light cycle with a full cycle at 120 Hz.

## December 15, 2026. AV by Dave 404 theme, data transfer keys and console description

The avbydave.com not-found page now follows the theme saved on the home page: white or light shows light, black or dark shows dark, and system follows the device setting. Its theme button's aria-pressed now reads true while the light appearance is on. The avbydave.com data transfer now carries the show-site preference (av.showSite.v1) and the Rail preferences (sbd.rail.v1 and sbd.rail.sections.v1). The AV console description now says bare /av/ reopens your last workspace, which is what it does; the behaviour is unchanged.

## December 15, 2026. Console department order

Show Control now leads the default Rail, All apps and panel chooser. Video replaces AV Video. Saved pins, routes and show documents keep their existing identities.

## December 15, 2026. Collapsible AV console sections

Each Rail and All apps heading now opens and closes its own group. Matching groups share a preference in this browser. Customize can expand or collapse all groups. The current group stays marked when closed.

## December 14, 2026. AV by Dave stickers

Added avbydave.com/stickers/: twelve AV by Dave die-cut stickers in the layout of erosynmusic.com/stickers/, each with its name, print size and PNG and SVG downloads, plus a zip of the whole pack. The four QR stickers open avbydave.com. The page is indexable and listed in the avbydave.com sitemap, and a quiet Stickers link sits beside Search AV by Dave on the home page's Tools section. systembydave.com/stickers/ redirects to avbydave.com/stickers/.

## December 14, 2026. Umami analytics on every systembydave.com page

Dave asked for Umami on every systembydave.com page, not only the demos. When the site is staged for GitHub Pages, `scripts/stamp_umami.mjs` now adds the shared loader `/js/sbd-umami.js` to all 65 public systembydave.com pages and allows `https://cloud.umami.is` in their `script-src` and `https://cloud.umami.is` and `https://gateway.umami.is` in their `connect-src`. Pages staged for avbydave.com, housevideo.app and the other domain mirrors, redirect stubs, and the noindex Projctl console are not changed. The Umami website ID is set in one place, `js/sbd-umami.js`; it stays empty until Dave supplies the systembydave.com ID, and while it is empty no Umami script is added. The demos use the same loader instead of loading Umami from `demos/config.js`. The privacy policy now says Umami is used across systembydave.com for site visit stats.

## December 14, 2026. Umami analytics restored on the AV by Dave demos

The AV by Dave demos (systembydave.com/demos/, frame-sync.html and fault-finding.html) allow `https://cloud.umami.is` again in their content security policy, in both `script-src` and `connect-src`, as they did before October 30, 2026. `connect-src` also allows `https://gateway.umami.is`, because the current Umami Cloud script sends visit data there. The privacy policy's "Cookies and Analytics" section now says the site uses Umami, a web analytics service hosted by Umami Cloud at cloud.umami.is, for site visit stats, and no longer says the site does not send link click counts to an analytics service. The Umami website ID in `demos/config.js` stays empty because no systembydave.com website ID was ever committed, so the demos load the Umami script only once an ID is added.

## December 14, 2026. AV by Dave Field Notes

Retired the first 53 editions and their 106 direct card downloads from both sites and AV search. Field Notes opens with a concert title at two color sampling settings. Change the output, ink, stroke width or position and compare the letters against a white control. The calendar and standalone Signal Lab stay available. Both publishing paths check that the card folder exactly matches the new collection.

## December 11, 2026. Field Kit, Console Guide, AV Search and Show Timer fit the screen

The remaining AV by Dave pages that scrolled now fit one screen at desktop, phone, landscape phone and 32:9 ultrawide. The eight Field Kit pages, the three Console Guide pages and AV Search open as tabbed readers, one subject per tab, with a light/dark button in the header; the dark palette now has its own link colour so links pass contrast. Calculators keep inputs and results on one screen, and the console table, desk specs, protocol matrix and search results scroll inside their own region. Show Timer keeps the transport on top and moves setup, adjustments and shortcuts into tabs. On a landscape phone the homepage console section drops its intro line so it fits.

## December 11, 2026. AV by Dave homepage fits the screen

The avbydave.com homepage no longer scrolls inside any view at desktop, phone, landscape phone or 32:9 ultrawide. Selected tools splits into three tabs (Throwline, PixelForge and Rehearsal Capture, More), with arrow-key navigation, so each tool fits one screen; on phones the search and directory links move into More. The hero film and the console walkthrough now size to the available height, so the ultrawide hero no longer pushes the headline off screen. Short screens hide secondary Throwline copy, and print shows every view. The homepage adds ProfessionalService structured data. Copy cleanup: the 34 retired sheet stubs read "is now in AV by Dave", OnTrack, Teleprompter and the Epson sheet drop em dashes, and the AV Calculator no-script fallback loses a broken link.

## December 10, 2026. Throwline study entry

Open either set mark from the AV by Dave Tools comparison to see it live in Throwline’s front view. Shared projections open directly to the scene. Quick Start remains available from the header and still opens on the first visit to a new workspace.

## December 9, 2026. Follow the Picture, polish pass

Three upgrades to the AV by Dave homepage film. Every frame now has real motion blur: several sub-frame renders across a 180° shutter are averaged in linear light, with the sample count set per frame from the measured on-screen motion (2 for still frames, up to 12 for fast camera moves and the walking presenter). The film opens on a push-in: the PTZ eases from the full figure to a medium close-up of the presenter around the loop seam, holds while the feed is full frame, then eases back out to the original path by 2.6 s, so the loop is still seamless. During the push the lens has physically based depth of field, sampled across the aperture and focused on the presenter, so the LED wall behind falls into soft bokeh. The rest of the film stays sharp. The FMP amphitheatre in the P240 and arena shots is rebuilt to match the theatre: 6,134 instanced upholstered seats with frames and arms, stepped tiers with aisles, handrails, step lights and nosings, roof girders with downlights, a lighting truss with fixtures and haze, IMAG screens carrying the programme feed, and PBR materials throughout. The frozen programme picture on the WST screen is now always the 9.78 s frame, so partial renders match a full pass. Desktop 1440 × 1500 and phone 1080 × 994, 30 fps, H.264 High Level 4.2, same delivery as before.

## December 8, 2026. Follow the Picture, performer pass

The presenter in the AV by Dave homepage film walks and reads more naturally. Footfalls are now planted on the floor along the same path and timing: each step lands on the heel, rolls through and pushes off the toe, with leg IK, so the feet no longer slide. Steps lengthen with walking speed, ten gait cycles fit the 18-second loop exactly so it still loops seamlessly, and the walk adds pelvis rotation, drop and sway, counter-rotating shoulders, arms swinging opposite the legs with the forearm trailing, a bob that is lowest at heel strike, a slight forward lean, a steadied head, breathing and a swinging shirt hem. The figure has a sculpted head with brow ridge, eye sockets, nose, cheekbones, lips and chin, eyes with irises and lids, eyebrows, ears and a shaped hairline, plus curled fingers, a collar stand and collar points, double sleeve rolls, an open brass buckle with belt loops, a headset cable to a beltpack, welted shoes on shaped soles, and woven and twill cloth roughness. Desktop 1440 × 1500 and phone 1080 × 994, 30 fps, H.264 High Level 4.2, same delivery as the scene upgrade.

## December 8, 2026. Follow the Picture, scene upgrade

Upgraded the modelling of the AV by Dave homepage film, not just its resolution. The presenter is now a jointed figure with a face, hair, headset, collared shirt, belt, trousers and shoes. The LED wall animates with cabinet seams, a pixel lattice and light spill onto a glossy black deck that reflects it. The upstage is folded black velour, with overhead truss, fixtures, haze beams and key and rim spots that cast shadows. The WST theatre gains red house drapes, wood-plank staging and PBR room materials, and the ATEM and Barco pick up studio reflections, with a light bloom over the whole frame. Timing, framing and the 18-second loop are unchanged. Desktop is now 1440 × 1500 (5.6 MB) and phone 1080 × 994 (2.8 MB), both 30 fps, H.264 High Level 4.2 (desktop uses 4 reference frames to fit the level's decoder buffer). Source is `apps/follow-the-picture-film/`; before and after frames are in `evidence/scene-before-after.png` of the working notes.

## December 8, 2026. Follow the Picture, 1920-wide re-render

Re-rendered the AV by Dave homepage film from its three.js source, now kept in `apps/follow-the-picture-film/`. The desktop cut is 1920 × 2000 and the phone cut is 1080 × 994 (rendered at 1440 × 1324 and downsampled), both at 30 fps over the same captions-clean 18-second loop, with a sharper LED wall texture and debanded gradients. Desktop 3.6 to 6.0 MB, phone 2.0 to 2.4 MB. The poster is the same multiview still at full resolution.

## December 8, 2026. Follow the Picture, cleaner encode

Re-encoded the homepage film's desktop and phone cuts from the live render with a gentler denoise, debanding, light sharpening and a slower H.264 pass. Same 18 seconds, frames and framing, with less blocking in the dark gradients and about 30% smaller files (desktop 5.1 to 3.6 MB, phone 2.9 to 2.0 MB). The poster is the same still frame, re-cut from the new encode.

## December 8, 2026. Learn, eleven more articles

Learn adds eleven sourced articles: reading SDI cable reach, an extender with no picture, the fiber camera chain, LED processors compared, projector throw and brightness, USB DMX interfaces, opto splitter and RDM faults, advancing a show, Video Assist menus, a SoundSwitch quick reference and SmartFade menus. Each is in the console's Learn group and available offline.

## December 7, 2026. Throwline showcase

The AV by Dave Tools page leads with a Stage 3D projection study. Front views
show what changes between an 18 ft set mark and a 22 ft set mark for the same
16 × 9 ft screen. Open the manual example in Stage 3D or go to the calculator.

## December 6, 2026. AV search

The homepage links to a searchable directory of public tools, equipment models, field guides and Daily editions. Search results open the matching page, model or lesson. Thirteen Field Kit calculators can share their numeric and enumerated inputs. Opening a result link preserves the recipient’s saved unit preference.

## December 6, 2026. Learn

avbydave.com/learn/ is a free library of sourced AV articles: HDMI to SDI conversion, connecting a PTZ camera, unicast and multicast on a lighting network, and guest laptops on a show network. Each article shows its sources and an accuracy log, links the console tools and Field Kit references it explains, and is searchable from the console. The console's Learn group opens it first. Pages are generated from `data/kb/` and gated by `npm run verify:kb` (`docs/kb-contract.md`).

## December 6, 2026. Equipment release provenance

The Equipment Lab receipt identifies the original owner manifest and the revision that actually supplied the expanded catalog. Four generated gear sheets now name their neutral producer.

## December 6, 2026. AV glossary

Tap or focus a term in a Field Kit tool or the Daily reader to see its definition. The Daily selects terms from the current edition, and closing a definition preserves reading position.

## December 6, 2026. Show-site mode

The console menu now offers a low-light, large-type display and a count of saved offline files. Crews can recheck missing files before leaving a connection. An interrupted update retains the previous generation when it contains an affected tool.

## December 6, 2026. Equipment catalog expansion

Throwline adds two Epson zoom lenses with three verified picture shapes each. The LED cabinet planner adds four ROE Carbon variants. The Lighting Console Spec Guide now links to searchable audio desk and video switcher specifications.

## December 6, 2026. AV field references

Six Field Kit references cover HDR and chroma, gain structure, connector identification, wireless coordination, intercom and rigging terminology. The reference page includes six original connector diagrams and a US/UK scan and coordination exercise.

## December 6, 2026. Signal troubleshooting

The cable-swap game links to six new audio, network and LED cases. Field Kit practice includes three HDMI handshakes, a signal-tracing guide for audio and an LED wall artifact tree.

## December 6, 2026. Distro and lighting planning

The Field Kit compares single-phase and three-phase wye demand and generator running capacity. Beam diameter uses the shared distance preference. The fixture counter assigns complete footprints and displays DMX, sACN and Art-Net addresses.

## December 6, 2026. Crew practice and CTS cards

- The Ballroom keynote template opens a five-part first-gig exercise. Seven crew roles lead to a working tool and a downloadable practice handoff. Eight original study cards map to the four AVIXA CTS duties.

## December 6, 2026. Network and optical budgets

- The Field Kit now budgets Dante, AES67 and NDI traffic on one uplink, tests per-port and switch-wide PoE limits, and checks fiber loss, reserve and receiver overload. The AV-over-IP guide separates discovery, forwarding and clock symptoms.

## December 6, 2026. Rehearsal notes and field fixes

- Rehearsal Capture can record photos, observations and review marks without MIDI, reopen a saved run and export a portable copy. The Field Kit adds two anonymized field notes with a reader tip address.

## December 6, 2026. Audience viewing and camera geometry

- Compare catalog LED pitches with the nearest viewer, estimate the detail a back-row viewer can read, and calculate camera shot width. The tools accept metric, decimal feet, and fractional feet and inches.

## December 6, 2026. One-page tech rider

- Show Ops can print selected audio inputs, a StagePlotter layout and production needs together. The preview checks that the selections fit on one US Letter page at actual size.

## December 6, 2026. Broadcast sample and gig checklists

- Show Ops now includes a studio broadcast alongside the esports final. Build a phase checklist for any of the six gig types, track its tasks in the existing show, and open a printable copy of the selected phase. Generate and download advance questions by gig and topic.

## December 6, 2026. Timecode and frame counting

- Add or subtract a frame count or timecode interval, check a signed frame index and convert the interval to milliseconds. The field card explains fractional rates, drop-frame labels and 2:3 pulldown. The Three Clocks demo lets operators change genlock, LTC and audio word clock independently.

## December 6, 2026. Video bandwidth fit

- Compare active-picture bandwidth with HDMI TMDS, single-link SDI, ST 2110-20 and NDI transport profiles. Each result gives its assumptions and source. SDI results link to the cable reach table. The connector capability sheet covers HDMI, DisplayPort, USB-C and Thunderbolt ports, cables, and optional features. The console and bandwidth checker link directly to the existing frame-rate conversion demo in Daily edition 043.

## December 6, 2026. Projection brightness and 3D handoff

- Quick Throw calculates projected fL and nits, source lumens for a brightness or measured-contrast target, and a manual-geometry link to Throwline. The operator summary includes the estimate. Older calculator field sets can still be imported and recalled.

## December 6, 2026. Signal field references

- The Field Kit page and console guide search now link to a free HDMI/HDBaseT extender diagnostic and Belden SDI reach table. The diagnostic separates direct HDMI, local loop-out, transport, and format failures. The table gives maker values in metres and feet and marks missing ratings.

## December 6, 2026. Equipment class field guide

- Browse PTZ cameras, 1U video switchers, audio stageboxes, LED cabinets and laser projectors in the standalone or console Equipment Lab. Each class has field checks. Verified catalog examples open through the existing equipment links.
- Cue Sheet uses a matched surface and text color for its page counters.

## December 6, 2026. Gig picker measurement units

- Choose metres, decimal feet or feet and inches from the show template picker or detailed Throwline planner. Stage 3D uses the same choice and retains its earlier saved preference. Linked and saved Throwline jobs keep their own units.
- Fresh Audio Delay and LED closest-viewer fields use the selected system. Existing calculator values and older field sets retain their original units.

## December 6, 2026. Accessible AV controls

- Navigation, Console Guide sources and Teleprompter controls expose their visible wording to voice and screen reader users. The calculator separates its controls button from the workspace tabs. The video patch list accepts keyboard focus for scrolling.
- Run `npm run test:av-accessibility` for the public tool registry and five additional entries in portrait, landscape and desktop Chromium. The check covers initial views under reduced motion. Manual assistive technology and interaction checks are tracked separately.

## December 6, 2026. Fictional show files by gig type

- The homepage and the console Project menu open the Show Ops template picker. Each of five gigs includes rooms, crew, tasks and three starter tools. Download a JSON file or review it using the existing Show Ops import confirmation. Save remains explicit.
- The console offline generation is `v20261206-gig-templates`.

## December 6, 2026. Public Rehearsal Capture appearance and saved settings

- The AV by Dave viewer uses neutral theme controls and carries the earlier photo layout and review theme forward. Saved cue notes retain their session keys. A browser regression uses two fictional runs with an overlapping cue ID.
- AV by Dave domain staging checks published filenames and text for named venues and employers, and checks the viewer for retired production identifiers outside its compatibility readers.

## December 6, 2026. Console rail titles stay on one line

- On the `/av/` console rail, item titles are 12px on the labeled desktop rail and stay on one line. A title that still does not fit uses an ellipsis, with the full name in the tooltip and the accessible name. Descriptions stay on the line under the title. The rail stays 224px wide, up to 260px.
- In the phone All apps sheet, card titles stay 14px on one line, with the same ellipsis fallback. Tap targets stay at least 44px. Label wording is unchanged.

## December 6, 2026. Three-panel views on a phone held sideways

- Decision PHONE-LANDSCAPE-1 is settled as option C (Dave, 2026-12-06). In the `/av/` console, on a screen under 500px tall and 720px to 1099px wide, a view of one or two panels stays side by side and a view of three or more shows one panel with the switcher under it. At 844 × 390 that panel's body is 780 × 167. It was 385 × 79 in the three-panel views that seven of the ten applications open on. The Shop, Lighting and Equipment Lab open on two panels and are unchanged at 385 × 212.
- Wherever the console shows one panel at a time, the switcher now also lists the panels in the view that the application's own list leaves out, named with their department (`Audio: Inputs`). A mixed view on a phone had Add panel as its only way to the other panels, and the blank Workspace showed an empty bar.
- Add panel is reachable again on short screens. With the first-visit card dismissed the header shares the strip's row, where the strip keeps 96px clear and the header's controls took 124px to 243px, so the palette toggle or Export show lay over Add panel on every screen under 500px tall and under 1100px wide. That row now holds the Menu button only. The palette, Export and Install are in the Menu on those screens.
- `scripts/probe_av_suite_shell.mjs` checks all three as a returning visitor at 844 × 390, 740 × 360 and 1024 × 480, the unchanged grid at 844 × 500, a three-department Workspace, and the top row at 667 × 375 and 320 × 256. Probes wait for the presentation through `shellMode` in `scripts/av-menu-journey.mjs`. The offline cache generation is `v20261206-landscape-switcher`.
- Sizes are emulated in Chromium. This is not checked on a physical phone.
## December 6, 2026. NoteForge audit follow-ups

- The NoteForge page fills the visible screen on phones: the shell integration style now uses `100dvh` (with a `100vh` fallback), so the bottom tab bar no longer sits under a collapsing browser toolbar. Re-synced from NoteForge 3990526; only `noteforge/index.html` and its provenance changed.
- The Tools card describes NoteForge with the same line the app uses: private, offline Markdown notes with linked pages, no account.
- The privacy policy has a NoteForge section: notes stay in the browser, remote images in notes load from their own servers, and the GitHub Pages copy keeps separate notes.

## December 6, 2026. Gear Library preview cards on one stage

- The 30 cards of entries that open in the 3D inspector are re-rendered on the inspector's stage, from the view it opens on, with the same background, lighting, tone mapping and contact shadow. Each rig card (R01 to R13) is framed on its own part and marks it, so the thirteen no longer look alike.
- `node scripts/equipment_lab_previews.mjs [id ...]` regenerates them and rewrites `equipment-lab/previews/manifest.json`. Cards for entries that open an existing viewer are unchanged.

## December 6, 2026. Gear Library inspector polish

- Every Equipment Lab model now opens on one shared stage (`apps/equipment-lab/src/stage.ts`): neutral tone mapping, a small room environment for metal and plastic, a warm key and cool fill, and a soft contact shadow under the footprint. It adds one draw call per model.
- Selecting a part no longer recolours a whole model. A selection that is the whole model is left in its own colours (C03 to C07), and one that covers most of it (a chassis) takes a soft tint.
- The picture shows a download progress bar, a Reset view button, a one-time hint for mouse or touch, and a Retry button when the 3D view fails. Arrow keys turn the focused model, + and - zoom, 0 or Home resets.
- The heading carries one size line per entry: the maker's published size and mass and the model's size, each labelled Confirmed, Likely or Unknown from its package definition.

## December 6, 2026. PlotForge landing and FMP labels

- PlotForge at `/plotforge.html` and `/plotforge/` now opens the lighting-plot landing page at plotforge-landing.vercel.app, not the beta app.
- The homepage film caption no longer sends visitors to the FMP-branded camera simulator. It opens the M/E 1 switcher demo on this site instead.
- Equipment Lab collection names, roles, viewer links and inspection notes no longer use FMP or venue wording. Catalog and package hashes were rebuilt; the integrity check still passes.

## December 6, 2026. Site review fixes

- The homepage film and its poster no longer carry the burned-in captions in the corner. The desk film, phone film and poster keep their size and encoding.
- Throwline names its default units by lane and a generic Projector label instead of personal and show-specific names.
- The console header on phones keeps the full AV by Dave name on one row. Install moves into Menu > Project beside Export, and Learn, Field Kit and Subscribe have 44 px targets.
- The console footer ends the offline status with a period.
- The homepage Tools view links to the M/E 1 switcher demo and the $12 Sync & Signal Field Kit.
- Rehearsal Capture is indexable, has a 1200 by 630 preview image, is listed in the avbydave.com sitemap, and its tabs, breadcrumbs and toast dismiss meet the 44 px target. The blog sitemap entry carries a last-modified date.
- Field Kit and its download page give in-text links a 44 px target.
- `av-suite.html?entry=toolbox` opens the empty workspace in the console.
- `avbydave.com/plotforge/`, `/signal-lab/`, `/thanks/` and `/tools.html` forward to the PlotForge handoff, the blog, the Field Kit download page and the AV tools directory.

## December 6, 2026. Equipment Lab on more phones held sideways

- The model inspector puts its picture beside the item list in a narrow, short panel, such as half of a 740 x 360
  screen in the AV console. The picture there is 184 x 182 px; it was 333 x 96 px.
- On a short screen from 480 px wide, the Equipment Lab page keeps its view strip on one row and the view tabs scroll.
  At 568 x 320 the picture is 295 x 124 px; a wrapped strip had left it 74 px.
- The browser probe checks both layouts. Sizes are emulated; no physical phone was checked.
- A WebKit smoke (`npm run test:equipment-lab-webkit`) opens the page and the console on emulated iPhones, upright and
  held sideways, weekly and on demand. Its first run passed 20 of 20.

## December 6, 2026. Follow the Picture projection reveal

- The 18-second AV by Dave homepage film pulls back sooner at WST to show the Barco, its beam, and the matte screen. The same Camera 4 picture carries through from the ATEM.

## December 5, 2026. Throwline Stage 3D makeover

- Give the projection scene a larger viewport, direct camera controls and a raster alignment pattern clipped to visible screen coverage. Keep the active set mark and optical stops in view and withhold the lens range when the calculation is blocked. Show the revised workspace on the homepage.

## December 4, 2026. Signal Flow bulk devices

- Add several units or duplicate an existing device with a name preview. New units start unpatched and keep existing device positions and connections intact.

## December 4, 2026. Signal Flow cable lanes

- Signal Flow gives feeds separate approaches to shared devices while preserving the patched inputs. The canvas and SVG export use the same routing.


## December 4, 2026. Rehearsal Capture sample archive

- Download the synthetic two-cue sample from the Rehearsal Capture welcome screen and open it with the existing archive picker.

## December 4, 2026. PixelForge public launcher

- The PixelForge launcher puts canvas presets and editor actions first and keeps its navigation in view on phones. Existing project files and return links work with the refreshed bundle.

## December 4, 2026. AV Resume full redesign (viewport-locked production dossier)

- Rebuilt `resume/av/index.html` from scratch as a `100dvh` viewport-locked editorial production dossier (WEB-1, WEB-2, WEB-3 compliant) using DM Serif Display, DM Sans, and JetBrains Mono in matching Studio Paper (light) and Broadcast Control Room (dark) themes.
- Replaced the long scrolling layout and pill-heavy hero with a persistent left dossier rail + 4-tab workspace (`Overview`, `Experience`, `Systems & Rigging`, `Credits & Certs`), a 3-column ultrawide command view at `≥ 1920px`, and a mobile bottom tab/action dock at `≤ 680px`.
- Preserved `#proof-rail` mobile touch-drag/snap behavior, keyboard roving-tabindex navigation, `ProfilePage` / `Person` JSON-LD, 100% WCAG AA contrast in both themes, and regenerated `resume/av/david-robertson-av-resume.pdf` as a crisp 1-page Letter PDF.

## December 4, 2026. Follow the Picture render quality

- Rerendered the 18-second homepage film at native resolution with antialiasing and a sharper Camera 4 feed. Both crops and the poster use the revised media.

## December 4, 2026. Follow the Picture homepage film

- Follow the Picture follows a performer in front of the FMP LED wall through a Camera 4 move, an ATEM take and a WST projection study. The AV by Dave homepage selects desktop or phone framing and links to the camera simulator.

## December 4, 2026. AV Resume layout, accessibility, and PDF sync

- Fixed `resume/av/index.html` desktop breadcrumb stacking so the top bar spans full width above the resume card instead of squeezing mid-width viewports, and docked the theme toggle cleanly without overlapping breadcrumb text.
- Moved the candidate name header (`<h1>`) to the top of DOM and visual flow on mobile (`≤ 680px`), hid `.mobile-action-bar` while hero CTAs are in view, centered `Download Resume PDF` by switching `.suggestion-badge` to `display: none`, and raised touch targets to `≥ 44px`.
- Raised light-mode WCAG AA contrast on primary CTAs (`6.49:1`), sidebar gold headings (`5.12:1`), and muted sidebar labels (`5.88:1`), tightened Profile/copy consistency, and added `ProfilePage` / `Person` JSON-LD.
- Updated Lansdowne Theater dates to `2025 — 2026` (IATSE Local 8 remains `2018 — PRESENT`) and regenerated `resume/av/david-robertson-av-resume.pdf` as a single clean letter page matching the HTML.

## December 4, 2026. Cross-Pollinate daily crossword clues

- Sharpened 18 clues across the December 4 to 6 UTC daily puzzles while preserving the grids, saved solves, and Replay.

## December 4, 2026. Tools directory card artwork upgrades

- Replaced 17 `tools.html` card artworks with unified `840×600` (7:5) WebP illustrations on `#0c141b` under `img/tools-illustrations/`, matching the main sprite atlas background.
- Added new 3D icons for Throwline (`img/tools-illustrations/throwline.webp`, keeping `img/throwline.webp` intact for homepage screenshots), Rehearsal Capture (removing its text-only card fallback), and Notion Skills.
- Harmonized the 9 existing standalone illustrations from `418×418` to native `840×600` and recentered 5 unique-atlas cards (`davai`, `tailscale-manual`, `ballpark-scorecard`, `noteforge`, `festival-atlas`) as standalone WebPs.

## December 3, 2026. AV tool showcase and Throwline Stage 3D

- The AV by Dave homepage features Throwline, PixelForge and Rehearsal Capture with screenshots and production uses. The home navigation directs visitors to the showcase, while the existing M/E demo link remains available.
- Throwline Stage 3D uses a cooler light and dark workspace palette, with more room for the scene on wide screens, clearer active controls and a distinct measurement HUD.

## December 3, 2026. AV by Dave homepage rebuild

- The AV by Dave homepage opens with a rendered BirdDog P240 equipment film and motion that respects the viewer’s reduced motion setting. The new layout gives production inquiries, AV tools, and the console walkthrough their own views. A separate M/E demo lets visitors preset two simulated sources and cut them to Program.

## December 3, 2026. Production portfolio and guided tool sample

- The studio introduces Dave and his production work, with a field photo and direct links to try the products. The profile opens with production experience, résumé, and contact actions.
- The AV by Dave homepage leads with production inquiries. In the existing console section, a two-cue Rehearsal Capture sample lets visitors compare frames and mark a cue for revision. The section also links to projection and frame-sync tools.
- The public reader announces one main landmark and identifies the section navigation for screen readers.

## December 3, 2026. Homepage buttons respond to clicks and taps

- Inactive reader panels stay searchable while clicks and taps reach the visible panel, including both homepage hero buttons.

## November 30, 2026. Field Kit tear-test note

- The download page says what the tear-test page shows: moving bars, a frame counter and a refresh-rate readout on any screen. The $12 price, Payment Link and download check are unchanged.

## November 30, 2026. Phone chips keep Home and AV by Dave in view

- On a phone the tool bar still collapses department links behind Tools, and Home and AV by Dave stay beside that button. The LED wall keeps its own bar.
- Home status chips, the Tools button and the small header and tag chips are at least 44px, stay on one line, and keep a visible focus ring at 320, 360 and 390px wide.

## November 30, 2026. Phone chrome, Field Kit checkout state, and scorecard import

- Teleprompter "Hide controls" and Show Timer Stage View hide the fixed tool bar, so a tap there no longer leaves the page. On a phone the bar is a Tools button instead of a four-link strip.
- The avbydave.com home header wraps Blog, Console, Throwline and PixelForge so PixelForge is not cut off on a phone.
- The Field Kit page shows the live $12 Buy link without JavaScript. The AV by Dave tools list marks Field Kit Live. Turning `checkoutOpen` off still closes the button.
- systembydave.com home and tools send AV and House Video links straight to avbydave.com and housevideo.app.
- A scorecard file can no longer run script from an imported note, total or lineup position.
- Form fields on a phone stay at least 16px, so iOS does not zoom the page on focus. Scorecard toolbar buttons are large enough to tap.
- The Field Kit page paints the open $12 checkout, and the download page says it is checking the link before it says the link is missing. The resume stays visible in print and without JavaScript. A saved theme is applied before the first paint on Equipment Lab, the demos, the blog and Notion Agents. PixelForge no longer greets every visitor by name.

## November 30, 2026. Input borders meet the 3:1 boundary

- Text fields, including the Lighting search, use a border of at least 3:1 against the field fill in every AV palette. The console’s dark search no longer reads as a black box.

## December 1, 2026. Projctl relay privacy test

- The Mac status relay test rejects full private IPv4 addresses instead of any `10.` or `192.` text. The loose pattern failed whenever a reply timestamp landed on second 10, such as `19:00:10.946Z`.

## November 30, 2026. Equipment Lab camera rig model

- R01–R13 open in the Equipment Lab inspector on one shared 3D rig. Selecting a row lights every part of that row. R01 opens on the camera body (45 parts). The other twelve rows open on their own main part. The model is not reloaded when the row changes.
- The package is 208,834 triangles, 1,609 meshes and 11.63 MB. The Khronos validator reports 0 errors and 0 warnings. Evidence shipped with the package is kept. Each card uses its own preview instead of the shared rig still.
- The rig joins the offline set. Cache generation is `v20261130-equipment-lab-r-family`.
- The full model loads at every width. It was not simplified.

- At 1440×900 in headless Chromium on SwiftShader, three cold loads of R01 reached a ready canvas in 1705 ms, 693 ms and 648 ms from navigation. The GLB transferred in 35 ms, 35 ms and 34 ms on the local server. At 390×844, three cold loads reached a ready canvas in 777 ms, 675 ms and 677 ms from navigation, and in 512 ms, 508 ms and 507 ms after Inspect. The GLB transferred in 26 ms, 33 ms and 39 ms. Over about 5 s of requestAnimationFrame samples, half orbiting and half idle, the median was 59.9 FPS and the 5th percentile was 59.5 FPS. The orbit contained one frame of 1833 ms, 2167 ms and 2117 ms; the other sampled frames were 17 ms.

## November 30, 2026. AV console rail at short window heights

- Show tools, Reference and Learn stay open when the window is 800px tall or shorter. The left rail scrolls to them instead of collapsing those groups into strips that cannot be opened. Taller windows keep the same rail.
- Resizing across that height rebuilds the rail and keeps its scroll position.

## November 30, 2026. Equipment Lab FMP standalone models

- F01–F04 open in the Equipment Lab inspector with a 3D canvas and a control or part list. F01 is the ATEM Television Studio HD8 ISO (227 controls). F02 is the ATEM Camera Control Panel (138). F03 is the BirdDog P240 (22 parts). F04 is the PTZOptics SuperJoy G1 (60 controls).
- Parts the source hides in its default view stay unmodelled: F02's two signal-path overlays, F03's two path overlays, and F04's seven rear connectors. F04's invisible click areas stay out of the model. F01 was not simplified: 51,122 triangles, 2.96 MB.
- Each card uses that package's preview. I01–I03 now keep the evidence stills that sit beside the camera packages.
- The four packages join the offline set. Cache generation is `v20261130-equipment-lab-f-family`.
- At 390×844 in headless Chromium on SwiftShader, a cold load of F01 reached a ready canvas in 791 ms from navigation, 492 ms after Inspect opened the viewer. The GLB transferred in 17 ms on the local server. Two more cold launches were 611 ms and 722 ms from navigation, with no console errors.

## 2026-10-30: OnTrack keyboard and responsive workspace

- Added first-focus workspace access, keyboard track opening, sortable column
  buttons, debrief selection buttons and focus restoration after note edits.
- Kept navigation within the viewport, moved mobile views to a bottom rail,
  grouped filters and data actions into disclosures, and expanded set/debrief
  panels on ultrawide screens.
- Added a visible light/dark control with light as OnTrack's fresh default,
  respecting the shared AV preference. Existing saved data and import/export
  shapes remain unchanged.
- Added a disposable browser regression for keyboard workflows, imports,
  notes, backup/reload, theme persistence and responsive containment.

## December 1, 2026. Equipment Lab after the library and model merges

- Rebuild the Equipment Lab bundle from merged source. The library-loading fix and the camera rig and console models both changed the built file, and the text merge declared one identifier twice, so the page threw on load.
- Repin `catalog.json` in the Equipment Lab manifest and provenance hash after both changes to the catalog landed.
- The Equipment Lab browser probe now expects native models for I01 (ETC Ion) and C03, which no longer show a still preview.

## November 30, 2026. avbydave.com demos redirect

- avbydave.com/demos/ is a noindex page that refreshes to the demos hub at systembydave.com/demos/. It is staged with the AV by Dave site and left out of that site's sitemap. Nothing is published from this change.

## November 30, 2026. Frame-sync delay caption

- The demos hub frame-sync card now cites the AJA FS4 spec sheet: about 2 frames at low frame rates and 4 frames at high frame rates.

## November 30, 2026. Equipment Lab camera rig and console models

- C01 and C03–C07 open in the Equipment Lab inspector with a 3D canvas and a part list. C01 is the Fujinon XA66 box lens (eight parts). C03–C07 are one part each: camera body, studio viewfinder, lens cradle, tripod and pan bars.
- I01, I02 and I03 open the same way with a control list: ETC Ion (119 controls), the Universal 2x20 wing (120) and SmartFade 1248 (81). Six rear SmartFade ports stay unmodelled.
- Each card uses that package's preview. C03–C07 no longer share the camera-rig still. I01 and I02 are no longer pending, and I03 uses its package preview.
- The nine packages join the offline set. Cache generation is `v20261201-pr676`.
- The packages are approximate and not qualified. C07 is drawn with two symmetric long pan bars. Cartoni's standard is one telescopic bar plus a short front handle. SmartFade keeps the source viewer's mesh count. The geometry is unchanged, pending Dave's decision.

## November 30, 2026. Equipment Lab library loading

- An entry without a native model shows its preview and an Open model viewer button that says it opens in a new tab.
- A deep link scrolls the selected card into the Equipment library list.
- I01 and I02 have previews. R01–R13 each use their own crop of the rig render, and the Godox TL60 preview is framed on the tube. Camera entries keep their existing previews.
- On a phone the Equipment Lab results scroll with the page.
- Offline cache generation is `v20261201-pr676`.

## November 30, 2026. Honest console offline status

- The console footer reports offline readiness only after a service worker controls the page, and says whether this browser will keep saved shows.
- Install appears when the browser offers it. Export, the application’s existing show file, sits beside Menu.

## November 30, 2026. Multiview and On Deck use the bus tally colours

- Multiview program and preview were #e65b4c and #4fb37c. The switcher bus uses the palette danger red and success green, which in the console’s dark theme are #f08d7d and #78c997. On Deck was the ink accent, #f2f0e9. Program and live tiles now use the program red, preview tiles and On Deck use the preview green, and On Hold uses the warning colour.

## November 30, 2026. Show Control setup from the calling desk

- On Deck’s “Open Setup to add cues” is a button and opens the Setup panel.

## November 30, 2026. AV by Dave teleprompter reader

- Add a noindex script reader at avbydave.com/teleprompter/. It loads the demo episode, scrolls white text on black with a reading line, and keeps a pasted script in this browser.
- The registry tool at teleprompter.html is unchanged, including its saved scripts.

## November 7, 2026: Source-facing EDID diagnostics

- Add validated raw EDID capture where macOS exposes it, base-block detailed timing readouts, browser-scoped comparison baselines and report export. Keep active output separate from advertised capabilities and withhold ambiguous output associations. Studio hardware acceptance remains pending.

## November 30, 2026. Self-hosted Ion viewer

- The Ion Workbench viewer, including the camera rig and SmartFade (`?gear=smartfade1248`), is published at `/equipment-lab/viewers/ion/` on avbydave.com.
- Equipment Lab, Box Lens, and the AV console gear panels open that same-origin viewer. The retired external host is no longer requested.

## November 30, 2026. Contact stays tappable on a phone

- The homepage Contact link stays visible at 390px, with a 44px target. Footer text and contact details are unchanged.

## November 30, 2026. Phone Apps sheet scrolls every tile

- The phone Apps sheet lists every tile in a scrolling sheet, with search on its own row. App names wrap on spaces, so AV Calculator no longer breaks mid-word.

## Projctl Power Live and Blind, November 19, 2026

The Power page leads with two all-four buttons, plain status and four lane readings. Show Lock switches the whole page to amber and makes both actions local previews. Power-page run plans and starts require an unlocked relay. Run progress stays on the Power tab.

## December 1, 2026. Public reader: scroll to turn pages

- The homepage, Notion overview, profile and demos reader now turns pages with the mouse wheel or trackpad, a swipe, or Page Down/Up and the arrow keys. Stepping past the end of a subject opens the next one; each step is a history entry.
- Subjects that fit on one page hide the Previous/Next bar.

## December 1, 2026. Engineering Daily probe after the month rollover

- The Engineering Daily browser probe waits up to 3 seconds for today's calendar cell to become visible after pressing Today. From December 1, Today changes the calendar month, which replays the GSAP cell reveal from `visibility:hidden`, so the immediate check failed on CI and blocked every Pages deploy. The page itself was unaffected.

## November 30, 2026. Teleprompter phone remote

- The Teleprompter remote can run on a phone or tablet on any network. When a relay is set, Remote opens a pairing dialog with a QR code, a six-character check code, Copy link, New code and the existing same-browser window. The phone gets a 256-bit token in the link fragment; the reader and phone join the relay room named by its SHA-256 digest.
- One message contract and two carriers (`js/teleprompter-remote.js`): the same-browser BroadcastChannel and storage bus, and a WebSocket relay carrier with backoff reconnect, a heartbeat, Connected/Reconnecting/Offline status, and a state resync after reconnect. Commands are never queued while offline.
- The relay is a Cloudflare Worker with one Durable Object per room (`apps/teleprompter-relay/`), sharing its rules with a local Node relay used by the tests. It is not deployed yet: `js/teleprompter-remote-config.js` leaves the relay URL empty, so the published page behaves as before.
- The phone remote fits a phone screen with no page scroll, hides the site navigation, follows the shared AV light or dark theme with its own toggle, and asks the reader again before showing Waiting.
- `npm run test:teleprompter-remote` and `npm run probe:teleprompter-remote` (a desktop reader and an iPhone remote through a local relay) run on pull requests and before each deploy.

## November 30, 2026. System by Dave studio refresh

- Give the homepage a studio introduction, direct AV by Dave navigation, product cards, and recent releases.
- Keep Tools search and category links while surfacing card descriptions, Throwline, and the early Rehearsal Capture viewer.
- Give the Notion overview dedicated agent and widget tabs, shared visual styles, and the saved light or dark preference.

## November 30, 2026. Offline guide icons and homepage tap target

- The ATEM HD8 ISO offline guide keeps its inline data icon. Root icon links resolved to `file:///favicon.svg` and were blocked by `img-src data: blob:`.
- The avbydave.com homepage Privacy link is at least 44px wide.

## November 30, 2026. Throwline Stage 3D link bar on wide screens

- On screens 961px and wider, the Stage 3D link bar keeps System by Dave, Planner and AV Suite together at the left with the offline status at the right, instead of spreading them across the full width. Phones and short screens are unchanged.

## November 30, 2026. Shared site favicons

- Publish `/favicon.ico`, `/favicon.svg` and `/apple-touch-icon.png` at the root of systembydave.com and the staged avbydave.com site. The artwork is the existing AV by Dave mark (`av-home/favicon.svg`).
- Public HTML pages link those three icons with root-absolute paths, including the blog source, so browsers stop requesting a missing `/favicon.ico`.

## November 30, 2026. Cross-Pollinate challenge clues

- Rewrote all 34 clues in the 11×11 challenge with double meanings and wordplay. Existing solves and replays carry forward.

## November 30, 2026. AV by Dave page polish

- avbydave.com tool pages that still said System by Dave in og:site_name now say AV by Dave, including the staged blog. systembydave.com-only pages are unchanged.
- The PlotForge handoff title is PlotForge | AV by Dave.
- Homepage footer links and the PlotForge header and action links are at least 44px tall.

## November 30, 2026. AV console first-visit card on phones

- On a short landscape screen the first-visit card sits below the overlaid header, so it no longer covers the title, menu or workspace switcher.
- On phone widths the card starts collapsed. "New to AV by Dave?" opens it, Hide closes it again, and Dismiss still remembers the visit.

## November 30, 2026. Rehearsal Capture phone header

- The published page no longer requests `catalog.json` or `source/config.json`.
- The phone header wraps the breadcrumb so it stays inside a 360px and 390px screen.
- Appearance events use `rehearsal-capture:themechange`. Earlier `wst.frozen.*` and `projctl.*` theme values are copied into rehearsal-capture keys on read.

## November 30, 2026. Public equipment labels

- The AV rail handoff that opens housevideo.app is labeled Video operations. Its id, destination and hidden All-apps treatment stay.
- Equipment catalog rows no longer name private repositories or Ion Workbench Site. Gear Reference no longer ships that internal copy check, the unused evidence chip, or a frame of housevideo.app. The check remains in `scripts/verify_gear_reference.js`.

## November 30, 2026. Ultra-wide reader centering

- On screens 2400px and wider, the homepage, profile and demos reader keeps one column, capped at 1320px and centered under the navigation. Short subjects no longer sit in the left half of the screen.

## November 30, 2026. Homepage visual refresh

- Give the homepage one colour per product line (AV green, Prompt Lab blue, Notion red) across card tops, tags, chips, stats and links, with a soft colour wash behind the hero. Copy is unchanged.
- Rule each section heading with a divider, set the approach as a tinted callout below its own divider, and give the footer a top rule in the reader.
- Fix three reader display faults: the Featured tab's first desktop page showed only its heading (now three cards on one page), "The approach" label rendered at heading size, and the dark chip fill showed in light mode.

## November 30, 2026. Matching Tools illustrations

- Use nine illustrations from Dave’s supplied sheet on the remaining Tools cards.

## November 30, 2026. Tools directory illustrations

- Restore original illustrated card artwork in the Tools directory. Cards with dedicated illustrations keep their own images.

## November 30, 2026. AV by Dave console walkthrough

- Add a short recording of Signal Flow and Lighting Fixtures in the same console workspace.

## November 30, 2026. AV by Dave tools and contact

- Group homepage tools by job and keep their descriptions readable on phones. Add direct links to published tools and Signal Lab, plus the AV directory.
- Keep one primary email action in Brief and fit all four site links in the phone header.

## November 28, 2026. Cross-Pollinate solve timer

- Cross-Pollinate now times each solve and shows it at the finish, as in "Garden complete in 6:42!". It counts active solving: a pause longer than a minute counts as one minute.
- A browser opened through a private player link also reports its solve times to a private endpoint. Everyone else sends nothing. Saved solves and replays are unchanged.

## November 28, 2026. AV résumé interaction feedback

- Keeps mobile résumé shortcuts stable, adds opt-in PDF suggestions and a contextual credits link, and gives controls and the mobile proof-card rail immediate feedback.

## November 28, 2026. AV résumé one page PDF

- Keeps David Robertson’s name within the sidebar on screen and in print. The US Letter PDF includes all résumé sections and omits the website prompts.

## November 28, 2026. Cross-Pollinate harder challenge grid

- Replaces the November 28 Cross-Pollinate challenge grid with a much harder one after the first was solved in under five minutes. It is 11 by 11 with 71 open squares and 34 clues, up from 41 and 18, with harder clues and fewer free letters.
- Same place: tap the date and choose **Open challenge grid**, or open `https://systembydave.com/puzzle/#challenge`. The scheduled puzzle and earlier solves are untouched.

## November 28, 2026. Cross-Pollinate installs as an app

- Cross-Pollinate can now be installed from the browser. In Chrome on Android, open the menu and choose **Install app** or **Add to Home screen** to get a home screen icon that opens the game full screen.
- The installed game reopens without a connection after its first visit. Page loads still check the network first, so new puzzles and fixes arrive as before. Saved solves and replays are unchanged.

## November 28, 2026. Cross-Pollinate challenge grid

- Adds a harder second Cross-Pollinate puzzle for November 28. Tap the date and choose **Open challenge grid**, or open `https://systembydave.com/puzzle/#challenge`. It has 41 open squares instead of 27, 18 clues, no three-letter answers and less direct clues.
- The scheduled November 28 puzzle stays the default. The challenge grid saves separately, so solves already started are untouched.

## November 28, 2026. Cross-Pollinate header at large phone text sizes

- Keeps the Cross-Pollinate title, date card and top bar fully on screen when a phone's system text size is enlarged. The title no longer cuts off at "Words in bloc", and the date card moves to its own row instead of running past the right edge.
- Normal-size text keeps the compact one-row header. Saved solves and replays are unchanged.

## November 27, 2026. Cross-Pollinate phone keyboard containment

- Keeps every in-game QWERTY key, including `P`, inside narrow portrait screens so a Galaxy Note 20 player can finish with the familiar controls and current saved solve.
- Contains the date card and Garden bed progress label. Browser checks cover 320, 375 and 412 CSS pixels with all 27 keys visible and clickable.

## November 27, 2026. AV console keyboard help

- Press `?` in the AV console to open keyboard shortcut help and `Escape` to close it. The offline cache refreshes to include the updated console shell.

## November 27, 2026. OnTrack keyboard navigation

- Added a first-focus skip link and keyboard navigation between Library, Sets, Debrief and Data, with a visible focus indicator and an announced selected tab.

## November 27, 2026. OnTrack and House Video out of All apps

- The console's All apps dialog no longer lists OnTrack or House Video / FMP. Both stay in the registry, can still be pinned from Customize, and keep their own links.
- Registry version is now `v20261127-all-apps-trim`, so the offline cache refreshes.

## November 27, 2026. Console polish
- All apps lists Rehearsal Capture once (under Show tools), shows each app's icon on its card, puts search in the top bar beside the title, and closes with an icon button like Add panel.
- A new panel from Add panel opens at half the workspace when there is room (then a quarter, then 4x4), so it is big enough to use and to split side by side.
- The console header says how many panels are open instead of "Empty workspace" once a panel is added.
- Signal Flow's empty card sits above the canvas controls instead of covering them, and the Signal Flow rail shortcut is left aligned like the other rail entries.
- The avbydave.com homepage keeps Blog, Console, Throwline and PixelForge in the header on tablets and phones (on their own row), and each Console department tile opens that department.
- Registry version `v20261127-console-polish` rolls the offline cache.

## November 27, 2026. Envision cross device workspace

- The private Studio shows the route from the current computer through Dominic to Walter, with project-source and image-runner states in one keyboard-accessible panel.
- Envision Studio 1.1.0 for Mac can keep chosen projects and their selected artwork in a private, read-only offline cache. Cached projects remain visible when Dominic is unavailable and refresh after reconnection.

## November 27, 2026. Console white gaffer palette and light toggle
- The AV by Dave console uses the white gaffer look in all four palettes: black, paint pen white and aluminum gray from the AV by Dave tokens (Gaffer dark, Call Sheet light). The AV badge, primary buttons, selected rail entries and panel outlines use the ink color instead of rust or orange. Status colors are unchanged.
- A sun and moon button beside Menu switches light and dark in one tap. White and Black swap with each other, and Follow system stays in Menu > Appearance. The choice is the shared `av-theme-mode.v1`, so the homepage follows it.
- The console's browser chrome colors match the new palette. Other AV tools keep Warm Paper and Stage Slate.

## November 27, 2026. Add device top bar
- Signal Flow's Add device and Rename device dialogs have one top bar with the title and a close button. The bottom Cancel button is gone, so the dialog has one close.

## November 27, 2026. Console guide links
- The console rail, its search and All apps open Console Spec Guide and the Sync & Signal Field Kit at `/console-guide/` and `/field-kit/`. They had resolved under `/av/` and returned a missing page.
- Panel cards in All apps, such as Signal Flow on phone, fall back to the console at `/av/` instead of `/av/av/`.
- The console registry generation is `v20261126-console-links`, so offline copies pick up the change.

## November 27, 2026. Cross-Pollinate four-week rotation

- Adds 15 original 9×9 crosswords. The daily calendar now runs for 28 days before a filled grid repeats, with 26 small puzzles and two 11×11 editions.

## November 27, 2026. Cross-Pollinate second grid

- A fresh grid is the default for November 27 UTC. Open the date picker to return to the first grid and its saved solve or replay. Each grid saves progress separately.

## November 27, 2026. Cross-Pollinate layout rotation

- Rotates distinct 9×9 crossword patterns and adds an occasional 11×11 garden. The date arrows and date chooser preview grid size. Earlier puzzle dates and saves remain compatible.

## November 27, 2026. Cross-Pollinate replays

- Replay a completed garden with the current clues. Replay progress saves separately so players can return to their original solve.

## November 26, 2026. Cross-Pollinate clues and vine bonuses

- Revised the starter clues for more challenge without revealing their answers. When a solved long answer grows a vine that reveals a letter, the game identifies the clue that earned it and the clue it helped.

## November 26, 2026. Cross-Pollinate playtest

- Play the daily garden crossword at `/puzzle/`. Solve crossing words to grow the garden and earn wildcard seeds. The preview is available by direct link.

## November 26, 2026. New Bethlehem retreat preview

- Connected the welcome, visit details, registration and public contact to the retreat editor’s published release. Drafts stay in the private editor.
- Added a temporary, unlisted retreat website at `/retreat/` for sharing by direct link. The preview now names New Bethlehem and explains whom the one-day Catholic retreat is for. The home page features the supplied devotional artwork at its original proportions. The About page introduces Sharon Delaney, links to her EWTN News author profile, and lists five of her National Catholic Register articles, including her 2023 report on the Carlo Acutis shrine in Brick, New Jersey.

## November 26, 2026. Envision web artwork and Notion Agents

- Export a selected Library image as a square thumbnail, wide card or link preview. Choose its framing and file name, then download the image shown in the preview.
- The Notion Agents catalog opens with four workflow choices. Each portrait links directly to its setup details and contact action. The Tools card shows the catalog, and shared links use a desk illustration rendered on Walter.

## November 26, 2026. Envision image directions

- Choose a folded paper, fiber light or botanical print study in the public builder and private studio. Walter rendered each sample from the prompt it supplies. The folded paper study also appears in Envision link previews.
- Recall a saved project or artwork direction, keep unsaved wording through reload in the same tab, and resolve a competing save before replacing it. Back and Forward revisit studio workspaces.
- A render request keeps its project identity across navigation and can retry an unacknowledged submission after reload using the same job key.

## November 26, 2026. Project directory artwork and Envision names

- Search the Tools directory by name or subject, combine a search with a category, and return to those results with Back. The results scroll beneath the controls in both themes.
- OnTrack, AV Video, Garden OS and Hat-in-Ring Radar use individual images generated on Walter. Theme Organizer keeps its selected screenshot crop. OnTrack uses its turntable study when a link is shared.
- Rename a candidate in the private Envision Library and reopen its editable package with the saved artwork name. A concurrent rename prompts the operator to review the current name.

## November 26, 2026. Envision artwork review

- Browse search results and favorites in the private studio with Previous, Next or the arrow keys. Full view shows each image’s dimensions, seed and recorded render time when available.
- Phone full view keeps the whole image and its controls within the dialog when the generation prompt becomes a long artwork title.
- Compare opens a revision beside its source. Switching the visible side keeps the candidate selected for editing. A completed background render leaves a review in place.
- The Back Focus directory card and House Video link preview use two camera studies generated on Walter.

## November 26, 2026. Envision Mac render comparisons

- Compare a generated revision with its original directly from the canvas, choose a different candidate, or replace one side. The Mac saves the selected pixels and their render details for offline use.
- Compare includes two Walter renders of the same optical cube under daylight and tungsten lighting. Local image files and phone width remain available.

## November 26, 2026. Prompt Library image exports

- Open an image prompt to copy it or export a named brief for Envision. The Urban Architecture entry includes a render made from its exact prompt.
- The library has light and dark themes, a single results pane, collapsible filters and a manual copy dialog when clipboard access fails.
- The tools directory uses individual artwork for Prompt Library and Trailkeeper. The library’s share preview uses its architecture study.

## November 26, 2026. Envision image briefs

- Envision opens on image prompts with optical, paper and custom subjects. Image revisions can keep the source framing. The prompt can be exported directly to the owner's personal studio.
- Image briefs import as image projects. Existing saved flyers keep their art direction, format and separate show copy.
- Imported briefs open directly in Generate on the Mac or Create in the private browser studio. Editable layouts still open in their editor.
- Mac Generate can recall a selected artwork prompt, the project's saved brief or the built-in sample prompt. Images with a worker receipt show their engine time beside their dimensions.

## November 26, 2026. Envision project artwork

- The public Envision layout editor opens an editable optical study generated on Walter. Its title, caption and credit can be changed, exported as PNG and reopened from an editable copy.
- Private studio project cards use the latest generated or finished artwork when a layout background has yet to be chosen. Thumbnail requests use project ownership, same-origin browser embedding and an indexed lookup.
- The System by Dave Prompt Lab page has a dedicated share image made from Walter’s index-card study.

## November 26, 2026. Run Review is now Rehearsal Capture

- The avbydave.com page is now Rehearsal Capture at `/rehearsal-capture/`, with that name on the homepage tools table, the console Show tools menu, the breadcrumb and the page title.
- `/run-review/` forwards to the new address and keeps any query or hash, so saved links still open it.
- The Frozen copy at wst.housevideo.app/run-review/ is unchanged. The console registry generation is `v20261126-rehearsal-capture`.

## November 26, 2026. AV Suite rail icons

- AV Suite rail: every tool has its own icon in the collapsed rail, badges collapse to a dot, groups separated.

## November 26, 2026. Envision Studio for Mac

- The Apple Silicon app opens on image generation. Select a project, give Walter a prompt or reference, compare candidates and save the chosen PNG. The app icon and sample artwork came from studio renders.
- Open the private studio for layered compositions, masks, finishes and the render queue. Compare two saved images locally at fit or phone width, including while disconnected.

## November 26, 2026. Run Review on avbydave.com

- Run Review now opens at `/run-review/` on avbydave.com, from the homepage tools table (Early build) and the console's Show tools menu. It is the Frozen Rehearsal Review viewer, unchanged, pinned to its `frozen-rehearsal-capture` build and given the AV by Dave name, breadcrumb, palette and shared theme choice.
- With no show published on the site it runs in local mode: open a capture archive (and an optional Notion cue snapshot) from this computer. Review marks and notes stay in this browser and export as CSV, Markdown or JSON. The page is noindex for now.
- The Frozen copy at wst.housevideo.app/run-review/ is unchanged. The console registry generation is `v20261126-run-review`.

## November 26, 2026. Envision editable exports

- The private studio now asks you to save pending layer and event field edits before downloading an editable project ZIP or legacy flyer.

## November 26, 2026. Recipe Journal mirror

- Browse the live public Recipe Journal at `/recipes/`. The full Journal opens separately for family sign-in and Kitchen.

## November 25, 2026. AV console menus: Featured, Show tools and Learn

- The Rail on `/av/` is Search, Workspace, Featured, Departments, Show tools, Reference, Learn, then All apps and Customize. Featured is Throwline, LED Wall Calculator, Signal Flow, the Console Spec Guide and AV Calculator. Saved `sbd.rail.v1` pins are unchanged.
- All apps uses those sections and a one-line description. The phone Apps sheet adds search, featured chips, the last three items used on this device (`sbd.avSuite.recent.v1`) and collapsed sections.
- Add panel leads with the same featured panels plus Multiview, Audio Delay and On Deck, and shows a panel count on each tile. Show tools replaces the Tools group. Gear 3D models are inside Equipment Lab. Ion 3D and the second SmartFade stay registered and stay off the chooser.
- Infrastructure's console label is Power, Network & Cable. The last panel in each pack is named Project. On a short Show Control screen the backup launcher reads Project controls. The header link reads Learn. The Shop is unchanged. Routes, the sitemap and existing storage keys are unchanged. Arena Ops and DeckForge are no longer menu cards. Retired sheet ids are out of the navigation groups.
- The calculator page's no-JavaScript list names Throw distance (quick) and points that estimate at Throwline.

## November 25, 2026. Envision Personal Studio

- Added private image generation on local hardware with a durable queue, reference and masked revisions, artwork comparison and reusable event layouts.
- Added feed, story, lobby and campaign packages with event-based filenames, editable project import and export, and verified catalog backups. Saved events in the public prompt kit now offer a downloadable brief and a browser-local shortcut to the owner's private studio.
- Fixed fragmented image output from the personal studio by using the SDXL Turbo noise schedule for new renders. Stored jobs retain their original workflow on retry.

## November 24, 2026. Envision download names

- The layout editor names editable projects and PNGs after the event and remembers the event name in saved projects.

## November 24, 2026. Envision flyer studio

- Added a direct-access flyer prompt studio and portable layout editor at `/envision/`. The editor accepts existing AfterJinx project files and exports PNGs locally.

## November 23, 2026. Field Kit checkout open

- Open the $12 Sync & Signal Field Kit. `checkoutOpen: true` in `js/sbd-launch-config.js` is the switch: the Buy button goes to the Stripe Payment Link, and avbydave.com publishes the page as indexable. Set that one line to `false` to keep "Checkout opens soon" and leave the page noindex.
- Register the kit folder's download hash so the thanks page shows the download button for that link. The share link stays out of this repository.
- Replace the three card previews with the final page-1 renders. The tear-test preview is unchanged.

## November 23, 2026. Screenshots on the tool cards

- Tools directory cards that only had the sprite now show a live screenshot in the same art box (`img.tc-art.tc-art--shot`, lazy, with the capture's alt text). Theme Organizer keeps `img/theme-organizer-card.webp`; the new full-page capture is lighter and harder to read at that size. Garden OS, Back Focus, OnTrack and AV Video are unchanged. Prompts, Trailkeeper and Hat-in-Ring had no file in the capture set.
- The home page shows the console on the AV by Dave card, the Notion page on the Notion card, Cue Sheet on the Cue Sheet spotlight, and `img/sort-inbox.webp` on the Sort Inbox spotlight. The agents pages keep `img/agent-sort-inbox.webp`.
- The avbydave.com tools list shows the console, Throwline, PixelForge and PlotForge. Throwline uses the dark stage shot. The light Throwline capture stays in `img/` unused, because the page does not swap images with the theme. Field Kit and Run Review stay without an image. The mislabeled calculator capture is `img/av-by-dave-calculator.webp` and is not shown: there is no AV Calculator card.
- Phone captures and the Lighting Console Spec Guide capture are in `img/` and unused. No card uses a `<picture>` set, and the console guide has no card.
- Davai's headline now sizes from its column, so "architecture" stays beside the route panel from 1280 px through 1680 px.
- Cue Sheet's column header sticks to the top of the table. The old 68 px offset was inside the table scroller, so the header covered cue 001.
- On a short screen the home-page shots shrink to the same 50px cap as the other reader images, so they stay inside the page. Tool-card shots use the existing 7:5 art box instead of the file's height attribute.

## November 23, 2026. Domain publish staging path

- Resolve the staged site directory before entering the destination checkout, so the publish planner can read its provenance file.

## November 23, 2026. Publish script: end-to-end test and content-based mirroring

- #571 fixed the failure behind runs 708 and 710 (`ENOENT: no such file or directory, open '_sites/housevideo-walk/source.json'`, 2 seconds into "Publish walk.housevideo.app"): the workflow passes a relative staged path and the script changes into the destination checkout before calling `scripts/domain_publish_plan.mjs`. #561's tests called the helper with absolute paths and never ran the script the way the workflow does, so nothing caught it.
- `scripts/publish_domain_site.test.mjs` (in `npm run verify:domain-sites`) now runs the real script from a working directory with a relative staged path against a local bare repository, with git, curl, fetch and the Pages wait stubbed. It covers publish, skip, republish for a stale live site, and republish for an unreadable live site. Without the #571 line, all four fail with the production error.
- The mirror step compares file content (`rsync --checksum`) instead of size and modification time. With the default shortcut a changed file of the same size whose mtime falls in the same second as the clone is skipped, and `source.json` is always the same size.

## November 23, 2026. The Philly 215 preview

- Added a proposed citywide awards preview to The Philly and linked the pothole guide to official Philly311 reporting and tracking.

## November 23, 2026. Throwline sitemap check follows the Stage 3D page

- `ProjectorThrow/` only redirects to `ProjectorThrow/Stage3D.html`, so the sitemap lists the final page. Throwline release verification checks that address and still requires the registry entry at `ProjectorThrow/`.

## November 23, 2026. Publish the public site, not the repository

- GitHub Pages was copying the repository root. `scripts/stage_public_site.mjs` now publishes site content. Docs, scripts, reports, plans, tests, application source, and `career-market.html` stay in the repository and are not served. The Equipment Lab reference markdown and the Davai storyboard script stay, because pages link to them. `apps/projctl/public/` stays, because those noindex pages are part of the site. `scripts/stage_public_site.test.mjs` diffs the new publish against the previous one.
- `robots.txt` no longer lists paths this publish does not ship. `/command53/` is a noindex page that says the address is not available.
- The Field Kit page no longer shows draft labels or a statement-descriptor placeholder. The card line says AVBYDAVE FIELD KIT. The price stays $12, and checkout stays closed.
- The home page, Tools directory, and avbydave.com home page all say 19 browser tools, the live registry count. The avbydave.com tools tab no longer shows 6.
- The privacy policy names David Robertson, an individual, New Jersey law, and avbydave@gmail.com.
- The project registry labels its June 11, 2026 snapshot and shows Phillies Wire as paused until Feb 2027.
- The demos tab bar scrolls at narrow widths instead of overlapping. The page heading stays outside the tab panels, where the hub probe does not treat it as clipped panel text.

## November 23, 2026. Frozen handoff brought current through November 21

- The house handoff, on the Frozen workspace and the public WST pages, now says the house team has run video since November 19, names show file 3.1, and records lamps, deck pixels and opening night as they stood on November 21.

## November 23, 2026. Frozen workspace and hosting plan

- Record the proposed Frozen operator views inside the AV console and the separate assessment for moving the public workspace off GPT Sites. The plan does not change the running show pages and does not authorize a migration.

## November 23, 2026. Theme Organizer on the tools directory

- The Tools directory lists Theme Organizer under Labs. The card links to the live page at `https://davehomeassist.github.io/theme-organizer-resource/` and opens in a new tab. It browses, filters, compares, and shortlists 58 UI themes, and can inspect color tokens, copy CSS custom properties, preview a theme across the page, and export or import JSON. Choices stay in the browser.
- The public project registry already named `DaveHomeAssist/theme-organizer-resource`. That row now uses the current description, repository size (822 KB), default-branch file count (45), commits in the last 90 days (20), and last update (2026-11-23). It stays out of the sitemap, the same way other tools that live on their own sites do.

## November 23, 2026. Projctl: the page can no longer fall behind the relay's status stream

- **The flake.** The Public site contracts job intermittently failed at `apps/projctl/test/browser.cjs` line 104 (`locator.waitFor: Timeout 30000ms exceeded` waiting for `#adj-picture input`). It failed on unchanged `main` and on older commits, and a rerun passed. On Dominic it failed 7 of 7 runs on `main`.
- **The cause was the page, not the test or the relay.** The relay sends a status reply for every projector on every poll, and the browser tests poll every 50 ms (about 55 replies a second; production polls every 5 s). The page drew the whole screen (grid, thermal, stage, overview and the open projector sheet) for each reply, which a slow host cannot keep up with. The unprocessed replies queued behind each other, so every reply the page handled was older than the last: 0.4 s behind at 20 s, 9 s at 51 s, 15.6 s at 69 s, while the relay's own copy of the projector was 3 to 50 ms old. At 15 s the connection monitor calls a projector stale. Opening Picture then wrote "Current picture values unavailable. Waiting for projector connection." and returned without asking the relay, and nothing asked again when the lag cleared; a lens click was refused the same way ("No fresh projector reply") before it sent a request. Passing runs were only passing by a margin: the lag peaked at 15.8 s and 15.3 s in two of them.
- **The fix.** `renderLive()` in `public/app.js`: each status reply is still applied to the page's state immediately, but the screen is drawn at most once per 100 ms of idle time after the previous draw. The page cannot build a backlog, so a healthy projector keeps looking healthy. Replies that arrive slower than that (the normal 5 s poll) are drawn on arrival, exactly as before.
- **Test.** `test/status-burst-browser.cjs` feeds the page's own message handler 1 500 status replies in a row with the projector sheet open and fails if handling them takes a second or more. On Dominic it took 12 ms with the fix and 22.5 s (15 ms a reply) on the page as it was before. It is in `npm run test:browser`.
- The 30 s wait in `browser.cjs` is unchanged; it was waiting for something the page had already decided not to do.
- Checked on Dominic (Linux, Docker `mcr.microsoft.com/playwright:v1.61.1-noble`, serial): the unmodified `node test/browser.cjs` passed 20 of 20 runs, 68 to 71 s each. Before the fix the same run took 250 to 370 s and failed at line 104 on 7 of 7 runs on `main`. With the fix the page's lag behind the relay stayed under 50 ms.

## November 22, 2026. Add panel: one top bar, nothing covering the options

- Dave: "All of those things could share a single top bar with icons" and "stop covering all the menu options." Opening a group in the Add panel chooser put four rows of furniture around the choices: the title, a full-width search field, a Back row that repeated the group name, and under the list an orange placement map and a full-width Close. On a 580 px high screen about two options were left in view.
- The chooser is now one bar and the options. The bar holds a back arrow (inside a group), the title or group name, the search field and a close button in one row, 44 px tall. Nothing sits under the options.
- The placement map is removed. It was a picture of where the panel would land, drawn in the accent colour at the size of a button, and it did nothing when pressed. The dashed outline on the workspace shows the same thing.
- Choices are in two columns (one on a phone), and the chooser rises from where it opened until its options fit. Measured at twelve sizes from 320 by 568 to 1920 by 1080: every group shows all its options without scrolling, including all ten AV Video panels at 1024 by 580, with one group on two screens as the exception: AV Video's list runs about 10 px past the chooser on a 320 by 568 phone and on a phone held sideways (844 by 390), so its last row is trimmed until scrolled.
- Tab order follows the bar: search, close, then the options. `scripts/probe_av_canvas_menus.mjs` checks the bar is one row, that nothing but the bar and the options is in the chooser, and that every option is in view.
- Offline cache generation is `v20261122-chooser-bar`.

## November 22, 2026. Console menus: one Close, department tiles and gear choices; the publish step retries

- **One Close in the options menus.** The panel menu ended with **Close panel** directly above a full-width **Close** that only dismissed the menu. That second row is gone from the panel and view menus. The title row has a ✕, and a press outside the menu, Escape or the trigger again closes it. The menu's edge clamp now uses its real width (280 px), so it no longer sits 8 px off the right edge at 1024 px.
- **The Add panel chooser opens on department tiles.** Its first step was a plain list of twelve names, one of them cut off at 900 px high. It is now two columns of tiles with an icon and the name in caps, after the department grid on the avbydave.com home page. Each department uses the icon the Rail already shows for it, read from `js/sbd-registry.js`. All twelve fit without scrolling from 320 by 568 up; on a short screen the tiles scroll inside the chooser.
- **Signal Flow's Add device offers gear.** A **Gear** list sits above the name: 22 everyday device types in four groups, then the Gear Reference library entries that carry video (six today). Picking one fills in the name and the role. Both stay editable, a typed name is never replaced, and names stay unique (Camera 1, Camera 2; a second BirdDog P240 becomes BirdDog P240 2). The plan still stores only the name and role, so saved plans and exports are unchanged. The library is read from `data/gear/index.json` at runtime, so new Gear Reference sheets appear here without a rebuild.
- **The publish step retries GitHub's artifact fault.** Five of six deploy runs on November 21 failed at "Deploy to GitHub Pages" with "No artifacts named github-pages were found", after every check had passed. The Pages action reads GitHub's own artifact service, which did not list the artifact it had accepted a second earlier; the REST list showed it each time (the `avbydave` workflow already waits on REST and failed the same way). The `deploy` job now tries the Pages step up to three times, the third with a fresh upload under a new name, and `scripts/publish_domain_site.sh` starts a new destination Pages run with an empty commit when one fails, up to three runs. Details: `docs/domain-sites.md`.
- **Two probe checks no longer depend on timing.** The AV Video graph probe compared the diagram's viewport before and after **Zoom in**, reading it straight after each click; it passed only when Fit View happened to land between the two reads, and on unchanged `main` the first read came back from either side of Fit View. The console probe read focus in the same instant as the Escape that returns it; on unchanged `main` focus had not arrived yet in four of eight trials here. Each now waits for the state it asserts (`scripts/probe_av_video_graph.mjs`, `scripts/probe_av_console.mjs`). `scripts/probe_av_canvas_menus.mjs` now covers the tiles, the single Close and the gear list.
- Offline cache generation is `v20261122-console-menus`.
- Checked locally: the tile grid at eleven sizes from 320 by 568 to 1920 by 1080 in two palettes (names on one line, chooser inside the screen, Close reachable, no page scroll, 44 px targets); the menu closing by ✕, outside press, Escape and trigger with focus returning on the keyboard paths; the gear list filling name and role and adding the device; type checks and unit tests for AV Video and the shell; the browser probes for the shell and every department; `verify:av`, `verify:domain-sites`, `verify:throwline` and the cutover order test. The retry steps cannot be exercised before a real run; the push that carries this change is their first.

## November 21, 2026. The Philly opens on the Hijinx Handbook cover

- `/thephilly/` now matches the private prototype at `DaveHomeAssist/the-philly` commit `c7376c3`. Issue 01 is the founders' Special Edition, "Hijinx Handbook": the Issue tab shows their cover art (an embedded WebP image, so nothing new is fetched) and the masthead reads Special Edition. The drawn Liberty Bell collage, its styles and the rowhomes and masthead builder are gone.
- Refreshed the way the README describes: the prototype's `index.html` replaced this page and the site's changes were reapplied (public `noindex` head and Content Security Policy, self-hosted fonts and QR generator, breadcrumb and skip link, Cheesesteak Radar). The page differs from the prototype only by those changes.
- Checked: `npm run probe:thephilly` (all 7 checks, Playwright 1.63 on Dominic), the Issue tab at 1440 and 375 px with the cover loaded and no page errors, `verify:public-navigation` and `verify:indexing`.

## November 21, 2026. Release gates run side by side

- The Pages workflow's checks were one list of steps in one job, about 26 minutes before anything published, and a publishing error at the end meant repeating all of it. They now run as six parallel jobs (site contracts; site pages in a browser; AV Video, Equipment Lab and the console shell; department panels; Infrastructure, Shop and the retained fixtures; Workbook and Camera Simulator) beside the existing domain move job. The `deploy` job needs all of them and only stages and publishes.
- No check was dropped or weakened: every command, secret, condition and pinned action from the old job is in the new file, in the same order within its job. The one combined "generated files" check became a per-job check of the folders that job builds, covering the same thirteen paths.
- Only the retained suite reads another family's build, so its job builds the six family fixtures it serves before running. Nothing else depends on another job's workspace.
- After a publishing failure, "Re-run failed jobs" now repeats the `deploy` job alone instead of every check.
- Checked before merge: the file parses, a command by command comparison against the old workflow shows nothing missing, and the three scripts that read this file pass (`check_domain_cutover_ready.test.mjs`, `verify:throwline`, `verify:domain-sites`). The first real run is the proof; it is the push that carries this change.

## November 21, 2026. avbydave.com gets a home page; the console is one part of the site

- avbydave.com now opens on a home page (`av-home/`, staged at `/` through `landingPage` in `scripts/domain-sites.json`) instead of on the console. Dave decided this on November 21; it replaces the October 13 arrangement in which the console shell was also the home page. The console itself is unchanged at `/av/`, and so are the installed app (`start_url` `./av/`), every redirect stub (they already target `/av/`) and all saved work. A bookmark to the bare domain now lands one link from the console.
- The home page is static HTML in the AV by Dave design system (Gaffer dark, Call Sheet light): four sections with real addresses (`#overview`, `#tools`, `#console`, `#brief`), locked to the screen with JavaScript and an ordinary top to bottom document without it. Its one action is Send the show brief, a prefilled email to the AV by Dave show address. It sets no cookies, loads nothing from another host and runs under `script-src 'self'; style-src 'self'`.
- The design system's tokens, component styles and fonts (Archivo, Archivo Expanded, IBM Plex Mono, all SIL OFL, licences beside them) are now in `css/avd/`, byte for byte the copies already under `apps/projctl/public/avd/`.
- One theme owner per origin: the home page reads and writes the AV tools' own `av-theme-mode.v1`, so the choice carries between the home page and the console. The console's White and Black read as light and dark here.
- The console page is now indexable at its own canonical address, `https://avbydave.com/av/` (it was noindex with the root as canonical), and is listed in the AV sitemap. Its breadcrumb reads AV by Dave, linking the site home, then Console; the System by Dave link moved to the home page footer.
- The home page's files joined the registry's offline list and the cache generation is `v20261121-site-home`, so a saved copy of `/` opens styled offline. `verify:av` now requires `av-home/` as the staged home, the console's own canonical and return link, and the shared theme key; its pinned counts are 164 base and 183 offline assets.
- Checked locally: all four sections at ten sizes from 320 by 568 to 3840 by 1080 in both themes with no page scroll, clipping or sub 44 px control; keyboard skip link, section history, theme persistence into the console and back, print and no JavaScript on the staged avbydave.com site; `verify:av`, `verify:indexing`, `verify:public-navigation`, `verify:public-consistency`, `verify:domain-sites`, `verify:private-exposure`, `verify:throwline`, the console shell, nav funnel and first visit probes, the 57 domain move scenarios and the 33 step Frozen reference.

## November 21, 2026. Destination sites deploy only when their content changes

- A push to `main` used to redeploy housevideo.app, walk.housevideo.app and avbydave.com even when it touched none of their pages (for example a new page under systembydave.com). Each destination's `source.json` carries the source commit, so it differs on every push and the "nothing changed" check in `scripts/publish_domain_site.sh` never held. Content digests were unchanged across the previous push; only that marker moved.
- `scripts/domain_publish_plan.mjs` now decides per destination. It publishes when any file other than `source.json` differs, skips when only `source.json` differs and the live site already serves the staged content digest, and republishes (an empty commit if needed) when the live site does not serve the staged content or cannot be read, so a destination Pages deploy that failed earlier is retried instead of being reported as done. Covered by `scripts/domain_publish_plan.test.mjs` in `npm run verify:domain-sites`.
- The walk cutover gate (`scripts/check_domain_cutover_ready.mjs --live`) compares the live walk site with the staged one by `artifactSha256` instead of `sourceCommit`, so a push that does not change the walk site no longer makes the systembydave.com deploy wait for a walk deploy that has nothing to deploy.
- systembydave.com publishes `deploy.json` on every deploy: the source commit and the content digest staged for each destination (`scripts/stage_domain_sites.mjs`, `scripts/domain_deploy_marker.test.mjs`). The live-behind-main check (`scripts/launch/smoke_live_domain.mjs --behind-main`) compares `deploy.json` with main, then checks that each destination serves the digest staged for it, because a destination's own `source.json` commit is no longer expected to equal main HEAD. `--expect-release <sha>` replaces `--expect-commit` for post-deploy waits. Until the first deploy publishes `deploy.json` the check falls back to the old comparison.
- `docs/domain-sites.md`, `docs/launch/uptime-monitoring.md`, the self-hosted smoke workflow example and the README describe the new behaviour. The publish step itself runs only on `main`, so it is covered by unit tests and a staged dry run rather than a pull request run.

## November 21, 2026. The Philly prototype at /thephilly/

- Added `/thephilly/`, the clickable prototype of The Philly, a free quarterly print magazine about Philadelphia (private source: `DaveHomeAssist/the-philly`). The page is `noindex`, outside the sitemap and carries real artist and listing content from the prototype, so it is for sharing by link only.
- Fonts (Alfa Slab One, Anton, IBM Plex Mono, Source Serif 4, all SIL OFL) and the QR generator (qrcode-generator 1.4.4, MIT) are served from `thephilly/fonts/` and `thephilly/vendor/`. The prototype loaded them from Google Fonts and cdnjs; this page contacts no third-party host on load. Licences: `thephilly/vendor/NOTICE.txt`.
- Added a System by Dave breadcrumb and a first-in-body skip link to satisfy the public shell contract, and registered the page in `scripts/verify_public_navigation.js`. The indexing gate now expects 220 routes outside the sitemap.
- The Food Finders story (`#story-food-finders`) has a Cheesesteak Radar: a button opens the Philly Cheesesteak Heatmap from `/cheesesteaks/` in a frame, with links to the full map and rankings. The frame is created on click and removed on close, so no map tiles load until a reader opens it. The note beside it repeats the heatmap's own description (real shops from OpenStreetMap and Google Maps, weekly snapshot, not a complete list).
- The Public site contracts job timeout goes from 10 to 20 minutes. The job now runs 8 to 10 minutes, mostly in the Projctl relay step, and was cancelled at the old limit on the previous pull request (run 671) and again on this one, once in the middle of the first probe.
- `npm run probe:thephilly` (`scripts/probe_thephilly.mjs`, run on every pull request) checks that the page never scrolls at 1440, 680 and 375 px on eight routes, that nothing leaves the origin before the radar opens, the skip link and breadcrumb, the Sounds QR codes, the radar open and close, and the theme toggle.

## November 21, 2026. Saved optical evidence

- Added a pure saved-frame shutter evaluator for isolated target/control regions
  and open/close response candidates. No relay or equipment output integration.

## November 21, 2026. Offline diagnostic planning

- Added a source-only projector check planner with synthetic fixtures, explicit
  timing constraints and no relay integration or diagnostic lamp retry.

## November 20, 2026. Frozen mid-show watch and Show Mac status (Phase 1, offline)

- Added a read-only **watch mode** to Frozen Startup (`apps/frozen-startup`). After the computer checks pass it
  re-reads the Mac about every 60 seconds (displays with identity, resolution and refresh; the Millumin process;
  the show file's fingerprint, where a save is `CHANGED` and not a fault; sleep and keep-awake; disk, thermal and
  memory pressure; the media folder; the Projctl relay; projector power and shutter on the M5; a pixel-output stub
  for the m1) and shows a red banner in the checks window on a fault. It cannot reach the Millumin readback,
  BetterDisplay, OSC, any projector or pixel command, or a relaunch or repair; the bridge guard, the command
  allowlist and the tests enforce that.
- Every watch check is profile driven. Added `example-m1-profile.json` with clearly marked `REPLACE-` placeholders:
  the m1 has not been inspected, so watch mode refuses to start on it until they are filled in.
- Added **Mac status reports** to the Projctl relay: `POST /api/mac-status`, `GET /api/mac-status` and a read-only
  projector summary, behind a new write-only `PROJCTL_STATUS_TOKEN`. A report is validated, size capped, kept in
  memory (latest per Mac) and never triggers a command. Frozen Monitor's Rig page gains a **Show Macs** row: one
  tile per Mac, green, red or stale (no report in about three minutes), with the last report time and the
  failing check. Red only: no sound, nothing on the projectors.
- Not installed anywhere. The relay release and the Studio and m1 acceptance are separate, approved work.
  Built to the recommended options for MF-1, MF-2 and MF-3, and Dave confirmed MF-1 to MF-5 on 2026-11-21 (MF-4 is
  the write-only status token, MF-5 the projector power rule).

## November 20, 2026. Frozen workspace navigation

- Published Sites version 60 from managed source `1c50b07`, preserving the newer
  version 59 Review release and its media. PR 554 merged after both CI gates and
  all 33 Frozen reference regression steps passed. Live desktop navigation,
  the eight session manifests and a real Review photo were read back on Dominic.

- Consolidated the Frozen workspace navigation into one ordered model and shared
  header across the workspace, Handoff, Run review, Stage and Scenic pages.
- Added an opening night countdown to the sixth Home card, targeting November 25
  at 7 p.m. Eastern, with a visible absolute date and completed state.
- Refreshed the GSAP ice title, crystal and card entrance, plus short workspace
  transitions with reduced motion and visibility cleanup.
- Preserved the current production shell inputs and made asset embedding retain
  unrelated existing assets, binaries and Worker imports.

## Run Review usability and keyboard polish, 2026-11-20

- Publish WST version 59 with Contact sheet search, clear filters, truthful note-save feedback, image retry, preview position and a notes Close control. Preserve the eight sessions and all evidence.
- Keep existing controls and photo layouts; fix zero-height photos on small and short screens. Preserve browser modifier shortcuts and typing fields.
- Dominic passed 45 source tests (F12 archive fixture skipped), 336 tab layouts and 168 photo-layout checks across Chromium, Firefox and WebKit. The Mac in-app browser verified the live controls. Native OS/browser combinations remain a separate acceptance boundary.

## Frozen crew calendar through closing, 2026-11-20

- Extend the Calendar through the January 3 closing matinee with all public
  performances, accessibility performances and days without shows. Preserve
  the November tech calls and original PDF.
- Browse November, December and January with month controls and keyboard day
  navigation. Open on the current Eastern month within the run.

## Frozen workspace: crew task lock and public navigation tidy, 2026-11-20

- Keep shared task reads public while requiring a crew passcode for every add, edit, completion and delete. The Worker fails closed until Dave sets the Site secret, compares fixed-length digests, rejects cross-origin writes and no longer emits wildcard CORS.
- Add an explicit Unlock editing control. The browser asks only on unlock or the first write, keeps the passcode in session storage for the tab, and reports Editing is locked after a refused write. Personal notes and existing D1 rows are unchanged.
- Hide Live controls, Presets, Log and Configuration from the public Home and menus until workspace-config.json names a verified controller. Existing hash routes and unavailable states remain available directly.
- Publish the current Run review Home copy, add a site-wide crawl block at /robots.txt, and retain the single Live controls label.

## Frozen workspace: Run review card no longer goes stale, 2026-11-19

The Home card for Run review said "November 15 and 17 · Five sessions with original photos" while the review had grown to eight sessions (November 15 to 19). It now reads "Every captured run since November 15, with original photos", which stays true as runs are added. `wst/index.html`, with the local workspace copy and the hosted Worker bundle regenerated by `node wst/embed-hosted-assets.mjs`. The live site picks it up at the next Sites publication that applies the canonical Home navigation (the Run Review `active` integration does).

## Projctl: Camera tab in source, 2026-11-19

- The Camera tab that was installed by hand on the show Mac on November 17 is now in source: `public/camera-view.js`, `public/camera-view.css`, the tab and panel in `public/index.html`, and `http://127.0.0.1:8766` in the page CSP's `connect-src` and `frame-src`. The files match what the show Mac runs, except for two header comments. Carried in at Dave's choice (option A) so that the next install does not remove it.

## Projctl role pages: the rig's daily order of operations, 2026-11-19

Applies the November 19 order of operations research to the role pages on the owner's word ("apply to crew dashboards", relayed). Simulator and fixtures only; not installed. Waits and behaviours from the research are labelled "researched, not yet tested" on the pages.

- **The all-four run** (`apps/projctl/server/power-run.js`): fresh reads of every unit it waits on every 10 s through the relay's own poller; morning lamp units staggered about 10 s apart and watched for 3 minutes; a lamp that turns itself off is retried once after OFF plus 75 s, then stopped with an alert; never an on to a Panasonic that reads COOLING; nothing, not even a read, to a lamp unit in the minute after its on command; the night waits up to 240 s and names any unit not OFF; "sent, not confirmed" instead of success when a unit does not report. The night order is unchanged pending SD-1.
- **The Barco's raw state**: the Pulse driver keeps `rawState` beside the mapped power, and the simulator reports it for a Barco model. Deep standby (STANDBY or ECO) is shown as a caution on the lane card and in the run's end message; a Barco reading OFF or cooling is never sent a second off.
- **Night timeline** (`public/night-timeline.js`, a Night tab on `power.html`): one row per lane in the off order with its expected wait (lamp units about 170 s, top laser about 5 s, Barco about 30 s to READY) and its live reading, "All off, about 3 min", "Never cut mains while a lamp unit is cooling", and "Safe to leave the building" only when all four read OFF. The page that starts the nightly off moves to it.
- **Recovery ladder** on `show.html`, least disruptive first: shutter, input, power cycle one projector, relaunch the playback app, restart the show computer, each with when it is allowed.
- **Holds**: a Know manifest entry of kind `notice` shows a short hold above the list until its `until` time, with a mark on the Know tab. Date-specific holds live in the private folder, not in the page.
- **Know samples**: the power-up and recovery samples carry the morning check of the show computer, photographing a lamp message, the once-only Panasonic STANDBY MODE check, and two-show days.
- **Show page look** from Dave's design reference (November 19): the power banner in the reading's colour (a wakeable Barco cyan with "READY · this page can wake it", deep standby grey with "this page can't wake it"), the shutter as a coloured pill with "sent, not confirmed", readings as rows on very tall cards, "Control link" for the driver in use, summary items with coloured top edges, and an amber outline while Show Lock is on. Show Lock stays read only; the Frozen palette, locked shell and theme switch stay.
- **Hints** on the shared control: a suggested run, highlighted and explained from B and C, Show Lock and the last run (never pressed), and a copyable summary of the finished run under the banner.
- Shared files: `server/index.js` (the run gets the poller's refresh), `server/drivers/pulse.js`, `server/drivers/simulator.js`, `server/drivers/index.js`.

## Projctl: Barco Stop lens on every axis, 2026-11-19

- Stop lens on the Barco (Pulse) used to queue behind status reads and stop at the first axis that failed, leaving the rest moving. It now sends stop to all four axes at once, each on its own connection, and reports any axis that did not acknowledge. Re-landed from draft PR 460 onto main's driver. Simulator-tested only; not installed or tried on the UDM.

## Frozen booth workspace, November 19, 2026

Workspace search opens show pages and R5 references. Notes retains the last shared task snapshot and queues offline checkoffs. Readiness reports identify operator confirmations and the connected relay can supply timestamped booth status.

## Projctl role pages: one shared on and off control and one all-four run, 2026-11-18

- **One run in the relay.** `server/power-run.js` runs "all four on" and "all four off" once, in the relay, with one state every page reads. A second press from any page meets the run in progress. Fixed order (on: C, B, A, D; off: A, D, B, C), each unit read before it is commanded, at most one command per unit, the waits from the manuals inside it, and a banner ("All four on" or "Safe to leave the building") only when every lane's own reply supports it. Routes: `GET /api/power-run`, `POST /api/power-run/plan`, `/start` and `/stop`, behind the sign-in.
- **One shared control on each person's page.** `projector-control.js`, `projector-control-model.js` and `projector-control.css` draw a card per lane and an all-lanes card. `show.html` (show backup operator and designer) mounts it with power and shutter; `power.html` (power operator) with power only. Both addresses are unchanged. Every action takes two steps; power off uses the relay's own one-use confirmation.
- **The power page is replaced by the shared shell.** Its checklist, ticks, timers, "app closed" step and handheld remote steps are gone. `power.js`, `power-model.js`, `power.css` and their two test files are removed; `test/show-backup-browser.cjs` and `test/show-backup.test.js` cover both pages.
- **The show backup page** gains a setup check (pass, fail or cannot check per line), a MIDI test that waits for Show Control cue 999 and then 999.5 from the lighting console and sends nothing, and a Know tab that serves diagrams and documents from a private folder. Each lane shows its input, test pattern and which link carries it. A lit lane with a closed shutter gets a highlighted Open button, the way back from a dark surface. "Call for help with a snapshot" is removed on the owner's word.
- Show Lock blocks power off, for one lane and for the off run, as the relay does. Power on and shutters stay available.
- More read-only relay routes: `GET /api/cue-feed` (a listen-only observer file, tailed by `server/cue-feed.js`), `GET /api/host-checks` (`server/host-checks.js`, "cannot check" until a provider is configured), `GET /api/know` and `GET /api/know/file` (`server/know-folder.js`). Paths come from a private `host-paths.json` beside the rig. `server/index.js` gains three lines.
- Simulator, stand-in projectors and fixtures only. Not installed. No command from these pages has reached a projector, the run's order and waits have not been timed on a rig, and the MIDI test has not read a real observer file. Brief and open decisions: `apps/projctl/docs/show-backup-page.md`.

## Projctl show backup page, 2026-11-18

- Add `apps/projctl/public/show.html`, a role page for the person who backs up projection from the lighting position. A go or no-go strip (lanes lit, outputs, cue link, show computer) sits above the four lanes. A lane the relay is not reading says "check by eye" and never shows its last known state. The cue link says "Not connected", because console cues do not pass through the relay.
- The page sends one command: a shutter move for one lane, after a two-step confirm, with the reviewed target revision. It is offered only on a current reply that says power is ON. "Call for help with a snapshot" copies a plain-text summary; no number is stored.
- An optional crew notes link, for notes that can wait, appears only when the relay's private settings name an address. The relay gains one read-only route for it, `GET /api/crew-links` (`server/crew-links.js`), behind the existing login; the page never requests the address itself.
- No console or sign-in change. `npm run test:browser` gains `test/show-backup-browser.cjs`, and `test/show-backup.test.js` joins `npm test`. Tested in the simulator only. The page files were copied to the show computer on November 18 with no relay restart; it is not yet accepted on the rig. Brief, limits and open decisions SBP-1 to SBP-8: `apps/projctl/docs/show-backup-page.md`.

## Projctl Panasonic control-port fallback, 2026-11-18

- When another controller holds a Panasonic projector's PJLink link, the relay now reads power and shutter on the projector's control port and sends power and shutter there, instead of showing the projector as unreachable. PJLink stays the link whenever it answers, and is retried every five minutes. Input, the alarm summary and light hours read "not reported" while the control port is in use.
- Built against stand-in servers (`test/panasonic-control-port.test.js`). The driver file was installed on the show computer on November 18 with one relay restart, after which both affected projectors came online in the relay's log; no power or shutter command has been sent to a real projector on this path and the rig acceptance steps are not yet run. Brief, rig acceptance steps and decisions PCP-1 and PCP-2: `apps/projctl/docs/panasonic-control-port.md`.

## Projctl power operator page, 2026-11-18

- Add `power.html` to the Projctl relay: a guided checklist for the crew member who turns the four projectors on each morning and off each night. Two modes, five steps each, one step open at a time. Lanes B and C use the relay's existing power command, with its two-step power off, Show Lock, stale-reply and cooling guards unchanged. Lanes A and D are done by handheld remote and are recorded with a "confirmed by eye" tick and an operator-started 170 second cooling countdown. The page never commands A or D and never draws a lane the relay has not reached as a reading.
- A "Safe to leave the building" banner turns on only when B and C read Standby from fresh replies and A and D carry a current tick that no fresh reading disputes. Ticks lapse after 30 minutes.
- The Rules view shows an optional crew notes link when the relay's private settings hold an address (`crew-links.json` beside the rig, read through `GET /api/crew-links`). It is hidden entirely otherwise, opens in a new tab, and is labelled as for notes that can wait, not emergencies or cue calls. The page never calls that address. The reader is the same file the show backup page adds.
- A relay lane that replies with no power state reads UNKNOWN and is never shown as On or Standby. It can still be powered, with a "look at it first" note, as on the operator console. At night it is confirmed off by eye like a lane powered by remote, and the banner says which lanes were read and which were looked at. A relay without the November 17 Barco standby mapping reports that unit this way.
- No login or network binding changes, and no relay change for power. The lamp message helper is an empty, labelled slot until its content is recorded. Brief, open decisions and the role access and network exposure proposal for the role pages: `apps/projctl/docs/power-operator-page.md`. Simulator tests only; nothing is installed and no real projector, phone or venue network was used.

## Projctl health reports: no current reading, 2026-11-18

- A projector not reached at report time no longer shows its last power state as current. The unit table says "No current reading (last known on)", and saved reports render the same way. On Nov 17, lanes A and D kept showing "on" for about 10 hours with no contact.

## Verify AV Video: retained suite in its own job, 2026-11-17

- The `video` job was not hanging. It ran 12 to 15 minutes against its 15-minute limit; three of eight recent green runs finished above 14m40s. The retained standalone-build suite (`npm run test:av-retained-browser`, about six minutes) ran inside the last long step, "Infrastructure and Shop panels and saved-plan compatibility", so on a slower runner the job was cancelled while that suite was still passing checks (run 44161812645 and the first attempt of run 44167101248).
- The suite now runs in a parallel `retained` job, which builds the eight family fixtures it serves. Every step in both jobs has its own `timeout-minutes`, so a real stall fails at the step that stalled.
- The retained runner stops any probe that runs past four minutes (`AV_RETAINED_PROBE_LIMIT_MS`) and names it in the error.

## Frozen Monitor: compact app bar, 2026-11-17

- The six Monitor pages move the Light, Dark and System buttons into one theme menu, following the refined header design. The bar stays on one row down to about 1000 px, so it no longer takes three rows when the Monitor shares a screen with Rehearsal Review, MIDI Live and PTZ. In Dark, the current section and an active Show Lock get the glow from the design. The saved theme and all relay behaviour are unchanged.

## Projctl Barco standby power state, 2026-11-17

- The Barco Pulse driver now reads `system.state` `standby` as power OFF. Before, a Barco that had cooled down into standby showed UNKNOWN with "power unknown" on the monitor while still replying (seen on lane C at WST, Nov 17 after the 10:01 PM power-off). Power commands and lens guards are unchanged. A new test pins every mapped state.

## Projctl health report Thermal watch fallback, 2026-11-17

- When a reached projector's report-time temperature read fails, the health report uses that unit's newest Thermal watch reading if it is at most three minutes old, and labels it with its time. The findings name the unit and the read error stays visible. An older sample is not used.
- Tests now pin three behaviours first written for PR 463: report retries spaced four seconds apart, a Panasonic intake reading kept when the connection drops on a later sensor, and the Thermal watch fallback.

## Frozen workspace: one label per view, 2026-11-17

- The Home card "Operator controls" is now "Live controls", the name the More menu already uses for the same view. Both Run review links carry the same separate-page cue: an arrow, and "(separate page)" for screen readers.
- Add `wst/navigation-contract.test.mjs`. It reads the four workspace menus and fails on a second name for a view, a reused label, a link to another page without the cue, an entry the router does not serve, or a local Projctl copy that differs from the published source. `npm run verify:public-navigation` now runs it with the existing workspace unit tests, so CI covers both.
- The three Handoff collisions remain and are listed in the test as waiting on a decision. The brief, the later slices and the open decisions NAV-1 to NAV-5 are in `apps/projctl/docs/navigation-cohesion.md`. Nothing is published by this change, and the hosted worker snapshot is left for the next publication.

## Projctl PJLink session reset, 2026-11-17

- A status poll whose held PJLink session was reset by the projector (ECONNRESET or EPIPE) now opens one new session and completes, as it already did for a plain close. Before, the poll failed and the unit read offline for that cycle. A reset on the replacement session still fails the poll. Control commands are unaffected: they use their own connection and are never repeated.
- This also ends an intermittent failure of the "closed while idle" driver test under full-suite load.

## Frozen Monitor feed art matched to the house, 2026-11-17

- Redraw the Monitor multiview art for all four lanes (`apps/projctl/public/monitor/monitor-art.js`, hand-written SVG). Shapes follow the Walnut Street Theatre work-light photos: tall, pointed crystal portals with the apex just outboard of centre and the outer spike pillar; eight-armed folk snowflakes around a large frameless rosemaling flower (about 75% of the panel width); A and D as exact mirror images; the X-truss header with diamond snowflake panels around a round rosemaling medallion.
- Colours follow the Nov 15 runthrough (palettes from the frozen-monitor-refine covers): Coronation is coral stencil light on slate indigo, Winter is pale blue over a diamond ice lattice with ghosted flakes, and the new Ice Palace look is luminous ice on cobalt. Stage C shows the floral arches on the wood floor for Coronation and the gothic ice arches with the upstage bridge for Winter and Ice Palace (Ice Palace adds the stairs and aurora).
- Add a Coronation / Winter / Ice Palace switch above the multiview, remembered per browser. The art stays illustrative and never reflects what a projector shows. Power and shutter sit in a compact readout at the foot of each tile; the heading wraps at phone width so the 375px dashboard still fits.
- Correct the Monitor wording: the control relay is the Mac Studio, since Nov 15 (A-CONTROL-1; the MacBook build is kept as Nov 13 history), and Projctl holds A's shutter while Millumin sends power and shutter for B, C and D. The cue map gains a "Shutter · A" row.

## Pages deploy flakes, 2026-11-17

- The walk live check was reading `source.json` in the second after the git push, before `housevideo-walk`'s Pages run replaced the origin. GitHub Pages caches that response for `max-age=600` and ignores the `?release=` query, and the checker polled that same cached body until a deadline of exactly ten minutes. The publisher now waits until the destination Pages run for the pushed commit succeeds. A response that is still the previous release is waited out until its `Age` reaches `max-age`, once. The source workflow's concurrency group already queues the next main push; it is not the overlap.
- LED calculator paging remeasures the window when focus moves a control. A resize still refreshes on the next frame, and focusing during that gap used the previous page count, which left Mode outside the 360×800 page (both workspace deploy failures).
- The signal-flow rename probe waits until the reloaded diagram has stopped moving before it double-clicks. React Flow's drag threshold is 1px, so a double-click during the post-reload fit never opened the dialog.
- The Stage 3D offline reload waits, while still offline, for the page to leave its synchronous "installing" state. The calculated facts were already correct; the single sample ran after the network was restored.
- Console recovery reads the status until the debounced draft conflict is reported. A single read 750ms later still showed "Plan loaded from this browser." when the runner was busy.
- The November 7 Chrome startup failure in the theme probe was already retried by `scripts/chrome_launch.js`. The deploy job still runs the browser probes: the path-filtered pull-request workflows do not run on the merge commit being published, and these probes run one after another, not in parallel.

## Frozen cue 13 photo replacement, 2026-11-16

- Replace the selected cue 13 Before photo in every shared review mode, thumbnail, preview and printed packet. Old public image links now serve the clean replacement too. Keep the actual replacement timestamp and provenance visible, while preserving raw capture archives, note identities and coverage.

## Frozen review appearance and selected photo, 2026-11-16

- Publish the shared Frozen light/dark palette and Home navigation treatment in the existing review layout, with a shared appearance preference. Add the approved cue 13 review image while retaining the original pair and actual capture timing. The hosting installer now hashes all viewer scripts and places its policy before execution.

## WST two-session review integration, 2026-11-16

- Integrate the maintained Frozen viewer at the existing review address with
  separate afternoon/evening sessions, original-resolution photo routes and
  versioned observation/scene/song snapshots. Retain firing identities, note
  keys, photo gaps, public access and the existing D1 task service. Video stays
  deferred. Add immutable media validation and a staged upload/readback procedure.

## WST run review in navigation, 2026-11-16

- Link the November 15 run review from a sixth Home card and from Planning, as real links to `https://wst.housevideo.app/run-review/`. Six cards now fill even rows (3×2 on ultrawide), so Operator controls no longer spans a row, and the link card shares the glass styling and intro animation. Nothing is added to the header, which keeps Home, Handoff and Planning on a 375 px screen. Replaces the live inline-styled header link, whose styles the page CSP blocked.

## Panasonic web diagnostics, 2026-11-15

- Add read-only signal timing, individual lamp readings and Self Test details to selected projector views, with independent freshness and unavailable states.

## Frozen Monitor connection startup, 2026-11-15

- Show Connecting while the first relay snapshot is pending across Monitor, Rig and Network views. Keep Relay offline for a failed attempt or lost connection, with unknown equipment readings until fresh feedback arrives.

## Frozen Startup offline package, 2026-11-15

- Add a development Mac adapter with native display enumeration, atomic layout restoration, BetterDisplay mode requests and read-only Millumin accessibility parsing. Verify the real Millumin 5.14.l Output sheet, active document, control-window position and layer-1000 fullscreen output windows on the development Mac. Studio installation acceptance remains separate.

- Add a five-display startup coordinator with stable-identity matching, bounded restoration/readback stages, explicit Millumin routing verification and warm read-only checks.
- Add same-run crew readiness evidence, deterministic portable packaging and missing-display/changed-ID regression fixtures. Native Studio integration and installation remain pending.

## November 29, 2026 | Frame Cadence

- Edition 043 uses the existing Signal Lab frame-store scene to show a repeated picture during 59.94p to 60p conversion. Rate settings and the selected output slot carry between the reader and Lab.

## November 28, 2026: Quad Link Signal Lab

- Edition 042 adds independent input settings, a shared frame-start scope, and an orbitable four-link model in Signal Lab.

## November 28, 2026: Single-column daily edition reader

- Replaced edition tabs with a continuous reader and visible before and after controls.

## November 28, 2026: Interactive Edition 042

- Edition 042 adds a reversible SDI input monitor and a before-and-after story card.

## November 15, 2026: Video Engineering Daily

- Add Edition 039 on how the AJA FS4 links audio delay to video timing, with an illustrated story card.

## 2026-11-15: Frozen Quiet Watch 2

- Follow power and shutter commands with bounded fresh status reads, so an early
  acknowledgement cannot leave delayed movement hidden until a long idle poll.
  Stop on confirmed feedback, target changes, newer commands or shutdown without
  repeating the control command or changing the reported state optimistically.
- Keep elapsed waiting, device confirmation and unconfirmed results beside each
  projector. Retain the record across browser reloads, suppress matching repeated
  clicks and keep the opposite protective action available under existing guards.
- Lead health summaries with reported lamp, cover, filter and other projector
  alerts when present. Include specific follow-up for those alerts instead of
  opening with an all-clear sentence for the separate thermal assessment.

## 2026-11-15: Frozen Quiet Watch 1

- Require an actual power-off report for projector shutdown and delivery acceptance;
  fresh OFF replies from all four lanes must follow the trigger. A controller
  restart report cannot satisfy either check.
- Label simulated Monitor readings as Practice data, consistent with the controller.
- Include every current projector alarm in Monitor, with compact alert counts and
  complete detail text. Retain unknown status for missing or stale alarm readings.
- Fill supported temperature and headroom chart fields in new Notion health rows,
  preserving empty readings and report delivery when schema lookup is unavailable.
- Let the managed updater wait for the health reporter's graceful shutdown before
  deciding that the previous writer failed to stop.

- Keep failed shared-task saves visible, preserve drafts and prevent duplicate
  submissions. Refresh crew copy and R5 document links across Monitor.
- Keep screenshot failures in the Frozen case record instead of crashing while
  hashing a nonexistent image.

- Give Monitor four explicit single-screen views, paged activity and checklist rows,
  and on-demand details. Keep primary controls concise on constrained screens.
- Show dated software checks in Health, matching the installed package before
  reporting a pass. Keep failed checks and physical acceptance separate.

- Share Light, Dark and System appearance across the Frozen workspace, Home scene,
  controller, login and Monitor, preserving legacy preferences and browser notes.
  Keep mobile primary navigation directly visible and local controller links on
  the controller's own origin; include the standalone handoff in local packages.
- Distinguish current, cached and missing fields, retain fresh WebSocket feedback
  over late command replies, show polling cadence and interface/relay versions,
  and prevent redundant Power on from the operator cards.
- Bound bad WebSocket traffic and reject unrelated browser origins while retaining
  authenticated local and approved embedded workflows. Recheck stale feedback at
  command write time; keep close-shutter and Stop lens recovery paths available.
- Verify source update inventories and make private backup snapshots include
  scheduling state without automatic destination pruning.

## 2026-11-15

- Keep conditional PJLink status reads in one serialized operation so queued controls cannot interrupt the poll. Add a regression for a shutdown queued during the power reply.
- Allow text password entry on mobile and explain disabled Power off controls beside the button without changing Show Lock or command guards.

## 2026-11-14

- Preserve fresh PJLink off, cooling and warming replies when standby projectors stop answering optional status queries. Panasonic polling skips its native pattern query in these states. Add protocol regression coverage for all three states and return to on.

## 2026-11-14

- Add a concise WST house Handoff page with current R5 documents, crew checks, fault/shutdown guidance and explicit open confirmations.

## 2026-11-14

- Separate WST team updates from actionable tasks, keep completed tasks collapsed, and add inline editing and category moves with backward-compatible storage.

## November 14, 2026: Projctl Thermal watch backend

- Add the relay side of Thermal watch. The Thermal watch tab, the heat pill, the card chip and the Details heat reading (November 13) had no data on a relay built from main. The relay now samples air temperature per projector, compares it with the rated limit and sends it in the snapshot and in every status message.
- Built on the automatic health reports and the November 14 telemetry coordination: the same read-only driver query (Panasonic `QTM:0` intake, Barco outside ambient), the same rated limits and per-slot overrides from `health-reports.json`, the same watch threshold, and the same per-projector queue as status polls and report reads. A report's own reading also reaches the watch.
- One sample per projector about once a minute (`PROJCTL_THERMAL_SAMPLE_MS`), only while the unit is on, warming or cooling; never on the 5-second status poll. A value counts as current while the unit replies and its latest sample is under three intervals old; otherwise it is shown as last known. Readings outside -20 to 120 C are treated as no reading.
- Hot (within 2 C of the limit) and 1 C of hysteresis are the watch's own. A change of level writes one Log entry (`WARN`, or `OK` on recovery).
- New read-only `GET /api/thermal` (series) and `GET /api/thermal.csv`. Eight hours of samples are kept in memory and reset when the relay restarts or a slot's driver or address changes.
- Tests: `test/thermal.test.js`, `test/thermal-relay.test.js` and `test/thermal-browser.cjs` (in `npm run test:browser`); `test/relay-helper.js` can write settings files beside the test rig. Verified against the simulator and loopback stand-ins only.

## November 14, 2026: Frozen case films caption on current ffmpeg

- `scripts/frozen_case_film.py` draws its caption band with Pillow and runs it
  under the session film as a timed image sequence. It no longer needs ffmpeg's
  `drawtext` filter or `-filter_complex_script`, which Homebrew ffmpeg 9 lacks,
  so it captions on any ffmpeg with libx264. The caption layout is unchanged.

## November 14, 2026: PT-DW830 lamp replacement video in Equipment Lab

- The PT-DW830's Practice panel shows a silent 1 minute 23 second walkthrough
  of replacing a lamp unit, at the top of the lamp procedure. Its ten steps
  match the steps listed under it. It loads only when played, and Reference
  lists a download link.
- The video and its poster are host media in `equipment-lab/media/`, outside
  the managed release and the offline set. The browser probe checks them.

## 2026-11-14

- WST private controller views offer both paths: Connect this Mac embeds the
  controller in place after a health check, and the always-visible Open local
  controller link opens it directly. A blocked frame or failed health check
  highlights the link instead of stalling. The CSP again allows
  `http://localhost:8080` for fetch and frames.
- Refresh WST Planning Documents with the 18-page R5 handoff and five-page diagrams, including EDID evidence and pixel-routing corrections. Publish sanitized PDFs with source hashes while retaining the private exports outside the site.

## November 14, 2026: Video Engineering Daily

- Add Edition 038 on measuring SDI CRC errors during line checks, with an illustrated story card.

## November 14, 2026: Frozen Monitor shows projector warnings and signal presence

- The monitor lists every fault in the projector's PJLink alarm status, not only
  lamp errors: warnings in amber, errors in red, on the lane tile and in a new
  Faults row in the inspector. Lane A's lamp error and the A and D "other"
  warnings now show.
- A Pulse signal reading of `true` reads "Signal present" instead of "Reported".

## November 14, 2026: Monitor link inside Projctl

- Projctl's header gains a Monitor button and its Home view a Frozen Monitor
  choice; both open `/monitor/` in a new tab. The button is icon-only below
  1100 px and hidden on short landscape phones and 320 px screens, where Home
  keeps the way in, so the header keeps its existing rows.

## November 14, 2026: Frozen Monitor on the projctl relay

- Add the Frozen Monitor at `/monitor/` on the projctl relay: Monitor, Cues, Rig,
  Network, Notes and Calendar pages built from the November 14 design canvas with
  projctl's own tokens, header, tiles and lane colours, plus a new Deep Freeze theme.
  Live projector state, the command log, Show Lock, addresses and health timing come
  from the relay's snapshot; recorded facts are dated, and nothing is filled with
  sample values. Stop lens is the only command it sends. See
  `apps/projctl/docs/frozen-monitor.md`.
- Fix a relay crash: requesting a folder such as `/avd/` threw inside the static
  handler and stopped the relay. Folders now serve their `index.html`, a bare folder
  path redirects to its slash form, and read errors end only that response.

## November 14, 2026: Offline receipts name missing files; AV data asks to persist

- The offline status says when optional files failed to cache ("Offline ready ·
  1 file not saved yet"), and the worker retries them once per start (PR 413,
  AVC-19).
- AV pages ask the browser once per load to keep saved data from eviction,
  except in Firefox, which would prompt (PR 414, AUD-017).
- Cache generation `v20261114-offline-cache-receipts`, so installed copies pick
  up both changes.

## November 14, 2026: Frozen case stage 2, lens and throw in Throwline

- Extend the Frozen case with eleven steps in Throwline: the console panel,
  the planner, a catalog lookup, each lane's lens and throw against its plotted
  coverage, a portrait lane entered as drawn, the show board and its export, a
  reload, and the hand-off to Stage 3D. 33 steps in all; `--stage 2` runs the
  new stage alone. The planner's throw must equal ratio times width, and lane
  D's recorded throw must read as a good distance.
- Record five findings without changing Throwline: none of the Frozen
  projectors is in its audited catalog, the older lens list carries the WUXGA
  figure for a lens used on a WXGA projector, there is no portrait mounting, the
  solver's default zone marks an output "fix before you hang it", and the
  records for lanes B and C do not agree with lane D's throw. Decisions FC-D6
  to FC-D9 are in `docs/frozen-case.md`.
- The case now also runs on pull requests that touch `ProjectorThrow/`.

## 2026-11-14

- WST Planning adds current R5 signal-flow diagrams, the consolidated R4 document packet and section links while preserving
  the existing snow Home, themes and navigation. Public PDF copies omit private
  network addresses; original documents remain unchanged.
- WST public controller entries open localhost separately. Hosted pages no longer
  connect to or embed the relay, and public-only generation leaves the installed
  controller shell untouched.

## November 14, 2026: Projctl telemetry coordination

- Serialize status and health reads per projector while keeping different units independent and allowing status polls between bounded report retries.
- Retry transport failures at most twice, 4 seconds apart, within the existing 12-second report deadline.
- Preserve partial Panasonic and Pulse temperatures and report later sensor failures, including deadline expiry. Add queue, retry, cancellation, transport and saved-report regression tests.
- Adapt the scoped telemetry improvements from PR #463 to current main.

## November 14, 2026: Frozen recorded test case and a Signal Flow cable fix

- Add the Frozen case: the four projection lanes of the Frozen rig entered into
  the AV by Dave console through its own controls, read at run time from the
  public reference in `wst/`. 22 steps, each journalled, photographed, filmed
  and monitored for page errors, failed requests, unexpected saved data and page
  scrolling. `npm run test:frozen-case`; set `FROZEN_CASE_BASE` to read a
  deployment back. It runs on pull requests that touch the console and keeps its
  record as a workflow artifact. Brief and findings: `docs/frozen-case.md`.
- Fix the defect its first run found. Signal Flow now draws a route's cable as
  soon as its source and destination are typed in Route details. Before, the
  newest connection was counted and left undrawn until the page was reloaded.
- `scripts/frozen_case_film.py` captions a run filmed with `--film`.

## November 13, 2026: Projctl command validation at the write

- Carry target, availability and Show Lock checks through queued driver calls
  and handshakes to each physical write. Protected commands remain cancelled
  after a Show Lock on/off transition.
- Bind group, cue and preset sequences to their original target configurations.
  Preserve shutter, power-on, Stop and protective lens-stop behavior.
- Add loopback transport and isolated relay regressions for delayed writes,
  partial sequences, target changes, lock transitions and simulator parity.

## November 13, 2026: AV theme probe retries a Chrome start that does not answer

- `scripts/probe_av_themes.js` failed two Pages deploys (`f7300b2` on November 7, `efb7883` on November 12) with "Chrome DevTools endpoint did not start"; both passed when rerun. It made one silent attempt and waited 20 seconds. It now starts Chrome through `scripts/chrome_launch.js`: a start that does not answer within 30 seconds, or exits, is killed and tried again on a fresh port and profile, up to three times. If every attempt fails, the error says what happened on each and what Chrome printed.
- `scripts/chrome_launch.test.js` covers a clean start, a silent start, an early exit, a missing binary, total failure and a profile that cannot be removed. It runs with `npm run verify:av`.
- `scripts/probe_cue_sheet.js` and `scripts/probe_led_wall_configurator.js` keep their own single-attempt launchers; neither has failed a deploy.

## November 13, 2026: Projctl health report completeness

- Classify reachable units with missing temperature, alarm feedback or rated
  limits as incomplete. Preserve observed Fault and Watch verdicts and show
  missing evidence independently.
- Replace the overheating conclusion with reported alarm findings and explicit
  coverage counts. Include incomplete evidence in Markdown and Notion unit rows.
- Cover missing, partial, unreachable and mixed-fault reports, plus rendering
  saved reports and the isolated relay report path.

## November 13, 2026: Equipment Lab release 1.2.0, Panasonic PT-DW830 lamp access and PT-RZ970

- Adopt shared Equipment Lab release 1.2.0: 46 entries, the confirmed 43 plus P01, P02 Panasonic PT-DW830 and P03 Panasonic PT-RZ970. Both projectors open in the inspector, sit under Video and projection, and join the offline set.
- The PT-DW830 is built around lamp and air filter access. Its lamp unit cover opens, each lamp unit pulls out and the air filter case slides out, as five named states with a row of state buttons. Choosing a part that is hidden while the projector is closed opens the state that shows it, and a link can name a state.
- Practice lists Panasonic's lamp replacement and air filter steps in order, under its warnings, with a button on each step that shows its part on the model. The steps are a summary; the operating instructions are the reference. Nothing here operates a projector.
- The inspector reads service joints, states and procedures from a package definition. Packages without them are unchanged: no state row, no movement, the same framing.
- Cache generation `v20261113-equipment-lab-panasonic`. Brief: `docs/equipment-lab.md`.

## November 13, 2026: Projctl details control surface

- Projector Details opens the reviewed control layout: a larger lens pad with minus and plus focus and zoom and a full-width Stop lens, picture tiles for every reported test pattern with Clear pattern, the projector's heat reading, and a browser session timer kept under `projctl.sessionTimer.v1`.
- Show heat outside Thermal watch only for a current Watch or Hot reading, as a card chip and a header pill that opens Thermal watch. Add thumbnails to the full pattern list.
- No new commands, guards or backend changes; the default cards are unchanged. Brief: `apps/projctl/docs/details-controls.md`.

## November 13, 2026: Projector connection recovery

- Keep a PJLink status session open across polls, recover closed sessions and
  support projectors that require authentication on every query.
- Preserve complete status reads and cancellation while serializing controls
  with polling. Release held sessions when a configured driver is replaced.
- Validate Panasonic echoed replies and reject mismatches promptly.
- Cover session reuse, close recovery, command isolation, cancellation and
  complete status freshness with loopback regression tests.

## November 13, 2026: Resumable rig acceptance runner

- Use an OS-held journal lock so a forced process exit or restart cannot leave
  a stale lock blocking resumed acceptance. Test forced exit and journal reuse.
- Add a Python operator runner that collects existing relay and Screen Check
  evidence, retains failed attempts and produces a per-lane acceptance report.
- Require recorded release windows for disruptive test observations and distinct
  before/after evidence for display recovery. Preserve the separate EDID package.
- Add isolated regression checks for resume, evidence integrity, release expiry,
  missing evidence, simulation rejection and read-only network collection.

## November 13, 2026: Screen checker 1.0.2 review improvements

- Clear stale action feedback on checks and reconnects; distinguish unknown rows
  and expose complete row summaries and shortcuts to keyboard/accessibility users.
- Separate the injected UI model from views, bound event-burst postponement, and
  use an OS-held instance lock with existing-window activation.
- Save reports privately and atomically; validate opened profile files, including
  rejection of non-regular inputs without waiting for a pipe writer.
- Build clean bundles, verify extracted archives and preserve toolchain/checksum
  evidence. Add model-transition, boundary, file and lifecycle regression checks.
- Document operator recovery and all ten review areas, retaining explicit
  minimum-OS, Studio hardware and notarization acceptance boundaries.

## November 13, 2026: Screen checker 1.0.1 edge cases

- Preserve successful screen readings when report storage fails, and re-read
  displays after the Save dialog so exports cannot reuse a stale passing result.
- Reject duplicate display IDs, truncated/unstable snapshots, interlaced and
  stretched modes, malformed command-line options and oversized profiles.
- Keep the profile protected during export and label uncommitted local builds.
  Regression coverage increases from 21 to 57 cases; physical Studio acceptance
  and Apple notarization remain separate.

## November 13, 2026: Projector operator console

- Bound reviewed browser targets to opaque relay revisions, corrected Panasonic factory input labels and preserved detailed recovery errors.
- Added optional next-action highlights, browser-local preferences, model-scoped favorite patterns, preset-name templates and read-only projector comparisons.
- Fixed narrow-card power text and exposed active patterns outside the quick choices.

- Made projector warnings and faults prominent with a labeled banner and matching card border.
- Enlarged each projector power state and restored a two by two grid on medium screens before the individual-card layout.
- Added a permanent All Projectors tab with target review and explicit confirmation before every group command. Group Clear and HDMI recovery verify each device.
- Put shutter, power, quick patterns, Clear pattern and Reset to HDMI on each projector card. Controls is the default view. Tools and Details hold secondary functions.
- Reset to HDMI clears the test pattern, resolves the device source and verifies fresh feedback. Partial failure, stale feedback, ambiguous HDMI and changed assignments are reported on the affected card.
- Desktop shows the full rig. Medium screens show a two by two grid. Phones and short windows provide direct A to D selection with the same primary actions.

## November 13, 2026: Native show screen checker

- Added a lightweight macOS menu-bar checker with on-demand and login checks,
  display-change detection, model/count verification, actual pixel and refresh
  readback, and local report export. It flags scaled, mirrored, missing and
  unexpected outputs without changing hardware or display modes.
- The initial five-output profile comes from the production readback; identical
  portal models are checked as a pair. Studio installation and login/reboot
  acceptance remain separate from source and packaged-app validation.

## November 13, 2026: Video Engineering Daily

- Backfill November 9–12 and add Edition 037 for November 13. The five lessons cover JPEG XS line latency, HDR graphics white, shutter angle, lens shift and RTP retransmission. Each includes an illustrated story card.

## November 13, 2026 · Projctl documentation reconciliation

- Distinguished source-checkout tests from installed-package acceptance checks.
- Labeled the controller runbook as a deployment template and made verified private venue procedures the show-operation reference.
- Clarified independent playback command paths, the single-relay operating arrangement, remote-access acceptance and model-specific shutdown readback.

## November 13, 2026: Console panels on small phone screens

- On a phone held sideways (844 x 390) the Equipment Lab page showed four tall switcher buttons and no panel; its 3D picture was 20 px tall. The page chooses the phone layout on short screens, and at 720 px and wider a rule meant for the switcher inside the view strip (`flex-basis:100%`) took the full height of the column instead of the full width of a row. The shared console stylesheet now keeps the phone switcher a bar at any width, and the picture is 448 x 194 px at that size. Other consoles are unchanged: seven already carried their own correction, and before-and-after screenshots of every pack in the console, the retained family builds and the standalone Calculator match, apart from Show Control's clock.
- At 320 px wide the page ran up to 53 px past the screen, which cut off the theme button, the full-screen button, the Reference tab and the right edge of every panel. The page column grew to fit the four switcher labels. It now stays the width of the screen, and the header and the switcher each fit on one row.
- The model inspector lays out by the size of its own panel, so it behaves the same on the page and inside the AV console. A short panel drops the hint and the collection line. A short, wide panel puts the picture beside the item list at the full height of the panel. Anything that still cannot fit scrolls inside the inspector; the hint no longer sits on top of the item list. At 320 x 568 the picture is 260 x 120 px, where it was 45 px tall. Inside the console at 844 x 390 it is 195 x 212 px, where it was 93 px tall.
- On narrow panels the view buttons stay on one scrolling row, with a faded edge while more follow, and a focused button scrolls fully into view. On a phone held upright (390 x 844) the Barco's picture grows from 187 to 236 px. View buttons keep 44 px targets on short screens; they were 32 px.
- `npm run test:equipment-lab-browser` now checks, at every size except 320 x 256, that the page frame and its controls are on screen, the switcher is a bar, each open panel has a body, the picture is at least 120 px tall on a sideways phone, no part of the inspector covers another, and every control can be reached. It adds 320 x 568 and the console route at both phone sizes: 163 layout cases and 104 panel checks for C02 and P01 in both themes. Run against the previous build it fails in 40 of those states, all at 844 x 390 and 320 x 568.
- Cache generation is now `v20261113-console-phone-panels`.
- Sizes are emulated in Chromium. No physical phone or WebKit browser was checked. At 320 x 256 the header, view strip and switcher still leave the panel no room. Details: `docs/equipment-lab.md`.

## November 12, 2026: Equipment Lab tab is now Video and projection

- The Equipment Lab splash tab that holds the switcher, shading panel, PTZ camera, joystick and the Barco UDM-4K22 is named Video and projection. It was Video & PTZ, which did not cover the projector. The same name appears as the group heading in the results and as the discipline of each entry in the selected-equipment sheet. On narrow screens the tab still reads Video.
- Only the label changed: the discipline id, the entries in it, their counts and every link are the same. The AV console bundle is unchanged, and the offline cache generation stays `v20261112-equipment-lab-projector`.
- In phone landscape (844 x 390) the longer name takes two lines in the discipline rail; all six tabs still fit.

## November 12, 2026: Console opens without site storage, saved pages on server errors

- The AV console opens when the browser refuses site storage (every cookie blocked, some private and embedded contexts). It rendered nothing, because reading `window.localStorage` threw while the packs mounted. The shell now checks first, gives the page a stand-in that holds nothing and refuses writes, and shows a notice that nothing can be saved and work lasts for the visit only. Saves, drafts and layout writes report their failure as they do for full storage. A browser where no stand-in can be installed gets a plain message. Details: `docs/av-suite-shell.md`.
- The offline worker answers a page request that gets a server error (5xx) with the saved copy of that page, or the saved console, and passes the error through only when nothing is saved. Install now reads every asset past the browser's HTTP cache, so a copy fetched just before a deploy is not stored as the new generation.
- The console page's link preview uses the AV by Dave card (`img/av-by-dave-og.png`) with its size and description, as the other AV pages do. It used the System by Dave banner.
- `docs/launch/checkout.md` no longer says the draft Field Kit page is unlinked; the console links to it.

## November 12, 2026: Equipment Lab adds the Barco UDM-4K22

- Equipment Lab imports shared release 1.1.0 at `27561a2`: the confirmed 43-entry family plus P01, the Barco UDM-4K22, in a new Projection collection. The library, splash and counts now read from the catalog, so they show 44 entries.
- The 3D inspector loads any catalog entry whose representation is a GLB package. It was fixed to the Cartoni Maxima 30. Each package gets the same manifest, hash, frame, ID and label checks, and brings its own item list, view presets and orbit limits. The Cartoni's ten control IDs, deep links and behavior are unchanged.
- P01 has 26 selectable parts grouped as body, input and communication, and lens, six views including the connector side, and a line under each part saying what supports where it is drawn. It opens on the local keypad, because selecting the body highlights the whole projector. Practice says the model has no practice mode. Reference lists the package downloads, Barco's documents and what is not established.
- The model is approximate and not qualified. Barco publishes the body size, the mass and the face that carries each part; sizes and positions within each face are approximate or assumed.
- `scripts/equipment_lab_release.mjs` accepts the family plus the additions each known release names, checks every native package against its own manifest, and still refuses a release it does not name.
- The projector's manifest, definition and GLB join the offline set. Cache generation is now `v20261112-equipment-lab-projector`.
- `npm run test:equipment-lab-browser` exercises both packages the same way, covers 135 layout cases, and now loses each package's graphics context on purpose to check that the notice and the item list remain.

## November 12, 2026: Cue Sheet cell editing keeps focus

- Committing a cell edit in Cue Sheet no longer rebuilds the cue table. The rebuild destroyed the control that was taking focus (the next cell on Tab, a clicked cell, the status select between arrow keys), so focus fell to the page and the next keys ran as shortcuts: typed words marked cues done or took them live, and Backspace deleted the selected cue. Focus now stays where the operator put it, and the status and layer selects work from the keyboard.
- A cue whose own edit takes it out of the current search or status filter stays in the table while focus is in its row and leaves once focus moves on. Only that row is removed, so the control the operator moved to keeps its caret and selection, and a press in progress finishes before the rows move.
- Cue Sheet shortcuts ignore Ctrl, Cmd and Alt chords. Ctrl+D, Ctrl+G, Cmd+L and Alt+N used to mark a cue done, take the next cue, go live and add a cue, and a modified Delete or Backspace deleted the selected cue.
- `npm run probe:cue-sheet-editing` (`scripts/probe_cue_sheet_editing.mjs`) covers these paths and runs on every pull request. `--cue-sheet-file=<path>` serves another copy of the page; the probe fails all seven checks against the previous one.

## November 11, 2026: Field Kit download page link check, console offline status

- The Field Kit download page (`field-kit/thanks/`) now shows its download button and "your payment went through" line only for the share link registered by SHA-256 in `fieldKit.download.sha256` (`js/sbd-launch-config.js`). Before, any address carrying a Google Drive, Dropbox, OneDrive or SharePoint link and any `cs_…` value produced a page that confirmed a payment and offered that file. No hash is registered yet, so the page shows "email me" for every link until Dave registers the real one with `npm run hash:field-kit-link`. Steps and reasoning: `docs/launch/checkout.md`.
- `npm run probe:field-kit` covers the registered link, a crafted address against the shipped config, unregistered links and malformed hashes. `npm run smoke:field-kit-checkout` fails when checkout is live without a registered hash.
- The console's Status menu reports the real offline state. It showed "Offline cache preparing" for every state except ready, including a cache that failed or a browser that cannot keep one; those now read "Offline not ready. Stay online.", "Offline unavailable. Keep your connection." and "Offline use is not available in this browser."

## November 10, 2026: Projctl review hardening

- Bound OSC and text TCP cue input (4 KiB packets and lines, connection, idle and in-flight limits) and log failed asynchronous cues. Add optional `PROJCTL_OSC_ENABLED`, `PROJCTL_TCP_ENABLED`, `PROJCTL_CUE_HOST` and `PROJCTL_CUE_ALLOWLIST` controls; existing cue exposure defaults are unchanged.
- Validate PJLink handshakes, reply class and command, setter acknowledgements and outbound command grammar, which blocks CR/LF injection through input values. Bound reply and discovery sizes, and report unsupported optional telemetry as unknown instead of carrying earlier values forward.
- Limit JSON request bodies to 64 KiB (login 4 KiB) with a 10 s arrival timeout and explicit 400, 408 and 413 errors. Add HTTP header and request receive timeouts and a 64 KiB WebSocket frame cap.
- Honor forwarding headers only from `PROJCTL_TRUSTED_PROXIES` (default loopback, the `tailscale serve` hop). Bound the login throttle, forget expired records, never evict active lockouts, and recheck the lockout after the login body arrives. Details: `apps/projctl/docs/security-hardening.md`.

## November 8, 2026: Video Engineering Daily

- Add Edition 032, DisplayPort MST shared capacity, with a VESA sourced lesson,
  time slot and branch diagram and matching SVG/PNG story card. Preserve prior editions.

## November 7, 2026: Frozen control polish

- Open Stage facing the set with the complete A-D projection beams in frame. Keep projector inspection, coverage, plan and side presets, original geometry and manual room-layer choices.
- Resolve gear and signal-flow identities from the connected relay, correct the recorded A Panasonic PT-DW830U entry, and distinguish recorded, simulated, unassigned and conflicting lanes.
- Align Frozen references and the simulator with A=P1, B=P2, C=P3 and D=P4. Add an explicit backed-up migration that preserves device settings, preset targets and previous event numbers. Existing installations require an external-cue review before migration.
- Preserve the deployed compact workspace and public Stage inspector. Keep primary navigation directly accessible on phones, suppress duplicate embedded Notes headers, and accept theme updates from the actual controller parent.
- Keep expanded connection details in the page flow, constrain Room layers to the drawing panel, and let phone Stage controls and planning fields scroll together without covering one another.

## November 7, 2026: Video Engineering Daily

- Add Edition 031, Return loss and reflections, with a sourced calculation,
  power reflection comparison and matching SVG/PNG story card. Preserve prior editions.

## November 6, 2026: Video Engineering Daily

- Add Edition 030, ST 2110 essence routing, with a SMPTE sourced lesson,
  independent flow diagram and matching SVG/PNG story card. Preserve prior editions.

## 2026-11-06

- Reconnect saved projector targets with bounded cancellable polls and independent retry delays. Keep stale telemetry visibly last known, restore controls only after fresh feedback, and stop background discovery from changing saved IPs. Manual discovery reports its limits/errors and refuses ambiguous identity updates; reconnect never replays hardware commands.

- Compact the Frozen workspace into one desktop navigation row or two narrow rows, with a labelled phone menu and shared theme. Give public Stage a full canvas, one planning toolbar, a selected-projector overlay inspector, separated A–D markers and an unobstructed room/beam overview. Preserve the snow splash, browser notes, shared tasks and private hardware-control boundary.

- Keep all four projector summaries visible above one selected control/lens dock, with live alarms, compact desktop framing and accessible phone flow. Add explicit Eastern power scheduling with disabled saves/edits, separate activation, fixed target identities, next-run/status/audit and durable no-replay occurrence handling. No show times or active schedules are supplied.

- Redirect the portfolio Pages copies of Frozen home/Stage to the working managed WST origin while preserving its same-origin viewer bundle.
- The Frozen workspace home is the snow splash: aurora, canvas snow, a staggered Frozen title and frosted destination cards. Routes, the theme toggle and the same-origin CSP stay as they were. Snow and the title reveal pause off Home and do not run when reduced motion is requested.

- Add a guarded per-projector lens workspace with supported Fine/Normal/Coarse steps, explicit focused arrow-key opt-in, release/Stop behavior where supported, readbacks and confirmed rig-preset recall. Show command acknowledgement separately from actual state; fresh confirmed shutters expose only the opposite action, while unknown or stale readings retain explicit choices.

- Report lens verification as unknown when the post-recall status read fails, rather than comparing retained cached positions and showing a false match. Keep rig cards responsive to their actual pane width and contain control labels in narrow views.

- Projctl adds six primary views, dedicated A-D projector details, shared documented gear/catalog/signal-flow references and the canonical Throwline calculator. Forward-integrate guarded Pulse lens preset recall and password aliases, plus cached projector signal and bounded computer-display readouts with explicit unavailable EDID. Preserve managed settings and host assignment; no automatic hardware action.

- Combine Notes/tasks, projector reference, Rig and Stage in one controller workspace. Notes remain browser/address-local; shared public tasks retain their separate service. Stage opens directly with the room and recorded projectors, and the public hub can connect an existing private controller in place.

- Projctl combines an opt-in approximate room preview with optical scenarios, roof/wall/balcony/seat controls, visible A-D markers and purposeful Projectors/Coverage/Plan/Selected side cameras while preserving true enclosure sizes, original model/plot data and false calibrated-registration status.

- Add the Frozen workspace with browser-local personal notes, text export, live Eastern date/time and publicly shared D1-backed tasks. Keep projector control private and retain the managed hosting source/deployment receipt.
- Projctl Stage adds local what-if optical scenarios using canonical Throwline calculations, with independent lane settings, D lens comparisons, reset to the loaded plot and no hardware/settings writes. Private unregistered venue models remain separate appearance references without planning overlays.

- Projctl adds a supervised macOS runtime and one launcher that waits for relay health, preserving the private rig and app settings during migration. The live controller reports relay availability separately from device reachability, including last success and sanitized failure reasons over WebSocket updates. HDMI is the preferred input with an explicit per-device or all-device reset resolved from supported metadata. Saved-rig read errors now stop safely; settings writes use atomic replacement.

- Equipment Lab opens on a searchable 43-entry splash library with discipline and collection filters, model previews and an equipment sheet. Existing equipment links keep opening their workspace; the Cartoni reference retains all ten controls. NNC previews use approved source on a lighter stage. Route the Pages copy of the managed WST Stage to its owning service so its service-relative assets do not block domain publication.

## November 5, 2026: Stable projector order

- Keep Rig positions A, B, C and D visible when a lane is unassigned, with
  unassigned devices in a separate expandable section.
- Use drawing identities and models on Rig and Stage cards while preserving
  existing relay IDs, device assignments and command destinations.

## November 5, 2026: Projector image shift directions

- Add independent per-projector horizontal and vertical shift reversal settings so
  operator labels can follow the projected image on mounted or mirrored installations.
- Preserve legacy mappings, device-native API directions, focus, zoom and drawing views.

## November 5, 2026: Video Engineering Daily

- Add Edition 029, Rolling shutter row timing, with a Basler sourced lesson,
  timing comparison diagram and matching story card. Preserve previous editions.

## November 4, 2026: Video Engineering Daily

- Add Edition 028, Processing depth and input depth, with an EIZO sourced
  lesson and matching diagram and story card. Preserve previous editions.

## November 3, 2026: Dimensioned projector references

- Add optional metric plot metadata for lens offsets, enclosure dimensions and
  supplied mounting heights. Preserve unknown heights in a labeled plan view.
- Remove the invented balcony rail and duplicate scenic elevation from the 3D
  adapter. Keep colored coverage, correctly sized portrait bodies and clickable
  lane controls, with explicit limits on physical clearance claims.
- Preserve both plan rays regardless of the front polygon's starting vertex
  or winding order.
- Verify metric and legacy plots, renderer interaction, mobile layouts, existing
  relay controls and the separate private Building view.

## November 3, 2026: Video Engineering Daily

- Add Edition 027, Quad link image mapping, with an AJA sourced lesson,
  SQD quadrant diagram and matching story card. Preserve previous editions.

## November 3, 2026: Private building models in Projctl

- Add a metric Building view beside the existing drawing views, with optional
  drawing and LiDAR layers, camera controls and a preview fallback. Preserve
  saved rig assignments and keep geometry inspection free of device commands.
- Serve local venue bundles behind the relay's existing authentication, with
  bounded reads, embedded GLBs, checksums and fixed asset roles. Keep actual
  venue geometry private and bundle the pinned Three.js loader for offline use.
- Verify source-only and model-only installations, existing bulk power behavior,
  mobile layout, lazy layers, idle/hidden rendering and context recovery.

## November 3, 2026: Throwline in projector Stage

- Embed the canonical Throwline 3D viewer in Projctl with colored coverage,
  crossed throw references, orbit/zoom/camera presets and clickable projector
  models routed to the current lane's guarded controls. Keep Front and Plan.
- Label diagram scale and illustrative mounting heights. Preserve private plot
  storage, rig identity, show lock and command ownership; no optical claims or
  job imports. Package the existing local renderer for standalone installations.
- Verify inert model activation, drag rejection, camera and layer changes,
  current slot targeting, idle/hidden rendering, context recovery and WebGL
  fallback alongside the existing simulator and responsive checks.

## November 3, 2026: Projector stage view

- Add front and plan views with colored coverage layers and clickable projector
  keys that open the existing controls through current drawing lane assignments.
  Show reported power and shutter separately from the drawing reference.
- Load a validated private plot beside the active rig without publishing venue
  geometry. Keep missing or ambiguous lanes unavailable and preserve Show Lock,
  offline gates, keyboard focus and existing cue routes. Link to Throwline as a
  separate planning workspace without transferring data or control authority.
- Add plot validation, slot reassignment and browser coverage for both viewpoints,
  themes, keyboard operation and six viewport sizes.

## 2026-11-02

- Projector control: add optional drawing lanes with letter badges, target names,
  orientation and matching accents; retain slot IDs and cue routing when cards
  sort by lane. Setup validates assignments and keeps older rigs compatible.

## November 3, 2026: Frozen projector control desk

- Add light ice and dark aurora themes, a snowflake mark, mobile bottom navigation, searchable command history and accessible adjustment dialogs. Preserve focus across status refreshes and unsaved setup fields across snapshots.
- Discover Barco input names and picture ranges from the connected device. Use bounded lens targets, wait for stopped feedback, expose Stop lens and prevent overlapping movement. Report unavailable alarm telemetry explicitly.
- Add protocol and browser regressions for discovered controls, movement completion, keyboard focus, disconnected controls and six viewport sizes in both themes. Physical rig acceptance remains separate.

## November 3, 2026: Projctl bulk commands and relay reliability

- Confirm All Power Off once for the displayed reachable targets, then dispatch to each with per-projector results. Keep individual confirmation, bind tokens to the action and connection settings, and skip newly online/reconfigured targets until reconfirmed.
- Continue OSC/TCP bulk cues after a slot fails; reject malformed power/shutter arguments and safely drop malformed OSC datagrams.
- Require a successful Barco core status query before reporting it online, and enforce Show Lock for picture controls as well as lens, pattern, input and power off.
- Add isolated relay/protocol regressions and browser checks for bulk confirmation, live picture locking, both themes and desktop/phone containment to the pull-request contract job. Saved rigs and cue addresses are unchanged; physical projector testing is still required on the installed relay.
- Mark the relay's control and login pages noindex and account for them in the indexing inventory.

## November 2, 2026: Video Engineering Daily

- Add Edition 026, Active HDMI cable direction, with an Extron sourced lesson,
  matching diagram and SVG/PNG story card. Preserve previous editions and behavior.

## November 1, 2026: Field Kit checkout

- Wire the AV by Dave Stripe Payment Link ($12) into `js/sbd-launch-config.js`, finalise the Field Kit delivery, statement descriptor (AVBYDAVE FIELD KIT), refund and licence text, and remove the DRAFT markers, so the Buy button opens. `fieldKit.download.sha256` stays empty until Dave registers the kit share link, so the thanks page keeps the email-me card.
- Index `/field-kit/` on avbydave.com only while checkout is live: the source stays noindex and the publish step swaps it, with a matching avbydave.com sitemap entry (`scripts/field_kit_launch.mjs`, `scripts/gen_sitemap.py`, tested in `verify:domain-sites`).
- Add the avbydave.com/frame-sync/ Reel short link, a noindex redirect to systembydave.com/demos/frame-sync.html that keeps the query string.

## November 1, 2026: Video Engineering Daily

- Add Edition 025, LED refresh and shutter exposure, with a Brompton sourced
  lesson and matching diagram and story card. Backfill October 31 as Edition
  024, B frame reordering, with an AWS sourced lesson and matching assets.
  Preserve all prior editions, chronological numbering and calendar behavior.

## October 30, 2026: Vite development server patch

- Upgrade Vite from 6.4.4 to 6.4.5 for GHSA-8g5g-mxqh-grgj and raise the minimum compatible version. Add a loopback regression proving raw/import queries cannot retrieve a denied synthetic file, enforced by the existing pull request contract job.

## October 30, 2026: Brand reference policy and reading controls

- Add a restrictive content policy to the noindex brand reference, allowing its existing Google font sources and local navigation script while blocking connections, inline scripts, objects and forms.
- Preserve all seven reference sections and artwork with light/default and dark reading themes, keyboard section tabs, bounded reading, URL history, print expansion and no-JavaScript access.

## October 30, 2026: Platform setup documentation

- Declare Node.js 24 for local package tooling, matching CI, with `.nvmrc`.
- Include the venue walk publishing domain in repository orientation and the domain source map. Replace stale pre-cutover wording while preserving the separate authenticated acceptance gate.

## 2026-10-30

- AOM Copy text now reports confirmed clipboard results and offers selected
  manual-copy text when permission or the fallback fails. Preserve an editor
  opened during a pending permission request.

- AOM now preserves existing saved bytes after failed reads or invalid saved
  JSON. Block autosave of fallback sample data, retain visible failure feedback,
  and offer an exact original-text download plus explicit reload retry.
  Disposable local and artifact storage fixtures cover the failure boundary.

- AOM show board now has an explicit resource policy and bounded Timeline, Live,
  Turns and Tools views. Preserve the route, saved board key and data, import
  confirmation and photo transcription request. Add keyboard room/session
  controls and dialog focus handling. Mocked scan regression makes no inference
  calls. Source validation and deployment remain separate.

## October 30, 2026: Preserve heatmap exports during sync

- Validate source revisions and stage and compare heatmap exports before replacement. Restore the previous export when promotion fails, and retain its backup if restoration fails.
- Add read-only build parity verification and regression coverage for invalid inputs, copy failures, promotion failures and recovery. Public heatmap files are unchanged.

## October 30, 2026: Davai reference navigation

- Put the skip link first on all fourteen generated reference pages and make its target focusable.
- Add a light default with a saved theme toggle, bounded reading panel, persistent page navigation and a memory layer disclosure. Preserve content, routes, fragments and printable reference.
- Verify generated parity and keyboard, theme, viewport and no-JavaScript journeys in the public contracts workflow.

## October 30, 2026: Video Engineering Daily

- Add Edition 023, Frame rate conversion families, with an AJA sourced
  conversion-family diagram and matching SVG and PNG story card. Preserve
  prior lessons, numbering, calendar behavior and the reviewed release gates.

## October 29, 2026: Add panel short screen verification

- Keep the Add panel list usable on short screens when adding into empty space. Phones can use the available viewport height; short screens omit the decorative placement map.
- Preserve the compact topic menus and native modal from PR #388, restore group and panel focus transitions, and wrap Tab in the modal. Add browser regression coverage for all five Front Office choices, Enter, Space, Tab, Back, Escape, focus return and final-choice placement at nine viewport sizes in light and dark themes. Saved views and application storage contracts are unchanged.

## 2026-10-29: Two-step Add panel menu

- Open the Add panel chooser on search and the group tiles only. Picking a tile replaces the tiles with that group's panels, a Back button and the placement preview; Back or Escape returns to the tiles with focus on the tile just left. The active application's tile is marked.
- Let the chooser use the height below where it opened and scroll only its panel list, so every panel in a group stays reachable (Front Office now shows all five, not two).
- The retained family hosts share the engine, so they get the same two steps over their Common, Planning and Utilities categories; category tiles that hold no panels are dropped.
- Rebuild the AV Suite, AV Calculator and Equipment Lab bundles and bump the AV offline cache generation to `v20261029-two-step-panel-chooser`. Panel types, views, layouts and saved documents are unchanged.

## 2026-10-29: AV workspace topic menus

- Reclaim workspace space with compact console controls and topic submenus with Back, Close and Escape.
- Put project, appearance, status, views, panel recall and layout controls in focused menu pages.
- Make the shared panel chooser enter an application submenu and keep phone panel shortcuts available.
- Move Video diagram controls into topic menus and hide React Flow attribution through its supported option.

## October 29, 2026

- Add Video Engineering Daily Edition 022, Fiber mode and wavelength, with
  its sourced diagram and verified SVG and PNG story card. Daily releases use
  the existing reviewed export and Pages verification path.

- Redirect the eight original AV family routes into the shared console with
  their native pack selected. Preserve the five shared show-context fields,
  per-pack source, saved documents and import/export behavior.
- Retarget public family probes to `/av/?app=<pack>`. Keep detailed previous
  host regressions on ignored build fixtures and exclude those fixtures from
  publication. Add root-console and 42-route browser checks.
- Honor the configured Chrome browser in the retained Audio flow probe so
  publication does not require a separate downloaded headless browser.

## 2026-10-28: Engineering daily archive

- Keep the demos entry and return hub inside the viewport with the existing subject reader, shared neutral light and dark preferences, complete text pagination and direct archive entry. Preserve the existing demo content and links.

- Publish the calendar based Video Engineering Daily reference archive alongside AV demos, with 21 sourced editions and their diagram and story assets.
- Keep selected editions understandable across filtered views, combine the core lesson in Summary, and expose model condition and output beside Signal lab controls.
- Add a reproducible export with metadata, asset validation and content hashes. The authoring archive remains separate from the public snapshot.

## 2026-10-27: Offline console recovery

- Return offline recovery links and cached navigation fallback to the native AV console. Retired Toolbox and Show Console redirect pages are not cached.
- Verify recovery navigation for root and subdirectory scopes with the worker harness; physical-device offline acceptance remains open.

## 2026-10-26 — Domain cutover browser install

- Install only Playwright's headless Chromium shell in the Domain cutover acceptance job, without `--with-deps`. The runner image already provides every Chromium library; the flag only added fonts from the Ubuntu mirror, which stalled at a few kB/s and cancelled the job at its 10-minute timeout, blocking the Pages deploy for all three sites.

## 2026-10-26 — Dependency audit: zod 4 and Vitest 4.1.12

- Upgrade the AV console schema library from zod 3.25.76 to 4.6.7 to clear the high-severity audit failure (GHSA-mrhx-c7xc-m3w5, memory exhaustion validating oversized constrained collections; no 3.x fix exists). The `npm audit --audit-level=high` step in Public site contracts and the Pages deploy was failing on every run.
- Migrate the only zod 4 break in use: single-argument `z.record(value)` becomes `z.record(z.string(), value)` in AV Video, AV Audio, AV Calculator and the shared console drafts. Saved plan formats, storage keys and import/export shapes are unchanged.
- Update Vitest from 4.1.11 to 4.1.12 to clear the moderate `@vitest/mocker` advisories (GHSA-qxg6-89mg-rqv8, GHSA-xp26-3454-mjgp). Rebuilt console bundles are committed.

## 2026-10-26

- Add Equipment Lab as a standalone AV module and four native workspace panels.
- Import the hash-pinned 43-entry shared catalog and unchanged Cartoni reference GLB.
- Preserve existing model links and control IDs, with generic Panasonic context.

## 2026-10-23 — Boxlens social preview

- Give the Boxlens page a dedicated camera-model social card and metadata for its interactive guide and PDF download.

## 2026-10-23 — Camera field guide download

- Add the approved labeled camera field guide as a PDF download on the standalone Boxlens page.

## 2026-10-23 — Standalone box lens model

- Add the public `/boxlens/` AV by Dave route for the existing public Ion Workbench camera model. Preserve the source viewer, selectable controls, reference-accuracy notes and generic Panasonic body; include deterministic home/console links and a direct-viewer fallback.
- Add the route to canonical domain staging without changing Site access or registering another AV workspace panel.

## 2026-10-20 — Deployment correction validation

- Keep the demo hub and both interactive demos on systembydave.com. Remove the unrelated avbydave.com route migration from the sitemap correction; existing domain configuration, canonical URLs and sitemap membership remain unchanged.
- Update the locked Vite build dependency from 6.4.3 to 6.4.4 to clear the high-severity dependency audit failure found during fresh deployment validation. Run the same audit threshold on pull requests before publication.

## 2026-10-20 — Deterministic sitemap

- `sitemap.xml` is now a date-free route list, so `python3 scripts/gen_sitemap.py` regenerates the same bytes on any day, in any clone, mid-merge or after a rebase. It no longer stamps uncommitted (or mid-merge staged) files with today's date, which is what put 2026-10-20 on 15 pages in the `demos-hosting` merge and failed the Pages deploy's generated-file check (as on 2026-10-14 and 2026-09-17).
- The Pages deploy stamps the published `_site/sitemap.xml`, and domain-site staging stamps each site's sitemap, with `--lastmod`: each page's last commit date from full git history. Without full history it omits the dates rather than guess.
- `python3 scripts/gen_sitemap.py --check` fails with a diff when the committed sitemap is stale, and now runs on every pull request in Public site contracts, so route drift is caught before merge instead of on `main`.

## 2026-10-20 — AV by Dave interactive demos

- Add `demos/`: the frame-sync (008) and fault-finding (010) concept demos as public, ungated pages with a hub at `/demos/`, the public shell (skip link, breadcrumb, shared nav), canonical URLs and sitemap entries. GSAP comes from the vendored build.
- Add `demos/demo-shell.js` and `config.js`: optional Umami Cloud analytics (`demo_view`, `demo_start`, `demo_step_4`, `demo_complete`, `play_start`, `email_submit`, `checklist_interest`, `next_demo_click`), and a post-completion email ask that posts straight to the provider. Both stay off until `config.js` is filled in.
- Carry the demo pipeline here: `check-states.js` (every-state layout check), `capture.mjs` (frame-by-frame reel render on Dominic) and the README. Capture and checks run with the shell hidden, so rendered frames are unchanged.

## SmartFade 1248 integration candidate — 2026-10-19

- Add a distinct SmartFade 1248 prototype panel through the existing private gear viewer registration and handshake. Isolate its snapshots by equipment, workspace view and panel without changing Ion keys.
- Publish the inspection prototype on explicit user authorization. Rear geometry and fader travel remain approximate; practice, physical-device and reference-accurate acceptance stay open.

## 2026-10-17 — Gear panel integration candidate

- Add Ion and Universal 2×20 to the workspace panel chooser with an internal viewer, checked handshake, access recovery and per-panel camera snapshots.
- Keep Ion private and online-only. Authenticated cross-origin browser acceptance remains a release gate.
- Update the AV Suite shell browser probe for the new Gear 3D chooser group (11 groups; Gear 3D panels render as framed viewers).
- Fix the gear viewer loading/recovery overlay text colour: use host body text (`--text`) instead of the on-accent `--ink`, which was unreadable in both palettes.

## 2026-10-18 — Theme probe document readiness

- Wait for the navigated document to finish loading before seeding its stored theme or sampling theme contracts. Exclude the previous document while following client redirects; bound the wait to ten seconds and report the URL, document state and stylesheet status on failure.
- A focused exact-source diagnostic demonstrated premature theme sampling in both StagePlotter modes. Five disposable browser cases cover delayed assets, client redirects, genuine wrong themes, missing CSS and an unfinished load. Existing theme/color/contrast assertions and application assets remain unchanged; the original publication failure is retained without claiming its entire cause was reproduced.

## 2026-10-18 — Visibility probe on published AV pages

- Load the fixture's workspace helper from the managed LED runtime, matching the AV destination's inline delivery. The documented deployed-origin command no longer requests a raw helper file that is not published there; the separate offline initializer stays outside the fixture.
- Include the probe module in the existing workspace workflow's path filter. Chromium and WebKit pass the focused checks against published runtime f7dc459. Application assets, cache generation and saved-data contracts are unchanged; preserve the first failed fixture run and physical-device gaps.

## 2026-10-18 — Shared paging visibility compatibility

- Guard missing `Element.checkVisibility` in the two current shared paging helpers and active Cue Sheet/StagePlotter callbacks. Preserve the native default check where available; use layout boxes and hidden light-DOM ancestor contents as the fallback. Synthetic missing-method failures reproduced in live Calculator and LED before the repair.
- Add a focused native/masked API regression to the existing workspace probe. Chromium and WebKit cover both helpers, paging/value preservation and the current standalone/shared-console consumers. Preserve physical older-device and minimum-OS policy gaps; no global polyfill or saved-data change.
- Regenerate embedded workspace runtimes and the native suite bundle, and advance the existing offline cache generation and Stage 3D readiness pin together. Preserve CSS, calculation engines, routes, schemas, keys and original imports.

## 2026-10-20 — Reels-safe capture layout for the demos

- `demos/demo-shell.js`: capture-only `?reels` layout (needs `?drive` or `?auto`, so visitors never see it) that fits the stage's content box into Instagram's Reels safe area (x 60–972, y 252–1500 of 1080×1920). `demos/frame-sync.html` declares its content box (`data-capture-box`). The reel renderer uses it; a glyph-level check of every cut finds no text under the top bar, the caption band or the right-hand buttons. On-screen copy, including "link in bio", is unchanged. `probe:demos-viewport` checks that `?reels` alone changes nothing. Posting checklist: drag the profile-grid crop to the top.

## 2026-10-20 — Demos fit phone widths

- The demo pages (`demos/frame-sync.html`, `demos/fault-finding.html`) laid out 446–539 px wide on 360–430 px phones: the page zoomed out and the stage, breadcrumb and completion panel ran past the screen edge. Cause: the 1080 px stage rendered unscaled until `demo-shell.js` ran, so mobile browsers zoomed the page out at load (1275 px with JavaScript off), and `layout()` then sized the stage from `innerWidth`/`innerHeight`, which report the zoomed-out visual viewport, so it stayed too wide. The stage now starts scaled down in `demos/demo-shell.css`, and `layout()` uses the layout viewport (`documentElement.clientWidth/Height`). New local probe `npm run probe:demos-viewport` (320, 360, 390, 430 px under mobile emulation: width equals the viewport, no horizontal scroll, nothing crossing an edge or clipped).

## 2026-10-20 — beehiiv subscribe link and Stripe checkout prep (AV by Dave)

- Demos: `demos/demo-shell.js` gains a hosted-subscribe-link mode. When `emailSubscribeUrl` in `demos/config.js` is an https `beehiiv.com` link, the post-completion ask becomes a "Send me the next demo" button to beehiiv's subscribe page (new tab, `rel="noopener"`, the visitor's UTM tags or demo defaults). It ships as a marked `[DAVE: …]` placeholder, so the ask is unchanged until Dave fills it in. No CSP change. New local probe `npm run probe:demo-subscribe`.
- Field Kit: Stripe Payment Links chosen. `js/sbd-launch-config.js` ships `provider: 'stripe'` with `[DAVE: …]` Payment Link and price placeholders; checkout now also stays closed until the price is real. New noindex buyers-only download page `field-kit/thanks/` for Stripe's after-payment redirect (the file link lives only in that Stripe setting; known file hosts only, no referrer, query stripped). Delivery, statement-descriptor, refund and licence wording is DRAFT for Dave. The indexing policy now expects 189 unlisted routes.
- Privacy policy: AV by Dave email list (beehiiv) and Field Kit purchases (Stripe) sections.

## 2026-10-18 — Field Kit draft and launch drafts (AV by Dave)

- The frame sync demo's single home is `demos/frame-sync.html` (2026-10-20 entry), published at `https://avbydave.com/demos/frame-sync.html`. This branch's earlier duplicate `frame-sync/` page, its `js/sbd-signup.js` signup, its sitemap and domain-site entries and its reel capture script were removed before merge. `frame-sync/` was never on `main` or live, so no redirect. The Field Kit page, the launch docs, the reel copy and UTM links point at the demos page.
- Add `js/sbd-events.js`, a no-op launch event dispatcher. Analytics stays off by decision: no provider and no third-party script, so the privacy policy's no-analytics statement stays true (`docs/launch/analytics.md`).
- Add `field-kit/`, a noindex, unlinked Sync & Signal Field Kit draft page: price TBD, blurred preview images of the kit pages (the paid files stay out of the repository), and delivery/refund/licence placeholders marked for Dave. One `fieldKit.checkout` value turns on Gumroad, Lemon Squeezy or Stripe Payment Links (link or overlay, `js/sbd-checkout.js`, provider hosts only). Checkout stays disabled until that value is valid and every placeholder is replaced (`docs/launch/checkout.md`). The indexing verifier now expects 188 routes outside the sitemaps.
- Add local-only `scripts/launch/mix_reel_music.sh` (music under the reel cuts at −14 LUFS with fades; synthesized placeholder bed only) and `scripts/launch/probe_field_kit.mjs` (Field Kit page and checkout interlock against local mocks). Email capture setup for the demos is in `docs/launch/email.md`, with `docs/launch/privacy-email-section.md` as the policy section to apply first (not applied). Reel copy and a posting-day checklist in `docs/launch/`, ready for review; nothing posted.

## 2026-10-18 — Stream and Record independent preparation

- Define test-only typed Stream/Record rows and invented fixtures from the maintained field matrix and the last legacy producer source. Preserve text, blank/custom statuses, duration strings and explicit provenance/link fields in the prospective contract.
- Record preview/cancel/apply/repeat/restore, ordering and optional-module acceptance requirements without enabling either pending import family. AVV-STREAM-KEY-1 remains unanswered; no credential policy, application schema, storage, route or generated runtime change is included.
- Dominic passes Video typecheck and all 82 tests, including four contract/boundary cases; rebuilding Video preserves both asset hashes. Retain the initial AppleDouble transfer-metadata failure separately from the corrected run. Normal PR/publication and physical/operator gates remain separate.

## 2026-10-13 — Audio Speaker status choice parity

- Add the original seven Speaker status choices and labels alongside existing custom entry. Preserve blank/custom/absent/null records and explicit Save; only the selected speaker's status changes.
- Keep status `coverage` (Coverage Checked) independent from the separate coverage field, all other speaker fields, channel statuses and original source bytes. Same-ID changed-source imports still preserve working rows; no schema, key or import-policy change.
- Duncan passes typecheck, 69 model tests, build, AV/23 Rail-worker cases, Throwline/47 and Shader Practice/54. Thirteen browser groups pass, then Inputs expansion is blocked by overlapping panel headers at 844×390 before the probe enters Full screen. Preserve the failed run; no retry or release progression. Remaining browser, CI and published acceptance are open; physical/operator and interruption/power-loss proof is not implied.
- Merge main (2026-10-17): port the Speaker status control into the Audio pack (`apps/av-audio/src/pack.tsx`) after the App→pack refactor, drop the obsolete embedded `/av-video/` iframe probe section that main removed, and move the cache generation to `v20261017-audio-speaker-status` after main's `v20261015-audio-signal-flow`.
- Advance shared cache generation and all intentional consumers together. PR #336's Line Check release at `94b1ce7` is the completed baseline, not evidence for this changed control.

## 2026-10-16 — FMP 3D Gear Models

- Preserve direct explorer links when JavaScript is unavailable and hide the enhanced model launcher until it works. Keep the camera-rig summary visible beneath mobile equipment navigation.

- Add a shared equipment dropdown to all five explorers and repair ATEM label proportions, rear contrast and straight-on inspection views.

- Make 3D Gear Models a primary destination with a prominent hub header link and consistent explorer/reference navigation. Keep existing model bookmarks and local practice controls.
- Show captures of the five actual equipment models, describe supported interactions and group camera/shading simulators separately. Restore mobile FMP return links.
- Export the canonical fmp-suite change with exact provenance and explicitly allowlist the reviewed model previews.

## 2026-10-15 — Audio signal flow

- Add a native Audio Signal flow panel and view with editable devices, directed connections, upstream/downstream tracing and an accessible connection list. Distinguish labelled line level, speaker level and unknown signals; retain unconfirmed routes and device details.
- Offer a reviewed powered-top/passive-sub template without inferring models, quantities, settings or wiring from planning tables. Block known signal-domain mismatches.
- Save the optional graph inside the existing Audio v1 document, preserving old plans, tables, source snapshots and export/import behaviour. Include compatibility and browser regression coverage.

## 2026-10-15 — Specialist panels return to the console

- Restore the seven specialist tools without a native pack (Throwline, LED Wall Calculator, Teleprompter, Show Timer, Cue Sheet, PixelForge, StagePlotter) as chrome-less panels of their own pages in the AV Suite shell: a **Tools** group in the chooser, a default view each, the Rail and All apps opening them inside `/av/`, and "Open full" to the standalone route. The October 14 removal of whole-application tiles was a Codex session's own decision; Dave confirmed on 2026-10-15 that the 2026-10-13 direction stands. AV Calculator remains the native nine-panel pack, and a saved specialist slot renders again instead of a recovery notice; stored view and layout bytes are untouched on opening.
- `scripts/probe_av_suite_shell.mjs` checks Throwline opens as a panel from All apps with its navigation hidden, the Tools group is offered beside the nine departments, every Tools choice renders its page as a panel, and a saved Throwline slot embeds and can be replaced without rewriting the saved view. Cache generation `v20261015-av-specialist-panels`.

## 2026-10-14 — Website release reconciliation

- Retain the approved System/profile subject tabs, pagination and saved light/dark controls; preserve contact/PDF corrections and accessible mobile navigation. AV lands directly in the current console.
- Reconcile the landing PR with the released single AV console. Preserve retired route redirects and current application builds; retain AV social artwork, development-file exclusions and the branded not-found page. Final Dave approval remains required before merging the website stack.

## 2026-10-14 — Individual Calculator panels in the shared console

- Remove all whole-app specialist tiles from the shared chooser and new views. Standalone tools keep their normal Rail links. Existing saved specialist slots remain stored unchanged, with separate-page recovery links instead of iframes. Exercise every native menu choice as a replacement in the same workspace.
- Bound the shared chooser to its placement height and wrap the nine department buttons, keeping the last panel choice reachable. Recall legacy Calculator views by their normalized identity rather than choosing a new default.
- Keep old specialist slots from blocking new native panels: explicit layout edits clear unavailable slots from the working arrangement, without rewriting the saved view until Store/Update View.
- On phones, choosing an already-open panel from another department brings that panel forward even after using a department quick button; the full mixed layout stays intact.
- Complete the ninth native department pack: Audio Delay, Projection, Record Storage, Power Load, Voltage Drop, SPL Distance and Operator Summary can be selected, replaced and mixed with other departments in the existing shared workspace.
- Reuse the Calculator engine, formulas, original inputs, field sets and autosave keys. Scope its DOM queries and styles to its own controls; retain its standalone route. Former shell Calculator tiles display as native controls within their existing bounds without rewriting saved views on opening.
- Keep all Video panel types in the shared chooser even when optional module flags are off. Choosing a panel does not change those flags or save another department's document.
- Extend browser coverage for mixed Calculator/Audio/Video/Lighting views, add/split/replace, reload, isolated saves, field-set recall/export, legacy layout bytes, print cleanup and touch control containment in both palettes. Advance the offline cache generation with its checked consumers.
- Correct the suite root height inherited from standalone Audio CSS, keep the toolbar within two rows on laptops, and compact short-landscape spacing while retaining 44px controls. Short Calculator tiles put labels beside inputs and continue to paginate.
- Fix prepared offline directory routes: the worker now resolves registered directory paths such as `/av/` to their cached `index.html`. Previously the readiness check could pass while a directory-route reload fell through to the offline notice.

## 2026-10-13 — AV by Dave is one console (slice C)

- Make the AV Suite shell the AV by Dave home: `av/index.html` is staged as `/` on avbydave.com (`scripts/domain-sites.json` `landingPage`), canonical to the domain root and noindex at its source path and `/av/` alias. The console opens on an empty **Workspace** view; the Rail's top entry is now Workspace and recalls that view in place, the PWA manifest starts at `./av/`, and the shell registers the suite service worker through `js/av-offline.js` (which now resolves the site root from the registry script wherever the page lives).
- Retire the 34 legacy sheet pages, `av-suite.html` (Toolbox and Show Console), both landing pages and the historical AV Tool Suite index as noindex redirect stubs into the console: sheets go to their owning application (`/av/?app=<pack>`), `av-suite.html` keeps `sbd*` show context and maps `?entry=show` to Show Control. Registry entries carry `retired:'<pack>'`, keep their storage keys for domain transfer and one-time import, and leave `offlineAssets()`, the sitemap and the public counts (18 live tools). `verify:av` checks every stub.
- Remove the Toolbox code (`js/av-suite/`, `css/av-suite.css`), the landing and domain-view scripts, the Toolbox family taxonomy and `family:` Rail references, and the probes that only tested those surfaces (nav dock, suite import, context fill, legacy video pages, save safety, responsive hub, domain views, logistics exceptions, viewport navigation, worksheet viewport). Nav scripts, the Rail's All apps dialog and the theme, gear-reference, indexing, navigation, consistency and cutover verifiers skip retired routes; the AV Video probes register offline through the console.
- Repoint every non-managed Toolbox and Show Console link (site header, home, tools directory, README, Throwline, Stage 3D, Calculator, LED Wall, StagePlotter, CueForge boundary, shader and switcher references, application breadcrumbs) at the console; managed FMP pages keep their `av-suite.html?entry=show&sbd…` links, which the stub forwards. Advance the cache generation to `v20261013-av-suite-retire-sheets`.

## 2026-10-13 — AV Suite shell (slice B)

- Add the AV Suite shell at `/av/` (`apps/av-suite/`, built into `av/`): one shared-engine workspace with shell-owned views (`sbd.avSuite.workspace.v1`, device-local arrangement in `sbd.avSuite.layout.v1`), the production Rail, a chooser grouped by application, and a status line that names the application reporting.
- Convert AV Video, Audio, Show Control, Show Ops, Front Office, The Shop, Infrastructure and Lighting from standalone consoles into panel packs (`apps/<app>/src/pack.tsx`, contract in `apps/shared/av-console/pack.ts`). Each pack keeps its own document, storage key, schema, recovery and explicit Save; the shell mounts all eight in process and namespaces their panel types. The standalone routes mount the same packs with their page chrome.
- Replace each application's separate Plan/Import and Backup panels with one Document panel (AV Video keeps Project). Show Control keeps Setup for cues.
- Host AV Calculator, Throwline, LED Wall Calculator, Teleprompter, Show Timer, Cue Sheet, PixelForge and StagePlotter as chrome-less panels: `?sbdEmbed=panel` marks the page, `js/sbd-nav.js` and `js/sbd-public-nav.js` skip their navigation, `css/sbd-public-nav.css` hides static breadcrumbs, and the Calculator serves its plain page. Rail `tool:` entries dispatch the same cancelable selection as consoles so All apps opens them in the shell.
- Remove the embedded full-application iframes from `/av-video/` and the `probe_show_control_embed.mjs` probe; the family probes drop their AV Video embedding sections and follow the Document panel. Add `scripts/probe_av_suite_shell.mjs` (nine identities recall in place, Calculator and Throwline embed, a mixed Lighting + Video view stores and restores, Save writes one key, no overflow at eight sizes in both palettes) to the AV Video and Pages workflows.
- Register `av/` and its bundle as offline assets, advance the cache generation to `v20261013-av-suite-shell` (worker test and Stage 3D pin), publish `av/` on avbydave.com and regenerate the consolidation inventory.

## 2026-10-13 — AV Suite shell direction

- Record Dave's 2026-10-13 direction in `docs/av-suite-shell.md`: one `/av/` console with a single shared-engine instance, every application mounted as an in-process panel pack, Throwline, LED Wall Calculator, Teleprompter, Show Timer, Cue Sheet, PixelForge, StagePlotter and AV Calculator as chrome-less panels, and the 34 legacy sheet pages retired. Three list-style record panels remain; the repeated Plan/Import and Backup panels do not.
- Mark the October 9 console snapshot Rail, the Rail launcher and the console expansion assessment as superseded or paused. The `/av-video/` host that iframes eight standalone consoles is an interim release, not the product.
- Reset the AV consolidation next-steps record: status red, next step is slice B (shell and pack conversions) then slice C (sheet retirement). No further per-family console or parity slices are dispatched outside the shell brief.

## 2026-10-13 — Audio Line Check choice parity

- Add the original seven Line Check status choices alongside the existing editable text field. Both controls use the same value; custom entry remains available, and saved blank/custom/absent/null values retain the existing display behavior.
- Preserve explicit Save, the existing Line Check/generic-status alias, current changed-source import semantics, original snapshots and independent Input/Patch/Connection fields. This closes a minor choice-control gap, not a broken workflow.
- Duncan passes typecheck, 51 Audio model tests, build, full AV verification/23 Rail-worker cases, Throwline/47 and Shader Practice/54. All sixteen focused browser groups and fourteen embedded transitions pass, including presets, custom entry, old backups, edit comparisons and offline use. Candidate, CI and published acceptance remain separate gates; physical/operator and interruption/power-loss proof is not implied.
- Advance the shared cache generation and its intentional assertions/consumers together, including Stage 3D's named offline pin. Retain PR #335's successful release and earlier cache-pin failures as historical evidence.

## 2026-10-13 — Audio Input status parity

- Correct the missed Stage 3D offline-cache pin after PR #335's first workspace/domain CI runs rejected its mismatch with the new registry generation. Retain both failures; do not weaken the shared verification assertion or alter Audio runtime behavior in this correction.
- Duncan's corrected shared guards pass: Throwline 47 tests, AV 23 checks and Shader Practice 54 tests. Retain the initial Windows Python-alias setup failure and successful process-local qualification; 35 prior runtime/test inputs remain unchanged.
- Expose the original Input List Open, Patched, Checked and Problem states as an independently editable Input status select. Preserve blank/custom/absent values without inference or migration; Patch, Line Check, Connection and original source data remain separate.
- Reuse the existing select, explicit Save and import/merge/backup contracts. No storage key/schema, dependency, shared-engine or workflow change.
- Duncan passes typecheck, 35 model tests, Audio build, full AV verification with 23 Rail/worker tests, and all twelve focused browser groups. Checks cover edit-only-field comparison, Save/reopen/restore, repeat imports, both themes/seven sizes, 44 px reachability, prepared offline edits and fourteen embedded resize transitions. Physical devices, virtual keyboards, process interruption and power loss are not proven.
- PR #334 previously closed the Patch release blocker at `702e287`: both publications and isolated live nine-group acceptance passed. Preserve PR #333's failed publication and repair evidence. This Input slice still needs its own exact-head CI, publication and live receipt.

## 2026-10-13 — Audio embedded resize verification repair

- Retain PR #333 publication failure `38375997754`: the embedded Audio probe timed out on Maximize Inputs after resizing, despite passing premerge and runner checks.
- Observe stale workspace mode after iframe dimensions change and reproduce skipped maximization on the reverse transition. Wait for matching host/iframe modes and stable geometry before selecting mode-specific controls; activate each intended panel first.
- Require phone controls or Maximize/Restore explicitly, retain all data and reachability assertions, and cover fourteen bidirectional transitions. Normal and sixfold CPU-throttled Duncan runs each pass all nine groups.
- Change only verification and release records: no runtime, generated asset, cache or saved-data change. CI, source/destination publication and live acceptance remain separate gates in the repair pull request.
- Include the existing Audio probe in the AV Video pull-request path filter so probe-only repairs run the same verification before merge; no new workflow, commands, timeout or permission changes.

## 2026-10-13 — Audio Patch status parity

- Add an independently editable Patch status select with the original seven states, blank and preserved custom values. Do not change input/line-check/generic status, Connection, original snapshots or storage schemas.
- Add status import/roundtrip/merge/old-backup model cases and extend the existing Audio browser probe for independent edits, embedded operation, responsive reachability and offline reopening.
- Retain the first failed model command caused by transferred macOS metadata. After a verified metadata-free retransmission and recovery-preserving cleanup, the clean command passes 25 tests and the Audio build succeeds.
- Align only the two stale cache-generation expectations; full AV verification and all 23 Rail/worker tests pass. Preserve the intermediate failure.
- Nine focused browser groups pass on Duncan, including independent Patch status, existing Connection behavior, original/legacy preservation, both themes/seven viewports, offline and AV Video embedded use. Correct native-select probe targeting without weakening data assertions. Exact-head CI/review, merge, publication/live and physical acceptance remain distinct release-ledger gates.

## 2026-10-13 — Audio connection parity

- Expose Input List's existing `conn` as Connection in Audio's working Inputs panel. Preserve arbitrary/blank values, original row objects and exact source JSON through import, edit, Save/reload and backup restore; unchanged-source repeats remain rejected and changed-source merges preserve nonblank operator edits.
- Keep old Audio backups compatible without migration or automatic writes. No storage key/schema, status semantics, RF/comms or shared document change.
- Add six model cases and a focused six-group browser probe to the existing AV Video CI/publication command. Repair Windows test discovery using the established app-root/relative-glob pattern.
- Keep expanded records in one bounded list scroller, use 44 px inputs and make the existing full-screen toolbar fit short displays. Short-screen and embedded tablet acceptance explicitly uses Full screen/Maximize; it is not a claim of simultaneous three-panel field visibility.
- Duncan passes typecheck, twelve model tests, build, nine Rail/worker regressions, both themes at seven sizes, prepared offline editing and independent AV Video embedded use. Exact-head CI, merge, publication and live checks remain separate release-ledger gates.

## 2026-10-13 — Calculator theme alignment

- Restore the established Stage Slate first-use default, correcting the native conversion's light-default drift. Stored Light, Dark or System choices still win; the calculation engine is otherwise unchanged.
- Verify that Calculator starts with the same theme as its AV Video host and follows live Light/Dark/System selections. Preserve no-JavaScript, compact startup-error, calculation, field-set, layout, print, offline and independent-data acceptance.
- Roll the offline cache generation for the correction. PR #330 is merged at `12931bd`; its source publication is running, and final corrected publication/live acceptance remain required.

## 2026-10-12 — Calculator working panel candidate

- Reuse the shared console engine for six calculation panels and Operator Summary, plus optional Show context. Preserve the original DOM controls, formula/normalization engine, field sets and shared LED working values instead of duplicating calculation logic.
- Add default task views, close/reopen, move/resize/maximize, keyboard menus and independent versioned stored views/device layouts. Values retain their existing autosave semantics; Save views is separate and refuses unreadable or changed view records.
- Keep the route, named-set review/import/export and summary commands. Adopt light-first theme behavior on Calculator only, panel-local pagination, bottom phone navigation, short-height controls and standalone/embedded presentation.
- Preserve navigation, six calculator descriptions and the field safety warning without JavaScript. Surface existing startup storage errors immediately in compact Controls; add regressions for both review findings. All eleven runner browser groups pass after correction.
- Add type/model/build/browser and committed-output gates to existing CI/publication workflows, preserving original field-set and viewport assertions with native-panel navigation. Existing PR gate budget increases from ten to fifteen minutes for the additional serial consumer; no new workflow or dependency.
- Front Office correction PR #328 passed final source/destination publication and all nine isolated live groups at `c6ed44c`, with fourteen exact runtime hashes before/after. Lighting PR #329 passed all nine checks, both publications and all nine isolated live groups at `c5cbd90`, with fourteen exact runtime hashes before/after on October 13. Calculator passed its final eleven-group runner suite; CI/publication/live gates remain separate.

## 2026-10-12 — Lighting native working panels

- Add Fixtures, Fixture details, Focus, Plan/Import and Backup using the shared AV console workspace, standalone and embedded. Retain all twelve fixture fields, show metadata, status/focus/search, confirmed removal and duplicate-start warnings; no footprint or DMX-control claim.
- Extract the existing normalization and PlotForge mapping into a pure model, checked against the retained original functions. Preserve the document/legacy keys, ID repair, source-only PlotForge fields, existing limits and optional version-1 views; add separate guarded draft/layout recovery.
- Keep Save explicit with byte-baseline, Web Lock and write/readback guards. Refuse unsafe stale imports/saves; verify unreadable-original recovery before replacement; never label an empty download as an unreadable original when reads were denied.
- Add twelve model tests, nine-group browser coverage, generated-output PR/publication gates, native offline assets and transfer inventory. Typecheck, model tests, build, 23 Rail/worker checks and all nine browser groups pass on Duncan, including every control at nine sizes/two themes, offline reopening and actual AV Video embedding. Exact CI/publication/live proof remain separate.
- Preserve first failures: DOM iteration/test-environment typing fixed without a dependency, Windows generator-input line endings reconciled to canonical bytes, asynchronous draft-discard assertion waits for actual completion without weakening saved-record equality.

## 2026-10-12 — Front Office read-denial backup and publication gate

- Refuse Export when startup storage reads failed and no original bytes were obtained. Explain that no original backup was created; do not label an empty working document as the original. Readable originals and export after write failure retain their existing paths.
- Add an explicit no-download browser regression for denied reads. Carry Front Office's existing type/model/build/browser checks and generated-output parity into the production publication workflow, with deployment-workflow changes covered by the PR gate.
- Roll the shared offline cache generation for the corrected native bundle; retain all existing storage keys and registry counts.
- Record PR #327's exact-head green merge at `f1eb365`; publication and live acceptance remain separate. Scope the next Lighting native-panel conversion without claiming it is implemented.

## 2026-10-12 — Front Office native panel candidate

- Add working Jobs, Clients, Venues, Job updates, Advance import and Backup panels with the existing shared workspace engine; preserve the current client/venue/job model and specialist boundaries.
- Retain v1 documents, explicit identity binding, exact Show Advance originals and guarded Save; add optional stored views and separate draft/layout recovery. Unfinished forms survive panel and job selection changes and must be applied or cleared before Save, export or replacement.
- Preserve unreadable original bytes before recovery, stale source/tab protection, existing import limits and independent embedded operation. No new runtime dependency or shared-engine rewrite.
- Add native source/build, nine compatibility tests alongside the eight original model tests, isolated browser acceptance, generated-output CI checks and offline/transfer inventory updates. Publication and live acceptance remain separate gates; physical devices, virtual keyboards and real interruption/power-loss acceptance are not inferred.
- Duncan passes all nine native browser groups in both themes at nine sizes, with offline reopening and actual AV Video embedding. Short-height validation and refused Save feedback stay visible. Full transfer assertions pass on Windows but cleanup exits nonzero; normal Linux CI remains the complete command gate.

## 2026-10-12 — Infrastructure touch panel acceptance

- Keep focused fields inside the existing bounded record panel with scroll padding, including the short-height layout. The unchanged full-containment and 44 px checks pass for all six panels in both themes at nine sizes.
- Retain measured clipping diagnostics in the browser probe and correct Stage 3D's offline-readiness pin to the existing Infrastructure cache generation.
- Duncan passes typecheck, sixteen model tests, build, 23 Rail/worker tests, 47 Throwline tests and all eight native browser groups, including independent embedded Save, recovery, stored views and offline reopen. CI, publication and live proof are tracked separately in PR #325; physical-device/operator acceptance is not inferred.
- PR #325 is merged and published at `0d08fc5`; nine exact-head checks, both publications, eight live browser groups and eight-asset parity passed. Preserve the first live-manifest failure as a verification-list correction, not an application repair. Refresh the rollout/projection and scope Front Office's next native panel conversion without claiming it is implemented.

## 2026-10-11 — Infrastructure native console candidate

- Add six working panel types for Power, Network, Cable, Issues, Plan/Import and Backup using the existing model and shared console engine.
- Preserve v1 plans, original legacy objects, arbitrary existing statuses, explicit Save, Web Lock/stale-tab guards and independent embedded operation; add optional stored views and console-local draft/layout recovery.
- Add typed source, generated entry/assets, eleven compatibility tests and a native browser probe retaining the earlier stale-save/import/theme/containment scenarios.
- Typecheck, five original plus eleven native model tests and production build passed. Correct the omitted Infrastructure draft notification and stale cache-version expectation after reproducing both failures; the full AV source gate and 23 Rail/worker checks now pass.
- Tighten native probe targeting to distinguish record dropdowns from their named regions, and wait for the current Save to clear unsaved state instead of accepting a prior success message. Preserve the original failures and exact saved-value assertions.
- At checkpoint `b098126`, five functional browser groups passed, but the light 1024×768 tablet field-containment check failed for Power's Issue / blocker control. This historical failure is retained; the October 12 entry records its bounded repair and subsequent acceptance.

## 2026-10-11 — The Shop working console panels

- Convert the existing worklist, item inspector, plan/import and backup controls into four native panels on the shared AV console engine, standalone and inside AV Video.
- Keep Shop v1 plans, quantities, all four reviewed legacy imports, source originals and explicit Apply/Save. Compose optional stored views and separate guarded draft/device layout keys; panel operations never change readiness or another tool's records.
- Preserve damaged-save bytes before replacement, stale-source/tab guards, unknown versus zero quantities, pending form edits across panel switches, shared themes and offline assets.
- Add typed source/build, compatibility tests and isolated browser gates; physical touch, virtual keyboards, interruption/power loss and operator acceptance remain separate.
- Trim surrounding whitespace only when item edits are applied, keeping empty blockers consistent between rows and summary while preserving original imports and untouched old saves. Add save/reload regression coverage, and align the domain-transfer inventory and deferred error-visibility probe with the native panels.

## 2026-10-11 — Show Control working console panels

- Reuse the existing console engine for On Deck, Cues, Notes, Call Log, Setup/Import and Backup, including configurable layouts, saved views, keyboard paths and touch sized controls.
- Retain Show Control v1 saves, cue position, Hold, call events, source rows and safe CueForge provenance. Add optional stored views and separate guarded draft/device layout keys without silently saving or synchronizing another app.
- Preserve preview/cancel, selected-list identity, stale-source and stale-tab guards, original-byte recovery and explicit Save/export. Calls remain human log entries; playback, timers and hardware outputs remain outside this slice.
- Add typed source, model compatibility tests, generated asset checks and an isolated browser gate for standalone, embedded, responsive and offline behavior. Physical-device/operator and power-loss acceptance remain separate.
- Align Stage 3D's offline-readiness cache pin with the new shared cache generation; preserve its specialist behavior and calculation boundaries.
- Reconcile the embedded layout repair, retaining host theme changes and single-panel tablet sizing. Adapt the embedded regression to the native panel controls, and honor the deployment runner's installed Chrome channel without installing a fallback browser or weakening assertions.

## 2026-10-11 — Show Control embedded layout

- Budget the Run panel selector separately from the cue grid, contain long cue details, and keep calling controls reachable in resized console panels.
- Remove repeated navigation only when Show Control is hosted in the console, and follow the host's shared theme selection.
- Let a single tablet panel fill the console workspace while preserving stored desktop geometry and multiple-panel arrangements.
- Add browser regression coverage for empty and long cues, six viewport sizes, calling actions, independent Save/Export and layout preservation; advance the AV offline cache generation.

## 2026-10-09 — Show Ops touch console

- Reuse AV Video's shared workspace for functional Rooms, Crew, Tasks, Setup, Handoff and Backup panels, with side-by-side operation, layout controls and saved views.
- Preserve the existing Show Ops v1 document, source-copy models and exact provenance; compose optional workspace validation without changing legacy source records or status meanings.
- Add console-local draft recovery, device-local arrangements, the shared Rail and explicit storage-failure reporting. Panel operations never delete records or silently save the show.
- Add typed source/build and focused model/browser gates. Record the corrected whole-toolset target and remaining capability gaps separately from route availability and physical acceptance.
- Rebuild Audio after the shared snapshot-tab change and verify its committed bundle in pull requests, closing the inherited publication mismatch before deployment.

## 2026-10-09 — Rail console snapshots

- Make all nine published primary AV applications selectable from the Rail while preserving the exact v3 order, existing routes, local customization and validated show context.
- Recall the eight non-Video applications inside AV Video's shared console as selectable, movable, resizable and storable panels. Keep each application's existing storage, schema, Save, Export, import and recovery behavior independent, with a standalone route available from every panel.
- Remove the mapped primary applications from the duplicate Specialist tools list in All apps through the existing registry-derived catalog.
- Keep physical-device, operator and deeper workflow acceptance separate from route and snapshot availability; existing application documents, schemas and storage keys remain compatible.
- Advance the AV offline cache generation and cover registry-derived snapshots, responsive layout, focus, persistence and direct Rail links in source and browser checks.

## 2026-10-09 — Crew Call active-crew copy into Show Ops

- Preview saved or exported Crew Call v1 records, select active crew and make a one-way unsaved Show Ops copy. Wrapped source members are excluded; copied rows begin Called for operator review without asserting attendance.
- Retain original fields, including contact details and status, and exact source JSON in bounded Show Ops backups. Reject malformed, duplicate, mismatched, repeated and stale copies without changing either saved document; older Show Ops v1 backups remain readable.
- Cover model and browser save/export/restore, phone and desktop flows; advance the AV offline cache generation. Crew Call stays independent and the Show Ops Rail slot remains Planned.

## 2026-10-08 — The Shop Gear Prep quantity and partial-pack count

- Copy Gear Prep's requested quantity into a visible Shop field while preserving the original record and source bytes. Keep packed quantity unknown until an operator enters it, then show partial counts without changing readiness automatically.
- Reject malformed, repeated, and stale Gear Prep copies; retain compatibility with Shop v1 backups that lack count fields. Cover save/reload, export/restore, phone and desktop import behavior, and advance the AV offline cache generation.

## 2026-10-08 — Show Task Board active-task copy into Show Ops

- Preview saved or exported Show Task Board v1 data and select active tasks for a one-way, unsaved Show Ops copy. Done, canceled and deferred source tasks are excluded; every selected copy begins Open for operator review.
- Retain the original status, blocker, priority, owner, due time and exact source JSON through Show Ops save, export and restore. Reject malformed, unsafe-field, oversized, duplicate, mismatched or stale source copies without changing either saved document.
- Cover saved/file cancellation, source/target conflicts, backup recovery and affected phone, desktop and ultrawide previews; advance the AV offline cache generation. This does not promote the Planned Rail slot.

## 2026-10-08 — Room Check v1 one-way copy into Show Ops

- Review saved or exported Room Check v1 checks inside Show Ops, select individual checks, and copy them as unsaved rooms bound to the same show and date. Every copied row starts at Needs check; no Room Check readiness is promoted.
- Preserve exact source JSON and per-check provenance through Show Ops save, export, and restore without writing Room Check storage. Reject malformed, oversized, duplicate, mismatched, or stale copy attempts.
- Cover cancellation, storage failure, concurrent-tab protection, source-byte recovery, and responsive browser previews; advance the AV offline cache generation.

## 2026-10-08 — Front Office Show Advance one-way copy

- Preview a saved or exported Show Advance v1 in Front Office, explicitly bind client and venue identities, and copy one unsaved Advance-stage job without changing the source tool.
- Keep the exact validated source JSON in the Front Office backup and offer a per-job original export. Reject malformed, repeated, oversized and stale copies; a changed source remains a separate job, not a sync.
- Cover source-byte durability, cancellation, backup/reopen and browser behavior across phone, short-height, desktop and ultrawide viewports.

## 2026-10-08 — Show Control CueForge selected-list integrity

- Reject empty or duplicate CueForge list and per-list cue IDs, malformed safe fields and overlong identities before offering an import preview. Hold only the allowlisted schema-7 cue snapshot in the browser adapter; no native settings, patch, trigger, media path or control state enters it.
- Preview the exact selected cue identities and current-run impact, then require confirmation before replacing an active or dirty calling run. Canceled or rejected copies leave the run and saved browser bytes unchanged.
- Cover safe source-row and list/timestamp provenance through save, export and restore, plus phone, short-landscape, desktop and ultrawide preview containment. CueForge remains the separate executable product; Show Control records human calls only.

## 2026-10-08 — PlotForge fixture handoff into AV Lighting

- Review a PlotForge interop manifest v1 in AV Lighting and explicitly confirm a one-way fixture copy. Map patch and focus fields, report status downgrades, and retain the complete source manifest in saved Lighting backups for provenance.
- Reject duplicate IDs, unsupported versions and oversized or malformed files without changing the current plan. Preserve Lighting backup and legacy import behavior, and keep PlotForge storage, output and synchronization outside this handoff.
- Contain the Handoff work area at short desktop heights and keep the bottom tabs usable on very short phones.

## 2026-10-07 — Video module controls linked from Toolbox

- Add a Manage modules action to the AV Video Toolbox card that opens the existing Project & modules panel. Opening the route does not change module, Toolbox, Show Console, or Rail storage.
- Advance the AV offline cache generation so returning clients receive the updated Toolbox control and stylesheet; keep the Stage 3D offline-readiness version aligned.
- Deep links recover a Project panel hidden by device-local layout customization without replacing that saved arrangement or writing a Video plan.
- Keep module visibility document-owned; this does not implement universal application management, Stream/Record, or any Planned Rail console.

## 2026-10-07 — Stream and Record credential boundary prepared for decision

- Added the source-grounded AVV-STREAM-KEY-1 decision contract for Stream/Record. It compares blocking raw stream keys at every AV Video boundary with retaining the legacy warning-only behavior, recommends the blocking policy, and defines exact import, original-payload, storage, export and recovery consequences.
- This is documentation only. The choice remains open, the legacy Stream Plan remains warning-only, and no AV Video runtime, provider, encoder or production credential was read or changed.

## 2026-10-07 — AV Video application Rail

- Mount the registry-driven application Rail outside the AV Video React root. It reproduces all nine v3 console slots in source order: AV Video is Available and the other eight are visibly Planned, status-only, and non-navigating.
- Apply the settled RAIL-2A profile: phone Apps dialog below 720px, compact rail from 720–1439px, and labeled rail from 1440px upward without changing AV Video's viewport-driven phone, tablet, and desktop panel modes.
- Wire All apps, Customize, typed destination routing, direct draft status, explicit local pin/unpin/reorder/reset, and focus return. Rail reflow and dialogs leave the active Video document and workspace state in place.
- Add the five local Rail assets to the offline manifest, bump the cache generation to `v20261007-av-video-rail`, regenerate cache consumers and the AV inventory, rebuild AV Video, and add focused source/browser coverage for the required responsive fixtures.

## 2026-10-06 — Homepage privacy copy clarification

- Remove the homepage analytics claim and clarify the browser-stored click counts in the privacy policy; align the sitemap dates.

## 2026-10-05 — Homepage copy refresh and facelift

- **Copy.** New headline "Tools that do the unglamorous work." and a subhead that names all three product lines. Every route, product, featured and proof card now ends in a labelled link to a real page; product-card chips (Show Console, Toolbox, All tools; Overview, Web app, Pricing; Agents, Widgets, Skills) are real links instead of decorative labels. The stat strip reads 45 AV tools, 4 Notion agents, 4 free widgets, 7 Prompt Lab enhancement modes, replacing "01 Prompt-engineering workbench". Notion agents are no longer described as "in production" (the agents page calls them concepts set up by contact), and the unverifiable Prompt Lab version tag and "Featured this month" heading are gone. Sort Inbox links to its detail section on the agents page.
- **Design.** `index.html` moves from per-element inline styles to one page style block after the shared shell CSS: tokenised colors, one type scale (DM Sans + JetBrains Mono, both self-hosted; the never-loaded Space Grotesk is dropped from the stack), rounded cards with a stretched-link pattern, consistent 48px buttons and 44px chips, visible card focus rings, a cropped Prompt Lab screenshot with real alt text, a 3-up proof grid, and a `prefers-reduced-motion` bypass. Mobile stacks the hero actions and cards without the previous `!important` overrides.
- No other page, shared stylesheet, route or metadata contract changed; the homepage title, description, Open Graph, Twitter and JSON-LD copy follow the new headline.

## 2026-10-05 — Cameras/Playback release acceptance

- Record successful source and AV destination publication at `338ea85`, followed by isolated live Cameras/Playback acceptance on Walter, including imports, recovery, responsive themes and offline Save/reload.
- Retain the earlier dependency-audit failure and its compatible repair as history. Keep physical/operator acceptance, Stream/Record and Rail integration separate; carry forward the approved Rail responsive/customization choices.

## 2026-10-05 — AV release dependency security

- Update only the transitive `source-map-js` lock entry from 1.2.1 to 1.2.2, within PostCSS’s existing compatible range, to address GHSA-68fv-2mgg-jv7q. Keep the high-severity audit gate unchanged.
- Preserve the failed Cameras/Playback publication run 37400441588 as evidence; source merge alone does not establish publication or live acceptance.

## 2026-10-05 — Standalone AV application rail runtime

- Add an unmounted, registry-driven application rail that resolves typed console, family, tool and external references without alias fallthrough.
- Render the nine-console RAIL-1B order with AV Video available and eight keyboard-discoverable, non-navigating Planned entries.
- Add explicit `sbd.rail.v1` pin, unpin, reorder and reset operations. Reads and rendering never write; unsupported payloads require reset; unknown IDs survive explicit edits; failed saves retain the attempted session arrangement and report that it was not persisted.
- Add phone, compact and labeled responsive foundations plus focused Node coverage in the required AV verification gate. Production mounting, browser acceptance and deployment remain later work.
- Add unmounted All apps and Customize dialogs, destination-specific typed routing, direct draft-key status reads, same-tab/cross-tab invalidation, focus return and keyboard preference controls. AV Video emits advisory `sbd:console-draft-change` events after attempted draft mutations without changing its existing persistence result.
- Honor typed Toolbox `family=` links as non-persisted effective filters, with Show/Front Office precedence and Back/Forward recomputation. Add exact `external:` quick-switcher commands for navigable handoffs while preserving legacy CueForge/PlotForge tool aliases and excluding status-only products.

## 2026-10-05 — Cameras and Playback in AV Video

- Add ordered shot and playback-cue panels, field editors, filters, duplication, reordering, operator status actions and explicit signal-route links.
- Import Camera Shot List and Playback Check through previews that retain original text, statuses, durations, metadata and complete source payloads. Reject mixed collections and preserve existing edits on duplicate/stale imports.
- Keep optional modules, old backups, hidden records, undo/redo, explicit Save, draft recovery and complete JSON exports compatible; export each record family as CSV.
- Extend automated field-parity and browser acceptance. These planning records do not control cameras or play media; legacy sheets and physical/operator acceptance remain separate.

## 2026-10-05 — Console recovery hardening

- Report draft, layout, removal and advisory-index failures without losing current edits or falsely confirming discard. Export remains available.
- Coordinate draft mutations with an origin-wide Web Lock and exact snapshot guards; reject conflicting writes and stale recovery actions without replacing another tab’s draft. Clean tabs do not clear recovery owned elsewhere.
- Sanitize cached geometry for display while preserving original storage and hidden module definitions; avoid layout writes on an unchanged opening.
- Add fault-injection and competing-tab browser regressions to the AV Video gate. Bump the AV cache version and regenerate its consumers for the corrected bundle.

## 2026-10-05 — Console drafts and layout persistence

- **Draft store.** New `apps/shared/av-console/drafts.ts`, used first by AV Video.
  - Unsaved record edits are kept under `sbd.avVideo.draft.v1`, never in the saved plan.
  - On the next visit, a draft that differs from the saved plan is offered with **Restore draft** and **Discard draft**, and says when the saved plan changed since. Nothing is applied silently.
  - Saving, or returning to the saved state, clears the draft.
  - `sbd.consoleDrafts.v1` indexes which consoles hold drafts, ready for the suite rail.
- **Layout persistence.** The current view, unstored panel arrangements and the lock are kept on the device (`sbd.avVideo.layout.v1`). They are written only after a change and never touch the plan.
- **Registry.** AV Video declares the two new keys. The registry version moves to `v20261005-console-drafts` so offline caches pick up the new bundle, and its dependents are regenerated.
- **Probes.**
  - `probe_av_console` covers draft restore and discard, the draft index, plan isolation and layout restore after reload.
  - The main AV Video probe opens Signal Flow before editing in a second tab, which now lands on the restored view.
  - The phone check waits for the one-panel layout.
  - `test_domain_cutover` acknowledges the two new declared keys (61) and checks they travel with the plan in backup and restore.

## 2026-10-05 — Stage Slate is the first-use theme

- **Dark by default.** A first visit to any AV by Dave page now opens in Stage Slate. Warm Paper (light) and System remain available, and a stored `av-theme-mode.v1` choice is never overridden.
  - The default is set in `js/av-theme-mode.js`, `js/av-suite-context.js`, the Toolbox bootstrap and app, the AV home script, and AV Calculator's reset.
  - The install manifest uses the Stage Slate background and theme colors.
- **Cache version.** The registry version moves to `v20261005-stage-slate-default` so the offline cache refreshes the changed scripts. The generated workspace blocks, Stage 3D's pinned cache version and the consolidation inventory are regenerated.
- **Probes.** The first-load assertions in the AV Video, calculator, worksheet and cue probes expect dark. The toggle-then-reload checks in the calculator, worksheet, cue, Show Board and StagePlotter probes now expect the light choice to survive reload.

## 2026-10-05 — AV Video panel console

- **Shared console workspace.** A new engine in `apps/shared/av-console/`, contract in `docs/av-console.md`:
  - a snapping 12 × 8 grid;
  - tap-empty-space or Add panel chooser with search, categories and a space preview;
  - draw-to-add while unlocked;
  - panel menus: change, move and size, split, maximize, close;
  - layout lock and full screen;
  - stored views: store, update, rename, duplicate, delete, revert;
  - a keyboard path for every operation;
  - tablet two-up and phone one-panel layouts with a bottom switcher.
- **AV Video uses it.** Its five tabs become panels, plus a new Inspector panel, in Routing, Projection, Troubleshooting and Project views.
  - The tab labels survive as panel buttons.
  - Edit route, route cards, check items and linked-route tracing bring the right panel forward.
  - Signal Flow is the lit panel. A neighbouring Patch panel defers onboarding and Add route to it.
- **Plan document.** `system-by-dave.av-video.v1` gains an optional `workspace` block for stored views. Older plans open unchanged with the default views, and an unknown workspace version blocks saving instead of rewriting the plan.
- **Layout fixes inside panels.**
  - Signal Flow's toolbar follows its panel width (container queries), not the viewport.
  - The empty-state card stays inside the canvas.
  - The zoom controls lie flat so they fit shorter panels.
- **Probes.** New `scripts/probe_av_console.mjs` in `test:av-video-browser`. The graph and Displays probes now:
  - scope their option lookups to the intended list;
  - check panel focus instead of the old tab state;
  - arrange devices on a maximized Signal Flow.
- **Show view** with **Switcher bus** and **Multiview**, derived from routes (`apps/av-video/src/bus.ts`, unit-tested).
  - PGM and PVW keys and Cut.
  - AUX pickers that start Not assigned.
  - Destination tiles showing what each carries.
  - Bus state is live, never a plan edit, and unaffected by layout operations.
- **Decisions recorded** for the unified console suite (`docs/av-console.md`): Stage Slate dark default, separate draft store, read-only show chip, every app in scope, family consoles.

## 2026-10-04 — AV Video in the AV by Dave sitemap

- `scripts/gen_sitemap.py` now lists registry tools whose route is a directory (`av-video/`, `pixelforge/`, `ProjectorThrow/`) instead of only `.html` routes, skipping paths a static entry already lists. `/av-video/` was live and canonical on avbydave.com but missing from its sitemap; the other two were already listed, and every other sitemap is unchanged.
- The indexing gate's unlisted-route count drops from 145 to 144 accordingly.

## 2026-10-04 — Illustrated Tools directory (draft for review)

- Revive the unmerged `codex/tools-card-preview-20260923` work: the Tools directory becomes a five-column illustrated card grid (four, three and two columns as the viewport narrows) with category badges, 44px filter chips, visible keyboard focus and the same destinations and filters. The hero, filters, grid and notes share the public header's width and left edge at every breakpoint.
- Badges for AV registry tools show the registry's navigation department (Music, Run of show, Logistics, Video, Graphics); other projects keep their directory categories. `verify:av` checks the registry badges and `verify:public-navigation` checks the shared width.
- Order cards by daily AV operation, AV references and apps, Notion, labs, then apps, games and trackers; titles show only the product name, the count reads visible out of 33 projects, and the AV Toolbox link sits below the grid with the registry count of 45. Workbook stays withdrawn: it has no card.
- Add AV Video beside Gear Reference. It has no artwork yet, so it uses a monogram text card in the same grid; any future tool without artwork gets the same treatment.
- Serve the two illustration atlases as WebP (2.88 MB of PNG down to 262 KB) with sprite geometry that keeps every icon's native aspect ratio, and render every card in the HTML so the directory works without JavaScript; filtering only hides cards.
- Fade in the first 12 visible cards with the vendored GSAP build, skipped entirely under reduced motion and when GSAP is unavailable.

## 2026-10-04 — Withdraw the public AV Workbook

- Remove Workbook from Toolbox, Show Console, shared navigation, the public directory, sitemap and offline assets.
- Return all former Workbook entry URLs on both origins directly to Toolbox without reading or modifying browser data.
- Retain source and its 60 tests; build only into ignored app-local output and reject source/editor bundles in publication artifacts.
- Verify the withdrawal across 56 domain cutover browser cases, including stored-record preservation.

## 2026-10-04 — Toolbox for every neutral visit

- Open Toolbox on neutral returning visits, preserving explicit Show links and saved show data. Retain but ignore the legacy doorway preference.
- Gate AV themes, Calculator interactions, navigation parity and the Toolbox persistence contract on pull requests.
- Fix unreadable light-mode route inspector cards in Power, Network, Signal Flow and RF; desktop checks now cover them.

## 2026-10-04 — Clear start and resume labels in the preshow walk

- Export canonical FMP source `9d5167aab3e880584c6811051c8ce6263a880032`: fresh/setup-only walks show Start walk; recorded observations and route progress show Resume walk. Reload retains observations and reset restores Start walk.
- Refresh both managed release provenance records from the same verified source.

## 2026-10-04 — Remove private workspace material from public source

- Remove private property documents and cross-project workspace dashboards from the current public tree; preserve recovery material privately. Earlier Git revisions are unchanged.
- Replace absolute local user paths in public reference material with a neutral workspace label.
- Check tracked source on every pull request and check the staged Pages artifact for private workspace files and absolute local user paths before publication.

## 2026-10-04 — Cheesesteak hidden-canvas safety

- Sync source `694e0177203ffa2f28729f55c56cf13292199cce`. Disable Leaflet’s window resize listener so the nonzero container observer exclusively owns map resizing.
- Verify desktop-to-phone and reverse transitions after hidden render frames, rejecting canvas errors; the exported build passed 12 hidden resize cycles across four widths.

## 2026-10-04 — Verification gates revived from PR #48

- `build_site.py --check` (`npm run verify:davai`, run in the Pages deploy) fails when the tracked `systembydave/` bundle drifts from its generator. The generator now reproduces the August public-shell breadcrumb, shared nav assets and canonical Davai title and lede instead of regressing them on rebuild, resolves paths from the repository root and honours `SBD_BUILD_DATE`.
- `npm run verify:indexing` checks every tracked route outside the sitemap for an explicit policy: `noindex`, a `robots.txt` Disallow, or a canonical URL on another published domain from `scripts/domain-sites.json` (`/av-video/` canonicalizes to its AV by Dave origin; a Disallow would hide that canonical from crawlers). `scripts/indexing_policy.test.js` covers the rule.
- `npm run verify:throwline` requires each calculation-ready profile's maker cross-check to match the ratio `resolveProfileRatio()` calculates with, and its basis aspect variant to match the profile ratio.
- Corrected the Throwline scene-contract comment that said combined lens-shift limits are not modeled; `assessCombinedShift()` applies the maker's combined rule.

## 2026-10-04 — Retire the Pier 68 run of show

- Remove `/afterbreak/` now that the September 11–12 event is over. The page was noindex and disallowed, but its internal crew, purchasing and promotion notes were still readable by anyone with the link.
- Drop its robots rule, indexing-policy assertion and README entry.

## 2026-10-04 — Homepage share descriptions

- Make the Open Graph, Twitter Card and WebSite structured-data descriptions match the homepage meta description, so every surface names Prompt Lab and the free, local and optional paid paths.

## 2026-10-04 — Cheesesteak map resize correction

- Sync source `b9fd299b7a200cd905157f1ec20fcad84a188d19` after verifying that returning from Order & picks restores the map canvas after a desktop-to-phone resize.
- Observe container size changes, invalidate Leaflet without panning or animation, and disconnect on cleanup.

## 2026-10-04 — Cheesesteak anticipatory browsing

- Sync the managed snapshot from source `2b41ea80f6ad0dce0f4d7af080e4b88e48f14126`: exact-count recovery, contextual saved/neighborhood suggestions and explicit remembered defaults and orders.
- Separate Explore, Order & picks and Preferences; preserve independent saved shops/theme/team state and disclose the 30-day preference expiry in About.
- Keep query text and coordinates out of storage, handle denied storage honestly, and retain brief reduced-motion-aware feedback.

## 2026-10-04 — AV next steps reconciliation

- Add public-safe projections for the existing AV Suite and AV Video board entries, linked to maintained specifications and dated release evidence.
- Supersede pilot-era deployment and overflow claims after the six viewport releases; retain historical findings, unanswered choices and physical/operator acceptance separately.

## 2026-10-03 — StagePlotter viewport workspace

- Keep the plot central with separate Tools, Selected, Setup, Items, Outputs and Status tasks, plus selected properties beside the canvas on ultrawide displays.
- Fit the original 16:9 drawing into the available area; add view-only zoom/pan controls without changing percent geometry or document schemas. Preserve original pointer movement, keyboard nudging, selection, imports and exports.
- Keep complete item descriptions and coordinates reachable in the Items list and selected controls; expand the drawing and complete values for print.

## 2026-10-03 — Logistics viewport tasks

- Adopt focused Prep, Pack, Load In, Strike and Cable records with metadata, detail, status, output and operator views, using the validated worksheet shell.
- Add complete exception views using each application's existing issue/gap validation. Opening an exception clears filters and selects the original record; all stores, fields, identities, quantities and exports remain independent.

## 2026-10-03 — Cue Sheet viewport tasks

- Separate setup, editing and operation with focused playback, media connection, layer and output tasks; keep current/next cues and essential controls together.
- Keep the existing cue engine and mounted media nodes authoritative across view changes. Preserve timeline focus shortcuts, original documents, independent playback layers, imports and output window.
- Add controlled media continuity and viewport checks; expand complete printed values and restore explicit theme choice.

## 2026-10-03 — Show Operations viewport views

- Organize twelve Show Operations routes into bounded task views while retaining every application model, storage key, field, import/export shape and handler. Retain derived operator cards and the independent Show Handoff workflow.
- Keep Show Board’s timeline, sessions, current/next actions, issues, snapshots and conflict recovery accessible through specialist views; paginate setup and dialogs and restore explicit theme choice.
- Preserve full printed field values, long record scrolling and original show-context controls. Extend the opt-in pager to avoid resize feedback and preserve keyboard focus in WebKit.

## 2026-10-03 — Calculator header theme correction

- Use the shared foreground token for the compact calculator title so it stays readable on the light header. The deployment theme gate caught the inherited hero color before publication.

## 2026-10-03 — Opt-in AV viewport shell

- Extract the validated calculator field pager and semantic task navigation into shared view helpers without changing application documents or stores.
- Add an explicit embedded navigation slot for adopting applications; preserve existing consumers and specialist opt-outs, including save guards. AV Calculator is the first embedded consumer.
- Repeat both-theme/five-size viewport checks after extraction and add a registry-wide navigation parity probe.

## 2026-10-03 — AV Calculator viewport pilot

- Replace the stacked calculator surface with focused calculation and summary views, bounded field pages, compact primary links, bottom task selection on phones, and useful summary context on ultrawide screens.
- Preserve calculation values, validation, storage keys, incoming card hashes, show-context controls, save guards, reset, copy and TXT output; expose complete print content. Cache the new layout assets with the existing AV worker.
- Add calculator view adapters and functional checks. Local Chromium and WebKit viewport/axe matrices each passed 188 view pages; offline edit/reload passed in Chromium. Physical device and operator acceptance remain open.

## 2026-10-03 — Reconcile the maintained AV consolidation plan

- Carry forward Toolbox, focused applications, optional modules and Workbook withdrawal without reopening settled choices. Preserve the shipped Video document/module ownership contract; gate future shared identity and application decisions only where they apply.
- Replace stale chooser and pre-Video planning claims with an explicit repository/live audit. Fresh neutral Toolbox is shipped; saved Show Console preferences still override returning neutral visits, and Workbook remains publicly exposed.
- Separate planning completion from future implementation gates, retain Workbook withdrawal as priority work, and identify Cameras/Playback and Stream/Record as the remaining Video slices. No runtime behavior changes in this revision.

## 2026-10-03 — Preserve configured Video projects during import

- Preserve a plan's entered title and metadata when its first legacy routes or destinations are imported. Only a pristine default plan with incoming records adopts source metadata; empty imports never rename the plan. Original source metadata remains in Export original.
- Add unit and browser regression coverage for a configured, saved plan with no existing records.

## 2026-10-03 — AV Video Displays & Projection

- Added an optional Displays workspace with display and projection details, explicit stable route links, trace-to-canvas navigation, missing-link checks and separate operator statuses.
- Added lossless, previewed Display Plan / Projection Plan imports, original-source export, destination CSV, old-backup defaults, undo and hidden-module retention. Legacy pages and specialist planners remain independently available.
- Added unit and release browser coverage for import preservation, linked-route deletion, save/reload, disabled modules, export/restore, desktop/phone themes and offline destination editing. Physical operator acceptance remains separate.

## 2026-10-03 — AV bounded workspace foundation

- Add shared safe-area, touch, input and available-viewport tokens with reproducible inline consumers. Preserve the specialist themes and standalone planner architecture.
- Keep Throwline Stage 3D results visible above the canvas and page its existing control nodes. Fit Quick Start to phone landscape and preserve scene intents, field evidence, explicit saves, renderer and export behavior.
- Give LED Wall Calculator bounded subject pages, persistent dimensions/raster/power/count/mass, and an explicit View option on short screens. Preserve profiles, calculations, warning semantics and cabinet inspection.
- Prepare direct planner and LED visits through the existing shared worker; require current cache assets before readiness. Add touch-enabled orientation/theme, focus, onboarding and offline regression gates. Physical-device acceptance and the remaining suite migration stay open.

## 2026-10-03 — Preserve Throwline range readouts

- Move the existing wide/tele throw distances into bounded Facts alongside detailed ratio fit, preserving access after compacting the persistent set-mark banner. Add a visibility regression and roll the shared offline cache.

## 2026-10-03 — WebKit workspace verification

- Keep the Throwline result banner intrinsically sized after rotation so focused measurement fields retain room in a reduced viewport. Apply the shared explicit touch height to native selectors.
- Add the WebKit touch matrix to the existing browser gate; retain Chromium offline checks and the separate physical Safari acceptance boundary.

## 2026-10-03 — Cheesesteak interaction feedback

- Publish canonical source `7deb5a9` with tactile press and hover states, immediate random selection, honest saved-preference confirmations, accessible success/error messages, and share links that retain the `/cheesesteaks/` base path.
- Keep all motion below 200ms: 80ms press, 120ms hover/release, 160ms state/confirmation, and 180ms error/boundary settlement. Map dragging has gentle boundary resistance, integer zoom snapping, and no inertial coast. Remove decorative loops and respect reduced motion.
- Keep the shop feed and informational articles within bounded scrolling panels with visible navigation. Verify light/dark themes at desktop, 680px, phone, and ultrawide widths, plus saved-shop/share round trips and reduced-motion errors. Preserve noindex routes and the existing snapshot data.
- The canonical source includes the interaction-to-feedback mapping and timing/easing specs in `docs/INTERACTIONS.md`; the artifact remains managed by `sync:cheesesteaks`.

## 2026-10-03 — Cheesesteak About copy

- Publish the About page through the canonical sync from `DaveHomeAssist/philly-cheesesteak-heatmap` source `e7c6814`: real OpenStreetMap shops, saved Reddit discussion, dataset-derived shop count and date, and explicit missing ratings/search volume. Record the source revision in `cheesesteaks/SOURCE.txt` and omit nested 404 routes.
- Replace the fictional-demo disclaimer and unavailable correction-form instructions in the static edition with accurate snapshot copy and Dave's existing public contact route. Preserve distinct demo/live copy, privacy details, and photo credits in source; server builds choose their wording at request time.
- Keep the About document inside a bounded scrolling panel with visible navigation and theme controls. Verify desktop, 680px, phone, and ultrawide layouts with the existing reduced-motion skyline. The route remains noindex and outside the sitemap.
- Include informational content directly in exported HTML so About stays readable with JavaScript disabled.
- Resolve existing release-check failures: preserve dialog focus during report submission and wrap keyboard focus at dialog edges, improve the comparison label contrast in both themes, and correct test-only Next request setup and select locators.

## 2026-10-02 — Signal flow canvas clarity

- Route cables around device cards in the interactive diagram and SVG export; retain visible direction arrows, compact transport labels and automatic selected-route emphasis.
- Add explicit converter/processor output signal details with backward-compatible blank defaults; never copy HDMI or format claims past an unspecified conversion. Keep the sample recorder connected to the shared switcher.
- Replace repeated device fault badges with one route issue banner linked to Checks; distinguish operator-reported status from physical verification. Compact desktop chrome and reveal unused ports when relevant.

## 2026-10-02 — Anchored video menus

- Render format and connector menus inside AV Video so embedded browsers cannot place their native popup on another monitor. Keep options within the page viewport with keyboard selection, cancellation and typeahead.
- Verify menu containment and selected-option visibility at phone, tablet, desktop and ultrawide sizes in both themes, alongside preset edits and Undo/Redo.

## 2026-10-02 — Video presets and undo

- Add format/EDID timing and connector menus, custom LED rasters, and an explicit read-only link to the saved LED Wall Calculator dimensions. Preserve imported values outside the preset menus.
- Add session Undo/Redo for route edits, device moves, connections, deletion, imports and module changes, with grouped typing and keyboard shortcuts. Keep save/stale-tab protection intact.

## 2026-10-02 — Combined AV Video application

- Combine Signal Flow and Video Patch into `/av-video/`: a shared device-and-connection canvas supports equipment dragging, port connections, branching outputs and route tracing, with patch assignments and scoped route checks using the same data. Save diagram layouts and export standalone SVG drawings. Add optional patch, checks and backup modules, shared light/dark themes and a contained desktop/mobile workspace.
- Import either existing sheet after preview, preserve full original sources and statuses, prevent duplicate imports, and provide complete JSON backup/restore. Explicit saves fail closed for unreadable storage and stale tabs. Existing sheet keys are read-only to the new application.
- Launch Video prominently from Toolbox and fold its two predecessor cards into that application. New visits enter Toolbox by default; explicit Show Console routes and stored choices remain supported.
- Add typed source, reproducible builds, unit and browser gates. This is the route-and-patch slice; display, projection, cameras, playback, streaming and recording consolidation remains open.

## 2026-10-02 — Remove Workbook recovery from consolidation scope

- Record Dave's clarification that assumed Workbook users and recovery needs must not drive its public withdrawal. Remove the recovery notice, dedicated export/transfer flow, transition period and migration gate from the maintained plan and its dependent documents.
- Retain the Workbook concept/source for possible redesign. Former entry URLs can return to Toolbox using routine routing; leave browser storage untouched. This clarification changes planning documents, not the live application.

## 2026-10-02 — LED Wall Calculator responsive polish

- Make the four settings groups collapsible without clearing inputs, and let the mobile section rail reopen and focus each group. Keep all five section buttons visible at phone width.
- Move the section rail ahead of the 3D preview, tighten phone actions and tablet proportions, and make cabinet inspection an on-demand disclosure that opens when a cabinet is selected.
- Keep the page viewport-locked while checking phone, portrait and landscape tablet, desktop, and ultrawide layouts. Stabilize the saved-profile browser probe by waiting for restored state after reload.
- Advance the AV offline cache version and Stage 3D readiness pin so returning visitors receive the matching calculator HTML, CSS, and JavaScript after the responsive update.

## 2026-10-02 — Sourced LED cabinet planning profiles

- Add six ROE Visual and Absen cabinet variants to the LED Wall Calculator as an offline-ready manufacturer planning catalog. Selection fills exact cabinet geometry, raster, weight, and manufacturer or explicitly derived wattage while leaving deployment-specific processor, receiver, power factor, and power-link inputs unknown.
- Show the selected source revision, power basis, tolerance or conflicting-source note, cabinet-only mass, and conditional support guidance. Preserve existing custom profiles and save explicitly entered power factor with user profiles; older profiles cannot import an unverified PF.
- Label the existing port calculation as a generic data-port plan so choosing a cabinet with another processing platform does not imply NovaStar compatibility.
- Keep Stage 3D's offline readiness pin aligned with the AV cache version after adding the catalog asset.

## 2026-10-01 — Cheesesteak Heatmap animated graphics and Philly touches

- Sync `/cheesesteaks/` from philly-cheesesteak-heatmap `a896603`: a Pat's or Geno's showdown under the map (the pick stays in the browser), an azure and gold stripe in the Philadelphia flag colors, City Hall with William Penn in the skyline, and a little local voice ("No jawns match these filters", "Made wit love for the 215.").
- Graphics from `9cc6258`: hand-drawn SVG graphics animated with GSAP, all skipped under reduced motion. Steam rises off the headline, a cheese drip band pours into Order like a local and wobbles on Whiz, the Pick for me die tumbles and lands, cards show heat-level roll icons, order buttons get ingredient icons, a rowhouse skyline with chimney steam sits at the page bottom, and the no-results state shows an empty wrapper. Adds a 1200x630 share card with Open Graph and Twitter metadata.

## 2026-10-01 — Paged preshow walk workspace

- Publish the FMP walk from canonical source `20d23c6c88c28d67c4a6381f688dbfe50728c727` with focused task selection and Back/Next instead of document or panel scrolling. Paginate long notes, reports, fault forms and dialogs while preserving saved observations and complete backup data.
- Put dated photos and known faults in Reference and replace narrow route-strip buttons with a 44px station selector. Verify all contract viewport sizes, short/zoom-equivalent layouts, visual-viewport keyboard insets and existing walk workflows; extend the managed-release allowlist for the local paging assets.

## 2026-10-01 — Cheesesteak Heatmap photos and play

- Sync `/cheesesteaks/` from philly-cheesesteak-heatmap `bf4d578`: a Pick for me button spins through the visible shops, lands on one (hotter shops are likelier) and flies the map there; an Order like a local builder shows and can speak the window order (for example "One Whiz wit"). Reduced motion skips the spin.
- Photos from `9353e76`: shop cards show a thumbnail and the detail panel shows photos for Jim's, Dalessandro's, Pat's, Geno's, John's Roast Pork, Sonny's and Steve's; the map page opens with a strip of three cheesesteak photos. All twelve are Wikimedia Commons photos stored in the export, credited in each caption and on the About page.

## 2026-10-01 — AV Suite Toolbox and focused application plan

- Revise the consolidation plan around default Toolbox entry, separate focused applications with a shared experience, and reversible optional modules that preserve saved data.
- Carry forward directly visible, independent Unified Video and requested public Workbook withdrawal; retain the Workbook concept for possible redesign. Replace the Workbook-host recommendation and v2 execution brief without discarding delivered safety evidence.
- Record consequential product choices and bounded release gates, distinguish them from routine engineering decisions, and reconcile the doorway, Stage 0 and development index. This is a planning revision; it does not change public runtime behavior or claim Workbook has already been removed.

## 2026-10-01 — Philly Cheesesteak Heatmap at /cheesesteaks

- Publish the Philly Cheesesteak Heatmap as a managed static export at `/cheesesteaks/`: a map of 28 real Philadelphia cheesesteak shops from OpenStreetMap, with heat from a year of public Reddit posts. Pages are noindex, read-only (no corrections or refresh), and link back to the System by Dave home.
- The export is built in the private `DaveHomeAssist/philly-cheesesteak-heatmap` repository with `npm run build:static` and copied in with `npm run sync:cheesesteaks -- <checkout>`; do not hand-edit `cheesesteaks/`. The indexing gate now expects 153 tracked routes outside the sitemap.

## 2026-10-01 — Preserve legacy FMP walk confirmations

- Regenerate the managed FMP release from canonical source `0f4de8ca282d0b115825802dd6bd7449e6ba574a` so legacy numeric-key and array checklists retain their confirmations, including Lawn readings excluded by a winter route.
- Normalize a deselected legacy fault observation to Not re-observed without changing the original saved draft or relaxing validation for current records. Add source regression coverage for visible checks, reports, backups and reloads.

## 2026-10-01 — LED wall browser release gate

- The LED browser probe waits for the status-driven layout before clicking a cabinet and for the quick calculator to restore its saved Power Load fields after handoff. A dedicated pull-request browser check runs the 3D and no-WebGL probes so these timing failures are caught before the Pages deployment gate.

## 2026-10-01 — LED wall whole-cabinet data planning

- Added an automatic row-serpentine whole-cabinet port plan and a color-coded 3D cabinet map. The primary port result now reports planned chains while retaining the even-pixel lower bound separately; oversized cabinets and insufficient entered processor ports are flagged.
- Tap a 3D cabinet or enter row and column to inspect its planned port and native pixel area. The inspector continues to work when WebGL is unavailable. Phone layout keeps the model and primary results visible within the viewport.
- Saved cabinet profiles can carry an operator-supplied manufacturer specification URL and cabinet weight. The UI and summary explicitly say that a source link does not independently verify product values. Offline cache version `v20261001-led-chain-map` updates the AV registry and Throwline pin.

## 2026-10-01 — LED Wall Calculator 3D viewer

- Made the cabinet preview a rotatable 3D wall with mouse, touch, keyboard, zoom, preset views, and a static fallback when 3D is unavailable.

## 2026-10-01 — Equipment reference and workspace boundary

- Public Gear Reference now carries equipment-only data across all nine sheets.
  Removed FMP assignments, inventory counts, house procedures, evidence, model
  links and the “Kept with FMP” section. Manufacturer references remain available.
- Generated sheets publish only product evidence. Mixed venue descriptions stay
  out of public parts and accuracy views pending separate equipment-source review;
  the canonical FMP catalogs are preserved. Arbitrary show/workspace parameters
  do not enable venue data; an explicit workspace binding remains required.
- Added source and rendered boundary regressions and advanced the offline cache
  version so existing installations acquire the revised public sheets.

## 2026-10-01 — AV Suite 2.0c keeps legacy Video data on load

- The eight Video pages keep their declared text fields and every saved row when opening or importing a file. Long names, spacing, durations and notes no longer shrink during load. Existing records above the old row cap remain available; Add and Duplicate show the limit and wait until rows are removed.
- The Video browser probe now loads one row beyond each page's old cap, checks a long spaced row field and venue through save and reload, and checks that Add does not remove or append rows. All 128 checks pass locally.
- Offline cache version `v20261001-video-lossless-load` updates the registry and Throwline Stage 3D pin.

## 2026-10-01 — AV Workbook follows the Suite theme

- AV Workbook opens in Warm Paper on a new browser, uses the saved light, dark or system Suite choice, and shows a Theme button in its regular and read-only headers. The choice persists across tabs without changing a workbook record.
- The source theme lock and its dark-only assertions were removed; the generated Workbook and browser chrome now use the selected theme. Offline cache version `v20261001-workbook-theme` also updates the Throwline Stage 3D pin.
- The targeted Workbook theme browser probe checks both palettes. The full theme probe now runs in Pages CI: it uses Throwline's existing software WebGL Chrome flags and passed all 46 surfaces in both palettes locally. Workbook's pre-existing page scroll is still an open layout issue under workspace rule WEB-2.

## 2026-10-01 — AV Suite 2.0c navigation and browser gates

- Display Plan and Projection Plan now use the Video group in the shared tool dock, matching their registry department and the primary Video destination. A browser regression checks their previous and next links at phone width.
- Pages CI now runs the existing domain-view, responsive and LED configurator browser probes against a local checkout server. The theme probe is not yet a release gate: it reports an uncaught Throwline promise rejection in this checkout and needs a separate repair and rerun.
- The AV offline cache version is `v20261001-video-nav-ci`; Throwline Stage 3D pins the same version.

## 2026-10-01 — Gear Reference phone section controls stay reachable

- The shared tool navigation now measures its bottom clearance even without a show dock. On a 375px phone the navigation wraps to 175px, exceeding the old fixed 126px allowance and covering Gear Reference's Previous and Next section buttons.
- Gear Reference reserves the measured clearance, including an attached show dock, and recalculates it on resize. On phones the expanded show dock is bounded to a fifth of the viewport with its own scrolling controls, leaving the section arrows and reference panel available. The viewport remains locked; long reference content scrolls inside its panel.
- The show dock starts compact on Gear Reference phones when there is no saved preference; an operator's existing preference is preserved.
- The existing AV navigation browser gate now checks Gear Reference at phone, breakpoint, desktop and ultrawide sizes, with and without show context, plus dock expansion, viewport resize and real Previous/Next clicks. Offline cache version and Stage 3D pin advance to `v20261001-gear-nav-clearance`.

## FMP Preshow Walk reliability release preparation — 2026-10-01

- Receive the managed canonical export with stable walk/report IDs, explicit New/Resume, complete session Undo, legacy-draft recovery, validated backup restore previews, and Gmail compose handoff.
- Preserve dated photo colors and historical/current evidence boundaries. Update the authored FMP release verifier for the local recovery module/reference manifest and reviewed JPEG allowlist.
- Publication and merge remain pending explicit release authorization for this task. No generated asset or provenance was hand-edited.

## 2026-10-01 — Gear Reference reads the FMP equipment catalogs

- Gear Reference has sheets for the Blackmagic ATEM Television Studio HD8 ISO, the Blackmagic ATEM Camera Control Panel (SWPANELCCU4), the BirdDog P240 and the PTZOptics SuperJoy G1 (PT-SUPERJOY-G1). They are generated from the exported FMP model catalogs by `npm run build:gear-from-fmp`, so the interactive models and the sheets read one part list (Dave's decision, 2026-10-01). Each part keeps its catalog evidence level and sources and links into the interactive model at `#part=<id>`.
- Equipment facts and FMP facts are separated by the evidence each catalog item cites. Signal routes between FMP devices, installed facts that rest only on FMP records, and venue fields stay with the FMP explorer; parts that also cite an FMP record are flagged. Parts the catalog has not established, and gaps such as the lack of structured connector fields, are listed under Open facts.
- `scripts/fmp_model_contract.js` exports the catalog loader the release gate already used, and the generator uses it. `verify:gear-reference` and `verify:fmp` fail when a sheet no longer matches its catalog; `scripts/gear_equipment_adapter.test.js` checks that every catalog component is accounted for once and that venue values never reach a sheet.
- The accuracy panel showed "(undefined)" for every source on the FMP camera-chain sheets, which carry a URL rather than a reference, and printed the Epson sheet's compile note on all sheets. It now shows each source's reference or URL, and the note lives in the Epson sheet. The offline manifest lists the four new sheets (registry `v20261001-gear-shared-equipment`), and Throwline Stage 3D pins the same offline cache version.

## 2026-10-01 — AV Suite 2.0b follow-up: Video notes kept as typed

- Video Patch, Projection Plan and Stream Plan keep notes exactly as typed. Before, a reload or an import turned line breaks and repeated spaces into single spaces and cut notes at 260 characters, and editing a note in its row flattened it the same way; the next save kept the damage. Notes on the other five Video pages were already kept as typed. Notes already flattened by an earlier reload cannot be recovered.
- `scripts/probe_av_video_legacy.mjs` now gives every page's fixture a multi-line note over 260 characters and types one into a row, then checks it through save, reload, export and import (120 checks). Against the previous Video Patch it fails 4 of 15.
- Offline cache version `v20261001-video-notes`, so installed copies pick up the three pages; Throwline Stage 3D's offline check follows it.

## 2026-10-01 — AV Workbook fails closed when browser storage fails

- AV Workbook never overwrites a stored record it could not read first. Before, the 2.0a save check treated a failed IndexedDB read as "nothing stored" and saved anyway. Now, if that read fails, the edit is kept in the browser's fallback copy, and the next load opens whichever copy is newer; an incompatible stored record stays read-only even when a newer fallback exists. If IndexedDB cannot be read on load, the Workbook opens the fallback only when it holds the active workbook; otherwise it opens read-only. Imported copies and other new workbooks save normally.
- While browser storage is unavailable the Workbook keeps a single fallback copy, and it will not overwrite a different workbook held there, which may be that workbook's only copy. Replacing the current workbook (an import, **New Blank** or **Load Sample**) downloads the fallback copy first when it is the only current one, and replaces it only while it still holds exactly the text that was backed up, so a newer copy written by another tab is kept. A confirmed **Start a new blank workbook** from the read-only notice works the same way, and its message says whether the old workbook is still in the browser or only in that backup. When the browser could not read the old workbook at all, the notice says it cannot confirm that workbook is still there instead of promising it.
- Offline cache version `v20261001-workbook-guard`, so installed copies pick up the Workbook changes; Throwline Stage 3D's offline check follows it.
- Workbook unit tests (59) cover read failures on load and save, fallback identity, compare-and-replace consent, and newer or incompatible copies in either store. Follow-up to increment 2.0a of the [Stage 2 Video plan](docs/av-suite-consolidation-stage2-video.md).

## 2026-10-01 — AV Suite 2.0b: Video page data safety

- Signal Flow, Record Log and Camera Shot List open empty on a new device instead of filling in sample rows, so a show name from the console is no longer saved over samples. Breakout Room Matrix, Network Plan, Power Plan, RF Coordination and Comms Check get the same fix. Samples load only from Load Sample, which now also asks before replacing rows on Camera Shot List and Comms Check. Camera Shot List keeps an empty list empty, and its Load Sample keeps the show details.
- On the eight Video pages (Signal Flow, Video Patch, Display Plan, Projection Plan, Stream Plan, Record Log, Camera Shot List and Playback Check), saved data that cannot be read is copied to `<key>.unreadable` before anything is saved, the status line says where, and the page starts empty. If an earlier unreadable copy is already there, the page does not save over the data and says so; Export JSON still works.
- Blank fields stay blank after a reload: Video Patch source and format, Projection Plan screen and aspect, Stream Plan encoder, Playback Check destination, and Camera Shot List camera, type, subject and shot number. New rows still start with the usual placeholders.
- Playback Check and Record Log keep durations they cannot read, such as `2m30s`, `TBD` or `45 min`, exactly as typed and mark the row "Unrecognized duration". Those rows are left out of the runtime total, and Copy Summary says how many. Timecode with frames (`01:02:03:04`) keeps its frames. Whole seconds, MM:SS and HH:MM:SS read as before.
- Cmd, Ctrl and Alt key combinations go to the browser again, so Cmd/Ctrl+P prints instead of playing the next cue or marking a row.
- Import JSON refuses a file exported by another tool and asks before replacing existing rows, with both counts ("Replace 12 routes with 8 from the file?"). Cancel changes nothing. A file without a schema is still accepted.
- Stream Plan warns in the row and in Copy Summary when a key label looks like a raw stream key. It does not block or change the label.
- Status-line errors use the theme's danger color, so they are readable in Warm Paper. Signal Flow and Camera Shot List no longer print the card view beside the table.
- Offline cache version `v20261001-video-pages`, so installed copies pick up the changed tool pages; Throwline Stage 3D's offline check follows it.
- Each page's kept `<key>.unreadable` copy now travels with its key in the confirmed move to avbydave.com and in the downloadable backup, as does the AV Suite dashboard's existing one. The AV transfer decision moves to revision 3, so a browser that already moved or skipped is offered the move once more on its next visit to systembydave.com.
- `scripts/probe_av_video_legacy.mjs` (`npm run test:av-video-legacy-browser`, in the Pages workflow) checks reload, JSON round trip, CSV header, print, Cmd/Ctrl keys, first launch, unreadable data, foreign files and the replace confirmation on all eight pages with a fixture that fills every field-matrix field; 40 of its 112 checks passed against the previous pages. `scripts/verify_av_suite.js` now catches the other ways pages seeded samples and checks the eight pages' shortcut guard, and `scripts/probe_av_domain_views.js` loads samples with Load Sample.

## 2026-10-01 — FMP rig scroll and pinch zoom; walk keeps its place, Back and deep links; /fmp/walk/

- Scrolling over the 3D rig explorer's model (`/fmp/rig/`) zooms it again, as in the ATEM, P240, CCU4 and SuperJoy viewers (Dave, 2026-10-01). The rest of the page scrolls normally. A trackpad pinch over the model zooms the model rather than the page (Ctrl+wheel in Chrome and Firefox, gesture events in Safari). The September 16 accessibility release had required Shift+scroll, which macOS reports as a horizontal scroll, so on a Mac it zoomed by nothing while still blocking the event; Shift+scroll now reads that axis. A plain horizontal swipe stays with the browser's back/forward gesture, and one flick zooms at most about 35%.
- Embedded in a Gear Reference sheet, a plain scroll over the rig keeps scrolling the sheet (as the frame sizing above intends); Shift+scroll and pinch zoom, and the rig's Help text says so.
- The preshow walk keeps its place when Setup or zones change mid-walk: it stays on the current stop by id, falls back to the first unwalked stop if that stop left the route, and a finished walk stays finished. Before, any Setup edit, such as fixing a typo in the show name, sent the walker back to stop 1.
- The walk keeps its tab and stop in the address (`#/walk/<stop>`, `#/walk/end`, `#/faults`, `#/report`, `#/setup`, `#/ref`), so Back, reload and deep links work; the first Back on an open fault sheet closes it. Back previously left the app. The walk's global `history()` helper, which hid `window.history`, is renamed.
- A typed `/fmp/walk/` (a hygiene-probe 404) is now a noindex redirect to `https://walk.housevideo.app/fmpwalk/` that keeps query and hash, with full head metadata. `verify_fmp_release.js` expects and checks it and now requires `theme-color` on every FMP page, the navigation verifier lists it as an FMP shell, and the indexing count is 148.
- Re-exported from fmp-suite `4142b57` (#37, #38, #39, #40, #41, #42). That release also removes `https://davehomeassist.github.io` from the camera backend's default origins (its deployments return 404); it takes effect on the next backend deploy. fmp-suite's unit, backend, walk and public browser suites pass; the rig zoom was not tested with a physical Mac mouse, trackpad or Safari.

## 2026-10-01 — AV Suite 2.0a: show-context and Workbook load safety

- Opening a tool from a Show Console link now puts each show detail into one field. Before, a second or third visit with the same operator copied the name into other name fields and saved it: the audio lead and TD fields on Playback Check and Signal Flow, and the audio lead and Producer fields on Record Log. The name now goes only into the tool's own operator field (Playback Op, Video lead, Record op, Display Plan's Video lead, or Stream Tech), and a field that already holds it is left alone. Stream Plan now takes the operator as Stream Tech instead of Producer. Video Patch, Projection Plan and Camera Shot List still take no operator name. Names written into other fields by earlier visits are not changed, so check the audio lead, TD and Producer fields on those tools.
- AV Workbook no longer replaces a workbook it cannot fully read. A workbook saved by a newer version, holding fields this version would drop, or failing its checks now opens read-only with a notice: nothing is saved and it stays the active workbook. The notice offers **Download this workbook** and **Start a new blank workbook**; the second leaves the old workbook in the browser. Before, the Workbook saved a blank workbook and switched to it, leaving the old one unreachable. A first visit still starts with an empty workbook. A tab that is already open also stops saving, and shows the same notice, if a newer version rewrites the workbook after the tab loaded it, so an old tab cannot strip fields a newer release added.
- The card views above wide tables (for example Signal Flow's route chain) now appear on extensionless addresses such as `/signal-flow`, and they no longer print beside the table.
- Signal Flow's previous and next tool links now step through the Video group instead of Audio. Display Plan and Projection Plan still step through Graphics.
- Offline cache version `v20261001-video-safety`, so installed copies pick up these changes; Throwline Stage 3D's offline check follows it.
- `npm run test:av-context-fill-browser` opens five tools three times with the same show link and checks that only the operator field takes the name, and that Video Patch, Projection Plan and Camera Shot List take it nowhere. The Pages workflow runs it; it fails against the previous context script. New Workbook unit tests cover newer, unknown-field, invalid and fallback records, prove that loading one writes nothing, and prove that an edit is not saved over a newer copy. Increment 2.0a of the [Stage 2 Video plan](docs/av-suite-consolidation-stage2-video.md).

## 2026-10-01 — Gear Reference keeps the embedded rig in its full layout

- On a 900px-tall laptop screen the four FMP camera-chain sheets sized the rig frame at 612px, below the 640px where the rig switches to its short-screen layout. The model shrank to a 236px strip and the frame scrolled on its own, so the mouse wheel over the model scrolled the frame instead of the sheet. Above 680px wide the frame now stays 660–740px tall: the model and part panel sit side by side (canvas 527×431 at 1440×900) and the wheel scrolls the sheet.
- Checked in Google Chrome 154 at 1440×900 and with iPhone 13 emulation on all four sheets: the rig renders, Component and pointer selection work, drag and Shift+wheel move the model, and there are no console errors. Phones keep the shorter frame. Not tested on a physical phone.

## 2026-10-01 — FMP reference pages, P240 manual links and hygiene probe alignment

- The build, gear, house and PTZ reference pages had no icon link, so browsers requested `/favicon.ico`, which no domain serves; the live hygiene probe reported the 404 (W1, W2). They now carry the suite's inline icon, and their CSP `img-src` allows `data:` as the rig's already does.
- The PTZ page's Manufacturer documents card links BirdDog's P240 user guide and tech specs, which the P240 model catalog already cites, instead of saying they were not on record.
- Re-exported from fmp-suite `3c5819c`, the merge of DaveHomeAssist/fmp-suite#36, which also corrects stale status lines in that repository's README and Notion setup guide.
- The hygiene probe's S1 check follows the public-shell contract: since 2026-09-22 FMP pages are exempt from the system home link (rule 1), so S1 now checks the return to `/fmp/` only. On 2026-10-01 it had warned on all twelve FMP pages while `verify:public-navigation` passed.
- `docs/domain-sites.md` and `docs/fmp-public-release.md` describe the walk origin as live since its 2026-09-20 cutover rather than proposed, and say the hub's Operators view links it.

## 2026-10-01 — Camera work separated from FMP Walk

- FMP Walk has five tabs: Setup, Walk, Faults, Report and Reference. The Camera tab and camera launch card are removed. Legacy camera links still forward to Camera Operator.
- The ordered camera pack-down procedure and final equipment count now open Stow for manned camera positions. Existing saved stow checks and the separate PTZ procedure remain intact.
- A walk saved while the Camera tab was open resumes on Walk (or Setup before a show is chosen) instead of a missing tab. The saved viewfinder stow check keeps its earlier meaning, secure stowage, so an older pass is not read as proof of the new removal step. Camera module cache keys are refreshed so open devices load the change.
- Re-exported from fmp-suite `fb56cb7`, the merge of DaveHomeAssist/fmp-suite#33 (prepared 2026-09-27), which also carries the rig touch default from `7ac2ca7`. The first export of this change was cut from `03adb0d` and lacked the three follow-up fixes. The release check now rejects camera UI in Walk while keeping the legacy camera-link redirects.

## 2026-09-29 — FMP rig touch rotation starts on for touch screens

- The 3D rig explorer (`/fmp/rig/`) now starts with touch rotation on for phones and tablets (Dave, 2026-09-29). A one-finger drag rotates the model and a pinch zooms it without opening Views. Touch screens are detected by touch points or a coarse pointer because iPadOS reports a desktop browser. Mouse-only screens still start with it off. The Views toggle or Escape turns it off, which gives page scrolling back over the model.
- Re-exported from fmp-suite `7ac2ca7`, the merge of DaveHomeAssist/fmp-suite#34. fmp-suite's unit test and public browser suite cover the mouse-only, phone and iPad-as-Mac defaults, with a real one-finger touch drag. Not tested on a physical phone or iPad.

## 2026-09-29 — AV Suite Stage 2 (Video) phase prepared

- Added `docs/av-suite-consolidation-stage2-video.md`. It covers the Video slice (the eight Video tools and LED Wall Calculator) with a source audit, a field matrix for a future Video import, eight recommended decisions, seven increments with exit gates, and execution briefs for the first two increments. No page behavior changed.
- The audit found defects that later increments fix:
  - the show-context operator hint spreads into other name fields on repeat visits;
  - six tool pages seed samples in a way the existing CI rule misses;
  - load-time normalization rewrites blanks and durations;
  - single-key shortcuts intercept Cmd/Ctrl+P;
  - legacy imports replace data without confirmation;
  - the AV Workbook abandons a workbook it cannot load.
- The generated inventory now lists LED Wall Calculator's working state in `avCalculator.v1` as a known exception. The specification, Stage 0 record and development assets index point to the plan and record the recommended contextual-specialist home for LED Wall Calculator.

## 2026-09-28 — AV Suite development asset reconciliation

- Indexed the canonical AV source, generated tool inventory, migration documents, gear and FMP source boundaries, release checks, and historical external candidates.
- Clarified that the consolidation spec's 44-tool table is a dated baseline and Stage 0's 45-tool count is a snapshot; the registry and generated inventory own the current count.

## 2026-09-27 — FMP Walk route and operator interface cleanup

- The walk follows Ben Lobby, Ben Plaza, Pavilion, Lawn, Walt Plaza and Walt Lobby. Tower, the two outboard LEDs, four delay LEDs, Wall, EA Lounge VIP and Black Box VIP appear as stops inside their parent zones.
- EA Lounge VIP under Walt Plaza has four bar menu TVs and two seating ConcertVision TVs. Black Box VIP under Walt Lobby has five indoor TVs: four seating ConcertVision and one menu behind the bar, with none on its patio.
- The interface uses neutral labels, brief instructions and readable report tables. Backup downloads remain available without JSON terminology; developer setup notes and research commentary are removed from the walk.
- The canonical walk core owns inventory, routes and saved-route migration. Existing readings, faults and photos survive; older ambiguous VIP results remain explicitly historical instead of completing the corrected checks. The generated release includes the core with a content hash.

## 2026-09-27 — NoteForge mobile controls clear the host navigation

- The managed release wrapper now offsets NoteForge's mobile toolbar even when its native editor skip link sits between the toolbar and the System by Dave breadcrumb. Theme clicks remain reachable without removing either skip link.
- A browser regression covers 390px, 680px and desktop, both themes with reload persistence, keyboard skips and focus, reduced motion and viewport clearance. Relevant pull requests and Pages deployment run this gate. The artifact is regenerated from the existing verified NoteForge source commit `8361ba30c671624c17ae10598aad6d66b98112f1`.

## 2026-09-26 — AV show dock navigation clearance

- Tool navigation now moves above the show-context dock only when their horizontal bounds collide, then reserves enough scroll space for both controls. The fixed-height LED Wall Calculator reserves the same space in its workspace viewport and starts with a compact dock on narrow screens when no preference is saved. An explicit saved choice still wins. Navigation updates when the dock changes size, including its compact and note-editor states, and disables link transitions for reduced motion.
- A Chrome browser probe checks navigation visibility, hit targets, context links, and dock clearance at narrow phone, breakpoint, tablet, and desktop widths. The Pages workflow runs it with the other AV browser checks.

## 2026-09-25 — NoteForge canonical resync and an automated release sync

- Canonical `noteforge/` is synced to NoteForge `392ed92` and then to the merge of NoteForge PR #7. It had served `becbffa` (2026-08-26) while the github.io mirror moved eight commits ahead, two of them changing alias resolution and folder-export reconciliation (NoteForge audit 2026-09-25, C.4).
- `.github/workflows/noteforge-sync.yml` builds an exact NoteForge commit under Node 22, runs `sync:noteforge` and `verify:noteforge` under Node 24 (a second sync pass must be a no-op), commits `noteforge: sync to <sha>` straight to main and dispatches the Pages deploy. NoteForge's deploy workflow sends the `noteforge-release` `repository_dispatch` after each mirror deploy (its secret `SYSTEM_BY_DAVE_DISPATCH_TOKEN`); `workflow_dispatch` with the SHA runs the same job by hand. The job refuses a commit that is not on NoteForge `main` with a green `verify` job.
- `.github/workflows/noteforge-drift.yml` runs nightly (02:17 ET) and fails when `noteforge/source_provenance.json` lags NoteForge `main` or the live page's `noteforge-build` stamp differs from provenance.
- NoteForge now stamps its shell with `<meta name=noteforge-build content=<12-char sha>>`; `sync:noteforge` refuses a dist whose stamp is not the declared source commit, `verify:noteforge` requires the stamp to match provenance, and `curl -s https://systembydave.com/noteforge/ | grep -o 'noteforge-build content=[0-9a-f]*'` shows what is live.

## 2026-09-25 — Throwline Stage 3D gates its rendering budget; the three.js policy is linked

- `scripts/probe_throwline_stage3d.js` now fails on any `THREE.*` console message (the two context-loss and context-restore messages from its own recovery test excepted), layout shift of 0.05 or more at 1440×900, any GL draw over 2 s idle, and a redraw above 210 GL draws (139 measured). Each gate was checked against an injected regression. The FMP pages have the same gates in fmp-suite.
- `AGENTS.md` and `CLAUDE.md` point to fmp-suite `docs/three-policy.md`, the three.js version and viewer-lifecycle policy from the September 2026 three.js audit.

## 2026-09-25 — The page manifest falls back to the installed Chrome

- With Playwright's browser download missing (`~/Library/Caches/ms-playwright` had been cleared), `npm run manifest:housevideo` stalled instead of reporting. It now tries Playwright's browser, then the installed Chrome, and otherwise records the runtime-links column as not measured with the reason. The file server also lists the staged site once instead of on every request.

## 2026-09-25 — FMP Practice tab, practice search, the preshow walk released again

- Re-exported `fmp/` and `fmpwalk/` from fmp-suite `b727aea` (PR #30). The export also carries PR #28 (three.js r184 for the equipment models and the SuperJoy guide) and PR #29 (the rig's static meshes batched, about two thirds fewer draw calls).
- The hub's third tab is **Practice** instead of 3D Models: the Camera Simulator and Shading practice move there from the Reference list, beside the five explorers. The panel id stays `models`, so `/fmp/#models` links keep working, and `#practice` is an alias. The reference search also finds the practice tools while a search has words; browsing Reference lists written references only.
- The preshow walk is back in the release. fmp-suite `0946989` had dropped it on 2026-09-22 while repairing an overwritten landing page, which froze walk.housevideo.app at its last export, still branded System by Dave. Nothing recorded a decision to retire it; Dave asked for it back (2026-09-25). The walk now names FMP Video Operations, Operators launches it beside Show Console, and `npm run verify:fmp` checks it again. The hygiene probe treats it as an active release that must share the export's source commit.
- Camera Build & Strike, Camera Equipment, Catwalk PTZ and House Video take the `| FMP Video Operations` title family. Each camera position route names its position in its first heading and description before the workspace loads.
- The switcher guide is rebuilt against the r184 global build (`/fmp/models/vendor/three.global.min.js`), and `scripts/fmp_model_contract.js` lists it in place of `three.min.js`.

## 2026-09-25 — A source-controlled page manifest for the domain sites

- `npm run manifest:housevideo` (`scripts/build_housevideo_manifest.mjs`) lists every page housevideo.app publishes with its head title, description, first heading, canonical, robots tag, `robots.txt` status, sitemap membership, size, where it is edited and when it last changed. The page manifest had been generated outside the repository; its generator is now here.
- Titles come from the document head only. The earlier manifest read the house page's inline SVG `<title>` ("Six bowl walls around the pavilion") as the page title; `scripts/housevideo_manifest.test.mjs` covers it and runs in `verify:domain-sites`.
- Static links (in the HTML) and runtime links (counted in a headless browser after load, other domains blocked) are separate columns, so pages that build their navigation in script no longer look like dead ends.

## 2026-09-25 — housevideo.app pages are crawlable for their noindex; references link their explorers

- robots.txt blocked `/fmp/` and `/camera-sim/` while five indexed reference pages link to `/fmp/`, so a search engine could list the bare hub address without ever reading its noindex tag. The new `robotsAllow` in `scripts/domain-sites.json` reopens the HTML under both routes; data files, scripts and photos stay blocked, and the stager allows exactly the link-preview images the pages name (`/fmp/fmp-social-card.png`, `/camera-sim/og.png`), which were blocked before.
- `npm run verify:domain-sites` now runs `scripts/domain_robots.test.mjs` and walks every staged file under a reopened route: each page must be fetchable and declare noindex, each preview image fetchable, every other file blocked. See "Crawl policy for blocked routes" in `docs/domain-sites.md`.
- Back Focus names FMP Video Operations as its parent with AV Toolbox as the secondary link, like the other FMP references; it had AV Suite as the parent.
- The switcher reference links the ATEM HD8 ISO explorer, the shader reference the ATEM Camera Control Panel explorer, and the URSA Broadcast G2 reference the camera rig explorer.
- From the housevideo.app navigation review (2026-09-25).

## 2026-09-25 — Throwline pins the retired-landing cache version

- The AV offline cache moved to `v20260925-landing-retire` when the previous landing was retired, but Throwline Stage 3D still pinned `v20260925-throwline-min` for its offline-readiness check. `verify:throwline` failed the Pages deploy for that change and for the WebP photo re-export, so neither reached the live sites. Stage 3D now pins the current version, and the whole deploy gate list passes locally.

## 2026-09-25 — ATEM reference photos ship as WebP

- Re-exported `fmp/` from fmp-suite `6890c9a` (fmp-suite PR #27). The four ATEM HD8 ISO reference photos are WebP at quality 90 instead of PNG: 3.43 MB down to 180 KB (the front view 2.51 MB to 99 KB). At 2x zoom the button legends read the same; the front view measures 43.5 dB PSNR against the original. Dave chose lossy WebP on 2026-09-25.
- The switcher guide's offline download drops from 5.35 MB to 1.02 MB. `scripts/build_switcher_guide.mjs` now embeds each photo with the data type of its file, and the switcher probe counts WebP as well as PNG photo requests. `scripts/fmp_model_contract.js` lists the WebP files.

## 2026-09-25 — AV by Dave keeps one landing page

- Dave retired the previous AV by Dave landing (UX-005). `av-suite-landing.html` is now a small noindex page that redirects to `av-suite-landing2.html`, the page avbydave.com already serves at `/`, so old links and bookmarks still land. Its stylesheet and script (`css/av-landing.css`, `js/av-landing.js`) are removed.
- The AV offline shell no longer caches the retired page or its assets. Offline cache version `v20260925-landing-retire`, so installed copies drop them.

## 2026-09-25 — FMP is the parent of the switcher and URSA references

- `/switcher/`, its interactive guide (and offline copy), and `/ursa-broadcast-g2/` now name FMP Video Operations as their parent in the site bar, as `/shader/` already does; AV Toolbox stays as a secondary link (Dave, 2026-09-25). The guide's bar comes from `scripts/build_switcher_guide.mjs`, rebuilt with `npm run build:switcher-guide`.
- The Shading practice probe now requires FMP as the parent on all three field references, and the switcher guide probe checks it on the guide and its offline copy.
- Decided at the same time: pressing Home stays a non-pass for the simulator's "Establish a wide shot" exercise (Dave, 2026-09-25). No change.

## 2026-09-25 — FMP rig: no layout jump, shadow map drawn once

- Re-exported `fmp/` from fmp-suite `c337798` (fmp-suite PR #25). The rig page carries `data-ready="true"` in its HTML, so the desktop workspace layout applies from the first paint instead of shifting when three.js finishes loading (lab layout shift 0.601 to 0.004 with the engine delayed 1.5 s).
- `rig-model.js` draws the key-light shadow map once and redraws it only after an LCD, fiber or equipment change, cutting GL draws per orbit frame from 2,167 to 1,143. It uses `PCFShadowMap` (the r184 soft filter) and a PMREM sigma inside the sample limit, so the page logs no `THREE.*` warnings, and asks for the low-power GPU.
- From the three.js apps audit. The switcher guide rebuild found no change.

## 2026-09-25 — The ATEM switcher guide loads in kilobytes, with an offline download

- `/switcher/guide/` was a 5.3 MB single file (3.65 MB transfer): an older copy of the ATEM HD8 ISO explorer with the four reference photos and three.js pasted in. It is now a 13 KB page generated from the exported model page `fmp/models/atem-hd8-iso.html` by `npm run build:switcher-guide`. It loads the shared `/fmp/models/` scripts, styles and three.js, and the photos only when one is opened. It picks up the model page's later fixes (hidden-tab guard, pagehide disposal, whole-device selection, newer catalog text).
- The same build writes `switcher/guide/atem-hd8-iso-guide-offline.html`, one noindex file with everything inlined and hashed in its Content Security Policy, for opening without a connection. The guide links it as "Download for offline use".
- `npm run verify:fmp` fails when the guide is out of date with the exported model page, and `npm run test:switcher-guide-browser` (`scripts/probe_switcher_guide.mjs`, 4 checks, in the Pages workflow) checks the explorer matches the model page, no photo loads at first paint, the offline file opens from disk with no network, and both fall back to the diagram without WebGL.
- From the three.js apps audit; Dave chose a thin page plus a download on 2026-09-25.

## 2026-09-25 — Throwline ships minified three.js

- Throwline Stage 3D now loads the upstream minified three.js r184 builds (`three.module.min.js` and `three.core.min.js`, 187 KB gzip) instead of the unminified ones (about 420 KB gzip). Both files are preloaded, so the engine starts downloading with the page instead of after `three-d-stage.js` runs. The addons, the exporters and the scene are unchanged.
- `scripts/vendor_throwline_three.js`, the Stage 3D import map, `verify_throwline_release.js` and the AV offline manifest use the new file names. Offline cache version `v20260925-throwline-min`, so installed copies drop the old engine files.
- From the three.js apps audit. The `ProjectorThrow/` link is unchanged: the registry route drives the sitemap, navigation and saved tool identity.

## 2026-09-25 — FMP hygiene probe: P5 follows the retired walk

- The live FMP hygiene probe (`npm run hygiene:fmp`) reported Red on every run because check P5 required `fmp/` and `fmpwalk/` to pin the same fmp-suite commit. The walk was retired in fmp-suite `0946989` and is no longer exported, so the two could not match again. P5 now checks that active releases (`fmp/`) share one export and that the frozen `fmpwalk/` release stays at `5d67a92`, so an unplanned re-release still fails.
- `npm run test:fmp-hygiene` covers the rule offline and runs in the FMP release check and the Pages workflow. `docs/fmp-hygiene-routine.md` describes P4 and P5 as they now work.

## 2026-09-25 — AV by Dave tools protect saved work

- **Keep / Switch.** A tool opened from the console with a different show than the one it has saved now keeps its saved show and asks whether to keep it or switch. Before, the console's show name, venue, date and operator silently replaced the tool's saved values. Fresh tools, "Untitled" defaults and matching names still fill in straight away.
- **Another tab.** A tool open in two tabs now warns the older tab when the other one saves, with Reload or Keep editing here. Before, the stale tab's next save overwrote the other one without warning.
- **Storage full or blocked.** Tools and the console now say when a save was refused or the browser is not saving at all, and tell the operator to export.
- **Unreadable saved show.** The console now reports it and keeps the unreadable value under `av-suite-dashboard.v1.unreadable` instead of silently starting empty.
- **Offline.** Pages that were never saved for offline use open a "You're offline" page with links to the Show Console and Toolbox, instead of the browser's error page.
- New release gate: `npm run test:av-save-safety-browser` (`scripts/probe_av_save_safety.mjs`, 9 checks) in the Pages workflow. Offline cache version `v20260925-save-guard`.

## 2026-09-25 — FMP pages link the camera training tools

- FMP export from fmp-suite PR #24:
  - Links in: the hub's Learn tab lists Shading practice (`SHADE`), and the bowl camera guide's "Match the cameras" check links the match-two-cameras exercise.
  - Rig explorer: its iris, gain and white-balance controls open the matching Shading practice sweep, and the ND wheel opens `/shader/#nd`.
  - Shader panel explorer: its channel 1–3 joystick, gain, black / flare and white-balance controls open iris, gain, gamma and white-balance sweeps. Channel 4 drives the P240, so it has none.
  - P240 explorer: its lens and axes open the Camera Simulator.
- The same export fixes the audit's FMP findings:
  - One name: "shader panel (ATEM Camera Control Panel)" on first mention, then "shader panel". `/shader/` is "Camera control & shading" wherever it is linked.
  - A part with no simulator action says "Inspection only." as text instead of showing a disabled button.
  - Explorer text is at least 12 px, and the explorer header links are 44 px targets.
  - Explorer badges and links, lesson text and the guide's "Mode B" band now meet 4.5:1 in dark.
- FMP Camera Simulator 1.11.2: the header scope line drops its 0.78 opacity (3.97:1 → 6.7:1). The probe now measures both header lines in both themes.
- Docs:
  - `docs/camera-training-links.md` lists the FMP links as implemented, and `test:camera-training-links` checks them in the exported rig catalog, explorer configs, guide and hub.
  - `docs/public-content-contract.md` records the shader panel naming rule.

## 2026-09-25 — Private pages no longer published

- The Pages staging step now excludes `flooring-contract-review.html` and `house/56-harding/` from `_site` and fails the step if either is present; both stay in the repository but are no longer served on systembydave.com (audit SEC-003).
- Removed their `Disallow` lines from `robots.txt` so it no longer advertises the paths (SEC-004). `career-market.html` and `youtube-pipeline.html` remain public.

## 2026-09-25 — Audit fixes: readable reference site bar, honest wide-shot exercise

- The field references (`/shader/`, `/switcher/`, `/ursa-broadcast-g2/`) drew the shared site bar's light text on a white background (1.08:1), so their home and return links were effectively invisible. `css/style.css` no longer overrides the bar's dark surface. The Shading practice browser probe now checks the bar's contrast on all three pages, and its pull-request check runs when their CSS or markup changes.
- The shading reference names FMP Video Operations as its parent; AV Toolbox stays as a secondary link.
- FMP Camera Simulator 1.11.1: "Establish a wide shot" starts on a tight shot, because the home pose already framed the default stage and the exercise completed with no input; Clear results asks first.

## 2026-09-25 — Next-step suggestions in Shading practice and the Camera Simulator

- The two FMP camera training tools share a small training record on the device, `fmpTraining.v1` (`shader/fmp-training.js`: exercise ids, pass, best score or tries, minute timestamps; at most 4 KB; nothing leaves the device; the housevideo.app transfer carries it). Each tool's own session stays the source of truth.
- Shading practice: after a check, NEXT + or NEXT − marks the control the next correction names until anything moves; exercises show PASSED or their best score; once the open exercise passes, a dismissible Next suggests the first one not passed, then the simulator's; Continue in the Camera Simulator appears once it has been used; a first visit follows the FMP theme. Build `v20260925-shader-practice-suggestions`.
- FMP Camera Simulator 1.11.0: Next or Try again on the first exercise not passed, then Next: Shading practice; unnamed presets show a name read from the shot ("Tight · DSL"), which Rename starts from; Continue in Shading practice.
- Both tools have a Suggestions setting (On, Quiet: marks only, Off: records nothing and clears the record) and Forget training history. `docs/camera-training-links.md` documents the record and every suggestion link, and `test:camera-training-links` checks the shared step ids and titles against both tools.

## 2026-09-25 — Shading practice data moves to housevideo.app

- The housevideo.app saved-data transfer copied only `fmp`-prefixed keys, so a Camera Shading Practice session and theme saved on systembydave.com stayed behind when `/shader/` moved. `shader.practice.session.v1` and `shader.practice.theme.v1` are now in its policy, at revision 2, so browsers that already moved or skipped are offered the move again. Nothing is overwritten on arrival, as before. A new cutover acceptance scenario covers it.

## 2026-09-25 — Merge when green

- `AGENTS.md` golden rule 6 and `CLAUDE.md`: agents merge their own pull requests without asking once the current head is green (every check passed, no merge conflict, no review thread waiting), unless Dave says otherwise. The Definition of Done now names that merge.

## 2026-09-25 — Camera training links: simulator, Shading practice and the FMP explorers

- Shading practice now says where each control lives on the real equipment. Under the control list, "On the kit" links the selected control to the shader panel explorer at that exact control (joystick for iris and pedestal, master gain, Black/Flare for gamma, W/B, and the channel LCD menu for saturation and hue), and to the matching part in the URSA rig explorer where the body has one (the iris A/M switch, ISO/GAIN, WHITE BAL). Related references and the `/shader/` reference link the Camera Simulator. Build `v20260925-shader-practice-kit-links`.
- FMP Camera Simulator 1.10.0: `?exercise=wide|follow|recall` starts an exercise from a link, used once; Session links Shading practice and the rig explorer for Cameras 1–3 and opens the P240 model at its lens.
- `docs/camera-training-links.md` is the contract for these links; `npm run test:camera-training-links` checks every rig part, shader panel control, P240 part, demo, scenario and exercise it names, and runs in the Pages workflow and both tools' pull-request checks (the shading check now also runs when the exported `fmp/rig/` or `fmp/models/` change).
- Corrected the simulator doc: the accuracy flag counts the bowl, structures and lawn but not mount orientation (confirmed), and the hub and PTZ guide already link the simulator.

## 2026-09-24 — FMP Camera Simulator 1.9.0: controls beside the monitor

- On an 11-inch iPad in Chrome (1180 × 685) the camera monitor showed a 232 × 130 picture, about 4% of the screen: stacked over the controls, the 16:9 picture is height-bound on landscape screens. With the venue view collapsed, landscape screens from 960 px wide and at least 4:3 now put the controls in a column beside the monitor, so the picture takes the width: 558 × 314 on that iPad, 402 × 226 at 1024 × 690 and 608 × 342 in a 1366 × 650 laptop browser. This is the "next layout step" `docs/fmp-camera-simulator.md` named in 1.8.0.
- Desktop windows under 900 px tall start with the venue view collapsed, as tablets do; Expand monitor (F) now enlarges the picture on desktops (602 → 818 px wide at 1440 × 900). Storage keys, exports and phone and portrait layouts are unchanged.
- Probe: 52 → 54 checks; the short-screen checks add 1180 × 685 and require the controls beside the monitor, a picture at least 390–590 px wide, and the whole controls column on screen with wider text.

## 2026-09-24 — FMP Camera Simulator 1.8.0: audit fixes

- Worked through the ten camera-simulator audits of 23–24 September (accessibility, code quality, data, delivery, performance, product, QA, reliability, security, web health), stacked on #141 (1.7.1) and #142 (1.7.2). `docs/fmp-camera-simulator-audit-2026-09.md` records every finding's outcome: fixed here, fixed earlier, not worth doing, deferred with a reason, or not a defect. Edge security headers, asset caching and a staging site are not worth doing: `.app` is HSTS-preloaded, the page holds nothing to attack, and hashed assets already revalidate with a `304`.
- Fixed a layout failure no audit reported, found by re-shooting their 1024 × 720 view in its default state: on a landscape iPad the monitor was 2 px tall, and on a 1366 × 650 laptop browser a thumbnail. Also fixed the stray breadcrumb scrollbar visible in the audits' screenshots, on platforms that always show scrollbars.
- Reliability: a root error boundary with export and start-fresh recovery; unreadable saves are set aside once and capped at three copies; restored sessions show their save time; the multi-tab conflict ignores identical saves and removed copies.
- The page loads the suite's DM Sans itself (inlined in the offline file, whose CSP now allows `font-src data:`).
- Probe: 44 → 52 checks, including the recovery screen, a graphics-context loss and restore, short-screen picture size, preset rename and clear, and the font and breadcrumb. Unit tests: 93 → 104.

## 2026-09-23 — AV by Dave suite import no longer wipes a show

- Import Suite JSON accepted any JSON object: a file of the wrong shape cleared the saved show name, venue, readiness, notes and pins, then reported "Suite JSON imported." It now accepts only the AV suite schema (or a legacy export without a schema field), rejects anything else with a message, asks before replacing a show that has work in it, and offers Undo after a successful import. Show packages check their suite block the same way and also ask first.
- Added `npm run test:av-suite-import-browser`, a Playwright probe run in the Pages workflow, covering wrong-schema, foreign-schema, malformed, cancelled, accepted-with-undo, legacy and package imports. Storage keys and export shapes are unchanged. The offline cache version moves to `v20260923-suite-import-safety` so installed clients pick up the fix.

## 2026-09-23 — Publish hygiene and import-XSS regression guard

- The Pages staging step no longer publishes `node_modules/`, `package.json` or `package-lock.json` (audit SEC-005 / OPS-001); before this, `/node_modules/three/package.json` and `/package.json` returned 200 on systembydave.com.
- DepotOps loads GSAP 3.12.5 with a Subresource Integrity hash and `crossorigin="anonymous"` (SEC-006); the hash matches cdnjs's published digest for the file.
- Added `npm run probe:import-xss` (`scripts/probe_import_xss.mjs`), which proves hostile stored teleprompter HTML and a hostile OnTrack backup cannot execute or persist unnormalised; it fails against the pre-fix pages (SEC-001 / SEC-002, fixed in ada10b4).

## 2026-09-23 — FMP Camera Simulator release log and version stamp

- Added `apps/fmp-camera-sim/CHANGELOG.md`, the simulator's own release log, backfilled as 1.0.0–1.5.3 from its nine merged pull requests; this change is 1.6.0.
- Each build carries its version and a source fingerprint: in Help, in a `fmp-camera-sim-version` meta tag on the page and in the offline file, and in exported projects' `app` field, which previously always read "FMP Camera Simulator v1".
- `npm run verify:camera-sim-release` checks the log's format and the embedded stamp; with `--base` it also requires a new entry whenever `camera-sim/` changes. The simulator's pull-request workflow runs it against the PR's base, and the Pages deploy checks the format and stamp.

## 2026-09-23 — FMP Camera Simulator social card

- The simulator page gets its own Open Graph image (`camera-sim/og.png`, 1200 × 630) instead of borrowing the FMP suite card: a real frame from the simulator at the catwalk pose with the title band, generated by `scripts/make_camera_sim_og.mjs` from the committed build. `og:image`, its width, height and alt text, and `twitter:image` now point at it.

## 2026-09-23 — FMP phone Operate tab fits a Safari screen

- On an iPhone the joystick still sat below the first screen: Safari leaves about 613 pt of page, and the nav, two-row bar, monitor head and two-line readout used most of it. The phone Operate tab now shows the two accuracy flags alone in the bar, no monitor head, a one-line readout and the joystick without keyboard hints, so the picture and the whole joystick pad share the first screen. Help, the theme toggle and the monitor guides moved to the phone Settings tab. The browser probe checks 390 × 844 and 390 × 613 with widened text.

## 2026-09-23 — FMP LED wall presence evidence and phone header

- Record the operator's report as evidence for the house LED walls: the two flanking walls are Confirmed present, the four lawn delay walls are Inferred (delay walls confirmed; count and positions unverified). Size and position stay Demo, saved sessions are untouched, and the pixel space and pitch records are unchanged.
- Keep the phone header to two rows however wide the text renders: the title shares a row with Help and the theme toggle, both flags share one row, the monitor guides stay on one row, the breadcrumb's current page shortens with an ellipsis instead of clipping, and iOS text inflation is switched off. On an iPhone the flags had stacked, the crumb was cut and the joystick sat below the first screen. The browser probe now checks the phone header with wider text.

## 2026-09-23 — FMP Camera Simulator links

- Publish the Camera Simulator reference on the FMP hub and Catwalk PTZ guide from canonical FMP-suite PR #23. Both links open the approximate venue trainer without controlling installed equipment.

## 2026-09-23 — FMP lawn and exterior

- Add editable provisional lawn terrain, a continuous pavilion/concourse join, surface-following paths, fence and poles, and a Lawn overview preset.
- Preserve imported camera dimensions and presets with venue v6 migration; keep overview controls independent of PTZ.
- Restore catwalk/stage-opening visibility during overview cutaway and isolate LED emissive materials.

## 2026-09-23 — LED wall calculator audit fixes

- Preserved unfinished numeric edits until commit, so values such as `0.95` can be entered without an intermediate clamp changing the operator's input. Corrections now identify the affected field through the status region.
- Required an explicitly entered manufacturer power factor before the LED planner shows current or circuit estimates in either phase mode. Previously stored assumed factors are cleared; watts remain visible, and balanced three-phase voltage is identified as line-to-line.
- Marked the processor port count as a generic minimum and the default cabinet watts and port capacity as sample planning values. Moved results ahead of the long input stack on mobile, added section jumps, and rolled the AV offline cache with Stage 3D's version pin.
- Expanded the LED browser probe for numeric drafts, PF migration and reload, single- and three-phase estimates, mobile result order, and section navigation.

## 2026-09-23 — FMP pavilion, FOH and LED walls

- Added evidence-tagged shell, house fixtures and independently replaceable touring equipment; overview cutaway preserves physical monitor obstructions.
- Added the FOH mix platform with seat clearance, six house LED walls and a separate touring wall. Operator pixel space (1600 × 900), 10 mm side pitch and corrected 8 mm delay pitch remain separate from provisional physical dimensions.
- Added venue v5/session v2 migration and validation without changing saved camera dimensions, pose or presets. Roof, facade, fixture positions and sizes remain unmeasured.

## 2026-09-23 — FMP hub keeps in-page anchors and survives a missing filter control

- `fmp/public.js`: the hub intercepted every in-page anchor and turned it into a jump
  to Operators, because the click guard compared against `panelHash`, which always
  returns a panel. `hashchange` did the same from the other direction. A new
  `panelFor` returns null for a hash that names no panel, so ordinary anchors are left
  to the browser; first paint still defaults an unknown hash to Operators.
- `fmp/public.js`: the reference filter dereferenced its controls unguarded. Every
  panel but one ships hidden and only `show()` reveals them, so one renamed control
  could leave the page with no visible panel and dead tabs. The filter is now treated
  as the enhancement it is.
- `fmp/index.html` changes only the `public.js?v=` content hash, so browsers fetch the
  new script.
- Exported from fmp-suite `2c519b3` (PR #22). Nothing else rides along: the Camera 4
  SDI correction was already published in `3185388`, and the prior pin was `8c41053`.
- PR #22's backend changes — the bounded `listEvents` and the removed duplicate fault
  readback — are Cloud Run code and are **not** published by this site deploy. They go
  live only when `backend/deploy.sh` runs. The camera pages keep `data-setup-test-only`.

## 2026-09-23 — FMP sectional bowl and pitch inspector

- Added versioned, evidence-tagged sectors and elevation control points with legacy defaults that preserve saved dimensions and presets.
- Replaced seating strips with instanced teal seats, concrete treads, aisles and a box band; filled level transitions remain provisional.
- Added a side-elevation inspector driven by the same solver as the scene, plus an overview-only Side elevation preset. Bowl uncertainty keeps the venue approximate.

## 2026-09-23 — AV consolidation Stage 0 transfer safety

- Added AV Workbook's IndexedDB database to the confirmed domain transfer policy, alongside its existing registry-declared active and fallback keys. Versioned the transfer decision so older completed or skipped moves can offer the newly inventoried data.
- Added synthetic browser coverage for workbook fields, source retention, backup recovery, repeat imports, and a newer destination edit. Recorded the current 45-tool registry baseline and remaining Stage 0 gates without retiring routes.

## 2026-09-23 — LED wall viewport workspace

- Moved the live cabinet preview ahead of settings, enlarged its isometric depth, and kept the planner within the browser viewport. Settings and detailed results scroll within their panels; the compact mobile navigation remains visible.
- Refreshed the AV offline cache so the new layout reaches existing installs without changing calculator values or saved profiles.
- Kept the page layout bootstrap in the navigation response so an existing service worker client gets the viewport layout on reload even when its shared CSS and JavaScript are still cached.

## 2026-09-23 — Show-first AV landing promoted to home

- Published the reviewed show-first landing as `avbydave.com/`, keeping the previous landing at its noindex direct route and the Show Console/Toolbox doorway unchanged.
- Updated navigation, page metadata, and the offline home fallback to match the new root; refreshed the shared AV offline cache version.

## 2026-09-23 — FMP Camera 4 SDI transport correction

- Published Dave's direct confirmation that the Camera 4 PTZ feeds ATEM Input 4 by SDI. The P240 reference no longer presents an NDI decoder as an unresolved alternative; intermediate cable landings, final patch and current signal format remain field checks.

## 2026-09-23 — Alternative AV landing background

- Added a static, cool-blue drafting field and wide signal rings behind the alternative landing in both themes. Kept the content and console preview on solid surfaces for legibility, and refreshed the offline cache version.

## 2026-09-23 — FMP per-property venue evidence

- Added evidence methods and source identifiers for venue dimensions, distance basis, mount orientation and pan-zero heading. Photo-confirmed orientation no longer implies a verified heading.
- Venue v3 preserves v1/v2 geometry and legacy claims, rejects malformed provenance atomically, and resets confidence after manual value edits.
- Added manufacturer body, mass, sensor, aperture and power references to Camera settings without changing simulated optical behaviour.

## 2026-09-23 — ShowConsole brand direction on the alternative AV landing

- Adapted the supplied ShowConsole brand book into the noindex alternative landing: neutral light and charcoal dark surfaces, amber actions, compact status treatment, and schematic multiview illustrations. Kept example values explicitly labeled, direct Show Console and Toolbox routes, and the current main landing at `/`.
- Retained the visible light/dark toggle and AV theme preference, refreshed the offline cache version, and left the live Show Console and shared AV palette unchanged.

## 2026-09-23 — FMP venue profile foundation

- Revised new-session stage estimates to 113 × 61 ft, with a selectable 113 × 75 ft working-depth alternative. Both remain provisional.
- Defaulted the photographed installation to inverted mounting and physical camera scale; pan-zero, support dimensions and firmware flip settings remain unverified.
- Added an explicit profile-update preview with Apply/Cancel. Venue v1 imports preserve saved geometry, mount and presets during the v2 provenance migration.
- Added legacy round-trip and revised-stage framing coverage; preserved the existing narrow-stage exercise fixtures.

## 2026-09-23 — AV by Dave show-first landing alternative

- Published the supplied control-room concept at `/av-suite-landing2.html` as a noindex alternative while preserving the current `/` landing. Linked the two views in both directions and kept direct Show Console, AV Toolbox, docs, and quick-tool routes.
- Refined the alternative for desktop and phone, added a visible light/dark control sharing the AV theme preference, and marked the multiview's sample statuses as illustrative. Removed stale tool-count and all-tools-share-context claims.
- Added the alternative page and its assets to the AV offline cache and domain-site staging contract.

## 2026-09-23 — FMP Camera Simulator v1

- Added `/camera-sim/` on housevideo.app (noindex): a virtual BirdDog P240 at the FMP catwalk position with a live 16:9 monitor, an orbiting venue view with the camera's viewing cone, and SuperJoy-style joystick, zoom, speed, Home and preset controls for keyboard, mouse and touch.
- The PTZ simulation runs on a fixed 240 Hz step independent of rendering: response curve, deadband, acceleration and stopping time, zoom-adaptive speed, published P240 travel limits, eased preset recall that manual input interrupts, and stops on release, focus loss, cancelled touch or a hidden page.
- Venue geometry is editable and evidence-tagged: 110 ft estimated camera distance (horizontal or line of sight), 75 ft inferred stage depth, 61 ft stage width from a scale reading of Live Nation's Stage & Pit plan, and demo camera height, offset and mount. The Approximate venue and Uncalibrated camera flags stay visible until measurements replace them.
- Added three guided exercises (wide shot, follow a performer, save and recall), versioned JSON export/import with field-level validation, browser autosave with an export fallback, and a standalone offline HTML build.
- Source is `apps/fmp-camera-sim/`; `npm run build:camera-sim` regenerates `camera-sim/`. Unit tests, a Playwright acceptance probe and a pull-request workflow cover the release gates in `docs/fmp-camera-simulator.md`.

## 2026-09-23 — Camera Shading Practice console

- Rebuilt `shader/practice.html` as a ShowConsole operator console: Prep Light and Show Dark themes, a status bar with the exercise status word, simulated signal alerts, and a breadcrumb to Camera Control & Shading and FMP Video Operations. Layouts fit desktop, laptop side tabs, a phone task rail with pinned pictures, tablets, and ultrawide.
- Replaced stretched pictures with a letterboxed 16:9 multiviewer that shows reference and target roles and simulated PGM/PVW tally, with side-by-side, wipe, reference-only, target-only, A/B blink (a manual flip under reduced motion) and frozen-reference views.
- Redrew the waveform, RGB parade, vectorscope (75% targets and hue vectors) and histogram with labelled 0–100 generated scales, clip and crush indicators and reference targets, in single or quad layouts.
- Added numeric entry, fine and coarse steps, per-control reset, undo/redo, camera reset and control notes that state their limits.
- Added the objective and pass rule before adjustment, live progress words, scored checks, a debrief that explains what each change helped or hurt, and a next correction that names a direction without revealing values. Faults can now be reverted.
- Added guided one-control demonstrations and instructor sequences with before/after pictures, reproducible by link or JSON.
- Added a share dialog with a selectable link, local session autosave, and fallbacks when canvas, storage, clipboard or the service worker are unavailable. A link pasted into an open console now opens without a reload, and a damaged or oversized link (bounded before decoding) never replaces the saved session. Scripts and styles moved to files so the CSP no longer allows inline code, and the offline worker is now network-first with a single release identifier, serving saved copies through outages and server errors.
- Kept every exercise score identical to the previous engine. Version-1 Shader exports and legacy Throwline exports still import; new optional state fields are bounded and ignored by older readers.
- Supersedes the interim console published by #108 and #110, which a parallel Codex review built from an early snapshot of this work. Kept its reference lock (Camera A is inspection-only, with its settings hidden), its per-exercise attempt numbering, its edge viewports, and its CSP hardening (no frames, media or referrer), which the source gate now checks directive by directive; bumped the shared build identifier so cached interim files update cleanly.
- Expanded the engine tests and the browser probe and added offline-worker tests; see `docs/shader-practice.md`.

## 2026-09-23 — FMP source reconciliation

- Corrected the URSA Broadcast G2 back-focus shortcut to select the fitted lens method before adjustment.
- Reconciled the exported FMP operator references with FMP-8 status and documented house-video evidence while retaining unresolved physical paths as Unknown.
- Kept the active reference panel visible when the mobile House Video shell places tabs below its separately scrolling content.

## 2026-09-23 — AV by Dave landing and show entry repair

- Added an AV domain home page with direct Show Console, Toolbox, quick-tool, resume, help, and Front Office roadmap paths. The landing follows the shared AV palette with light and dark modes.
- Reduced first-run Show Console setup to a name field, removed the old product-name show default, and kept empty show names out of tool links. Existing show profile, readiness, and saved work remain under their current keys.
- Made Front Office addressable, added deterministic returns to the AV home, replaced a broken tool-bar directory link with AV Toolbox, and cached the landing for offline root visits after service-worker preparation.

## 2026-09-23 — LED wall calculator and quick-calculator cleanup

- Moved the cabinet-aware LED wall planner to its own `led-wall-calculator.html` route on AV by Dave. Kept existing cabinet profiles and calculator values in their original browser storage keys.
- Kept the six quick calculations on `av-calculator.html`, added direct jumps and an LED planner link, and preserved the LED-to-Power Load handoff across pages. Power-factor input remains required for current estimates.
- Added visible light/dark controls, shared calculator CSS and JavaScript, offline assets, route registration, sitemap generation, Stage 3D offline-cache pin alignment, and focused browser regression coverage for both pages.
- Made the Gear Reference public-count release check derive its expected value from the AV registry, allowing the new tool to pass the Pages gate.

## 2026-09-23 — Camera practice moved to Shader

- Moved the simulated camera-shading exercises, scopes, state engine, offline cache, and release gates to the existing Camera Control & Shading reference at `housevideo.app/shader/`.
- Removed camera-practice navigation, storage, sitemap, and offline ownership from Throwline while retaining its projector planning, spatial, commissioning, and demonstration work.
- Kept the former Throwline practice URL as a noindex compatibility redirect and retained import support for existing exported practice sessions.

## 2026-09-23 — Throwline spatial commissioning and scope-practice suite

- Added direct pointer and keyboard manipulation for projector placement and room obstructions, selected-object feedback, snapping, fine steps, and dimensioned plan/elevation callouts without moving optical calculations into the renderer.
- Replaced illustrative stack/blend copy with exact per-unit and union screen coverage, adjacent blend-overlap geometry and configured adequacy, plus stack alignment mismatch. Brightness stays explicitly uncalculated until measured on site.
- Added versioned commissioning records with planned/measured geometry, deltas, focus/alignment notes, verifier evidence, selective stale-field tracking, supersession, CSV export, and a standalone HTML handoff containing the exact scene and demonstration history.
- Added named demonstration versions with save, compare, undo, and redo while preserving schema-v1 scene imports and the existing scene JSON route.
- Added an offline two-camera shading practice console with seven controls, generated pictures, waveform, RGB parade, vectorscope, histogram, four scored exercises, troubleshooting injections, deterministic replay, and exact URL/JSON handoff. The page labels every signal and score as simulation rather than measurement or device control.

## 2026-09-23 — AV Suite spec navigation correction

- Made Video a visible primary workspace covering camera, switching, signal flow, playback, displays, projection, streaming, and recording; separated Audio and Infrastructure as named workspaces.
- Moved Video ahead of the other consolidation builds in the proposed release sequence. No live navigation changed.

## 2026-09-23 — Revised AV Suite specification

- Defined five primary workspaces and mapped all 44 current AV tools to one target home.
- Documented source-owned equipment content, saved-data migration gates, and the staged rollout without changing live tool behavior.
- Corrected the AV Suite doorway documentation to name the current avbydave.com canonical route.

## 2026-09-22 — Focused equipment model view

- Matched the embedded FMP rig viewer to the Gear Reference theme and removed duplicate FMP navigation inside the model panel.

## 2026-09-22 — Equipment models and Show Console context

- Embedded the existing FMP rig explorer in four Gear Reference sheets, with written field sheets available offline.
- Corrected the FMP Show Console bridge so camera positions no longer fill the operator name.

## 2026-09-22 — FMP Night Profile and Gear Reference bridge

- Exposed the role-specific Show Console link in each interactive camera
  References stage, so it remains available after the startup shell renders.
- Added FMP Show Console deep links to the managed hub, build guide, gear page,
  and camera startup fallbacks. Links fill venue, phase, and optional position
  context without copying or submitting camera records.
- Added four authored FMP camera, lens, and fiber field sheets to Gear Reference,
  its offline asset list, and the AV by Dave domain publication. The Epson sheet
  remains in the library. Stage 3D's offline readiness pin follows the new AV
  cache version.
- Reconciled the URSA G2 sheet with the current FMP house record: the G2 stamp is
  confirmed, while individual serial numbers remain unread.
- Kept all four camera check choices within the workspace at 720×450 by
  compacting the short-screen header in the managed FMP source.

## 2026-09-22 — Throwline confidence values are now gate-enforced

- `confidence` was a required field on 42 catalog rows whose value nothing
  checked. A typo such as `offical_primary` shipped silently.
- `scripts/verify_throwline_release.js` now holds `ALLOWED_CONFIDENCE`
  (`official_primary`, `needs_verification`, `conflicting`) and fails the
  release on anything outside it, naming the offending row by its own ID.
- The allowlist constrains the verifier, **not** the pinned pilot arrays. It
  changes no SHA-256 and needs no re-pin — the freeze covers the data, not the
  rules.
- Tested against a typo, a capitalised value borrowed from the FMP catalog
  vocabulary, an empty string, an undocumented new value and `null`. All five
  are caught; the real catalog passes clean.
- `docs/throwline-catalog-contract.md` drops the "not gate-enforced" caveat and
  records what the gate does, including that an omitted field is the record
  schema's business rather than this check's.

## 2026-09-22 — The Throwline catalog vocabularies are written down

- `ProjectorThrow/data/throwline-pilot-catalog.v1.json` uses two evidence
  vocabularies and neither was documented. The pilot catalog design spec
  mentions "confidence wording" but never says what the values mean.
- `docs/throwline-catalog-contract.md` now documents both: `confidence`
  (`official_primary`, `needs_verification`, `conflicting`) and
  `calculationState` (`manufacturer_unspecified`, `conflicting`, `partial`).
- **A gap worth knowing:** `confidence` is a required field whose value nothing
  checks. A typo or an accidental fourth value passes today. The doc says so
  rather than implying the vocabulary is enforced.
- `calculationState` *is* enforced, and the doc explains the point of it:
  Throwline refuses to compute a throw rather than computing one from a number
  nobody stands behind.
- The appendix rules are documented too — `PRJ-001`–`PRJ-004` keep their audited
  canonical records, and no compatibility row or optical profile may reference an
  appendix-only projector.
- **The site has four evidence vocabularies.** All three contracts now
  cross-reference each other and say what each would lose if they were unified.

## 2026-09-22 — The Gear Reference vocabulary is written down

- `scripts/verify_gear_reference.js` has enforced an `ALLOWED_STATUSES` set —
  `confirmed`, `corrected`, `unverified`, `estimate` — with **no document
  explaining what those values claim**. A reader meeting `unverified` on a sheet
  had no way to learn what it meant; an author adding a sheet had to read the
  verifier to find out which values it would accept. The same situation the
  equipment catalogs were in before their contract was written.
- `docs/gear-reference-contract.md` now documents the accuracy vocabulary, the
  eight section types, the rule that figures must be SVG schematics rather than
  embedded photography, and all seven enforced invariants.
- `corrected` is called out as the value worth keeping: it records that a sheet
  was wrong and what fixed it, instead of quietly overwriting the mistake.
- **The site has three evidence vocabularies and they are different on purpose.**
  Both contracts now say so and cross-reference each other, with a note that
  `confirmed` and `Confirmed` are close but not identical — case is the quickest
  signal of which document you are reading.

## 2026-09-22 — Camera checks say what they are looking for

- The check-in and check-out flow asked twenty questions and explained none of
  them. Each check rendered with its label as the title — "Tally", "Back focus",
  "Approved power state" — and a **position counter** as the subtitle: *"Build
  check 4 of 6 · choose the observed state"*. The slot meant for what the
  operator should be looking at held a number.
- Every check now carries what a pass looks like, and the renderer leads with it.
  **Tally**: put the camera on Program and confirm the light comes up on *that*
  camera, because tally follows the camera's own ID, not the socket. **Comms**:
  test both directions. **Back focus**: zoom in, focus, zoom out, check it held.
  **PTZ network**: control runs over the production LAN separately from the SDI,
  so video can be perfect while control is dead. **Preset recall**: careful near
  the keypad — holding a number overwrites the preset. **Parked**: return the
  head with the controller, never by hand.
- The check tuple gains a third element; every existing consumer destructures
  `[key]` or `[key, label]`, so nothing else changes.
- `docs/fmp-model-catalog-contract.md` now states what it does **not** cover.
  `fmp/house/house-data.js` has its own `Confidence` column using `Paper only`
  and `Unidentified` — outside this vocabulary, and deliberately so, since
  "Paper only" says more than "Documented" does. The doc gives the mapping and
  warns against letting a gate rewrite the house vocabulary.

## 2026-09-22 — 26 rig controls get a real tip

- 26 of the 112 rig components carried the same sentence in their `tip` slot:
  *"This guide identifies controls; it does not read or change the physical
  camera."* True, but a page-level caveat occupying the one field meant to teach
  something — on all eleven forward-panel controls and all fifteen LCD-door
  controls.
- Those components **already cited the right document**: the URSA Broadcast G2
  manual at pages 60–68. The citation was correct; only the text was missing.
  Every new tip comes from those pages.
- What an operator now gets: the settings wheel does nothing predictable until
  you check the three-position selector beside it; the ISO switch moves in
  thirds of a stop across −12 to 36 dB; F1 and F2 default to focus zoom and
  false colour, so if they do something else somebody reprogrammed them; HFR
  cannot be changed while recording; the LCD-door lock leaves the monitor
  channel switches live; HOLD freezes the displayed timecode while the clock
  keeps running underneath; IRIS exposes for average in video dynamic range but
  for the brightest highlight in film; FOCUS does nothing on a B4 lens whose
  servo is off.
- The caveat those tips carried **now appears once**, as a standing note in the
  detail panel — it was stated nowhere else on the page.
- `rig-model.js` wrote `item[key]` straight into `textContent` for six fields
  with no fallback, so a missing field would have rendered the word
  `undefined`. Guarded, the same way the ATEM renderer was.
- Unique tips rise from 80 to 105 of 112; average length 92 → 113 characters.

## 2026-09-22 — No equipment description is thin any more

- 42 components were still under sixty characters after the manual passes —
  mostly connectors and mode buttons given a name rather than a use.
- **ATEM.** The eight audio mode buttons now say what their processor is *for*:
  GATE explains why you gate an open microphone, LIM what a limiter protects.
  DSK TIE says the tie makes the key travel at the *main* transition rate, not
  the DSK rate, and leaves clean feed 1 alone; DSK AUTO says it runs at its own
  rate. Reference and timecode explain genlock and free-run time-of-day. Control
  out and studio out name the talkback buttons that route audio to them. The
  balanced XLR and unbalanced RCA inputs say when to choose one over the other.
  STOP carries the constraint that an interlaced standard allows recording *or*
  streaming, not both.
- **SuperJoy.** White balance cycle names all five modes and says why one-push
  beats auto under stage light. Focus lock explains why you lock before air. The
  OSD keys explain that **menu mode is what a camera that has apparently stopped
  responding usually turns out to be.** The rear connectors state plainly that
  the published button layout covers the front panel only, so their detail comes
  from the supplied FMP reference sheets rather than the manufacturer page.
- **No component on any of the four models is now under sixty characters.**
  ATEM averages 228 and SuperJoy 232, up from 211 and 189.

## 2026-09-22 — The P240 is written from its user guide

- The thinnest catalog on the site: 24 components averaging 45 characters, 18 of
  them under 60. "USB service / firmware". "DC power input". "Serial PTZ
  control", twice, on two different connectors.
- The BirdDog user guide was already cited. Writing from it rather than from the
  connector labels turns the rear panel into something an operator can act on.
- **Do not move the camera head by hand while it is powered.** The guide warns
  this can damage the camera; nothing on the page said so.
- **The video format rotary switch and the on-screen menu override each other**,
  and whichever was changed last wins at boot — a real way to lose a format
  between shows.
- **The line/mic selector switches 48 V phantom power** onto the 3.5 mm input.
  Set it before plugging anything in.
- The balanced audio port needs a breakout cable BirdDog does not supply; the
  guide names two compatible Atomos parts by number.
- 12 V DC runs cooler than PoE+, which is the reason to choose it for a camera in
  a hot position.
- RS-422 is the one for long runs; RS-232 daisy-chains up to seven cameras; both
  take baud rate and address from the base DIP switch and need a power cycle.
- **Tele Convert changes what "40x" means.** Off is 20x true optical zoom; on
  crops the sensor to reach 40x in HD. The crop is not extra lens.
- The rear ID number is a hand-fitted silicone plug, so it can disagree with the
  input the camera is patched to.
- 21 of 24 purposes rewritten, all 24 now unique; average length 45 → 184.

## 2026-09-22 — Every SuperJoy control describes itself

- 26 of 67 components shared a sentence with another. The keypad was the worst:
  twelve keys, **including ESC and ENTER**, all carried the same line about
  numeric entry, so selecting ESC told you about camera selection.
- Each digit now says what it does after CAM ID, CALL and SET, and carries the
  shortcut the published button layout documents and this trainer deliberately
  does not reproduce: **a quick press calls that preset outright, and holding
  the key about three seconds overwrites it with the current shot.** That is how
  a preset gets lost by accident, and it was written down nowhere on the page.
- ESC now says plainly that the published layout does not document its behaviour
  in every menu, rather than implying it is understood.
- The five speed pairs were ten buttons sharing five sentences, with up and down
  indistinguishable. Both now carry the fact that matters operationally: **speed
  is stored per camera, not globally**, so turning pan speed up on one camera
  leaves it up next time that camera is selected.
- The four custom keys now warn that nothing on the key tells you what it will
  send — the real hazard with a programmable button during a show.
- 67 of 67 purposes are now unique; average length 87 → 189 characters. The
  inline JSON block is regenerated from the built catalog and the CSP
  inline-script hash re-pinned.

## 2026-09-22 — The CCU panel is written from its manual

- The CCU4 catalog described 140 controls in fragments: "Recall scene file 1",
  "Adjust shutter setting", "Access color correction controls". They name the
  control without teaching anything.
- It already cited a Blackmagic manual, but the locator recorded no edition.
  The June 2026 Television Studio manual has **dropped the hardware camera
  control panel chapter**; the June 2020 Switchers manual still carries it at
  pp. 178–190. The source now records that, and why it matters: anything that
  edition marks "enabled in a future update" is six years old.
- **ND and CC are exactly that.** The manual states both "will be enabled in a
  future update", while the catalog asserted they select electronic ND and open
  colour correction. Both drop to `Unknown` on all four strips.
- **Two descriptions were misleading, not merely thin.** The white RGB knobs
  were called "white balance/color correction" when they trim red, green and
  blue in the *gain* — the highlights — and have nothing to do with white
  balance. The black RGB knobs trim the *lift*, the shadows. The flare button
  reaches the *gamma*, the mid tones, by being held while those same black knobs
  are turned, which the old text never explained.
- Scene files now carry the store-then-number workflow and the recall-all
  warning: it fires every CCU's own scene on every camera at once, including the
  camera on air.
- Relative and absolute control now explain what they protect against — a value
  snapping harshly when it was changed elsewhere — rather than restating their
  own names.
- Shutter, gain, coarse and the joystick now say what an operator needs: slower
  shutter brightens without adding noise and kills mains flicker, faster shutter
  cuts motion blur; gain buys exposure and costs noise; coarse caps the iris so
  an over-exposed picture cannot reach air.
- 132 of 140 purposes rewritten; average length 35 → 245 characters. The unique
  string count stays at 40 because the four strips are identical hardware.

## 2026-09-22 — The ATEM panel is grounded in the operator manual

- The catalog cited three Blackmagic web pages — techspecs, gettingstarted and
  the product page. None of them describes what a button *does*. The operator
  manual was never cited, so 118 of 227 components shared a generic sentence
  with at least one other component.
- `bmd-manual` is now a declared source: the June 2026 *Installation and
  Operation Manual*, whose cover names ATEM Television Studio HD8 ISO, English
  pages 3–193. 123 components cite it.
- **A correction, not an improvement.** The audio ON buttons claimed to
  "control the audio channel's on/off state". Manual p.31: under LEVEL that
  soft button cycles audio-follows-video, on and off — three states, not a mute
  — and lights red while the input is on air. An operator reading the old text
  expected a mute and got AFV.
- Behaviour the manual supplies that the page was missing: blinking red on the
  program row means the *shifted* source is live, not the one named on the
  label; double-press shift-selects on the preview and select rows but is
  deliberately not implemented on the program row; each keypad digit jumps to
  that numbered page of the open LCD menu; the aux row is eight input shortcuts
  plus PGM plus a multiview/preview toggle that lights white for multiview and
  green for preview; camera control packets ride every non-downconverted SDI
  output but never the multiview, and tally follows the camera's own ID rather
  than the socket it is plugged into.
- MSTR/ALT and `<BNK`/`BNK>` were four distinct buttons sharing two strings.
  They now describe themselves.
- `keypad.reset` is recorded as `Unknown`. The unit has a key labelled RESET,
  but the manual's control panel chapters never mention one, so its behaviour
  is marked unverified rather than guessed.
- Shared purposes fall from 118 to 26. The four remaining groups are genuinely
  identical hardware whose only difference is already carried by the label.

## 2026-09-22 — HD8 ISO photos load as photos

- The ATEM HD8 ISO model shipped 4.36 MB of base64 PNG inside
  `models/assets/atem-hd8-iso-0.js`, loaded with no `defer`, so it parsed before
  the page rendered. The four reference views are now files. That script is 433
  bytes, the `<img>` already carried `loading="lazy"`, so only the front view is
  fetched on open and the browser caches them as images. The bytes are the
  decoded originals, so the photographs are unchanged.
- The model no longer describes all 227 components with one `geometry_status`.
  Its 46 rear connectors read `documented_type_photo_grounded`: connector type
  from the Blackmagic specification, position from the rear photograph. The deck
  and console keep `photo_approximation`, because those positions were
  reconstructed rather than read.
- Regenerated the managed FMP release from fmp-suite `e643c91`, which also
  repairs `tests/public-hub-browser.mjs`. That file had not parsed since the walk
  release was retired and left an `else` with no `if`, so its step failed before
  any assertion and skipped the three after it.

## 2026-09-22 — The ATEM states its invariant copy once

- Three strings were stamped onto all 227 ATEM components: one `limits`
  caveat, one `action` line and one `expected_result` line. Only two
  components ever overrode the caveat, and `action`/`expected_result` had two
  distinct values between them, chosen by whether a component is simulatable.
- None of that is a per-part fact. `limits` becomes `model_limits`, and the
  `action`/`expected_result` pair becomes `interaction_modes.inspect` and
  `interaction_modes.simulate`. The two genuine per-part overrides still win
  the chain.
- `atem-hd8-iso-3.js` resolved limits as `c.limits` with no fallback and no
  empty-string guard, so it would have rendered the literal word `undefined`
  once the field moved. It now resolves part, then category, then model,
  matching `bench-core.js`, which CCU4 and P240 already use.
- Rendered text per component is unchanged — all 227 resolve to the same
  string as before. The downloadable catalog drops from 228,700 to 170,545
  characters. The page's own JavaScript grows 47 bytes, because the factory
  already stated these strings once; the duplication only ever existed in the
  built catalog, not in what the browser downloads.

## 2026-09-22 — The release contract stops promising a second provenance file

- `docs/fmp-public-release.md` still said the exporter writes two allowlists and
  that `fmp/source_provenance.json` and `fmpwalk/source_provenance.json` pin the
  same canonical source commit. The walk was retired in fmp-suite `0946989`, so
  `scripts/export-public-camera.mjs` writes one provenance file. Today's export
  of fmp-suite `5931c51` confirmed it: 74 files under `fmp/`, nothing under
  `fmpwalk/`.
- The "One export" release rule said `fmp` and `fmpwalk` pin the same source
  commit. It now states that every released file under `fmp/` pins the same
  source commit, which is the rule the exporter actually enforces.
- Documentation only. No managed artifact, gate or catalog changed.

## 2026-09-22 — Every catalog identifies itself; no vocabulary exemptions left

- The ATEM catalog never declared a `model` and the SuperJoy catalog never
  declared a `guide_id`, so two of the four equipment catalogs could not be
  identified from their own data. Both now declare the full set.
- SuperJoy's chassis carried `Published envelope / Photo approximation` in its
  confidence field, which describes geometry rather than an evidence tier. That
  component already stated its geometry correctly — `geometry_status` is
  `photo_approximation` and `limits` records that the envelope comes from
  published dimensions rather than an FMP measurement — so the confidence field
  now says what kind of evidence backs the claim: `Documented`.
- With both gaps closed upstream (fmp-suite `5931c51`), the gate drops all three
  exemptions. `scripts/fmp_model_contract.js` no longer carries a deprecated
  confidence value or a missing-field allowance, and
  `docs/fmp-model-catalog-contract.md` no longer documents any. The exemptions
  did what they were built to do: each asserted it still applied, so the export
  failed verification the moment the artifact was fixed rather than leaving the
  tolerance behind.

## 2026-09-22 — One selection language, whole-device defaults, honest limits

- SuperJoy now tints the selected part's own surfaces in the suite's rust instead
  of drawing a box around it, so selection looks the same on all five models.
  Printed legends stay untinted and legible.
- The ATEM and SuperJoy were the last models opening on a preselected part. Both
  now open on the whole device, with a real "Whole device · N parts" first option
  so a 227-entry menu is not blank. Deep links still restore their part.
- Stop repeating one identical limit on 126 of 140 CCU4 components and 13 of 24 on
  the P240. Shared caveats move to a category level and the page resolves part,
  then category, then model, so each part still shows a limit while the data
  carries only real differences.
- Regenerate the managed FMP release from fmp-suite 758f169.

## 2026-09-22 — FMP catalog evidence vocabulary is enforced

- The four FMP equipment catalogs carry `confidence`, `geometry_status` and
  `source_ids` on all 458 components, but nothing declared which values were
  legal, so drift was invisible. `docs/fmp-model-catalog-contract.md` documents
  the vocabulary and `scripts/fmp_model_contract.js`, already inside
  `verify:fmp`, enforces it. A release now fails when a catalog omits its
  identity fields, repeats a `component_id`, uses a confidence or geometry value
  outside the documented set, cites an undeclared source, or states evidence
  without citing one.
- Two known gaps are exempted by name rather than tolerated silently: SuperJoy's
  geometry phrase sitting in its confidence field, and the identity field each
  JS-built catalog omits. Each exemption asserts that it still applies, so it
  fails once the artifact is fixed instead of rotting into permanent tolerance.
- `docs/public-shell-contract.md` catches up with the shipped home cue: the FMP
  suite is exempt from the System by Dave home link because its publisher
  branding was struck and `/fmp/` is its home. The contract previously still
  required that link.

## 2026-09-22 — FMP evidence fixes, publisher branding struck, walk retired

- Fix the evidence diagrams: three stroked SVG curves had no fill, so the browser
  filled each curve against its chord and dropped a black wedge over the P240's
  SDI route caption and the CCU4's "NO CCU control path".
- Stop publishing the Camera 4 run as untraced. The route is traced — catwalk
  head, across the ceiling, down to the video office — and Zack installed it,
  replacing it in 2025. It is off the unresolved list, and the high ceiling span
  is recorded as a closed point needing fall-arrest access, not a gap.
- Correct `p240.path.video` confidence, which carried a route state rather than
  one of the six contract states.
- Give the component menus a "Whole device" option so they are not blank before a
  part is chosen.
- Strike System by Dave from the FMP pages: titles, `og:site_name`, navigation
  and the tab icon. The release check now fails if publisher branding returns.
- Retire the /fmpwalk/ release. The suite no longer builds it and the verifier no
  longer expects it; the already-deployed files stay in place.
- Regenerate the managed FMP release from fmp-suite 338cf27.

## 2026-09-20 — FMP link-preview card

- Give every FMP page its own 1200 x 630 link-preview card (FMP Video Operations,
  with the 3D camera rig) served from housevideo.app, replacing the System by Dave
  banner that was loaded from systembydave.com.
- Allow the card as a second reviewed raster in the managed release check.
- Regenerate the managed FMP release from fmp-suite bdd0cfe.

## 2026-09-20 — Throwline Stage 3D workflow deck

- Replace the long, always-open adjustment rail with Setup, Place, Room and
  Deliver stages. Keep one stage visible and internally scrollable while a
  persistent flight strip holds the active unit, evidence state, screen and set
  mark in view.
- Add keyboard-operable workflow tabs and fixed Back/Next controls; route Quick
  Start and Field Verify to the exact stage and live control they promise.
- Preserve the locked scene viewport, mobile sheet model, optical calculations,
  saved-scene schema, imports, exports, offline behavior and renderer fallback.
- Record the next multi-model practice direction: deterministic camera shading
  exercises with a simulated image, waveform and vectorscope, plus shared-state
  equipment demonstrations that never control real devices.

## 2026-09-20 — One selection highlight across the FMP models

- Replace the wireframe box that the P240 and camera control panel drew around
  a selected part with the camera rig's treatment: the accent blended into the
  part's own surfaces, a lighter tint on hover, light and dark themes followed.
- Regenerate the managed FMP release from fmp-suite d307278.

## 2026-09-20 — Camera control panel and P240 model detail

- Rebuild the ATEM Camera Control Panel model from manufacturer photos: sloped
  deck and LCD riser, and every strip control seated where the real panel has it
  (readouts, ring-lit WHITE and BLACK/FLARE knobs, iris ladder, joystick track,
  rear power and network connectors). Controls that were buried inside the
  chassis are now visible and selectable. Catalog IDs are unchanged.
- Rebuild the BirdDog P240 model: domed head in an arch-topped yoke, mohawk
  tally, hex ID badge, front OLED, and rear connectors in two rows on the base.
- Open the rig, P240 and control panel on the whole device with nothing
  preselected; part links still restore their part. Hidden route graphics no
  longer intercept clicks.
- Regenerate the managed FMP release from fmp-suite d19b286.

## 2026-09-20 — Equipment controls and reference links

- Keep ATEM orbit and zoom controls visible within desktop workspaces; verify
  controls are reachable before browser automation can scroll them into view.
- Refresh the SuperJoy manual link and give the FMP guide the shared site icon.
- Regenerate the managed FMP releases from the canonical source, with unchanged
  walk content and backend code.

## 2026-09-20 — Shared offline version compatibility

- Align Throwline Stage 3D with the current AV offline cache version so its
  readiness check recognizes the repaired worker.
- Check AV and Throwline offline contracts in pull-request cutover acceptance,
  including changes to their registration pages, before publication can begin.

## 2026-09-20 — Offline control after a domain return

- Recover an AV destination page that finishes navigating after the offline
  worker's activation claim. Ask the active worker to claim the loaded page and
  show Worker Ready only after browser control is confirmed.
- Add a deterministic cutover regression that holds navigation across worker
  activation, then verifies control, saved data and offline reload. Preserve all
  existing acceptance assertions and timeouts.
- Await actual source-cache and worker-registration retirement; an unresolved
  polling Promise must not count as completed retirement.

## 2026-09-20 — Operator workspace and equipment practice

- Separate Operators, searchable Reference, 3D Models and House in the FMP hub.
  Remove the walk from main-site navigation while preserving its separate origin
  and existing migration routes.
- Publish five equipment explorers through the canonical FMP release, with shared
  navigation and theme, explicit local practice and non-3D recovery.
- Harden camera draft ownership and submission recovery, and extend generated-site
  verification and live hygiene to the new model routes and their own catalogs.
  Backend deployment and authenticated commissioning remain separate proof stages.
- Upgrade Vitest to 4.1.11 to resolve the development mock-server file-read advisory
  GHSA-82fw-gwwq-j7x9; verify workbook tests and unchanged generated assets.

## 2026-09-20 — Walk cutover reconciled with current camera references

- Preserve the URSA Broadcast G2 field guide, camera-body corrections and flat
  house tab panels when integrating the walk domain cutover with current main.
- Regenerate both managed FMP releases from merged canonical source `115c8e3`.
  Keep the new walk origin and the existing camera-reference routes together.

## 2026-09-20 — Canonical FMP source named for the suite

- `DaveHomeAssist/fmpwalk` is the canonical source for the whole FMP video
  operations suite — the hub, four camera positions, house, guide, gear, build,
  ptz, rig and the preshow walk — but it was named after one of those eight.
  It is now `DaveHomeAssist/fmp-suite`, and the provenance both managed releases
  carry records that name.
- `npm run verify:fmp`, the hygiene probe's canonical-source constant and the
  public-navigation shell notes follow the new name. Renaming on GitHub leaves a
  permanent redirect, so existing clones, remotes and pull request links keep
  working; historical pull request URLs in `docs/` and `reports/` keep their old
  paths as dated records.
- The released bytes are unchanged: both artifact digests match the previous
  export, and two fresh exports reproduce the tree exactly. Only the provenance
  `sourceRepository` and `sourceCommit` differ.

## 2026-09-20 — Preshow walk on its own origin

- Prepare the preshow venue walk move from `housevideo.app/fmpwalk/` to
  **walk.housevideo.app**. Infrastructure, authentication and live acceptance
  remain pending; the hub retains explicit walk links. `scripts/domain-sites.json`
  gains the `housevideo-walk` entry; the walk and its `/fmp-walk/` typed alias leave
  housevideo.app, and the Pages workflow publishes the new site with its own
  deploy key.
- `housevideo.app/fmpwalk/` and `/fmp-walk/` are not dead ends. A site may now
  declare `movedTo`, naming each route it used to serve and the site that serves
  it now, and `scripts/stage_domain_sites.mjs` writes a noindex migration page at
  each one. Saved drafts and photos are offered for transfer before redirecting;
  query strings and fragments survive both aliases.
- Every link that now crosses the two origins is absolute, in both directions.
  The walk's camera launch and its legacy `?camera=N` and `?position=` redirect
  name `https://housevideo.app/fmp/camera/`; the hub, the camera reference list,
  the house board and the bowl camera guide name
  `https://walk.housevideo.app/fmpwalk/`. Those are managed files, so
  `DaveHomeAssist/fmpwalk` owns the change: `PUBLIC_CAMERA_ROOT` and the new
  `PUBLIC_WALK_ROOT` drive the rewrite, and the export fails if a same-origin
  walk link survives. Rewrites run before content hashes are stamped, so `?v=`
  tokens still describe the released bytes.
- `fmpPhotosV1` holds walk photos and camera fault photos in one object store
  keyed by random UUID, with no field distinguishing them, so the whole database
  moves with the walk rather than being split (Dave, 2026-09-20). The walk site's
  own `transfer.html` performs the move.
- `verify:fmp` and `verify:public-navigation` now take the walk's and the hub's
  origins from the site config instead of assuming one origin, and the hygiene
  probe reaches each route at whichever site serves it.
- Exported from fmpwalk `ab8c434`. Before cutover the FMP Google client and the
  `fmp-walk-notion` backend (`FMP_ALLOWED_ORIGINS`) must both allow
  `https://walk.housevideo.app`, or walk Gmail send and Notion save fail there.
  DNS for the subdomain and the `HOUSEVIDEO_WALK_DEPLOY_KEY` secret are also
  prerequisites. Rendered acceptance on the new origin remains outstanding.
- Review repair: accept transfers from both earlier origins with exact opener,
  origin and payload checks. Exercise all eight migration scenarios from both
  housevideo.app aliases, including users who already migrated from the portfolio.
- Require the walk deploy key and recorded auth configuration evidence, then
  publish and read back the destination before either source deploys redirects.
  Failures leave the existing source deployment in place.

## 2026-09-20 — FMP camera bodies stated as URSA Broadcast G2

- The house camera body model was settled on 2026-09-18: all three bodies are
  Blackmagic URSA Broadcast G2. `fmp/gear/` still presented that as an open
  question. The Body tab lede and Identity facts now state the model plainly,
  the recorded-alternative row is gone, and the Chain and Checks tabs no longer
  list a side-plate model read. Serial numbers remain listed as unread.
- `fmp/house/` issue 03 now reads as a dashboard source error rather than an
  open identity question.
- Correction, same day: the first export (fmpwalk `50c7d95`) carried the 4K
  BROADCAST badge into the Body lede and a new IDENTIFIERS row as evidence for
  the model. That badge sits ahead of the lens mount, not on the body, and never
  identified the camera. Both mentions are removed; the model stands on the
  2026-09-18 settlement. The Lens tab still cites the badge for the mount.
- Exported from fmpwalk `88d34e5`. Provenance for `fmp/` and `fmpwalk/` is
  pinned to that export; no other managed file changed.

## 2026-09-20 — FMP house tab panels stay flat

- `css/av-theme.css` styles every `.panel` as a card. On the FMP house, gear,
  build and PTZ pages a `.panel` is a full-width tab section with no side
  padding, so headings and ledes sat flush against a white edge and the sheets
  read white-on-white. `fmp/house/house-tokens.css` now clears the background
  and shadow for `main > .panel` (fmpwalk `580a862`). Provenance for `fmp/` and
  `fmpwalk/` is pinned to that export; no other managed file changed.

## 2026-09-20 — ATEM HD8 ISO interactive guide

- Published the ATEM Television Studio HD8 ISO interactive guide, revision
  `1.0.1`, at `switcher/guide/` alongside the existing model field reference at
  `switcher/`. The reference keeps its sourced vendor claims and now links the
  guide; the guide is a self-contained study model of 227 catalogued components
  with local switching practice.
- The published revision carries correction `tbar-tally-2026-09-20`: a single
  `tally(state)` rule now drives the 3D lamps, the training display and the
  diagram indicators, so Preview reads red for the whole of a MIX instead of
  staying green mid-transition. Program and Preview can no longer disagree
  between surfaces because each one derived its own colour.
- Public shell: absolute System by Dave home link for housevideo.app, AV Toolbox
  and ATEM HD8 ISO parents, `aria-current` on the current page, and a
  first-focus skip link to the `#atem-explorer` workspace. Indexed at
  `https://housevideo.app/switcher/guide/`. `scripts/domain-sites.json` already
  owned `switcher/` as a directory entry, so the new route publishes with no
  site-list change.
- The page's Content Security Policy allows inline script and style and `data:`
  images because the artifact is self-contained. It loads no external script,
  style or image origin; only `css/sbd-public-nav.css` is shared with the site.
- Known gap carried from the artifact: a wrong action still restarts the
  practice from step one. Revision `1.0.1` counts incorrect actions, explains
  each one, and no longer treats moving the transition lever as a mistake, but
  it does not yet recover in place.
- Rendered device, keyboard and reduced-motion verification on the deployed page
  remains outstanding; source checks cannot establish it.

## 2026-09-20 — Interactive equipment guide skills

- Added six agent skills under `.claude/skills/` covering one workflow for
  interactive equipment guides: `equipment-photo-grounding` identifies equipment,
  connectors, and controls from photos and keeps image, documentation, and field
  evidence separate, `interactive-equipment-explorer` builds
  clickable diagrams and 3D trainers on a stable component catalog,
  `equipment-signal-trainer` traces one signal function at a time and diagnoses
  from observations, `operator-control-lessons` turns observed control confusion
  into guided practice with physical-transfer checks,
  `equipment-correction-propagation` carries a corrected fact through every
  dependent surface, and `interactive-guide-release-check` verifies a guide
  across devices, accessible alternatives, offline delivery, and its deployed
  copy. Each bundle keeps its references, record templates, and Codex interface
  metadata so the same skill works across agent platforms.
- The two bundled Python validators check structure only and make no network
  requests, browser calls, or deployments. `validate_catalog.py` checks catalog
  references, evidence fields, and parent cycles; `artifact_manifest.py` records
  and re-verifies SHA-256 file parity for a portable bundle.
- `.claude/skills/README.md` indexes the set and states that `AGENTS.md` release
  authority, verification commands, and product contracts still govern any
  change made while following a skill. No public route, registry entry, sitemap
  membership, or product behavior changed.

## 2026-09-19 — Recoverable domain transfers

- A full destination storage quota or incompatible IndexedDB layout no longer
  acknowledges a completed move. Source data and the retry path remain available.
- Unreadable source data now produces a visible retry or explicit continue
  choice instead of silently omitting saved records.
- The cached PlotForge handoff stays readable offline instead of automatically
  navigating to its unreachable external application.
- Reconciled the published housevideo theme changes into canonical FMP source
  and re-exported them with verified provenance; repaired the resulting rig
  error, clipped phone header, undersized theme select and missing walk icon.
  Redirect templates preserve the published shared styling under their CSP.
- Added real browser acceptance across three origins and a Pages release gate
  for migration, backup recovery, offline AV pages and all published domain
  pages. Playwright is a development dependency for popup, IndexedDB and network
  failure coverage. FMP's existing online-only boundary is unchanged.

## 2026-09-18 — FMP walk: no controller addresses

- Exported fmpwalk `5657de8`. The walk's Reference tab no longer carries the
  static brightness-baseline and bowl-wall controller tables, and its ten LED
  station cards no longer show an IP chip. Controller addresses and readings
  belong to a control-room check, not the visual walk (Dave). Station brightness
  fields and baselines are unchanged.
- `verify:fmp` and the canonical exporter now reject a private IPv4 address
  (10/8, 172.16/12, 192.168/16, 169.254/16) in any released FMP file or the
  hand-maintained pages beside it, naming the file and a count, never the address.

## 2026-09-18 — FMP suite: no links to old versions

- Exported fmpwalk `2a700ff`. The hub's Setup tab and its no-JavaScript guidance
  no longer link the retired private ChatGPT Site for draft recovery, or say that
  drafts wait on the old hostname.
- `verify:fmp` and the canonical exporter now reject any link to an old version of
  the suite: the private ChatGPT Site, the `davehomeassist.github.io/fmpwalk` copy,
  or a pre-cutover systembydave.com FMP address. Hygiene check L2 now fails instead
  of warning. The copies themselves are unchanged.

## 2026-09-18 — FMP rig: comms notes point at Clear-Com

- Exported fmpwalk `e3beb5f`. Five rig operating notes still told operators to
  plug a headset into the camera fiber converter, set its PGM and INCOM levels, and
  test talk and listen over the fiber or the camera return. FMP comms is Clear-Com,
  managed by the audio department, and fiber talkback is not used, as
  `/fmp/build/` already says. The notes now say so; the hardware descriptions are
  unchanged, and a canonical test keeps the operating notes on Clear-Com.

## 2026-09-18 — FMP suite: Notion links replaced with HTML pages

- Exported fmpwalk `9012646`. Three new suite pages replace the Notion pages the
  public FMP suite linked: `/fmp/gear/` (URSA G2 bodies, Fujinon lenses and both
  fiber converters), `/fmp/build/` (camera build, prove, show-ready gate and strike)
  and `/fmp/ptz/` (the catwalk BirdDog P240 and SuperJoy, presets, modes and the
  FMP-8 follow fault). They keep the records' dated evidence, name roles instead of
  people, and carry no network addresses.
- The rig's 53 Notion citations now open `/fmp/gear/` sections or `/backfocus/`.
  The camera References panel opens the new pages even after sign-in, when the
  backend registry still names Notion, and check-in and checkout receipts name the
  Crew Call instead of linking to it.
- Learn lists each reference once. The venue seating chart and the front-of-house
  and pit audience photos moved to the House page's venue section, so Learn no
  longer repeats House or reuses camera position badges.
- `/fmp-index/` is retired to a noindex redirect to `/fmp/`, like `/fmp-walk/`.
  Its 18 Notion links go with it; its personal pages are not carried over, and its
  venue records already live in House, Camera equipment and the rig.
- `verify:fmp` now fails on a Notion URL in any published FMP file or
  hand-maintained FMP page, except the walk's own Save to Notion receipt. The
  navigation, indexing and hygiene checks cover the new pages and the redirect,
  and hygiene check S3 replaces C2, the retired index's snapshot age.

## 2026-09-18 — FMP suite cut over to housevideo.app

- housevideo.app serves the FMP suite over HTTPS (Let's Encrypt, enforced), and
  `housevideo` is cut over in `scripts/domain-sites.json`. On systembydave.com
  the 15 FMP pages (hub, house, guide, rig, camera routes, walk, index, alias,
  switcher, shader, back focus) are now redirect stubs to the same path on
  housevideo.app, offering once to move saved walk and camera data, including
  walk photos. The three indexable references leave the systembydave.com
  sitemap for housevideo.app's own.
- Exported fmpwalk `a5d262c`, whose canonical and Open Graph URLs name
  housevideo.app; the hand-maintained index, alias and references were
  rewritten with `scripts/domain_cutover_rewrite.mjs`. The backend already
  allows the `https://housevideo.app` origin.
- The navigation gate resolves FMP shell links from each page's own origin, the
  FMP release gate checks the walk's hub link at the suite's canonical origin,
  and `npm run hygiene:fmp` probes housevideo.app by default.

## 2026-09-18 — AV by Dave cut over to avbydave.com

- avbydave.com serves the AV by Dave suite over HTTPS (Let's Encrypt, enforced),
  and `avbydave` is cut over in `scripts/domain-sites.json`. On
  systembydave.com the 61 AV pages are now redirect stubs to the same path on
  avbydave.com, offering once to move saved tool data. The old AV offline
  worker retires itself there. AV pages left the systembydave.com sitemap for
  avbydave.com's own sitemap, which the staged `robots.txt` names.
- Canonical, Open Graph and structured-data URLs of the AV pages (including
  PixelForge's own sitemap and robots, AV Workbook's source, and the
  housevideo-bound references' AV Suite links) name avbydave.com, applied with
  the new `scripts/domain_cutover_rewrite.mjs`.
- `scripts/domain_sites_lib.js` gives release gates each page's canonical origin
  and sitemap; the AV Suite, Gear Reference, Throwline, FMP, indexing and
  public-consistency gates use it, and the metadata gate still covers the AV
  pages through avbydave.com's sitemap. `verify:domain-sites` now also checks
  og:url, twitter:url and structured-data URLs for stale addresses.

## 2026-09-17 — FMP suite and AV by Dave published on their own domains

- `scripts/domain-sites.json` names the pages that also publish to housevideo.app
  (the FMP suite with its routes, `/fmpwalk/`, `/fmp-index/`, `/fmp-walk/`,
  `/switcher/`, `/shader/`, `/backfocus/`) and avbydave.com (AV by Dave: the
  doorway, every registry tool and offline page, AV Workbook, `av-tool-suite/`).
  Paths are unchanged on the new domains.
- `scripts/stage_domain_sites.mjs` stages each site, adds its home redirect,
  404, robots, provenance and transfer page, and fails on any reference that
  would break there, including a registry offline asset the service worker
  needs. It runs as `npm run verify:domain-sites` and in the Pages workflow,
  which then pushes each site to `DaveHomeAssist/housevideo` or
  `DaveHomeAssist/avbydave` with that repository's deploy key.
- Links labelled System by Dave, and links to Tools, Notion, Prompt Lab and the
  profile, are now absolute in pages that publish elsewhere, including the
  fmpwalk export (source `c816ea8`), AV Workbook and Throwline. The fallback
  public nav names systembydave.com when it runs on another domain.
- Until each site's cutover, systembydave.com is unchanged and the new domains
  are uncrawled mirrors. At cutover, moved pages become redirect stubs that
  offer to carry saved browser data (browser storage and IndexedDB, including
  PixelForge projects and walk photos) to the new domain first. The old AV
  offline worker then retires itself. Sitemaps split per domain
  (`gen_sitemap.py --site`). Headless Chromium checks covered the move, conflict
  handling, backup import, skip and worker retirement against simulated origins.

## 2026-09-17 — House video references in the FMP suite

- Add the canonical FMP House view: bowl schematic, searchable display inventory,
  rack front/rear and evidence views, venue map, and dated source reconciliation.
- Preserve the CSV's 151 rows separately from the dashboard's 152-display claim;
  retain unresolved lobby placement, AMX direction and camera-model conflicts.
- Add indexable `/switcher/` and `/shader/` model references, linked from Learn.
  Correct aux/webcam counting, Fairlight channel count, G2 local ND control and
  four-channel panel assignment; keep vendor manuals linked at source.
- Extend the managed FMP allowlist, provenance and shell checks. Camera and walk
  storage, authentication, commissioning and explicit submission remain intact.

## 2026-09-17

### FMP rig workspace locked to the viewport

* Exported `DaveHomeAssist/fmpwalk` `7327caf` to `fmp/` and `fmpwalk/`. It merges the rig workspace commit `be801a1` into canonical `main`. On normal desktop, tablet and phone portrait viewports, the rig now fills the screen with a tabbed inspector (Component, Tripod lessons, Help) that scrolls on its own, so the page no longer scrolls. Short and very narrow screens reflow, and selection links such as `?equipment=rig&part=nd-filter` open a component directly. This replaces an unpushed local export of the same rig bytes, which had been built on an older canonical commit.
* Fixed two hub layout defects that came in with the house video references and are already live. At 320px, the short-phone Learn grid pushed its right column of cards off the screen. In phone landscape, the tab rail hid Setup below the fold. Learn now uses `minmax(0, 1fr)` columns without the decorative arrow at that size, and the landscape rail shows its five tabs in two columns.
* `verify:public-navigation` now accepts `tabindex="0"` as a focusable FMP skip target. The rig's scrollable Component tabpanel uses it so keyboard users can reach and scroll it, and the verifier had rejected it for not being `-1`.
* Verified with canonical `npm run check` (55 tests) and the public, rig workspace (12 viewports), hub, camera, walk and house browser suites, then `verify:fmp`, `verify:public-navigation`, `verify:indexing` and `verify:public-consistency`.

### Warm Paper contrast for Cue Sheet and StagePlotter

* Fixed dark-ink-on-dark-panel text in the Warm Paper AV theme. Page-local rules that painted a hard-coded Stage Slate background while taking their text color from a shared palette token now consume the palette surfaces instead: the Cue Sheet operator stage, quick-add panel and icon, monitor card and caption bar, transport volume control, Source I/O rack, layer rows, status chips, hint states and shortcut keys, plus the StagePlotter canvas item labels. Worst measured ratio was 1.04:1.
* Kept the surfaces whose darkness is functional. The preview and program monitor raster stays black in both palettes and now carries fixed `--raster`/`--raster-text`/`--raster-muted` ink so its slate text no longer follows the palette; the StagePlotter drafting surface keeps its black canvas, with item labels reading as palette-backed tags on it.
* Preserved operational color meaning. Layer index chips take the palette's primary ink over their blue, purple and amber backgrounds, while the always-light program-green chip keeps dark `--bus-ink`; the GO chip and success/error hints now use the success and danger tokens rather than fixed light greens and reds.
* Clears the remaining desktop-width failures that the shared-control-palette work below recorded as outstanding, so `npm run probe:av-themes` now passes at both widths in both preferences. The monitor caption bar moves on from `--panel-2` to `--panel-3` because the monitor card it sits on is itself now `--panel-2`.
* Bumped the AV offline cache version to `v20260917-warm-paper-tool-contrast` in `js/sbd-registry.js` and `ProjectorThrow/Stage3D.html`. Both changed pages are offline assets, and `av-suite-worker.js` only rebuilds its cache when the registry version changes, so installed suites would otherwise keep serving the pre-fix HTML.
* Regenerated `sitemap.xml`: editing `stage-plot.html` moved its `lastmod` to 2026-09-17, which the Pages deploy's generated-file check would have rejected.
* Verified with `npm run probe:av-themes` at 1440px and 390px across both preferences, `npm run verify:av`, and the Cue Sheet smoke probe.

### FMP suite theme: light first, one preference, a toggle on every page

* Exported `DaveHomeAssist/fmpwalk` `9aef845` to `fmp/` and `fmpwalk/`. A new managed `fmp/theme.js` loads in the head of the hub, the five camera pages, the guide, and the rig. It stores `light`, `dark`, or `auto` in `fmpTheme`, the key the preshow walk already uses, so a first visit is light even when the system prefers dark (WEB-1, baseline H7, probe W6). Before this change the hub and camera pages followed the AV Suite default and opened dark.
* The suite had four theme keys. A light or dark choice saved under the rig's `fmpRigTheme` or the guide's `fmpcam-theme` now moves into `fmpTheme` once, and the old keys stay in place. The hub's theme select offers Light, Dark, and Auto and no longer writes the AV Suite-wide `av-theme-mode.v1`, so choosing a theme in FMP no longer changes every AV tool.
* Camera pages gain a **Dark theme** toggle in the top bar. On phones and landscape phones it sits in the status row, because the top bar has no room at 320px. `/fmp-index/` now opens light and has its own toggle backed by `/fmp/theme.js`. The guide and rig link to FMP Video Operations.
* `verify:fmp` adds `fmp/theme.js` to the allowlist. It now requires every FMP page to load it in `<head>` with a content-hash token and never reference `av-theme-mode`, requires the walk and `theme.js` to share `fmpTheme` with a light default, and requires `/fmp-index/` to load `/fmp/theme.js`, open light, and show a toggle.

### FMP hub: fixed tab row, addressable tabs, and a visible current step

* Exported `DaveHomeAssist/fmpwalk` `c38166e` to `fmp/` and `fmpwalk/`. The `/fmp/` tabs are now links to `#cameras`, `#walk`, `#learn`, and `#setup`, so the open panel survives reload, can be shared, and follows Back and Forward.
* The hub workspace now starts directly under the header instead of centering in the viewport. Before this change the tab row moved up to 150px between panels at 375x812. The open panel scrolls above the SETUP TEST footer; Learn previously ran under the footer at 375x812. The no-JavaScript guidance scrolls the same way.
* The current tab and the camera page's current Setup, Build, Faults, or Stow step now use the accent fill with primary ink. After the shared palette fix above, the current step was still only a surface tint, under 1.5:1 against its siblings.
* No hub text is under 12px. The camera position cards use → because they stay on the site, and only external links keep ↗. The catwalk card reads Catwalk, matching its route. The hub heading, the camera back link, and the camera loading fallback all say FMP Video Operations. The rig page's own link still says FMP Operations and will change with the next rig release.
* The canonical repository adds `tests/public-hub-browser.mjs`, which checks the tab row, header anchoring, footer clearance, current-tab and current-step contrast, and 12px text at 375x812, 987x1278, and the existing public browser sizes in both themes.

### FMP hygiene Batch B: contact privacy, camera routes, skip links, and tokens

* Exported `DaveHomeAssist/fmpwalk` `dac4906` to `fmp/` and `fmpwalk/`. The public walk no longer publishes a steward's personal email address and mobile number, a vendor phone number and email address, or staff names with roles. Ticket routes, report questions, and notes now name roles, and contacts stay in Notion behind sign-in. The walker presets are now David and Custom; a walker name saved from a removed preset restores as Custom (P0 privacy finding, probe S2).
* `verify:fmp` now rejects any released file that contains a phone number, a `tel:` link, or an email address other than the report sender. Failures report the file name and a count, never the matched value. The canonical exporter and release tests enforce the same rule before export.
* Pointed the walk's **Open camera operations** link and its legacy `?camera=N` and `?position=` redirect at `/fmp/camera/` and `/fmp/camera/<key>/`. Both previously built `/fmpwalk/camera/…`, which returns 404 (H1, probe L1).
* Removed `<base>` from the five camera pages and loaded their assets through depth-relative paths, so the `#startup` and `#screenTitle` skip links stay on the page (H2, probe L4). `verify:fmp` rejects `<base>` and any `href="#…"` without a target in the same file. Added a home link to `/fmp/guide/` and to `/fmpwalk/`, and an `h1` to `/fmpwalk/` (H5, probe S1). Emptied `FMP_KNOWN_SHELL_GAPS` in `verify:public-navigation`, because all seven listed gaps are fixed.
* The camera reference card now takes its rig count from the catalog (112 components, previously a hard-coded "72 parts"). The exporter stamps the count into `data-rig-components` and refuses to export a count claim that disagrees with the catalog (H9, probe C1). Every `?v=` module and page-asset token is now the content hash of the released file. The walk previously loaded `mail.js` with a token for different bytes, and the camera modules used dated tokens (H8, probe P3). Removed three unreferenced rig photos from the allowlist (H16).
* Hardened the canonical exporter. It refuses to export from a commit that does not contain the currently released commit, so an older branch cannot overwrite a newer release. It removes a retired file only when the previous provenance lists it. The rig page, model, catalog, and remaining photos are byte-identical to the previous release.

### Shared control palette stops overriding page state

* `css/av-theme.css` chained three `:not()` class weights onto its resting and hover control defaults, so the shared palette scored (0,4,1) and (0,5,1) — above almost every page-local state selector. Both exclusions now sit inside `:where(:not(…))`, leaving the defaults at the weight of `html[data-av-theme]` alone.
* This restores state that the suite was painting identically to its inactive siblings: the `/fmp/` portal tabs (`aria-current="page"`), the Setup/Build/Faults/Stow step rail on all four `/fmp/camera/*/` positions (`aria-current="step"`), the signed-in segmented evidence states (`aria-pressed="true"`), and the Warm Paper teleprompter control tints that `css/av-theme.css` already declared but could not apply. The managed `fmp/` and `fmpwalk/` artifacts needed no edit; `npm run verify:fmp` still pins them.
* Swept all 54 surfaces that load the shared theme, in Warm Paper and Stage Slate at 1440px and 390px — 4,698 button paints compared before and after. 442 controls changed, all of them page-local state and status treatments the shared rule had been masking.
* Fixed the regressions that sweep exposed on two tools, where a page-local state rule carried hard-coded Stage Slate values and had been silently suppressed: the OnTrack rail's hover and active items and the Show Timer mode and preset selections now take Warm Paper from the shared tokens instead of rendering dark ink on a dark slab. No button paint on any swept surface now falls below 4.5:1 in either palette.
* Also fixed the one pre-existing Warm Paper failure that `npm run probe:av-themes` reported at phone width before this change: the Cue Sheet preview/program monitor caption used a hard-coded dark background under themed text. At desktop width the probe still reports the same pre-existing defect class — themed text over hard-coded dark surfaces — on Cue Sheet's monitor slate and Source I/O panel and on StagePlotter's canvas item labels. Those are unchanged by this work and fail identically before and after it.
* Bumped the AV offline cache version so installed suites replace the cached stylesheet rather than keep serving the masked states, and added an `npm run verify:av` guard that fails if a shared default reintroduces a chained `:not()`.

### FMP hygiene Batch A: recovery, typed address, and shell gate

* Made every `404.html` link, stylesheet, icon, and script root-absolute. Before this change, "Back home", "All tools", the fonts, and the logo resolved under the missing path at nested addresses such as `/fmp/camera/typo/` (baseline H3, probe R3).
* Added `/fmp-walk/` as a noindex redirect to `/fmpwalk/` that keeps the query string and hash. It follows the Hat-in-Ring handoff pattern: full head metadata, a self-contained CSP, meta refresh, and real links to the walk, the FMP hub, and home. Added a `robots.txt` disallow, pinned the redirect in `verify:indexing`, and raised the expected unlisted-route count from 131 to 132 (H10, R2). `/fmp/walk/` still returns 404. A file there would sit inside the managed `fmp/` export, so that alias belongs to `DaveHomeAssist/fmpwalk`.
* Removed the navigation verifier's exemption that accepted any link to `/fmp/` as a return path (H6). Each FMP page now has an explicit entry that checks for a home link, a `/fmp/` parent link (except on the hub), and a first-focus skip link whose target exists on the same document after `<base>` resolution. An HTML page under `fmp/` or `fmpwalk/` without an entry fails.
* The new check found seven current gaps in managed pages: the five camera skip links leave the page through `<base>` (H2), and the guide and the walk have no home link (H5). They are recorded in `FMP_KNOWN_SHELL_GAPS` with a dated TODO and printed as warnings. Any other gap fails. So does a listed gap that no longer occurs, so the `fmpwalk` export that fixes one must remove its entry in the same commit. Documented the FMP operations shell and the 404 and alias rules in `docs/public-shell-contract.md`.

### FMP hygiene routine

* Added `docs/fmp-hygiene-routine.md`, a recurring show-day, post-release, weekly, and season-change routine. It covers the live FMP website, navigation and architecture, and the Notion documentation. It includes an ownership map, a P0–P3 severity scale, and recording rules that keep private Notion and operational detail out of this public repository.
* Added `npm run hygiene:fmp` (`scripts/fmp_hygiene_probe.js`), a read-only live probe. It checks routes, aliases, and 404 recovery; legacy origins; release parity, cache tokens, and canonical drift; indexing, links, and `<base>`-affected in-page links; shell links, contact-detail exposure, and count agreement; index freshness; the unsigned backend boundary; and rendered console, overflow, target, and theme behavior.
* Recorded the first baseline in `reports/fmp-hygiene-baseline-2026-09-17.md`: 🔴, with a P0 walk-to-camera link that returns 404 and P1 camera skip-link, 404 recovery, legacy-origin, and shell gaps. The baseline did not edit managed FMP artifacts.

### FMP rig accessibility and controls

* Updated the managed rig explorer to 112 selectable components, adding body/ND controls and tripod lock, drag, balance and camera-plate lessons.
* Replaced fixed-height scrolling panes with a bounded desktop viewer and naturally scrolling tablet/phone layout. Added 44px targets, visible keyboard focus, a native component menu, rotation/tilt buttons, concise selection announcements and opt-in touch rotation.
* Preserved the rig theme preference, supplied photo references and local Three.js runtime. Canonical geometry/input checks cover all components and eight viewer aspect ratios; GPU rendering and physical-device acceptance are separate checks.

## 2026-09-16

### Unified FMP video operations suite

* Expanded `/fmp/` from a camera-only doorway into a four-part video operations hub: camera commissioning, the separate preshow walk, bowl camera training, and a 72-part 3D/photo rig reference. The camera workflow keeps owner-bound drafts, authenticated SETUP TEST writes, and explicit receipts; the walk remains local-first with separate download, Gmail, and Notion confirmations.
* Added managed `/fmpwalk/`, `/fmp/guide/`, and `/fmp/rig/` routes from canonical `DaveHomeAssist/fmpwalk` source. The guide records the tonight-plan/training boundary, and the rig explorer vendors Three.js locally with an exact allowlist of supplied WebP evidence rather than a CDN runtime.
* Upgraded the release contract to provenance schema v2 with independent `commissioning` and `local-first` modes, exact file lists, binary-safe SHA-256 verification, source commit pinning, and refusal of unmanaged destination files. Extended noindex, robots, FMP index, navigation, and Pages verification for the new routes.
* Restyled the camera workflow with the System by Dave workshop palette and local fonts, placed the stage rail at the bottom on phones while keeping it stable at the side in landscape/desktop, and retained four explicit evidence states. Responsive browser coverage now includes the hub, both reference apps, and the managed walk at six viewport sizes with zero writes.

## 2026-09-15

### FMP public camera commissioning frontend

* Release review follow-up restores account-owned checked-in and pending drafts after reauthentication, adds same-position saved-session selection, and makes lead corrections editable with preserved reasons and stable retry IDs. The no-JavaScript/loading state now carries commissioning and recovery guidance. Google sign-in styling is allowed through stylesheet-element CSP without allowing inline scripts.

* Added `/fmp/` and all four stable camera routes using a pinned, hashed export from the canonical FMP app. The public entry shell links the existing paged setup/build/fault/stow workflow, approved external references and old-origin draft recovery. Backend authorization and Notion records remain separate; every new capture is marked SETUP TEST pending signed-in commissioning.
* Preserved `/fmp-index/`, the existing Walk and the private Site. Added a camera launch link without redirects. The public export excludes private atlas snapshots, original photos, backend files and credentials. The full map and coverage-planner overhaul remains unreleased.
* Added public metadata, parent/home navigation, theme integration, noindex policy and a release verification gate. Canonical browser checks cover phone, tablet, desktop and landscape containment; physical route navigation no longer reopens a different position's draft.

## 2026-09-13

### Back Focus preshow guide at /backfocus/

* Published the camera-operator flange back focus field guide at `/backfocus/`, built from the FMP lens back focus guide: when to run the check, camera preparation, method identification, both Fujinon procedures, the verification pass, and the troubleshooting table. Copy follows the source procedure, including the "one lens, one method" rule and the escalation conditions.
* Built it as a fixed-height operator shell rather than a document. The desktop viewport never scrolls: a section rail, one panel at a time, and a step runner that shows a single numbered instruction at full size with the method's standing caution kept on screen. Arrow keys and the footer page through a flat stop list where each procedure step is its own stop.
* At 860px and below the rail becomes a horizontal strip and only the content region scrolls, so the guide stays usable one-handed at the camera position. Touch targets meet 44px, step dots keep a padded hit area, and the safety strip stays in the header at every width.
* Selected method, step position, and the six-item hand-back checklist persist per device under `backfocus.v1`, normalising unknown methods, sections, step indexes, and checklist keys on load. "Reset for next show" clears them behind a confirmation.
* Four references from the FMP Camera Videos playlist embed as click-to-load facades — the electronic calibration demo on Method A, the Fujinon mechanical demo on Method B, focus assist for preparation, and the ATEM camera control panel for shading context. Nothing is requested from YouTube until the operator presses play, and the cards are real links without JavaScript.
* Without JavaScript the page is a complete, readable procedure document with every panel and both methods expanded; the app chrome hides itself instead. Added the route to the sitemap generator and the Tools directory, and regenerated `sitemap.xml`.

## 2026-09-10

### Pier 68 run of show at /afterbreak/

* Published the crew run of show for the Pier 68 Breakaway afterparty at `/afterbreak/` as a six-tab phone shell — Timeline, Bar, Promo, Gear, Crew, Open — with per-item done ticks and theme choice persisted on the device under `pier68` and `pier68-theme`.
* Corrected the countdown, which anchored to 21:00 and labelled it "9pm load-in" while the timeline puts load-in open at 20:00 and 21:00 at "Nick on site". It now counts to the 20:00 load-in open, and the day branch pluralises (it rendered "1 days"). Moved "Breakaway lets out ~11p" ahead of the 4-to-5am closing set so the timeline reads in order.
* Gave every done tick and disclosure an accessible name, replaced the `role="button"` bar wrapper (which nested a real button inside it) with real caret buttons carrying `aria-expanded`/`aria-controls`, and made the tab bar a keyboard-operable tablist. Done ticks, the theme toggle, and the breadcrumb links all meet the 44px target; a `noscript` notice states plainly that the timeline, tabs, countdown, and step detail need JavaScript.
* Added the full public head — description, canonical, theme colour per scheme, Open Graph, Twitter Card, and a self-only CSP — plus the skip link and System by Dave / Tools / current-page return required by the public shell contract.
* This is a private crew page: `noindex,nofollow`, excluded from the sitemap, and disallowed in `robots.txt`. Extended the indexing verifier to pin that policy and its route count.

## 2026-09-07

### FMP working index

* Added `/fmp-index/` with 17 verified destinations across field operations, venue records, project guidance, and work in development. The dated September 7 snapshot distinguishes available records from unverified integrations and planned deliverables; record counts are explicitly not hardware totals.
* Included direct Walk and Technical Overview links, local search and purpose filters, a clear empty state, full navigation without JavaScript, responsive layouts, and a link to the canonical verification record. Existing Notion permissions still apply.
* Reused the Stage Slate palette, local fonts, and shared skip-link style. Excluded this personal working index from search and the sitemap, and extended the indexing verification contract for the new route.

## 2026-09-05

### Throwline Stage 3D sidebar clarity and responsive menu

* The Stage 3D Adjust rail now groups its controls under four native workflow disclosures — Screen, Projector, Room & Obstructions, and Verify & Deliver — beneath a sticky compact summary of the screen width and set mark. Every control keeps its ID, value, event path, disabled state, URL parameter, storage key, and accessible-name wiring; reviewed labels were applied (Bottom edge height, Lens & calculation, Throw-ratio range, Lens center height, Screen-to-lens distance, Projector left / right, Image center left / right, Recommended, Projector dimensions, Lens extension, Verify on site, Confirm site measurement, Save & share, Export scene file).
* Once offline readiness is confirmed the full offline explanation collapses to a compact status row; the preparation, unavailable, updating, and failure explanations are unchanged. Lateral sliders gained a visible Left · Centre · Right scale with worded values, destructive actions are visually distinct, Clear obstructions disables when no obstruction exists, and unit buttons carry their provenance state (Unit A · Manual).
* Field Verify at phone widths (820px and below) now opens the Adjust sheet, discloses Verify & Deliver, scrolls the verification panel into view, and focuses the measured-distance field, keeping the existing validation, `aria-invalid`, alert, and provenance behavior.
* New 821–1299px mode keeps the desktop rail but removes the permanent Facts overlay from the canvas: a visible, keyboard-operable Facts button opens it as an on-demand, Escape-dismissible sheet; the 820px four-button dock is unchanged. A 360px-and-below header rule keeps Theme, Units, Field Verify, and Start inside the viewport at full touch height, and phone number and text inputs are at least 44px tall.
* The browser probe now sweeps 320–2750px (13 widths) for header containment, the viewport lock, HUD/Facts overlay separation, bounded and mutually exclusive sheets, 44px mobile controls, the mobile Field Verify reveal, dark and light themes, reduced motion, keyboard operation, and the complete control/camera/export inventory; the release verifier pins the new structures and probe assertions. Updated the Throwline architecture notes, Stage 3D sitemap date, and AV Suite offline cache version.

### Throwline WebGL 2 startup fallback

* Stage 3D now retries renderer startup with lower graphics demand, then replaces a failed WebGL 2 canvas with a live 2D plan of the same room, screen, beams, projector units, and obstructions. Calculations, placement controls, scene JSON, and the job sheet stay active; controls that only affect the 3D view and OBJ/GLB model downloads are disabled.
* The hard-fail no-WebGL browser run now requires the fallback to be visible and populated, confirms model downloads stay disabled, and proves a set-mark change redraws the 2D plan from the same scene state.
* Updated the Throwline release verifier, architecture notes, Stage 3D sitemap date, and AV Suite offline cache version.

### Throwline crew job sheet

* Stage 3D gained a printable crew job sheet (Scene data › Job sheet, and Job sheet in the phone Export sheet): the active unit in plain language, with where the projector goes, the screen and picture, the lens and set mark, lens shift, the room, what to check on site, the on-site measurement, and a QR code plus link that reopens the exact scene. Printing shows only the sheet.
* The scene contract turns a scene back into a Stage 3D link (`transferParamsFor()`): feet with `u=ft`, catalog identity (now carried in `provenance.catalog`), position, room, shift, tolerance, clearance, a typed-in body, and the stamp for a field-verified unit. Stage 3D reads position (`px`, `tx`) and room (`rw`, `rd`, `rh`) back from links.
* Vendored the MIT `qrcode-generator` encoder for offline QR codes, added it to the offline manifest, extended the tests, probe, and verifier, and rolled the AV Suite offline cache version.

### Throwline one on-site verification model with units

* The scene contract now publishes the on-site verification rule (`FIELD_VERIFICATION`: the shared reason and the list of driving edits) and `applyIntent` uses that list; tolerance, room, overlay, camera, and obstacle edits keep a stamp, driving edits drop it.
* The planner follows the same rule: changing the set distance, lens height, screen size, bottom, shape, picture shape, or fit drops its stamp and shows `MANUAL ESTIMATE · something changed after the on-site check, so please measure again.` under Field verify; new measurements or a fresh stamp clear the note.
* Stage 3D links carry a unit marker: the planner sends `u=ft`, and Stage 3D reads `u=m` or `u=in` links through `lengthToFeet()` so a metric link is the same scene. A Measurements fact states the display unit and the link unit.
* Stage 3D gained an `m` / `ft in` toggle (remembered on the device under `throwline:stage-units:v1`) for every readout, slider label, and fact; Field Verify inputs typed in metres convert before stamping. Added scene-state tests, probe checks, verifier contracts, the registry storage key, and rolled the AV Suite offline cache version.

### Throwline catalog shift limits and combined up-and-sideways rule

* A projector and lens picked from the catalog now fill the planner's shift limits (up, down, left, right) from maker data, marked `maker data from the catalog`, with the maker's note on how the limits combine; the planner gained left and right limit fields and transfers them (`sl`, `sr`) with the combined rule (`sc`) to Stage 3D.
* Stage 3D reads the same limits from the catalog pair when a link carries none, keeps link values when it does, and says `limits from maker data` in the Shift fact.
* Combined shift is judged by the maker's rule: Sony's published formula (a straight-line limit between the vertical and horizontal maximums) reads `Needs a fix` when exceeded; Epson's stated note and Panasonic's drawn-only range use an oval inside the maximums and read `Worth a look · … check the maker's shift diagram`. The Stage 3D shift envelope is drawn as a diamond, oval, or box to match.
* Catalog: every profile with shift limits carries `lens_shift_combined_rule` with its evidence level and source; research exception EXC-009 records that Panasonic's combined range is a figure only. Re-pinned the optical-profile fingerprint, added scene-state tests, probe checks, and verifier contracts, and rolled the AV Suite offline cache version.

## 2026-09-04

### Throwline runtime recovery and release gate

* Stage 3D now catches live WebGL context loss, keeps every calculated fact and control available behind a visible recovery panel, suspends model downloads, and restores the existing scene when the browser recovers.
* Field Verify now rejects missing or out-of-range measurements with a visible alert, `aria-invalid` fields, first-error focus, and reduced-motion-safe GSAP feedback; valid stamps keep the existing provenance rules.
* Direct visits now register the shared AV service worker and only claim `Offline ready` after its cache is installed and controlling the page. First-load, unavailable, and failed-cache states use explicit wording.
* OBJ and GLB exports now honor the promised `screen` and `cart` object names. The browser probe downloads and inspects both formats, forces and restores a real WebGL loss, verifies field errors, and performs an offline reload; both WebGL and no-WebGL runs now hard-fail the Pages workflow.
* Updated the Throwline release verifier, architecture notes, and AV Suite offline cache version.

### Throwline projector body and clearance

* Projector units can carry a body (width, height, depth, lens protrusion). A catalog pair fills it from maker dimensions automatically; otherwise it can be typed in Stage 3D or transferred from the planner. Stage 3D draws the body at true size.
* Room checks now judge the body: through the back wall, ceiling, floor, or a side wall reads Needs a fix; inside the new keep-clear margin (`room.clearance`, default 1 ft for new transfers) reads Worth a look. The planner's rear tape mark uses the same maker depth plus lens protrusion and says so.
* Added scene-state tests, probe checks, and verifier contracts; rolled the AV Suite offline cache version.

### Throwline lens catalog verification pass

* Verified ten projector-and-lens profiles against documents read in full on the makers' own domains: Panasonic PT-RQ50K with six ET-D3Q zoom lenses (operating instructions, projected-width tables and distance formulas for 17:9, 16:10, 16:9, and 4:3), Epson Pro L30000UNL with ELPLM12 and ELPLX03 (specification formula table with the distance-over-width ratio column), and Sony VPL-GTZ380 with VPLL-Z8008 and VPLL-Z8014 (help-guide tables that resolve the earlier "conflicting" ratios as 17:9 and 16:9 width bases). These now open as MANUFACTURER VERIFIED in the planner and Stage 3D.
* Added per-shape ratio variants, maker distance formulas, cross-checks, lens shift limits, lens protrusion, and projector body dimensions to the catalog; `resolveProfileRatio()` selects the variant for the chosen picture shape and blocks uncovered shapes with a plain-language reason.
* The two Barco UDX-4K32 profiles stay paused with precise reasons (site blocks automated reading; TLD+ 0.37 label versus Barco's 0.42:1 WQXGA value; no readable width-basis statement). Research exceptions record what was resolved and what remains.
* Re-pinned the catalog fingerprints, replaced the zero-ready rule with an evidence policy in the release verifier, extended the browser probe with verified transfers and planner checks, and rolled the AV Suite offline cache version.

### Throwline planner plain-language readouts

* Rewrote the Throwline planner’s on-screen wording in plain language to match Stage 3D: verdicts read `too close`, `too far back`, `good distance`, or `check on site`; paused states read `CAN’T CALCULATE YET` with a reason anyone can act on; the checklist groups are `Fix before you hang it`, `Check before you commit`, and `Good to know`; lens-shift, room, field-check, lens-finder, and how-it-works text describe distances, walls, and pictures instead of envelopes, rasters, and profiles.
* Internal state codes, saved-job and share-link formats, and the Stage 3D handoff are unchanged; the release verifier now looks for the plain-language paused phrase.

### Throwline Stage 3D plain-language readouts

* Rewrote every operator-facing verdict, note, warning, alert, button, and announcement in Stage 3D in plain language: headlines now read `Needs a fix`, `Worth a look`, or `Ready — everything checks out`; placement reads `Too close`, `Too far back`, `Good distance`, or `Fits the ratio you entered`; blocked states read `Can’t calculate yet` with a reason anyone can act on; room and obstruction alerts describe walls, ceilings, and the light path.
* Internal state kinds, storage keys, and export shapes are unchanged; tests, the browser probe, and docs follow the new wording.

### Throwline Stage 3D second-audit repairs

* Numerical planning no longer depends on WebGL: the scene model, readouts, verdicts, and controls hydrate before the renderer starts, hard-coded demo facts are gone from the markup, and a renderer failure only disables the 3D view and exports.
* Stage 3D transfer bounds now match the shared scene contract and the range controls stretch to the transferred value, so a 50 ft screen at an 80 ft throw is no longer silently clamped into a passing verdict.
* Obstruction collision is evaluated across the obstacle's full depth with an exact linear frustum/box test instead of only its center plane, verified against an independent oracle.
* The planner's planning tolerance transfers to Stage 3D (`tolPct`); fixed or narrow lenses expose a nominal verify band with no safe interior instead of an inverted safe band, while a measured ratio passes only at its exact mark.
* The headline is now an aggregate installation check across every unit (ratio fit, screen coverage, shift limits, obstructions, room bounds, provenance); the ratio verdict remains in the note.
* Missing, blank, and boolean optical values and inverted ratio ranges now block calculation; out-of-model field stamps are rejected; the shift envelope is centered on the lens axis; custom aspect transfers show their own option; the blend layout announces itself as illustrative.
* Added unit tests for each item, a `--no-webgl` probe mode that asserts readout parity without WebGL, verifier contracts, and rolled the AV Suite offline cache version.

### Throwline Stage 3D calculation verification

* Audited the Stage 3D projector model against the production link and confirmed the core throw algebra across a 10,000-case randomized matrix; repaired the defects the audit reproduced.
* Snap wide, tele, and mid now land on the exact optical stops through a `snap-distance` scene intent instead of quarter-foot rounding that pushed both stops outside their own envelope.
* Field stamps now certify the measured ratio against the planned raster basis, so a 12 ft throw producing a 10 ft image on a 20 ft raster corrects the mark to 24 ft; a fixed ratio passes at its exact mark instead of an inverted safe band.
* A `mode=field_verified` URL is honored only when it carries the measurement evidence and a real timestamp; the planner now transfers that evidence, and bare ratio-plus-stamp links open as manual estimates.
* Lens shift is judged per direction and per axis, with horizontal aim offset reported, and room conflicts now cover ceilings, side walls, projected-image bounds, and inactive units.
* Added scene-state regression tests, a headless-Chrome Stage 3D probe (`npm run probe:throwline-stage`), release-verifier contract checks, and rolled the AV Suite offline cache version.

### Throwline Stage 3D quick start

* Added an accessible first-run Quick Start dialog that routes operators through screen sizing, projector placement, and inspection/field verification using the real Stage 3D controls.
* Added remembered completion, a persistent reopen control, deterministic dialog focus return, responsive phone layout, visible workflow targeting, and reduced-motion-safe GSAP entrance choreography.

### Throwline default workspace

* Made Stage 3D the default `/ProjectorThrow/` launch while preserving the detailed planner through an explicit workspace URL, existing hash-based share links, and the JavaScript-disabled fallback.
* Relabeled Stage 3D navigation and WebGL recovery paths around the planner role, aligned both public entry points to the dedicated Throwline social card, and rolled the AV Suite offline cache version.

### Throwline social preview

* Replaced the generic System by Dave social card on `/ProjectorThrow/` with a dedicated 3D stage-planning image featuring large-venue projectors, visible throw geometry, and route-specific Open Graph and Twitter metadata.

### Throwline Stage 3D spatial workspace

* Promoted Stage 3D into an offline-ready, viewport-locked spatial workspace with a permanent canvas, desktop adjustment rail, and mutually exclusive mobile Adjust, View, Facts, and Export sheets.
* Added a shared scene-state contract and pure geometry boundary with explicit manual, manufacturer, and field-verification provenance; driving edits now invalidate job-scoped verification instead of retaining a stale green status.
* Added direct canvas manipulation for projector distance, lens height, lateral placement, image aim, screen width, and screen bottom, with pointer previews routed back through named scene intents.
* Added visible placement envelopes, optical stops, shift and dimension guides, room walls, editable beam obstructions with collision alerts, and stack or blend layouts for up to eight projector units.
* Added normalized scene save, restore, import, download, and reset flows, and vendored the pinned Three.js engine and exporters locally so Stage 3D participates in the AV Suite offline asset manifest.
* Expanded Throwline release tests and documentation around the renderer boundary, scene schema, provenance safety, no-scroll behavior, local engine assets, spatial planning controls, and persistence.

## 2026-09-02

### Throwline optical console refinement

* Refined Throwline’s light and dark workspaces into a layered optical-bench console with raised instrument surfaces, recessed controls, tactile stage tabs, illuminated status badges, and a clearer blue-and-gold signal hierarchy.
* Strengthened the live throw readout, zoom scale, plan drawing, diagnostics rack, form controls, and action deck while preserving the viewport-locked Setup, Live, and Inspect workflow at desktop, 680-pixel, and narrow-phone layouts.
* Tightened the existing local GSAP choreography into shorter snap transitions and added live-number emphasis while retaining the reduced-motion bypass and transform-and-opacity-only motion contract.
* Refreshed the audited browser-compatibility toolchain lockfile to clear the high-severity Browserslist advisory that blocked the Pages release gate.

## 2026-09-01

### StagePlotter product boundary and illustrated plot symbols

* Corrected Stage Left and Stage Right to the performer-facing-audience perspective used by stage crews.
* Renamed the lightweight System by Dave room-layout tool from the conflicting PlotForge identity to StagePlotter while preserving `/stage-plot.html`, `stage-plot.v1` browser data, and the legacy export schema.
* Separated the AV registry identities so historical `plotforge` suite state migrates to `stageplotter`, while `/plotforge.html` continues to hand off to the full PlotForge lighting application.
* Replaced text-filled rectangles with semantic top-down SVG stage, screen, camera, speaker, mic, table, power, cable, and person symbols on a richer drafting grid with centerline, plaster line, stage-side labels, and sightline guides.
* Added locally bundled GSAP workbench, placement, and selection motion with reduced-motion bypass, plus a direct PlotForge lighting-app action from the StagePlotter header.

## 2026-08-31

### Addressable AV Toolbox doorway

* Split the stable AV Suite route into addressable Show Console and AV Toolbox workspaces, with explicit `entry=show` and `entry=toolbox` URLs, show-context precedence, browser-history restoration, and an accessible two-door chooser for neutral first visits.
* Replaced the concept Shop inventory with a registry-backed, show-independent Toolbox that renders all 44 AV tools, highlights PixelForge, Throwline, Gear Reference, and AV Calculator, and supports use-anytime, pinned, recent, family, and search views without leaking show parameters into tool links.
* Isolated Toolbox pins, recents, search, and filters in `av-suite-ui.v1` so Toolbox use cannot mutate the existing `av-suite-dashboard.v1` show state, while Show Console retains show-context links, phase flow, readiness, and setup behavior.
* Added local GSAP workspace transitions with reduced-motion bypass, homepage and Tools-directory entry points, install-manifest shortcuts, static contract checks, and browser coverage across 390-, 680-, and 1280-pixel layouts.

## 2026-08-28

### Throwline no-scroll control deck

* Rebuilt the Throwline planner as a viewport-locked projection control deck: nine setup stages, a persistent live plan or 3D drawing, and nine selectable diagnostic panels replace the previous full-document scroll.
* Added compact Setup, Live, and Inspect workspaces for tablet and phone layouts while keeping Home, AV Suite, Stage 3D, Field Verify, theme, and unit controls visible at the 680-pixel breakpoint.
* Added a locally bundled GSAP console boot and panel-change motion system with automatic reduced-motion bypass, keyboard-operable tablists, contained pane overflow, and release checks for the new no-page-scroll contract.

## 2026-08-27

### Agent documentation contract

* Refactored `CLAUDE.md` into a stable project and architecture orientation,
  replacing duplicated page inventories and feature history with canonical
  source maps and focused documentation pointers.
* Strengthened `AGENTS.md` with explicit instruction precedence, release
  authority, source-of-truth ownership, persistence boundaries, a scoped
  documentation policy, project-specific verification commands, and a full
  Definition of Done.
* Documented the actual motion policy: simple transitions stay native, while
  the existing GSAP dependency is reserved for coordinated or runtime-managed
  motion with reduced-motion handling and cleanup.
* Corrected the README to identify `scripts/gen_sitemap.py` as the sitemap
  authority instead of instructing contributors to edit generated XML.

### Cue Sheet live playback, source I/O, and product boundary

* Reworked Cue Sheet into a layered browser operator surface with equal-size Video, Audio, Image, Live, Text, and Color quick-add controls; visible Preview and Program monitors; audible preview transport; four-layer visibility, mute, opacity, and clear controls; and a persisted full-width timeline focus mode.
* Added session-local media attachment, live program playback, a separate program-output window, optional multi-display placement through the Screen Details API, UVC capture-card and virtual-camera discovery, and browser-playable HTTPS network stream attachment.
* Documented the native NDI boundary: Cue Sheet can use NDI Virtual Input / Webcam Input as a browser camera or receive an NDI gateway's browser-safe output, but browser JavaScript does not decode native NDI directly.
* Added reduced-motion-safe GSAP cue, program, and workspace transitions; raised Cue Sheet text and control-boundary contrast; preserved 44-pixel targets; and expanded the browser probe across layered playback, image/audio preview, imports, exports, persistence, timeline focus, and 390-pixel containment.
* Restored the durable product boundary: Cue Sheet is the System by Dave browser tool, while CueForge is a separate private Electron application. Renamed the registry id, export schema, docs, and probe; migrated historical `cueforge` suite state on read; and replaced the old `/cueforge.html` redirect with a noindex boundary notice.

Historical entries below that used “CueForge” for the browser surface refer to the tool now correctly named Cue Sheet; they do not describe the Electron application.

## 2026-08-26

### Public metadata and content consistency remediation

* Added route-specific CSP to Prompt Library, FIFA Pitch Crew, and Ballpark Scorecard, and completed Scorecard's canonical, Open Graph, and Twitter metadata.
* Corrected the Tools directory's stale AV Suite count and release-gated homepage, Tools, AV console, and README count markers against the 44-entry canonical registry.
* Standardized public Prompt Lab prose and applied the full Davai — System by Dave Memory Architecture display name with an explicit brand relationship on its overview.
* Added a public content contract and a CI-enforced consistency verifier for sitemap metadata, product claims and labels, agent destinations, external links, counts, navigation, skip links, and privacy behavior.
* Expanded the reusable portfolio browser audit to cover desktop, tablet, the 680-pixel breakpoint, and narrow-phone layouts while retaining reduced-motion, keyboard-order, accessibility-tree, and touch-target evidence.
* Corrected first-focus skip-link behavior, focus transfer, AV Resume tablet overflow, and principal 44-pixel control targets across the audited Notion, resume, AV Suite, Prompt Library, CueForge, Show Advance, and Show Report journeys.
* Corrected the narrow-phone homepage hero badge and headline wrapping found during final production screenshot review.
* Added Guided Setup modal focus entry, Tab trapping, and trigger restoration so its keyboard behavior matches the existing Quick Switcher contract.
* Closed the site inconsistency audit with exact release, rendered journey, offline, interaction, crawl, and remaining manual-check evidence.

### Public navigation and keyboard access remediation

* Defined the site's public shell contract for shared headers, static breadcrumbs, AV operator navigation, and custom compact shells.
* Added first-focus skip links with programmatically focusable workspace targets to the twelve previously uncovered standalone tools, including the managed NoteForge release artifact and future sync contract.
* Added explicit System by Dave, parent, and current-location cues to DepotOps and both Throwline surfaces, and made the parallel AV Tool Suite index focus-safe.
* Expanded public-navigation verification to enforce the remediated skip-link targets and custom-shell destinations.

### Public trust and routing remediation

* Aligned System by Dave's Prompt Lab copy with the current hosted product: sign-in is explicit, the free editor and optional Pro plan are separated, A/B Compare is labeled Pro, and hosted proxy behavior no longer conflicts with the local-storage claim.
* Replaced unfulfilled agent pricing and generic Prompt Lab redirects with four distinct internal detail destinations and truthful named contact actions.
* Removed the unavailable Digital Footprints domain from the systems resume, including structured data, and routed Production Work actions to the live Profile surface.

### Privacy and resume audience remediation

* Removed the remaining Google Fonts requests from Profile, AV Resume, and PixelForge, mapped each surface to existing self-hosted type assets, and tightened their CSP font and style directives to same-origin resources.
* Corrected the privacy policy to describe the Widgets page's local poster cards and outbound NotionWidgets links instead of nonexistent embedded iframes.
* Added explicit AV and systems resume choices to Profile and cross-linked both resumes with audience-specific language while preserving their canonical routes and AV-first production contact.

### AV Workbook dark-theme lock

* Locked AV Workbook to its Stage Slate flagship theme so saved Light or System preferences cannot repaint the page, and added browser regression coverage for both stored preference states.

### Cabinet-aware LED Wall Configurator

* Added an advanced LED planning suite to the AV Calculator with cabinet-layout, target-size, target-raster, and custom-panel modes; target dimensions independently round up to whole cabinet columns and rows instead of altering physical measurements.
* Added profile persistence, cabinet rotation, entered-or-derived cabinet raster validation, a live front/isometric 3D cabinet map, exact physical geometry, native canvas and content-fit guidance, generic NovaStar port estimates, receiver-card checks, and conservative pixel-pitch viewing guidance.
* Added distinct maximum and typical LED power plans, optional product home-run counts, a fail-safe handoff into the existing Power Load calculator, copy/download summaries, and persistent product/venue verification language.
* Added a browser regression probe for cabinet ceilings, rotation, raster derivation, numeric normalization, preset round trips, Power Load handoff, accessible labeling, touch targets, and persistent warning behavior.

### AV Workbook flagship redesign

* Rebuilt AV Workbook as the AV suite's visual main character: an obsidian show-control chassis, oversized editorial show title, illuminated status hardware, signal-line hierarchy, denser workbook metrics, stronger empty states, and a fully responsive phone layout.
* Added a locally bundled GSAP motion system with a sequenced console boot, signal acquisition, scroll-progress rail, staged view transitions, and complete reduced-motion bypass and React cleanup.
* Added automated contracts for the production GSAP dependencies and motion implementation, plus browser probes that exercise both reduced and full-motion paths across Dark and Light themes.

### AV Calculator power inputs and AV Workbook theme inheritance

* Made nameplate amps the default Power Load input, added an explicit watts-plus-manufacturer-power-factor fallback, and kept the 80 percent output framed as a planning reference rather than a safety verdict.
* Migrated previously saved watt inputs into the new fallback mode without assuming power factor, and made exported summaries record the selected method and its assumptions.
* Applied the AV by Dave stored Dark, Light, or System preference before the AV Workbook app paints, including matching browser theme-color metadata and offline caching for the bootstrap script.

### AV Calculator visual and contrast pass

* Fixed the calculator hero's light-theme contrast by giving its heading, supporting copy, and capability markers an explicit high-contrast field-console palette.
* Added color-coded calculator rails, indexed headers, stronger result readouts, focus-within emphasis, and a restrained reduced-motion-safe entrance sequence without changing calculator behavior.
* Increased calculator controls to 44-pixel targets and sharpened the contrast of the related-tool links.
* Updated the browser theme probe to exercise the suite's stored Light and Dark operator modes instead of accidentally testing the default dark mode twice.

### AV Calculator power-estimate reliability

* Relabeled the Power Load amperage output as a power-factor-1 estimate, removed circuit-safety verdicts, and made the summary direct operators to equipment nameplate current or VA plus startup and inrush demand.
* Normalized every numeric field to its declared minimum, maximum, and step before calculation or browser storage, with the displayed value kept in sync.
* Kept the equipment-and-venue verification warning persistent while routing calculation, storage, copy, download, and reset feedback through a separate polite live-status region.

### Show Board data-safety fixes

* Fixed a Show Board defect that threw away a day's room pre-checks. Switching day tabs pruned the check record down to the day being viewed, so the ticks for the day actually being worked were lost on every glance at another date. Checks are now kept per day, and stale groups are collected only when a day is deleted.
* Gave cross-tab overwrite detection a way out. Once another tab saved, the board refused every subsequent write while reporting only "newer copy found", so edits quietly stopped persisting and loading the newer copy discarded them. The status now reads NOT SAVING, and a Save mine anyway control resolves the conflict in favour of what is on screen.
* Deleting a show now removes its saved record and its snapshots instead of orphaning them in browser storage.
* Smaller Show Board repairs: room label widths re-measure once the display font finishes loading (without closing the setup screen if it is open), import failures surface on whichever screen is showing rather than a hidden one, and a room pointing at a missing zone renders grey instead of silently borrowing the first zone's colour.

## 2026-08-25

### AV by Dave console rebrand and redesign

* Rebranded the AV suite launch hub (`av-suite.html`) as **AV by Dave** — new masthead with a serif wordmark on a rust block mark, "Plan it. Patch it. Run the show." tagline, and a label-tape show readout — across the page title, meta description, Open Graph/Twitter cards, in-app copy decks (phase handoff, phase gate, review queue, launch list), and offline-cache messaging. The route, storage schemas, URL params, registry coupling, and the global header's `AV Suite` link are unchanged.
* Redesigned the console presentation layer in the same warm-paper/rust drafting language: activated the self-hosted DM Serif Display as the display face, added registration-tick panel corners, a hatched tape rule under the command bar, indexed mono section labels, a mechanical segmented phase strip, squared status marks, larger readiness numerals, and a reduced-motion-safe staggered page reveal. Both inline scripts remain functionally intact and dark mode still flows entirely through `css/av-theme.css`.
* Fixed stale `manifest.json` branding: name/short name are now `AV by Dave` and the retired `#0A0D14` background/theme colors now match the Warm Paper `#EEE8DF` chrome color.
* Updated the homepage AV product card, hero CTA, and featured kicker to the AV by Dave name and corrected the stale tool count from 43 to 44.
* Made Stage Slate (dark) the default theme for the AV suite and added a Dark / Light / System segmented control to the Operator Settings drawer on `av-suite.html`. The choice persists to `av-theme-mode.v1`, applies before styles evaluate via a head bootstrap script, and follows every AV tool page through `js/av-suite-context.js` (Throwline and PixelForge keep their own theme handling). In `css/av-theme.css`, `data-av-theme="dark"` now forces Stage Slate, `data-av-theme="light"` forces Warm Paper even under an OS dark preference, and `data-av-theme="system"` keeps following the OS.

### Throwline projector reference appendix

* Embedded a 13-row user-supplied projector appendix as reference-only evidence with its source SHA recorded; the four audited canonical projectors remain unchanged, and the nine new IDs have no compatibility or optical profiles.
* Kept appendix fields from driving planning inputs; known source claims require field-level normalization before promotion.

## 2026-08-24

### Throwline Stage 3D audit release

* Made projection state legible in the scene with a theme-aware beam volume, high-contrast edge rays, optical centerline, projected-image boundary, and explicit red spill or missing-coverage geometry.
* Added front and reset camera access, an answer-first phone hierarchy, compact Adjust controls, progressive gesture help, 44-pixel touch targets, and Field Verify modes in Stage 3D and the offline planner.
* Added synchronized non-color status and screen-reader summaries, reduced-motion behavior, higher-contrast patterned range bars, dark-room object separation, replaced-resource disposal, visibility-aware render invalidation, and a capture-specific canvas path.

### Throwline pilot catalog safety cutover

* Added the audited, offline pilot catalog with 5 manufacturers, 4 exact projector models, 13 lenses, 13 exact compatibility joins, 8 raw optical profiles, 13 sources, and 6 research exceptions. The embedded catalog is fingerprinted to the source workbook and synchronized deterministically into the planner and Stage 3D.
* Applied the newer research authority as a global calculation gate: the pilot contains zero calculation-ready profiles, all broad legacy rows migrate to `legacy_unverified`, and raw official ratios, basis text, confidence, source links, and exceptions remain visible without silently driving throw math.
* Preserved explicit `MANUAL SIMULATION` and job-scoped field calibration workflows. A positive measured distance and image width require a fresh field stamp; editing a measurement revokes that stamp without modifying catalog data.
* Added exact planner-to-Stage transfer validation. Stage 3D rejects forged verified states, retains non-optical scene/export controls for gated pairs, and applies optical geometry suppression to the beam, projected image, spill, missing coverage, and fit verdict until the calculation state is eligible.
* Added fail-safe legacy migration for saved jobs and share links: source-backed legacy IDs remain blocked even when old ratio values are present, while ratio-only links continue as clearly labeled manual simulations without deleting stored user data.

## 2026-08-19

- Kept the canonical NoteForge breadcrumb clear of the mobile sidebar controls and bounded the embedded app height to the remaining viewport.
* Added a target-bounded NoteForge release sync and verification contract that preserves System by Dave navigation, records the exact upstream commit and artifact hashes, rejects unmanaged target files, and gates Pages deployment on canonical artifact integrity.

## 2026-08-13

* Added `/av-tool-suite/index-v2/` as a parallel, workflow-first AV Tool Suite index. The dark graphite visual direction maps the 25 named legacy tools into Plan, Build, and Run & Support workspaces without changing `/av-suite.html`; it includes local control-room and advance-venue imagery at `/images/av-control-room.jpg` and `/images/av-venue-advance.jpg`.

### Portfolio accessibility remediation

* Closed and production-verified CurlPlan #8, Hat in Ring #4–#7, and Frontier Signals #2 after their commits passed repository verification, security, deployment, and affected live-browser checks.
* Added the remediation rerun record with commit, workflow, live-header, issue-state, keyboard, semantics, contrast, target-size, text-spacing, focus, and reflow evidence.
* Closed CurlPlan #9 after all four deployed demo tabs measured at least 44 by 44 CSS pixels at 390px and 640px with preserved order, visible focus, selected styling, and overflow behavior.
* Cleared the WCAG A/AA release gate and moved the broader portfolio baseline from Red through Amber to Green in the re-tested browser scope; all seven matrix issues are closed.

## 2026-08-12

### AV Suite adaptive themes

* Unified the AV Suite hub and all 44 canonical tools under two system-driven palettes: Warm Paper for light mode and Stage Slate for dark mode, with rust primary actions, blue focus and readiness, and consistent success, warning, and issue semantics.
* Preserved specialist work surfaces where color carries operational meaning, including Teleprompter reader looks, Throwline measurement bands, Stage Plot drafting, PixelForge canvas previews, and Show Board timelines.
* Added a route-by-route palette and reusable-design audit plus automated metadata, token, rendered-contrast, responsive-overflow, and specialist-theme verification across both operating-system preferences.
* Rolled the offline cache so returning operators receive the shared theme stylesheet and compiled specialist bridge.

### Gear Reference beta

* Added `gear-reference.html`, a data-driven, offline AV equipment library with fixed-viewport panel navigation, full-text search, keyboard and swipe control, deep links, reduced motion, dark and light figure theming, and print-all output.
* Added the first authored sheet for the Epson PowerLite X39, including two original schematic SVGs, twelve source-marked sections, and a required per-claim accuracy log.
* Registered Gear Reference for Prep and Load In, added it to Logistics navigation and offline caching, linked matching Gear Prep rows into the library, and raised the public browser-tool count to 43.

### Portfolio Now phase

* Completed the expanded five-product WCAG 2.2 AA browser QA matrix across full keyboard traversal, representative journeys, semantics, 200% reflow, text spacing, contrast, target size, responsive screenshots, and reduced motion; screen-reader testing is excluded from this gate.
* Recorded seven owned accessibility defects across CurlPlan, Hat in Ring, and Frontier Signals, including six release-blocking A/AA failures, and moved the canonical accessibility baseline and roadmap status to Red pending deployed remediation and re-test.
* Added versioned signal, evidence, release-manifest, and structured run-event schemas with verified examples.
* Standardized portfolio logs as JSON Lines with one correlation ID across collection, verification, build, deployment, and smoke-check workflows.
* Selected GitHub Actions logs and artifacts as the immediate evidence source and a vendor-neutral OpenTelemetry path to centralized Loki/Tempo search.
* Executed and recorded the portfolio Now package across CurlPlan, Phillies Wire, Frontier Signals data lab, Hat in Ring, and the canonical Frontier Signals repository, including repository commits, CI/deploy evidence, and measured performance results.
* Added an executable five-product browser audit and WCAG 2.2 AA baseline covering keyboard order, control names, target size, reduced motion, and 200% reflow.
* Added a proof-based release checklist and dated press-release drafts to the product repositories while initializing every missing changelog.

### DepotOps v0.5.0

* Enforced consistent `/depotops/` shopping-run quantities and statuses, added visible Requested, Shopping status, and Purchased labels, and surfaced partial quantities and overages directly on each row.
* Replaced unconditional run completion with an atomic closeout preflight that keeps readiness and close actions visible, requires carry-or-skip decisions for every unresolved row, requires explicit overage acceptance, bounds Warehouse allocations, and names a follow-up run when remaining quantities are carried forward.
* Added schema v5 migration and regression coverage for contradictory legacy state, blocked closeouts, Warehouse reconciliation, row dispositions, follow-up quantities, responsive controls, and decision gating.

## 2026-08-10

* Added the 12-month portfolio product roadmap for Frontier Signals, Hat in Ring, CurlPlan, and Phillies Wire, covering feature sequencing, UX and accessibility, visual systems, screen flows, security and compliance, SEO, performance, technical debt, owners, measurable release gates, structured logs, blockers, and risk controls.
* Added `/ProjectorThrow/` for Throwline SHOW 2.0: a self-contained offline projector planning and show-handoff app plus an optional online Stage 3D companion with responsive overlays, keyboard camera control, persistent light and dark themes, dependency fallback messaging, and OBJ, MTL, and GLB export.
* Reconciled the unlisted-route search policy: handoff gateways now point canonical signals at their destinations, PixelForge compatibility routes consolidate under `/pixelforge/`, and internal/source-only routes are explicitly excluded from crawling.

### DepotOps v0.4.1

* Upgraded `/depotops/` to v0.4.1 with a persistent Project Inspector: the selected project stays visible beside the board on wide screens, moves above the board on narrower screens, uses compact detail cards instead of wide tables, and clearly marks the project currently being inspected.

### DepotOps v0.4.0

* Linked all 48 canonical `/depotops/` shopping rows to evidence-backed project context, classified active, gated, parked, review, and superseded work, focused the default view on 22 outstanding rows tied to current or previously stopped projects, and migrated existing browser state to schema v4 without replacing saved quantities, statuses, older runs, or custom data.

### DepotOps v0.3.0

* Synced `/depotops/` to the canonical Notion Home Depot list: all 48 rows are present, with 25 outstanding and 23 purchased; every row links back to its Notion source, existing browser data migrates additively, and Verify/Hold rows remain visible instead of being suppressed.

### DepotOps v0.2.3

* Added `/depotops/`, a local-first home project operations tool for project requirements, multi-project shopping runs, warehouse inventory, tool records, purchase reconciliation, and JSON backup and restore.

## 2026-08-06

* Reworked public navigation around a shared five-destination header, Notion section navigation, Davai and standalone-product breadcrumbs, and one consolidated AV operator bar with deterministic routes, visible keyboard focus, 44 px targets, and phone-width containment.
* Reconciled the Tools directory and public route policy: added NoteForge, Ballpark Scorecard, Davai, and the Tailscale Manual; pointed Hat-in-Ring to its production domain; selected canonical local CueForge and Stage Plot routes; and classified moved or frozen pages with noindex directives.
* Added `/tailscale-manual.html`, a responsive, printable Tailscale field manual for solo operators and homelabs. The page preserves the supplied 12-section reference, command and policy snippets, troubleshooting tables, and source links, with a sticky manual index, reading progress, and copyable code blocks.

## 2026-08-05

* Promoted `/show-board.html` as the reusable room-turn operations board while keeping `/aom-show-board.html` frozen as the event-specific reference. Added a live exceptions strip, rolling browser snapshots with JSON download and restore, explicit last-save status, cross-tab overwrite detection, offline AV Suite registration, self-hosted fonts, metadata, and keyboard-accessible room and session controls.

## 2026-07-11

* Hardened the AV Suite show-package boundary so PixelForge provider credentials are excluded from registry scans, exports, and imports; added verifier coverage for the denylist.
* Replaced automatic demo-data seeding across the AV Workbook and 23 legacy AV tools with honest blank first-run states while retaining explicit New Blank and Load Sample actions.
* Repaired high-confidence accessibility and recovery defects in AV Suite, OnTrack, Show Timer, shared responsive tables, and mobile navigation controls, including dialog focus behavior, control names, table semantics, timer-state announcements, and filter recovery.
* Removed compatibility aliases and noindex routes from the generated sitemap, corrected CueForge canonical metadata, upgraded Vitest to a non-vulnerable release, and made the Pages deployment fail closed on AV verification, workbook tests/build, dependency audit, and generated-file drift.
* Added `remote-desktop-spec-v2-2026-07-11.md` — the Remote Desktop product spec & implementation plan (v2), covering the rendezvous → direct → relay pattern, peer authentication vs. transport encryption, capability-scoped consent, NAT traversal, unattended device-key pairing, and a Track A (self-host RustDesk) / Track B (build-your-own, auth-first B0–B11) roadmap.
* Added `/remote-desktop.html` — a self-contained, serverless WebRTC reference build of the spec: host/controller role picker, manual copy-paste signaling (no rendezvous server), `getDisplayMedia` screen view, capability-scoped consent, a verbal Short Authentication String bound to both DTLS fingerprints (peer authentication, spec §5.1), a sticky sharing banner with one-click kill switch, a chunked + SHA-256-verified + no-auto-run file-transfer channel, and a normalized input-event protocol (§5.7) visualized host-side. All peer-to-peer; no session data leaves the two browsers.
* Listed Remote Desktop on `tools.html` under Labs and registered it in `sitemap.xml`.

## 2026-07-10

* Added `/ontrack.html` — OnTrack, a DJ set intelligence tool: rekordbox collection XML import, planned/played set imports (.txt/.m3u8), track tags, per-track and per-set debrief notes, planned-vs-played diffing, and JSON backup/restore. All data local.
* Registered OnTrack in the AV Suite registry (new Music department), universal nav, offline cache manifest, tools catalog, and sitemap; bumped the service-worker cache version and the public tool count to 41.
* Self-hosted the Syne, Space Grotesk, and Space Mono fonts under `/fonts/` so OnTrack passes the site CSP and works offline.

## 2026-07-09

* Published the AV resume at `/resume/av/`, added the one-page PDF at `/resume/av/david-robertson-av-resume.pdf`, and made the public profile contact section lead with the AV resume.
* Moved the PixelForge production bundle under `/pixelforge/`, rewrote generated metadata to `systembydave.com`, and added PixelForge to the AV Suite registry, recommendations, universal nav, offline cache manifest, tools catalog, and sitemap flow.

## 2026-07-07

* Upgraded `/teleprompter.html` with an explicit Back control, enumerated WPM speed presets, same-position read to edit return, and per-script bookmarks with jump/delete controls and AV Suite storage visibility.
* Added the first build-backed AV Workbook app surface at `/av-workbook/`, with a React/TypeScript local-first workbook shell, Dexie-backed persistence, JSON import/export, and a compatibility gateway at `av-workbook.html`.
* Added `/av-workbook/` to the AV Suite offline asset manifest and sitemap flow while keeping the existing AV Suite console and standalone tool URLs intact.
* Added the first shared workbook grid mechanics, including editable cells, keyboard movement, search, sort, add-row, and spreadsheet paste support for workbook-backed Crew Call and Room Check tabs.
* Added computed AV Workbook engine validation for audio, power, RF, video, and logistics, plus an Engines dashboard with issue totals, route cards, load meters, RF lanes, truck zone weights, and deterministic unit tests.
* Added eight newly sourced Career Market listings from live web search and Gmail job alerts: Villanova broadcast operations, Audacy technical engineering, FIFA ceremonies production integration, TAIT event production technical direction, Netflix House attractions supervision, Jobot AV engineering, Epic video engineering, and Crossing Hurdles remote audio.
* Bumped the Career Market seed to `career-market-seed-2026-07-07-v4` so existing browser sessions hydrate the new listings while preserving application progress.
* Added AV Workbook legacy audio import for existing `Input List`, `Audio Patch`, and `Line Check` browser data, mapping those localStorage records into workbook signal sources, patch records, and line checks with repeatable unit-tested adapters.

## 2026-07-06

* Seeded the Comcast Spectacor Broadcast Engineer packet into the career-market command center, including Req `R439197`, Xfinity Mobile Arena positioning, gap handling, proof links, and submission checklist notes.
* Added a career-market seed migration so updated baked listings and packets can hydrate existing browser sessions without clearing application progress statuses.
* Added FIFA World Cup 26 Philadelphia field-operations credit to the public profile and systems resume IATSE experience language.
* Hardcoded the initial nine career-market listings into the noindex online page so the command center persists at the System by Dave URL without requiring a first-run JSON import.
* Hardened career-market JSON import to accept full app backups, wrapped payloads, raw listing arrays, and older `job-search.html` role bundles, with clearer imported-listing feedback.
* Added a self-hosted GSAP runtime for the noindex `career-market.html` shell and wired progressive interaction polish for app intro, screen transitions, filters, drawers, packet creation, and toast feedback.
* Corrected the career-market planning docs to remove stale zero-dependency assumptions and clarify that approved dependencies, self-hosted public assets, and a local-first DaveVault backend are the intended path.
* Added an unlisted, noindex `career-market.html` command-center shell for private career browsing workflows. The page ships without listing data, uses browser localStorage plus JSON import/export, and keeps the public System by Dave repo separate from private job notes and application packets.
* Added career-market planning docs covering the site plan, navigation/control flow, and a private resource backend concept for a local SQLite/file-backed DaveVault service.

## 2026-07-03

* Extended the AV domain-view layer across Power Plan, Network Plan, and RF Coordination with load-map, address-map, and frequency-map cards that surface circuits, draw, VLAN/IP, ports, wireless frequencies, owner zones, backup paths, selected-row sync, and mobile scan layouts above the editable tables.
* Extended the AV domain-view layer across Audio Patch, Input List, and Line Check with console-strip/input-rail/run-rail operator cards that keep channel rows, patch points, phantom/monitor/owner details, problem notes, selected-row sync, and mobile one-column scanning visible above the editable tables.
* Added a shared AV domain-view layer and wired Signal Flow to a route-chain view that turns visible route rows into source to processor to destination cards with status, format, connector, backup path, notes, selected-row sync, keyboard-focusable cards, responsive mobile stacking, and offline cache coverage.
* Added `av-suite-unique-app-opportunities-2026-07-03.md` to document the table-heavy AV Suite pattern and prioritize domain-shaped app surfaces, starting with CueForge, Signal Flow, audio patch/input workflows, power, network, RF, truck/load workflows, room operations, and camera shots.
* Added a CueForge Caller Deck above the editable cue table so the next open cues read as show-calling cards instead of only spreadsheet rows, with card selection synced to the table and Take Next Cue flow. Added `scripts/probe_cueforge.js` to smoke-test CueForge routing, context hydration, editing, filtering, cue advancement, Caller Deck updates, import/export, persistence, and mobile containment.
* Added `av-suite-upgrade-plan-2026-07-03.md` as the implementation plan for the July AV Suite hardening pass, scoped to trust/accessibility/mobile polish and verification while leaving Teleprompter and PlotForge feature work out of this round.
* Hardened `/av-suite.html` by making the closed Operator Settings drawer inert, preserving focus return, and tightening the phone-width command bar so primary actions wrap without clipping.
* Improved shared mobile AV tool usability: the fixed tool nav now reserves bottom page space on phones and the responsive table-card controls use larger touch/editor targets.
* Reconciled AV Suite public copy to the registry-backed 38 tool count, bumped the offline cache version, and added dependency-free AV Suite registry/offline plus responsive browser verification scripts.
* Added `systembydave-upgrade-implementation-plan-2026-07-03.md` to map the live site review into shipped public-site patches and verification gates.
* Upgraded the homepage with audience-first routing for live operators, Prompt Lab users, Notion builders, and clients or partners; promoted Command53, Project Registry, Profile, and Privacy as proof surfaces; added clearer product CTAs and mobile containment for the dark hero/action layout.
* Strengthened Prompt Lab with mobile hero containment, install/web-app CTA tracking, and visible trust proof for BYO key, privacy policy, registry/source trail, and free browser access.
* Clarified Notion and Agents flows with overview CTAs, stable per-agent anchors, request-context URLs, and a visible agent setup flow.
* Added an AV Suite operator documentation panel covering show start, recommended launch, readiness, package export, handoff, cache, import, and review-queue recovery patterns.
* Promoted Command53, Project Registry, and Profile into the Tools catalog and added local-only CTA counters via `js/sbd-cta-metrics.js` without network analytics.
* Improved Project Registry table contrast so repository names, purposes, stack pills, and status rows remain readable under the active theme.

## 2026-07-02

* **Restored the AV Suite operator console** at `/av-suite.html` in the dark SYSTEM_BY_DAVE design. The June static hub is replaced by the full console — show profile, six-phase recommendations, readiness tracking with notes, pinned/recent tools, review queue, phase gate, Quick Switcher command palette, operator settings drawer, suite JSON + show-package export/import, and offline cache controls — re-tokenized from the warm-rust skin to the site's cool-dark green accent, wrapped in the shared site header/footer, and reading the same `av-suite-dashboard.v1` browser state as before (existing show data rehydrates).
* **Re-enabled offline + install.** The console registers `av-suite-worker.js` again (it was dead code on the static hub — nothing on the site registered it), the worker builds its cache manifest from the registry via `importScripts`, and a root `manifest.json` plus per-page manifest/apple-touch-icon links make the suite installable to a phone home screen. Cache version rolls to `sbd-av-suite-v20260702-console-restore`.
* **Added `js/sbd-registry.js`** — single source of truth for the 38 AV tools: names, routes, console departments, phases, per-tool `localStorage` keys, per-phase recommendations, route aliases, and the offline asset list. Consumed by the console, `js/sbd-nav.js`, `js/av-suite-context.js` (which keeps a built-in fallback), and the service worker. `scripts/gen_sitemap.py` regenerates `sitemap.xml` from it (lastmod from git history).
* **Fixed dead tool back-links.** Every tool page's brand link (plus three `top-link`s) pointed at `index.html#av-tools`, an anchor the homepage redesign removed; they now land on `/av-suite.html`. Also added the missing favicon to `/change-order.html` and `/client-signoff.html`.
* **First cross-tool data handoff.** `js/sbd-handoff.js` defines the staged show-data envelope (`sbd.handoff.v1` — the staged payload is simply the target tool's own import JSON, so the target's existing `normalizeState()` does the import). `/crew-call.html` gains a **Send to Time Log** action that maps the roster into `/crew-time-log.html` (sections → departments, call times, show meta) behind a confirm-before-replace prompt, carrying AV Suite show-context URL params across the jump.

## 2026-06-25

* Updated `/plotforge.html` so `systembydave.com/plotforge` opens the live PlotForge beta at `https://plotforge-beta.vercel.app/`, preserving query strings and hash fragments with a static fallback link.

## 2026-06-23

* Added an unlisted, noindex **Agent Finder** build notebook at `/agent-finder/` — a self-contained, browser JS page implementing the Literary Agent Finder design: six horizontally-snapping panels (pitch, competitive landscape, data-model blueprint, feature specs, roadmap) and an editable kanban task board with `localStorage` persistence, count-up stats, and keyboard/arrow/swipe navigation. Smoke-tested headless with zero console errors.
* Added a companion **Data Sourcing & Compliance Brief** at `/agent-finder/compliancebrief.html` — a decision-support memo on which agent-data sources are usable, the risk behind each, field-level freshness TTLs, and pre-build guardrails (a `localStorage` checklist). Framed as recommendations to pressure-test rather than final rulings; findings are research notes pending counsel review, not legal advice.
* Both pages stay noindex, blocked in `robots.txt`, and out of `sitemap.xml` (internal build/planning content), but are now reachable from the homepage **Resources** footer and cross-linked: a "← System by Dave" back-link on each page, and a notebook ↔ brief link. Google Fonts are the only external dependency; the CSP allows `fonts.googleapis.com` / `fonts.gstatic.com` and otherwise restricts to `'self'`.

## 2026-06-22

* Added static Hat-in-Ring handoff aliases under `/hat-in-ring/` for current candidate pages, feed files, and the nested sitemap so old System by Dave paths return a working handoff to `hatinring.com` instead of the site 404.

## 2026-06-18

* Published the private 56 Harding household renovation hub under `/house/56-harding/`, including the command center, walkthrough packet, electrical tool snapshot, project backup, and noindex/robots protection.

## 2026-06-17

* Added a browser saved ask tracker to `/flooring-contract-review.html` with requested, received, accepted, and blocked states, notes per issue, tracker summary counts, reset, and a generated follow up email from unresolved asks.

## 2026-06-16

* Added inline rich text formatting to `/teleprompter.html`: the reader now renders `**bold**`, `*italic*`, `==highlight==`, `~~strikethrough~~`, `[[camera cues]]`, and dimmed `((director notes))` inline, and styles `# Heading` and `== Section ==` lines as section markers, while the script body is HTML escaped first so no script markup can inject markup. Lone asterisks and equals signs (math, bullets) are left untouched. Added a `✦` toggle in the Style toolbar (remembered per browser, on by default) to turn formatting on or off, documented the syntax in the Shortcuts dialog and editor placeholder, and kept marker scroll positions accurate by formatting the hidden marker measure element with the same parser.

## 2026-06-14

* Renamed the `/teleprompter.html` visible controls collapse action to Hide controls in the header, toolbar, and editor header, kept the `H` shortcut and Show controls restore action, and bumped the AV Suite offline cache version so cached teleprompter copies refresh.
* Hardened AV Suite readiness exceptions: `/av-suite.html` now preserves Skipped current phase tools when Mark Recommended Ready runs, surfaces skipped phase recommendations in the review queue for confirmation, and bumps the AV Suite offline cache version.
* Fixed `/teleprompter.html` controls recovery after Max script reloads in edit mode: the floating Show controls button now stays visible at the lower edge, avoids the editor header, gives the script field bottom padding, and bumps the AV Suite offline cache version so cached teleprompter copies refresh.
* Added an AV Suite phase gate: `/av-suite.html` now shows the current phase's recommended tools with readiness, notes, saved data counts, and open actions, adds Copy Phase Gate, exposes the action in Quick Switcher, and bumps the AV Suite offline cache version.
* Added `/teleprompter.html` reset view recovery: the `0` shortcut pauses motion, exits fullscreen, closes overlays, shows controls, returns advanced controls to compact mode, restarts at the top, and keeps script and formatting data intact.
* Renamed the `/teleprompter.html` visible hide controls actions to Max script so the space saving mode is obvious in the header, toolbar, and editor header while keeping the `H` shortcut and Show controls restore action.
* Hardened CueForge and PlotForge AV Suite route aliases: `/cueforge.html` and `/plotforge.html` now use context aware fallback links, load the shared AV Suite context helper, avoid context dropping meta refreshes, and refresh the AV Suite offline cache version.
* Added `/teleprompter.html` compact toolbar mode: new loads start with core read controls only, operators can use More controls or the `A` shortcut to reveal formatting, timing, marker, file, package, and saved script tools, and the choice is remembered in browser preferences.
* Added AV Suite dock compact mode: suite launched tool pages can shrink the context dock to an AV Suite link, current tool status summary, and Expand control, with the preference remembered across tool pages. Bumped the AV Suite offline cache version so cached tools refresh the helper.
* Replaced the AV Suite dock note browser prompt with an inline note editor: suite launched tool pages now open a compact dock input with Save, Clear, and Cancel actions, keyboard save and cancel support, current note preview, and the same `/av-suite.html` dashboard storage. Bumped the AV Suite offline cache version so cached tools refresh the helper.
* Added AV Suite dock readiness notes: `js/av-suite-context.js` now lets suite launched tool pages add, edit, preview, or clear a current tool readiness note from the compact dock, saves the note into `/av-suite.html` dashboard storage with current show context, and bumps the AV Suite offline cache version so the updated helper refreshes cleanly.
* Made `/teleprompter.html` controls hiding visible from the script editor header by adding a Hide controls button beside Done, syncing it with the header button, toolbar button, `H` shortcut, floating Show controls restore button, and saved controls preference.
* Added AV Suite dock readiness controls: `js/av-suite-context.js` now lets suite launched tool pages mark the current tool Pending, Ready, Issue, or Skip from the compact dock, saves that state into `/av-suite.html` dashboard storage with the current show context, and updates the dock status immediately. Bumped the AV Suite offline cache version so the updated helper refreshes cleanly.
* Added AV Suite copyable show links: `/av-suite.html` can now copy a suite URL carrying show, venue, date, operator, and current phase, exposes the action in Operator shortcuts and Quick Switcher, and includes the suite link in launch lists and phase handoffs. Bumped the AV Suite offline cache version so the updated hub refreshes cleanly.
* Added AV Suite tool to tool phase navigation: `js/av-suite-context.js` now turns the compact AV Suite return link into a context dock on suite launched tool pages, with previous and next links for the current phase's recommended tools. Bumped the AV Suite offline cache version so the updated helper refreshes cleanly.
* Added AV Suite offline readiness: `/av-suite.html` now registers `av-suite-worker.js`, caches the AV Suite hub, shared AV context helper, brand assets, every AV tool route, and CueForge and PlotForge aliases, with visible cache status plus Cache AV Tools, Refresh Cache, and Clear Cache actions in the side rail and Quick Switcher.
* Added AV Suite Quick Switcher: `/av-suite.html` now opens a keyboard driven command palette for review items, current phase tools, phases, views, copy actions, scans, exports, and tool launch, with recent commands saved in the suite JSON payload.
* Added AV Suite phase handoff copy: `/av-suite.html` now copies a practical show handoff with the current phase, readiness counts, working and issue tools, signal network and control notes, client and crew notes, risks, summary table, decision matrix, numbered prioritized actions, and phase recommendation links.
* Added AV Suite operator review queue: `/av-suite.html` now ranks issue tools, readiness notes, saved tool data scan needs, pending current phase tools, and show package export as practical next actions with one click open, scan, export, and copy queue actions.
* Added AV Suite saved tool data scan: `/av-suite.html` now shows saved data badges from known AV tool storage, adds a Saved data only view, scans saved tool content for issue language, marks saved tools ready when clear, marks issue language for review, and keeps existing Issue or Skipped exceptions.
* Added AV Suite show package backup: `/av-suite.html` can now export one JSON package containing the suite profile plus known saved AV tool data from this browser, then import that package on another browser session with an allow listed storage restore for the current AV tools.
* Added AV Suite readiness notes: `/av-suite.html` tool cards now include saved per tool blocker or handoff notes, a Notes only view, sidebar issue and note surfacing, suite JSON import and export support, search by note text, and copied launch lists that include those notes.
* Added contextual AV Suite return navigation: AV tool pages opened with suite context now show a compact AV Suite return link that preserves show name, venue, date, operator, and phase. `/av-suite.html` now accepts those same return parameters and updates the saved suite profile when operators come back from a tool.
* Added AV Suite show context handoff: `/av-suite.html` now appends show name, venue, date, operator, and phase to tool links, launch list links, and copied tool links. Added `js/av-suite-context.js` so AV tool pages with matching metadata fields prefill from those links, and updated CueForge and PlotForge route aliases to preserve query strings during redirects.
* Added cross tool readiness tracking to `/av-suite.html` with per tool Pending Ready Issue Skipped states, readiness counts, issue focused views, sidebar readiness actions, launch list readiness summaries, and suite JSON import and export support.
* Expanded `/av-suite.html` with suite JSON import and export so show profile fields, current phase, pinned tools, recent tools, and filters can be moved between browser sessions or machines. Added visible Export Suite JSON and Import Suite JSON controls with success and error feedback.
* Added `/av-suite.html`, a browser based AV suite launch hub with show profile fields, phase recommendations, search, phase and department filters, pinned tools, recent tools, copyable launch lists, saved browser preferences, tactile button feedback, and mobile layout containment. Linked it from the homepage AV Tools section, made it the primary AV Tools entry button, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/breakout-room-matrix.html`, a browser based AV breakout room matrix with show metadata, sample breakout rooms, editable rows, room track session start end tech producer audio video network power status risk blocker and notes fields, track status and risk filters, selected room preview, selected room controls, planned building checked ready active blocked strike and done status, total ready active open blocked and critical counts, room gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Made `/teleprompter.html` controls hiding more obvious by strengthening the header Hide controls button, expanding its accessible label to describe the screen space behavior, syncing the floating Show controls restore button label and title with the collapsed state, and preventing the restore button from covering Done in edit mode.
* Added `/show-task-board.html`, a browser based AV show task board with show metadata, sample show day tasks, editable rows, area task owner priority due status source blocker and notes fields, area priority and status filters, selected task preview, selected task controls, queued assigned in progress blocked waiting done deferred and canceled status, total done open blocked critical and owner counts, blocker warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Tightened `/teleprompter.html` controls collapse again: the header Hide controls action now uses the same visible affordance as the toolbar button, the full label stays visible until phone width, and collapsed read mode offsets the run HUD away from the Show controls restore button.
* Added `/client-signoff.html`, a browser based AV client sign off tracker with show metadata, sample closeout acceptance items, editable rows, area item approver due status signed time exception owner and notes fields, area and status filters, selected sign off preview, selected sign off controls, pending ready signed exception follow up waived and rejected status, total signed pending exception follow up and ready counts, sign off gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/change-order.html`, a browser based AV change order log with show metadata, sample client change requests, editable rows, area request requester requested time impact cost approval owner due status and notes fields, area and status filters, selected change preview, selected change controls, requested pricing approved in progress completed billed declined and issue status, total approved pending open risk and value counts, approval gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/crew-time-log.html`, a browser based AV crew time log with show metadata, sample crew entries, editable rows, department name role call actual check in meal minutes release time computed hours status issue and notes fields, department and status filters, selected crew preview, selected crew controls, scheduled confirmed checked in on clock meal wrapped released issue and no show status, total checked active wrapped issue and hour counts, crew time gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/show-report.html`, a browser based AV show report with show metadata, sample report entries, editable rows, time type area subject owner severity status follow up details and resolution fields, type status and severity filters, selected report entry preview, selected entry controls, logged watching active escalated resolved follow up closed and deferred status, total closed open risk follow up and area counts, report gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/truck-pack.html`, a browser based AV truck pack plan with show metadata, sample truck pack items, editable rows, department case contents truck zone load order unload order weight owner status issue and notes fields, department and status filters, selected truck pack item preview, selected item controls, planned pulled staged packed strapped loaded issue and hold status, total ready open issue weight and zone counts, pack gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/site-survey.html`, a browser based AV site survey with show metadata, sample venue survey checks, editable rows, area check owner due priority status finding follow up and notes fields, area and status filters, selected survey check preview, selected check controls, unknown clear needs info blocked confirmed and deferred status, total clear open blocked follow up and area counts, survey gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Clarified the `/teleprompter.html` controls hide affordance at compact widths by giving the header action a visible Hide or Show label, preserving the `H` shortcut, and keeping the main toolbar hide button wide enough to read.
* Added `/load-in-plan.html`, a browser based AV load in plan with show metadata, sample load in plan, editable rows, department item truck dock destination owner due status blocker and notes fields, department and status filters, selected load in item preview, selected item controls, planned staged arrived delivered built checked issue and hold status, total ready open issue gap and owner counts, load in gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/cable-plan.html`, a browser based AV cable plan with show metadata, sample cable runs, editable rows, type cable length source destination path label owner status issue and notes fields, type and status filters, selected cable preview, selected cable controls, planned pulled labeled dressed tested issue and spare status, total tested open issue gap and owner counts, cable gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Made the `/teleprompter.html` controls hide action harder to miss by adding a second Hide controls button inside the main play control group while keeping the header control, `H` shortcut, floating Show controls restore button, and remembered collapsed state.
* Added `/strike-plan.html`, a browser based AV strike and load out tracker with show metadata, sample strike plan, editable rows, department item location owner case destination status issue and notes fields, department and status filters, selected strike item preview, selected item controls, pending struck packed loaded returned issue missing and hold status, total complete open issue gap and case counts, strike gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/room-check.html`, a browser based AV room readiness tracker with show metadata, sample room check, editable rows, area check owner due priority status blocker and notes fields, area and status filters, selected check preview, selected check controls, pending checked ready watch issue deferred and N A status, total ready open issue gap and owner counts, readiness gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/line-check.html`, a browser based AV line check tracker with show metadata, sample line check, editable rows, channel source type location tech console input destination talkback status problem and notes fields, type and status filters, selected line preview, selected line controls, pending patched checked passed issue muted spare status, total passed open issue check gap and tech counts, check gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/stream-plan.html`, a browser based AV stream planner with show metadata, sample stream plan, editable rows, encoder stream type platform destination server key label input resolution bitrate audio record backup status and notes fields, stream type and status filters, selected stream preview, selected stream controls, planned configured sending tested ready issue backup status, total ready open issue stream gap and platform counts, stream gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/projection-plan.html`, a browser based AV projection planner with show metadata, sample projection plan, editable rows, screen surface size aspect projector lens throw position input route blend backup status and notes fields, surface and status filters, selected projection preview, selected projection controls, planned rigged focused lined up tested ready issue spare status, total ready open issue projection gap and screen counts, projection gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/video-patch.html`, a browser based AV video patch sheet with show metadata, sample video patch, editable rows, source source type format connector switcher or router input converter destination route output backup status and notes fields, type and status filters, selected route preview, selected route controls, planned patched routed tested ready issue spare status, total ready open issue route gap and destination counts, route gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/speaker-plan.html`, a browser based AV speaker deployment planner with show metadata, sample speaker plan, editable rows, zone speaker type processor output amp cable trim delay coverage status backup and notes fields, type and status filters, selected speaker preview, selected speaker controls, planned patched tuned coverage checked ready issue spare status, total ready open issue coverage gap and zone counts, coverage and route gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Tightened the remembered controls mode in `/teleprompter.html`: hiding controls now clears the header, toolbar, and footer from the viewport, leaves a small fixed Show controls button, keeps the `H` shortcut, and remembers the state in browser preferences.
* Added `/audio-patch.html`, a browser based AV audio patch sheet with show metadata, sample audio patch, editable channel rows, channel source type console stagebox input phantom gain destination monitor status and notes fields, type and status filters, selected channel preview, selected channel controls, planned patched gained line check ready issue spare status, total checked open issue patch gap and stagebox counts, patch gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/display-plan.html`, a browser based AV display plan with show metadata, sample display plan, editable display rows, display type input processor resolution aspect refresh route backup status and notes fields, type and status filters, selected display preview, selected display controls, planned cabled routed tested ready issue backup status, total ready open issue backup gap and processor counts, backup gap warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/lighting-patch.html`, a browser based AV lighting patch sheet with show metadata, sample lighting patch, editable fixture rows, position fixture unit mode universe address channel dimmer color focus status and notes fields, position and status filters, selected fixture preview, selected fixture controls, planned hung addressed patched focused issue spare status, total ready open issue conflict and universe counts, duplicate address warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/crew-call.html`, a browser based AV crew call sheet with show metadata, sample crew call, editable crew rows, department name role call location meal release phone status and notes fields, department and status filters, selected crew preview, selected crew controls, scheduled confirmed checked in on site wrapped problem status, total checked in open problem lead and department counts, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/show-advance.html`, a browser based AV show advance tracker with show metadata, sample show advance, editable advance rows, section ask owner due priority status details and notes fields, section and status filters, selected item preview, selected item controls, needed requested received confirmed issue deferred status, total confirmed open issue high priority and section counts, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Rolled CueForge and PlotForge into the AV tools suite: renamed the homepage cards and footer links, updated `cue-sheet.html` and `stage-plot.html` metadata and on page labels, added `cueforge.html` and `plotforge.html` route aliases, updated export schemas and filenames to use CueForge and PlotForge naming, updated `CLAUDE.md`, `AGENTS.md`, and bumped sitemap entries.
* Expanded `/teleprompter.html` formatting and saved script controls: added text alignment, more system reader font stacks, anchor desk producer notes and bold card presets, wider spacing options, reusable custom text background and reading line color swatches, script templates, text only saved script loading, and show package support for custom swatches.

## 2026-06-13

* Added `/gear-prep.html`, a browser based AV gear prep checklist with show metadata, sample gear prep, editable item rows, item category quantity case location owner status check and notes fields, category and status filters, selected item preview, selected item controls, needed pulled tested packed loaded issue spare status, total packed loaded issue open and category counts, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/rf-coordination.html`, a browser based AV RF coordination sheet with show metadata, sample RF plan, editable unit rows, unit type owner zone frequency band channel status backup and notes fields, type and status filters, selected unit preview, selected unit controls, planned scanned clean issue spare status, total clean scanned issue conflict and band counts, duplicate and close spacing warnings, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/network-plan.html`, a browser based AV network planner with show metadata, sample network plan, editable device rows, device role zone network IP method VLAN port status backup and notes fields, network and status filters, selected device preview, selected device controls, planned patched online issue spare status, total online static issue network and VLAN counts, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/power-plan.html`, a browser based AV power plan with show metadata, sample circuit plan, editable circuit rows, location load source voltage capacity draw status backup and notes fields, source and status filters, calculated load percentage, calculated headroom, selected circuit preview, selected circuit controls, planned patched hot issue struck status, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/record-log.html`, a browser based AV record log with show metadata, sample record plan, editable record rows, source type format resolution audio media status duration backup and notes fields, type and status filters, selected record preview, selected record controls, armed rolling stopped issue delivered status, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/signal-flow.html`, a browser based AV signal flow planner with show metadata, sample route plan, editable route rows, source format connector processor destination status backup and notes fields, system and status filters, selected route preview, selected route controls, verified pending issue backup status, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, keyboard shortcuts, tactile button feedback, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/playback-check.html`, a browser based AV playback checklist with show metadata, sample media plan, editable playback rows, cue file type duration aspect audio destination status backup and notes fields, destination and status filters, selected cue controls, ready pending issue played status, play next, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Expanded `/teleprompter.html` formatting and saved library controls again: added more reader font stacks, lighter and black font weights, lowercase and title case modes, extra letter spacing, word spacing, text stroke, more text background and reading line colors, reusable saved looks, saved script tags, tag search and tag sort, and show package support for saved looks and tags.
* Added `/comms-check.html`, a browser based AV comms check tool with show metadata, sample comms plan, editable assignments, intercom radio and IFB systems, channel and status filters, device IDs, battery status, backups, issue flags, selected assignment controls, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Expanded `/teleprompter.html` formatting and saved-script library controls again: added more reader font stacks, letter spacing, text shadow styles, extra text and background swatches, reading line color controls, pinned saved scripts, saved script sorting, saved script copy, saved library counts, and portable show-package support for the new format fields.
* Added `/camera-shot-list.html`, a browser based AV camera shot list with show metadata, sample camera plan, editable shot rows, camera and status filters, selected shot controls, ready and problem status, take next, print output, JSON import and export, CSV export, copyable operator summary, remembered browser state, and mobile table containment. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Expanded `/teleprompter.html` reader formatting and saved-script management: added format presets, italic reader text, uppercase mode, more text and background swatches, saved script search, rename, duplicate, and a larger browser saved-script library.
* Added `/show-handoff.html`, a browser based AV show handoff builder with show metadata, exact handoff sections, generated summary table, decision matrix, numbered prioritized actions, copy actions, copy matrix, copy full Markdown, print output, JSON import and export, sample handoff, and remembered browser state. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Tightened `/teleprompter.html` mobile formatting controls so the toolbar scrolls inside its own rail on phone widths, keeps the editor usable, and gives color swatches larger touch targets.
* Added `/stage-plot.html`, a browser based AV stage plot tool with draggable room layout items, sample stage plot, exact position controls, nudge controls, snap to grid, print output, JSON import and export, copyable operator summary, and remembered browser state. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/input-list.html`, a browser based AV input list and patch sheet with show metadata, sample channels, editable patch rows, line check status, filters, selected channel controls, print output, JSON import and export, CSV export, copyable operator summary, and remembered browser state. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Expanded `/teleprompter.html` formatting and saved-script controls: added more reader fonts, font weight, expanded text color swatches, custom text color, reader background palettes, custom reader background color, and a Save as action for keeping multiple browser saved-script versions.
* Added `/av-calculator.html`, a browser based AV calculator with audio delay, projection throw, record storage, and power load checks, saved browser values, copyable operator summary, and text export. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/cue-sheet.html`, a browser based AV cue sheet for run of show work with starter cues, editable cue rows, selected and next cue controls, status tracking, keyboard shortcuts, print output, JSON import and export, CSV export, and remembered browser state. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Added `/show-timer.html`, a stage friendly AV show timer with countdown, count up, clock mode, presets, custom duration parsing, quick time adjustments, warning and overrun states, keyboard controls, stage view, and remembered browser preferences. Linked it from the homepage AV Tools section, added it to the Products footer, and added it to `sitemap.xml`.
* Reworded `/widgets.html` public copy to describe current URL parameter configuration without permanence framing and replaced external demo iframes with static preview panels so the page has no third party runtime errors.
* Added a live next cue readout to `/teleprompter.html`: the run HUD and remote now show the next marker, estimated time until cue, and clock time when a show start is set.
* Added show start scheduling to `/teleprompter.html`: operators can set a show start time or use Now, see the planned end time in the run HUD and remote, and view estimated clock times for each marker in the rundown.
* Added a timed marker rundown to `/teleprompter.html`: operators can open a rundown dialog showing each marker's estimated start time, segment duration, line number, progress position, and jump control.
* Added a target pace readout to `/teleprompter.html`: when a target runtime is set, the run HUD and remote now show whether the current speed is on target, fast, or slow against that duration.
* Added target runtime fitting to `/teleprompter.html`: operators can enter a run time such as `02:00`, fit scroll speed to that target, persist the target in saved scripts and show packages, and see it in the script run metadata.
* Added portable show packages to `/teleprompter.html`: operators can export the current script, formatting, and saved-script library to JSON and import it on another browser session with duplicate-safe saved-script merging.
* Added a companion remote control mode to `/teleprompter.html`: the reader window can open a separate remote window for play, cue, restart, speed, marker, step, read mode, and edit mode commands with live reader status sync.
* Added operator marker navigation to `/teleprompter.html`: markdown headings, bracket cues, and divider cues now become jump markers with a marker dropdown, previous and next controls, keyboard shortcuts, and a live marker readout in the run monitor.
* Added pro run controls to `/teleprompter.html`: a 3-second Cue + Play leader, live elapsed and remaining run time, progress percentage, progress rail, and script word-count/run-rate readout.
* Expanded `/teleprompter.html` formatting and script management: added reader font family choices, text color swatches, and a local saved-scripts library with Save, Load, Delete, and per-script formatting snapshots.
* Added lightweight anticipatory UX to `/teleprompter.html`: context-aware next-action highlights, short dynamic hints, smarter title-based Save filenames, last-mode restore, and browser preference metadata in `localStorage`.
* Added an unlisted, noindex **Prompt Browser** page at `/prompt-browser.html` for the full prompt library browser. The page includes ranked search, review queue, fill-in mode, saved views, import/export state, and browser state. It is blocked in `robots.txt` and kept out of `sitemap.xml` and site navigation because the embedded library includes internal working prompts.
* Added tactile microinteractions to `/teleprompter.html`: pressed and hover button states, control confirmation pulses, inline file save/load success and error feedback, paused-reader drag resistance with snap release, and reduced-motion fallbacks.

## 2026-06-12

* Added `/teleprompter.html`, a self contained teleprompter page with editable script text, smooth auto scrolling, keyboard controls, mirror mode, fullscreen, manual save and load file controls, and a starter sample script for first load.

## 2026-06-11

* Added a public-safe **Project Registry** at `/project-registry.html` with searchable/filterable metadata for 52 public DaveHomeAssist repositories. Private repos, local filesystem paths, dirty worktree counts, and internal triage notes remain excluded from the published data set. Added the page to the homepage Resources footer and `sitemap.xml`.
* Launched a public **Prompt Library** browser at `/prompts/`: a self-contained, browser JS page with 228 curated, copy-ready prompts: instant search, faceted filters (collection/area/pack/format/platform), and one-click copy. Public-safe subset (internal/operational prompts, Notion IDs, and flagged drafts excluded). Added to `sitemap.xml`.
* Upgraded `/prompts/` with five features (smoke-tested headless, zero console errors): `{{variable}}` fill-in with live preview + remembered values, relevance-ranked search with match highlighting, per-prompt permalinks (`#p=id`) + shareable view-links, `j`/`k` result navigation plus a ⌘/Ctrl-K command palette, and full keyboard/ARIA accessibility (live regions, focus-visible rings, reduced-motion). Plus per-group counts in the facet dropdowns.
* Linked `/prompts/` (nav + Products footer) and `/profile/` (Connect footer) from the homepage so both routes are reachable, not just listed in `sitemap.xml`.

* Added a private, unlisted prototype page at `/youtube-pipeline.html` for the Notion based YouTube Pipeline. The page is marked `noindex, nofollow`, blocked in `robots.txt`, and kept out of `sitemap.xml` because it still requires the Claude artifact host APIs for live data and writes.
* Added `youtube-pipeline-regression-2026-06-11.js` plus `youtube-pipeline-production-plan-2026-06-11.md` beside the prototype so the data loss guard and remaining production gates are visible in repo.
* Hardened `/youtube-pipeline.html` for public static hosting: added host capability gating, explicit database ID validation, safer local draft storage, a clear local drafts action, and MCP request timeouts.

## 2026-06-10

- Added a private, unlisted sub-page at `/flooring-contract-review.html`: a plain-English review of the Robertson family flooring contract (12 priority-ranked issues, annotated full-contract view, ready-to-send email). Self-contained page (own inline styles/JS, system fonts).
- Marked the page `noindex, nofollow` and added a `robots.txt` Disallow; kept it out of `sitemap.xml` and the site nav, since it contains personal details and is meant to be shared by link only.
- Content update on `/flooring-contract-review.html` after new info: the selected floor is now identified (EF Legendary / Dreamweaver, color 6005 Orthodox, 5.2 mm / 20 mil SPC). Reframed Issue 2 (and annotated comment #2) from "product missing" to "identified, but reconcile the spec" and flagged the contract's 22 mil vs the product's 20 mil. Added a "Selected floor" header tile, a manufacturer-warranty note to Issue 4, a "Second opinion / alternate bid" card (Getz estimate Fri Jun 12), and a material-vs-labor split (≈$2.59 material / ≈$3.85 labor of the $6.44/sq ft) to the pricing section. Edits made in both views; toggle/filter/copy and print/mobile styles unchanged.

## 2026-05-05

- Added the Davai memory architecture static reference bundle at `/systembydave/`, including seven layer pages, routing, lifecycle, INDEX.md, sync, voice, and implementation guides.
- Added generated Davai diagrams, storyboard scripts, a standalone upload zip, and `build_site.py` for rebuilding the bundle.
- Added `/systembydave/` URLs to the root sitemap and advertised the section sitemap from `robots.txt`.

## 2026-05-04

- Added a public resume page at `/resume/` with System by Dave styling, a signal-flow visual, responsive layout, print styles, and reduced-motion support.
- Fixed self-hosted font URLs in `css/fonts.css` so pages load fonts from the root `fonts/` directory.
- Added the resume route to `sitemap.xml`.

## 2026-03-31

- Replaced the `widgets.html` preview placeholders with live lazy-loaded iframe embeds for Project Status Dashboard, Quest Log, Client Approval Hub, and Workspace Map.
- Adjusted the homepage `Sort Inbox` product card image crop to anchor the artwork at the top of the frame so the illustration is not clipped.
- Verified the updated homepage and widgets page were published successfully on GitHub Pages.
