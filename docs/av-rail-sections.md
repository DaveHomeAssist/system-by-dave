# AV console section controls

Operators need to keep the current department and common tools within reach on a short screen. The shared Rail and All apps dialog render separate lists from the registry. Each section starts expanded. Press its heading to hide just those entries. Press again to reopen. Customize offers Collapse all and Expand all. Search, Workspace and navigation controls stay outside the sections.

## Scope and acceptance

- Keep Featured, Departments, Show tools, Reference and Learn in their existing order. Include Pinned when present and the dialog's Recent and Other apps groups. Match common sections by stable ID across both surfaces.
- Keep a visible toggle on the 56 px Rail and in Focus mode even when long labels are hidden. Use native keyboard controls, expose expansion state and identify a collapsed group containing the current application. Hidden links must leave the tab order.
- Save collapsed IDs locally under `sbd.rail.sections.v1`. Missing or malformed data starts expanded. If saving fails, keep the session choice. Restore defaults expands all sections. No changes to pins, show files, saved views, routes, or import and export formats are needed for toggling.
- Verify independent toggles, bulk actions, app switches, short windows, resize, reload, blocked storage, touch targets and keyboard navigation with the Rail tests and `npm run probe:av-rail-short`. Refresh cached assets with the registry generation.
