# Video Engineering Daily

The public calendar archive lives at https://systembydave.com/demos/engineering-daily/ alongside AV by Dave's concept demos. It contains sourced lessons, diagrams, downloadable story cards and an educational Signal lab. It has no device control or equipment inventory integration.

The maintained standalone archive remains the authoring source. Export an updated, fully verified archive with `node scripts/sync_engineering_daily.cjs <archive-path>`. This validates all matching SVG and 1080 by 1920 PNG assets, copies them, adds public metadata and deterministic return links, and records exact content hashes in `release.json`. Each published release is a versioned snapshot. The existing daily task refreshes it automatically through the reviewed repository release process after authoring and complete archive/card verification.

Daily publication reconciles missing dates and chronological edition numbers before authoring, reuses an existing edition or release PR on retries, and preserves newer published behavior. Candidate browser checks and required CI must pass before merge. The normal Pages workflow verifies the merged site before deployment. After deployment, the task verifies the live manifest, archive, every story asset and browser journeys against the candidate. Failed or unavailable gates stop a completion claim and preserve recoverable work. Local authoring success alone is not publication success.

UX fixes from the October 28 audit: a filtered selection notice with explicit reveal; a default Summary combining the fact, context and practical check; model condition and illustrated output beside lab controls. Existing detail URLs, calendar selection and lab scenario links remain supported.

Acceptance: desktop and phone journeys, both themes, complete single-column edition text and keyboard-operated comparison, retained query before reveal, matching lab output, no page overflow, unchanged edition data and card bytes. The full archive/card and Signal lab checks remain required in addition to focused journeys. Chromium emulation is distinct from physical phone and human acceptance.

Public release uses the repository's normal Pages workflow. A local export or a successful push alone does not establish deployment.

The exporter checks the candidate against the published editions before writing any archive or card. An older archive or a reassigned edition date stops the export. New editions must keep prior lesson content and story-card hashes, use the next IDs and occupy unused dates. The previously current lesson can become archived. A correction to the same set of dated editions continues through the existing review procedure.

`node scripts/probe_engineering_daily.cjs` exercises the served archive at five sizes in both themes, including filter recovery, complete Summary pagination, lab feedback, reload, PNG dimensions and return links. Set `BASE_URL` to the release origin for the same live check. The PR and Pages workflows run this gate. Full authoring verifiers additionally cover every edition diagram and every story card before export.

Compatibility: ECP-1.0 revision 1.0, educational presentation consumer. The models remain generic procedural geometry in arbitrary illustrative units, with no shared catalog schema, physical equipment claim or control interface added. The embedded Three.js version is r184; existing context loss fallback and page lifecycle cleanup are retained.

Persistent controls retain at least 44 by 44 CSS pixels. Narrow or short calendars page dates rather than squeezing a month into undersized targets. Short readers share a compact detail/pagination row; short lab panels page controls and guide text. Category filtering remains reachable through the compact Filter dialog outside the lab. Date, control and guide page state follows existing URL navigation. The browser probe checks target dimensions and complete date/control/guide coverage.

The parent demos hub uses the existing public subject reader for Daily, Frame sync, Troubleshoot and About. It shares the archive's theme preference and keeps every existing paragraph, reference and demo destination. `node scripts/probe_engineering_entry.cjs` checks six sizes in both themes, all four panels and every content page, keyboard tabs, contrast, target sizes and the actual archive entry and return journey. It runs beside the archive probe in both PR and Pages gates.

## AV by Dave Blog

The blog gives AV by Dave readers the same edition library, calendar, diagrams and Signal lab at https://avbydave.com/blog/. Pages stages this view from the verified daily snapshot, so the existing authoring command and schedule feed both addresses. Edition data and card bytes are shared. The existing System by Dave archive continues to serve old edition links. Acceptance checks both routes, archive and asset parity, and the standard responsive reader checks.

Start regular editions by finding a sourced fact an existing Signal Lab model or AV by Dave demo can show. Reuse its geometry, camera, playback and controls. Add only the settings and readouts the lesson needs, and share their state between the reader and Signal Lab. Directly in the reader, give the user an input they can change and a readout and visual that respond. Show the initial and corrected conditions on the story card with a practical takeaway. The static illustration uses `body` and `caption`, and an existing `alternateBody` comparison remains supported for older lessons. Verify the actual controls and rendered feedback using the keyboard.

The edition reader presents the initial condition, interactive diagram, field check, source and card in one scrollable column. Legacy section links scroll to the relevant content. Calendar remains the default entry.

The reader selects up to four glossary terms from the title, fact, context and field check for the current edition. The Field Kit and both published archives use the same definitions. The exporter attaches the glossary without changing lesson data or story cards.

### Story card art direction

Before designing a card, compare the last three published cards at phone size.
Write one sentence that names the field symptom, the single change, and the
visible result. Compose around the image that best tells that story. A torn
frame, a trace crossing a limit, or a recognizable piece of gear can carry
the opening. Let the mechanism determine the layout. If two boxed states could
be reused for an unrelated fact by changing the labels, sketch a new composition.

Use existing Equipment Lab, Signal Lab, Field Kit, or other AV by Dave visuals
when they show the mechanism. Check any recognizable hardware against a
manufacturer photo, drawing, or real model before committing to an angle.
Check mating size, alignment, orientation, and seating for both halves of a
connector. If the fit is hard to verify from that angle, reframe or use a clearly
labeled schematic. Set labels, readings, units, plots, and arrows from the
verified lesson data, especially when using generated equipment artwork.
For an interactive reader, show the initial fault on load and let the user
change the relevant setting to see the visual and readout respond.

