---
id: video-hdmi-to-sdi-conversion
title: HDMI to SDI: converters, DAs and monitors for a flypack
category: video-signal
type: decision-guide
summary: Which box does which job when HDMI meets house SDI, why a laptop needs a scaler, and a starter kit that covers ingest, distribution and "is this signal even real?"
audience: [video tech, A/V generalist building a flypack]
status: published
last_verified: 2026-09-18
related_tools: [av-video, sdi-reach, extender-check, bandwidth-fit, connector-capabilities, handshake-walk, gear-reference]
glossary: [SDI, 3G-SDI, 12G-SDI, HDMI, scaler, frame rate conversion, distribution amplifier, reclocking, VESA, raster, ISO recording, LUT]
sources:
  - id: bmd-products
    title: Blackmagic Design product pages (Micro Converter, Mini Converter, Teranex Mini, Video Assist)
    url: https://www.blackmagicdesign.com/products
  - id: decimator
    title: Decimator Design product pages
    url: https://decimator.com/
accuracy:
  - claim: Feature rows for Decimator MD-LX, MD-HX, MD-CROSS V2 and 12G-CROSS
    status: unverified
    note: Checked against maker pages in September 2026. Re-open before publishing.
  - claim: Feature rows for Blackmagic Micro Converter BiDirectional 3G and 12G, Mini Converter UpDownCross HD, Mini Converter SDI Distribution, Teranex Mini SDI Distribution 12G
    status: unverified
    note: Checked against maker pages in September 2026. Re-open before publishing.
  - claim: Video Assist 7 inch 12G HDR copies the active input to both outputs and does not frame-rate convert
    status: unverified
    note: From the maker manual as read in November 2026. Confirm on current firmware.
  - claim: MD-HX and MD-CROSS feature gap narrowed on 2026 serials
    status: unverified
    note: Dealer notes only. Keep out of the public article until a maker source confirms it.
  - claim: Field rules and starter kit
    status: estimate
    note: Field judgement, not a maker claim.
---

# HDMI to SDI: converters, DAs and monitors for a flypack

**Three different jobs hide behind "I need an HDMI to SDI box": convert, distribute, and see.** One box rarely does all three well. Pick by job, not by connector.

> **Rule of thumb:** a Decimator is the field Swiss Army knife. A Blackmagic converter is the cheap, rigid appliance you deploy in quantity.

## Quick pick

| Job | Reach for | Why |
| --- | --- | --- |
| Laptop or odd HDMI into house SDI | Decimator MD-HX, or 12G-CROSS for 4K | Scales and frame-rate converts, shows the incoming format on its own screen, locking power |
| Cheap point-to-point HDMI to SDI | Blackmagic Micro Converter BiDirectional | Tiny, USB-C powered, cheap enough to scatter |
| Lock a fixed HD house standard | Blackmagic Mini Converter UpDownCross HD | Scales and converts; set with DIP switches |
| One SDI feed to many monitors | Blackmagic Mini Converter SDI Distribution | Eight outputs, best cost per port |
| 4K60 to many monitors | Blackmagic Teranex Mini SDI Distribution 12G | Eight 12G outputs |
| See the picture, scopes, emergency record | Blackmagic Video Assist 7" 12G HDR | A monitor first. A converter second. Not a DA. |

## What each box actually does

| Model | Max format | Scale and frame-rate convert | Outputs | Front panel | Power |
| --- | --- | --- | --- | --- | --- |
| Decimator MD-LX | 1080p60 (3G) | No | Two-way pass | Switch and LEDs | USB |
| Decimator MD-HX | 1080p60 (3G) | Yes | Up to 4 SDI plus HDMI | LCD with format readout | Locking DC |
| Decimator MD-CROSS V2 | 1080p60 (3G) | Yes, plus test patterns and overlays | Up to 4 SDI plus HDMI | LCD | Locking DC |
| Decimator 12G-CROSS | UHD/DCI 60p (12G) | Yes, including VESA computer formats | 4 x 12G SDI plus HDMI, genlock | LCD | Locking DC |
| Blackmagic Micro Converter BiDirectional 3G | 1080p60 | No | One each way | LEDs only | USB-C |
| Blackmagic Micro Converter BiDirectional 12G | UHD/DCI 60p | No; LUT on SDI to HDMI | One each way | LEDs only | USB-C |
| Blackmagic Mini Converter UpDownCross HD | 1080p60 (3G) | Yes | SDI loop, 2 processed SDI, HDMI | DIP switches | 12 V barrel |
| Blackmagic Video Assist 7" 12G HDR | UHD/DCI 60p | No | Active input copied to SDI and HDMI | 7" screen with scopes | Battery or locking 12 V |

## Distribution amps

| Model | Rate | In / out | Reclocks | Best for |
| --- | --- | --- | --- | --- |
| Blackmagic Mini Converter SDI Distribution | 3G | 1 / 8 | Yes | HD fan-out |
| Blackmagic Mini Converter SDI Distribution 4K | 6G (UHD30) | 1 / 8 | Yes | UHD30 fan-out |
| Blackmagic Teranex Mini SDI Distribution 12G | 12G (UHD60) | 1 / 8 | Yes | Rack or flypack 4K60 |
| Decimator MD-HX or CROSS in DA mode | 3G | 1 / 4 | Yes, raw or scaled | Fan-out that also has to convert or diagnose |

**Density rule:** if the only job is "this SDI feed must hit six to eight boxes," a dedicated DA wins. A Decimator wins when the same box also has to scale, tell 59.94 from 60, throw up bars, or eat a laptop.

## The Video Assist is a monitor, not a converter

As a converter it only copies: whatever comes in (SDI or HDMI) goes out both outputs in the same format. 1080p59.94 in stays 1080p59.94 out. No forcing to 60, no interlace, no flattening of computer resolutions.

What it does better than any brick: a bright picture so you stop guessing from LEDs, waveform and vectorscope, 3D LUTs, recording to SD card or USB-C drive, and mic inputs you can embed on the way out. It does not replace a DA, or a scaler when the source is a laptop at 59 Hz, 120 Hz or some odd computer resolution.

## Field rules

1. **Unknown HDMI** (laptop, playback PC, consumer camera): use a converter with a scaler. Plain pass-through converters often sit dark.
2. **Known broadcast format, many destinations:** use a DA.
3. **Need to read the format without a computer:** a Decimator's LCD or a Video Assist picture. LED-only boxes just say "locked."
4. **Cables get kicked** (dance floor, cable ramp): locking barrel power or a battery. USB-C powered converters go dark first.
5. **Lead times:** plan around what is in stock, not what "usually ships in a week."

## A starter flypack

1. One scaler-converter (MD-HX, or 12G-CROSS if you already live in 4K60) for ingest
2. One 1-to-8 SDI DA for fan-out
3. Two Micro Converters for monitor and return lines
4. A Video Assist only if you also need a daylight monitor, scopes and an emergency record

That covers ingest, distribution, drops, and "is this signal even real?"

Prices move fast and vary by dealer, so they are left out here. Check current maker and dealer pages before you buy.
