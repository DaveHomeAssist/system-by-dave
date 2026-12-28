#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { SBD_REGISTRY } = require('../js/sbd-registry.js');
const { originFor, siteSitemap, cutoverSites, legacyRedirectPages } = require('./domain_sites_lib');
const { hasNoIndex, canonical, indexingPolicy, otherDomainOrigins } = require('./indexing_policy');

const ROOT = path.resolve(__dirname, '..');
const failures = [];

function fail(message) {
  failures.push(message);
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '_hat-in-ring-src') continue;
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(absolute, out);
    else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(path.relative(ROOT, absolute).split(path.sep).join('/'));
    }
  }
  return out;
}

function routeFor(file) {
  if (file === 'index.html') return '/';
  if (file.endsWith('/index.html')) return `/${file.slice(0, -10)}`;
  return `/${file}`;
}

function refreshTarget(source) {
  const match = source.match(/<meta\s+http-equiv=["']refresh["']\s+content=["'][^"']*url=([^"']+)["']/i);
  return match ? match[1] : '';
}

const domainConfig = JSON.parse(read('scripts/domain-sites.json'));
for (const site of domainConfig.sites) {
  for (const redirect of site.redirects || []) {
    const route = `/${String(redirect.path || '').replace(/^\/+/, '')}`;
    const xml = siteSitemap(site.id);
    const listed = `<loc>https://${site.domain}${route}</loc>`;
    if (xml.includes(listed)) fail(`${listed} is a noindex redirect and must stay out of the sitemap.`);
  }
}

const sitemap = read('sitemap.xml');
const sitemapRoutes = new Set(
  Array.from(sitemap.matchAll(/<loc>https:\/\/systembydave\.com([^<]*)<\/loc>/g), (match) => match[1] || '/')
);
// Pages that moved to another domain are listed in that site's generated sitemap.
for (const site of cutoverSites()) {
  const origin = `https://${site.domain}`.replace(/\./g, '\\.');
  for (const match of siteSitemap(site.id).matchAll(new RegExp(`<loc>${origin}([^<]*)</loc>`, 'g'))) sitemapRoutes.add(match[1] || '/');
}
const files = walk(ROOT);
const legacy = legacyRedirectPages();
const unlisted = files.filter((file) => !sitemapRoutes.has(routeFor(file)));
const robots = read('robots.txt');

