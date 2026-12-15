// Shared shell for the AV by Dave demo pages: layout around the public breadcrumb and the
// completion panel, analytics (Umami, optional), and the post-completion email ask.
// Does nothing in capture mode (?drive or ?auto), so rendered frames are unchanged, except
// that ?reels in capture mode fits the stage into Instagram's Reels safe area.
(() => {
  const cfg = window.SBD_DEMOS || {};
  const params = new URLSearchParams(location.search);
  const capture = params.has('drive') || params.has('auto');
  // Capture-only Instagram Reels layout (?drive&reels or ?auto=...&reels; ignored without
  // a capture flag, so visitors never see it). Clear area of a 1080x1920 Reel, outside
  // the top bar, the bottom caption/username band and the right-hand action buttons
  // (scripts/launch/reel-plan.json safeArea, x3).
  const reels = capture && params.has('reels');
  const REELS_SAFE = { left: 60, right: 972, top: 252, bottom: 1500 };
  if (reels) document.documentElement.dataset.captureLayout = 'reels';
  const $ = (id) => document.getElementById(id);

  // ---------- analytics ----------
  // umami.track(name, data) once the script has loaded; a no-op before that or without an ID.
  const queue = [];
  window.sbdTrack = (name, data) => {
    if (capture) return;
    if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data);
    else queue.push([name, data]);
  };
  // The Umami script itself is loaded by the shared site loader (/js/sbd-umami.js, website ID
  // in that one file), which the publish step adds to every systembydave.com page.
  // Once it has loaded, send the events queued before then.
  if (!capture) {
    const flush = () => { while (queue.length) { const [n, d] = queue.shift(); window.sbdTrack(n, d); } };
    const watch = () => {
      const s = document.querySelector('script[data-website-id]');
      if (window.umami) flush();
      else if (s) s.addEventListener('load', flush);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
    else watch();
  }
  if (!capture) {
    const utm = {};
    for (const [k, v] of params) if (k.startsWith('utm_')) utm[k] = v;
    window.sbdTrack('demo_view', { demo: document.body.dataset.demo || location.pathname, ...utm });
  }

  // ---------- layout: the stage sits between the breadcrumb bar and the completion panel ----------
  const fit = $('fit');
  // Size against the layout viewport (documentElement.clientWidth/Height), not
  // innerWidth/innerHeight: on a phone those report the zoomed-out visual viewport, so
  // a page that ever overflowed (the unscaled 1080 px stage before this runs) kept
  // scaling the stage to the inflated width and laid out 446-501 px wide on a 390 px phone.
  const vw = () => document.documentElement.clientWidth || innerWidth;
  const vh = () => document.documentElement.clientHeight || innerHeight;
  function layout() {
    if (!fit) return;
    if (capture) {
      const k = Math.min(vw() / 1080, vh() / 1920);
      fit.style.top = '50%';
      if (!reels) { fit.style.transform = `translate(-50%,-50%) scale(${k})`; return; }
      // Reels-safe capture layout: shrink the stage's content box into the area Instagram
      // leaves clear and paint the rest of the frame in the stage colour.
      const [l, t, r, b] = (document.body.dataset.captureBox || '0 0 1080 1920').split(/\s+/).map(Number);
      const s = Math.min((REELS_SAFE.right - REELS_SAFE.left) / (r - l), (REELS_SAFE.bottom - REELS_SAFE.top) / (b - t));
      const dx = (REELS_SAFE.left + REELS_SAFE.right) / 2 - (540 + ((l + r) / 2 - 540) * s);
      const dy = (REELS_SAFE.top + REELS_SAFE.bottom) / 2 - (960 + ((t + b) / 2 - 960) * s);
      fit.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px)) scale(${s * k})`;
      const bg = getComputedStyle(fit).backgroundColor;
      document.documentElement.style.background = bg; document.body.style.background = bg;
      return;
    }
    const bar = document.querySelector('.sbd-site-return');
    const panel = $('sbd-after');
    const top = bar ? bar.offsetHeight : 0;
    const bottom = panel && !panel.hidden ? panel.offsetHeight : 0;
    const avail = Math.max(200, vh() - top - bottom);
    const s = Math.min(vw() / 1080, avail / 1920);
    fit.style.top = `${top + avail / 2}px`;
    fit.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  window.sbdLayout = layout;
  addEventListener('resize', layout);

  // ---------- hosted subscribe link (beehiiv) ----------
  // A plain link out, so it needs no CSP change. Only https links on beehiiv.com
  // hosts count; the placeholder in config.js, '' or a typo return null.
  const SUBSCRIBE_HOST = /^([a-z0-9-]+\.)*beehiiv\.com$/i;
  function subscribeHref() {
    const raw = typeof cfg.emailSubscribeUrl === 'string' ? cfg.emailSubscribeUrl.trim() : '';
    if (!raw) return null;
    let url;
    try { url = new URL(raw); } catch (error) { return null; }
    if (url.protocol !== 'https:' || !SUBSCRIBE_HOST.test(url.hostname) || url.username || url.password) return null;
    // beehiiv records utm_* on its subscribe page as the signup's source. Pass the
    // visitor's own tags through (e.g. from Instagram); without any, tag the demo.
    const tags = {};
    for (const [k, v] of params) if (/^utm_(source|medium|campaign|content|term)$/.test(k)) tags[k] = v;
    if (!Object.keys(tags).length) {
      tags.utm_source = 'avbydave';
      tags.utm_medium = 'demo';
      tags.utm_campaign = 'demos';
      tags.utm_content = document.body.dataset.demo || 'demo';
    }
    for (const [k, v] of Object.entries(tags)) if (!url.searchParams.has(k)) url.searchParams.set(k, v);
    return url.toString();
  }
  window.sbdSubscribeHref = subscribeHref;

  // ---------- completion panel ----------
  // Shown once the viewer has reached the last step: the ask comes after the payoff, never before.
  function buildPanel() {
    if (capture || $('sbd-after')) return null;
    const next = document.body.dataset.nextDemo || '';
    const panel = document.createElement('aside');
    panel.id = 'sbd-after'; panel.hidden = true; panel.setAttribute('aria-label', 'After the demo');
    const subscribe = subscribeHref();
    const form = subscribe ? `
      <div class="sbd-after__form">
        <p class="sbd-after__label" id="sbd-subscribe-label">Want the next AV problem to play with?</p>
        <div class="sbd-after__row">
          <a class="sbd-after__cta" id="sbd-subscribe" target="_blank" rel="noopener" aria-describedby="sbd-subscribe-label" data-umami-event="email_subscribe_click">Send me the next demo</a>
        </div>
      </div>` : cfg.emailFormAction ? `
      <form class="sbd-after__form" method="post" action="${cfg.emailFormAction}" target="_blank" data-umami-event="email_submit">
        <label class="sbd-after__label" for="sbd-email">Want the next AV problem to play with?</label>
        <div class="sbd-after__row">
          <input id="sbd-email" type="email" name="${cfg.emailFieldName || 'email'}" required autocomplete="email" placeholder="you@show.site">
          ${cfg.emailTag ? `<input type="hidden" name="tag" value="${cfg.emailTag}">` : ''}
          <button type="submit">Send me the next demo</button>
        </div>
      </form>` : `<p class="sbd-after__label">You just fixed it. The next demo is coming.</p>`;
    const checklist = cfg.checklistUrl ? `<a class="sbd-after__alt" href="${cfg.checklistUrl}" data-umami-event="checklist_interest">${cfg.checklistLabel || 'Get the checklist'}</a>` : '';
    const nextLink = next ? `<a class="sbd-after__alt" href="${next}" data-umami-event="next_demo_click">Try the next demo</a>` : '';
    panel.innerHTML = `<div class="sbd-after__inner">${form}<div class="sbd-after__links">${nextLink}${checklist}</div><button class="sbd-after__close" type="button" aria-label="Close">×</button></div>`;
    const cta = panel.querySelector('#sbd-subscribe');
    if (cta) cta.href = subscribe;   // set as a property, never through innerHTML
    document.body.appendChild(panel);
    panel.querySelector('.sbd-after__close').addEventListener('click', () => { panel.hidden = true; layout(); });
    panel.querySelector('form')?.addEventListener('submit', () => window.sbdTrack('email_submit', { demo: document.body.dataset.demo }));
    return panel;
  }
  window.sbdComplete = () => {
    if (capture) return;
    window.sbdTrack('demo_complete', { demo: document.body.dataset.demo });
    const panel = buildPanel(); if (!panel) return;
    panel.hidden = false; layout();
  };

  document.addEventListener('DOMContentLoaded', layout);
  layout();
})();
