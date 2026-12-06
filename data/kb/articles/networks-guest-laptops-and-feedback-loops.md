---
id: networks-guest-laptops-and-feedback-loops
title: Guest laptops on the show network, and how to stop show-control loops
category: show-networks
type: how-to
summary: A checklist for plugging an outside laptop into a show network, and eight patterns that keep OSC, MIDI and sACN from firing cues in a loop.
audience: [lighting programmer, video or playback op, TD, anyone handing a laptop to the booth]
status: published
last_verified: 2026-11-19
related_tools: [infrastructure, show-control, cue-sheet, av-ip-discovery]
glossary: [OSC, MSC, MIDI timecode, sACN, Art-Net, VLAN, static IP, DHCP, Internet Sharing, feedback loop, path register]
sources:
  - id: etc-osc-filter
    title: ETC Community, OSC filter feature request
    url: https://community.etcconnect.com/control_consoles/eos-family-consoles/i/feature-requests/osc-filter-and-general-rework-of-osc-settings
  - id: etc-show-control
    title: ETC Eos Family Help, System > Show Control
    url: https://www.etcconnect.com/WebDocs/Controls/EosFamilyOnlineHelp/en/Content/07_Setup/01_System/System_Show_Control.htm
  - id: etc-explicit-osc
    title: ETC Community, disable explicit OSC output
    url: https://community.etcconnect.com/control_consoles/eos-family-consoles/f/eos-family-show-control-support-midi-smpte-osc-rtc-etc/30041/disable-explicit-osc-output/93802
  - id: millumin-two-way
    title: Millumin forum, two-way OSC over a local network
    url: https://forum.millumin.com/discussion/comment/5852/
  - id: millumin-feedback
    title: Millumin forum, OSC feedback
    url: https://forum.millumin.com/discussion/comment/5617
  - id: qlab-passcode
    title: QLab user group, OSC passcode
    url: https://groups.google.com/g/qlab/c/_Dd3u-GhGp0
accuracy:
  - claim: Eos has no receive filter by source IP for incoming OSC
    status: unverified
    note: Consensus from the ETC Community thread and an open feature request, not an ETC manual statement.
  - claim: Millumin allows one port for both OSC directions since version 3.11, with a warning
    status: unverified
    note: Millumin staff forum reply. Confirm on current release notes.
  - claim: Actions started through the Millumin OSC API send no feedback; interactions and timeline sends still do
    status: unverified
    note: Millumin staff forum reply.
  - claim: QLab 5 OSC Access can require a passcode for Control, and View must stay allowed for controllers with Control
    status: unverified
    note: QLab user group with Figure 53 replies. Confirm in the QLab 5 manual.
  - claim: Guest laptop checklist and two-minute watch
    status: estimate
    note: Field procedure built from the sources above. Not yet run as a published SOP.
---

# Guest laptops on the show network, and how to stop show-control loops

**An outside laptop on a show network can fire cues nobody asked for.** Console OSC ports usually accept messages from anything that can reach them, so the protection has to live at the laptop and at the network. This page covers both: what to check before a guest laptop plugs in, and how to wire show control so two systems never trigger each other in a loop.

## Before the laptop plugs in

- [ ] Ask what show software is installed and running: media servers, QLab, Companion, TouchOSC, Ableton, visualizers, any sACN or Art-Net tool.
- [ ] Turn off every OSC, MIDI, sACN, Art-Net and timecode output the visit does not need. In a media server, check OSC senders, "send feedback" and the loop mode of any timecode media.
- [ ] On a Mac, turn off Internet Sharing (System Settings > General > Sharing). Confirm `bridge100` is gone from `ifconfig`.
- [ ] Give it an unused static IP from the guest range and write it in the show's network list. Never let a guest laptop run a DHCP server.
- [ ] Turn Wi-Fi off while it is wired to the show network, so it cannot bridge two networks.
- [ ] Use the laptop's own Ethernet port or an adapter you trust. Monitor and dock Ethernet ports can behave unexpectedly until you have tested them.

## Where it plugs in

- Use a designated guest port. On a managed switch, put that port in its own VLAN with no route to the lighting VLAN.
- If the guest genuinely needs to talk to the console (a media server taking OSC cues, for example), open only that path and record it in the path register below.
- No managed switch means no network control. The laptop checks above are then your only protection, so treat it as a known risk.

## The first two minutes

1. Open the console's incoming-traffic diagnostics (on Eos, Tab 99 with Incoming OSC shown) and an sACN viewer on another machine.
2. Plug the guest in and watch for two minutes.
3. Any console OSC message from the guest's IP, or a new sACN source: unplug and investigate.
4. Clean: note the time and the IP in the show log.

## When it leaves

- Unplug it, then delete any console OSC or string output that pointed at it.
- Close any network path you opened for the visit.

## Eight patterns that prevent loops

| # | Pattern | Why it matters |
| --- | --- | --- |
| 1 | **One owner per event.** Each cue or clip is fired by exactly one system. If the console fires media column N, the media server never sends a cue back for that column. | A trigger wired both ways is the classic loop. |
| 2 | **A different port for each direction.** The console listens on its OSC receive port, the media server on its own. Never one port both ways. | Some software allows a shared port only with a warning, because it can feed back forever. |
| 3 | **Media server OSC feedback off** unless something reads it. | Interactions and timeline sends can still go out even when API-triggered actions do not. |
| 4 | **Turn off console receive paths you do not use:** string receive, MSC receive, network list receive, MIDI timecode receive, unused sACN inputs. | Fewer ways in. |
| 5 | **Filter at the network, not at the console.** | Console OSC filters usually limit what it sends, not what it accepts. |
| 6 | **Point console OSC output only where it is needed.** Clients that need a few addresses can subscribe to just those. | Background output is harmless until something maps it to an action. |
| 7 | **QLab 5: require a passcode for Control in OSC Access.** Keep View allowed for any controller that has Control. | Limits who can fire cues. It is a weak lock, so the network rules still matter. |
| 8 | **Keep a path register:** one row per path, as below. | Any traffic not in the register is a fault. |

### Path register

| Source | Destination | Protocol | Port | Direction | Purpose | Owner |
| --- | --- | --- | --- | --- | --- | --- |
| Console (example) | Media server | OSC | 5000 | Console to media | Launch columns | Video op |
| | | | | | | |

## Done when

- [ ] A guest laptop stays connected for two minutes with no new console traffic and no new sACN source.
- [ ] Every path seen in console diagnostics or a packet capture has a row in the register.
- [ ] Unused console receive paths are off, and the settings are photographed.