// 146 includes the AV by Dave landing source and noindex alternative, Shader Practice relocation redirect, the /fmp-walk/ and /fmp-index/ redirects, the managed /fmp/house/ reference, and the
// /fmp/gear/, /fmp/build/ and /fmp/ptz/ pages that replaced Notion links on 2026-09-18,
// plus the four additional equipment explorers published on 2026-09-20, and the noindex
// FMP Camera Simulator (its page, standalone offline copy and app source) from 2026-09-23,
// the noindex offline copy of the ATEM HD8 ISO interactive guide from 2026-09-25, and the noindex
// /fmp/walk/ redirect to the walk's own origin from 2026-10-01, and the five noindex pages of the
// managed /cheesesteaks/ static export (map, rankings, neighborhoods, methodology, about) from 2026-10-01.
// AV Audio adds one nonpublic source page under apps/av-audio/. The seven new
// public application routes belong in the AV-origin sitemap through the registry,
// so they must not increase the count of tracked routes outside all sitemaps.
// Show Ops and Show Control add their nonpublic application source pages.
// The Shop native source entry adds one non-published application template.
// Infrastructure adds its non-published native source template.
// Front Office adds one non-published native source template; its public route is unchanged.
// The AV Suite shell adds its non-published source template under apps/av-suite/. From
// 2026-10-13 its av/ route was the noindex source of the avbydave.com home page, and the 34
// retired sheet pages are noindex redirect stubs into it (docs/av-suite-shell.md). From
// 2026-11-21 the home page source is av-home/ (noindex at its source path, one more route
// outside the sitemap) and av/ is indexable in the AV sitemap (one fewer), so the count holds.
// Equipment Lab adds its source template, original checklist and package return route.
// Eight original family entries now redirect into the shared console.
// The noindex Sync & Signal Field Kit page (field-kit/, docs/launch/README.md) adds one,
// and its buyers-only download page (field-kit/thanks/, noindex, reached from Stripe's
// after-payment redirect) adds one more. The noindex frame-sync/ short link (avbydave.com/frame-sync/,
// canonical to systembydave.com/demos/frame-sync.html, used in the frame sync reel) adds one more.
// Once checkout is open the Field Kit page joins the avbydave.com sitemap
// (scripts/field_kit_launch.mjs) and leaves this count. Main's 221 includes field-kit/
// unlisted and has no frame-sync/, so the open count stays 221 (field-kit listed,
// frame-sync unlisted) and the closed count is 222.
// Projctl adds two nonpublic relay pages: the control UI and passcode sign-in.
// The Frozen Monitor adds six noindex relay pages under apps/projctl/public/monitor/ (2026-11-14).
// The Frozen standalone house handoff and its local relay copy add two noindex crew reference pages.
// Pixel capture adds two noindex synthetic demo viewers.
// Frozen Startup Checks adds one noindex native app page.
// The Projctl show backup page adds one noindex relay role page, apps/projctl/public/show.html (2026-11-18).
// The Projctl power operator page adds one noindex relay page (apps/projctl/public/power.html).
// The Philly prototype (thephilly/, noindex, private working prototype) adds one.
// ProjectorThrow/ only forwards to ProjectorThrow/Stage3D.html, so the AV sitemap
// lists the final address instead (scripts/gen_sitemap.py REDIRECT_ONLY) and adds one.
const fieldKitListed = sitemapRoutes.has('/field-kit/');
// Envision and its portable layout editor are both direct-access routes.
// The private Envision coordinator adds one tracked noindex source template.
// Rehearsal Capture adds two noindex pages: the run-review/ forward from its first address
// and its pinned upstream viewer under apps/rehearsal-capture/upstream/ (docs/rehearsal-capture.md,
// 2026-11-26). Its avbydave.com route rehearsal-capture/ became indexable and is in the AV
// sitemap from 2026-12-06, so it left this count.
// The public Recipe Journal mirror is intentionally outside the sitemap.
// The six temporary Retreat Series preview pages are direct access only.
// Cross-Pollinate adds one direct-link playtest route at /puzzle/.
// The self-hosted Ion viewer adds four noindex pages under equipment-lab/viewers/ion/
// (workbench, camera rig, panel preview, and the Cartoni checklist).
// The noindex reader at teleprompter/ (avbydave.com/teleprompter/) adds one.
// It stays out of both sitemaps. The registry tool remains teleprompter.html.
// A shared calculation is selected by its URL fragment. The empty result shell stays unlisted.
if (sitemapRoutes.has('/av-search/result/') || (fs.existsSync(path.join(ROOT, 'av-search/result/index.html')) && !/content="noindex,follow"/.test(read('av-search/result/index.html')))) fail('The shared result shell must remain noindex.');
// The Follow the Picture film render stage adds one noindex source page (apps/follow-the-picture-film/stage.html, 2026-12-08).
// AV by Dave moved to its own repository: its sitemap is no longer generated here, so
// the routes that sitemap listed and that systembydave.com keeps as redirect stubs
// are now unlisted (noindex stubs), and the film stage source page left with it.
// The House Video front door source at housevideo-home/ is noindex; it is published at housevideo.app/ (one more).
// The AV by Dave source pages left this repository on 2026-12-15 (79 unlisted routes,
// all deleted files); Field Kit went with them, so there is one count.
// Rehearsal Capture left this repository on 2026-12-15 (run-review/ and the pinned
// upstream viewer, 2 unlisted routes); its systembydave.com URLs stay redirect stubs.
// Field Notes remains readable here. Only the AV blog owns the canonical URL.
if (sitemapRoutes.has('/demos/engineering-daily/')) fail('The Field Notes mirror must stay out of the sitemap.');
// 162 on main plus the one noindex housevideo-home/ front door source.
const expectedUnlisted = 163;
if (unlisted.length !== expectedUnlisted) fail(`Expected ${expectedUnlisted} tracked routes outside the sitemap; found ${unlisted.length}.`);
SBD_REGISTRY.tools.filter((tool) => tool.tag === 'Application').forEach((tool) => {
  const route = `/${tool.href}`;
  if (legacy.has(tool.href.endsWith('/') ? `${tool.href}index.html` : tool.href)) return;
  const source = read(tool.href.endsWith('/') ? `${tool.href}index.html` : tool.href);
  const consoleRedirect = source.includes('content="0;url=/av/?app=') && hasNoIndex(source) && canonical(source) === 'https://avbydave.com/';
  if (!sitemapRoutes.has(route) && !consoleRedirect) {
    fail(`Registered application ${route} is absent from the public sitemap; inspect its noindex and domain metadata.`);
  }
});

// The count above only detects new unlisted routes; this enforces the documented policy itself
// (scripts/indexing_policy.js) for every one of them.
const otherOrigins = otherDomainOrigins();
const policies = {};
unlisted.forEach((file) => {
  const policy = indexingPolicy(routeFor(file), read(file), robots, otherOrigins);
  if (!policy) fail(`${file} is outside the sitemap but has no noindex meta tag, robots.txt Disallow, or canonical URL on another published domain (${[...otherOrigins].join(', ')}).`);
  else policies[policy] = (policies[policy] || 0) + 1;
});

