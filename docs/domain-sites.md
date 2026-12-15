# Domain sites

This repository configures four sets of pages on their own domains as well as on
systembydave.com. The source stays here and passes the same release gates; the
Pages workflow stages each set as its own site and pushes it to that domain's
GitHub Pages repository.

| Site id | Domain | Repository | Pages | Cutover |
| --- | --- | --- | --- | --- |
| `housevideo` | housevideo.app | `DaveHomeAssist/housevideo` | House Video front door at `/` (from `housevideo-home/`), the `/walk/` redirect, and noindex moved-page stubs for every former FMP route | 2026-09-18; front door pending the FMP split |
| `housevideo-fmp` | fmp.housevideo.app | `DaveHomeAssist/housevideo-fmp` | `/fmp/` and its routes, the `/fmp-index/` redirect, `/switcher/` and its routes, `/shader/`, `/ursa-broadcast-g2/`, `/backfocus/`, `/camera-sim/` | Pending (branch `matrix/housevideo-front-door`) |
| `housevideo-walk` | walk.housevideo.app | `DaveHomeAssist/housevideo-walk` | `/fmpwalk/` and the `/fmp-walk/` redirect | 2026-09-20; authenticated walk acceptance pending |
| `avbydave` | avbydave.com | `DaveHomeAssist/avbydave` | Home page at `/` (from `av-home/`), AV by Dave console at `/av/`, `/av-suite-landing.html` redirect for the retired previous landing, `av-suite.html`, every registry tool and offline page (including `plotforge.html`), `av-workbook.html`, `av-tool-suite/`, and the noindex `/teleprompter/` reader | 2026-09-18 |

**avbydave.com moved to its own repository on 2026-12-15.** Its source, history
and release checks now live in DaveHomeAssist/avbydave, which builds and deploys
the site itself; edit AV by Dave pages there. This repository no longer pushes to
it ("publishedBy" in scripts/domain-sites.json). The avbydave entry stays only so
the stager keeps writing the systembydave.com redirect stubs for its pages.

`scripts/domain-sites.json` owns this list, each site's home route, robots rules
and the browser storage its tools own. AV by Dave pages come from
`js/sbd-registry.js`, so a tool added to the registry is published on
avbydave.com without editing the config. Paths are unchanged on the new domains:
`systembydave.com/fmp/house/` is `housevideo.app/fmp/house/`. The bare domain
redirects to the site's home (`/fmp/` or `/fmpwalk/`). AV by Dave serves the
source-controlled `av-home/index.html` at `/` (since 2026-11-21); the direct
source path is noindex and canonical to `/`. The console is one part of that
site at `/av/`, indexable under its own canonical address, and its breadcrumb
returns to `/`. Former Show Console, Toolbox, sheet and eight original family
routes redirect into the console. The home page's files are in the registry's
offline list, so a saved copy of `/` opens styled offline; a browser that never
saved `/` gets the saved console instead. Bookmarks to the bare domain now open
the home page, one link from the console; `/av/`, the installed app and every
saved workspace are unchanged. The previous
`av-suite-landing.html` was retired (UX-005): it is now a noindex redirect to
the current home, kept so old links still land, and is no longer cached offline.
`avbydave.com/demos/` is not a copy of the demos hub. The stager writes a noindex
redirect there, with a canonical link and a meta refresh, to
`https://systembydave.com/demos/`. It stays out of the avbydave.com sitemap.

The home page's Tools section groups direct links by the job they help with
and links to the existing AV directory for more tools. Descriptions remain
visible at phone widths. The `#console` section offers a simulated two-cue
rehearsal ZIP with instructions for comparing frames and marking a cue for
revision, plus direct links to projection and frame-sync tools. The Brief
section has one primary email action,
which appears in the bottom bar on phones. The inline link opens the prefilled
draft when JavaScript is unavailable.

Since its 2026-09-20 cutover the preshow walk has its own origin. The hub's
Operators view links it there. `housevideo.app/fmpwalk/`
and `/fmp-walk/` stay reachable as redirects to the new address: a site's
`movedTo` entry names each route it used to serve and the site that serves it now,
and the stager writes a noindex migration page at each one. It offers saved-data
transfer before redirecting, preserving query and hash. A fresh browser redirects
immediately; a no-JavaScript visitor gets a fallback link and meta redirect.

