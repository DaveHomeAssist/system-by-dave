# CLAUDE.md: System by Dave

Orientation for Claude Code sessions working in this repo. Read this file for
context. Read [`AGENTS.md`](./AGENTS.md) for the rules that govern changes.

| Field | Value |
|:--|:--|
| **Project** | System by Dave: personal system and workflow documentation site showcasing Notion skills, agents, widgets, and templates built by Dave Robertson |
| **Domain** | `systembydave.com` |
| **Host** | GitHub Pages, custom domain pinned by `CNAME` |
| **Rulebook** | [`AGENTS.md`](./AGENTS.md) |
| **Tool source of truth** | `js/sbd-registry.js` |
| **Release history** | `CHANGELOG.md` |
| **Decision history** | `docs/decisions/` |

---

## Current production state

> [!IMPORTANT]
> The default branch is production. A merged commit is a live deploy. There is
> no staging environment and no build gate between commit and public traffic.

| Aspect | Reality |
|:--|:--|
| **Deploy trigger** | Push to the default branch, served by GitHub Pages |
| **Domain pin** | `CNAME` file at repo root |
| **Rollback** | Revert the release commit, then bump `SBD_REGISTRY.version` if the change touched cached assets |
| **Offline layer** | `av-suite-worker.js`, registered by `av-suite.html`, caches the suite and all registered tools |
| **Cache invalidation** | Driven by `SBD_REGISTRY.version`. A stale version means field users keep the old build after a fix ships |
| **Generated files** | `sitemap.xml` via `python scripts/gen_sitemap.py`. `robots.txt` stays hand maintained |

The offline layer is the highest risk surface in the repo. A service worker
regression can leave crews running a broken tool version after production is
already fixed. Treat any change to the registry version, the asset manifest, or
the worker as a release event, not a routine edit.

---

## Data classification

Every surface in this repo falls into one of four tiers. The tier decides what
review a change needs.

| Tier | Class | Examples | Rule |
|:--|:--|:--|:--|
| 🟢 **0** | Public content | `index`, `agents`, `skills`, `widgets`, `resume`, `wedding-ops`, brand doc | Ships freely. Standard review checklist applies |
| 🔵 **1** | Local operational | Show profile, gear lists, patch sheets, cue data, timers, calculators | Stays in browser storage. No transmission without a documented data flow review |
| 🟡 **2** | Local sensitive | Crew names, phone numbers, call and release times, client approvers, sign off records, cost and scope impact, venue access notes | Local only. Never logged, never sent to a third party, never captured by analytics |
| 🔴 **3** | Prohibited | Passwords, stream keys, API tokens, card or bank data, government IDs, unredacted client contracts | Do not store, do not accept as a field default, do not include in exports or fixtures |

Tier 2 is not hypothetical. Crew Call, Crew Time Log, Client Signoff, Show
Report, Change Order, Show Advance, and Site Survey routinely hold personally
identifiable and commercially sensitive show data.

Tier 3 has a design consequence worth stating plainly: `stream-plan.html`
tracks **key labels**, not stream keys. Preserve that pattern anywhere a secret
would otherwise be tempting to store.

---

## Stack

- Current public pages are mostly static HTML, and many files are served
  directly.
- Shared styles in `css/style.css`.
- Each page may have an inline `<style>` block for page specific overrides.
- Shared browser helpers live in `js/` when multiple static AV pages need the
  same small behavior.
- App grade surfaces may use frameworks, bundlers, package managers, generated
  assets, or other stronger architecture when the product calls for it. See
  the product first rule in `AGENTS.md`.

### Registry architecture

**`js/sbd-registry.js` is the single source of truth for the AV tools**: names,
routes, departments, phases, storage keys, recommendations, aliases, and the
offline asset manifest.

```mermaid
flowchart LR
    R["js/sbd-registry.js"] --> S["av-suite.html console"]
    R --> N["js/sbd-nav.js"]
    R --> C["js/av-suite-context.js"]
    R --> W["av-suite-worker.js"]
    R --> G["scripts/gen_sitemap.py"]
    G --> X["sitemap.xml"]
    W --> O["Offline cache"]
```

Adding a tool is one registry entry plus a version bump. The full procedure and
script include order live in `AGENTS.md`.

Two supporting modules:

