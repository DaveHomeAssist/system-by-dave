# Public shell contract

Every public System by Dave route must give a visitor five reliable orientation and escape cues. The presentation may change to suit the product, but the behavior may not.

## Required cues

1. **System home** — a visible link to `/` or an equivalent same-origin home path. The FMP suite under `fmp/` and `fmpwalk/` is exempt: it is the venue's own operational site, its publisher branding was struck, and `/fmp/` is its home. Those pages still carry the parent, location, return and focus cues.
2. **Parent destination** — the nearest useful catalog or operating surface, such as Tools, Notion, AV Suite, or the main Throwline app.
3. **Current location** — the page name is visible and identified as current through `aria-current="page"`, a page heading, or an equally explicit shell label.
4. **Deterministic return** — navigation uses a real URL. Public shells must not depend on browser-history Back behavior.
5. **Keyboard focus** — the first focusable element is a visible-on-focus skip link to the page's application workspace or primary content. Its target uses `tabindex="-1"` when it is not naturally focusable.

## Approved shell variants

- **Shared site header** — marketing, directory, Notion, Prompt Lab, privacy, profile, and systems resume routes use `.sbd-site-header`.
- **Static site return** — standalone products use `.sbd-site-return` with System by Dave, a parent destination, and the current page.
- **AV operator shell** — registry-backed AV tools use the AV Suite operator bar and deterministic suite/phase links.
- **Embedded AV viewport shell** — explicitly migrated AV applications mount shared Home and AV by Dave console links into their own bounded layout with `data-sbd-nav="embedded"` and `[data-sbd-nav-slot]`. Their application adapter supplies the current task, skip target and original show-context controls. Legacy AV consumers retain the operator bar; specialist `off` remains supported. Save guards run regardless of navigation mode.
- **AV by Dave site home** at `av-home/` stages to `avbydave.com/`. The wordmark returns to `/`. Overview, Tools, Console and Contact are visible, addressable views. The existing M/E demo deep link remains addressable, and Blog links to the public archive. The skip link targets `#main`. The equipment film starts on Overview when motion is allowed and has a pause control.
- **Custom compact shell** — DepotOps, AV Tool Suite index v2, Throwline, and Throwline Stage 3D may retain product-specific chrome when all five required cues are present.
- **FMP operations shell** — the `/fmp/` hub, the camera, house, guide, gear, build, ptz, rig and equipment model routes, and `/fmpwalk/` keep product chrome exported from `DaveHomeAssist/fmp-suite`. `/fmp-index/`, maintained here, is a redirect to the hub. Every page except the hub links to `/fmp/` as its parent, and `/fmp/` is also the suite's home. The first focusable element is a skip link whose target is on the same document, and pages that use `<base>` must still resolve the skip link to their own URL. These pages carry no System by Dave home link and are not required to: housevideo.app is a client operating surface, and fmp-suite `338cf27` struck the publisher branding deliberately. `FMP_MANAGED_DIRS` in the verifier names the exempt directories. Fix gaps at the exporter, never by hand-editing `fmp/` or `fmpwalk/`.
- **Pages on another domain** — pages listed in `scripts/domain-sites.json` are also served from housevideo.app or avbydave.com, where `/` is that site's own home. Any systembydave.com-only destination they link is absolute (`https://systembydave.com/`); `npm run verify:domain-sites` fails on a relative one. Outside the FMP exemption above, these pages still satisfy the home cue through their own `/` or a System by Dave link.

## Error and alias pages

- `404.html` is served at whatever path was requested, so its links, styles, icon, and scripts use root-absolute URLs (`/`, `/tools.html`, `/css/…`).
- Typed-address aliases such as `/fmp-walk/` are noindex redirect pages. They carry a real link to the target, home, and the parent hub for visitors without JavaScript or meta refresh.

## Responsive and focus behavior

The System homepage, Tools directory and Notion overview link the AV Suite header item directly to avbydave.com. The homepage Products tab and Tools footer link to the console at `/av/`.

