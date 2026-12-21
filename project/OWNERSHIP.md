# GUI Layout Fixes

This track owns the responsive Projctl simulation prototype, its local source,
and its browser verification evidence. The controller track owns equipment
integration and the live controller implementation.

## Required behavior

- Keep the Simulation label visible and hardware telemetry explicitly Unknown.
- Preserve the shared desktop and phone implementation.
- Preserve input and power confirmations, duplicate-click protection,
  Stop lens and Escape cancellation, and Show Lock simulation.
- Keep equipment networking and live deployment outside this prototype.
- Hand design findings to the controller owner for consideration.

## Entry points

- Preview: [index.html](index.html)
- Shared behavior: [gui.js](gui.js)
- Responsive styles: [gui.css](gui.css)
- Tokens: [tokens.css](tokens.css)
- Desktop canvas: [Main.dc.html](Main.dc.html)
- Phone canvas: [Phone.dc.html](Phone.dc.html)
- Browser verification: [verify-gui.cjs](../verify-gui.cjs)
- Evidence: [report.json](../evidence/report.json)

## Verified baseline

Chromium 153.0.8010.12 ran on Dominic on 2026-11-13. The saved report records
88 views, zero failed views, zero JavaScript errors, and passing interaction
checks. Desktop and phone screenshots are retained in the evidence folder.
This ownership update preserves that implementation and does not represent a
new browser run.

## Remaining limits

The previously published Claude artifact has not been updated. Its publishing
tool is unavailable in this session. Local canvas wrappers need that host's
support runtime; index.html is the standalone preview entry point.

Source and evidence are stored in the folder the app made for this session.
Deleting this session also deletes that folder. A durable project folder has
not been selected. The local preview server is temporary.

Preset and theme persistence passed reload checks in the test browser.
It is browser-origin storage, not a durable backup or cross-device sync.
The storage helper currently suppresses write errors, so a storage denial or
quota failure can leave a preset only in memory while the UI reports it saved.
Storage-denial behavior remains an open prototype issue.

## Design handoff

The controller owner should independently assess these findings in the real
controller: keep Stop reachable on small screens, guard repeated confirmation
clicks, preserve the confirmed input until a change succeeds, prevent preset
cards from overlapping navigation in short landscape viewports, size timer
readouts by available width, and test selected-control hover contrast in both
themes. The prototype's browser results apply only to this simulation.
