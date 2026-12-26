/* Console Spec Guide: client-side search and filters over consoles.json.
   No storage, no tracking. Filters live in the query string so a view can be shared. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('cg-form'), q = $('cg-q'), brand = $('cg-brand'), size = $('cg-size'), sort = $('cg-sort');
  var legacy = $('cg-legacy'), wings = $('cg-wings'), body = $('cg-body'), table = $('cg-table');
  var status = $('cg-status'), empty = $('cg-empty'), results = $('cg-results');
  var detail = $('cg-detail'), listTitle = document.title, openId = null;
  var rows = [];
  var NP = 'Not published';
  var TYPE = { console: 'Console', wing: 'Wing', rack: 'Rack unit', panel: 'Touch panel', software: 'Software' };

  function sizeOf(r) {
    if (r.widthMm == null) return 'x';
    return r.widthMm < 600 ? 's' : (r.widthMm < 1000 ? 'm' : 'l');
  }
  function text(r) {
    return [r.brand, r.model, r.type, TYPE[r.type], r.status, r.width, r.depth, r.height, r.weight, r.caseWeight, r.capacity, r.dmxPorts, r.notes]
      .filter(Boolean).join(' ').toLowerCase();
  }
  function el(tag, cls, content) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (content != null) n.textContent = content;
    return n;
  }
  function cell(label, value, cls) {
    var td = el('td', cls);
    td.setAttribute('data-label', label);
    if (value == null || value === '') td.appendChild(el('span', 'cg-np', NP));
    else td.appendChild(document.createTextNode(value));
    return td;
  }
  function safeUrl(u) {
    try { var x = new URL(u); return x.protocol === 'https:' ? x.toString() : null; } catch (e) { return null; }
  }
  function queryString() {
    var params = new URLSearchParams();
    if (q.value.trim()) params.set('q', q.value.trim());
    if (brand.value) params.set('brand', brand.value);
    if (size.value) params.set('size', size.value);
    if (sort.value) params.set('sort', sort.value);
    if (!legacy.checked) params.set('legacy', '0');
    if (!wings.checked) params.set('wings', '0');
    var qs = params.toString();
    return qs ? '?' + qs : '';
  }
  function syncUrl() {
    try { history.replaceState(null, '', location.pathname + queryString() + location.hash); } catch (e) {}
  }
  function render() {
    var terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var list = rows.filter(function (r) {
      if (brand.value && r.brand !== brand.value) return false;
      if (size.value && sizeOf(r) !== size.value) return false;
      if (!legacy.checked && r.status !== 'current') return false;
      if (!wings.checked && r.type !== 'console') return false;
      return terms.every(function (t) { return r._text.indexOf(t) !== -1; });
    });
    var key = sort.value;
    list.sort(function (a, b) {
      if (key === 'w' || key === 'kg') {
        var f = key === 'w' ? 'widthMm' : 'weightKg';
        var av = a[f] == null ? Infinity : a[f], bv = b[f] == null ? Infinity : b[f];
        if (av !== bv) return av - bv;
      }
      return a._order - b._order;
    });
    body.textContent = '';
    list.forEach(function (r) {
      var tr = el('tr');
      var head = el('td', 'cg-head');
      head.setAttribute('data-label', 'Console');
      head.appendChild(el('span', 'cg-meta', r.brand));
      var model = el('span', 'cg-model');
      var ml = el('a', 'cg-modellink', r.model);
      ml.href = '#' + r.id;
      ml.id = 'cg-row-' + r.id;
      model.appendChild(ml);
      head.appendChild(model);
      var tags = el('span');
      tags.appendChild(el('span', 'cg-tag', TYPE[r.type] || r.type));
      if (r.status !== 'current') tags.appendChild(el('span', 'cg-tag', r.status));
      head.appendChild(el('br'));
      head.appendChild(tags);
      if (r.notes) head.appendChild(el('span', 'cg-note', r.notes));
      tr.appendChild(head);
      tr.appendChild(cell('Width', r.width));
      tr.appendChild(cell('Depth', r.depth));
      tr.appendChild(cell('Height', r.height));
      tr.appendChild(cell('Weight', r.weight));
      tr.appendChild(cell('In case', r.caseWeight));
      tr.appendChild(cell('Universes', r.capacity));
      tr.appendChild(cell('DMX ports', r.dmxPorts));
      var linkCell = el('td', 'cg-links');
      linkCell.setAttribute('data-label', 'Details');
      var more = el('a', null, 'Full specs \u2192');
      more.href = '#' + r.id;
      more.setAttribute('aria-label', 'Full specs for ' + r.brand + ' ' + r.model);
      linkCell.appendChild(more);
      tr.appendChild(linkCell);
      body.appendChild(tr);
    });
    table.hidden = list.length === 0;
    empty.hidden = list.length !== 0;
    status.textContent = 'Showing ' + list.length + ' of ' + rows.length + ' consoles.';
    syncUrl();
  }
  var SPECS = [['Width', 'width'], ['Depth', 'depth'], ['Height', 'height'], ['Weight', 'weight'], ['In case', 'caseWeight'], ['Universes / outputs', 'capacity'], ['DMX ports', 'dmxPorts']];
  var FIELD_NAME = { width: 'width', depth: 'depth', height: 'height', weight: 'weight', caseWeight: 'case weight', capacity: 'capacity', dmxPorts: 'DMX ports' };
  function ext(href, label, aria) {
    var a = el('a', 'cg-ext', label);
    a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', aria + ' (opens the maker\u2019s site in a new tab)');
    return a;
  }
  function findRow(id) {
    for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return rows[i];
    return null;
  }
  function buildDetail(r) {
    detail.textContent = '';
    var back = el('a', 'cg-back', '\u2190 All consoles');
    back.href = location.pathname + queryString();
    back.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      history.pushState(null, '', back.getAttribute('href'));
      route();
    });
    detail.appendChild(back);
    detail.appendChild(el('p', 'cg-meta', r.brand));
    var h = el('h2', null, r.model);
    h.id = 'cg-detail-title';
    detail.appendChild(h);
    var tags = el('p', 'cg-detail-tags');
    tags.appendChild(el('span', 'cg-tag', TYPE[r.type] || r.type));
    if (r.status !== 'current') tags.appendChild(el('span', 'cg-tag', r.status));
    detail.appendChild(tags);
    if (r.notes) detail.appendChild(el('p', 'cg-note', r.notes));

    var dl = el('dl', 'cg-specs');
    SPECS.forEach(function (pair) {
      var v = r[pair[1]];
      dl.appendChild(el('dt', null, pair[0]));
      var dd = el('dd');
      if (v == null || v === '') dd.appendChild(el('span', 'cg-np', NP)); else dd.appendChild(document.createTextNode(v));
      dl.appendChild(dd);
    });
    detail.appendChild(dl);

    var prod = safeUrl(r.productUrl), src = safeUrl(r.source);
    var fs = r.fieldSources || {}, seen = {}, extra = [];
    Object.keys(fs).forEach(function (k) {
      var u = safeUrl(fs[k]);
      if (!u) return;
      if (!seen[u]) { seen[u] = true; extra.push({ url: u, fields: [] }); }
      extra.filter(function (e) { return e.url === u; })[0].fields.push(FIELD_NAME[k] || k);
    });
    if (prod || src || extra.length) {
      var box = el('section', 'cg-sources');
      box.setAttribute('aria-label', 'Where these numbers come from');
      box.appendChild(el('h3', null, 'Where these numbers come from'));
      box.appendChild(el('p', 'cg-meta', 'Links to the manufacturer. They open in a new tab.'));
      var ul = el('ul');
      var add = function (node) { var li = el('li'); li.appendChild(node); ul.appendChild(li); };
      if (src) add(ext(src, 'Manufacturer spec \u2197', 'Manufacturer spec for ' + r.brand + ' ' + r.model));
      if (prod && prod !== src) add(ext(prod, 'Manufacturer product page \u2197', 'Manufacturer product page for ' + r.brand + ' ' + r.model));
      extra.forEach(function (e) {
        if (e.url === src || e.url === prod) return;
        add(ext(e.url, 'Also confirms ' + e.fields.join(', ') + ' \u2197', 'Second source for ' + r.model + ': ' + e.fields.join(', ')));
      });
      box.appendChild(ul);
      detail.appendChild(box);
    }

    var sibs = rows.filter(function (x) { return x.brand === r.brand && x.id !== r.id; });
    if (sibs.length) {
      var sb = el('section', 'cg-sibs');
      sb.appendChild(el('h3', null, 'More from ' + r.brand));
      var sl = el('ul');
      sibs.forEach(function (x) {
        var li = el('li'), a = el('a', null, x.model);
        a.href = '#' + x.id;
        li.appendChild(a); sl.appendChild(li);
      });
      sb.appendChild(sl);
      detail.appendChild(sb);
    }
  }
  function setListHidden(hide) {
    [form, status, results].forEach(function (n) { n.hidden = hide; });
    var lede = document.querySelector('.cg-lede'); if (lede) lede.hidden = hide;
    var cta = document.querySelector('.cg-cta'); if (cta) cta.hidden = hide;
    var about = document.querySelector('.cg-about'); if (about) about.hidden = hide;
    detail.hidden = !hide;
  }
  function route() {
    var id = decodeURIComponent((location.hash || '').replace(/^#/, ''));
    var r = id ? findRow(id) : null;
    if (r) {
      openId = r.id;
      buildDetail(r);
      setListHidden(true);
      document.title = r.brand + ' ' + r.model + ' specs | Console Spec Guide';
      window.scrollTo(0, 0);
      detail.focus({ preventScroll: true });
    } else {
      var wasOpen = openId;
      openId = null;
      setListHidden(false);
      document.title = listTitle;
      if (wasOpen) {
        var row = document.getElementById('cg-row-' + wasOpen);
        if (row) { row.scrollIntoView({ block: 'center' }); row.focus({ preventScroll: true }); }
      }
    }
  }
  function restore() {
    var p = new URLSearchParams(location.search);
    q.value = p.get('q') || '';
    if (p.get('brand')) brand.value = p.get('brand');
    // A brand that isn't in the list (old or hand-edited link) leaves the select
    // with nothing chosen; fall back to All brands.
    if (brand.selectedIndex < 0) brand.value = '';
    if (/^[smlx]$/.test(p.get('size') || '')) size.value = p.get('size');
    if (/^(w|kg)$/.test(p.get('sort') || '')) sort.value = p.get('sort');
    legacy.checked = p.get('legacy') !== '0';
    wings.checked = p.get('wings') !== '0';
  }
  function reset() { setTimeout(function () { legacy.checked = true; wings.checked = true; render(); }, 0); }

  fetch('consoles.json', { credentials: 'same-origin' })
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(function (data) {
      rows = (data.consoles || []).map(function (r, i) { r._order = i; r._text = text(r); return r; });
      var brands = [];
      rows.forEach(function (r) { if (brands.indexOf(r.brand) === -1) brands.push(r.brand); });
      brands.forEach(function (b) { var o = el('option', null, b); o.value = b; brand.appendChild(o); });
      restore();
      render();
      results.classList.remove('cg-loading');
      route();
      window.addEventListener('hashchange', route);
      window.addEventListener('popstate', route);
      ['input', 'change'].forEach(function (ev) { form.addEventListener(ev, render); });
      form.addEventListener('submit', function (e) { e.preventDefault(); });
      form.addEventListener('reset', reset);
      $('cg-empty-reset').addEventListener('click', function () { form.reset(); });
    })
    .catch(function () {
      results.classList.remove('cg-loading');
      status.textContent = 'The console list could not load. Try again, or open consoles.json directly.';
    });
})();
