// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 87ba23cd60e8 is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-87ba23cd60e8';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-Cm1NOkv7.css","archive-view-CwfhIPUx.js","backup-QI10lmEX.js","backup-view-BaEvy7w8.js","banner-picker-BcezheVO.css","banner-picker-CfuhVIr2.js","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-DvnQmypm.js","bulk-operations-DbN_AJEe.js","calendar-view-DTIrw9cR.js","calendar-view-T7NSgih5.css","capture-I4IFi_Y8.js","capture-service-DJVypBuA.js","clipper-view-D9_lgF8m.js","collections-Cb-Fl85_.js","command-palette-EnQ5hyio.js","conflict-recovery-BQ_hXdIQ.js","conflict-view-Cs_al3Pz.css","conflict-view-fVUlo6CR.js","daily-workflow-D7POBbo6.js","dialogs-CHpve8H-.css","dialogs-D7mjUJCY.js","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-C3X5bhKg.js","frontmatter-AdFATU1r.js","frontmatter-boundary-CJ0VwYmQ.js","graph-CZFxSLyr.css","graph-RXYYy0rE.js","helpers-By97PZgD.js","history-view-BkBhe-dX.css","history-view-CazNU_TX.js","index-C0duko0l.js","index-D3eivnqZ.css","json-import-yShTjfFu.js","knowledge-index-72DMxcLt.js","knowledge-index-DdIYVPNn.css","link-analysis-gqZT3KFu.js","link-tools-view-B7sReokO.css","link-tools-view-DMG7poOG.js","local-date-DQ-b63NJ.js","main-view-Cq_TNjPP.js","marked.esm-ooLte4r7.js","mirror-notice-HorxIRby.js","modal-CS_e3naH.js","navigation-BjmD78bN.js","note-derived-index-kSt1rt8S.js","outline-view-CutEnGFL.css","outline-view-DC55qw2B.js","palette-commands-BlxJgjfd.js","phase4-Cq6M4PoQ.js","phase5-BEbF_iEr.js","phase6-B_zBIWCh.css","phase6-ByxK3w3x.js","phase6-E_FOBrXs.css","preload-helper-BGCUGP1V.js","properties-view-CPIrWK0f.js","purify.es-BzmYTspU.js","quick-capture-view-cqknmIs9.js","reconciliation-service-BX7u0feJ.js","reconciliation-view-6Z4BB6dQ.js","recovery-service-CTN0Me7e.js","revision-store-BujYXq26.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-Cr8aJJMx.js","saved-searches-view-DBZqLeNk.css","seed-BZOx8Tji.js","settings-view-DWelmwt3.css","settings-view-xZbt0oKy.js","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-Bs_fFUUk.css","task-dashboard-view-DA9M17DY.js","task-service-BxNUdcEx.js","tasks-BqhI4TEO.js","trash-view-pVyGctkc.js","vault-aSvJEu5R.js","vault-import-EJg7Tta9.js","vault-refresh-BxNnPZbE.js","vault-refresh-Cwt-MO_v.js","wikilinks-DXyHZ6rc.js","workspace-view-Bk48Ys9b.js","workspace-view-D4SYRD7B.css","yaml-vendor-CDBUU_cT.js"];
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