Links that now cross between the two origins are absolute, in both directions. The
walk has no camera launch since 2026-10-01; its legacy `?camera=N` and `?position=`
redirect names `https://housevideo.app/fmp/camera/`; the hub, camera reference list, house board
and bowl camera guide name `https://walk.housevideo.app/fmpwalk/`. Those live in
the managed export, so `DaveHomeAssist/fmp-suite` owns them: `PUBLIC_CAMERA_ROOT` and
`PUBLIC_WALK_ROOT` in its exporter, which fails the export if a same-origin walk
link survives.

The walk's saved data moves with it. `fmpPhotosV1` holds walk photos and camera
fault photos in one store keyed by random UUID, with no field distinguishing them,
so the whole database is offered to the new origin rather than split (Dave,
2026-09-20). The walk's own `transfer.html` performs the move.

The FMP hub's transfer carries every `fmp`-prefixed key plus Camera Shading
Practice's `shader.practice.session.v1` and `shader.practice.theme.v1`, which were
left behind until 2026-09-25. Its decision is at revision 2 for the same reason as
AV's: browsers that moved or skipped before those keys were listed are offered the
move again.

## Pipeline

The release gates run as parallel jobs in `.github/workflows/deploy-pages.yml`
(since 2026-11-21); the `deploy` job needs every one of them and does steps 2 to 5.

1. `npm run verify:domain-sites` runs with the other release gates. It stages
   all sites into a temporary directory and fails when:
   - a staged page loads or links a local file that the site does not carry
     (a systembydave.com-only page must be linked absolutely);
   - a registry offline asset is missing, which would make the service worker
     install fail on the new domain;
   - after cutover, a page still names its old systembydave.com address;
   - the Pages workflow does not publish a configured site with its own key.
2. The workflow stages systembydave.com as before, then runs
   `node scripts/stage_domain_sites.mjs --out _sites --site-root _site`.
3. Before any deployment, require `HOUSEVIDEO_WALK_DEPLOY_KEY` and the repository
   variable `HOUSEVIDEO_WALK_AUTH_VERIFIED=true`. Record that variable only after
   verifying the new origin in the existing Google client and backend
   `FMP_ALLOWED_ORIGINS`. It records external configuration evidence; it does not
   prove Gmail delivery or a Notion save.
4. Publish the walk first with `scripts/publish_domain_site.sh`. That script
   waits until the destination repository's Pages run for the pushed commit
   succeeds. The live check then compares HTTPS with the staged `source.json` content digest,
   walk, alias and transfer page. GitHub Pages caches those files for ten
   minutes and ignores the `?release=` query, so a response that is still the
   previous release is waited out until its `Age` reaches `max-age`, once.
   Missing DNS, TLS, target repository, deploy key, or a destination run that
   fails stops the release before systembydave.com or housevideo.app redirects
   change.
5. Deploy systembydave.com, then publish housevideo.app and avbydave.com with
   their respective `HOUSEVIDEO_DEPLOY_KEY` and `AVBYDAVE_DEPLOY_KEY`. Each target
   repository's own Pages workflow deploys its push; each key can write only its
   own repository.

A push to this repository that changes none of a site's pages leaves that site alone.
`scripts/domain_publish_plan.mjs` decides, after staging the destination worktree:

| Plan | When | What happens |
| --- | --- | --- |
| `publish` | any file other than `source.json` differs | commit, push, wait for that repository's Pages deploy |
| `skip` | only `source.json` differs (it names the source commit, so it differs on every push) and the live site already serves this content digest | nothing is pushed; no destination deploy runs |
| `republish` | only `source.json` differs but the live site does not serve this digest, or cannot be read | push anyway (an empty commit when nothing differs) so a Pages deploy that failed earlier is retried |

`republish` is what keeps a failed destination deploy from being forgotten: a re-run of the
workflow would otherwise find nothing to push and report success while the site stayed stale.

systembydave.com is the one site that deploys on every push. It publishes `deploy.json`
(commit, plus the content digest staged for each destination), which the live-behind-main
check reads (`docs/launch/uptime-monitoring.md`). The walk cutover gate compares the live
walk site with the staged one by content digest, not by commit, so a push that does not change
the walk site does not hold up the systembydave.com deploy.

