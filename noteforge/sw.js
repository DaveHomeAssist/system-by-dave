// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// ed0dce193f09 is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-ed0dce193f09';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-B2MSqR6m.js","archive-view-Cm1NOkv7.css","assertClassBrand-D9PkfWLR.js","backup-BHZHEQ-U.js","backup-view-CKw_-UK-.js","banner-picker-BQRjZf0C.js","banner-picker-BcezheVO.css","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-ZYVLnqa_.js","bulk-operations-BM-rlxxd.js","calendar-view-DUWyQQL3.js","calendar-view-T7NSgih5.css","capture-DkWgccGm.js","capture-service-C5OP_jze.js","clipper-view-BEgskWDl.js","command-palette-BaQqYaRn.js","conflict-recovery-B3L7xxwE.js","conflict-view-BfkmPD33.js","conflict-view-Cs_al3Pz.css","daily-workflow-Bwsz74w7.js","dialogs-CHpve8H-.css","dialogs-Dbn50e9H.js","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-Bi3_6CmG.js","frontmatter-DIRkH53r.js","frontmatter-boundary-CJ0VwYmQ.js","graph-CZFxSLyr.css","graph-O1V1J4ir.js","helpers-By97PZgD.js","history-view-B4UjmmKt.js","history-view-BkBhe-dX.css","index-C-jUmmjd.js","index-D3eivnqZ.css","json-import-yShTjfFu.js","knowledge-index-Bu3K7tod.js","knowledge-index-DdIYVPNn.css","link-analysis-lV7na9-2.js","link-tools-view-B1eSRd0a.js","link-tools-view-B7sReokO.css","local-date-DXNZN3DV.js","main-view-C5oj20ru.js","modal-GInwfMWv.js","navigation-BjmD78bN.js","note-derived-index-BllaeAkY.js","outline-view-Cridc9Bo.js","outline-view-CutEnGFL.css","palette-commands-DYJEmDtI.js","phase4-BlbhYSwd.js","phase5-CHNvZQSp.js","phase6-B_zBIWCh.css","phase6-C5pxaEG4.js","phase6-E_FOBrXs.css","properties-view-D6VmcYgE.js","quick-capture-view-BzJVaxGz.js","reconciliation-service-DANlWqPM.js","reconciliation-view-C0G4bxiT.js","recovery-service-3_3fjBqf.js","revision-store-C9zVhpI4.js","rolldown-runtime-DK3Fl9T5.js","saved-searches-view-DBZqLeNk.css","saved-searches-view-Db7hRm9h.js","seed-B8MfBhZq.js","settings-view-DWelmwt3.css","settings-view-DavLOZs4.js","storage-archive-BApFxdzC.js","storage-lease-DfmgVNMa.js","task-dashboard-view-Bs_fFUUk.css","task-dashboard-view-CViiFGP-.js","task-service-DenbYntq.js","tasks-Dq7qV0SO.js","trash-view-URifqz9t.js","vault-D9K6Pmqu.js","vault-import-DxoXvmcn.js","vault-refresh-B_XtMsHL.js","vault-refresh-Cwt-MO_v.js","wikilinks-DXyHZ6rc.js","workspace-view-Bf075ZRo.js","workspace-view-D4SYRD7B.css","yaml-vendor-B8Vne7s1.js"];
const CORE = [
  BASE,
  BASE + 'index.html',
  BASE + 'manifest.webmanifest',
  BASE + 'icon.svg',
  BASE + 'icons.svg',
  ...BUILD_ASSETS.map((asset) => BASE + 'assets/' + asset),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      // The canonical app shares an origin with other System by Dave tools.
      // Prune only stale NoteForge caches; deleting every other origin cache
      // would break offline state owned by those sibling applications.
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('noteforge-') && key !== CACHE)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if (url.origin !== self.location.origin) return; // leave cross-origin to the network

  // Navigations: network-first so updates land, cached shell for offline launch.
  if (req.mode === 'navigate') {
    // Only the app's own start page may become the offline shell. Any other
    // in-scope file opened directly (icon.svg, sitemap.xml, the manifest) is a
    // successful same-origin navigation too; stored under SHELL it would be
    // what the next offline launch shows instead of the app.
    const isShell = url.pathname === BASE || url.pathname === BASE + 'index.html';
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Only cache a good shell — never store a 5xx/404 error page as the
          // offline fallback.
          if (isShell && res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(SHELL, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(SHELL).then((r) => r || caches.match(BASE + 'index.html')))
    );
    return;
  }

  // Same-origin static assets: stale-while-revalidate.
  event.respondWith(
    // Static hosts/dev previews may add `Vary: Origin`; module requests carry
    // an Origin header while install-time precache requests may not. These are
    // already same-origin, immutable hashed assets, so ignore that response
    // variance or a fully populated cache can still miss while offline.
    caches.match(req, { ignoreVary: true }).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
