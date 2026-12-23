// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 1072aacf34a7 is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-1072aacf34a7';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-Cm1NOkv7.css","archive-view-ZYr0E2OO.js","backup-l5pR_rvc.js","backup-view-D4bdOYA1.js","banner-picker-BcezheVO.css","banner-picker-g9wXjbyd.js","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-nzrdqfKe.js","bulk-operations-B8vWhDu-.js","calendar-view-Cexkv3F7.js","calendar-view-T7NSgih5.css","capture-I4IFi_Y8.js","capture-service-DhTtrdWL.js","clipper-view-DaJj9P28.js","collections-DqvJobdG.js","command-palette-Zi5zNO9K.js","conflict-recovery-D1qbxw6j.js","conflict-view-BSypsars.js","conflict-view-Cs_al3Pz.css","daily-workflow-C-XK3nh5.js","dates-DrsG0VKh.js","dialogs-BQvXQDY2.js","dialogs-Dm_8Mf29.css","export-BPKQoXvS.js","find-replace-view-B41hR2Mw.css","find-replace-view-BehJvv32.js","graph-CZFxSLyr.css","graph-DBZBuaCn.js","history-view-BkBhe-dX.css","history-view-CZDaY1Iv.js","index-B5aOAFao.css","index-DnBcYDCA.js","json-import-yShTjfFu.js","knowledge-index-CdhCLNhL.js","knowledge-index-DqTmhqBn.css","link-tools-view-B7sReokO.css","link-tools-view-DR46tbRt.js","marked.esm-B1SkN7dJ.js","mirror-notice-DC4byNyn.js","modal-Cg9673-8.js","navigation-BjmD78bN.js","notes-Brm0gylo.js","outline-view-CutEnGFL.css","outline-view-iCwEcFeI.js","palette-commands-DGcaJBT4.js","phase4-BrM0_fvo.js","phase5-dc-Y8zYI.js","phase6-B_zBIWCh.css","phase6-Bf32xk-U.js","phase6-D4PR5M3M.css","properties-view-di2zhHPG.js","purify.es-D0l3hBMH.js","quick-capture-view-CzVxKeR9.js","reconciliation-service-CPlBSXlG.js","reconciliation-view-7hfwLH2a.js","record-codec-BeaDuSVq.js","record-upgrade-B12tgny_.js","recovery-service-BgSDZHUw.js","revision-store-BujYXq26.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-CdJEt4wH.js","saved-searches-view-DP5TSgpB.css","seed-BZOx8Tji.js","settings-view-CNSd7vOK.js","settings-view-DWelmwt3.css","shared-Bpqmv62N.js","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-0lxy9PD3.js","task-dashboard-view-Bs_fFUUk.css","task-service-CQsWhoU6.js","trash-view-BJHMtqSX.js","vault-S-nq4inP.js","vault-import-CQFz3Aqh.js","vault-refresh-Cy9cjxNf.js","vault-refresh-DX-8EDQT.js","workspace-view-BDUAPJK6.js","workspace-view-DAnY5HZH.css","yaml-B5VPhKgy.js","yaml-vendor-BBtRQP4K.js"];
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
