// VanGoog review fixes (Dec 15, 2026): 404 theme values, transfer keys, console meta.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function run404({ saved = null, requested = null, systemDark = false } = {}) {
  const attributes = {};
  const listeners = {};
  const toggle = {
    hidden: true, textContent: '', attrs: {}, handlers: {},
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(name, fn) { this.handlers[name] = fn; },
  };
  const store = new Map(saved === null ? [] : [['av-theme-mode.v1', saved]]);
  const media = { matches: systemDark, addEventListener(name, fn) { listeners.media = fn; } };
  const document = {
    documentElement: { setAttribute(name, value) { attributes[name] = value; }, getAttribute(name) { return attributes[name] ?? null; } },
    getElementById(id) { return id === 'themeToggle' ? toggle : null; },
    addEventListener(name, fn) { listeners[name] = fn; },
  };
  const window = {
    location: { search: requested ? '?theme=' + requested : '' },
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    matchMedia: () => media,
  };
  vm.runInNewContext(read('js/av-landing-theme.js'), { window, document, URLSearchParams });
  listeners.DOMContentLoaded();
  return {
    theme: () => attributes['data-av-theme'],
    pressed: () => toggle.attrs['aria-pressed'],
    click: () => toggle.handlers.click(),
    systemChangesTo(dark) { media.matches = dark; listeners.media(); },
    stored: () => store.get('av-theme-mode.v1') ?? null,
  };
}

test('404 honours the homepage white/black values and the legacy light/dark values', () => {
  for (const [saved, theme] of [['white', 'light'], ['light', 'light'], ['black', 'dark'], ['dark', 'dark']]) {
    const page = run404({ saved });
    assert.equal(page.theme(), theme, saved);
    assert.equal(page.pressed(), String(theme === 'light'), saved + ' aria-pressed');
  }
});

test('404 follows prefers-color-scheme when the saved choice is system', () => {
  const light = run404({ saved: 'system', systemDark: false });
  assert.equal(light.theme(), 'light');
  light.systemChangesTo(true);
  assert.equal(light.theme(), 'dark');
  assert.equal(light.pressed(), 'false');
  const dark = run404({ saved: 'system', systemDark: true });
  assert.equal(dark.theme(), 'dark');
});

test('404 stays dark with nothing saved, and ?theme= still wins', () => {
  assert.equal(run404().theme(), 'dark');
  assert.equal(run404({ saved: 'black', requested: 'light' }).theme(), 'light');
});

test('404 toggle aria-pressed is true while the light appearance is on', () => {
  const page = run404({ saved: 'white' });
  assert.equal(page.pressed(), 'true');
  page.click();
  assert.equal(page.theme(), 'dark');
  assert.equal(page.pressed(), 'false');
  assert.equal(page.stored(), 'dark');
  page.click();
  assert.equal(page.pressed(), 'true');
});

test('avbydave.com data transfer carries the show-site and rail preferences', () => {
  const config = JSON.parse(read('scripts/domain-sites.json'));
  const site = config.sites.find((entry) => entry.id === 'avbydave');
  for (const key of ['av.showSite.v1', 'sbd.rail.v1', 'sbd.rail.sections.v1']) assert.ok(site.storage.keys.includes(key), key);
});

test('the console description matches bare /av/ reopening the last workspace', () => {
  for (const file of ['av/index.html', 'apps/av-suite/index.html']) {
    assert.match(read(file), /<meta name="description" content="[^"]*Reopens your last workspace; call up any panel\." \/>/, file);
    assert.doesNotMatch(read(file), /Opens on an empty workspace/, file);
  }
});
