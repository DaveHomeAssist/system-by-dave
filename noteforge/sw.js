// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 7df38640cff2 is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-7df38640cff2';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-Cbw21yZe.js","archive-view-Cm1NOkv7.css","assertClassBrand-EGvJtY-O.js","backup-CSV75-UH.js","backup-view-CVU34fj-.js","banner-picker-BcezheVO.css","banner-picker-CDcC4BT6.js","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-Czup9hJe.js","bulk-operations-C0eTvEtG.js","calendar-view-BNKAvm66.js","calendar-view-T7NSgih5.css","capture-I4IFi_Y8.js","capture-service-Cyou7Vf-.js","clipper-view-SSOfM1EU.js","collections-C6Jzj8Zy.js","command-palette-CRvg7ZEL.js","conflict-recovery-BXU-SIfX.js","conflict-view-CXHOniwq.js","conflict-view-Cs_al3Pz.css","daily-workflow-D7POBbo6.js","dialogs-B75lDnYZ.js","dialogs-CHpve8H-.css","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-CIqoFgE_.js","frontmatter-Dl-PgFoX.js","frontmatter-boundary-CJ0VwYmQ.js","graph-C1SwThPK.js","graph-CZFxSLyr.css","helpers-By97PZgD.js","history-view-0aETtLQJ.js","history-view-BkBhe-dX.css","index-D3eivnqZ.css","index-XcKXiw6n.js","json-import-yShTjfFu.js","knowledge-index-CxOrwiVo.js","knowledge-index-DdIYVPNn.css","link-analysis-Djq4OhEc.js","link-tools-view-B7sReokO.css","link-tools-view-rU7oAJx9.js","local-date-DQ-b63NJ.js","main-view-DtWq_iU5.js","mirror-notice-DD33TwGr.js","modal-sz87fgfP.js","navigation-BjmD78bN.js","note-derived-index-sxSa6tBO.js","outline-view-BHXWkyoY.js","outline-view-CutEnGFL.css","palette-commands-Dh7DBkp-.js","phase4-BQQ-_y6z.js","phase5-BpZxzGk1.js","phase6-B_zBIWCh.css","phase6-DNf_DxSx.js","phase6-E_FOBrXs.css","properties-view-DwxKrLpY.js","quick-capture-view-COvP_u1M.js","reconciliation-service-BeTkKmQ2.js","reconciliation-view-BJlutTqS.js","recovery-service-Bb__M38A.js","revision-store-BujYXq26.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-DBZqLeNk.css","saved-searches-view-LN-0qeLI.js","seed-BZOx8Tji.js","settings-view-DG3yrOOG.js","settings-view-DWelmwt3.css","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-Bs_fFUUk.css","task-dashboard-view-qFFg2EOR.js","task-service-DnAKmAQH.js","tasks-BqhI4TEO.js","trash-view-Dw509LI1.js","vault-DKUA86wF.js","vault-import-gTc71g26.js","vault-refresh-2ygYHxiw.js","vault-refresh-Cwt-MO_v.js","wikilinks-DXyHZ6rc.js","workspace-view-BHyd1RBn.js","workspace-view-D4SYRD7B.css","yaml-vendor-CDBUU_cT.js"];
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
