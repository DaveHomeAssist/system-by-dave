/* Umami analytics for systembydave.com (Dave, Dec 14 2026: "Put Umami on every systembydave.com page").
   scripts/stamp_umami.mjs adds this file to every public systembydave.com page when the
   site is staged for GitHub Pages (scripts/stage_public_site.mjs). The domain mirrors
   (avbydave.com, housevideo.app, walk.housevideo.app) are staged separately and do not get it.

   The website ID lives here, in ONE place. Leave it empty and no Umami script is added.
   To turn analytics on, paste the systembydave.com website ID from the Umami dashboard
   between the quotes below. Nothing else needs to change. */
window.SBD_UMAMI = {
  umamiWebsiteId: '',
  umamiScript: 'https://cloud.umami.is/script.js'
};

(() => {
  const cfg = window.SBD_UMAMI || {};
  const params = new URLSearchParams(location.search);
  // Demo capture and drive runs (?drive, ?auto, ?capture=1) are recordings, not visits.
  const capture = params.has('drive') || params.has('auto') || params.has('capture');
  if (capture || !cfg.umamiWebsiteId) return;
  if (document.querySelector('script[data-website-id]')) return;
  const s = document.createElement('script');
  s.defer = true;
  s.src = cfg.umamiScript || 'https://cloud.umami.is/script.js';
  s.setAttribute('data-website-id', cfg.umamiWebsiteId);
  s.setAttribute('data-exclude-search', 'false'); // keep utm_* so campaigns can be told apart
  document.head.appendChild(s);
})();
