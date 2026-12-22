// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 20c834869e0c is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-20c834869e0c';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-Cm1NOkv7.css","archive-view-J86TDqUg.js","backup-DWYCojZc.js","backup-view-DAWnWMrZ.js","banner-picker-BcezheVO.css","banner-picker-CnzjXPeS.js","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-Bf19ci8O.js","bulk-operations-Cck8937z.js","calendar-view-Cv30Bpee.js","calendar-view-T7NSgih5.css","capture-I4IFi_Y8.js","capture-service-D7tmctjA.js","clipper-view-B3eKuzJA.js","collections-BK8ZWK2g.js","command-palette-C1Jzx0wT.js","conflict-recovery-C5UAhsPZ.js","conflict-view-Cs_al3Pz.css","conflict-view-SEx3E1cR.js","daily-workflow-D7POBbo6.js","dialogs-Bnvv0eor.js","dialogs-CHpve8H-.css","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-CfMIty4r.js","frontmatter-AdFATU1r.js","frontmatter-boundary-CJ0VwYmQ.js","graph-CZFxSLyr.css","graph-DJivllBo.js","helpers-By97PZgD.js","history-view-BkBhe-dX.css","history-view-Dp5g0c8l.js","index-D3eivnqZ.css","index-D_dIj3Ay.js","json-import-yShTjfFu.js","knowledge-index-Crk-5bbM.js","knowledge-index-DdIYVPNn.css","link-analysis-A74_08gK.js","link-tools-view-B7sReokO.css","link-tools-view-IB8wvEi9.js","local-date-DQ-b63NJ.js","main-view-BnjMcONW.js","marked.esm-DVh0k_PS.js","mirror-notice-GEpWDOja.js","modal-Dhq6aKUG.js","navigation-BjmD78bN.js","note-derived-index-BXghB_Pb.js","outline-view-CutEnGFL.css","outline-view-u6v7tnoR.js","palette-commands-DHZwnMRO.js","phase4-CVWiHAG7.js","phase5-l8_hC9TD.js","phase6-B_zBIWCh.css","phase6-DIjaJzrc.js","phase6-E_FOBrXs.css","preload-helper-BGCUGP1V.js","properties-view-C9TLN5H2.js","purify.es-BzmYTspU.js","quick-capture-view-CyQb4hYR.js","reconciliation-service--8_jQzRm.js","reconciliation-view-INbDerW1.js","recovery-service-D051SFV6.js","revision-store-BujYXq26.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-BeLgukGT.js","saved-searches-view-DBZqLeNk.css","seed-BZOx8Tji.js","settings-view-CpA6PM7o.js","settings-view-DWelmwt3.css","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-Bs_fFUUk.css","task-dashboard-view-i0dU2qwv.js","task-service-DVEZj7mv.js","tasks-BqhI4TEO.js","trash-view-fqQbM3jP.js","vault-aSvJEu5R.js","vault-import-EJg7Tta9.js","vault-refresh-Cwt-MO_v.js","vault-refresh-DuRtulVx.js","wikilinks-DXyHZ6rc.js","workspace-view-B30tQtB-.js","workspace-view-D4SYRD7B.css","yaml-vendor-CDBUU_cT.js"];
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
