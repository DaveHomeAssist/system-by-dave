// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// f5ccc15855f5 is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-f5ccc15855f5';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["archive-view-Cm1NOkv7.css","archive-view-HgeLi1IG.js","backup-DCRMR-0g.js","backup-view-DaH7qq2z.js","banner-picker-BCHqKDbV.js","banner-picker-BcezheVO.css","bulk-actions-view-0UGeqDIK.css","bulk-actions-view-Cb29T81s.js","bulk-operations-DhudExFd.js","calendar-view-CcHs1MNA.js","calendar-view-T7NSgih5.css","capture-I4IFi_Y8.js","capture-service-DQWAaghZ.js","clipper-view-BVS_jU7R.js","collections-Ndvh-VNx.js","command-palette-Ca7KraLa.js","conflict-recovery-CQ3YWg4o.js","conflict-view-BfQkdgn_.js","conflict-view-Cs_al3Pz.css","daily-workflow-D7POBbo6.js","dialogs-CHpve8H-.css","dialogs-jmGTXDlv.js","export-Cso0gQ5C.js","find-replace-view-B6E-lIfQ.css","find-replace-view-zx5qqG6z.js","frontmatter-AdFATU1r.js","frontmatter-boundary-CJ0VwYmQ.js","graph-BhOhsYLu.js","graph-CZFxSLyr.css","helpers-By97PZgD.js","history-view-BkBhe-dX.css","history-view-ocCuGeVE.js","index-C8nG3YIO.js","index-D3eivnqZ.css","json-import-yShTjfFu.js","knowledge-index-BSPVUNnt.js","knowledge-index-DdIYVPNn.css","link-analysis-BIN1akhf.js","link-tools-view-B7sReokO.css","link-tools-view-CwCt0SV6.js","local-date-DQ-b63NJ.js","main-view-BzBo6Z2x.js","marked.esm-D2uUGX-u.js","mirror-notice-BPCjRDzn.js","modal-fxY1BpOw.js","navigation-BjmD78bN.js","note-derived-index-CmhBIXtH.js","outline-view-B5TfsTZ4.js","outline-view-CutEnGFL.css","palette-commands-Kyvt83XS.js","phase4-CfKBap2n.js","phase5-B9SLHV3S.js","phase6-B_zBIWCh.css","phase6-CgdAY5Qq.js","phase6-E_FOBrXs.css","preload-helper-BGCUGP1V.js","properties-view-Dkjnay8l.js","purify.es-CCPx_P6q.js","quick-capture-view-CBDWHLHp.js","reconciliation-service-C1UscoAq.js","reconciliation-view-Coi-9J7t.js","recovery-service-DwYGnfFQ.js","revision-store-BujYXq26.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-BbwHOWN1.js","saved-searches-view-DBZqLeNk.css","seed-BZOx8Tji.js","settings-view-Bk5j07sn.js","settings-view-DWelmwt3.css","storage-archive-BNnZ6fdr.js","storage-lease-DfmgVNMa.js","task-dashboard-view-2mVMkbV5.js","task-dashboard-view-Bs_fFUUk.css","task-service-B8AfTJCm.js","tasks-BqhI4TEO.js","trash-view-1ut5fp5Q.js","vault-aSvJEu5R.js","vault-import-EJg7Tta9.js","vault-refresh-BL5Q8Qdv.js","vault-refresh-Cwt-MO_v.js","wikilinks-DXyHZ6rc.js","workspace-view-D4SYRD7B.css","workspace-view-sU2fcrOk.js","yaml-vendor-CDBUU_cT.js"];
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
