---
id: lighting-soundswitch-quick-reference
title: SoundSwitch for console programmers: a quick reference
category: lighting-control
type: gear-guide
summary: SoundSwitch is a beat-locked lighting timeline, not a cue list. A translation table from grandMA, Hog and Eos habits, the limits that matter, the workflow that keeps a DJ show alive, and how to merge it with your own desk.
audience: [lighting programmer working with DJs, A/V generalist, DJ doing their own lights]
status: published
last_verified: 2026-12-08
related_tools: [av-lighting, kb-unicast-multicast, lighting-planner, console-spec]
glossary: [DMX512, universe, Art-Net, sACN, beatgrid, palette, previsualization, LTP, HTP]
sources:
  - id: ss-static
    title: SoundSwitch support, Static Looks explained
    url: https://support.inmusicstore.com/en/support/solutions/articles/69000863339-static-looks-explained
  - id: ss-artnet
    title: SoundSwitch support, Connecting SoundSwitch with third-party visualizers using Art-Net
    url: https://inmusicsupport.freshdesk.com/en/support/solutions/articles/69000847590-connecting-soundswitch-with-third-party-visualizers-using-art-net
  - id: ss-site
    title: SoundSwitch product site
    url: https://www.soundswitch.com/
accuracy:
  - claim: Static Looks act like scenes; unchecked fixtures keep following the running Autoloop or script
    status: confirmed
    source: ss-static
    note: Read on the SoundSwitch support page in December 2026.
  - claim: Art-Net output to third-party visualizers from version 2.1 onward
    status: confirmed
    source: ss-artnet
    note: Read in December 2026. The page does not say whether standalone Engine Lighting outputs Art-Net.
  - claim: Limits of two universes, seven venues per project and 128 Static Looks in four banks of 32
    status: unverified
    source: ss-site
    note: From maker material as read for version 2.11. Recheck for the version you run.
  - claim: No sACN output; standalone Engine Lighting drives DMX only through SoundSwitch hardware; third-party USB DMX works on desktop only
    status: unverified
    source: ss-site
    note: As understood for version 2.11. Check current release notes before planning a network around it.
  - claim: Control One has two universes in and out on 3 pin XLR; Micro DMX is one universe on one 3 pin XLR
    status: unverified
    source: ss-site
    note: From maker hardware pages as read for version 2.11.
  - claim: Workflow and merge advice
    status: estimate
    note: Field practice.
---

# SoundSwitch for console programmers: a quick reference

**Stop thinking programmer, start thinking DAW.** SoundSwitch hangs lighting on the track's analyzed beatgrid. Looks live on lanes under the waveform, and the DJ's decks drive the playback. Nothing fires from a GO button.

> **Rule of thumb:** the beatgrid is the timecode. A bad grid means every drop and strobe lands off beat.

## Console terms, translated

| On a grandMA, Hog or Eos | In SoundSwitch | How it behaves |
| --- | --- | --- |
| Showfile and patch | Venue | Several per project, each with its own patch, fixture roles and positions |
| Fixture groups | Group Track | One timeline lane for many fixtures; multi-cell fixtures expand into one lane per cell |
| Position palettes | Position Cue | Global per venue; update it on site and every script follows |
| Beam, gobo, shutter palettes | Attribute Cue | Gobo, prism, zoom, focus, frost and macros. Intensity, color, pan, tilt and strobe live on the tracks |
| Timecode cue list | Scripted Track | Bound to one audio file. Loops, pitch shifts and hot cues warp the lighting with it |
| Busking chases, BPM effects | Autoloop | 16, 32, 64 or 128 bars, beat synced. Plays on any track that has no script |
| Submasters, snapshots | Static Look | Manual looks for doors, speeches, spotlight, blackout |
| Fixture profile editor | Fixture Manager | Separate tool for custom profiles |

## Limits to plan around

| Capability | Where | Status |
| --- | --- | --- |
| Universes | All | 🟨 Two, as a hard ceiling. Run pixel bars in lean modes |
| Art-Net output | Desktop | 🟩 Supported; use it for previz or to feed a console |
| Art-Net output | Standalone on DJ hardware | 🟥 Check your version. DMX comes from SoundSwitch USB hardware |
| sACN output | All | 🟥 Not available; plan the network around Art-Net |
| Third-party USB DMX | Desktop | 🟩 Supported on a laptop rig |
| Third-party USB DMX | Standalone | 🟥 SoundSwitch hardware only |
| Standalone DMX fixtures | DJ hardware | 🟨 Needs an active license on the DJ's account |

The small USB interface is one universe on a 3 pin XLR, so bring 3 to 5 pin turnarounds. The larger controller has two universes in and out, plus dual USB for DJ changeovers.

## The workflow that holds up

**1. Patch and tag roles.** Build a Venue, patch from the library, and fix any address overlap the DMX map flags before anything else. Give every fixture a type and a Primary, Secondary or Tertiary role. The automatic scripting reads these; untagged rigs flash in unison.

**2. Palettes first.** Build Position Cues (home, crossed, fan, crowd sweep, ceiling, DJ booth) and Attribute Cues (open white, breakup, dot, prism, frost). Movement shapes run relative to the active position, so keep positions off the pan and tilt stops.

**3. Let Autoloops carry the show.** Build 8 to 16 Autoloops in energy banks: warmup, groove, peak and drop, minimal and strobe. Use auto-scripting as a draft, limit the cues it may use, then override clashes on the Group or Fixture tracks. Script only the 10 to 20 signature tracks by hand.

**4. Previz over Art-Net.** On the desktop app, turn on Art-Net output and point it at a visualizer on the same machine or network. Check positions and color mixing before you touch the real rig.

## Taking it standalone

Export the project to a folder named SoundSwitch at the root of the DJ's drive, choosing which Venues and scripted tracks to include. On the DJ unit, plug in the SoundSwitch interface, make sure the license is signed in, open the lighting app, pick the Venue and confirm output. Mover positions can be nudged on site from the touchscreen.

## Gotchas

- **Faders drive crossfades.** Channel faders and the crossfader blend the two decks' lighting. Ask the DJ to keep unused deck faders all the way down.
- **Beatgrids rule everything.** Have the DJ snap grids to the downbeat in their library software before the gig.
- **Static Looks only take checked fixtures.** Unchecked fixtures keep running the current loop. To hold a fixture dark, include it and set intensity to zero.

## Merging with your desk

On a shared house rig, keep master dim and rig protection on your console:

- **Hardware:** your console's DMX into the SoundSwitch controller's DMX in, for pass-through.
- **Network:** SoundSwitch desktop Art-Net into your console's Art-Net input, routed through one executor or merge layer.

Either way, one fader on your desk takes the whole thing over instantly. Read [Unicast vs multicast on a lighting network](../lighting-unicast-vs-multicast/) before you put Art-Net on a shared network.