### When GitHub loses sight of the Pages artifact

GitHub's Pages action sometimes stops with "No artifacts named github-pages were
found" a second after the upload step reported success. It reads GitHub's own
artifact service, which does not always list a new artifact straight away; the
REST artifact list shows it the whole time, which is why the REST wait in the
destination workflows does not prevent it. On 2026-11-21 it failed five of six
runs here and runs in `housevideo` and `avbydave`. Nothing in the site causes it
and a fresh attempt works, so the pipeline makes that attempt itself (since
2026-11-22):

- **systembydave.com** (`deploy` job): the Pages step is tried up to three
  times. The second try asks again after 20 seconds. The third uploads the same
  staged `_site` under a new artifact name and deploys that. The job is green
  when any try publishes, and the two domain publishes run only then
  (`steps.pages.outputs.deployed`).
- **Destination repositories** (`scripts/publish_domain_site.sh`): when a
  destination's Pages run for the pushed commit does not succeed, the script
  pushes an empty commit, which starts a new run, and waits for that one. Up to
  three runs in all (`PUBLISH_ATTEMPTS`). The site's files do not change, and
  `source.json` still names the same source commit.

A real failure still fails: three tries that all fail leave the job red, and
the walk still stops the release before any redirect changes.

Each staged site gets its own `index.html` (home page or redirect), `404.html`,
`robots.txt`, `CNAME`, `source.json` (source commit and artifact digest) and
`transfer.html`.

AV by Dave's generated `404.html` uses shared AV branding and offers the AV
console and the home page; the FMP sites keep the plain page. The stager never
publishes development files that sit beside tools: browser probes (`probe.*`,
`*-probe.*`), unit tests (`*.test.*`), `README.md`, `CHANGELOG.md` and anything
under `node_modules/`. Vendored third-party code keeps its notices. AV by Dave
pages share `img/av-by-dave-og.png` as their link preview; the site's `assets`
entry stages it.

## Before and after cutover

Until a site's `cutover` is `true`, its new domain is a mirror: the pages keep
their systembydave.com canonical URLs, its `robots.txt` disallows crawling, and
systembydave.com is unchanged. Links labelled System by Dave already name
`https://systembydave.com/` absolutely, so they work from either domain.

When `cutover` is `true`:

- every moved HTML page on systembydave.com is replaced at deploy time by a
  redirect stub to the same path, query and hash on the new domain, and the
  moved non-HTML files are dropped (anything still loading one fails the gate);
- systembydave.com's `av-suite-worker.js` becomes a retiring worker that deletes
  the old `sbd-av-suite-*` caches, unregisters itself and reloads open pages;
- the moved pages leave systembydave.com's sitemap, the new domain gets its own
  (`python3 scripts/gen_sitemap.py --site <id> --lastmod --out <path>`, dated
  from git history at deploy time), and its
  `robots.txt` allows crawling with the configured disallow rules.

### Crawl policy for blocked routes

A crawler that obeys `robots.txt` never fetches a blocked page, so it never reads
that page's noindex tag. When an indexed page links to it, as the five FMP
reference pages link to `/fmp/`, the bare address can still be listed. A site's
`robotsAllow` reopens the HTML under a blocked route so the tag is read. On
housevideo.app that is every page under `/fmp/` and `/camera-sim/`
(`/fmp/$`, `/fmp/*/$`, `/fmp/*.html$` and the same for `/camera-sim/`).

Everything else under those routes stays blocked: GitHub Pages cannot send an
`X-Robots-Tag` header, so the display CSV, catalogs, scripts and photos could
not otherwise be kept out of search. The one exception is written by the stager
itself: every `og:image` or `twitter:image` a staged page names on its own
domain gets an exact `Allow: <path>$` line, because link-preview crawlers obey
`robots.txt` too.

`npm run verify:domain-sites` walks every staged file under a reopened route and
fails unless each page is fetchable and declares noindex, each link-preview
image is fetchable, and every other file is blocked. Matching follows Google's
rules (`*`, a trailing `$`, longest pattern wins, Allow wins a tie);
`scripts/domain_robots.test.mjs` covers it. A crawler without wildcard support
reads the Allow patterns literally, matches nothing, and stays blocked.

### Page manifest

