/* AV by Dave landing: apply the saved theme before the stylesheet paints.
   The page ships dark in its HTML. An explicit ?theme=light or ?theme=dark wins;
   otherwise the saved av-theme-mode.v1 choice (shared with the AV by Dave home
   page and the AV tools) applies: white or light is light, black or dark is
   dark, and system follows the device's prefers-color-scheme. With nothing
   saved the page stays dark.
   This helper also owns the generated not-found page toggle. */
(function () {
  'use strict';
  var root = document.documentElement;
  var key = 'av-theme-mode.v1';
  var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var choice = null; /* the saved or requested value that decided the theme, if any */
  function resolve(value) {
    if (value === 'light' || value === 'white') return 'light';
    if (value === 'dark' || value === 'black') return 'dark';
    if (value === 'system') return systemDark && systemDark.matches ? 'dark' : 'light';
    return null;
  }
  var mode = 'dark';
  try {
    var requested = new URLSearchParams(window.location.search).get('theme');
    var saved = null;
    try { saved = window.localStorage.getItem(key); } catch (_) {}
    var fromRequest = requested === 'light' || requested === 'dark' ? resolve(requested) : null;
    var fromSaved = resolve(saved);
    if (fromRequest) { mode = fromRequest; choice = requested; }
    else if (fromSaved) { mode = fromSaved; choice = saved; }
  } catch (_) {}
  function paint() {
    root.setAttribute('data-av-theme', mode);
    var color = document.getElementById('altThemeColor');
    if (color) color.setAttribute('content', mode === 'dark' ? '#0a0d14' : '#f4f6f8');
  }
  paint();
  document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.getElementById('themeToggle');
    if (systemDark) {
      var onSystemChange = function () {
        if (choice !== 'system') return;
        mode = systemDark.matches ? 'dark' : 'light';
        paint();
        if (toggle) sync();
      };
      if (systemDark.addEventListener) systemDark.addEventListener('change', onSystemChange);
      else if (systemDark.addListener) systemDark.addListener(onSystemChange);
    }
    if (!toggle) return;
    function sync() {
      var dark = root.getAttribute('data-av-theme') === 'dark';
      toggle.textContent = dark ? 'Light mode' : 'Dark mode';
      toggle.setAttribute('aria-label', dark ? 'Use light mode' : 'Use dark mode');
      /* Pressed means the light appearance is on, so it reads true in light
         mode and false in dark mode (it was inverted before). */
      toggle.setAttribute('aria-pressed', String(!dark));
      toggle.hidden = false;
    }
    toggle.addEventListener('click', function () {
      mode = root.getAttribute('data-av-theme') === 'dark' ? 'light' : 'dark';
      choice = mode;
      paint();
      try { window.localStorage.setItem(key, mode); } catch (_) {}
      sync();
    });
    sync();
  });
}());
