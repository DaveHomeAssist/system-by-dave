'use strict';

// Which domain serves a page in this repository, per scripts/domain-sites.json.
// Release gates use it so the canonical URLs and sitemap entries they expect
// follow each site's cutover instead of naming systembydave.com.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const SOURCE_ORIGIN = 'https://systembydave.com';
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'domain-sites.json'), 'utf8'));

let registryPageEntries = null;

// Registry tools plus the registry's offline pages move with a registry site,
// matching scripts/stage_domain_sites.mjs.
function registryPages() {
  if (registryPageEntries) return registryPageEntries;
  const context = {};
  context.window = context;
  context.self = context;
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'sbd-registry.js'), 'utf8'), context);
  const registry = context.SBD_REGISTRY;
  const offline = typeof registry.offlineAssets === 'function' ? registry.offlineAssets() : registry.baseAssets;
  registryPageEntries = registry.tools.map((tool) => tool.href)
    .concat(offline.filter((asset) => /(?:\.html?|\/)$/i.test(asset)))
    .map((entry) => entry.replace(/^\.\//, ''));
  return registryPageEntries;
}

function siteFor(file) {
  const rel = String(file).replace(/^\/+/, '');
  for (const site of config.sites) {
    const entries = (site.pages || []).concat(site.registry ? registryPages() : []);
    const owns = entries.some((entry) => rel === entry
      || (entry.endsWith('/') && (rel.startsWith(entry) || `${rel}/` === entry)));
    if (owns) return site;
  }
  return null;
}

// The origin a page's canonical URL uses: its site's domain once that site has
// cut over, systembydave.com until then.
function originFor(file) {
  const site = siteFor(file);
  return site && site.cutover ? `https://${site.domain}` : SOURCE_ORIGIN;
}

const sitemaps = new Map();

function siteSitemap(siteId) {
  if (!sitemaps.has(siteId)) {
    if (!siteId) {
      sitemaps.set(siteId, fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8'));
    } else {
      const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'domain-sitemap-')), 'sitemap.xml');
      execFileSync('python3', [path.join(ROOT, 'scripts', 'gen_sitemap.py'), '--site', siteId, '--out', out], { cwd: ROOT, stdio: 'ignore' });
      sitemaps.set(siteId, fs.readFileSync(out, 'utf8'));
    }
  }
  return sitemaps.get(siteId);
}

// The sitemap that should list `file`: systembydave.com's committed sitemap,
// or the one generated for the site it moved to.
function sitemapFor(file) {
  const site = siteFor(file);
  return siteSitemap(site && site.cutover ? site.id : '');
}

function cutoverSites() {
  return config.sites.filter((site) => site.cutover);
}

// scripts/stage_domain_sites.mjs rewrites absolute links to a route that moved between two
// of these domains (a site's movedTo) in the published copy. Managed exports keep the
// previous domain in their committed bytes, so gates read them through the same rewrite.
function movedRouteRewrites() {
  const rewrites = [];
  for (const site of config.sites) {
    for (const [route, targetId] of Object.entries(site.movedTo || {})) {
      const target = config.sites.find((entry) => entry.id === targetId);
      if (!target || !target.cutover) continue;
      for (const host of [site.domain, `www.${site.domain}`]) rewrites.push([`https://${host}/${route}`, `https://${target.domain}/${route}`]);
    }
  }
  return rewrites.sort((a, b) => b[0].length - a[0].length);
}

function publishedText(text) {
  let out = String(text);
  for (const [from, to] of movedRouteRewrites()) out = out.split(from).join(to);
  return out;
}

// Pages that systembydave.com keeps only as redirect stubs after a site moved to
// its own repository (redirectOnly in scripts/domain-sites.json). Gates skip them.
function legacyRedirectPages() {
  const pages = new Set();
  for (const site of config.sites) if (site.redirectOnly) for (const file of site.redirectPages || []) pages.add(file);
  return pages;
}

module.exports = { legacyRedirectPages, SOURCE_ORIGIN, siteFor, originFor, sitemapFor, siteSitemap, cutoverSites, publishedText };