[
  '/camera-sim/',
  '/fmp-index/',
  '/fmp/',
  '/fmp-walk/',
  '/fmpwalk/',
  '/html/sbd-brand.html'
].forEach((route) => {
  if (!robots.includes(`Disallow: ${route}`)) fail(`robots.txt does not exclude internal/source route ${route}.`);
});

const hatFiles = files.filter((file) => file.startsWith('hat-in-ring/'));
if (hatFiles.length !== 82) fail(`Expected 82 Hat-in-Ring handoff routes; found ${hatFiles.length}.`);
hatFiles.forEach((file) => {
  const source = read(file);
  const target = refreshTarget(source);
  if (!hasNoIndex(source)) fail(`${file} is missing noindex.`);
  if (!target.startsWith('https://hatinring.com/')) fail(`${file} has an unexpected handoff target ${target || '(missing)'}.`);
  if (canonical(source) !== target) fail(`${file} canonical does not match its handoff target.`);
  if (sitemap.includes(`systembydave.com/${file.replace(/index\.html$/, '')}`)) fail(`${file} appears in the sitemap.`);
});

[
  'pixelforge/PixelForge Guide.html',
  'pixelforge/PixelForge Home.html',
  'pixelforge/PixelForge Logo.html',
  'pixelforge/PixelForge Onboarding.html',
  'pixelforge/PixelForge.html',
  'pixelforge/brand.html',
  'pixelforge/editor.html',
  'pixelforge/guide.html',
  'pixelforge/home.html',
  'pixelforge/logo.html',
  'pixelforge/onboarding.html',
  'pixelforge/templates.html'
].filter((file) => !legacyRedirectPages().has(file)).forEach((file) => {
  const source = read(file);
  if (!hasNoIndex(source)) fail(`${file} is missing noindex.`);
  if (canonical(source) !== `${originFor('pixelforge/')}/pixelforge/`) {
    fail(`${file} does not consolidate canonical signals under /pixelforge/.`);
  }
});

[
  ['av-workbook.html', 'https://avbydave.com/'],
  ['cueforge.html', 'https://systembydave.com/cueforge.html'],
  ['plotforge.html', 'https://plotforge-landing.vercel.app/'],
  ['marsscape/index.html', 'https://mixmash.games/mars/'],
  ['command53/index.html', 'https://systembydave.com/command53/']
].filter(([file]) => !legacyRedirectPages().has(file)).forEach(([file, expectedCanonical]) => {
  const source = read(file);
  if (!hasNoIndex(source)) fail(`${file} is missing noindex.`);
  if (canonical(source) !== expectedCanonical) fail(`${file} has the wrong canonical target.`);
});

// /fmp-walk/ is the hyphenated address people type for the managed /fmpwalk/ release.
const fmpWalkAlias = read('fmp-walk/index.html');
if (!hasNoIndex(fmpWalkAlias)) fail('fmp-walk/index.html is missing noindex.');
if (refreshTarget(fmpWalkAlias) !== '/fmpwalk/') fail('fmp-walk/index.html does not refresh to /fmpwalk/.');
if (!fmpWalkAlias.includes('location.replace("/fmpwalk/" + location.search + location.hash)')) fail('fmp-walk/index.html does not preserve query and hash when redirecting.');
if (canonical(fmpWalkAlias) !== `${originFor('fmpwalk/')}/fmpwalk/`) fail('fmp-walk/index.html canonical does not match its redirect target.');
if (sitemapRoutes.has('/fmp-walk/')) fail('fmp-walk/index.html appears in the sitemap.');

// /fmp-index/ is retired: the /fmp/ hub is the one FMP directory, so the old index redirects to it.
const fmpIndexAlias = read('fmp-index/index.html');
if (!hasNoIndex(fmpIndexAlias)) fail('fmp-index/index.html is missing noindex.');
if (refreshTarget(fmpIndexAlias) !== '/fmp/') fail('fmp-index/index.html does not refresh to /fmp/.');
if (!fmpIndexAlias.includes('location.replace("/fmp/" + location.search + location.hash)')) fail('fmp-index/index.html does not preserve query and hash when redirecting.');
if (canonical(fmpIndexAlias) !== `${originFor('fmp/')}/fmp/`) fail('fmp-index/index.html canonical does not match its redirect target.');
if (sitemapRoutes.has('/fmp-index/')) fail('fmp-index/index.html appears in the sitemap.');

if (!hasNoIndex(read('html/sbd-brand.html'))) fail('html/sbd-brand.html is missing noindex.');

if (failures.length) {
  console.error('Indexing policy verification failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`Indexing policy verification passed (sitemap=${sitemapRoutes.size}, trackedHtml=${files.length}, unlisted=${unlisted.length} ${JSON.stringify(policies)}, hatHandoffs=${hatFiles.length}).`);
