---
id: video-video-assist-menus
title: Video Assist 7" 12G HDR menus, hands-on
category: video-signal
type: gear-guide
summary: Where everything lives on a Blackmagic Video Assist 7" 12G HDR: the five menu tabs, the settings you change on every job, and the scope and LUT screens. Mapped from a unit on software 3.12.
audience: [video tech, camera assistant, A/V generalist using a field monitor]
status: published
last_verified: 2026-12-08
related_tools: [av-video, kb-hdmi-to-sdi, timecode-math, hdr-chroma, gear-reference]
glossary: [field monitor, ISO recording, LUT, waveform, vectorscope, false color, timecode, 3G-SDI level A and B]
sources:
  - id: bmd-va
    title: Blackmagic Design, Video Assist product page
    url: https://www.blackmagicdesign.com/products/blackmagicvideoassist
  - id: bmd-va-support
    title: Blackmagic Design, Video Assist support and manual downloads
    url: https://www.blackmagicdesign.com/support/family/monitoring-and-recording
accuracy:
  - claim: Menu layout, page counts, labels and options listed in this article
    status: unverified
    source: bmd-va-support
    note: Mapped from a unit on software 3.12 in November 2026 and checked against the manual where it describes them. Labels can change between software versions.
  - claim: ProRes quality options 422 HQ, 422, LT, Proxy and Blackmagic RAW 3:1, 5:1, 8:1, 12:1, Q0, Q1, Q3, Q5
    status: unverified
    source: bmd-va-support
    note: From the manual; not seen on the mapped unit.
  - claim: The monitor copies its active input to both outputs and does not frame-rate convert
    status: unverified
    source: bmd-va-support
    note: From the manual as read in November 2026.
  - claim: Timecode Internal option is in the manual but was absent on the mapped unit
    status: unverified
    note: Observed on software 3.12. Recheck on later versions.
---

# Video Assist 7" 12G HDR menus, hands-on

**It is a monitor first, a recorder second, and a converter almost not at all.** Most of what you'll change on a job lives on five tabs behind one icon. This map comes from a unit on software 3.12; check the version under Setup before trusting a label.

> **Rule of thumb:** edits apply the moment you tap them. There is no confirm step, so look before you touch.

## Getting around

From the live picture, three icons do almost everything:

| Icon | Opens |
| --- | --- |
| Sliders | The menu, on the last tab you used. Tap it again to go back to the picture |
| Scope | Scope view: Video, Waveform, Parade, Vector, Histogram. A gear opens scope brightness and background opacity |
| Battery | Battery overlay for both slots |

Tabs switch instantly. Chevrons and page dots move between pages inside a tab.

| Tab | Pages | What lives there |
| --- | --- | --- |
| RECORD | 2 | Input, codec, record trigger |
| MONITOR | 2 | Focus assist, overlays, clean feed |
| AUDIO | 3 | Channels, XLR inputs, meters, headphones |
| SETUP | 4 | Name, timecode, outputs, HDR, reset |
| LUTS | 2 | Installed LUT list |

## RECORD

| Setting | Options | Note |
| --- | --- | --- |
| Input | SDI, HDMI | Pick before anything else |
| Codec | Blackmagic RAW, ProRes, DNxHR | RAW needs a supported camera |
| Codec quality | Depends on codec | DNxHR showed HQX, SQ, LB and MXF variants |
| Trigger record | None, Video Start/Stop, Timecode Run | Use with a camera that sends a record flag |
| If card drops frame | Alert, Stop Recording | Stop is safer for deliverables |
| Apply LUT in file | On, Off | Bakes the display LUT into the recording |

## MONITOR

Page 1 sets focus assist type and color, screen rotation and anamorphic de-squeeze. Page 2 is a grid of on/off toggles: clean feed, display 3D LUT, zebra, focus assist, frame guides, grid, false color and blue only.

**Clean feed** removes the overlays from the screen. Turn it off if you can't find your scopes.

## AUDIO

- **Page 1:** recorded channel count and which channels the XLR inputs record to, with meters for all channels.
- **Page 2:** each XLR as Mic or Line, level, a 15 dB pad, and phantom power. Phantom is per input; check it is off before you plug in a line-level source.
- **Page 3:** monitor channels, meter type (VU or PPM at two reference levels), speaker level and headphone level.

## SETUP

| Page | Settings |
| --- | --- |
| 1 | Unit name, language, date and time, software version, default format |
| 2 | Timecode input (video input, external, last clip regen, preset), drop or non-drop preference, preset, output |
| 3 | Tally LED and brightness, filename prefix and timestamp suffix, histogram, 3G-SDI output Level A or B |
| 4 | Playback and record HDR overrides, LCD white balance calibration, factory reset |

**Default format** is only a hint for when there is no input. It never overrides a live signal.

**3G-SDI Level A or B** matters at 1080p50 and above. If a downstream device shows no picture on a 3G feed, try the other level before swapping cables.

## LUTS

A list of installed LUTs. The bottom bar applies a LUT, opens LUT management and import, and deletes. Apply LUT in file on the RECORD tab decides whether the look is burned in.

## Before you rely on it as a converter

It only copies. Whatever arrives on SDI or HDMI goes out both outputs in the same format. It will not change frame rate, interlace, or scale a computer resolution. Use a real converter for that; see [HDMI to SDI: converters, DAs and monitors](../video-hdmi-to-sdi-conversion/).

Work out recording timecode with the [Timecode calculator](../../field-kit/#timecode-math).
