# AV by Dave accessibility checks, December 6, 2026

Tested the source at `48faf9956e7e81655ca7d5333e3cd5b5e6fd1257` with Chromium, reduced motion and axe-core 4.14.1. Each cell counts automated WCAG A and AA findings in the loaded route. The scan covers WCAG 2.0, 2.1 and 2.2 rule tags. The result link uses a valid saved calculation. The console rows wait for a panel to mount.

| Route | 390 × 844 | 844 × 390 | 1280 × 800 |
| --- | ---: | ---: | ---: |
| `/learn/` | 0 | 0 | 0 |
| `/learn/video-hdmi-to-sdi-conversion/` | 0 | 0 | 0 |
| `/learn/cameras-connect-a-ptz/` | 0 | 0 | 0 |
| `/learn/lighting-unicast-vs-multicast/` | 0 | 0 | 0 |
| `/learn/networks-guest-laptops-and-feedback-loops/` | 0 | 0 | 0 |
| `/av/?app=video` | 0 | 0 | 0 |
| `/av/?app=audio` | 0 | 0 | 0 |
| `/av/?app=show-control` | 0 | 0 | 0 |
| `/av/?app=show-ops` | 0 | 0 | 0 |
| `/av/?app=front-office` | 0 | 0 | 0 |
| `/av/?app=shop` | 0 | 0 | 0 |
| `/av/?app=infrastructure` | 0 | 0 | 0 |
| `/av/?app=lighting` | 0 | 0 | 0 |
| `/av/?app=calculator` | 0 | 0 | 0 |
| `/av/?app=equipment-lab` | 0 | 0 | 0 |
| `/equipment-lab/` | 0 | 0 | 0 |
| `/av-video/` | 0 | 0 | 0 |
| `/av-audio/` | 0 | 0 | 0 |
| `/show-control/` | 0 | 0 | 0 |
| `/show-ops/` | 0 | 0 | 0 |
| `/front-office/` | 0 | 0 | 0 |
| `/the-shop/` | 0 | 0 | 0 |
| `/infrastructure/` | 0 | 0 | 0 |
| `/av-lighting/` | 0 | 0 | 0 |
| `/teleprompter.html` | 0 | 0 | 0 |
| `/show-timer.html` | 0 | 0 | 0 |
| `/cue-sheet.html` | 0 | 0 | 0 |
| `/pixelforge/` | 0 | 0 | 0 |
| `/ProjectorThrow/` | 0 | 0 | 0 |
| `/stage-plot.html` | 0 | 0 | 0 |
| `/gear-reference.html` | 0 | 0 | 0 |
| `/av-calculator.html` | 0 | 0 | 0 |
| `/led-wall-calculator.html` | 0 | 0 | 0 |
| `/ontrack.html` | 0 | 0 | 0 |
| `/av-home/` | 0 | 0 | 0 |
| `/av-search/` | 0 | 0 | 0 |
| `/av-search/result/#panel=splCard&splRef=100&splRefDist=3&splTargetDist=50` | 0 | 0 | 0 |
| `/av/?app=show-ops&start=gig` | 0 | 0 | 0 |
| `/rehearsal-capture/` | 0 | 0 | 0 |
| `/console-guide/` | 0 | 0 | 0 |
| `/console-guide/desks/` | 0 | 0 | 0 |
| `/console-guide/protocols/` | 0 | 0 | 0 |
| `/field-kit/` | 0 | 0 | 0 |
| `/field-kit/viewing/` | 0 | 0 | 0 |
| `/field-kit/network/` | 0 | 0 | 0 |
| `/field-kit/learn/` | 0 | 0 | 0 |
| `/field-kit/power-lighting/` | 0 | 0 | 0 |
| `/field-kit/troubleshooting/` | 0 | 0 | 0 |
| `/field-kit/references/` | 0 | 0 | 0 |

## Interaction checks

- At 390 × 844 a keyboard user followed the homepage gig entry, selected Keynote and metres, opened the first starter tool and reached Throwline Stage 3D.
- At 844 × 390 the keyboard reached the Video panel switcher and activated a different panel. Its pressed state and displayed panel changed together.
- The Learn index and all four articles fit 640 and 320 CSS px, the reflow widths for a 1280 px window at 200% and 400%. Tab exposed the skip link and Enter focused the main landmark on each page.
- Reproduce both sets of checks with `npm run test:av-accessibility`. Each scan emits its route, viewport and rule findings.

## Operator checks awaiting a device

| Roadmap | Action | Evidence to record |
| --- | --- | --- |
| 1 | On a physical phone, enter a 16 × 9 ft screen in Quick Projection, then open the matching Throwline setup. | Device, browser, displayed geometry and whether the values agree. |
| 44 and 48 | Use a phone screen reader to open Pick your gig type, select a sample and units, open its first tool and return. Rotate to landscape and change the Video panel. | Device, browser, screen reader, announced labels and selected states, focus after returning, and any unreachable controls. |
| 43 | Print both 5 × 7-inch proofs at 100%. Have a technician use each card during a representative field check. | Card title, ambiguous or missing step, legibility in working light, reviewer and date. |
