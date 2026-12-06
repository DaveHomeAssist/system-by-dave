# Equipment Lab module brief

The standalone and console libraries open a shared equipment class guide. Its five field references are maintained in the source Equipment Lab release. The consumer pins only `release/equipment-classes.v1.json` in `apps/equipment-lab/classes/source.json` so updating this guide preserves host model packages. Refresh the class file and pin together, then run `npm run verify:equipment-lab`.

Decision: Option A approved by Dave on 26 October 2026.
Contract: ECP-1.0 revision 1.0.

## December 6 package provenance

The deployed 262-file package can be reproduced from [the host manifest](https://github.com/DaveHomeAssist/system-by-dave/blob/5bed2e8a38723142d412f66391d544a92c2dcb9e/equipment-lab/data/manifest.json). Comparison with [the original 100-file owner manifest](https://github.com/DaveHomeAssist/equipment-lab/blob/7c81bb60335e68ff4d767093a34de32919a21601/release/manifest.json) finds 99 identical files, a changed catalog and 162 host additions. The consumer receipt records both revisions and both SHA-256 hashes. The host’s 46 inventory IDs remain the lookup keys. New upstream imports still require an explicit migration before removing a listed file.

Run `npm run verify:equipment-lab` to verify every listed byte and the receipt comparison. For this exact historical host manifest, `node scripts/equipment_lab_release.mjs --reconcile-host-receipt` reproduces the receipt from the checked owner fixture. The operator catalog at `/equipment-lab/runtime/catalog.json` and the in-console download contain the same 46 records. The five public inspection packages preserve 559 component IDs, 373 texture records and all original geometry. Previously installed viewers retain access to their archived files.

The staging name check permits historical Equipment Lab identifiers only when both the relative file path and the complete SHA-256 digest match the pinned 262-file host release. It also checks binary filenames. Twelve source JSON files still contain historical identifiers: the root catalog and manifest, and the definition and manifest pairs for F01–F04 and the camera rig. Duplicating, renaming or editing one of those files removes its exception. This bounds the compatibility surface while the owner source is recovered.

To regenerate the five affected packages, recover the generator sources recorded in the package manifests under `gen-F/` and `gen-R/`. Compare each file to the SHA-256 recorded in its original manifest before rebuilding through Equipment Lab. Preserve the native part IDs, rig inventory lookups, texture evidence and manufacturer qualifications. Verify the owner release and host receipt, then run both catalog exports, the model inspector checks and the installed offline upgrade before retiring an archived path.

## Problem and outcome

The confirmed 43 equipment and accessory entries are spread between Ion,
FMP and NNC. Operators need one searchable library and reusable model packages.
Equipment Lab becomes the model catalog owner and the home for adopted packages.
A standalone route at https://avbydave.com/equipment-lab/ and individual native
AV workspace panels use the same application implementation and release.

## Delivery phases

1. Establish the private shared repository, register all 43 entries, preserve
   source provenance and explicit native IDs, and record per-entry migration state.
2. Publish Library, Model Inspector, Practice and Reference as native panels.
   Load the Cartoni Maxima 30 GLB package through the AV consumer. Keep existing
   viewers reachable for entries whose native adapters have not migrated.
3. Extract the remaining procedural factories in family-sized increments,
   reconcile the unpublished NNC branch, adapt renderer differences and replace
   legacy publishers with deterministic shared-package exports. Preserve old routes.
4. Qualify each representation separately against the accepted reference checklist.

The first release completes phases 1 and 2. Phases 3 and 4 remain explicit work.

## Flow

Find equipment by name or family, select a model, inspect its controls and sources,
open the existing practice where supported, and download a qualified package.
Selection is inert. Changing equipment does not operate hardware or change a show.
The Cartoni inspector works without embedding an entire external application.
The reference and component list remain available when WebGL is unavailable.

## Boundaries

Preserve all existing semantic control IDs, routes, stored state and unknown fields.
The Panasonic body stays generic. The exact photographed Fujinon suffix stays unknown.
Do not turn 43 logical entries into 43 standalone GLBs or imply all are qualified.
NNC material on its unmerged working branch is a preserved migration input, not
an approved replacement for a released consumer. Original source history remains.
No operational records, hardware APIs, accounts, billing or new backend are added.

## Data and release

The shared catalog wraps native identity with the confirmed inventory row ID,
source revision, geometry/catalog paths, legacy viewer and migration status.
The Cartoni package preserves its original GLB, semantic JSON and ten head IDs.
The host imports only allowlisted public files from a clean committed source and
records hashes plus the exact shared-repository revision. It serves those files
on its own origin, without runtime access to the private source repository.
Application selection is transient URL state. Existing save keys remain untouched.

## Risks and acceptance

Reconcile Ion r180 and AV/FMP r184 at the actual GLB consumer; importing must
preserve materials, labels, scale, orientation and all ten control identities.
Verify exactly 43 unique inventory entries, provenance hashes, valid package
references, no private paths in the public release and unchanged GLB bytes.
Verify native AV chooser availability, standalone deep links, keyboard selection,
light/dark, phone/desktop/ultrawide containment, WebGL fallback, disposal and errors.
Check source, CI, merge, deployment and live behavior separately. Physical accuracy
and real-device acceptance remain separate evidence.

## Rollback

Revert the host integration commit to restore the prior AV build. The new module
is additive; existing URLs and source repositories remain available. Pin the last
valid shared release rather than replacing an invalid package or remapping IDs.

## Design coordination

Dave reported concurrent Claude work on a splash page and model menu prototype
on 26 October 2026. That scratchpad design remains owned by Claude. This slice
owns the shared catalog, model packages, native panel interfaces and delivery.
The functional library is an integration surface for the approved design; no
claim of splash-design acceptance is made.

## Splash and menu integration contract

The catalog is served at `/equipment-lab/data/catalog.json` and uses
`inventoryId` for stable selection. The native panel uses `choose(entry)` to
show the inspector and preserves `equipment` and `component` in the URL.
The source interface is `apps/equipment-lab/src/pack.tsx`; the standalone shell
is `apps/equipment-lab/src/App.tsx`. Model loading and control picking remain
in `Viewer.tsx`. Keep the ten head control IDs unchanged.

Cards may add genuine model renders when available. A catalog row is not proof
of a rendered preview or known part count. Preserve explicit pending states.
Claude's prototype can replace the functional Library presentation without
changing the shared model package, native panel IDs or saved AV arrangements.

## Splash library

The standalone route without an `equipment` parameter opens a splash library:
a discipline rail, collection filters, search and a card grid of every catalog
entry, with a sheet for the selected entry. Every link that names `equipment`
opens the existing workspace unchanged, so deep links, native AV panels, saved
arrangements and the ten head control IDs are untouched. The title links back
to the library from the workspace.

The sheet opens the Equipment Lab 3D inspector for entries whose representation
is a GLB, and the existing viewer for everything else, with the workspace
reference as a secondary link. Disciplines, previews and the reference flag are
host presentation data in `apps/equipment-lab/src/splash.ts` because the shared
catalog does not carry them. Practice and generic flags and assembly grouping
derive from catalog role, geometry confidence and viewer link.

Previews in `/equipment-lab/previews/` are renders of approximate models, or crops of those renders, listed
with source revision and hash in its `manifest.json`. I01 and I02 use host stand-ins on the paper stage, because those entries have no model render. R01–R13 each crop a different part of the shared rig render. The Godox TL60 preview is that same render turned and framed so the tube fills the card. C01 and C03–C07 keep their existing camera previews. The sixteen NNC renders were regenerated from approved No Nonsense source
`3cfdc6e1c76872336cc217237e29834af834e342` on 6 November 2026, on the
light Equipment Lab stage. The manifest records each source file hash. The camera bench captures are
cropped from viewer screenshots and still show a viewer label.

Not yet built: the in-workspace Library presentation, a jump palette and
recently opened entries. Dave reviewed the preview and approved its release on
2 November 2026.

## Release 1.1.0 and the projector package

Dave asked on 9 November 2026 for a Barco 4K22 in the library and on 12 November
to show it on avbydave.com. The shared repository registered it as P01 Barco
UDM-4K22 in release 1.1.0. [Its brief](https://github.com/DaveHomeAssist/equipment-lab/blob/main/docs/BARCO_UDM_4K22.md)
owns the model's scope, sources and open decisions. This section covers the host.

The inspector had been written for one package: its path, asset ID, ten head
IDs, view presets, orbit limits and copy were fixed to C02, and the import
accepted exactly 43 entries. Any catalog entry whose representation is a GLB now
opens in the same inspector.

- **Import.** `scripts/equipment_lab_release.mjs` accepts release 1.1.0: the
  43-entry family plus the additions that release names, here P01. It also
  checks that every native package in the catalog is allowlisted and agrees with
  its own manifest. A release the script does not name is still refused.
- **Package registry.** `apps/equipment-lab/src/model.ts` holds, per package,
  the item list, the default item, the view presets and the orbit limits. The
  item list is bundled so it survives a missing WebGL context or package. The
  path and manifest name come from the catalog row.
- **Viewer.** One mount serves one package. Each package gets the same manifest,
  hash, frame, ID and label checks. P01 has six views, including the connector
  side and a top view.
- **Panels.** The inspector lists P01's 26 parts by assembly and says what
  supports where each is drawn. Practice states that P01 has no practice mode
  and shows the operating note for the selected part. Reference shows scope,
  downloads, Barco's documents and what is not established.
- **Splash.** P01 sits under Video and projection with the preview from its
  package. That tab was Video & PTZ until 12 November 2026, when Dave asked for
  the rename. Counts derive from the catalog.
- **Offline.** P01's manifest, definition and GLB join the offline set under
  cache generation `v20261112-equipment-lab-projector`.

Unchanged: C02's ten IDs, deep links, copy and behavior, the other 42 entries,
routes and saved arrangements. The discipline label is unchanged; that choice
is open as P01-D4 in the shared brief.

P01 is approximate and not qualified. Barco publishes the body size, the mass
and the face that carries each part; the rest is approximate or assumed, and
the package lists each open question. The page says so on the card, in the
inspector and in Reference.

Rollback: revert the host commit. That restores the 1.0.0 copy, which the
import still recognizes as a previous release.

## Release 1.2.0: two Panasonic projectors and service states

On 13 November 2026 Dave agreed to add the other two projectors in his rig
records, and then wrote: "FOCUS on the 830s lamp access and replacement
mechanisms". The shared repository registered P02 Panasonic PT-DW830 and P03
Panasonic PT-RZ970 in release 1.2.0. Their briefs,
[P02](https://github.com/DaveHomeAssist/equipment-lab/blob/main/docs/PANASONIC_PT_DW830.md)
and [P03](https://github.com/DaveHomeAssist/equipment-lab/blob/main/docs/PANASONIC_PT_RZ970.md),
own each model's scope, sources and open decisions. This section covers the host.

P02 is the first package whose parts move. Its definition carries four joints,
five states and two procedures. Its GLB is exported closed, and a node moves
with a joint when its extras name it. The host needed one new capability for
that. P03 and the two older packages use none of it.

- **Import.** `scripts/equipment_lab_release.mjs` names release 1.2.0 and the
  three entries it adds. A release the script does not name is still refused.
- **Package registry.** A package may carry joints, states, procedures and the
  view a bare link opens on. P02 opens on the lamp unit cover, seen from the
  rear. P03 opens on the control panel.
- **Viewer.** For a package with joints the viewer keeps each tagged node's
  exported transform. For a state it turns hinge nodes about the joint's axis
  through its pivot and slides the others along theirs. A joint that moves no
  node, or a node that names an unknown joint, refuses the package like any
  other invalid one. The camera goes first, to the view the state names, framed
  on the parts as they will stand; the parts then move over 450 ms. With
  reduced motion, or in a hidden tab, the state applies at once. Nothing draws
  after a move ends.
- **State row.** A package with states gets a row of state buttons under the
  view buttons, and the pressed one is the current state. On a narrow panel the
  row stays on one scrolling line, as the view row does.
- **Selection.** Choosing an item that is hidden while the projector is closed
  opens the state that shows it. Any other item leaves the model as it stands.
  A change of equipment starts at rest. A link may name a state with `state=`;
  the resting state is left out of links.
- **Practice.** For a package with procedures, Practice lists the maker's steps
  in order under its warnings, with the pages they come from and a link to the
  document. Each step has a button that selects its part in its state and
  returns to the inspector. The panel says the steps are a summary, that the
  operating instructions are the reference, and that showing a step sends no
  hardware commands.
- **Framing.** A package with states is framed on the box of its parts as they
  stand, so an open cover costs the picture as little as it can. The other
  packages keep their framing.
- **Splash.** P02 and P03 sit under Video and projection with the previews from
  their packages. Searching for Panasonic now finds three entries: the generic
  camera body and the two projectors.
- **Offline.** Six more files join the offline set under cache generation
  `v20261113-equipment-lab-panasonic`.

Unchanged: C02's ten IDs and P01's 26, their links, copy and framing, the other
42 entries, routes and saved arrangements. A package without states shows no
state row and never moves.

P02 and P03 are approximate and not qualified. Lamp replacement involves heat,
glass and mercury: the steps repeat Panasonic's warnings and its advice to use
a qualified technician. Inside P02's lamp bay, which part is where and which
way it moves are Panasonic's; sizes, depths, the 100 degree opening of the
cover and each travel are approximate or assumed, and each part says so.

Rollback: revert the host commit. That restores the 1.1.0 copy, which the
import still recognizes as a previous release.

### Lamp replacement walkthrough video

On 14 November 2026 Dave asked for his PT-DW830 lamp replacement video on the
830 entry. `equipment-lab/media/pt-dw830-lamp-replacement.mp4` is a silent
1 minute 23 second walkthrough, 1920 × 1080 H.264 with the index at the front,
rendered from P02 on this site. Its ten steps match the package's `lampUnit`
procedure, step for step and part for part, and it opens and closes on
Panasonic's warnings and advice. It is the byte-for-byte copy of Dave's file
(SHA-256 `74fb95c1…c42b5`); `pt-dw830-lamp-replacement.jpg` is its title frame.

- **Where.** Practice shows the video at the top of "Replacing a lamp unit",
  under the source line and above "Before you start". The steps below it are
  its text. Reference lists a download link. The AV console's Equipment Lab
  panels show the same, since `av/` bundles the pack.
- **Loading.** The video loads only when played (`preload="none"`). It shows its
  poster until then.
- **Host media.** The files sit in `equipment-lab/media/`, outside the managed
  `data/` release, so a later shared release neither carries nor removes them.
  `walkthroughs` in the P02 registry entry names them by procedure ID; the
  air filter procedure has none. They move to avbydave.com with the rest of
  `equipment-lab/`, as the previews do.
- **Offline.** The video is not in the offline set: 10.7 MB is too much to
  cache on every device that opens the suite. Offline, Practice keeps its steps
  and the video does not play.
- **Probe.** `test:equipment-lab-browser` checks the video's source, poster,
  loading and download link, and that both files are served.

The headless Chromium the probe uses has no H.264 decoder, so the probe does
not play the video. Chrome, Safari, Edge and Firefox play it.

## Native packages for C01, C03–C07 and I01–I03

On 30 November 2026 the host registered native GLB packages for the camera-rig entries and the three lighting consoles that still opened in the legacy viewer. C02, P01, P02 and P03 are unchanged. The catalog still holds 46 entries: the confirmed 43 plus P01, P02 and P03. Only the representation of C01, C03–C07 and I01–I03 changed. Their viewer links are untouched.

- **Packages.** Each folder under `equipment-lab/data/models/` has a GLB, definition, manifest and preview. The camera packages also keep their evidence stills. Nothing is compressed, and every resource is embedded, matching the loader used by C02 and the projectors.
- **Registry.** `PACKAGES` in `apps/equipment-lab/src/model.ts` names each entry's items, the item a bare link opens on, the orbit limits and the views from the package. The camera entries use part. The consoles use control. C01 opens on the lens housing. C03–C07 are a single part, so selecting that part tints the whole model. I01 opens on Master playback Go (119 controls), I02 on upper row fader 1 (120) and I03 on fader 1 (81). Six rear SmartFade ports are unmodelled and are not in the list.
- **Splash.** C01 and C03–C07 use the preview shipped with each package. The shared camera-rig still remains on disk and is no longer the card image for those entries. I01 and I02 are no longer pending. I03's card uses its package preview.
- **Release pin.** `scripts/equipment_lab_release.mjs --check` still accepts release 1.2.0 and the 43-entry family. The allowlist now includes the nine packages, and `source_provenance.json` records the new manifest hash. The shared-repository commit stays `7c81bb60335e68ff4d767093a34de32919a21601`, because these files were integrated on the host rather than imported from a newer shared release. A later import that drops them will stop and ask for an explicit migration.
- **Offline.** Manifest, definition and GLB for each new package join the offline set under cache generation `v20261201-pr663`.

C01 and C03–C07 are approximate and not qualified. C03–C06 are generic: no device identity is asserted. C07 is drawn with two symmetric long pan bars. Cartoni's standard configuration is one telescopic bar plus a short front handle. I03 keeps the source viewer's 1,027 meshes and 162,546 triangles. The geometry is unchanged pending those decisions.

Rollback: revert the host commit. That restores the procedural representations and the previous offline generation. Saved arrangements are untouched.

## Native packages for F01–F04

On 30 November 2026 the host registered native GLB packages for the four FMP standalone entries. The catalog still holds 46 entries. Only the representation of F01–F04 changed. Their viewer links are untouched. I01–I03 keep the evidence folders that shipped with the camera packages: validator report, roundtrip, geometry and the stills.

- **Packages.** Each folder under `equipment-lab/data/models/` has a GLB, definition, manifest, preview and evidence. Nothing is compressed, and every resource is embedded. Parts the source hides in its default view stay in `native.unmodeled` and out of the selectable list: F02's two signal-path overlays, F03's two path overlays, and F04's seven rear connectors. F04's invisible click areas stay out of the model. F01 and F03 keep the source's unowned body meshes on the body, not as selectable items.
- **Registry.** `PACKAGES` names each entry's items, the item a bare link opens on, the orbit limits and the views from the package. F01, F02 and F04 use control. F03 uses part. F01 opens on CUT (227 controls). F02 opens on the panel chassis (138). F03 opens on the base and pan chassis (22 parts). F04 opens on the joystick (60). Orbit limits follow the same diagonal rule as the camera packages.
- **Splash.** Each card uses the preview shipped with its package, copied unchanged over the previous card image.
- **Release pin.** `scripts/equipment_lab_release.mjs --check` still accepts release 1.2.0 and the 43-entry family. The allowlist now includes the four packages and the Ion evidence. `source_provenance.json` records the new manifest hash. The shared-repository commit stays `7c81bb60335e68ff4d767093a34de32919a21601`, because these files were integrated on the host rather than imported from a newer shared release.
- **Offline.** Manifest, definition and GLB for each new package join the offline set under cache generation `v20261201-pr663`.

F01–F04 are approximate and not qualified. F01's source is in photo units, so its height and depth are not the published figures; the chassis width is fitted to 585.2 mm and nothing is stretched. F01 is 51,122 triangles and 2.96 MB and was not simplified. At 390×844 in headless Chromium on SwiftShader, a cold load reached a ready canvas in 791 ms from navigation and 492 ms after Inspect opened the viewer. The GLB transferred in 17 ms on the local server. Two more cold launches were 611 ms and 722 ms from navigation. F03's presentation yaw is removed so the lens faces +Z.

Rollback: revert the host commit. That restores the procedural representations and the previous offline generation. Saved arrangements are untouched.

## Native package for R01–R13

On 30 November 2026 the host registered one native GLB package for the thirteen FMP rig and fiber entries. The catalog still holds 46 entries. Only the representation of R01–R13 changed. Their viewer links are untouched.

- **Package.** `equipment-lab/data/models/fmp.camerarig.inspection/` has one GLB, definition, manifest, a whole-rig preview, one preview per entry, and the evidence folder (validator report, roundtrip, geometry and stills). Nothing is compressed, and every resource is embedded. The package is 208,834 triangles, 1,609 meshes and 11.63 MB. The Khronos validator reports 0 errors and 0 warnings. 112 parts belong to exactly one of the thirteen rows.
- **Registry.** `PACKAGES` registers R01–R13 against the same package, id `R01-R13`. Only `first` differs. R01 opens on the body (45 parts), R02 on the lens barrel (12), R03 on the viewfinder (12), R04 on the camera fiber converter (10), R05 on the studio converter (15), R06 on the head (6), R07 on the tripod (1), R08 on the focus module (1), R09 on the zoom demand (1), R10 on the twist-focus grip (3), R11 on the pan bars (1), R12 on the camera plate (4) and R13 on the spreader (1). Orbit limits follow the same diagonal rule as the other packages.
- **Highlight.** Selecting a part lights every part whose entry is that row. The body shell and its controls light together. Choosing a part from another row selects that row and keeps the loaded model.
- **Splash.** Each card uses the preview shipped for that entry. The earlier assembly preview is retained in the source snapshot.
- **Release pin.** `scripts/equipment_lab_release.mjs --check` still accepts release 1.2.0 and the 43-entry family. A manifest may list several catalog rows when they share one package. The allowlist includes this package and its evidence. `source_provenance.json` records the new manifest hash. The shared-repository commit stays `7c81bb60335e68ff4d767093a34de32919a21601`, because these files were integrated on the host rather than imported from a newer shared release.
- **Offline.** The manifest, definition and GLB join the offline set under cache generation `v20261201-pr663`.
- **Every width.** The full model loads at desktop and phone widths. It was not simplified, and there is no separate phone shape.

The package is approximate and not qualified. R02 and R04 are modeled larger than the published figures, so their size is not established. R06, R07 and R09–R13 are unidentified models. R08 is identified, and the package notes no published dimensions for it. R05 stands on the floor beside the rig so it can be seen; in use it sits at the far end of the fiber. R01's modeled height includes the deck and rails, so it runs above the published bare-body height. Width and length match within 2%.

At 1440×900 in headless Chromium on SwiftShader, three cold loads of R01 reached a ready canvas in 1705 ms, 693 ms and 648 ms from navigation. The GLB transferred in 35 ms, 35 ms and 34 ms on the local server. At 390×844 the inspector is behind Inspect. Three cold loads reached a ready canvas in 777 ms, 675 ms and 677 ms from navigation, and in 512 ms, 508 ms and 507 ms after Inspect. The GLB transferred in 26 ms, 33 ms and 39 ms. Frame time was sampled with requestAnimationFrame for about 5 s: 2.5 s of orbiting, driven by pointer events on the canvas, then 2.5 s idle. Median was 59.9 FPS and the 5th percentile was 59.5 FPS on each run. The orbit also contained one frame of 1833 ms, 2167 ms and 2117 ms; every other sampled orbit frame was 17 ms. Idle stayed at 17 ms, apart from two 83 ms frames on the first run. The viewer does not draw while idle. No console errors.

Rollback: revert the host commit. That restores the procedural representations and the previous offline generation. Saved arrangements are untouched.

## Small screens

Recorded on 13 November 2026. Two layout defects predated release 1.1.0 and
affected C02 and P01 alike. The page itself did not scroll, so every viewport
check passed.

- **Phone held sideways (844 x 390).** The page chooses the console's phone
  presentation under 500 px tall. At 720 px and wider the shared console
  stylesheet still applied its rule for a switcher inside the view strip
  (`flex-basis:100%`), which in the shell's column claimed the full height. The
  switcher was 272 px tall and the panel body had no height. The shared sheet
  now keeps the phone switcher a bar at any width
  ([console workspace](av-console.md)).
- **320 px wide.** The page's one grid column grew to the width of the four
  switcher labels, 53 px past the screen. It now stays the width of the screen,
  and the header, view strip and switcher fit inside it.

The model inspector lays out by the size of its own panel, through a container
query on the panel. The same inspector is a phone screen on the page, half a
tablet inside the AV console and any cell on a desktop, so the size of the
screen says little about the room it has.

| Panel | Layout |
| --- | --- |
| 420 px tall or more | Heading, picture, view buttons, hint, item list, as before. |
| Under 420 px tall | The hint and the collection line go. The picture keeps a floor of 96 to 120 px. |
| Under 340 px tall and 360 px wide or more | The picture sits beside the item list at the full height of the panel. |
| Under 280 px tall and 320 px wide or more | The same, with a narrower list column so the picture stays at least 180 px wide (since 6 December 2026). |
| Under 480 px wide, and the side column above | The view buttons stay on one scrolling row. |

Whatever still cannot fit scrolls inside the inspector. In the side-by-side
layout the picture stays in place while the list scrolls. The row of view
buttons fades at its trailing edge while more buttons follow, and a focused
button scrolls fully into view. View buttons keep 44 px targets on short
screens, where they were 32 px. Entries without a native model keep their copy
panel.

Measured in emulated Chromium, the same in light and dark and for C02 and P01
unless a row names one:

| Screen | Where | Picture before | Picture now |
| --- | --- | --- | --- |
| 844 x 390 | Page | 760 x 20 | 448 x 194 |
| 844 x 390 | AV console | 385 x 93 | 195 x 212 |
| 320 x 568 | Page | 313 x 45, clipped at the right edge | 260 x 120 |
| 320 x 568 | AV console | 308 x 45, hint over the item list | 308 x 98 |
| 390 x 844 | Page, P01 | 330 x 187 | 330 x 236 |
| 390 x 844 | Page, C02 | 330 x 307 | 330 x 307 |

Unchanged: IDs, deep links, copy, the catalog, the release import and saved
arrangements. Desktop and tablet renderings match the previous build, apart
from P01's view buttons on panels narrower than 480 px. Cache generation is
`v20261113-console-phone-panels`.

Limits: these are emulated sizes, not devices. A phone's own toolbars leave less
height than 390 px; at 844 x 340 the picture is 448 x 144. At 320 x 256 the
header, view strip and switcher leave the panel no room, as before. No physical
phone or WebKit browser was checked.

Rollback: revert the host commit. No data, package or storage changes with it.

### More phones held sideways

Recorded on 6 December 2026. The two sizes above still passed on the live
site that day, for C02, P01, P02 and P03 (32 of 32 states on build `1bb7d2d`).
Measuring eleven more phone sizes found two where the picture fell under
120 px, both fixed in Equipment Lab's own stylesheet with no shared console
rule and no change of behaviour
([pull request 695](https://github.com/DaveHomeAssist/system-by-dave/pull/695)):

- **Narrow, short panel (half of a 740 x 360 screen in the AV console).** Each
  of the console's two panels is 333 px wide there, under the 360 px the
  side-by-side layout asked for, so the inspector stacked and the picture sat
  at its 96 px floor. The side-by-side layout now starts at 320 px wide once
  the panel is under 280 px tall, and the list column narrows (to 140 px at
  the least) so the picture keeps at least 180 px of width.
- **Page under about 580 px wide (568 x 320).** The view strip wrapped onto a
  second row and took 50 px from the panel. On a short screen from 480 px wide
  the strip now stays on one row and the view tabs scroll in the room the
  buttons leave.

| Screen | Where | Picture before | Picture now |
| --- | --- | --- | --- |
| 740 x 360 | AV console | 333 x 96 | 184 x 182 |
| 720 x 360 | AV console | not measured | 183 x 182 |
| 800 x 360 | AV console | 173 x 182 | 184 x 182 |
| 375 x 667 | AV console | 173 x 330 | 184 x 330 |
| 568 x 320 | Page | 295 x 74 | 295 x 124 |
| 480 x 320 | Page | not measured | 230 x 124 |

The probe checks 568 x 360 on the page and 740 x 360 in the console. On the
previous build both fail: the page's panel body is 508 x 114, and the
console's picture is 333 x 96. The page check uses 360 px of height so that it
is about the strip's row and not about the last few pixels at 320 px. Cache
generation is `v20261206-sideways-phones`. Merged as `19de797` and read back
on avbydave.com the same day: the probe passes against the live site.

WebKit: `npm run test:equipment-lab-webkit` opens the page and the console's
inspector in Playwright's WebKit on an emulated iPhone 13 and iPhone SE
(3rd gen), upright and held sideways, for C02 and P02. It applies the layout
checks the Chromium probe uses (`scripts/equipment_lab_layout.mjs`). Its first
run, on 6 December 2026 in WebKit 26.6, passed 20 of 20: the picture rendered,
at 393 x 146 on the page and 184 x 164 in the console on a sideways iPhone 13
(750 x 342). It runs weekly, on demand and on changes to itself
([pull request 697](https://github.com/DaveHomeAssist/system-by-dave/pull/697)),
and is not a pull-request gate. Emulated WebKit is not physical Safari.

Limits, all measured in emulated Chromium:

- The page's header, strip, panel bar and switcher take 196 px, so the picture
  is under 120 px on a screen less than 316 px tall. A 360 px tall phone whose
  browser keeps a toolbar showing can be there: at 800 x 304 the picture is
  422 x 108.
- Inside the console the picture is 325 x 113 at 568 x 320 and 274 x 109 at
  480 x 320. The shell's bars and status footer leave the panel that much;
  the inspector cannot give the picture more than its panel has.
- No physical phone was checked.

## Verification record

The candidate was built and checked on Dominic with Node 24 and Chromium.
The native viewer preserves ten controls and loads all 22 label textures. The
Equipment Lab probe checks 43 entries, model picking, 61 layout cases, WebGL
fallback and three invalid-package cases. The AV shell probe checks all 66
menu choices and existing mixed-panel saves and reloads. Source package hashes
remain unchanged. Publication and live acceptance are separate release gates.

The supplemental consumer check confirms no idle drawing, cleanup and reload
under synthetic page lifecycle events, real WebGL context-loss fallback with
ten retained controls, and a prepared offline reload with all 22 textures.
This does not qualify physical devices or an unprepared first offline visit.
[Pull request 369](https://github.com/DaveHomeAssist/system-by-dave/pull/369)
records host delivery; the shared repository migration record owns subsequent
release evidence and the remaining family work.

Release 1.1.0 was built and checked on 12 November 2026 in a cloud session with
Node 22 and Chromium on SwiftShader, pinned to shared revision
`27561a2bb5a27be756df38315a6389aa2235aa17`. Rebuilding untouched `main` there
reproduced the committed Equipment Lab and suite bundles byte for byte. The
probe checks 44 entries and, for C02 and P01 alike, the deep link, every listed
item, each view, model picking, an unknown-item link, the native AV route, the
splash handoff, the WebGL fallback, a deliberate context loss and four
invalid-package cases. It covers 135 layout cases and logs no error or `THREE.*`
message other than the one line three.js writes for each deliberate loss. C02
keeps ten controls and 22 textures; P01 loads 26 parts and 14 textures. The
suite shell, canvas menu, audio flow, bounded workspace, Throwline and offline
transition probes pass.

A supplemental check of P01 confirms keyboard selection in the part list, a
visible focus ring and 44 px targets on the view buttons, a tap selection under
touch emulation, no idle drawing, and a prepared offline reload inside the suite
with all 26 parts and 14 textures. It also measured two limits that `main`
already has for C02 and that this release leaves alone: in phone landscape
(844 x 390) the console's panel area collapses to about 20 px, and at 320 px
wide the inspector is clipped at the right edge. On a phone held upright P01's
six view buttons take two rows, which leaves its picture 187 px tall at
390 x 844 where C02 has 307. All three were addressed on 13 November 2026;
see Small screens.

P01 opens on the local keypad rather than the body. Selecting the body
highlights the whole projector, which would show a black unit in the highlight
colour on first sight.

[Pull request 456](https://github.com/DaveHomeAssist/system-by-dave/pull/456)
records host delivery. Publication and live acceptance are separate release
gates, and the shared repository's record owns that evidence. No GPU, physical
phone, WebKit browser or physical projector was checked.

Release 1.2.0 was built and checked on 13 November 2026 in a cloud session with
Node 22 and Chromium on SwiftShader, pinned to shared revision
`7c81bb60335e68ff4d767093a34de32919a21601`, on host base
`cafd077d8e23441c3e0a1f714cbb2001c5442358`. The probe checks 46 entries and four packages. For each it runs
the deep link, every listed item, each view, model picking, an unknown-item
link, the native AV route, the splash handoff, the WebGL fallback, a deliberate
context loss and four invalid-package cases. P02 adds each state from its
button, the state in the link, a hidden part opening its state, a visible part
leaving the model as it stands, no drawing while idle, both procedures with
their steps, a step shown on the model, and a return to rest after leaving the
package. The state row is in every layout check for P02; P03 lays out as P01
does and runs a shorter matrix. The probe covers 263 layout cases and 176 panel
checks and logs no error or `THREE.*` message other than the one line three.js
writes for each deliberate loss. C02 keeps ten controls and 22 textures and P01
26 parts and 14 textures; P02 loads 60 parts, 43 textures, eight views and 140
joint nodes, and P03 45 parts, 38 textures and seven views.

A supplemental check of P02 in 26 points adds a state button from the keyboard,
a model click in the open lamp bay, reduced motion, three phone sizes
(390 x 844, 844 x 390 and 320 x 568) and the AV console route. With reduced
motion a state applies in at most three frames. No GPU, physical phone, WebKit
browser or physical projector was checked; phone sizes are emulated.

[Pull request 479](https://github.com/DaveHomeAssist/system-by-dave/pull/479)
records host delivery of release 1.2.0. Publication and live acceptance are
separate release gates, and the shared repository's record owns that evidence.

The small-screen change was built and checked on 13 November 2026 in a cloud
session with Node 22 and Chromium on SwiftShader, on host base
`90444e26ad28a2752c1191bd43650b43580a6fd2`. Rebuilding untouched `main` there
again reproduced the committed bundles byte for byte. The measurements of the
previous build and the screenshot comparisons used
`efb7883f75d2216ce8cce5ab66bcd332b17c9909`; the base differs from it only in
the splash tab label of pull request 464. The probe adds 320 x 568
to its sizes and the AV console route at 844 x 390 and 320 x 568. At every size
except 320 x 256 it asserts that the page frame and its controls are on screen,
the switcher is a bar, each open panel has a body, the picture is at least
120 px tall on a sideways phone, no part of the inspector covers another, and
every control can be brought into the panel and is the thing under its own
centre. It covers 163 layout cases and 104 panel checks and logs no error. Run
unchanged against the previous build it fails in 40 of those 104 states, all at
the two phone sizes, and passes the other 64. It also passes when the system
font is DejaVu Sans, FreeSans or Carlito instead of Inter, which stands in for
the fonts other machines and phones use; with the widest of them the page title
shortens at 320 px.

Every gate in `.github/workflows/av-video.yml` passes there, with the workspace
probe in Chromium, the theme and viewport contracts, the LED wall probes, the
public contracts and the domain cutover checks. Screenshots of the other nine
packs inside the console, the eight retained family builds and the standalone
Calculator match the previous build at five sizes, apart from Show Control's
clock. A supplemental check covers keyboard travel through the scrolling view
buttons, the picture staying in place while the list scrolls, a tap selection
under touch emulation in landscape, the unknown-item notice, entries without a
native model and print layout. No physical phone, WebKit browser or GPU was
checked; the WebKit run of the workspace probe is left to CI.

[Pull request 465](https://github.com/DaveHomeAssist/system-by-dave/pull/465)
records delivery. Publication and live read-back are separate gates, and the
shared repository's record owns that evidence.

## Inspector stage and polish (December 6, 2026)

Every native package opens on the stage in `apps/equipment-lab/src/stage.ts`: neutral
tone mapping at exposure 1, a RoomEnvironment reflection map at 0.5, a hemisphere fill,
a warm key and a cool fill, and a canvas-texture contact shadow (one extra draw call, no
shadow map, so the R rig keeps its phone budget). The equipment-lab repository's
`tools/gear-add/render-preset.json` mirrors these values; change both together.
A selection that is the whole model takes no tint; one covering over 40% of the model's
triangles or box takes the soft tint; any other part takes the strong tint. The overlay
in the picture's grid cell carries progress, Reset view, a one-time hint and Retry, and
passes pointer events through. The heading's size line reads each definition's
`dimensions` block into a published figure and a model figure with Confirmed, Likely or
Unknown labels; a published figure without a label is Confirmed, or Likely when the
definition records a conflict between the maker's sheets.

The standalone Equipment Lab and AV console use the same generated inspection files. The camera rig is served from `equipment-lab/runtime/camera-rig/`. The ATEM Television Studio HD8 ISO, ATEM Camera Control Panel, BirdDog P240 and PTZOptics SuperJoy are served from `equipment-lab/runtime/panels/f01/` through `f04/`. Build all five packages with `node scripts/equipment_lab_rig_transport.mjs`. The generator verifies the pinned archive, manifest, definition and geometry digests. The rig retains 13 inventory entries, 112 component IDs and 105 textures. The four individual models retain 447 component IDs and 268 textures. Each GLB is byte-identical to its source. The original coordinate frames and qualification statements are preserved.

A fresh offline installation saves the five public packages. During upgrades, the worker carries complete original manifest and definition pairs forward for previously installed viewers. Current and historical manifests resolve to the same geometry. A browser regression test interrupts the BirdDog definition download, upgrades twice and verifies both generations of every package through two offline reloads.

An interrupted replacement keeps the previously saved generation available.

The archived assembly preview is published as `broadcast-camera-assembly.jpg`. Its bytes match the retired source image from `DaveHomeAssist/fmp-suite@ab1fc0f88ade2fa2a4f6e480a7605de0bbd61212`. The installed worker resolves the old preview URL to these same bytes.

The catalog exported from the standalone lab and the AV console is generated by `scripts/equipment_lab_public_catalog.mjs`. All 46 inventory IDs and operator links remain stable. Source records for the four video models and the 13 camera-rig entries point to their inventory row in the pinned host archive. That archive retains the original guide identifiers, source paths and geometry evidence. The two application bundles use the same operator fields, dimensions and camera views. The release check compares both generated files byte for byte with their source projection.
