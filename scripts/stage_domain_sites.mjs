#!/usr/bin/env node
// Stage the sites this repository publishes on other domains.
//
// scripts/domain-sites.json names each site, the pages that move to it, and the
// browser storage its tools own. For every site this script copies those pages
// plus every asset they reference into <out>/<site-id>/, adds the site's own
// home page or redirect, 404 page, robots.txt, CNAME, provenance and data-transfer page,
// then checks that every local reference resolves inside the staged site.
//
// With --site-root <dir> (the staged systembydave.com webroot), a site whose
// "cutover" is true has its pages replaced by redirect stubs that offer to move
// saved browser data first. Before cutover the webroot is left untouched.
//
//   node scripts/stage_domain_sites.mjs --out _sites --site-root _site   # CI
//   node scripts/stage_domain_sites.mjs --check                          # gate
//
// Local testing only: --simulate stages every site as if cut over, pointing the
// stubs and the transfer handshake at local servers given by --source-origin and
// --site-origin <id>=<origin>. Stale canonical links are warnings in simulation.
import fs from 'node:fs';
import fieldNotes from './engineering_daily_history.cjs';
import os from 'node:os';
import { publicNameProblems } from './av_public_names.mjs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FIELD_KIT_PAGE, stagedFieldKitPage } from './field_kit_launch.mjs';

// AV by Dave's own privacy policy source (docs/ is never published on systembydave.com).
const AVBYDAVE_PRIVACY_SOURCE = 'docs/avbydave/privacy-policy.src';
import { stampFavicons } from './favicon_links.mjs';
import { applyManagedSiteMirrors } from './managed_site_mirrors.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_FILE = 'scripts/domain-sites.json';
const SKIP_DIRS = new Set(['node_modules', '.git', '.github', '_site', '_sites']);
const SKIP_FILES = new Set(['.DS_Store', '.agent-claim']);
// Development-only files that sit beside published tools (browser probes, unit
// tests, release notes, package code they import) are never part of a site.
const DEV_FILE = /(?:^|\/)(?:node_modules\/|[^/]*\.test\.[cm]?[jt]s$|(?:[^/]*[-_.])?probe\.[cm]?[jt]s$|(?:CHANGELOG|README)\.md$)/i;
// Vendored code and the integrity-checked Equipment Lab package keep their notices.
const isDevFile = (rel) => DEV_FILE.test(rel) && !/(?:^|\/)vendor\//.test(rel) && !rel.startsWith('equipment-lab/data/');
const TRANSFER_ASSETS = ['js/domain-storage.js', 'js/domain-transfer.js', 'css/domain-move.css'];
const RETIRED_WORKER = 'av-suite-worker.js';

function parseArgs(argv) {
  const args = { siteOrigins: {} };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = () => {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) throw new Error(`Missing value for ${arg}`);
      i += 1;
      return next;
    };
    if (arg === '--check') args.check = true;
    else if (arg === '--out') args.out = value();
    else if (arg === '--site-root') args.siteRoot = value();
    else if (arg === '--simulate') args.simulate = true;
    else if (arg === '--source-origin') args.sourceOrigin = value();
    else if (arg === '--site-origin') {
      const [id, origin] = value().split('=');
      if (!id || !origin) throw new Error('--site-origin expects <id>=<origin>');
      args.siteOrigins[id] = origin.replace(/\/+$/, '');
    } else throw new Error(`Unknown argument: ${arg}`);
  }
  if (args.check && (args.out || args.siteRoot)) throw new Error('--check stages into a temporary directory; do not combine it with --out or --site-root.');
  if (args.simulate && !args.sourceOrigin) throw new Error('--simulate needs --source-origin and a --site-origin for every site, so stubs never name a real domain.');
  return args;
}

const abs = (rel) => path.join(ROOT, rel);
const read = (rel) => fs.readFileSync(abs(rel), 'utf8');
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function loadRegistry() {
  const context = {};
  context.window = context;
  context.self = context;
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(read('js/sbd-registry.js'), context, { filename: 'js/sbd-registry.js' });
  if (!context.SBD_REGISTRY) throw new Error('js/sbd-registry.js did not define SBD_REGISTRY.');
  return context.SBD_REGISTRY;
}

function listTree(rel) {
  const out = [];
  const walk = (dir, prefix) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name) || SKIP_FILES.has(entry.name)) continue;
      const child = `${prefix}${entry.name}`;
      if (entry.isDirectory()) walk(path.join(dir, entry.name), `${child}/`);
      else if (entry.isFile() && !isDevFile(child)) out.push(child);
    }
  };
  walk(abs(rel), rel);
  return out.sort();
}

