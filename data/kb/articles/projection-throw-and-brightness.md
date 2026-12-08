---
id: projection-throw-and-brightness
title: Projector throw and brightness, a worked example
category: led-projection
type: explainer
summary: Two numbers place a projector: throw ratio gives the distance, and lumens over screen area gives the brightness. A full worked example for a 16 foot screen, with the derating that catalog figures leave out.
audience: [A/V generalist, video tech, planner sizing a projector]
status: published
last_verified: 2026-12-08
related_tools: [throwline, back-row, av-video, gear-reference]
related_gear: [epson-powerlite-x39]
glossary: [throw ratio, lens shift, keystone, lumens, foot-lambert, screen gain, aspect ratio]
sources:
  - id: benq-throw
    title: BenQ, What is throw ratio for projectors
    url: https://www.benq.com/en-us/knowledge-center/knowledge/what-is-throw-ratio-for-projectors
  - id: screen-ftl
    title: Projector Screen, What are foot-lamberts and why do I care
    url: https://www.projectorscreen.com/blogs/insights/what-are-foot-lamberts-and-why-do-i-care
  - id: footlambert
    title: Foot-lambert (unit definition)
    url: https://en.wikipedia.org/wiki/Foot-lambert
accuracy:
  - claim: Throw ratio is throw distance divided by image width
    status: confirmed
    source: benq-throw
    note: Read in December 2026.
  - claim: Foot-lamberts equal lumens divided by screen area in square feet, times screen gain
    status: confirmed
    source: screen-ftl
    note: Read in December 2026.
  - claim: Targets of about 16 ftL for a dark room, 40 ftL for moderate ambient light and 60 ftL for high ambient light
    status: confirmed
    source: screen-ftl
    note: The page attributes 16 ftL to SMPTE for dark cinema. Treat the ambient figures as rules of thumb.
  - claim: One foot-lambert is about 3.426 candela per square meter (nits)
    status: unverified
    source: footlambert
    note: Standard unit conversion. Recheck if you need it to more than two decimals.
  - claim: Derating rated lumens by roughly 30% for lamp age, eco mode, lens position and color mode
    status: estimate
    note: Field planning margin, not a maker figure. Measure on site when it matters.
  - claim: Worked example figures
    status: estimate
    note: Arithmetic only. Use the exact lens table from the projector's manual before rigging.
---

# Projector throw and brightness, a worked example

**Two numbers place a projector.** The throw ratio tells you how far back it goes. Lumens divided by screen area tells you whether anyone will see the picture with the room lights up. Everything else is a refinement.

> **Rule of thumb:** catalog lumens are a ceiling. Plan the show on about 70% of them.

## Throw ratio

**Throw ratio = throw distance ÷ image width.** A 2.0 lens 20 feet back makes a 10 foot wide image. Zoom lenses give a range, such as 1.38 to 2.21, and the projector can sit anywhere between the two distances.

| Lens type | Typical throw ratio | Where it ends up |
| --- | --- | --- |
| Short throw | under 1.0 | Close to the screen, often on the floor or a short pole |
| Standard zoom | about 1.2 to 2.2 | Back of a meeting room or mid-house |
| Long throw | above 2.5 | Booth, balcony rail or a truss far upstage of the audience |

Rear projection needs a short throw or a mirror, because the depth behind the screen is usually the tightest number in the room.

## Brightness

**Foot-lamberts (ftL) = lumens ÷ screen area in square feet × screen gain.** Multiply ftL by about 3.426 to get nits (candela per square meter), the unit LED walls use.

| Room | Rough target |
| --- | --- |
| Dark room, cinema style | about 16 ftL |
| Meeting room or ballroom with some light | about 40 ftL |
| Bright room, house lights up, daylight | about 60 ftL |

Screen gain above 1.0 makes the center brighter for people near the axis and dimmer for people off to the side. For a wide audience, keep gain near 1.0 and buy lumens instead.

## Worked example: a 16 foot screen

**The room:** a ballroom with house lights at about half for a general session. A 16:9 screen, 16 feet wide. The projector will hang from a truss behind the audience.

**1. Screen size.** Height is 16 × 9 ÷ 16 = 9 feet. Area is 16 × 9 = 144 square feet.

**2. Throw range.** With a 1.38 to 2.21 zoom lens:

| Lens end | Distance |
| --- | --- |
| Widest (1.38) | 16 × 1.38 = about 22 feet |
| Tightest (2.21) | 16 × 2.21 = about 35 feet |

The truss has to land somewhere between 22 and 35 feet from the screen. Outside that range, you need a different lens.

**3. Brightness needed.** Target 40 ftL on a gain 1.0 screen: 40 × 144 ÷ 1.0 = 5,760 lumens actually arriving at the screen.

**4. Derate.** Divide by 0.7 for lamp or laser age, color mode, lens position and eco settings: 5,760 ÷ 0.7 = about 8,200 rated lumens. A 10,000 lumen projector gives comfortable headroom. A 6,000 lumen unit will look washed out with the house at half.

**5. Check the back row.** Text that fills the screen at the front can be unreadable from the last row. Check character height against the farthest seat before you sign off on the screen size.

## Placement details that catch people

- **Lens shift before keystone.** Shift moves the image without losing pixels. Keystone correction throws away resolution and softens text. Use it only for what shift can't reach.
- **Offset.** Many projectors put the image above or below the lens center by design. Check the manual's offset figure when you pick a truss height.
- **Aspect ratio mismatch.** A 16:10 projector on a 16:9 screen loses a strip top and bottom. Size the image to the screen, not to the projector's native shape.
- **Measure, don't trust.** When brightness matters, meter the screen on site with the actual content mode.

Work the whole room in 3D with [Throwline](../../ProjectorThrow/), and check legibility from the last row with [Back-row Legibility](../../field-kit/viewing/#back-row).