Open the exported PNG at a width of 320 CSS pixels and read it without the
article. The symptom, change, and result should be clear in that order. The
card and its caption should give the viewer one field check they can repeat.
Save a phone-width preview and the reference used for any critical hardware
fit with the existing release evidence. Revise a confusing composition,
ambiguous measurement, or incorrect fit before publication, even when the
archive, PNG dimensions, and browser checks pass.

[Edition 051's story card](https://avbydave.com/blog/Story%20Cards/Edition%20051.png)
uses a seated LC assembly and a single power scale to explain receiver
overload. Its composition follows that lesson's mechanism.

### Edition 042 Quad Link Lab

The lesson needs a format diagnosis that responds to the four actual inputs in the model. It opens with one connected input at a different frame rate. Each input can use 50p, 59.94p, or 60p, can use either pixel mapping, and can be disconnected. A shared frame timing display and receiver readout identify the differences. The reader and Signal Lab share the input settings and elapsed time through the existing archive route. Existing lab links and playback remain compatible.

The 3D view adds a four-path layout using the Signal Lab equipment, cable, packet, camera, and playback primitives. The receivers and sources are the existing illustrative shapes. No new equipment definition, physical port layout, live device command, or rated latency is introduced under ECP-1.0 revision 1.0. The format check compares rate and pixel mapping with other signal characteristics held constant. See [AJA 12GM Manual v1.16](https://www.aja.com/support/item-download/9586/AJA_12GM_Manual_v1.16.pdf), pages 12 and 15.

Acceptance covers mixed and matched rates, mapping mismatch with matched frame timing, disconnected inputs, restoration across reader and Lab, rendered 3D feedback, keyboard controls, and layout at desktop and phone widths.

### Edition 043 Frame Cadence

The same frame-store scene, camera, and playback controls used for frame synchronization also show rate conversion. The reader and Lab share input rate, conversion mode, and output slot. Start at the repeated picture, step back one slot to see that the picture is unchanged, then turn Frame Rate Off to compare the output. The example uses aligned clocks to illustrate the rate ratio. See [AJA 12GM Manual v1.16, p. 20](https://www.aja.com/support/item-download/9586/AJA_12GM_Manual_v1.16.pdf#page=20).

## Audio, lighting, network and power editions

Use the next eligible daily slots to introduce these four tracks alongside the existing video and signal rotation. The current archive, live calendar and same-day candidate determine the date and edition number. The first 45 public titles were checked on December 6, 2026. Recheck for overlap at authoring time. Keep the existing 8 AM Eastern run, chronological numbering and story-card workflow.

| Track | Field question | Diagram, controls and acceptance | Primary reference |
| --- | --- | --- | --- |
| Audio | Why does a board feed distort at the recorder when the mix sounds clean? | Follow a line output into a switchable mic/line input. Change the input mode at a fixed source level, then compare the recorder input indications. The example must identify which stage overloads. Label any illustrative thresholds and use the source and recorder specifications for an exact limit. Pair with [audio levels and gain structure](https://avbydave.com/field-kit/references/#levels). | [Shure, mic and line levels](https://www.shure.com/en-us/insights/whats-the-difference-between-line-and-mic-levels) |
| Lighting | Will a 16-slot fixture fit at address 497? | In [the fixture address counter](https://avbydave.com/field-kit/power-lighting/#patch), start a fixture with a 16-slot personality at 497. It occupies 497 through 512. Compare a start of 498. The reader and card should show why the second complete footprint needs the next universe under the planner's whole-fixture policy. | [ETC, DMX glossary](https://www.etcconnect.com/WebDocs/Apps/MosaicRecordApp/Content/DMX%20Record%20Help/C-Reference/3.1.0-DMXGlossary.htm) and [Hog 4 fixture patching](https://www.etcconnect.com/webdocs/Controls/HOG/HTML/en/sect-patching_fixtures.htm) |
| Network | Why can a PoE endpoint stay off on a switch with spare ports? | Use [the PoE planner](https://avbydave.com/field-kit/network/#poe). Give the switch 60 W, reserve 40 W for existing loads, and request 25 W on a port rated for 30 W. Show the 5 W switch-budget shortfall. Lower the existing allocation to 30 W and repeat. Distinguish allocated power from measured consumption. | [Cisco, Catalyst configuration guide, power allocation](https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst2960l/software/15-2_7_e/configuration_guide/b_1527e_consolidated_2960l_cg/m_1525e_poe_cg.pdf#page=3) |
| Power | Why do two loads with the same wattage draw different current? | In the [single-phase power calculator](https://avbydave.com/av-calculator.html#powerCard), compare one 600 W device at 120 V with manufacturer power factors of 1.0 and 0.8. The current estimates are 5.00 A and 6.25 A. Show the missing-PF state and keep the display labeled as a planning estimate. | [Schneider Electric, VA and watts](https://blog.se.com/infrastructure-and-grid/power-management-metering-monitoring-power-quality/2015/02/20/watts-vs-va-whats-difference-anyway/) |

Use `Audio`, `Lighting`, `Network` or `Power` as the new edition’s `track` value and supply its `trackShort` display label. Before the local reader check, run `node scripts/sync_engineering_daily.cjs --prepare-tracks authored.html candidate.html` beside the candidate Story Cards. This creates a new candidate with its populated categories and preserves the input. Verify that candidate with the existing authoring checks, then pass it to the normal exporter. The public reader registers each category on its first edition. An undeclared category or a missing story card stops the export before the current cards are replaced.

For each first edition, record its date, reader link, card links and verified deployment in item 41 of the existing AV by Dave roadmap. These briefs have no assigned edition numbers.