`npm run manifest:housevideo -- --out <dir>` writes `housevideo-manifest.json` and
`.md`: every page the site publishes, with its head title, description, first
heading, canonical, robots tag, `robots.txt` status, sitemap membership, size,
where it is edited and when it last changed. It stages the site with
`--out` into a temporary directory (never `--site-root`) and reads each page
twice: static links from the published HTML, and runtime links counted in a
headless browser after load, with every other domain blocked. The two stay
separate columns, because a page that builds its navigation in script has few
static links and is not a dead end. The title comes from the document head
only; an inline SVG's `<title>` names its figure, not the page
(`scripts/housevideo_manifest.test.mjs`). `--site <id>` reads another domain
site and `--no-browser` skips the runtime count. The runtime count uses
Playwright's own browser, falls back to the installed Chrome when that download
is missing, and reports the column as not measured when neither starts.

### Saved browser data

AV offline readiness requires both a complete cache and control of the current
document. An active registration alone is insufficient: a navigation can begin
before installation finishes and become execution-ready after activation's
claim has already skipped it. The loaded AV page sends `SBD_CLAIM_CLIENTS` to its
active worker and waits for `controllerchange` before reporting Worker Ready.
The worker accepts this message only from a same-origin window client within its
existing registration scope. It performs only the existing `clients.claim()`
operation; the message cannot change cache contents, scope, routes or saved data.