| Module | Role |
|:--|:--|
| `js/sbd-handoff.js` | Staged cross tool show data handoff (`sbd.handoff.v1`). First pair is Crew Call to Crew Time Log |
| `js/av-suite-context.js` | Reads `sbdShow`, `sbdVenue`, `sbdDate`, `sbdOperator` params, fills show metadata, and renders the context dock with readiness, notes, and phase navigation |

`manifest.json` plus per page manifest and apple touch icon links make the AV
Suite installable.

---

## Pages

### Site

| Route | Purpose |
|:--|:--|
| `index.html` | Home |
| `agents.html` | Agents catalog, cards deep linked by id |
| `skills.html` | Skills catalog |
| `widgets.html` | Widget previews as poster cards, not live iframes |
| `resume/index.html` | Public resume |
| `resume/av/index.html` | Public AV resume |
| `wedding-ops.html` | Wedding ops case study |
| `privacy-policy.html` | Privacy policy |
| `404.html`, `500.html` | Error pages with OG and Twitter meta |
| `html/sbd-brand.html` | Internal brand and design reference. Exempt from meta and CSP requirements |

### AV Suite

| Route | Purpose |
|:--|:--|
| `av-suite.html` | AV suite launch hub and console |
| `teleprompter.html` | AV teleprompter |
| `show-timer.html` | AV show timer |
| `cue-sheet.html` | CueForge cue sheet and run of show control |
| `cueforge.html` | CueForge route alias |
| `playback-check.html` | Media playback checklist |
| `stream-plan.html` | Stream plan |
| `record-log.html` | Record log |
| `power-plan.html` | Power plan |
| `audio-patch.html` | Audio patch sheet |
| `line-check.html` | Line check tracker |
| `room-check.html` | Room readiness check |
| `breakout-room-matrix.html` | Breakout room matrix |
| `speaker-plan.html` | Speaker deployment plan |
| `lighting-patch.html` | Lighting patch sheet |
| `display-plan.html` | Display plan |
| `projection-plan.html` | Projection plan |
| `video-patch.html` | Video patch sheet |
| `network-plan.html` | Network plan |
| `cable-plan.html` | Cable plan |
| `rf-coordination.html` | RF coordination sheet |
| `site-survey.html` | Site survey |
| `gear-prep.html` | Gear prep checklist |
| `gear-reference.html` | Offline gear field reference, rendered from `data/gear/` |
| `truck-pack.html` | Truck pack plan |
| `load-in-plan.html` | Load in plan |
| `strike-plan.html` | Strike plan |
| `show-advance.html` | Show advance tracker |
| `crew-call.html` | Crew call sheet |
| `crew-time-log.html` | Crew time log |
| `signal-flow.html` | Signal flow planner |
| `input-list.html` | Input list and patch sheet |
| `stage-plot.html` | PlotForge stage plot |
| `plotforge.html` | PlotForge route alias |
| `show-board.html` | Live breakout room turn and readiness board |
| `show-handoff.html` | Show handoff builder |
| `show-report.html` | Show report |
| `show-task-board.html` | Show day task board |
| `change-order.html` | Change order log |
| `client-signoff.html` | Client sign off tracker |
| `camera-shot-list.html` | Camera shot list |
| `comms-check.html` | Comms check |
| `av-calculator.html` | AV calculator |
| `pixelforge/` | PixelForge editor for AV graphics and show image fixes |

### Other apps and labs

| Route | Purpose |
|:--|:--|
| `depotops/index.html` | Local first home project shopping, inventory, and tool tracking |
| `ontrack.html` | OnTrack DJ set intelligence: library, sets, debrief notes |
| `remote-desktop.html` | Serverless WebRTC remote desktop. Reference build of `remote-desktop-spec-v2-2026-07-11.md` |

> [!NOTE]
> **Open reconciliation item.** Historical release notes reference a
> `tools.html` Labs listing that does not appear in this inventory. Confirm
> whether `tools.html` exists, then either add it to this table or correct the
> stale reference. The registry, this table, and the sitemap must agree.

Most AV tools share a common feature envelope: copyable summaries, print
output, JSON import and export, CSV export, status tracking, and gap warnings.
Per tool field inventories belong in `docs/av-tools.md`, not in this file.

---

## Definition of material change

A change is **material** when it touches any of the following. Material changes
carry extra requirements in `AGENTS.md`.

