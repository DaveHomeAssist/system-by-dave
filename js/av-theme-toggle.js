/* Light and dark toggle for AV reader pages (WEB-1). Shares av-theme-mode.v1
   with the AV by Dave homepage and console; av-theme-mode.js applies it first. */
(function () {
  'use strict';
  var root = document.documentElement;
  var key = 'av-theme-mode.v1';
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() {
    var mode = root.getAttribute('data-av-theme');
    return mode === 'dark' || mode === 'black' || (mode === 'system' && systemDark.matches);
  }
  function applyColor() {
    var dark = isDark();
    document.querySelectorAll('meta[name="theme-color"][data-av-theme-color]').forEach(function (meta) {
      var match = meta.getAttribute('data-av-theme-color') === (dark ? 'dark' : 'light');
      meta.setAttribute('media', match ? 'all' : 'not all');
    });
  }
  function mount() {
    var host = document.querySelector('[data-public-header]');
    if (!host || host.querySelector('.public-theme-toggle')) return;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'public-theme-toggle';
    function sync() {
      var dark = isDark();
      button.textContent = dark ? 'Light mode' : 'Dark mode';
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', 'Use ' + (dark ? 'light' : 'dark') + ' mode');
    }
    button.addEventListener('click', function () {
      var next = isDark() ? 'white' : 'black';
      root.setAttribute('data-av-theme', next);
      try { localStorage.setItem(key, next); } catch (_) {}
      applyColor();
      sync();
    });
    systemDark.addEventListener('change', function () { applyColor(); sync(); });
    sync();
    host.appendChild(button);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
}());
