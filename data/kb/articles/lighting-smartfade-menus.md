---
id: lighting-smartfade-menus
title: ETC SmartFade menu reference
category: lighting-control
type: gear-guide
summary: Every SmartFade LCD menu, what it changes and how risky it is mid-show, plus the boot modes, key combinations and the places where the manual disagrees with itself. Written for software 3.0.1.
audience: [lighting tech, A/V generalist running a small desk, ballroom and meeting-room crews]
status: published
last_verified: 2026-12-08
related_tools: [av-lighting, desk-specs, console-spec, lighting-planner]
glossary: [DMX512, patch, independent, HTP, sequence, stack, crossfader, MIDI Show Control, grand master]
sources:
  - id: sf-manual
    title: ETC SmartFade v3.0.1 user manual (7219M1200 Rev A)
    url: https://www.manualsdir.com/manuals/559071/etc-smartfade-v301.html
  - id: sf-etc
    title: ETC support, Using the SmartFade manual
    url: https://support.etcconnect.com/ETC/Consoles/SmartFade/Smartfade_Manual/Using_the_SmartFade_Manual
accuracy:
  - claim: Menu tree, page references, options and documented defaults
    status: unverified
    source: sf-manual
    note: Mapped from the v3.0.1 manual in September 2026. Screens in the manual come from the SmartFade ML software, so labels on a 1248 may differ slightly.
  - claim: Default patch 1 to 1 with IND 1 on DMX 97 and IND 2 on DMX 98; DMX Out speed Max; sequence Run Mode Loop; Tap mode Off
    status: unverified
    source: sf-manual
    note: Stated defaults in the manual. Other values in the manual's screens are examples, not defaults.
  - claim: A USB firmware update wipes show data, and firmware will not load from an SDHC card
    status: unverified
    source: sf-manual
    note: From the manual's test mode section. Save the show first.
  - claim: Risk ratings and do-this advice
    status: estimate
    note: Field judgement about what can hurt you mid-show.
---

# ETC SmartFade menu reference

**The SmartFade puts its power behind one MENU key and a wheel.** That makes it fast once you know the tree and dangerous when you don't, because several menus replace show data in bulk with no documented undo.

> **Rule of thumb:** save the show to the SD card before you open Patch, Erase or All steps. Those three can't be taken back.

## Getting around

| Key | Does |
| --- | --- |
| MENU (check mark) | Opens the menu, goes down a level, accepts a change |
| Wheel | Scrolls choices and changes the bracketed value |
| < | Back one level; also cancels a shutdown |
| << | Leaves the menus |
| UNDO | Reverses the last command only |
| CLEAR | Aborts a blinking record or edit function |

## The menu tree and how risky each item is

🟩 a preference or a view. 🟨 moves what is on stage right now. 🟧 edits show data. 🟥 wipes or replaces in bulk.

| Menu | Item | Risk | What it does |
| --- | --- | --- | --- |
| Save/Load Show | Save as | 🟩 | Writes the show to the card as a two digit show number |
| | Load show | 🟥 | Replaces the show in the console with a file from the card |
| | Load patch | 🟥 | Pulls only the patch from a show file |
| Patch | Patch by dimmer | 🟨 | Starts from a DMX output. **Live** drops every other output to zero; use **Blind** during a show |
| | Patch by channel | 🟨 | Starts from a console channel; up to five dimmers per channel |
| | Clear Patch | 🟥 | Removes every assignment. Nothing reaches the rig until you repatch |
| | Set Patch 1 to 1 | 🟥 | Replaces a custom patch with a straight one |
| | Unpatch dimmer | 🟧 | Takes one output off its channel |
| Independents | Button mode | 🟩 | Bump (held) or Latch (toggle) for IND 1 and IND 2 |
| | Master mode | 🟩 | GM follows the Master and BLACKOUT; no GM ignores them |
| | Independent level | 🟩 | The level each sends when on |
| Channels | Adjust Channel Range | 🟨 | Scales a range in proportion |
| | Set Channel Range | 🟨 | Forces a range to one level |
| Snapshots | Copy Snap | 🟧 | Copies a snapshot slot into a memory |
| Sequences | Modify Steps | 🟧 | Edit, delete, insert, point cue (Stack only), change |
| | Run Mode | 🟧 | Loop, Manual or OneShot (sequences only) |
| | Step Timing: Default, One step | 🟧 | Up, Down and Wait times |
| | Step Timing: All steps | 🟥 | Writes the same time into every step, no undo |
| | Tap mode | 🟧 | Records wait times from GO presses (Stack only) |
| Settings | Erase | 🟥 | Deletes all show data, memories, sequences or the Stack |
| | MIDI | 🟩 | MSC device ID and MIDI channel |
| | DMX In | 🟨 | Merge or To Memory, and what happens on data loss |
| | DMX Out, Language, Display, Buttons | 🟩 | Output speed and preferences |
| | Recording | 🟩 | Locks recording off for a show crew |
| | Crossfade faders | 🟩 | Fade on up moves only, or both ways |
| Diagnostics | Software version | 🟩 | Shows the installed version |

## Things the tree doesn't tell you

- **Memories are shared by reference.** A sequence or Stack step recorded from a bump points at that memory. Edit the memory and every step that uses it changes. Record a unique Stack state when a cue has to stay locked.
- **The Stack loops on its own.** There is no Stack run mode. A wait time above zero on the last step sends it back to step 1, and Tap mode or All steps can put one there.
- **Independents live outside the show.** They are not recorded, SOLO ignores them, and with no GM they stay on through BLACKOUT. That is right for house lights and wrong if you expect blackout to kill everything.
- **Merge comes after the patch.** With DMX In set to Merge, incoming DMX joins the output unmastered. With To Memory, fader 1 on page 1 becomes its master.
- **MIDI:** turn on MIDI channel or MSC, not both, or you'll double step. Program Change only reaches Stack steps 1 to 99.

## Boot modes and test mode

Hold the power key while starting to pick **Full Control**, **Two Scene** (a manual preset board, nothing recorded) or **DMX Backup** (records looks from another console through DMX in). The console keeps booting in that mode until you change it.

Hold MENU and press power for test mode and firmware updates. A USB update wipes show data, and the update file won't load from an SDHC card.

## Key combinations worth knowing

| Press | Result |
| --- | --- |
| CLEAR twice | Channel faders and the Stack to zero |
| CLEAR three times | Memory faders to zero |
| CLEAR four times | Sequence faders to zero |
| CLEAR + SNAP SHOT | Empties the snapshot buffer, no undo |
| CLEAR + RATE | Resets rate, fade and BPM overrides |
| CLEAR + GO | Clears the crossfader; with STACK lit, jumps to step 1 |
| PAUSE + GO | Back one Stack step |
| Hold MEMS + bump 1 to 12 | Changes memory page |

## Where the manual disagrees with itself

| Risk | Conflict | Do this |
| --- | --- | --- |
| 🟧 | RATE press and hold are swapped between sequences and the Stack | Read the top line of the LCD before you turn the wheel |
| 🟧 | Two Scene row wiring is described both ways | Trust the steps and the panel: the bottom row is A. Confirm on the desk |
| 🟨 | Some items are filed under Setup, most under Settings | Look under both names |
| 🟨 | MSC is "always on" but has its own On/Off | Treat the screen as the switch and test with your controller |
| 🟨 | Stack length is 199 steps in the text, 99 in the diagram | Keep MIDI-cued shows under step 100 |
| 🟨 | CLEAR press counts differ between pages | Use the counts in the table above |

Compare the SmartFade with other small desks in the [Desk Specs](../../console-guide/desks/) guide.
