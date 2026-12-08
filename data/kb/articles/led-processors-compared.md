---
id: led-processors-compared
title: LED processors: what the brands actually do differently
category: led-projection
type: decision-guide
summary: The tile's receiving card picks the processor family for you. After that, the real differences are capacity, how the wall is mapped, where color corrections live, latency and redundancy.
audience: [video tech, LED tech, production manager specifying a wall]
status: published
last_verified: 2026-12-08
related_tools: [led-wall-calculator, led-pitch, led-artifacts, av-video]
glossary: [LED processor, receiving card, pixel pitch, canvas, genlock, refresh rate, 3D LUT]
sources:
  - id: brompton-compare
    title: Brompton Technology, Tessera processor comparison
    url: https://www.bromptontech.com/compare/
  - id: brompton-osca
    title: Brompton Technology, On-Screen Colour Adjustment (OSCA)
    url: https://www.bromptontech.com/features/osca/
  - id: brompton-dyncal
    title: Brompton Technology, Dynamic Calibration
    url: https://www.bromptontech.com/technology/dynamic-calibration/
  - id: brompton-3dlut
    title: Brompton Technology, 3D LUT
    url: https://www.bromptontech.com/features/3d-lut/
  - id: novastar-mx40
    title: NovaStar MX40 Pro product sheet (Chauvet Professional)
    url: https://chauvetprofessional.com/wp-content/uploads/pdf/en/NOVASTARMX40PRO.pdf
accuracy:
  - claim: Tessera nominal capacities and default canvases (SQ200 36 million at 8192 x 4320, SX40 9 million at 4096 x 2160, S8 4.5 million at 4096 x 2160, S4 2.1 million at 1920 x 1080)
    status: confirmed
    source: brompton-compare
    note: Read on the Brompton comparison page in December 2026. The page lists default, not maximum, canvas sizes.
  - claim: Tessera latency of two frames with all features and one frame in low latency mode (S4 has no low latency mode listed)
    status: confirmed
    source: brompton-compare
    note: Read in December 2026.
  - claim: NovaStar MX40 Pro manages up to 10.4 million pixels with 12G-SDI and HDMI 2.0 inputs and VMP software
    status: confirmed
    source: novastar-mx40
    note: From a dealer-hosted product sheet read in December 2026. Confirm port counts on the maker's specification.
  - claim: OSCA stores seam and color adjustments in each panel so they travel with it
    status: unverified
    source: brompton-osca
    note: From the maker feature page as read in August 2025.
  - claim: 3D LUT import on SX40 and S8 from firmware 3.2
    status: unverified
    source: brompton-3dlut
    note: From the maker feature page as read in August 2025. Check current firmware notes.
  - claim: The receiving card in the tile decides which processor family can drive it
    status: estimate
    note: Field rule. Some tiles ship in versions for more than one processor family; check the exact tile variant.
---

# LED processors: what the brands actually do differently

**You rarely choose the processor. The tile chooses it.** Every LED tile carries a receiving card, and that card only talks to its own family of processors. A tile with a Brompton card wants a Tessera processor. A tile with a NovaStar card wants a NovaStar processor. Many rental tiles are sold in versions for each, so check the exact variant on the rental quote, not just the tile name.

> **Rule of thumb:** ask "which receiving card is in these tiles?" before you ask anything else about the wall.

## Quick pick

| Question | Why it matters | What to check |
| --- | --- | --- |
| How many pixels is the wall? | Sets how many processors you need | Wall pixel count against the processor's nominal capacity, with headroom |
| Will cameras shoot it? | Latency, refresh and genlock matter more on camera | Low latency mode, genlock input, high frame rate support |
| Mixed batches of tiles? | Seams and color mismatches show up on camera | Per-panel color correction stored in the tile |
| Does a lighting desk need control? | Brightness and switching from the desk | Art-Net or sACN control on the processor |
| What if a cable fails mid show? | One data run can black out a section | Redundant data loops and backup processor support |

## Capacity: read "nominal" carefully

Makers quote a nominal pixel count. It is a planning ceiling, not a promise for every layout.

| Example processor | Nominal capacity | Default canvas | Latency |
| --- | --- | --- | --- |
| Brompton Tessera SQ200 | 36 million | 8192 x 4320 | 2 frames, 1 in low latency mode |
| Brompton Tessera SX40 | 9 million | 4096 x 2160 | 2 frames, 1 in low latency mode |
| Brompton Tessera S8 | 4.5 million | 4096 x 2160 | 2 frames, 1 in low latency mode |
| Brompton Tessera S4 | 2.1 million | 1920 x 1080 | 2 frames |
| NovaStar MX40 Pro | up to 10.4 million | see maker spec | maker says "low latency" |

Work out the wall in pixels first with the [LED Wall Calculator](../../led-wall-calculator.html), then size the processor with room to spare.

## Mapping: fixtures or receiving cards

This is the biggest day-to-day difference.

- **Fixture-based mapping (Brompton).** Each panel string is discovered as fixtures with a numeric code. You rotate a panel 0, 90, 180 or 270 degrees and place it anywhere on the canvas in the processor, with no separate mapping software.
- **Receiving card configuration (NovaStar and similar).** You build the screen layout and the cabinet connections in the control software, then send that configuration to the cards. It is flexible and widely known, but a moved cabinet means updating the configuration.

Neither is wrong. Know which one you are walking into, because it changes how long a tile swap takes.

## Where color corrections live

On camera, seams and batch mismatches are what people notice. Two approaches:

- **Corrections stored in the panel.** Brompton's on-screen adjustment saves seam and color fixes inside each panel's module, so a panel keeps its correction when it moves to another position or another wall.
- **Corrections stored in the processor or the project.** Fine until the panel moves or the file is lost.

Some processors also add calibration that goes beyond the factory numbers, better low brightness bit depth, and 3D LUT import for camera color workflows. Those matter for virtual production and broadcast. For a conference wall they rarely decide the choice.

## Latency and genlock

Every processor adds delay. Two frames is typical with all features on; one frame is common in low latency mode. If the wall is in a camera shot, or a presenter is watching themselves on it, turn on low latency mode and genlock the processor to the same reference as the cameras.

## Redundancy

Plan data as loops, not single runs, where the processor and tiles support it, so one failed cable doesn't drop a whole section. For big shows, ask whether the system supports a backup processor taking over.

Tell processing faults from camera artifacts with the [LED Wall Artifact Tree](../../field-kit/troubleshooting/#wall), and pick a pitch for the room with the [LED Pitch Picker](../../field-kit/viewing/#led-pitch).
