---
id: video-extender-no-picture
title: The extender won't pass picture
category: video-signal
type: troubleshooting
summary: A fault tree for HDMI over category cable (HDBaseT and similar): power, link, then picture. Split the problem in half with a known-good short cable and a direct connection before you swap anything expensive.
audience: [video tech, A/V generalist, installer]
status: published
last_verified: 2026-12-08
related_tools: [extender-check, handshake-walk, bandwidth-fit, connector-capabilities, av-video]
glossary: [HDBaseT, HDMI, EDID, HDCP, TMDS]
sources:
  - id: atlona-kb01534
    title: Atlona KB01534, How to troubleshoot HDBaseT extenders
    url: https://support.atlona.com/hc/en-us/articles/360013492914-KB01534-How-to-Troubleshoot-HDBaseT-Extenders
  - id: atlona-kb01284
    title: Atlona KB01284, What a flashing LINK LED means
    url: https://support.atlona.com/hc/en-us/articles/115002785653-KB01284-What-does-a-flashing-blinking-LINK-LED-light-mean
  - id: atlona-edid
    title: Atlona, enabling and disabling static EDID on AVA extenders
    url: https://support.atlona.com/hc/en-us/articles/360050642573-AVA-Extenders-Enable-Disable-Static-EDID
accuracy:
  - claim: Order of checks is power, then link, then video and audio
    status: confirmed
    source: atlona-kb01534
    note: Read on the Atlona page in December 2026. The page is written for Atlona units; the order applies to any category cable extender.
  - claim: Test the link with a short factory-made shielded category 5e or better cable; if the link returns, the installed cable is suspect
    status: confirmed
    source: atlona-kb01534
    note: Read in December 2026.
  - claim: A flashing LINK LED means a poor connection between transmitter and receiver, and a healthy link is solid
    status: confirmed
    source: atlona-kb01284
    note: Atlona's meaning. Other brands may use different LED codes; read the model's manual.
  - claim: Static or emulated EDID as a fix for a format mismatch
    status: unverified
    source: atlona-edid
    note: The setting exists on some models only. Confirm in the manual for the unit you have.
  - claim: Loop-out proves only the local side, and the power-on order display, receiver, transmitter, source
    status: estimate
    note: Field practice. Some remotely powered pairs start together and have no meaningful order.
---

# The extender won't pass picture

**An extender pair is three problems stacked: power, link, and picture.** Work them in that order and you can usually find the fault in under ten minutes without touching the long cable.

> **Rule of thumb:** before you blame the run in the wall, prove the source and the display work together on a short HDMI cable.

## Start with a baseline

Plug the source straight into the display with a short HDMI cable you already trust. Pick a format both ends accept, such as 1080p60.

| Result | What it tells you | Next |
| --- | --- | --- |
| No picture direct | The fault is not the extender | Check the display input and the source output setting. Swap one device at a time until you have a pair that works |
| Picture direct | Source and display are good | Put the extender pair back and keep this pair as your baseline |

Keep that baseline pair for every test that follows. Changing two things at once is how a ten minute fault becomes an hour.

## 1. Power

Both units need to show their expected power state. Some pairs power the far end over the category cable; some need a supply at each end.

- **No power light:** check the circuit, then try a known-good supply.
- **Remotely powered far end is dark:** the link has to be up before power arrives. Treat it as a link fault.

## 2. Link

The link light tells you whether the transmitter and receiver can talk at all.

| Link light | Meaning | Do this |
| --- | --- | --- |
| Off | No connection | Check you joined the HDBaseT ports, not a LAN or control port. Confirm the two units are a supported pair |
| Flashing | Poor connection between the units | Check terminations and patch points |
| Solid | Link is up | Move on to picture |

**The bench test:** connect the transmitter and receiver with one short, factory-made, shielded category cable, 5e or better.

- **Link comes up:** the installed cable is the suspect. Put it back one section at a time, run, then each patch panel, and note where the link drops.
- **Link stays down:** the pair or its power is the suspect. Try a known-good pair on the same short cable.

## 3. Picture

Link is solid and the screen is still black. Now it is a format or handshake problem.

1. Test the receiver's HDMI output with your baseline cable and display.
2. Drop the source to a lower format both ends support. Note resolution, refresh, color sampling, bit depth and whether the content is protected.
3. **Lower format works:** the original format is beyond something in the chain. Compare it against the source, transmitter, receiver and display, and check it against the extender's bandwidth limit.
4. **Only protected content fails:** it is HDCP. Every device in the chain has to support the version the content requires.
5. **Nothing works at any format:** check the receiver's output and the display input separately with baseline devices before you swap hardware.

## Loop-out is only half the answer

Many transmitters have an HDMI loop-out. A picture there proves the source and the transmitter's input. It says nothing about the link or the far end. A blank loop-out often means the loop-out's own EDID setting, not a dead transmitter.

## EDID: the quiet cause

The source picks its format from the EDID it reads. With an extender in the way, it may read the display's EDID, the transmitter's built-in table, or nothing. If a lower format fixes the picture, lock or emulate an EDID that advertises a format every device can carry, on models that support it. Put the original setting back when the test ends.

## Re-run the handshake

After any change, repeat the startup on an isolated path. If the units have separate power and the manuals allow it, bring up the display, then the receiver, then the transmitter, then the source. Confirm the resulting format on the actual screen, not on a loop-out.

Walk through it step by step with the [HDMI Handshake Walkthrough](../../field-kit/troubleshooting/#handshake), and check the format against the link with [Video bandwidth fit](../../field-kit/#bandwidth-fit).