This follows the [Service Workers claim algorithm](https://w3c.github.io/ServiceWorker/#clients-claim),
which skips clients that are not execution-ready, and the
[ready property contract](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/ready),
which guarantees an active registration rather than a controlled document.
The simulated cutover suite holds the destination response across activation to
exercise this ordering deterministically, then checks actual offline reload.
Existing live migration and offline cases continue to exercise deployed pages.

Browsers keep saved data per origin, so tool data saved on a previous origin is
not visible on the new domain. A stub checks for the site's keys and IndexedDB
databases (`storage` in the config; AV by Dave also includes every registry
storage key). With none, it redirects immediately. Otherwise it offers:

AV by Dave's explicit database list includes `PixelForge` and AV Workbook's
`system-by-dave-av-workbook` Dexie store. The Workbook active and fallback
local-storage keys come from the registry. The transfer is a one-time,
operator-confirmed copy, not a shared cross-origin show record; an existing
destination record remains authoritative until the operator reviews it.
The AV transfer decision is at revision 4. Revision 2 offered browsers that
completed or skipped the earlier policy the newly inventoried Workbook store
on a return visit; revision 3 does the same for each key's kept
`<key>.unreadable` copy, which `storagePolicy()` adds for every listed key.
Revision 4 reoffers the transfer for Lighting and Shop recovery copies kept
under their dynamic prefixes. No source record is deleted; repeated imports
keep existing destination records.

- **Move my data and continue**: opens `transfer.html` on the new domain as a
  popup, which announces itself to its opener; the stub sends the data by
  `postMessage` (origin-checked both ways) and redirects once it is imported.
- **Download a backup**: a JSON file that `transfer.html` imports later.
- **Continue without moving**.

Portfolio pages keep their relative links to moved pages, so a returning
visitor passes through a stub and gets the move offer once; after they move or
skip, later stubs redirect immediately. Revisit direct links once most saved
data has moved.

Imports never overwrite: keys and records that already exist on the new domain
are kept and listed, with an explicit, confirmed option to replace them.
Nothing is deleted on the source origin, and the choice is remembered there in
`sbd.domainMove.<site>.v1`. `js/domain-storage.js`, `js/domain-move.js` and
`js/domain-transfer.js` implement this; `css/domain-move.css` styles both pages.

The source records a completed move only after the destination acknowledges all
attempted writes. A full storage quota or incompatible database layout leaves
the move incomplete and offers retry or backup recovery. Already copied items
are kept when retrying. A source read failure also stays on the source page with
a retry button; it cannot silently skip unreadable saved data.

The walk accepts transfers from both systembydave.com and housevideo.app. The
allowlist is generated from `movedTo`; the receiver checks the opener, message
origin and payload source. The destination-specific completion flag keeps a
previous portfolio-to-hub move from skipping the later hub-to-walk move.

### Cutover checklist

The walk split shipped on 2026-09-20: the `DaveHomeAssist/housevideo-walk` Pages
repository, its deploy key and DNS/HTTPS for `walk.housevideo.app` came first, and
the workflow publishes the destination before redirects. The backend accepts
`https://walk.housevideo.app`: on 2026-10-01 its `/health` CORS check matched the
origin (commissioning gate 1 in `docs/fmp-public-release.md`). Only the Google
client's owner can confirm the OAuth origin; record the auth variable described
above once that is done. Authenticated walk acceptance remains a separate final
gate.

Do these per site, in order, and verify each before the next:

1. At Namecheap, replace the parking records with GitHub Pages records: `A`
   `@` 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153;
   optionally `AAAA` `@` 2606:50c0:8000::153, 2606:50c0:8001::153,
   2606:50c0:8002::153 and 2606:50c0:8003::153; and `CNAME` `www`
   davehomeassist.github.io.
2. Confirm the repository's Pages custom domain, wait for the certificate,
   then enforce HTTPS. housevideo.app is on the HSTS preload list, so it loads
   only over HTTPS.
3. For housevideo.app only: add `https://housevideo.app` to the FMP Google
   OAuth client's authorized JavaScript origins, redeploy the `fmp-walk-notion`
   backend (its default allowed origins include housevideo.app since fmpwalk
   `c816ea8`), and repeat the SETUP TEST and walk acceptance on the new domain.
4. Set `"cutover": true`, then move canonical, Open Graph and structured-data
   URLs to the new domain: `node scripts/domain_cutover_rewrite.mjs --site <id>`
   lists every absolute systembydave.com URL naming a moved page, and `--write`
   rewrites the hand-maintained ones. Change generated files at their source
   (`apps/av-workbook/` then `npm run build:av-workbook`; the fmpwalk exporter
   for `fmp/` and `fmpwalk/`). Release gates read expected canonical origins and
   sitemap membership from `scripts/domain_sites_lib.js`, so they follow the
   flag; `npm run verify:domain-sites` fails until no stale URL remains. For
   housevideo.app, also point `scripts/fmp_hygiene_probe.js` at the new domain.
5. Regenerate `sitemap.xml` and release.
6. Read back: a stub redirects with path and query intact, a browser with saved
   data sees the move offer, both sitemaps and robots files are correct, and
   `npm run hygiene:fmp` passes against housevideo.app.

Rollback: set `"cutover": false` and release. systembydave.com serves the real
pages again; data already moved stays on the new domain as a copy.
For the later housevideo-to-walk split, that flag alone is insufficient: restore
the prior route ownership, remove the `movedTo` entries, and re-export the prior
canonical walk origin through coordinated normal revert commits. Retain all
browser data and the destination copy.

## Local simulation

```sh
node scripts/stage_domain_sites.mjs --out /tmp/sites --site-root /tmp/sbd-site --simulate \
  --source-origin http://localhost:8801 \
  --site-origin housevideo=http://localhost:8802 --site-origin avbydave=http://localhost:8803 \
  --site-origin housevideo-walk=http://localhost:8804
```

`/tmp/sbd-site` must first hold the published site (`node scripts/stage_public_site.mjs --out /tmp/sbd-site`). Serve it on 8801 and each staged site on its port.
`--simulate` refuses to run without local origins, and it reports stale
canonical URLs as warnings rather than failures.

For repeatable browser acceptance, run `npm run test:domain-cutover` after
`npm ci` and `npx playwright install chromium`. The harness stages the current
source on four disposable local origins and uses new browser contexts for
each scenario. `CHROME_CHANNEL=chrome` uses an installed Chrome instead.
`CUTOVER_CAPTURE_DIR=/absolute/path` saves JSON results and recovery screenshots.
The Pages release workflow runs this acceptance before deployment. Every
`movedTo` route also runs the eight migration scenarios from its previous site,
including both housevideo.app walk aliases. Rejected opener/source messages and
deployment readiness failures have regression coverage.

`node scripts/test_domain_cutover.mjs --live` repeats the same tests on the
published domains using disposable synthetic browser state. It does not sign in,
submit operational records, or use an operator's browser profile. Coverage
includes clean and upgrade visits, binary IndexedDB records, retained source
copies, duplicate backup imports, interrupted transfers, storage read/write
failures, incompatible databases, invalid backups, history, all published pages,
absolute home links, and every registry-declared offline AV asset and HTML page.
The AV Workbook scenario also checks its actual `workbooks` store schema,
source/patch/line-check fields, problem note, backup import, and preservation
of a newer destination edit using synthetic data.

Offline acceptance applies to the AV registry's declared offline pages. The FMP
suite remains online-only under `docs/fmp-public-release.md`; no protected API
response or authentication state is cached. Its strict `connect-src 'none'`
reference pages are tested by navigation; a deliberately blocked test fetch is
recorded as expected CSP enforcement.

## Managed service snapshots

The WST Stage files under `wst/stage/` are inputs to the managed WST Worker. Its root-relative renderer imports belong to that service. When producing the System by Dave Pages artifact, `stage_domain_sites.mjs` replaces only `wst/stage/index.html` with a noindex redirect to `https://wst.housevideo.app/stage/index.html`. The canonical snapshot and Worker remain unchanged; the normal removed-asset check still applies to every staged page.

## PixelForge mirror

[PixelForge](https://avbydave.com/pixelforge/) is built in
[DaveHomeAssist/PixelForge](https://github.com/DaveHomeAssist/PixelForge).
The December 4 mirror uses [source commit `d4b5ab2e1784`](https://github.com/DaveHomeAssist/PixelForge/commit/d4b5ab2e1784cd7ee1fe82282fd94dcb8f535e1b).

Build the reviewed source with the mirror's URL and proxy policy.

```sh
VITE_BASE=/pixelforge/ VITE_MIRROR_CANONICAL_URL=https://avbydave.com/pixelforge/ VITE_EXTERNAL_AI_PROXY=disabled npm run build
```

The mirrored routes consolidate canonical metadata under `/pixelforge/`. The
standalone build handles Replicate proxy configuration. Copy the
generated assets into `pixelforge/assets/` and update the asset references and
`pixelforge-build` stamp in the existing `pixelforge/index.html` shell. The
offline asset list in `js/sbd-registry.js` must match the active bundle. Keep the
prior hashed files available for browsers that opened the previous page.
Preserve the public shell, route aliases and origin-scoped project storage.

## The FMP split and the House Video front door

FMP Video Operations, its reference pages and the camera simulator move from
housevideo.app to `fmp.housevideo.app`, keeping their paths (`/fmp/`, `/switcher/`,
`/shader/`, `/ursa-broadcast-g2/`, `/backfocus/`, `/camera-sim/`, `/fmp-index/`).
housevideo.app becomes the House Video front door, served from
`housevideo-home/index.html` at `/`.

- Every HTML page under a moved route keeps a noindex stub on housevideo.app: a
  canonical to the new address, a meta refresh, and a script that keeps the query
  and hash and offers to transfer saved data (storage is per origin).
- A path with no stub reaches the housevideo.app 404 page, whose script forwards
  `/fmp/*`, `/switcher/*`, `/shader/*` and the other moved routes to the same path
  on fmp.housevideo.app.
- `/shader/practice-worker.js` on housevideo.app is a retiring worker: it deletes its
  `sbd-shader-practice-` caches and unregisters, so an installed copy stops serving
  the old pages.
- `/walk/` redirects to `https://walk.housevideo.app/fmpwalk/`.
- The managed `fmp/` and `fmpwalk/` exports still name `https://housevideo.app/<route>/`
  for moved pages. Staging rewrites those links to the new origin (outside inline
  `<script>`/`<style>` blocks, whose CSP hashes are pinned), and the release gates
  compare against `publishedText()`. The fmp-suite exporter should adopt the new
  addresses so the rewrite becomes a no-op.

The deploy workflow publishes fmp.housevideo.app first (gated by
`HOUSEVIDEO_FMP_DEPLOY_KEY` and `HOUSEVIDEO_FMP_AUTH_VERIFIED`), checks it is live,
and only then publishes the housevideo.app front door and stubs. Before merging:
create the Pages repository and deploy key, enable Pages with the custom domain,
add the `fmp` CNAME to `davehomeassist.github.io.`, wait for the certificate and
enforce HTTPS, and add `https://fmp.housevideo.app` to the FMP Google OAuth
client's JavaScript origins and the walk Notion backend's `FMP_ALLOWED_ORIGINS`.