function expandEntry(entry) {
  const rel = entry.replace(/^\.\//, '');
  if (!rel) throw new Error(`Empty site entry "${entry}".`);
  if (rel.endsWith('/')) {
    if (!fs.existsSync(abs(rel)) || !fs.statSync(abs(rel)).isDirectory()) throw new Error(`${rel} is not a directory.`);
    return listTree(rel);
  }
  if (!fs.existsSync(abs(rel)) || !fs.statSync(abs(rel)).isFile()) throw new Error(`${rel} does not exist.`);
  return [rel];
}

// Pages move with the site: at cutover systembydave.com serves redirect stubs in
// their place. Assets are copies; systembydave.com keeps serving its own.
function siteEntries(site, registry) {
  const pages = new Set();
  const assets = new Set();
  for (const entry of site.pages || []) expandEntry(entry).forEach((file) => pages.add(file));
  if (site.registry) {
    // The registry's offline list is what the suite's service worker caches:
    // every HTML page in it moves with the site; everything else is copied.
    for (const tool of registry.tools) expandEntry(tool.href).forEach((file) => pages.add(file));
    for (const asset of offlineAssets(registry)) {
      expandEntry(asset).forEach((file) => {
        if (pages.has(file)) return;
        if (/\.html?$/i.test(file)) pages.add(file);
        else assets.add(file);
      });
    }
  }
  for (const entry of site.assets || []) expandEntry(entry).forEach((file) => assets.add(file));
  for (const file of TRANSFER_ASSETS) assets.add(file);
  return { pages, assets };
}

function offlineAssets(registry) {
  return typeof registry.offlineAssets === 'function' ? registry.offlineAssets() : registry.baseAssets;
}

// A service worker install fails outright when any cached URL is missing, so
// every offline asset must be part of the staged site.
function checkOffline(site, registry, files) {
  if (!site.registry) return [];
  return offlineAssets(registry).map((asset) => asset.replace(/^\.\//, '')).map((asset) => (
    asset.endsWith('/') ? `${asset}index.html` : asset
  )).filter((file) => !files.has(file)).map((file) => `the registry's offline asset ${file} is not in the staged site; the service worker would fail to install.`);
}

function storagePolicy(site, registry) {
  const revision = site.storage.revision ?? 1;
  if (!Number.isSafeInteger(revision) || revision < 1) throw new Error(`${site.id} storage revision must be a positive integer.`);
  const keys = new Set(site.storage.keys || []);
  if (site.storage.registryKeys) {
    for (const tool of registry.tools) for (const item of tool.storageKeys || []) keys.add(item.key);
  }
  // A page that cannot parse its saved value keeps the original under "<key>.unreadable"
  // (docs/av-suite-consolidation-stage0.md); that copy travels and is backed up with its key.
  for (const key of [...keys]) keys.add(`${key}.unreadable`);
  return {
    keys: [...keys].sort(),
    prefixes: [...(site.storage.prefixes || [])].sort(),
    indexedDB: [...(site.storage.indexedDB || [])].sort(),
    revision
  };
}

// ---------- reference extraction ----------

const HTML_ATTR = /\s(?:href|src|poster|action|data-src|data-href)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const HTML_SRCSET = /\ssrcset\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const HTML_STYLE_ATTR = /\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const META_REFRESH = /<meta[^>]+http-equiv\s*=\s*["']refresh["'][^>]*content\s*=\s*["'][^"']*url\s*=\s*([^"'\s>]+)/gi;
const SCRIPT_BLOCK = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
const META_TAG = /<meta\b[^>]*>/gi;
const SOURCE_URL = /https:\/\/(?:www\.)?systembydave\.com\/[^"'\\\s<>)]*/g;
const STYLE_BLOCK = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
const CSS_URL = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/gi;
const CSS_IMPORT = /@import\s+(?:"([^"]+)"|'([^']+)')/gi;
const JS_REFS = [
  /\b(?:import|export)\s[^'";]*?\bfrom\s*(["'])([^"']+)\1/g,
  /\bimport\s*\(\s*(["'])([^"']+)\1\s*\)/g,
  /\bimport\s*(["'])([^"']+)\1/g,
  /\bnew\s+(?:Shared)?Worker\s*\(\s*(["'])([^"']+)\1/g,
  /\bserviceWorker\.register\s*\(\s*(["'])([^"']+)\1/g,
  /\bnew\s+URL\s*\(\s*(["'])([^"']+)\1\s*,\s*import\.meta\.url/g
];
// Script-built navigation is only unambiguous when it is root-relative: a
// relative string in shared code resolves against whichever page runs it.
const JS_ROOT_LINKS = [
  /\.href\s*=\s*(["'])(\/[^"']*)\1/g,
  /\blocation(?:\.href)?\s*=\s*(["'])(\/[^"']*)\1/g,
  /\blocation\.(?:assign|replace)\s*\(\s*(["'])(\/[^"']*)\1/g,
  /\bwindow\.open\s*\(\s*(["'])(\/[^"']*)\1/g,
  /\bfetch\s*\(\s*(["'])(\/[^"']*)\1/g
];
const IMPORT_SCRIPTS = /\bimportScripts\s*\(([^)]*)\)/g;

function htmlRefs(text) {
  const refs = [];
  const inline = [];
  const styles = [];
  const markup = text
    .replace(SCRIPT_BLOCK, (whole, attrs, body) => {
      if (/\btype\s*=\s*["']importmap["']/i.test(attrs)) {
        try {
          const map = JSON.parse(body);
          for (const scope of [map.imports || {}, ...Object.values(map.scopes || {})]) refs.push(...Object.values(scope));
        } catch {
          // An unparsable import map is the page's own bug; the browser rejects it too.
        }
      } else if (/\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs)) {
        // Structured data names canonical URLs; only systembydave.com ones matter here.
        refs.push(...(body.match(SOURCE_URL) || []));
      } else if (!/\bsrc\s*=/i.test(attrs) && !/\btype\s*=\s*["'](?:application\/json|text\/(?:template|plain))["']/i.test(attrs)) {
        inline.push(body);
      }
      return `<script${attrs}></script>`;
    })
    .replace(STYLE_BLOCK, (whole, body) => {
      styles.push(body);
      return '';
    });
  for (const m of markup.matchAll(HTML_ATTR)) refs.push(m[1] ?? m[2]);
  for (const m of markup.matchAll(HTML_SRCSET)) {
    for (const candidate of (m[1] ?? m[2]).split(',')) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) refs.push(url);
    }
  }
  for (const m of markup.matchAll(META_REFRESH)) refs.push(m[1]);
  // og:url and twitter:url name the page's canonical address like rel=canonical does.
  for (const [tag] of markup.matchAll(META_TAG)) {
    if (!/(?:property|name)\s*=\s*["'](?:og:url|twitter:url)["']/i.test(tag)) continue;
    const content = tag.match(/\scontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (content) refs.push(content[1] ?? content[2]);
  }
  for (const m of markup.matchAll(HTML_STYLE_ATTR)) refs.push(...cssRefs(m[1] ?? m[2]));
  for (const body of styles) refs.push(...cssRefs(body));
  for (const body of inline) refs.push(...jsRefs(body));
  return refs;
}

function cssRefs(text) {
  const refs = [];
  for (const m of text.matchAll(CSS_URL)) refs.push(m[1] ?? m[2] ?? m[3]);
  for (const m of text.matchAll(CSS_IMPORT)) refs.push(m[1] ?? m[2]);
  return refs;
}

function jsRefs(text) {
  const refs = [];
  for (const pattern of JS_REFS) for (const m of text.matchAll(pattern)) refs.push(m[2]);
  for (const m of text.matchAll(IMPORT_SCRIPTS)) {
    for (const s of m[1].matchAll(/(["'])([^"']+)\1/g)) refs.push(s[2]);
  }
  for (const pattern of JS_ROOT_LINKS) for (const m of text.matchAll(pattern)) refs.push(m[2]);
  // Bare specifiers resolve through an import map; only paths are files.
  return refs.filter((ref) => /^(?:\.{1,2}\/|\/)/.test(ref));
}

function manifestRefs(text) {
  try {
    const manifest = JSON.parse(text);
    return [manifest.start_url, manifest.scope, ...(manifest.icons || []).map((icon) => icon.src)].filter(Boolean);
  } catch {
    return [];
  }
}

function referencesIn(file) {
  const ext = path.extname(file).toLowerCase();
  if (!['.html', '.htm', '.css', '.js', '.mjs', '.webmanifest'].includes(ext) && !file.endsWith('manifest.json')) return [];
  const text = read(file);
  if (ext === '.html' || ext === '.htm') return htmlRefs(text);
  if (ext === '.css') return cssRefs(text);
  if (ext === '.js' || ext === '.mjs') return jsRefs(text);
  return manifestRefs(text);
}

// ---------- resolution ----------

const SOURCE_HOSTS = new Set(['systembydave.com', 'www.systembydave.com']);

function isDirectory(rel) {
  return rel === '' || (fs.existsSync(abs(rel)) && fs.statSync(abs(rel)).isDirectory());
}

function resolveRef(file, raw, site) {
  let ref = String(raw || '').trim();
  if (!ref || ref.startsWith('#')) return { kind: 'skip' };
  if (/\$\{|\{\{|<%|['"]\s*\+|\+\s*['"]|\\/.test(ref)) return { kind: 'skip' };
  if (ref.startsWith('//')) ref = `https:${ref}`;
  if (/^[a-z][a-z0-9+.-]*:/i.test(ref) && !/^https?:/i.test(ref)) return { kind: 'skip' };
  let pathname;
  if (/^https?:/i.test(ref)) {
    let url;
    try { url = new URL(ref); } catch { return { kind: 'skip' }; }
    const host = url.host.toLowerCase();
    if (SOURCE_HOSTS.has(host)) return { kind: 'source', path: decodeURIComponent(url.pathname) };
    // A site that took over routes from another domain (that site's movedTo) still finds
    // absolute links to those routes on the previous domain; they name its own files.
    const alias = (site.aliasRoutes || []).find((entry) => (host === entry.domain || host === `www.${entry.domain}`)
      && entry.routes.some((route) => url.pathname.startsWith(`/${route}`) || url.pathname === `/${route.replace(/\/$/, '')}`));
    if (!alias && host !== site.domain && host !== `www.${site.domain}`) return { kind: 'skip' };
    pathname = decodeURIComponent(url.pathname);
  } else {
    const clean = ref.split(/[?#]/)[0];
    if (!clean) return { kind: 'skip' };
    let decoded;
    try { decoded = decodeURIComponent(clean); } catch { decoded = clean; }
    pathname = decoded.startsWith('/') ? decoded : `/${path.posix.join(path.posix.dirname(file), decoded)}`;
    if (decoded.endsWith('/') && !pathname.endsWith('/')) pathname += '/';
  }
  const normalized = path.posix.normalize(pathname);
  if (normalized.startsWith('/..') || normalized.startsWith('..')) return { kind: 'escape', path: normalized };
  let rel = normalized.replace(/^\/+/, '');
  if (rel === '' || rel === '.' || rel === 'index.html') return { kind: 'home' };
  if (rel.endsWith('/') || isDirectory(rel)) rel = `${rel.replace(/\/+$/, '')}/index.html`;
  return { kind: 'local', path: rel };
}

function routeFor(file) {
  return file.endsWith('/index.html') ? file.slice(0, -'index.html'.length) : file;
}

// Walk every reference from the site's files. Referenced assets join the site;
// a reference to a systembydave.com page the site does not carry is an error,
// because it would 404 on the new domain.
function movedSiteFor(rel, movedIndex) {
  const clean = rel.replace(/^\/+/, '');
  return movedIndex.get(clean) || movedIndex.get(`${clean.replace(/\/+$/, '')}/`) || movedIndex.get(`${clean.replace(/\/+$/, '')}/index.html`) || null;
}

function closeSite(site, entries, generated, movedIndex, simulate) {
  const files = new Set([...entries.pages, ...entries.assets]);
  const queue = [...files];
  const problems = [];
  const warnings = [];
  while (queue.length) {
    const file = queue.shift();
    for (const raw of referencesIn(file)) {
      const target = resolveRef(file, raw, site);
      if (target.kind === 'skip' || target.kind === 'home') continue;
      if (target.kind === 'escape') {
        problems.push(`${file}: "${raw}" climbs above the site root.`);
        continue;
      }
      if (target.kind === 'source') {
        // An absolute systembydave.com link keeps working until the page it names
        // moves; from then on it must name the page's new domain directly.
        const moved = movedSiteFor(target.path, movedIndex);
        if (moved && moved.cutover) {
          (simulate ? warnings : problems).push(`${file}: "${raw}" points at systembydave.com, but that page moved; use https://${moved.site.domain}${target.path}.`);
        }
        continue;
      }
      const rel = target.path;
      if (files.has(rel) || generated.has(rel) || isDevFile(rel)) continue;
      if (!fs.existsSync(abs(rel))) {
        warnings.push(`${file}: "${raw}" -> ${rel} does not exist in the repository.`);
        continue;
      }
      if (/\.html?$/i.test(rel)) {
        problems.push(`${file}: "${raw}" links to the systembydave.com page /${routeFor(rel)}, which ${site.domain} does not serve. Link to https://systembydave.com/${routeFor(rel)} instead.`);
        continue;
      }
      files.add(rel);
      entries.assets.add(rel);
      queue.push(rel);
    }
  }
  return { files, problems, warnings };
}

// ---------- generated files ----------

function sourceCommit() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

const REDIRECT_STYLE = ':root{color-scheme:light dark}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;background:#fff;color:#1b1b1b;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center}main{max-width:34rem}a{color:#9a4525;display:inline-block;padding:12px 4px}.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px}@media (prefers-color-scheme:dark){body{background:#0f1115;color:#eee}a{color:#f0a37f}}';

function redirectPage(site, redirect) {
  const target = String(redirect.target || '');
  const title = escapeHtml(redirect.title || site.name);
  const description = escapeHtml(redirect.description || `${redirect.title || site.name} continues at ${target}.`);
  const safeTarget = escapeHtml(target);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${safeTarget}">
<meta name="robots" content="noindex,follow">
<meta name="theme-color" content="#0C1016">
<meta http-equiv="refresh" content="0; url=${safeTarget}">
<style>${REDIRECT_STYLE}</style>
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head>
<body>
<main>
<p><a href="${safeTarget}">${title}</a>. Redirecting.</p>
<p><a href="/">${escapeHtml(site.name)} home</a></p>
</main>
</body>
</html>
`;
}

function redirectFile(route) {
  return route.endsWith('/') ? `${route}index.html` : route;
}

function stageRedirects(dir, site) {
  for (const redirect of site.redirects || []) {
    const route = String(redirect.path || '');
    if (!(route.endsWith('/') || /^[a-z0-9-]+\.html$/.test(route)) || route.startsWith('/') || route.includes('..')) {
      throw new Error(`${site.id} redirect path ${route || '(empty)'} must be a relative directory such as demos/ or a top-level page such as tools.html.`);
    }
    let target;
    try { target = new URL(redirect.target); } catch { target = null; }
    if (!target || target.protocol !== 'https:') throw new Error(`${site.id} redirect ${route} needs an https target.`);
    const rel = redirectFile(route);
    if (fs.existsSync(path.join(dir, rel))) throw new Error(`${site.id} redirect ${route} would replace a page the site already serves.`);
    writeFile(dir, rel, redirectPage(site, redirect));
  }
}

function assertRedirects(dir, site, origin) {
  const sitemapPath = path.join(dir, 'sitemap.xml');
  const sitemap = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  for (const redirect of site.redirects || []) {
    const route = `/${redirect.path}`;
    const page = fs.readFileSync(path.join(dir, redirectFile(redirect.path)), 'utf8');
    if (!declaresNoindex(page)) throw new Error(`${site.id} ${route} redirect is missing noindex.`);
    if (!page.includes(`rel="canonical" href="${redirect.target}"`)) throw new Error(`${site.id} ${route} redirect canonical is not ${redirect.target}.`);
    if (!page.includes('http-equiv="refresh"') || !page.includes(`url=${redirect.target}`)) throw new Error(`${site.id} ${route} redirect is missing its meta refresh.`);
    if (sitemap.includes(`<loc>${origin}${route}</loc>`) || sitemap.includes(`<loc>${origin}${route.replace(/\/$/, '')}</loc>`)) {
      throw new Error(`${site.id} sitemap lists noindex redirect ${route}.`);
    }
  }
}

function homePage(site, origin) {
  const home = site.home;
  const title = escapeHtml(site.name);
  const description = escapeHtml(`${site.name} on ${site.domain}.`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${origin}${home}">
<meta name="robots" content="noindex,follow">
<meta name="theme-color" content="#FFFFFF">
<meta http-equiv="refresh" content="0; url=${home}">
<style>${REDIRECT_STYLE}</style>
<script>location.replace(${JSON.stringify(home)} + location.search + location.hash);</script>
</head>
<body>
<main>
<p><a href="${home}">Open ${title}</a>. Redirecting.</p>
</main>
</body>
</html>
`;
}

// AV by Dave's not-found page shares AV branding and links to the current console. Every URL
// is root-absolute because GitHub Pages serves it at whatever path was requested.
const AV_NOT_FOUND_STYLE = '@font-face{font-family:"DM Sans";font-weight:100 1000;font-display:swap;src:url(/fonts/dm-sans.woff2) format("woff2")}:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#0a0d14;color:#f3f4f7;font:16px/1.6 "DM Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}main{width:min(100%,34rem);padding:32px;border:1px solid rgba(255,255,255,.09);border-radius:14px;background:#0f131d}main:focus{outline:none}.code{margin:0 0 10px;color:#58c38b;font:400 12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase}h1{margin:0 0 10px;font-size:clamp(28px,6vw,36px);font-weight:600;letter-spacing:-.02em;line-height:1.15}p{margin:0 0 24px;color:rgba(243,244,247,.74)}.actions{display:flex;flex-wrap:wrap;gap:10px}.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 22px;border:1px solid rgba(255,255,255,.18);border-radius:10px;color:#f3f4f7;font-weight:500;text-decoration:none}.btn.primary{background:#f3f4f7;border-color:#f3f4f7;color:#0a0d14}.btn:hover{border-color:#58c38b}a:focus-visible{outline:2px solid #58c38b;outline-offset:3px}.skip{position:absolute;left:-999px;top:12px;padding:12px 16px;border-radius:10px;background:#f3f4f7;color:#0a0d14}.skip:focus{left:12px}';

// Publish the verified daily snapshot at the blog route on each Pages release.
function stageEngineeringBlog(dir, origin) {
  const archive = 'demos/engineering-daily';
  fieldNotes.verifyFieldRelease(abs(archive));
  const receipt = JSON.parse(read(archive + '/release.json'));
  const html = read(archive + '/index.html');
  if (sha256(html) !== receipt.publicSha256 || receipt.files.length !== receipt.editions * 2) {
    throw new Error('Engineering archive does not match its release receipt');
  }
  const oldOrigin = 'https://systembydave.com';
  const oldRoute = oldOrigin + '/' + archive + '/';
  const blog = origin + '/blog/';
  const output = html
    .replaceAll(oldRoute, blog)
    .replace('<title>Video Engineering Daily | System by Dave</title>', '<title>AV by Dave Blog</title>')
    .replace('<meta property="og:site_name" content="System by Dave">', '<meta property="og:site_name" content="AV by Dave">')
    .replaceAll('content="Video Engineering Daily"', 'content="AV by Dave Blog"')
    .replace('aria-label="System by Dave home"', 'aria-label="AV by Dave home"')
    .replace('<a href="/demos/" aria-label="AV demos, parent of Video Engineering Daily">Video Engineering</a>', '<a href="/blog/">AV by Dave Blog</a>')
    .replaceAll('href="/demos/"', 'href="' + oldOrigin + '/demos/"')
    .replaceAll(oldOrigin + '/demos/og/hub.png', origin + '/img/av-by-dave-og.png');
  if (!receipt.editions || !output.includes('<link rel="canonical" href="' + blog + '">') ||
      !output.includes('<title>AV by Dave Blog</title>') || !output.includes('id="archive-data"')) {
    throw new Error('AV by Dave Blog could not be generated from the daily archive');
  }
  writeFile(dir, 'blog/index.html', output);
  for (const { name, sha256: expected } of receipt.files) {
    if (!/^Edition [0-9]+\.(svg|png)$/.test(name)) throw new Error('Unexpected story card name: ' + name);
    const destination = path.join(dir, 'blog', 'Story Cards', name);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    const bytes = fs.readFileSync(abs(archive + '/Story Cards/' + name));
    if (sha256(bytes) !== expected) throw new Error('Story card does not match release receipt: ' + name);
    fs.writeFileSync(destination, bytes);
  }
}

function notFoundPage(site, options = {}) {
  const title = escapeHtml(site.name);
  if (site.registry) {
    return `<!doctype html>
<html lang="en" data-av-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<title>Page not found | ${title}</title>
<meta name="description" content="That address is not part of ${title}.">
<link rel="canonical" href="https://${escapeHtml(site.domain)}/404.html">
<meta property="og:type" content="website">
<meta property="og:title" content="Page not found | ${title}">
<meta property="og:description" content="That address is not part of ${title}. Open the AV console to find your tool.">
<meta property="og:url" content="https://${escapeHtml(site.domain)}/404.html">
<meta property="og:image" content="https://${escapeHtml(site.domain)}/img/av-by-dave-og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Page not found | ${title}">
<meta name="twitter:description" content="That address is not part of ${title}. Open the AV console to find your tool.">
<meta name="twitter:image" content="https://${escapeHtml(site.domain)}/img/av-by-dave-og.png">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0a0d14" id="altThemeColor">
<script src="/js/av-landing-theme.js"></script>

<link rel="icon" href="/svg/system_by_dave_logo_rust.svg" type="image/svg+xml">
<style>${AV_NOT_FOUND_STYLE}
html[data-av-theme="light"]{color-scheme:light}
html[data-av-theme="light"] body{background:#f4f6f8;color:#141a21}
html[data-av-theme="light"] main{background:#fff;border-color:#d7dde3}
html[data-av-theme="light"] p{color:#46515c}
html[data-av-theme="light"] .code{color:#17714a}
html[data-av-theme="light"] .btn{background:#fff;color:#141a21;border-color:#b9c2cb}
html[data-av-theme="light"] .btn.primary{background:#141a21;color:#fff}
button.btn{font:inherit;cursor:pointer;margin-top:16px}
@media(max-height:500px){body{padding:8px}main{padding:12px}.code{font-size:11px;margin-bottom:4px}h1{font-size:24px;margin-bottom:6px}p{font-size:13px;line-height:1.35;margin-bottom:8px}.actions{gap:6px}.actions .btn{flex:1;min-width:0;padding:6px;font-size:12px;line-height:1.3;min-height:44px}button.btn{min-height:44px;padding:6px 12px;margin-top:8px}}
</style>
</head>
<body>
<a class="skip" href="#main">Skip to page content</a>
<main id="main" tabindex="-1">
<p class="code">404 · ${escapeHtml(site.domain)}</p>
<h1>Page not found</h1>
<p>That address is not part of ${title}. The tool may have moved; open the AV console to choose a panel.</p>
<div class="actions">
<a class="btn primary" href="/av/">Open the AV console</a>
<a class="btn" href="https://systembydave.com/demos/?utm_source=${escapeHtml(site.id)}&amp;utm_medium=404&amp;utm_campaign=demos">Try a demo</a>
<a class="btn" href="${site.home}">${title} home</a>
</div>
<button class="btn" id="themeToggle" type="button" aria-label="Use light mode" aria-pressed="true" hidden>Light mode</button>
</main>
</body>
</html>
`;
  }
  const forward = options.config ? movedRouteForwarder(site, options) : '';
  const scriptPolicy = forward ? ` script-src 'sha256-${crypto.createHash('sha256').update(forward).digest('base64')}';` : '';
  const movedLinks = forward ? Object.entries(site.movedTo).map(([route, targetId]) => options.config.sites.find((entry) => entry.id === targetId))
    .filter((target, index, all) => all.indexOf(target) === index)
    .map((target) => `<a href="${escapeHtml(options.siteOrigins[target.id] || `https://${target.domain}`)}${escapeHtml(target.home)}">${escapeHtml(target.name)}</a>`).join(' · ') : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' 'unsafe-inline';${scriptPolicy} base-uri 'none'; form-action 'none'">
${forward ? `<script>${forward}</script>\n` : ''}<title>Page not found | ${title}</title>
<meta name="description" content="That address is not part of ${title}.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#FFFFFF">
<link rel="stylesheet" href="/css/domain-move.css">
<style>${REDIRECT_STYLE}</style>
</head>
<body>
<a class="skip" href="#main">Skip to page content</a>
<main id="main" tabindex="-1">
<h1>Page not found</h1>
<p>That address is not part of ${title} on ${escapeHtml(site.domain)}.</p>
${movedLinks ? `<p>Moved: ${movedLinks}</p>\n` : ''}<p>${site.home === '/' ? '' : `<a href="${site.home}">Open ${title}</a> · `}<a href="/">${escapeHtml(site.domain)} home</a></p>
</main>
</body>
</html>
`;
}

function transferPage(site, origin) {
  const title = escapeHtml(site.name);
  const domain = escapeHtml(site.domain);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>Move saved data | ${title}</title>
<meta name="description" content="Move ${title} data saved in this browser on its previous website to ${domain}.">
<link rel="canonical" href="${origin}/transfer.html">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#FFFFFF">
<link rel="stylesheet" href="/css/domain-move.css">
<script src="/js/domain-transfer-config.js"></script>
<script src="/js/domain-storage.js" defer></script>
<script src="/js/domain-transfer.js" defer></script>
</head>
<body>
<a class="sbd-move-skip" href="#transfer">Skip to data transfer</a>
<main id="transfer" class="sbd-move" tabindex="-1">
<h1>Move saved ${title} data</h1>
<p id="transferStatus" class="sbd-move-status" role="status" aria-live="polite">Open this page from the previous ${title} website to move data, or import a backup file below.</p>
<section id="transferResult" class="sbd-move-panel" hidden></section>
<section class="sbd-move-panel" aria-labelledby="backupHeading">
<h2 id="backupHeading">Import a backup file</h2>
<p>Choose a backup downloaded from the previous website. Anything already saved on ${domain} is kept unless you choose to replace it.</p>
<label class="sbd-move-file" for="backupFile">Backup file</label>
<input id="backupFile" type="file" accept="application/json,.json">
</section>
<p class="sbd-move-links"><a href="${site.home}">Open ${title}</a></p>
</main>
<noscript><p class="sbd-move">Moving saved data requires JavaScript.</p></noscript>
</body>
</html>
`;
}

// Absolute links to a route that moved from one domain to another (a site's movedTo) are
// rewritten to the new domain in every staged copy, so pages never bounce through the
// previous domain's redirect stub. Managed exports (fmp/, fmpwalk/) keep their committed
// bytes in this repository; only the published copy changes.
const REWRITE_TEXT = /\.(?:html?|m?js|css|json|xml|webmanifest|txt)$/i;

function movedRouteRewrites(config, siteOrigins, simulate) {
  const rewrites = [];
  for (const site of config.sites) {
    for (const [route, targetId] of Object.entries(site.movedTo || {})) {
      const target = config.sites.find((entry) => entry.id === targetId);
      if (!target || !(target.cutover || simulate)) continue;
      const to = `${siteOrigins[target.id] || `https://${target.domain}`}/${route}`;
      for (const host of [site.domain, `www.${site.domain}`]) rewrites.push([`https://${host}/${route}`, to]);
    }
  }
  return rewrites.sort((a, b) => b[0].length - a[0].length);
}

function rewriteMovedRoutes(text, rewrites, html = false) {
  const swap = (part) => {
    let out = part;
    for (const [from, to] of rewrites) if (from !== to) out = out.split(from).join(to);
    return out;
  };
  if (!html) return swap(text);
  // Inline scripts and styles are often pinned by a CSP hash; their bytes never change.
  return text.split(/(<script\b[\s\S]*?<\/script\s*>|<style\b[\s\S]*?<\/style\s*>)/i)
    .map((part, index) => (index % 2 ? part : swap(part))).join('');
}

// Only sites that hand routes to each other (movedTo) rewrite: other sites keep linking to the
// previous domain, whose redirect stubs still lead to the new one.
function rewritesFor(site, options) {
  const linked = options.config.sites.some((entry) => Object.keys(entry.movedTo || {}).length
    && (entry.id === site.id || Object.values(entry.movedTo).includes(site.id)));
  return linked ? options.rewrites : [];
}

// Replaces a service worker that used to run on this domain for pages that moved away:
// it deletes that worker's caches, unregisters itself and reloads open pages so they
// reach the redirect stubs instead of a cached copy.
function retireWorkerScript(site, worker) {
  const prefix = String(worker.cachePrefix || '');
  if (!prefix) throw new Error(`${site.id} retireWorkers ${worker.path} needs a cachePrefix.`);
  return `'use strict';

/* ${worker.path} moved off ${site.domain}. This replaces the old worker: it deletes
   its caches, unregisters itself and reloads open pages so they reach the redirect.
   Generated by scripts/stage_domain_sites.mjs (retireWorkers in scripts/domain-sites.json). */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(event){
  event.waitUntil(caches.keys().then(function(names){
    return Promise.all(names.filter(function(name){ return name.indexOf(${JSON.stringify(prefix)})===0; }).map(function(name){ return caches.delete(name); }));
  }).then(function(){
    return self.registration.unregister();
  }).then(function(){
    return self.clients.matchAll({type:'window'});
  }).then(function(clients){
    clients.forEach(function(client){ if('navigate' in client) client.navigate(client.url); });
  }));
});
`;
}

// The previous domain's 404 page forwards any other address under a moved route
// (path, query and hash kept), so deep links the stubs do not cover still land.
function movedRouteForwarder(site, options) {
  const map = Object.entries(site.movedTo || {}).map(([route, targetId]) => {
    const target = options.config.sites.find((entry) => entry.id === targetId);
    return [`/${route}`, options.siteOrigins[targetId] || `https://${target.domain}`];
  }).sort((a, b) => b[0].length - a[0].length);
  if (!map.length) return '';
  return `(function(){var m=${JSON.stringify(map)},p=location.pathname;for(var i=0;i<m.length;i++){var r=m[i][0];if(p===r.slice(0,-1)||p.indexOf(r)===0){location.replace(m[i][1]+(p===r.slice(0,-1)?r:p)+location.search+location.hash);return;}}})();`;
}

function stubPage(site, origin, file, host) {
  // Retired Workbook routes go straight to Toolbox, without a storage/migration interstitial.
  if (site.id === 'avbydave' && ['av-workbook.html', 'av-workbook/index.html'].includes(file)) {
    return read(file).replaceAll("location.replace('/av/')", `location.replace('${origin}/av/')`).replaceAll('href="/av/"', `href="${origin}/av/"`);
  }
  const route = routeFor(file);
  const target = `${origin}/${route}`;
  const publisher = host ? { name: host.name, home: host.home } : { name: 'System by Dave', home: 'https://systembydave.com/' };
  const title = escapeHtml(`${site.name} has moved to ${site.domain}`);
  const description = escapeHtml(`${site.name} now lives at ${site.domain}.`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${escapeHtml(target)}">
<meta name="robots" content="noindex,follow">
<meta name="theme-color" content="#FFFFFF">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${escapeHtml(publisher.name)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${escapeHtml(target)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<link rel="stylesheet" href="/css/domain-move.css">
<noscript><meta http-equiv="refresh" content="0; url=${escapeHtml(target)}"></noscript>
<script src="/js/domain-move-sites.js"></script>
<script src="/js/domain-storage.js"></script>
<script src="/js/domain-move.js" data-site="${escapeHtml(site.id)}"></script>
</head>
<body>
<a class="sbd-move-skip" href="#move">Skip to move details</a>
<main id="move" class="sbd-move" tabindex="-1">
<h1>${escapeHtml(site.name)} has moved</h1>
<p>This page now lives at <a id="moveTarget" href="${escapeHtml(target)}">${escapeHtml(`${site.domain}/${route}`)}</a>.</p>
<p id="moveStatus" class="sbd-move-status" role="status" aria-live="polite"></p>
<section id="movePanel" class="sbd-move-panel" hidden></section>
<p class="sbd-move-links"><a href="${escapeHtml(publisher.home)}">${escapeHtml(publisher.name)} home</a></p>
</main>
</body>
</html>
`;
}

const RETIRE_WORKER = `'use strict';

/* AV by Dave moved to avbydave.com. This replaces the old systembydave.com
   offline worker: it deletes the AV Suite caches, unregisters itself and
   reloads open pages so they reach the redirect. Generated by
   scripts/stage_domain_sites.mjs at cutover. */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(event){
  event.waitUntil(caches.keys().then(function(names){
    return Promise.all(names.filter(function(name){ return name.indexOf('sbd-av-suite-')===0; }).map(function(name){ return caches.delete(name); }));
  }).then(function(){
    return self.registration.unregister();
  }).then(function(){
    return self.clients.matchAll({type:'window'});
  }).then(function(clients){
    clients.forEach(function(client){ if('navigate' in client) client.navigate(client.url); });
  }));
});
`;

function robots(site, origin, cutover, hasSitemap, imageAllows = []) {
  // Until cutover the new domain mirrors pages whose canonical URLs still name
  // systembydave.com; keep crawlers out so the mirror never competes with them.
  if (!cutover) return 'User-agent: *\nDisallow: /\n';
  const disallow = (site.robotsDisallow || []).map((route) => `Disallow: ${route}\n`).join('');
  const allow = [...(site.robotsAllow || []), ...imageAllows.map((image) => `${image}$`)]
    .map((route) => `Allow: ${route}\n`).join('');
  return `User-agent: *\nAllow: /\n${disallow}${allow}${hasSitemap ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`;
}

// A crawler that obeys robots.txt never fetches a blocked page, so it never reads that page's
// noindex tag, and an indexed page linking to it can still get the bare address listed. A site's
// robotsAllow reopens the HTML under a blocked route so the tag is read. Everything else there
// stays blocked, because GitHub Pages cannot send an X-Robots-Tag header for data files and
// images, except the link-preview images the pages name, which preview crawlers must fetch.
//
// Matching follows Google's rules for the single "User-agent: *" group this script writes:
// "*" matches any run of characters, a trailing "$" anchors the end, the longest matching
// pattern wins, and Allow wins a tie.
function robotsRules(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    const match = /^(Allow|Disallow):\s*(\S*)/i.exec(line.trim());
    if (match && match[2]) rules.push({ allow: match[1].toLowerCase() === 'allow', pattern: match[2] });
  }
  return rules;
}

function robotsPatternMatches(pattern, urlPath) {
  const anchored = pattern.endsWith('$');
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const source = body.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${source}${anchored ? '$' : ''}`).test(urlPath);
}

function robotsAllows(rules, urlPath) {
  let best = null;
  for (const rule of rules) {
    if (!robotsPatternMatches(rule.pattern, urlPath)) continue;
    const longer = !best || rule.pattern.length > best.pattern.length;
    if (longer || (rule.pattern.length === best.pattern.length && rule.allow)) best = rule;
  }
  return !best || best.allow;
}

const metaTags = (text) => text.match(/<meta\b[^>]*>/gi) || [];

function declaresNoindex(text) {
  return metaTags(text).some((tag) => /\bname\s*=\s*["']robots["']/i.test(tag)
    && /\bcontent\s*=\s*["'][^"']*\bnoindex\b/i.test(tag));
}

function listStaged(dir, prefix = '') {
  const files = [];
  for (const entry of fs.readdirSync(path.join(dir, prefix), { withFileTypes: true })) {
    const rel = `${prefix}${entry.name}`;
    if (entry.isDirectory()) files.push(...listStaged(dir, `${rel}/`));
    else files.push(rel);
  }
  return files.sort();
}

// Paths on this site that a staged page names as its og:image or twitter:image.
function previewImagePaths(site, dir, files) {
  const origin = `https://${site.domain}`;
  const paths = new Set();
  for (const rel of files.filter((file) => /\.html?$/i.test(file))) {
    for (const tag of metaTags(fs.readFileSync(path.join(dir, rel), 'utf8'))) {
      if (!/\b(?:property|name)\s*=\s*["'](?:og:image|twitter:image)["']/i.test(tag)) continue;
      const content = /\bcontent\s*=\s*["']([^"']+)["']/i.exec(tag);
      if (!content) continue;
      let url;
      try { url = new URL(content[1], `${origin}/${rel}`); } catch { continue; }
      if (url.origin === origin) paths.add(url.pathname);
    }
  }
  return [...paths].sort();
}

// Every staged file under a blocked route that robotsAllow reopens: HTML must be fetchable and
// declare noindex, link-preview images must be fetchable, and every other file must stay blocked.
function crawlPolicyProblems(site, dir) {
  const reopened = (site.robotsDisallow || [])
    .filter((route) => (site.robotsAllow || []).some((allow) => allow.startsWith(route)));
  if (!reopened.length) return [];
  const rules = robotsRules(fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8'));
  const files = listStaged(dir);
  const images = new Set(previewImagePaths(site, dir, files));
  const problems = [];
  for (const rel of files) {
    const urlPath = `/${rel}`;
    if (!reopened.some((route) => urlPath.startsWith(route))) continue;
    if (/\.html?$/i.test(rel)) {
      const addresses = rel.endsWith('/index.html') || rel === 'index.html'
        ? [urlPath, urlPath.slice(0, -'index.html'.length)] : [urlPath];
      for (const address of addresses) {
        if (!robotsAllows(rules, address)) problems.push(`${address} is a page under a reopened route, but robots.txt blocks it, so its noindex tag is never read.`);
      }
      if (!declaresNoindex(fs.readFileSync(path.join(dir, rel), 'utf8'))) {
        problems.push(`${urlPath} can be crawled under robotsAllow but has no noindex robots meta tag.`);
      }
    } else if (images.has(urlPath)) {
      if (!robotsAllows(rules, urlPath)) problems.push(`${urlPath} is a link-preview image, but robots.txt blocks it.`);
    } else if (robotsAllows(rules, urlPath)) {
      problems.push(`${urlPath} is neither a page nor a link-preview image, but robots.txt lets crawlers fetch it.`);
    }
  }
  return problems;
}

function writeFile(dir, rel, data) {
  const target = path.join(dir, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, data);
}

function stageSite(site, closed, policy, options) {
  const dir = path.join(options.out, site.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const rewrites = rewritesFor(site, options);
  for (const file of [...closed.files].sort()) {
    // The source archive keeps the retired filename. The public archive uses the identical neutral preview.
    if (site.id === 'avbydave' && file === 'equipment-lab/previews/fmp-rig.jpg') continue;
    const target = path.join(dir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (file === FIELD_KIT_PAGE) {
      // Indexed only once checkout is live (scripts/field_kit_launch.mjs).
      fs.writeFileSync(target, stagedFieldKitPage(read('js/sbd-launch-config.js'), read(file)));
    } else if (rewrites.length && REWRITE_TEXT.test(file)) {
      const text = read(file);
      const rewritten = rewriteMovedRoutes(text, rewrites, /\.html?$/i.test(file));
      if (rewritten === text) fs.copyFileSync(abs(file), target);
      else fs.writeFileSync(target, rewritten);
    } else {
      fs.copyFileSync(abs(file), target);
    }
  }
  const origin = options.siteOrigins[site.id] || `https://${site.domain}`;
  const sourceOrigin = options.sourceOrigin || options.config.origin;
  const stubs = [];
  if (site.landingPage) {
    const landing = read(site.landingPage);
    if (!landing.includes('content="noindex,follow"') || !landing.includes(`href="https://${site.domain}/"`)) {
      throw new Error(`${site.id} landingPage must be noindex at its source path and canonical to the domain root.`);
    }
    writeFile(dir, 'index.html', landing.replace('content="noindex,follow"', 'content="index,follow"'));
  } else {
    writeFile(dir, 'index.html', homePage(site, origin));
  }
  for (const [route, targetId] of Object.entries(site.movedTo || {})) {
    const moved = options.config.sites.find((entry) => entry.id === targetId);
    if (!moved) throw new Error(`${site.id} movedTo names unknown site ${targetId}.`);
    if (!route.endsWith('/') || route.startsWith('/') || route.includes('..') || !moved.pages.includes(route)) {
      throw new Error(`${site.id} movedTo route ${route} is not owned by ${targetId}.`);
    }
    const movedOrigin = options.siteOrigins[moved.id] || `https://${moved.domain}`;
    // Every page under the route gets its own stub, so a bookmark or printed link to a
    // deep page keeps its path on the new domain (and the 404 page covers the rest).
    const movedPages = [...(options.entriesById?.[moved.id]?.pages || [])]
      .filter((file) => file.startsWith(route) && /\.html?$/i.test(file));
    if (!movedPages.includes(`${route}index.html`)) movedPages.push(`${route}index.html`);
    for (const file of movedPages.sort()) {
      writeFile(dir, file, stubPage(moved, movedOrigin, file, site));
      stubs.push(file);
    }
  }
  for (const worker of site.retireWorkers || []) {
    const rel = String(worker.path || '');
    if (!rel || rel.startsWith('/') || rel.includes('..') || !/\.m?js$/.test(rel)) throw new Error(`${site.id} retireWorkers path ${rel || '(empty)'} must be a relative script path.`);
    writeFile(dir, rel, retireWorkerScript(site, worker));
  }
  if (Object.keys(site.movedTo || {}).length) {
    for (const asset of ['js/domain-move.js', 'js/domain-storage.js', 'css/domain-move.css']) {
      writeFile(dir, asset, read(asset));
    }
    writeFile(dir, 'js/domain-move-sites.js', moveSitesScript(options.config, options.policies, options));
  }
  if (site.id === 'avbydave') {
    stageEngineeringBlog(dir, origin);
  }
  if (site.id === 'avbydave') {
    // avbydave.com/privacy-policy.html is AV by Dave's own policy. The repo's
    // privacy-policy.html is System by Dave's and stays on systembydave.com, so
    // it is listed as a copied asset above and replaced here. /privacy/ is an alias.
    const privacy = read(AVBYDAVE_PRIVACY_SOURCE);
    writeFile(dir, 'privacy-policy.html', privacy);
    writeFile(dir, 'privacy/index.html', privacy.replace('<meta name="robots" content="index,follow" />', '<meta name="robots" content="noindex,follow" />'));
  }
  stageRedirects(dir, site);
  writeFile(dir, '404.html', notFoundPage(site, options));
  writeFile(dir, 'transfer.html', transferPage(site, origin));
  writeFile(dir, 'js/domain-transfer-config.js', `window.SBD_DOMAIN_TRANSFER=${JSON.stringify({
    site: site.id, name: site.name, domain: site.domain, home: site.home, sourceOrigin,
    sourceOrigins: [sourceOrigin, ...options.config.sites
      .filter((entry) => Object.values(entry.movedTo || {}).includes(site.id))
      .map((entry) => options.siteOrigins[entry.id] || `https://${entry.domain}`)],
    ...policy
  })};\n`);
  let hasSitemap = false;
  if (options.cutover) {
    execFileSync('python3', [path.join(ROOT, 'scripts/gen_sitemap.py'), '--site', site.id, '--lastmod', '--out', path.join(dir, 'sitemap.xml')], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
    hasSitemap = fs.existsSync(path.join(dir, 'sitemap.xml'));
    if (hasSitemap && site.id === 'avbydave') {
      const sitemap = path.join(dir, 'sitemap.xml');
      const xml = fs.readFileSync(sitemap, 'utf8');
      // The blog is built from demos/engineering-daily/, so its date is that archive's last commit (full history only).
      const blogDate = execFileSync('git', ['log', '-1', '--format=%cs', 'HEAD', '--', 'demos/engineering-daily'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      const blogMod = /^\d{4}-\d{2}-\d{2}$/.test(blogDate) && execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: ROOT, encoding: 'utf8' }).trim() === 'false' ? `<lastmod>${blogDate}</lastmod>` : '';
      fs.writeFileSync(sitemap, xml.replace('</urlset>', '  <url><loc>' + origin + '/blog/</loc>' + blogMod + '</url>\n</urlset>'));
    }
  }
  assertRedirects(dir, site, origin);
  const baseRules = robotsRules(robots(site, origin, options.cutover, hasSitemap));
  const blockedImages = options.cutover
    ? previewImagePaths(site, dir, listStaged(dir)).filter((image) => !robotsAllows(baseRules, image))
    : [];
  writeFile(dir, 'robots.txt', robots(site, origin, options.cutover, hasSitemap, blockedImages));
  writeFile(dir, 'CNAME', `${site.domain}\n`);
  writeFile(dir, '.nojekyll', '');
  stampFavicons(dir);
  const hashes = {};
  const listing = [];
  const walk = (base, prefix) => {
    for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
      const rel = `${prefix}${entry.name}`;
      if (entry.isDirectory()) walk(path.join(base, entry.name), `${rel}/`);
      else listing.push(rel);
    }
  };
  walk(dir, '');
  // The FMP domains carry no publisher branding, the generated pages included (Dave, 2026-09-22).
  // Only this function's own output is checked: copied repo pages, the walk under fmpwalk/ included,
  // are guarded by verify:fmp. Source comments and the data-transfer origin constant
  // are not branding, so the rule is titles, link previews and navigation, which is what these are.
  if (site.home.startsWith('/fmp')) {
    const generated = ['index.html', '404.html', 'transfer.html', ...stubs];
    for (const rel of generated) {
      const page = fs.readFileSync(path.join(dir, rel), 'utf8');
      if (/System by Dave|systembydave\.com/i.test(page)) {
        throw new Error(`${site.id}: generated ${rel} names the publisher; the FMP domains carry ${site.name}.`);
      }
    }
  }
  for (const rel of listing.sort()) hashes[rel] = sha256(fs.readFileSync(path.join(dir, rel)));
  writeFile(dir, 'source.json', `${JSON.stringify({
    schema: 'system-by-dave.domain-site.v1',
    site: site.id,
    domain: site.domain,
    sourceRepository: options.config.sourceRepository,
    sourceCommit: options.commit,
    cutover: options.cutover,
    files: listing.length,
    artifactSha256: sha256(JSON.stringify(hashes))
  }, null, 2)}\n`);
  return { dir, files: listing.length + 1 };
}

// Replace the moved pages in the systembydave.com webroot with redirect stubs.
function applyCutover(siteRoot, site, entries, options) {
  const origin = options.siteOrigins[site.id] || `https://${site.domain}`;
  const removed = [];
  for (const file of entries.pages) {
    const target = path.join(siteRoot, file);
    if (/\.html?$/i.test(file)) fs.writeFileSync(target, stubPage(site, origin, file));
    else {
      fs.rmSync(target, { force: true });
      removed.push(file);
    }
  }
  if (site.registry) fs.writeFileSync(path.join(siteRoot, RETIRED_WORKER), RETIRE_WORKER);
  return removed;
}

// WST Stage is a managed-service snapshot. Its root-relative assets are served
// by that Worker, so the Pages copy must lead to the owning service.
function stageManagedSnapshotRoutes(siteRoot) {
  const rel = 'wst/stage/index.html';
  if (!fs.existsSync(path.join(siteRoot, rel))) return;
  const target = 'https://wst.housevideo.app/stage/index.html';
  writeFile(siteRoot, rel, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Frozen public Stage</title><meta name="description" content="Open the public Frozen Stage at its managed service.">
<meta name="robots" content="noindex,nofollow"><link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0;url=${target}"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="theme-color" content="#f4f2eb"><meta property="og:title" content="Frozen public Stage"><meta property="og:type" content="website"><meta property="og:url" content="${target}"><meta property="og:description" content="Open the public Frozen Stage at its managed service."><meta name="twitter:card" content="summary"><meta name="twitter:title" content="Frozen public Stage">
<style>html,body{margin:0;height:100%;overflow:hidden}body{height:100dvh;display:grid;place-items:center;background:#f4f2eb;color:#233735;font:16px system-ui}main{padding:24px;box-sizing:border-box;max-width:100%;max-height:100%;overflow:auto}a{color:inherit}@media(prefers-color-scheme:dark){body{background:#15211f;color:#edf0e7}}</style></head>
<body><main><h1>Frozen public Stage</h1><p><a href="${target}">Open the public Stage</a></p></main></body></html>\n`);
}

// After cutover, nothing left on systembydave.com may load a file that moved.
function checkRemovedAssets(siteRoot, removed) {
  if (!removed.size) return [];
  const problems = [];
  const walk = (dir, prefix) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const rel = `${prefix}${entry.name}`;
      if (entry.isDirectory()) walk(path.join(dir, entry.name), `${rel}/`);
      else if (/\.(?:html?|css)$/i.test(entry.name)) {
        const text = fs.readFileSync(path.join(dir, entry.name), 'utf8');
        const refs = /\.css$/i.test(entry.name) ? cssRefs(text) : htmlRefs(text);
        for (const raw of refs) {
          const clean = String(raw).split(/[?#]/)[0];
          if (!clean || /^[a-z][a-z0-9+.-]*:/i.test(clean) || clean.startsWith('//')) continue;
          const resolved = path.posix.normalize(clean.startsWith('/') ? clean.slice(1) : path.posix.join(path.posix.dirname(rel), clean));
          if (removed.has(resolved)) problems.push(`${rel} loads ${resolved}, which moved off systembydave.com at cutover.`);
        }
      }
    }
  };
  walk(siteRoot, '');
  return problems;
}

function moveSitesScript(config, policies, options) {
  const sites = {};
  for (const site of config.sites) {
    sites[site.id] = {
      name: site.name,
      domain: site.domain,
      origin: options.siteOrigins[site.id] || `https://${site.domain}`,
      ...policies[site.id]
    };
  }
  return `window.SBD_DOMAIN_MOVES=${JSON.stringify(sites)};\n`;
}

// Published on systembydave.com, which deploys on every push. A destination whose content did not change
// is not republished (scripts/domain_publish_plan.mjs), so its source.json can name an older commit. This
// records what the deploy staged for each destination, so a monitor can tell a current site from a stale one
// (scripts/launch/smoke_live_domain.mjs).
function deployMarker(staged, options) {
  const sites = {};
  for (const { site, result } of staged) {
    const provenance = JSON.parse(fs.readFileSync(path.join(result.dir, 'source.json'), 'utf8'));
    sites[site.id] = { domain: site.domain, artifactSha256: provenance.artifactSha256, files: provenance.files };
  }
  return `${JSON.stringify({
    schema: 'system-by-dave.deploy.v1',
    sourceRepository: options.config.sourceRepository,
    sourceCommit: options.commit,
    sites
  }, null, 2)}\n`;
}

// Every configured site needs a publish step that passes its own deploy key,
// except a site whose own repository builds and deploys it ("publishedBy").
// Writes the systembydave.com redirect stubs for a site that is now published
// from its own repository (redirectOnly). Same stub pages the cutover wrote.
function applyLegacyRedirects(siteRoot, site, options, removed = []) {
  const origin = options.siteOrigins[site.id] || `https://${site.domain}`;
  let written = 0;
  for (const file of site.redirectPages) {
    if (!/\.html?$/i.test(file) || file.startsWith('/') || file.includes('..')) {
      throw new Error(`${site.id} redirectPages entry ${file} is not a relative HTML page.`);
    }
    writeFile(siteRoot, file, stubPage(site, origin, file));
    written += 1;
  }
  if (site.registry) writeFile(siteRoot, RETIRED_WORKER, RETIRE_WORKER);
  // Moved non-HTML files stay in this repository (builds and checks read them)
  // but systembydave.com stopped serving them at cutover; keep them off.
  for (const file of site.removedMovedFiles || []) {
    if (/\.html?$/i.test(file) || file.startsWith('/') || file.includes('..')) {
      throw new Error(`${site.id} removedMovedFiles entry ${file} is not a relative non-HTML file.`);
    }
    const target = path.join(siteRoot, file);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { force: true });
      removed.add(file);
    }
  }
  return written;
}

function checkWorkflow(config) {
  const workflow = read('.github/workflows/deploy-pages.yml');
  const problems = [];
  for (const site of config.sites) {
    if (site.publishedBy || site.redirectOnly) {
      if (workflow.includes(`scripts/publish_domain_site.sh ${site.id} `)) problems.push(`${site.id} is published from its own repository; the Pages workflow must not push to it.`);
      continue;
    }
    if (!workflow.includes(`secrets.${site.deployKeySecret}`)) problems.push(`the Pages workflow never passes secrets.${site.deployKeySecret} for ${site.id}.`);
    if (!workflow.includes(`scripts/publish_domain_site.sh ${site.id} _sites/${site.id} ${site.repository} `)) problems.push(`the Pages workflow never publishes ${site.id} to ${site.repository}.`);
  }
  return problems;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = JSON.parse(read(CONFIG_FILE));
  if (config.schema !== 'system-by-dave.domain-sites.v1') throw new Error(`${CONFIG_FILE} has an unknown schema.`);
  const workflowProblems = checkWorkflow(config);
  if (workflowProblems.length) {
    workflowProblems.forEach((problem) => console.error(`FAIL workflow: ${problem}`));
    process.exitCode = 1;
    return;
  }
  const registry = loadRegistry();
  const out = args.check ? fs.mkdtempSync(path.join(os.tmpdir(), 'domain-sites-')) : path.resolve(args.out || '_sites');
  if (args.simulate) {
    const missing = config.sites.filter((site) => !args.siteOrigins[site.id]).map((site) => site.id);
    if (missing.length) throw new Error(`--simulate needs --site-origin for: ${missing.join(', ')}`);
  }
  const options = { config, out, commit: sourceCommit(), siteOrigins: args.siteOrigins, sourceOrigin: args.sourceOrigin,
    rewrites: movedRouteRewrites(config, args.siteOrigins, args.simulate), entriesById: {} };
  for (const site of config.sites) {
    const aliasRoutes = config.sites.map((previous) => ({
      domain: previous.domain,
      routes: Object.entries(previous.movedTo || {}).filter(([, targetId]) => targetId === site.id).map(([route]) => route)
    })).filter((entry) => entry.routes.length);
    Object.defineProperty(site, 'aliasRoutes', { value: aliasRoutes, enumerable: false });
  }
  const generated = new Set(['index.html', '404.html', 'transfer.html', 'robots.txt', 'sitemap.xml', 'CNAME', '.nojekyll', 'source.json', 'js/domain-transfer-config.js']);
  const policies = {};
  const movedIndex = new Map();
  const plans = [];
  let failed = false;
  const staged = [];

  for (const site of config.sites) {
    // redirectOnly: the site moved to its own source repository. This repository no
    // longer stages or publishes it; systembydave.com only keeps the redirect stubs
    // listed in redirectPages, plus the site's storage policy for the move script.
    if (site.redirectOnly) {
      for (const key of ['id', 'name', 'domain', 'home', 'storage', 'redirectPages']) {
        if (!site[key]) throw new Error(`${CONFIG_FILE}: site ${site.id || '?'} is missing "${key}".`);
      }
      policies[site.id] = storagePolicy(site, registry);
      continue;
    }
    for (const key of ['id', 'name', 'domain', 'repository', 'deployKeySecret', 'home', 'storage']) {
      if (!site[key]) throw new Error(`${CONFIG_FILE}: site ${site.id || '?'} is missing "${key}".`);
    }
    const cutover = Boolean(site.cutover) || Boolean(args.simulate);
    const entries = siteEntries(site, registry);
    for (const file of entries.pages) {
      if (movedIndex.has(file)) throw new Error(`${file} is claimed by both ${movedIndex.get(file).site.id} and ${site.id}.`);
      movedIndex.set(file, { site, cutover });
      if (file.endsWith('/index.html')) movedIndex.set(routeFor(file), { site, cutover });
    }
    if (!(site.landingPage && site.home === '/' && entries.pages.has(site.landingPage))
      && !entries.pages.has(site.home.replace(/^\//, '').replace(/\/$/, '/index.html'))) {
      throw new Error(`${site.id} home ${site.home} is not one of its pages.`);
    }
    policies[site.id] = storagePolicy(site, registry);
    options.entriesById[site.id] = entries;
    plans.push({ site, entries, cutover });
  }

  for (const { site, entries, cutover } of plans) {
    const generatedForSite = site.id === 'avbydave' ? new Set([...generated, 'blog/index.html', 'privacy-policy.html', 'privacy/index.html']) : generated;
    const closed = closeSite(site, entries, generatedForSite, movedIndex, args.simulate);
    closed.problems.push(...checkOffline(site, registry, closed.files));
    closed.warnings.forEach((warning) => console.warn(`warn ${site.id}: ${warning}`));
    if (closed.problems.length) {
      failed = true;
      closed.problems.forEach((problem) => console.error(`FAIL ${site.id}: ${problem}`));
      continue;
    }
    const result = stageSite(site, closed, policies[site.id], { ...options, policies, cutover });
    const crawlProblems = cutover ? crawlPolicyProblems(site, result.dir) : [];
    if (site.id === 'avbydave') crawlProblems.push(...publicNameProblems(result.dir));
    if (crawlProblems.length) {
      failed = true;
      crawlProblems.forEach((problem) => console.error(`FAIL ${site.id} publication check: ${problem}`));
      continue;
    }
    staged.push({ site, entries, cutover, result });
    console.log(`${site.id}: staged ${result.files} files for ${site.domain} (${entries.pages.size} moving pages/files, ${closed.files.size - entries.pages.size} shared assets, cutover ${cutover ? 'on' : 'off'})`);
  }
  if (failed) {
    console.error('Domain sites failed their reference check.');
    process.exitCode = 1;
    return;
  }

  if (args.siteRoot) {
    const siteRoot = path.resolve(args.siteRoot);
    stageManagedSnapshotRoutes(siteRoot);
    const removed = new Set();
    for (const { site, entries, cutover } of staged) {
      if (!cutover) continue;
      applyCutover(siteRoot, site, entries, options).forEach((file) => removed.add(file));
      console.log(`${site.id}: systembydave.com now redirects ${[...entries.pages].filter((file) => /\.html?$/i.test(file)).length} pages to ${site.domain}`);
    }
    for (const site of config.sites) {
      if (!site.redirectOnly) continue;
      const written = applyLegacyRedirects(siteRoot, site, options, removed);
      console.log(`${site.id}: systembydave.com keeps ${written} redirect stubs to ${site.domain} (published from its own repository)`);
    }
    applyManagedSiteMirrors(siteRoot, { includeStartupRedirect: true });
    writeFile(siteRoot, 'deploy.json', deployMarker(staged, options));
    if (staged.some((item) => item.cutover) || config.sites.some((site) => site.redirectOnly)) {
      writeFile(siteRoot, 'js/domain-move-sites.js', moveSitesScript(config, policies, options));
      const problems = checkRemovedAssets(siteRoot, removed);
      if (problems.length) {
        problems.forEach((problem) => console.error(`FAIL systembydave.com: ${problem}`));
        process.exitCode = 1;
        return;
      }
    }
  }
  if (args.check) {
    fs.rmSync(out, { recursive: true, force: true });
    console.log('Domain sites verified.');
  }
}

export {
  CONFIG_FILE, read, loadRegistry, siteEntries, routeFor, deployMarker,
  robots, robotsRules, robotsAllows, declaresNoindex, previewImagePaths, crawlPolicyProblems, stageManagedSnapshotRoutes,
  redirectPage
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
