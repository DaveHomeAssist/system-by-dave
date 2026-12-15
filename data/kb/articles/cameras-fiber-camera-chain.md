---
id: cameras-fiber-camera-chain
title: How a fiber broadcast camera chain fits together
category: cameras
type: explainer
summary: One SMPTE fiber cable carries picture out, program back, tally, talkback, control and power. Map those paths separately, lock one format across every box, and troubleshoot in a fixed order.
audience: [camera op stepping up to engineering, video tech, shader]
status: published
last_verified: 2026-12-08
related_tools: [av-video, camera-width, three-clocks, gear-reference]
related_gear: [blackmagic-ursa-broadcast-g2, blackmagic-camera-fiber-converter, blackmagic-studio-fiber-converter, blackmagic-atem-camera-control-panel, blackmagic-atem-television-studio-hd8-iso, fujinon-4k-broadcast-zoom]
glossary: [CCU, SMPTE fiber, genlock, tally, talkback, return feed, 12G-SDI]
sources:
  - id: bmd-fiber
    title: Blackmagic Design, Fiber Converters tech specs
    url: https://www.blackmagicdesign.com/products/blackmagicfiberconverters/techspecs
  - id: bmd-ursa
    title: Blackmagic Design, URSA Broadcast G2
    url: https://www.blackmagicdesign.com/products/blackmagicursabroadcast
  - id: bmd-ccp
    title: Blackmagic Design, ATEM Camera Control Panel
    url: https://www.blackmagicdesign.com/products/atemcameracontrolpanel
  - id: bmd-atem-manual
    title: Blackmagic Design, ATEM Television Studio manuals (support downloads)
    url: https://www.blackmagicdesign.com/support/family/atem-live-production-switchers
accuracy:
  - claim: Camera Fiber Converter carries one Ultra HD camera feed plus three HD return feeds, with camera power, over one SMPTE fiber up to 2 km
    status: confirmed
    source: bmd-fiber
    note: Read on the Blackmagic tech specs page in December 2026.
  - claim: Studio Fiber Converter carries Program, Camera Control, Tally, Genlock and Intercom on Return 1, and production talkback on SDI channels 15 and 16
    status: confirmed
    source: bmd-fiber
    note: Read in December 2026.
  - claim: Studio converter lists 2160p50 and 2160p59.94; the camera converter does not
    status: confirmed
    source: bmd-fiber
    note: Camera side lists 2160p23.98, 24, 25, 29.97, 30 and 60. Read in December 2026. Check again after firmware updates.
  - claim: Engineering talkback on SDI channels 13 and 14 where supported
    status: unverified
    source: bmd-atem-manual
    note: From the ATEM manual as read in September 2026. Model dependent.
  - claim: ATEM Camera Control Panel controls up to four cameras with iris, shutter, white balance, gain, pedestal and RGB
    status: unverified
    source: bmd-ccp
    note: From the maker spec sheet as read in September 2026.
  - claim: Troubleshooting order and camera numbering advice
    status: estimate
    note: Field practice, not a maker claim.
---

# How a fiber broadcast camera chain fits together

**A fiber camera is not one cable, it is nine signals sharing one cable.** Picture goes out to the switcher. Program, tally, talkback, control and genlock come back. Power rides along. When something fails, it is almost always one of those paths, not "the fiber."

> **Rule of thumb:** draw each path on its own line before the show. If you can't say where tally comes from, you can't fix it at five minutes to doors.

## The basic chain

| Stage | Example box | Job |
| --- | --- | --- |
| Camera | Broadcast camera with a B4 lens | Makes the picture; shows tally and return in the viewfinder |
| Camera converter | Camera-side fiber converter | Puts camera video, audio and talkback on the fiber; takes power and returns off it |
| SMPTE hybrid fiber | One cable, up to about 2 km on the example system | Glass for signals, copper for power |
| Studio converter | Base station or studio-side converter | Breaks everything back out to SDI, intercom and power |
| Switcher | Production switcher input | Cuts the camera; sends program and tally back |
| Control panel | CCU or camera control panel | Iris, shutter, white balance, gain, pedestal, RGB |

## Map these paths separately

1. **Camera video** to the switcher input.
2. **Program return** back to the camera so the operator sees what is on air.
3. **Extra returns**, such as a teleprompter or an isolated feed. The example system carries three HD returns. Label what each one is for.
4. **Camera control and tally.** On the example system these ride on Return 1 with program, genlock and intercom. Lose Return 1 and you lose all of them at once.
5. **Production and engineering talkback.** Production rides on SDI audio channels 15 and 16. Engineering may use 13 and 14 where the switcher supports it.
6. **Genlock and timecode.** One reference for the whole chain.
7. **Camera audio**, if the camera mic is used.
8. **Power** for the camera and accessories, sent down the fiber.
9. **The control panel network**, usually Ethernet between the panel and the switcher.

## Lock one format first

Pick one resolution, frame rate, scan type, SDI rate and color space that **every** box in the chain supports, then set them all to it before you troubleshoot anything else.

This is not paperwork. On the example system the studio converter lists 2160p50 and 2160p59.94, but the camera converter does not. A chain set to 2160p59.94 looks fine on the studio side and never locks on the camera side.

## Numbering is a signal path too

Give each camera one number and use it everywhere: the switcher input, the control panel, the multiviewer label, the return label and the calls on headset. Camera 1 is the long lens at front of house, camera 2 stage left, and so on. Half of "the wrong camera is moving" calls are a numbering mismatch, not a fault.

## Troubleshooting order

| Symptom | Check, in order |
| --- | --- |
| No picture | Power, physical connections, camera output, switcher input, common format |
| Picture but no control | Return 1 routing, camera type on the switcher input, camera number, control network |
| No tally | Switcher tally settings, camera assignment, program or preview state, return path |
| No talkback | Headset wiring, SDI channel routing, production and engineering enable, return audio |
| Wrong camera responds | Camera numbers and input assignments on the switcher and the panel |
| Intermittent picture | Fiber connector cleanliness, cable strain, distance, converter temperature, power |
| Picture shifts on its own | Who else has the panel; check gain, pedestal, white balance and RGB |

## Show-day checks

- Each camera lands on its expected switcher input, at the agreed format.
- Reference is stable on every box.
- Program and assigned returns reach each viewfinder.
- Tally follows preview and program correctly.
- Talkback works both ways on every headset.
- Panel controls move only their own camera.
- Lens zoom, focus and iris respond.
- Fiber power is stable and a local backup supply is on hand.

The [Gear Reference](../../gear-reference.html) sheets cover the example camera, converters, panel and switcher in detail, and [Three Clocks](../../field-kit/#three-clocks) explains why genlock, timecode and frame rate are three different things.
