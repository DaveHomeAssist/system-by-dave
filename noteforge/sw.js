// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// 1d1837b2bddc is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-1d1837b2bddc';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["backup-C19_RHoG.js","banner-picker-BcezheVO.css","banner-picker-C78RL5Lo.js","blocks-DzDYCxAd.js","collections-UGXbHbgI.js","collections-ui-07k6_XPY.js","conflict-recovery-Bp1EmKid.js","conflict-view-AC6CxX25.js","conflict-view-Cs_al3Pz.css","daily-core-DVTRN-uK.js","daily-ui-C2xC33Gq.js","daily-ui-C7bJu1o5.css","dates-DrsG0VKh.js","dialogs-DR4Toecf.js","dialogs-Dm_8Mf29.css","files-ui-DXXqbnJy.js","graph-CZFxSLyr.css","graph-CjwOI2sa.js","index-CJgmg1eJ.js","index-D7XyMG-h.css","knowledge-index-C2cVzCLN.js","knowledge-index-DqTmhqBn.css","link-operations-BX6zK5hh.js","marked.esm-B1SkN7dJ.js","mirror-notice-C6nZa_2F.js","modal-BwSV4rLY.js","navigation-BjmD78bN.js","outline-view-CutEnGFL.css","outline-view-DhRgK42X.js","phase4-B34lPPcM.js","phase5-BSFokSYs.js","phase6-B_zBIWCh.css","phase6-D4PR5M3M.css","phase6-DR2MBczF.js","properties-view-Chkt8Ygm.js","property-types-D2HSfEjJ.js","purify.es-D0l3hBMH.js","record-codec-CLff4N44.js","record-upgrade-DjCZHOpW.js","recovery-core-uQKHm81Y.js","recovery-ui-BkBhe-dX.css","recovery-ui-DQ5SQ8Gs.js","retrieval-ui-DDVBDEAc.css","retrieval-ui-fLDIos4r.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-DP5TSgpB.css","saved-searches-view-_LHCiDRF.js","seed-BZOx8Tji.js","settings-ui-DWelmwt3.css","settings-ui-tB5nWFha.js","shared-DwftVJ3D.js","storage-archive-BNnZ6fdr.js","vault-refresh-Cy9cjxNf.js","vault-refresh-Sk_L0QB-.js","workspace-ui-Di-3hCQN.js","workspace-view-DAnY5HZH.css","workspace-view-DT7U6sp_.js","yaml-B5VPhKgy.js","yaml-vendor-BBtRQP4K.js"];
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
