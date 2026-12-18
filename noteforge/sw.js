// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 3236a595f6e6 is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-3236a595f6e6';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-CIPVZD6v.js","archive-view-Cm1NOkv7.css","assertClassBrand-D9PkfWLR.js","backup-Dn2W_p5O.js","backup-view-B9q19YYA.js","banner-picker-BcezheVO.css","banner-picker-D_s-dNOL.js","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-QVrA23Tm.js","bulk-operations-CB5rIYc3.js","calendar-view-T7NSgih5.css","calendar-view-auNlczFi.js","capture-DkWgccGm.js","capture-service-BfiBBzd1.js","clipper-view-4G5RDBS0.js","command-palette-o0wzHVgz.js","conflict-recovery-CXopgL4a.js","conflict-view-Cs_al3Pz.css","conflict-view-DU9qxLtx.js","daily-workflow-Bwsz74w7.js","dialogs-BO0jWtjS.js","dialogs-CHpve8H-.css","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-BiM-DcLU.js","frontmatter-BoI8MVrI.js","frontmatter-boundary-CJ0VwYmQ.js","graph-B_dvg7ib.js","graph-CZFxSLyr.css","helpers-By97PZgD.js","history-view-BkBhe-dX.css","history-view-DZem7MiV.js","index-BqW5m1ya.js","index-D3eivnqZ.css","json-import-yShTjfFu.js","knowledge-index-DXNEA5F6.js","knowledge-index-DdIYVPNn.css","link-analysis-DziBsR29.js","link-tools-view-B7sReokO.css","link-tools-view-C35_TADR.js","local-date-DXNZN3DV.js","main-view-C5oj20ru.js","mirror-notice-D7zW7zeu.js","modal-GInwfMWv.js","navigation-BjmD78bN.js","note-derived-index-BllaeAkY.js","outline-view-73oj0vje.js","outline-view-CutEnGFL.css","palette-commands-Dnlgw1xs.js","phase4-N1toSER0.js","phase5-JlUAHDGG.js","phase6-B_zBIWCh.css","phase6-Bu-DGRuw.js","phase6-E_FOBrXs.css","properties-view-N8wAYTlY.js","quick-capture-view-C-eHMptP.js","reconciliation-service-DCppTxLj.js","reconciliation-view-DkTVCrRC.js","recovery-service-ir9c6Aqq.js","revision-store-C9zVhpI4.js","rolldown-runtime-DK3Fl9T5.js","saved-searches-view-DBZqLeNk.css","saved-searches-view-i3VpI4GO.js","seed-BZOx8Tji.js","settings-view-BRuGdOdT.js","settings-view-DWelmwt3.css","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-B-DmlJ9G.js","task-dashboard-view-Bs_fFUUk.css","task-service-BRVzDmwk.js","tasks-Dq7qV0SO.js","trash-view-yaJl8Sx-.js","vault-D8gB_UmX.js","vault-import-cy3KdJOH.js","vault-refresh-B_XtMsHL.js","vault-refresh-Cwt-MO_v.js","wikilinks-DXyHZ6rc.js","workspace-view-BRXHUHto.js","workspace-view-D4SYRD7B.css","yaml-vendor-B8Vne7s1.js"];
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
