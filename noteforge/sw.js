// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 8655127cd76c is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-8655127cd76c';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["backup-W5JMLU6X.js","banner-picker-BcezheVO.css","banner-picker-j5sTWqew.js","block-extras-B-qiEjXh.js","block-extras-CxNtoJd_.css","block-toolbar-BJnhR17l.css","block-toolbar-BkbMZ-Rc.js","blocks-CNrnybG1.js","collections-0DeXoph1.js","collections-ui-oo_xuLQ6.js","conflict-recovery-CMXFvlvt.js","conflict-view-0bYfz0mQ.js","conflict-view-Cs_al3Pz.css","daily-core-Ds-z5F7K.js","daily-ui-C7bJu1o5.css","daily-ui-CTFh2FmA.js","dates-DrsG0VKh.js","dialogs-CyB1_o4g.js","dialogs-Dm_8Mf29.css","files-ui-BFB60jmM.js","graph-Bbmlce2y.js","graph-CZFxSLyr.css","index-DJwSHR-N.js","index-DRStu9Ny.css","inline-C7RaobMt.js","inline-format-C-9GtLuH.js","knowledge-index-C-gTRRiJ.js","knowledge-index-DqTmhqBn.css","link-operations-CPjgmgv_.js","markdown-CSqTPDO2.js","mirror-notice-ClSHb3NJ.js","modal-BwSV4rLY.js","navigation-BjmD78bN.js","outline-view-CutEnGFL.css","outline-view-DduSgpo5.js","phase4-CT4Rdgwv.js","phase5-Bw7JJKBW.js","phase6-B_zBIWCh.css","phase6-D4PR5M3M.css","phase6-DNS9nVMA.js","properties-view-CbhDZjkw.js","property-types-Do2Gh4Cs.js","purify.es-D0l3hBMH.js","record-codec-f7xsLQtS.js","record-upgrade-CU582DTg.js","recovery-core-Du1uT6U1.js","recovery-ui-BkBhe-dX.css","recovery-ui-C_Se0Mrk.js","retrieval-ui-CBhC_1xI.js","retrieval-ui-DDVBDEAc.css","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-Bn9nJPUW.js","saved-searches-view-DP5TSgpB.css","seed-BZOx8Tji.js","settings-ui-CjsR9Vdk.js","settings-ui-DWelmwt3.css","shared-D3OdNYUw.js","storage-archive-BNnZ6fdr.js","vault-refresh-Cy9cjxNf.js","vault-refresh-Sk_L0QB-.js","workspace-ui-Uv8Fn8fZ.js","workspace-view-CAQBqV-a.js","workspace-view-DAnY5HZH.css","yaml-xK67aUdr.js"];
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