| # | Trigger |
|:--|:--|
| 1 | Add, remove, or rename an AV tool |
| 2 | Change a route, alias, or nav placement |
| 3 | Change a `localStorage` key or stored schema shape |
| 4 | Change the offline asset manifest, `SBD_REGISTRY.version`, or `av-suite-worker.js` |
| 5 | Add an external origin: script, font, image host, API, CDN, or embed |
| 6 | Add or widen a browser permission: display capture, camera, microphone, clipboard, persistent storage, notifications |
| 7 | Add or change a user data flow: import, export, transmission, or handoff payload |
| 8 | Change phase recommendations, department mapping, or handoff pairs |
| 9 | Change a `Content-Security-Policy` |
| 10 | Add a runtime dependency or build step |

Everything else is routine. Copy edits, styling within existing tokens, and
content updates need only the standard checklist.

---

## Architecture decisions

Rationale belongs in ADRs, not in this file. Expected set:

| ADR | Subject |
|:--|:--|
| `docs/decisions/001-av-registry-source-of-truth.md` | Why one registry owns tool identity, routing, storage keys, and offline assets |
| `docs/decisions/002-local-first-show-data.md` | Why show data stays in the browser and what that costs |
| `docs/decisions/003-offline-cache-strategy.md` | Service worker scope, versioning, and update behavior |
| `docs/decisions/004-remote-desktop-security-model.md` | Serverless signaling, SAS peer authentication, consent scoping, threat model |

Write a new ADR when a decision changes the shape of the system rather than the
content of a page.

---

## Recent work

Current operating state only. Keep this section to roughly the last ten
material changes. Durable history lives in `CHANGELOG.md`.

1. **Add Remote Desktop reference build.** `remote-desktop.html` plus
   `remote-desktop-spec-v2-2026-07-11.md`: role picker, manual copy paste
   signaling, `getDisplayMedia` screen view, capability scoped consent, a
   verbal Short Authentication String bound to both DTLS fingerprints, a sticky
   sharing banner with one click kill switch, a chunked and hashed file
   transfer channel with no auto run, and a normalized input event protocol
   visualized host side.
2. **Promote the registry to single source of truth.** `js/sbd-registry.js` now
   owns names, routes, departments, phases, storage keys, recommendations,
   aliases, and the offline asset manifest, consumed by the suite console,
   nav, context helper, worker, and sitemap generator.
3. **Ship the AV Suite console.** `av-suite.html` gained show profile fields,
   phase recommendations, search, phase and department filters, cross tool
   readiness, readiness notes, an operator review queue, pinned and recent
   tools, saved data badges and scan, phase gate list with copy, skipped
   recommendation confirmation, bulk ready actions preserving Issue and Skipped
   exceptions, context handoff links, phase handoff copy with a decision
   matrix, a Quick Switcher palette, return context hydration, suite JSON
   import and export, show package backup, and offline cache controls.
4. **Add the shared context dock.** `js/av-suite-context.js` reads show context
   params, fills metadata fields, and renders readiness, notes, compact mode,
   and previous and next phase links.
5. **Add staged cross tool handoff.** `js/sbd-handoff.js` (`sbd.handoff.v1`),
   first pair Crew Call to Crew Time Log, imported behind a confirm prompt.
6. **Expand the teleprompter.** Reader typography and color controls, custom
   swatches, saved looks, script tags, pinned and sorted saved scripts, script
   templates, show package, remote and rundown controls, compact toolbar mode
   with the `A` shortcut, the `0` reset view shortcut, and a remembered
   controls mode with a restore button.
7. **Roll CueForge and PlotForge into the suite.** `cueforge.html` and
   `plotforge.html` act as context preserving route aliases.
8. **Add the authored gear reference.** `gear-reference.html` renders per
   device field sheets from `data/gear/` with local SVG schematics,
   procedures, consumables, intake checks, sources, and per claim confidence.
9. **Add the show board.** `show-board.html` is the timeline first breakout
   room operations board with turn and pinch pressure, daily room checks,
   issue tracking, sign text import, rolling snapshots, JSON recovery, stale
   tab protection, and offline support.
10. **Housekeeping.** Removed the dead subscribe CTA from the homepage,
    replaced live widget iframes with poster cards, kept mobile nav primary
    links visible at 680px, deep linked agent cards, and added OG and Twitter
    meta to `404.html` and `500.html`.

---

## Conventions

See [`AGENTS.md`](./AGENTS.md) for instruction precedence, coding conventions,
security and accessibility baselines, storage policy, release controls, and the
review checklist.