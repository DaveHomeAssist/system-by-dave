---
id: lighting-opto-splitter-rdm-faults
title: Opto-splitters and RDM: reading the lights before you swap the box
category: lighting-control
type: troubleshooting
summary: A DMX opto-splitter shows its state on a row of LEDs. Read power, input, per-output and RDM indicators against the manual, rule out switch settings, then test one output at a time before you tag it out.
audience: [lighting tech, A/V generalist, shop tech]
status: published
last_verified: 2026-12-08
related_tools: [av-lighting, lighting-planner, distro-planner, fault-packs]
glossary: [DMX512, opto-isolation, RDM, splitter, powerCON, universe]
sources:
  - id: proplex-leds
    title: TMB ProPlex Opto-Splitter series manual, LED indicators (p. 11)
    url: https://www.manualslib.com/manual/1729403/Tmb-Proplex-Opto-Splitter-Series.html?page=11#manual
  - id: proplex-fuse
    title: TMB ProPlex Opto-Splitter series manual, fuse replacement (p. 5)
    url: https://www.manualslib.com/manual/1729403/Tmb-Proplex-Opto-Splitter-Series.html?page=5#manual
  - id: proplex-manual
    title: TMB ProPlex Opto-Splitter series manual, overview
    url: https://www.manualslib.com/manual/1729403/Tmb-Proplex-Opto-Splitter-Series.html
accuracy:
  - claim: The per-output RDM LED is off in DMX-only mode and on when RDM is active
    status: unverified
    source: proplex-leds
    note: From the example manual as read in October 2026. Indicator behavior differs by brand and model.
  - claim: Per-output A and B LEDs blink only when that output is fed from input A or B with signal present
    status: unverified
    source: proplex-leds
    note: From the example manual as read in October 2026.
  - claim: The example 2x8 RDM unit takes a 1.0 A 250 V 5x20 mm fuse behind a rear cap
    status: unverified
    source: proplex-fuse
    note: From the example manual. Use the rating printed on your unit.
  - claim: The maker lists no user serviceable parts inside
    status: unverified
    source: proplex-manual
    note: From the example manual as read in October 2026.
  - claim: Any lit LED means power reaches the board and the fuse is intact
    status: estimate
    note: Field inference. A failing internal supply can still light some LEDs.
  - claim: Check the fixture run before moving it to a replacement splitter
    status: estimate
    note: Field practice.
---

# Opto-splitters and RDM: reading the lights before you swap the box

**A splitter tells you most of what's wrong on its front panel.** Before you pull it from the rack, read every indicator against what the manual says it should show with your current input and switch settings. A light that is on when it "shouldn't be" is often a setting, not a fault.

> **Rule of thumb:** one odd LED with no input and no load is not a documented state on most units. Rule out the switches first, then suspect the box.

## What a splitter is doing

An opto-splitter takes one or two DMX inputs and copies them to several outputs, each electrically isolated from the others. A fault on one fixture run stays on that run instead of taking down the whole universe. RDM-capable models also pass the two-way RDM messages that let a desk find and address fixtures.

Typical controls on a two input, eight output unit:

| Control | What it does |
| --- | --- |
| Per-output A/B switch | Picks which input feeds that output |
| RDM enable or defeat | Turns RDM pass-through on or off, often per input or per bank |
| Power indicator | Board is powered |
| Input DATA indicators | Signal is arriving on input A or B |
| Per-output A/B indicators | That output is carrying data from A or B |
| Per-output RDM indicator | RDM is active on that output |

## Read the panel

Make a quick table: what you see, what the manual says you should see for your settings, and whether they match.

| Indicator | Seen | Expected with no input | Read |
| --- | --- | --- | --- |
| POWER | Lit | Lit | 🟩 normal |
| Input DATA | Dark | Dark | 🟩 normal |
| Outputs 1 to 8, A/B | Dark | Dark | 🟩 normal |
| One output's RDM | Solid | Matches the other seven | 🟥 off spec |

This example is a real pattern: one output's RDM light on alone, everything else dark. Any lit LED tells you the board has power and the fuse is intact. A dead outlet or blown fuse would leave the whole panel dark.

## Fix, in order

1. **Check the POWER LED.** Lit plus one stray LED points at a logic or output fault. Dark plus a stray LED points at a failing internal supply.
2. **Check the switches.** Compare the odd output's A/B switch with the others and note every RDM setting. If that output is the only one on an input with RDM enabled, the light may be correct. Flip it to match the others and see whether the LED follows.
3. **Power cycle.** Pull the power connector, wait 30 seconds, reconnect and lock it.
4. **Meter the outlet.** Hot to neutral and hot to ground should read line voltage; neutral to ground should be close to zero. A plug-in tester shows wiring, not voltage under load.
5. **Signal test.** Feed a console or DMX tester into input A and set every output to A. The input DATA light should blink. Test each output with a fixture or a tester and note which fail.
6. **Fuse, only if the panel goes fully dark.** Replace it with the exact rating printed on the unit.

## Decide what to do with it

| Result | Option | Type |
| --- | --- | --- |
| Only one output fails | Repatch the run onto a spare output | 🟨 band-aid |
| No data passes, or several outputs fail | Swap in a spare splitter | 🟨 band-aid |
| Either | Tag it out and send it for repair | 🟩 durable |

Most splitters have no user serviceable parts inside. Opening one voids support and rarely fixes anything.

## Don't kill the next one

Before you move the failed output's fixture run onto a new splitter, check that run. A fixture or cable that put voltage on the data line can take out the next port the same way. Check the fixtures, check the cable, then reconnect.

## Prevention

- Lock the power connector at every load in.
- Feed splitters from a clean circuit, away from dimmers and motors, or from a UPS.
- Label which output feeds which run, so a dead output is a two minute repatch instead of a hunt.

Practice the swap-to-isolate method with the [Fault-Finding Scenario Packs](../../field-kit/troubleshooting/#game), and work out the circuit load with [Distro and Generator Running Load](../../field-kit/power-lighting/#power).
