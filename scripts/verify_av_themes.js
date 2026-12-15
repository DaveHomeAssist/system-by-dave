#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const failures = [];

function read(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function fail(message) {
  failures.push(message);
}

function registry() {
  const context = {};
  vm.createContext(context);
  vm.runInContext(read('js/sbd-registry.js'), context);
  return context.SBD_REGISTRY;
}

function routeFile(href) {
  return href.endsWith('/') ? path.posix.join(href, 'index.html') : href;
}

const avRegistry = registry();
const SYSTEM_THEME_EXCEPTIONS = new Set(['throwline']);
const routes = [
  { id: 'av-suite', href: 'av/', file: 'av/index.html' },
  ...avRegistry.tools
    .filter((tool) => !SYSTEM_THEME_EXCEPTIONS.has(tool.id) && !tool.retired)
    .map((tool) => ({ ...tool, file: routeFile(tool.href) }))
];

const themeCss = read('css/av-theme.css');
[
  '--av-bg', '--av-surface', '--av-text', '--av-accent', '--av-focus',
  '--av-success', '--av-warning', '--av-danger', 'prefers-color-scheme: dark',
  'html[data-av-theme="white"]', 'html[data-av-theme="black"]'
].forEach((token) => {
  if (!themeCss.includes(token)) fail(`css/av-theme.css is missing ${token}.`);
});

// Shared descendant rules are palette defaults. They must stay at the
// specificity of `html[data-av-theme]` alone so page-local state selectors
// (current tab, current step, pressed segment) keep winning. A chained
// `:not(.x)` silently adds a class weight and hides those states.
[
  'html[data-av-theme] :where(button, .btn, .button-link, .file-button):where(:not(.primary, .pri, .danger)) {',
  'html[data-av-theme] :where(button, .btn, .button-link, .file-button):where(:not(.primary, .pri, .danger)):hover {'
].forEach((selector) => {
  if (!themeCss.includes(selector)) {
    fail(`css/av-theme.css no longer declares the low-specificity control default "${selector.slice(0, -2)}".`);
  }
});

themeCss.split('\n').forEach((line, index) => {
  if (!line.startsWith('html[data-av-theme] ')) return;
  if (!line.replace(/:where\(:not\(/g, '').includes(':not(')) return;
  fail(`css/av-theme.css line ${index + 1} raises a shared default's specificity with a bare :not(); wrap the exclusion in :where(:not(…)).`);
});

const legacyStubs = require('./domain_sites_lib').legacyRedirectPages();
routes.forEach((route) => {
  // Kept on systembydave.com only as a redirect stub to avbydave.com.
  if (legacyStubs.has(route.file)) return;
  const html = read(route.file);
  // Family redirect stubs inherit the destination console's theme. Their exact
  // destinations and retained source packs are gated by verify_av_suite.js.
  if (/<meta http-equiv="refresh" content="0;url=\/av\/\?app=/.test(html)
      && html.includes('noindex,follow') && html.includes('location.replace(target.pathname + target.search)')) return;
  const escapedId = route.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Converted specialists follow the light-first contract; older shells retain their existing opt-in.
  const expectedTheme = ['equipment-lab', 'ontrack'].includes(route.id) ? 'light' : 'system';
  if (!new RegExp(`<html[^>]+data-av-theme="${expectedTheme}"[^>]+data-av-tool="${escapedId}"`, 'i').test(html)) {
    fail(`${route.file} does not opt into the ${expectedTheme} AV theme as ${route.id}.`);
  }

  if (route.id === 'throwline') {
    if (!/id="themeColor"/.test(html) || !/prefers-color-scheme: dark/.test(html)) {
      fail(`${route.file} does not initialize Throwline from the system preference.`);
    }
  } else {
    // The AV by Dave console wears the Gaffer and Call Sheet chrome (css/av-theme.css).
    const lightChrome = route.id === 'av-suite' ? '#F3F2EC' : '#EEE8DF';
    const darkChrome = route.id === 'av-suite' ? '#0F0F0E' : '#0C1016';
    if (route.id !== 'av-workbook' && !html.includes(`name="theme-color" content="${lightChrome}" media="(prefers-color-scheme: light)"`)) {
      fail(`${route.file} is missing the Warm Paper browser-chrome color.`);
    }
    if (route.id !== 'av-workbook' && !html.includes(`name="theme-color" content="${darkChrome}" media="(prefers-color-scheme: dark)"`)) {
      fail(`${route.file} is missing the Stage Slate browser-chrome color.`);
    }
  }

  if (route.id === 'av-workbook') {
    const sourceCss = read('apps/av-workbook/src/styles.css');
    if (!/@import "\.\.\/\.\.\/\.\.\/css\/av-theme\.css"/.test(sourceCss)) {
      fail('AV Workbook does not import the shared theme from source.');
    }
    const workbookSource = read('apps/av-workbook/index.html');
    if (!workbookSource.includes('src="../js/av-theme-mode.js"')) {
      fail('AV Workbook does not apply the shared theme before the app bundle loads.');
    }
    if (!/data-av-theme="system"/.test(workbookSource) || /data-av-theme-lock=/.test(workbookSource)) {
      fail('AV Workbook must follow the shared light, dark and system theme choices.');
    }
    if (!/content="#EEE8DF" media="\(prefers-color-scheme: light\)" data-av-theme-color="light"/.test(workbookSource)
      || !/content="#0C1016" media="\(prefers-color-scheme: dark\)" data-av-theme-color="dark"/.test(workbookSource)) {
      fail('AV Workbook browser chrome is missing the light and dark colors.');
    }
  } else {
    const expectedHref = route.file.includes('/') ? '../css/av-theme.css' : 'css/av-theme.css';
    const hrefIndex = html.indexOf(`href="${expectedHref}"`);
    if (hrefIndex === -1) fail(`${route.file} does not load ${expectedHref}.`);
    else if (hrefIndex < html.lastIndexOf('</style>')) {
      fail(`${route.file} loads the shared theme before its page-local styles.`);
    }
  }
});

// Show Board retired into Show Ops on 2026-10-13; its stub carries no theme of its own.

const pixelForge = read('pixelforge/index.html');
if (!legacyStubs.has('pixelforge/index.html') && !pixelForge.includes('src="../js/av-theme.js"')) {
  fail('PixelForge does not synchronize its compiled editor preference before boot.');
}

const offlineAssets = avRegistry.offlineAssets();
['./css/av-theme.css', './js/av-theme.js', './js/av-theme-mode.js'].forEach((asset) => {
  if (!offlineAssets.includes(asset)) fail(`${asset} is missing from the AV offline cache.`);
});

const audit = read('docs/av-suite-theme-audit-2026-08-12.md');
avRegistry.tools.filter((tool) => !SYSTEM_THEME_EXCEPTIONS.has(tool.id) && !tool.retired).forEach((tool) => {
  if (!audit.includes(`| ${tool.name} |`) || !audit.includes(`\`${tool.href.startsWith('/') ? tool.href : `/${tool.href}`}\``)) {
    fail(`Theme audit does not record ${tool.name} (${tool.href}).`);
  }
});

if (failures.length) {
  console.error('AV theme verification failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`AV theme verification passed (${avRegistry.tools.filter((tool) => !tool.retired).length} tools + console, registry=${avRegistry.version}).`);
