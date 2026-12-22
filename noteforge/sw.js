// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 9f5f8b67250d is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-9f5f8b67250d';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-BdBFZsdm.js","archive-view-Cm1NOkv7.css","backup-BGvV2Ukx.js","backup-view-bPGOL-TJ.js","banner-picker-BcezheVO.css","banner-picker-Cz7C8yYC.js","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-osqoM_lI.js","bulk-operations-C3hcKf7Z.js","calendar-view-BNn1NofJ.js","calendar-view-T7NSgih5.css","capture-I4IFi_Y8.js","capture-service-d76Wj9n0.js","clipper-view-DWuVNe2F.js","collections-DoC-Tc7p.js","command-palette-BxBC18M_.js","conflict-recovery-kaa2rBUH.js","conflict-view-Cs_al3Pz.css","conflict-view-DZXxmwBR.js","daily-workflow-D7POBbo6.js","dialogs-BZu59oC6.js","dialogs-CHpve8H-.css","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-xh8RXiBu.js","frontmatter-AdFATU1r.js","frontmatter-boundary-CJ0VwYmQ.js","graph-CZFxSLyr.css","graph-Dv_T62qr.js","helpers-By97PZgD.js","history-view-BkBhe-dX.css","history-view-CsT-80DB.js","index-BhZOfvth.js","index-D3eivnqZ.css","json-import-yShTjfFu.js","knowledge-index-0TXaWQci.js","knowledge-index-DdIYVPNn.css","link-analysis-BCZkSBX3.js","link-tools-view-B7sReokO.css","link-tools-view-Q61NJaOB.js","local-date-DQ-b63NJ.js","main-view-CWcoFYWe.js","marked.esm-TDI3663n.js","mirror-notice-B9k2AE7J.js","modal-hYDp4bKV.js","navigation-BjmD78bN.js","note-derived-index-CS9psj8q.js","outline-view-BQnQpP2b.js","outline-view-CutEnGFL.css","palette-commands-C_50RybN.js","phase4-BQi_Xc5_.js","phase5-BEiaaUF9.js","phase6-B_zBIWCh.css","phase6-CXgMvA7v.js","phase6-E_FOBrXs.css","preload-helper-BGCUGP1V.js","properties-view-Dp9kcCUm.js","purify.es-BzmYTspU.js","quick-capture-view-BdjLxhzu.js","reconciliation-service-ERv0Y5yq.js","reconciliation-view-BPbeokkF.js","recovery-service-DyKMvc3K.js","revision-store-BujYXq26.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-DBZqLeNk.css","saved-searches-view-Ds8pIg8v.js","seed-BZOx8Tji.js","settings-view-CeqUpjTP.js","settings-view-DWelmwt3.css","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-Bs_fFUUk.css","task-dashboard-view-CwJWIpY0.js","task-service-H9z1z9Ty.js","tasks-BqhI4TEO.js","trash-view-DnZZv1va.js","vault-aSvJEu5R.js","vault-import-EJg7Tta9.js","vault-refresh-Cwt-MO_v.js","vault-refresh-MJ8Lpnae.js","wikilinks-DXyHZ6rc.js","workspace-view-D4SYRD7B.css","workspace-view-lIfkxDBs.js","yaml-vendor-CDBUU_cT.js"];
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
