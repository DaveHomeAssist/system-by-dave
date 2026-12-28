# AGENTS.md — System by Dave execution contract

**Task queue:** the shared work queue is [`QUEUE.md`](QUEUE.md) (Matrix SBD 2-week queue).
Claim tasks there per `/home/box/Dave/queues/CLAIM-PROTOCOL.md` before starting work. Each task is also a row in `DB | Agent Work Queue` in Dave's Notion, the one task list for every agent: add, claim and close the row to match, with the date, the result and a commit or PR link.

Read `CLAUDE.md` first for project orientation. This file defines how agents
change, verify, document, and release this repository.

## Workspace contract

Read [ops-hub WORKSPACE_OPERATING_RULES.md](https://github.com/DaveHomeAssist/ops-hub/blob/main/90-governance/WORKSPACE_OPERATING_RULES.md) before project rules, including the triggers and destination in COMMS-1–6.

Delivery: push tested work straight to main when CI is green; leave no pull requests open.

## Instruction precedence

This file does not override platform instructions or an applicable parent
workspace contract. Within this repository, use the following order:

1. Platform, safety, permission and tool constraints
2. Dave’s current explicit task and delivery instructions
3. Binding repository instructions and applicable workspace rules under SCOPE-4/5
4. Project architecture and task-specific documentation
5. Existing implementation as evidence of behavior

If instructions, documentation, generated data, and implementation disagree,
investigate the discrepancy. Do not silently rewrite working behavior merely
to make stale documentation true.

## Golden rules

1. **Use the release authority.** `DaveHomeAssist/system-by-dave` `main` is the
   production source. Reconcile the exact remote commit before editing; use an
   isolated clean worktree when another checkout is dirty, stale, or divergent.
2. **Build for the product.** GitHub Pages and the current static surfaces are
   implementation details, not limits. Use static HTML for simple pages and
   app-grade source, packages, or generated assets when the behavior warrants
   them.
3. **Change canonical sources.** Update registries, generators, application
   source, or managed-release inputs rather than patching their consumers or
   generated artifacts independently.
4. **Preserve public contracts and user data.** Routes, product names, storage
   keys, import/export schemas, offline behavior, and handoff shapes remain
   stable unless the task explicitly changes them. Add migrations and
   compatibility coverage when persistence changes.
5. **Update relevant documentation.** Documentation is relevant when a change
   affects architecture, public behavior or claims, operator workflow,
   verification commands, or release history. Do not create documentation
   churn for implementation details already captured by code and tests.
6. **Deliver by tested fast-forward.** Fetch main, commit the scoped change and run the affected checks. Push a candidate branch under `verify/` to run public contracts. For affected path-specific gates, inspect the workflow triggers. If a required provider-only gate has no candidate trigger, establish a verification trigger before delivery. Dispatch each applicable verification workflow on that branch with `gh workflow run <workflow>.yml --ref <branch>`. For camera-sim, supply `-f base_sha=<fetched-main-SHA>`. The three product verifiers are `camera-sim.yml`, `shader-practice.yml` and `av-workbook.yml`; their path filters identify affected surfaces. Inspect the Actions run ID, head SHA, conclusion and applicable job results for each. Every required check must pass on the candidate commit. Fetch main again. If it advanced, rebase, repeat the checks and use a fresh branch name for an already-published candidate. Verify that main is an ancestor of the tested commit, then use a normal `git push origin HEAD:refs/heads/main` and read back `git ls-remote origin refs/heads/main`. A main update publishes via Pages and needs release authority. Verify the resulting deployment and affected live route. Dave’s delivery path uses no pull requests.

## Product boundaries

- **Cue Sheet** is the System by Dave browser tool at `cue-sheet.html`. Its
  registry id is `cue-sheet`, its persisted browser key is `cueSheet.v1`, and
  its current export schema is `system-by-dave.cue-sheet.v2`.
- **CueForge** is a separate private Electron desktop application in the
  `DaveHomeAssist/cueforge` repository. Do not use CueForge as a name, route
  alias, registry id, schema, probe name, or description for Cue Sheet.
- `cueforge.html` is a noindex product-boundary notice. It must never redirect
  or canonicalize to `cue-sheet.html`.
- **StagePlotter** is the lightweight System by Dave room-layout tool at
  `stage-plot.html`. Its registry id is `stageplotter`; preserve the
  `stage-plot.v1` storage key and the legacy `system-by-dave.plotforge.v1`
  export schema unless a separately tested migration is commissioned.
- **PlotForge** is the separate full lighting-plot application in the
  `DaveHomeAssist/plotforge` repository. `plotforge.html` is its noindex handoff to https://plotforge-landing.vercel.app
  and must not normalize or redirect back to StagePlotter.

## Source-of-truth map

- **Video Engineering Daily:** read [the publishing guide](docs/engineering-daily.md)
  before drafting new editions. Its [story card review](docs/engineering-daily.md#story-card-art-direction)
  applies to scheduled releases and manual edits to edition visuals.
- **AV tool inventory:** `js/sbd-registry.js` owns tool names, routes,
  departments, phases, storage keys, recommendations, aliases, and offline
  assets. Consumers must not maintain competing inventories.
- **Indexable routes:** `scripts/gen_sitemap.py` owns the static route list and
  adds indexable AV routes from the registry. Run it; do not hand-edit
  `sitemap.xml`. The committed file lists routes only (no `<lastmod>`), so it
  regenerates identically on any day; the Pages deploy stamps the published
  copy from git history with `--lastmod`.
- **Public shell and naming:** `docs/public-shell-contract.md` and
  `docs/public-content-contract.md` own navigation behavior, canonical names,
  title families, and checked public counts.
- **AV Workbook:** retained source lives in `apps/av-workbook/`; the package
  build writes its ignored `dist/` for verification only. Public `av-workbook/`
  is a Toolbox redirect; never publish retained source or editor bundles.
- **NoteForge:** synchronize the verified external build with
  `npm run sync:noteforge`; do not hand-edit managed artifact files.
  `.github/workflows/noteforge-sync.yml` does this on NoteForge's release
  dispatch (or `gh workflow run noteforge-sync.yml -f sha=<sha>`), and
  `noteforge-drift.yml` fails nightly when the canonical copy lags NoteForge
  `main`.
- **Throwline catalog:** use `npm run sync:throwline-catalog` and
  `npm run verify:throwline`.
- **Davai bundle:** `build_site.py` generates `systembydave/`; edit the
  generator, run `python3 build_site.py`, and gate with `npm run verify:davai`.
  Do not hand-edit the generated pages.
- **Published Pages site:** `scripts/stage_public_site.mjs` and
 `scripts/pages-publish.filter` choose the files GitHub Pages receives.
 Docs, scripts, reports, plans, tests, and private pages stay in the
 repository and are not copied to the site.
- **Domain sites:** `scripts/domain-sites.json` owns which pages are also
  published on housevideo.app, walk.housevideo.app and avbydave.com, and each
  site's cutover state.
  Those pages link systembydave.com-only destinations absolutely
  (`https://systembydave.com/...`); see `docs/domain-sites.md`. Release gates
  take expected canonical origins and sitemap membership from
  `scripts/domain_sites_lib.js`, never a hard-coded domain.
- **History:** record material behavior, architecture, content, or layout
  changes in `CHANGELOG.md`. Keep feature ledgers out of `CLAUDE.md`.

## HTML and public-shell conventions

- Every user-facing HTML page needs a full `<head>` with title, description,
  canonical URL, theme color, Open Graph metadata, Twitter Card metadata, and
  a page-appropriate Content Security Policy.
- Indexable static routes belong in `STATIC_PAGES` in
  `scripts/gen_sitemap.py`; indexable AV tools belong in the registry. Routes
  intentionally excluded from search need an explicit `noindex` policy (or a
  `robots.txt` Disallow) and must remain out of the sitemap. A page served here
  but owned by another published domain carries that domain's canonical URL
  instead; `npm run verify:indexing` checks every route outside the sitemap.
- `html/sbd-brand.html` is an internal noindex design document, but still needs
  an explicit indexing policy.
- Public navigation must satisfy `docs/public-shell-contract.md`, including a
  deterministic same-origin return and a first-focus skip link.
- External links use `rel="noopener noreferrer"`; use `target="_blank"` only
  when a new tab is intentional.

## CSS, responsive, accessibility, and motion

- Marketing and document-page styles shared across routes belong in
  `css/style.css`. Shared public navigation belongs in
  `css/sbd-public-nav.css`. AV palette authority belongs in
  `css/av-theme.css`; specialist product layout and operational color meaning
  may remain local.
- Static page-specific overrides go in one inline `<style>` block after shared
  styles. App-grade products may use their source-level stylesheet structure.
- Use existing tokens instead of duplicating hard-coded palette values.
- At 680px and below, primary destinations remain directly available; do not
  hide them behind a hamburger-only menu. Persistent controls target at least
  44 by 44 CSS pixels and retain visible focus in every supported theme.
- Use CSS transitions or the Web Animations API for simple motion. Use the
  existing GSAP dependency for coordinated sequences, scroll choreography,
  FLIP layout changes, or runtime playback control—not as a default for one-off
  effects. Prefer the installed package or `js/vendor/gsap.min.js`; do not add
  a new CDN dependency.
- Every nonessential animation must have a complete
  `prefers-reduced-motion` bypass. Animate transform and opacity where
  possible, clean up timelines/listeners, and do not let motion delay
  navigation, capture focus, or compete with CSS transitions on the same
  property.
- 3D viewers (Throwline Stage 3D here, the FMP pages exported from fmp-suite)
  follow the three.js policy in fmp-suite `docs/three-policy.md`: one pinned
  three.js release (r184) per site, render on demand, `pagehide` disposal,
  context-loss and no-WebGL fallbacks, `PCFShadowMap`, and zero `THREE.*`
  console messages. Upgrade Throwline (`scripts/vendor_throwline_three.js`)
  and fmp-suite to the same release in the same cycle.
  `npm run test:throwline-browser` enforces no layout shift, no idle draws, a
  draw budget and no `THREE.*` messages on Stage 3D.

## JavaScript, applications, and persistence

- Static pages may use inline scripts for genuinely page-local behavior.
  Reusable browser behavior belongs in `js/`. App-grade surfaces may use the
  repository's package and build tooling.
- Document content, navigation, safety warnings, and recovery instructions
  remain available without JavaScript. Application-only behavior may require
  JavaScript but must fail clearly rather than render a misleading surface.
- Load shared prerequisites before the code that calls them. In particular,
  load `js/sbd-handoff.js` before a page script that stages or consumes a
  handoff, and load `js/sbd-registry.js` before registry consumers such as
  `js/av-suite-context.js` and `js/sbd-nav.js`.
- Cross-tool handoffs use `js/sbd-handoff.js` (`sbd.handoff.v1`). Stage the
  target tool's own normalized import shape, carry show context, and require
  confirmation before import.
- Persistence changes must normalize invalid values, migrate existing saved
  state, preserve compatible imports/exports, and test reload behavior. Never
  turn an estimate or advisory output into a safety verdict.

## Documentation policy

- `CLAUDE.md` describes stable architecture, boundaries, major systems, and
  pointers. It is not a changelog or complete page inventory.
- `README.md` is the human entry point and must carry current setup, build, and
  deployment instructions.
- Focused behavior belongs in `docs/`; material release history belongs in
  `CHANGELOG.md`; canonical inventories belong in code or generators.
- Update only documentation affected by the change, then read it back with the
  implementation to catch contradictions.

## Session naming

Follow [Status Naming](https://github.com/DaveHomeAssist/skills/blob/master/status-naming.md), the canonical authority for the format, emoji registry, phases, time semantics and exceptions.

`emoji | Project/Category | Phase | Title | MM-DD`, for example `❄️ | Frozen | Build | Projctl PR Merge And Venue Install | 11-12`. Phase is Research, Design, Build, Audit or Scheduled. MM-DD is the session's creation date in America/New_York and never changes; status and traffic lights never go in the title.

Preserve Dave's manual titles and protected or uncertain sessions. Status belongs in the body; status changes do not authorize renames or Notion writes. Local instructions extend this rule only through a named, purposeful exception; they do not maintain a competing format.

## Verification matrix

Run the smallest relevant local set first, then require the complete GitHub
Pages workflow before a production claim.

- **All changes:** `git diff --check` and review the complete diff.
- **Sitemap or public-route changes:** `python3 scripts/gen_sitemap.py`,
  `npm run verify:indexing`, and `python3 scripts/gen_sitemap.py --check`
  (also run on every pull request) to confirm no unexpected generated diff.
- **Public shell or public copy:** `npm run verify:public-navigation` and
  `npm run verify:public-consistency`.
- **AV registry, tools, themes, or offline assets:** `npm run verify:av`; add
  the relevant Gear Reference or browser probe when affected.
- **AV console applications, Throwline or the Frozen reference in `wst/`:**
  `npm run test:frozen-case` (`docs/frozen-case.md`); after deployment, read
  it back with `FROZEN_CASE_BASE=https://avbydave.com`.
- **AV Workbook:** `npm run typecheck:av-workbook`,
  `npm run test:av-workbook`, and `npm run build:av-workbook`.
- **Throwline:** `npm run verify:throwline`.
- **Davai bundle (`build_site.py`, `systembydave/`):** `npm run verify:davai`.
- **FMP Camera Simulator:** `npm run typecheck:camera-sim`, `npm run test:camera-sim`,
  `npm run build:camera-sim`, `npm run test:camera-sim-browser`, and
  `npm run verify:camera-sim-release -- --base origin/main`. Any change to `camera-sim/`
  needs a new entry at the top of `apps/fmp-camera-sim/CHANGELOG.md`; the build embeds its
  version, and the pull-request check fails without it.
- **Camera training links** (Camera Simulator, Shading practice, `shader/index.html`, or an FMP
  export that renames a rig, shader panel or P240 part): `npm run test:camera-training-links`
  (`docs/camera-training-links.md`). A change to `shader/fmp-training.js` (the shared
  `fmpTraining.v1` record) also needs `npm run verify:shader-practice`, both browser probes and a
  simulator rebuild with a release-log entry, since the simulator bundles it.
- **NoteForge artifact:** `npm run verify:noteforge`.
- **Pages published on another domain, `scripts/domain-sites.json`, or the
  publishing scripts:** `npm run verify:domain-sites`.
- **FMP managed release:** `npm run verify:fmp`; after deployment, run the live
  `npm run hygiene:fmp` probe described in `docs/fmp-hygiene-routine.md`.
- **Rendered UI changes:** verify desktop, the 680px breakpoint, and a narrow
  phone; check keyboard order, visible focus, reduced motion, containment,
  touch targets, and unexpected browser-console errors.
- **Persistence changes:** verify migration, save, reload, reset, import, and
  export behavior against existing stored shapes.

## Definition of Done

- [ ] Requested behavior works and affected existing behavior still works.
- [ ] Canonical sources and generated artifacts are synchronized.
- [ ] Relevant source checks, tests, builds, and rendered checks pass.
- [ ] Public metadata, shell, indexing, accessibility, persistence, and motion
      contracts remain satisfied where applicable.
- [ ] Relevant documentation and `CHANGELOG.md` are current without duplicated
      inventories or history.
- [ ] The diff contains no accidental edits, secrets, or unexplained churn.
- [ ] The tested candidate fast-forwards main under golden rule 6. The remote ref, deployment and affected live surface have been verified.

## Next steps projection

Follow workspace NEXT-1 through NEXT-6. Maintain the existing AV board IDs via
[the public-safe projections](docs/next-steps/README.md), using the workspace
governed updater. Product specifications remain authoritative; keep private
board snapshots and evidence out of this repository.
