// Service worker for offline launch. The build injects every emitted hashed
// asset so first-use lazy recovery views work offline; navigations remain
// network-first and same-origin runtime assets are stale-while-revalidate. Cross-origin requests
// (e.g. external banner images) are never touched, matching the app's CSP/privacy
// posture. Registered only in production (see src/app/pwa.js).

// c2b9dca629b0 is replaced at build time (vite.config.js) with a per-build id so
// the SW bytes change every deploy — that's what makes the browser install the new
// worker, re-run install/activate, and delete the previous cache. In dev the SW is
// never registered (see src/app/pwa.js), so the literal placeholder is harmless.
const CACHE = 'noteforge-c2b9dca629b0';
// Base path this SW is scoped to (e.g. "/noteforge/" on GitHub Pages, "/" at
// root). Derived from the SW's own URL so the same file works under any deploy path.
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE; // app-shell / start URL
const BUILD_ASSETS = ["backup-DVmKxS52.js","banner-picker-BcezheVO.css","banner-picker-ONl7KJAJ.js","block-extras-CxNtoJd_.css","block-extras-qU6p9GM6.js","block-toolbar-BJnhR17l.css","block-toolbar-BqbWL3v6.js","blocks-B_d6061R.js","collections-BYC5ypIm.js","collections-ui-CDnUEvh0.js","conflict-recovery-BzMCOSaS.js","conflict-view-Cs_al3Pz.css","conflict-view-DahcufRi.js","daily-core-C8D7G7rI.js","daily-ui-C7bJu1o5.css","daily-ui-QTDtxrSO.js","dates-B4_O0uR3.js","dialogs-Dcu_HS12.js","dialogs-Dm_8Mf29.css","files-ui-CAHgdArS.js","graph-BCn1eOFy.js","graph-CZFxSLyr.css","index-CMu9bUtb.js","index-DRStu9Ny.css","inline-8zcSoWd-.js","inline-format-Br_J2kd0.js","knowledge-index-CV6_cd-m.js","knowledge-index-DqTmhqBn.css","link-operations-BsF6mWqG.js","markdown-BCiegAVT.js","mirror-notice-NNmVZTpJ.js","modal-BwSV4rLY.js","navigation-CQ7Qd_Rf.js","outline-view-CutEnGFL.css","outline-view-D19xqoW2.js","phase4-LxEjLmw0.js","phase5-DsAC35WM.js","phase6-B_zBIWCh.css","phase6-D4PR5M3M.css","phase6-DpoXVKxr.js","properties-view-BfEu4qTd.js","property-types-BFDOKgn-.js","purify.es-tjoRqKlB.js","record-codec-DMkJI88y.js","record-upgrade-zscNC4nb.js","recovery-core-C0quUNey.js","recovery-ui-BTdlmqTa.js","recovery-ui-BkBhe-dX.css","retrieval-ui-DDVBDEAc.css","retrieval-ui-beOJe6WF.js","rolldown-runtime-P3Pd_6ND.js","saved-searches-view-DP5TSgpB.css","saved-searches-view-DnLsaorr.js","seed-BZOx8Tji.js","settings-ui-CX--Zcdg.js","settings-ui-DWelmwt3.css","shared-ByGa9JsY.js","storage-archive-DQkJx899.js","vault-refresh-3R3hXTur.js","vault-refresh-Cy9cjxNf.js","workspace-ui-DRB3RSP8.js","workspace-view-DAnY5HZH.css","workspace-view-ws2RP8ph.js","yaml-BkALVytJ.js"];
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
