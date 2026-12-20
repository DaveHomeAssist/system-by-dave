// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 535ca58cb7ac is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-535ca58cb7ac';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-BeRf_WCy.js","archive-view-Cm1NOkv7.css","assertClassBrand-D9PkfWLR.js","backup-6ddYtzdp.js","backup-view-DzyprSC1.js","banner-picker-BcezheVO.css","banner-picker-DCrdbJhg.js","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-B9laFjFE.js","bulk-operations-8fDNRwdg.js","calendar-view-T7NSgih5.css","calendar-view-iIhagexw.js","capture-DkWgccGm.js","capture-service-CzpiSDU7.js","clipper-view-UzeNwa5V.js","collections-ClXecYO0.js","command-palette-DnBvWUHM.js","conflict-recovery-Dl7rsNXJ.js","conflict-view-C9w5NuhP.js","conflict-view-Cs_al3Pz.css","daily-workflow-Bwsz74w7.js","dialogs-CHpve8H-.css","dialogs-DAzMC7hk.js","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-DdLXR0cs.js","frontmatter-S60e5Klt.js","frontmatter-boundary-CJ0VwYmQ.js","graph-Bg88FaU_.js","graph-CZFxSLyr.css","helpers-By97PZgD.js","history-view-BkBhe-dX.css","history-view-D2UO6c8e.js","index-D3eivnqZ.css","index-DS1xydVp.js","json-import-yShTjfFu.js","knowledge-index-DdIYVPNn.css","knowledge-index-DxnI-Snl.js","link-analysis-BDAbMNj1.js","link-tools-view-B7sReokO.css","link-tools-view-Cs9S3HJO.js","local-date-DXNZN3DV.js","main-view-C5oj20ru.js","mirror-notice-BQlkQsVf.js","modal-GInwfMWv.js","navigation-BjmD78bN.js","note-derived-index-BllaeAkY.js","outline-view-Ba6IYpaM.js","outline-view-CutEnGFL.css","palette-commands-CyVbSanx.js","phase4-xeEEkJrB.js","phase5-B6OCJr2P.js","phase6-B_zBIWCh.css","phase6-Cq6GOSkb.js","phase6-E_FOBrXs.css","properties-view-Ds8AEIjV.js","quick-capture-view-Cpfonv9v.js","reconciliation-service-DNsWJ0_7.js","reconciliation-view-COtODHO6.js","recovery-service-BOzUq2-3.js","revision-store-C9zVhpI4.js","rolldown-runtime-DK3Fl9T5.js","saved-searches-view-DBZqLeNk.css","saved-searches-view-P6hLN-Kg.js","seed-BZOx8Tji.js","settings-view-BdSQE1aB.js","settings-view-DWelmwt3.css","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-Bs_fFUUk.css","task-dashboard-view-DeE8nsHk.js","task-service-Df6KR6j2.js","tasks-Dq7qV0SO.js","trash-view-z3TZeVVq.js","vault-DmJ6R8kM.js","vault-import-BbxSIKsZ.js","vault-refresh-B_XtMsHL.js","vault-refresh-Cwt-MO_v.js","wikilinks-DXyHZ6rc.js","workspace-view-D4SYRD7B.css","workspace-view-Dfl5CVXu.js","yaml-vendor-B8Vne7s1.js"];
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
