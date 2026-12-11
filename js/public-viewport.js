/* Authored content remains a normal document without JS. Enhanced readers use
   CSS columns as pages, retaining the original nodes, IDs and link semantics. */
(function () {
  'use strict';
  var panels = Array.from(document.querySelectorAll('[data-public-panel]'));
  if (!panels.length) return;
  var site = document.body.dataset.publicSite;
  var header = document.querySelector('[data-public-header], .sbd-site-header, .site-header');
  var shell = document.createElement('div');
  shell.className = 'public-shell';
  var sectionLabel = site === 'profile' ? 'Profile sections' : 'Page sections';
  var sectionNav = document.createElement('nav');
  sectionNav.className = 'public-section-nav';
  sectionNav.setAttribute('aria-label', sectionLabel);
  var tabs = document.createElement('div');
  tabs.className = 'public-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', sectionLabel);
  sectionNav.appendChild(tabs);
  var stage = document.createElement('main');
  stage.className = 'public-stage';
  stage.id = 'public-content';
  stage.tabIndex = -1;
  var pager = document.createElement('nav');
  pager.className = 'public-pager';
  pager.setAttribute('aria-label', 'Content pages');
  var previous = document.createElement('button');
  previous.type = 'button'; previous.textContent = '← Previous';
  var status = document.createElement('span');
  status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  var next = document.createElement('button');
  next.type = 'button'; next.textContent = 'Next →';
  pager.append(previous, status, next);
  var active = 0;
  var records = panels.map(function (panel, index) {
    var button = document.createElement('button');
    button.type = 'button'; button.id = 'public-tab-' + index;
    button.textContent = panel.dataset.publicPanel;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    tabs.appendChild(button);
    var frame = document.createElement('div'); frame.className = 'public-frame';
    var pages = document.createElement('div'); pages.className = 'public-pages';
    while (panel.firstChild) pages.appendChild(panel.firstChild);
    frame.appendChild(pages); panel.appendChild(frame);
    // Content a page script appends to the panel later joins the paged flow.
    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) { if (node !== frame) pages.appendChild(node); });
      });
    }).observe(panel, { childList: true });
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', button.id);
    panel.tabIndex = 0;
    stage.appendChild(panel);
    button.addEventListener('click', function () { activate(index, true); });
    button.addEventListener('keydown', function (event) {
      var keys = { ArrowRight: (index + 1) % panels.length, ArrowLeft: (index + panels.length - 1) % panels.length, Home: 0, End: panels.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault(); records[keys[event.key]].button.focus(); activate(keys[event.key], true);
    });
    panel.addEventListener('beforematch', function () { activate(index, true); });
    // Browser find and native focus can scroll a hidden-overflow frame. Convert
    // that movement into the same explicit page state as the paging buttons.
    frame.addEventListener('scroll', function () {
      if (!frame.scrollLeft || index !== active) return;
      var delta = frame.scrollLeft;
      frame.scrollLeft = 0;
      records[index].page += Math.round(delta / frame.clientWidth);
      render();
    });
    return { panel: panel, button: button, frame: frame, pages: pages, page: 0, count: 1 };
  });
  if (header) shell.append(header);
  else shell.classList.add('public-shell--headless');
  shell.append(sectionNav);
  // Controls every subject shares (such as distance units) stay above the tabs' content.
  var persistent = document.querySelector('[data-public-persistent]');
  if (persistent) { persistent.classList.add('public-persistent'); shell.append(persistent); }
  shell.append(stage, pager);
  document.body.appendChild(shell);
  // Empty legacy wrappers must not participate in layout after enhancement.
  Array.from(document.body.children).forEach(function (node) {
    if (node !== shell && !node.matches('script, .skip, .skip-link, .sbd-skip-link')) node.hidden = true;
  });
  document.querySelectorAll('.skip, .skip-link, .sbd-skip-link').forEach(function (link) { link.href = '#public-content'; });
  document.documentElement.classList.add('public-enhanced');
  function writeHistory() {
    var url = new URL(location.href);
    url.hash = records[active].panel.id;
    history.pushState({ publicPanel: active, publicPage: records[active].page }, '', url);
  }
  // Whether a subject needs the pager is settled from fresh layout: Chromium
  // reports a multi-column container's old scroll width for a frame or two
  // after its height changes, so pager changes are measured two frames later.
  // Each subject is tried without the pager once per shell size, so a subject
  // that fits only without it always reads as one page.
  var settling = false, tried = {};
  function settle() {
    if (settling) return;
    settling = true;
    shell.dataset.settling = 'true';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        settling = false;
        delete shell.dataset.settling;
        render();
      });
    });
  }
  function render() {
    var record = records[active];
    var width = record.frame.clientWidth;
    if (!width) return;
    record.count = Math.max(1, Math.ceil((record.pages.scrollWidth - 1) / width));
    record.page = Math.min(record.page, record.count - 1);
    record.pages.style.transform = 'translateX(' + (-record.page * width) + 'px)';
    previous.disabled = record.page === 0;
    next.disabled = record.page === record.count - 1;
    status.textContent = record.panel.dataset.publicPanel + ' · ' + (record.page + 1) + ' / ' + record.count;
    if (settling) return;
    var key = active + ':' + shell.clientWidth + 'x' + shell.clientHeight;
    if (record.count === 1) {
      pager.hidden = true;
    } else if (pager.hidden) {
      pager.hidden = false;
      settle();
    } else if (!tried[key]) {
      tried[key] = true;
      pager.hidden = true;
      settle();
    }
  }
  function activate(index, push) {
    active = index;
    records.forEach(function (record, i) {
      if (i === active) record.panel.removeAttribute('hidden');
      else record.panel.setAttribute('hidden', 'until-found');
      record.button.setAttribute('aria-selected', String(i === active));
      record.button.tabIndex = i === active ? 0 : -1;
    });
    render();
    if (push) writeHistory();
  }
  function reveal(target) {
    var index = records.findIndex(function (record) { return record.panel.contains(target) || record.panel === target; });
    if (index < 0) return;
    if (index !== active) activate(index, false);
    var record = records[active];
    var rect = target.getClientRects()[0];
    if (!rect || target === record.panel) return;
    var x = rect.left - record.frame.getBoundingClientRect().left + record.page * record.frame.clientWidth;
    record.page = Math.max(0, Math.floor((x + 1) / record.frame.clientWidth));
    render();
  }
  function route() {
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    var target = id && document.getElementById(id);
    if (!target) { activate(0, false); return; }
    reveal(target);
    if (history.state && Number.isInteger(history.state.publicPage) && history.state.publicPanel === active) {
      records[active].page = Math.max(0, history.state.publicPage); render();
    }
  }
  function turn(delta) {
    records[active].page += delta; render(); writeHistory();
  }
  // One step forward or back. At either end of a subject it opens the
  // neighbouring subject (its last page when stepping back).
  function step(delta) {
    var record = records[active];
    if (delta > 0 && record.page < record.count - 1) return turn(1);
    if (delta < 0 && record.page > 0) return turn(-1);
    var target = active + (delta > 0 ? 1 : -1);
    if (target < 0 || target >= records.length) return;
    records[target].page = delta > 0 ? 0 : Infinity;
    activate(target, true);
  }
  // Fit subjects and their long lists scroll inside their own region. Wheel,
  // swipe and keys over such a region scroll it and never turn the subject.
  function scroller(node, delta) {
    for (var el = node && node.nodeType === 1 ? node : node && node.parentElement; el && el !== shell; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      var overflow = getComputedStyle(el).overflowY;
      if (overflow !== 'auto' && overflow !== 'scroll') continue;
      if (!delta) return el;
      if (delta > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return el;
    }
    return null;
  }
  // Wheel and trackpad anywhere in the reader: one gesture turns one page.
  // Events closer together than 180 ms belong to the same gesture, including
  // trackpad momentum. Sideways scrolling over the tab rail scrolls the rail.
  var wheelSum = 0, wheelLast = 0, wheelDone = false;
  shell.addEventListener('wheel', function (event) {
    if (event.ctrlKey) return;
    var sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (sideways && event.target.closest && event.target.closest('.public-tabs')) return;
    var delta = sideways ? event.deltaX : event.deltaY;
    var now = event.timeStamp;
    if (now - wheelLast > 180) { wheelSum = 0; wheelDone = false; }
    wheelLast = now;
    if (wheelDone || !delta) return;
    if (!sideways && scroller(event.target, delta)) { wheelDone = true; return; }
    wheelSum += event.deltaMode ? delta * 40 : delta;
    if (Math.abs(wheelSum) < 40) return;
    wheelDone = true;
    step(wheelSum > 0 ? 1 : -1);
  }, { passive: true });
  // Touch: a swipe up or left turns forward, down or right turns back.
  var touchStart = null;
  stage.addEventListener('touchstart', function (event) {
    touchStart = event.touches.length === 1 && !scroller(event.target, 0) ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  }, { passive: true });
  stage.addEventListener('touchend', function (event) {
    if (!touchStart || !event.changedTouches.length) return;
    var dx = event.changedTouches[0].clientX - touchStart.x;
    var dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dy) >= 60 && Math.abs(dy) > Math.abs(dx) * 1.5) step(dy < 0 ? 1 : -1);
    else if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });
  // Keys turn pages from the content and page chrome; the tab list keeps its
  // own arrow, Home and End handling, and form fields keep their keys.
  var forwardKeys = { PageDown: 1, ArrowDown: 1, ArrowRight: 1 };
  var backKeys = { PageUp: 1, ArrowUp: 1, ArrowLeft: 1 };
  document.addEventListener('keydown', function (event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    var target = event.target;
    if (target.closest && target.closest('[role="tablist"], input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
    var delta = forwardKeys[event.key] ? 1 : backKeys[event.key] ? -1 : 0;
    if (!delta) return;
    if (scroller(target, 0)) return;
    event.preventDefault();
    step(delta);
  });
  previous.addEventListener('click', function () { turn(-1); });
  next.addEventListener('click', function () { turn(1); });
  stage.addEventListener('focusin', function (event) { reveal(event.target); });
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (!link) return;
    var url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    var id;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch (_) { return; }
    var target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    history.pushState(null, '', url);
    reveal(target);
    if (target === stage) stage.focus();
  });
  document.addEventListener('selectionchange', function () {
    var selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.anchorNode) return;
    var target = selection.anchorNode.nodeType === Node.ELEMENT_NODE
      ? selection.anchorNode : selection.anchorNode.parentElement;
    if (target) reveal(target);
  });
  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', route);
  new ResizeObserver(function () { render(); }).observe(stage);
  document.fonts.ready.then(render);
  window.addEventListener('load', function () { route(); render(); });
  activate(0, false); route();
}());