The Tools directory keeps search, category selection, and the result count in view while the project list scrolls. A visitor can combine a name or topic with a category, clear either filter, follow a category link, and return to the same results with Back. All project links remain available when JavaScript is disabled. Check the controls and card artwork at phone, desktop, and ultrawide sizes in both themes. A shared search uses the q query parameter and the existing category fragment. The browser keeps unrelated query parameters and saves the theme under sbd-theme.

- At and below 680 px, primary destinations remain directly available; they must not disappear behind a hamburger-only control.
- Navigation controls and skip links meet a 44 by 44 CSS-pixel target where they are persistently visible.
- Focus indicators remain visible against every supported theme.
- Skip links precede all other focusable body content and identify the destination in product-specific language.
- Motion does not delay navigation, capture focus, or override `prefers-reduced-motion`.

## Verification

`npm run verify:public-navigation` checks shared headers, deterministic returns, required standalone skip links, focusable targets, custom-shell destinations, root-absolute `404.html` references, and every FMP page listed in `FMP_SHELL_PAGES`. An FMP page must pass the parent and skip-target checks; the home check does not apply to it. An HTML page under `fmp/` or `fmpwalk/` without an explicit entry fails.

`FMP_KNOWN_SHELL_GAPS` records the FMP gaps found in the 2026-09-17 hygiene baseline, and the verifier prints each one as a warning. Any gap not on that list fails. So does a listed gap that no longer occurs, which means the `fmpwalk` export that fixes a gap must remove its entry in the same commit. Rendered keyboard testing remains part of release QA because source checks cannot prove stacking, clipping, or theme contrast.

## Public subject reader

The System homepage, Notion overview and profile use `public-viewport.css` and
`public-viewport.js`. Authored sections stay available as a normal document
without JavaScript. Enhancement supplies semantic subject tabs, CSS-column
content pages, Previous/Next controls, fragment/history routing and focus reveal.
Phone subject navigation is a bottom rail. Printing expands every subject.

Previous/Next appear only when a subject runs past one page; a one-page subject
hides the pager and its row. Visibility is settled from fresh layout, two frames
after a size or subject change, so a subject that fits only without the pager
always reads as one page. The shell carries `data-settling` meanwhile. The page does not scroll, so scrolling input steps
through it instead: one wheel or trackpad gesture anywhere in the reader, a swipe
on the content, or Page Down/Up and the arrow keys outside the tab list and form
fields each turn one page. Stepping past a subject's last page opens the next
subject; stepping back from its first page opens the previous subject at its last
page. Every step is a history entry. Tab-list arrows, Home and End still choose
subjects.

AV by Dave reader pages (the Field Kit pages, the three Console Guide pages
and AV Search) add `css/av-reader.css`, which maps the reader to AV tokens, and
`js/av-theme-toggle.js`, which mounts a light/dark button into the element marked
`data-public-header` (Show Timer uses the same button with its own tabbed side
panel). A subject marked `data-public-fit` is a calculator or long list: it does
not page in columns, and only its own content region scrolls, with the element
marked `data-public-scroll` taking the remaining height (the Console Guide table
and spec lists). An element marked `data-public-persistent` (the viewing
calculators' units bar) stays above every subject. Content a page script appends
to a subject later is moved into that subject's pages, so it stays inside the
reader frame. Wheel, swipe and keys over a region that scrolls on its own
scroll that region and do not turn the subject.

System marketing preferences use `sbd-theme` and default light. AV uses its
existing `av-theme-mode.v1` owner and the approved Stage Slate first-use choice.
The visible controls remain authoritative; layout must not reset either choice.

`npm run test:public-viewport` checks both themes and all content pages at six
viewport sizes, plus routing, keyboard, find-event, print and no-script behavior,
and on the homepage the hidden pager and wheel, key and history stepping through
every page of every subject at desktop and phone sizes.
Browser-chrome Find and physical-device interaction remain separate acceptance.
