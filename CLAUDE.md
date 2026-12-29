# CLAUDE.md: System by Dave

**Task queue:** the shared work queue is [`QUEUE.md`](QUEUE.md) (Matrix SBD 2-week queue). Each task is also a row in `DB | Agent Work Queue` in Dave's Notion, the one task list for every agent: add, claim and close the row to match, with the date, the result and a commit or PR link.
Claim tasks there per `/home/box/Dave/queues/CLAIM-PROTOCOL.md` before starting work.

Project orientation for coding sessions in this repository. Read this file to
understand the product and architecture, then read `AGENTS.md` for the execution
contract.

## Project

**System by Dave** is Dave Robertson's public portfolio and operating-system
site for AV workflows, Notion systems, agents, utilities, and product
handoffs.

- Production: [systembydave.com](https://systembydave.com)
- Repository: `DaveHomeAssist/system-by-dave`
- Hosting: GitHub Pages from `main`, with `CNAME` preserving the custom domain.
 The Pages workflow publishes site content (`scripts/stage_public_site.mjs`),
 not the docs, scripts, plans, or private pages that stay in this repository.
  The FMP suite and venue walk are also published from here to housevideo.app
  and walk.housevideo.app (`docs/domain-sites.md`).

**AV by Dave is not built here.** Since 2026-12-15 avbydave.com has its own
repository, [`DaveHomeAssist/avbydave`](https://github.com/DaveHomeAssist/avbydave), with its source, history, checks and
deploys. Make every AV by Dave change there and start with its
[`CLAUDE.md`](https://github.com/DaveHomeAssist/avbydave/blob/main/CLAUDE.md). This repository only publishes the
systembydave.com redirect pages for the old AV addresses.

## Architecture

- The public site is primarily static HTML served directly from the repository
  root. Static pages can stay simple; app-grade surfaces may use framework
  source, package tooling, generated assets, or a stronger architecture when
  the product behavior justifies it.
- `css/style.css` owns the light cream/rust marketing system.
  `css/sbd-public-nav.css` owns shared public-shell navigation, and
  `css/av-theme.css` owns the Warm Paper and Stage Slate AV palettes. Product
  layouts may remain local while consuming those shared contracts.
- `js/sbd-registry.js`, `av-suite-worker.js`, `js/av-suite-context.js`,
  `js/sbd-handoff.js`, `js/sbd-nav.js`, `ProjectorThrow/`, `data/kb/` and
  `data/gear/` are copies that stayed after the split. Checks, the stager and the
  redirect pages here still read some of them. Editing them does not change
  avbydave.com; the live versions are in [avbydave](https://github.com/DaveHomeAssist/avbydave).
- `scripts/gen_sitemap.py` generates `sitemap.xml` from its static-page list
  plus the AV registry. `robots.txt` remains hand-maintained.
- `docs/public-shell-contract.md` defines the required public navigation and
  keyboard escape cues. `docs/public-content-contract.md` defines canonical
  product names, title families, registry-backed counts, and the public-copy
  release gate.
- `scripts/domain-sites.json` lists the pages published on housevideo.app and
  walk.housevideo.app, and the redirect pages kept for avbydave.com.
  `scripts/stage_domain_sites.mjs` stages and checks those sites, and the Pages
  workflow pushes them to their own repositories with per-repository deploy keys.
- GSAP is available through the package dependencies and the vendored browser
  build. Its use is governed by the motion policy in `AGENTS.md`.
- three.js is pinned to one release (r184) across Throwline and the FMP pages;
  the version and viewer-lifecycle policy lives in fmp-suite
  `docs/three-policy.md` and is summarized in `AGENTS.md`.

## Repository map

- `index.html`, `tools.html`, and root HTML files: public directories, case
  studies, and operator tools
- `css/`: shared visual, navigation, theme, and responsive-table contracts
- `apps/shared/projector-control/`: projector drivers, control engine and operator panel (its
  `README.md`). `apps/projctl/` carries generated copies: edit the component, then run
  `node scripts/sync_projector_control.mjs`
- `apps/av-workbook/`: React/TypeScript source for AV Workbook
- `av-workbook/`: noindex redirect to Toolbox; no editor artifact
- `apps/fmp-camera-sim/`: React/TypeScript/Three.js source for the FMP Camera
  Simulator; `camera-sim/` is its generated artifact (published on housevideo.app)
- `depotops/`, `noteforge/`: product-specific public surfaces;
  NoteForge is a managed release artifact synchronized from its own repository
- `data/`: authored product data
- `docs/`: public contracts, product boundaries, audits, and focused plans
- `scripts/`: generators, release syncs, source verifiers, and browser probes
- `.github/workflows/deploy-pages.yml`: full verification and Pages deployment
- `.github/workflows/noteforge-sync.yml` and `noteforge-drift.yml`: NoteForge
  canonical release sync (on NoteForge's `noteforge-release` dispatch) and the
  nightly drift check against NoteForge `main`
- `CHANGELOG.md`: implementation and release history

## Major systems

### Public shell and content

All public surfaces must preserve the home, parent, current-location, return,
and keyboard-focus behavior in the public shell contract. Public names, counts,
metadata, and title families are release-gated by the public content contract.

### AV by Dave

Moved to [`DaveHomeAssist/avbydave`](https://github.com/DaveHomeAssist/avbydave) on 2026-12-15: the home page, the `/av/`
console and its department packs, the show tools, Throwline, Equipment Lab, Learn,
the Field Kit and Rehearsal Capture. The AV documents under `docs/` here are kept as
history. The maintained ones are in
[avbydave `docs/`](https://github.com/DaveHomeAssist/avbydave/tree/main/docs), including the
[console shell](https://github.com/DaveHomeAssist/avbydave/blob/main/docs/av-suite-shell.md) and the
[governing roadmap](https://github.com/DaveHomeAssist/avbydave/blob/main/docs/roadmap.md).

### Cross-tool state

Persistent storage and exported schemas are public interfaces;
changes require compatibility and migration coverage. On housevideo.app,
`shader/fmp-training.js` keeps FMP camera-training progress shared by Shading
practice and the Camera Simulator under `fmpTraining.v1`
(`docs/camera-training-links.md`).

### Built and managed products

AV Workbook source is retained in `apps/av-workbook/` and builds into its ignored
`dist/` for verification. Neither source nor editor bundles are published.
`av-workbook.html` and `av-workbook/` return directly to Toolbox without touching saved data.
The FMP Camera Simulator is edited in `apps/fmp-camera-sim/` and built into
`camera-sim/` (plus its standalone offline HTML) with `npm run build:camera-sim`;
it sits beside `/shader/` rather than in the managed `fmp/` export. Its release log,
`apps/fmp-camera-sim/CHANGELOG.md`, supplies the version the build embeds, and every
change to `camera-sim/` needs a new entry there.
NoteForge is built in its own repository and synchronized through
`scripts/sync_noteforge_release.js`; do not hand-edit its managed artifact.

## Important boundaries and exceptions

- **Cue Sheet** and **StagePlotter** are avbydave.com browser tools and are edited in
  avbydave.
- **CueForge** is a separate private Electron application in
  `DaveHomeAssist/cueforge`. `cueforge.html` is a noindex boundary notice and
  must not redirect or canonicalize to Cue Sheet.
- **PlotForge** is the separate full lighting-plot application in
  `DaveHomeAssist/plotforge` and must not alias StagePlotter.
- `html/sbd-brand.html` is an internal, noindex design reference rather than a
  public product page.

## Current architectural state

- Public navigation and public content contracts are active release gates.
- Cue Sheet and CueForge are separate products, with the boundary enforced in
  copy, routing, registry data, and verification.
- Recent feature details and historical capability inventories belong in
  `CHANGELOG.md`, focused product docs, and tests rather than here.

## Where to look next

- Public navigation behavior: `docs/public-shell-contract.md`
- Public naming and metadata: `docs/public-content-contract.md`
- Anything on avbydave.com: [avbydave `CLAUDE.md`](https://github.com/DaveHomeAssist/avbydave/blob/main/CLAUDE.md)
- FMP Camera Simulator architecture, evidence and gates: `docs/fmp-camera-simulator.md`; what
  happened to each finding of the September 2026 audits: `docs/fmp-camera-simulator-audit-2026-09.md`
- Camera Shading Practice console and its state contract: `docs/shader-practice.md`
- Links between the camera training tools and the FMP explorers: `docs/camera-training-links.md`
- Sitemap membership: `scripts/gen_sitemap.py`
- Verification commands: `package.json` and `AGENTS.md`
- Other domains (housevideo.app, walk.housevideo.app) and cutover: `docs/domain-sites.md`
- FMP release and hygiene: `docs/fmp-public-release.md` and
  `docs/fmp-hygiene-routine.md`
- Deployment gates: `.github/workflows/deploy-pages.yml`
- Recent changes: `CHANGELOG.md`

Startup sequence:

`CLAUDE.md` → `AGENTS.md` → task-relevant contract/source/tests → implement →
verify → update relevant documentation → merge when green → release and read back

Follow the tested direct fast-forward procedure in `AGENTS.md` golden rule 6. Confirm publication authority and verify the resulting deployment.
