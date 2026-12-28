#!/usr/bin/env node
// Fails when a public HTML page is missing the shared favicon links, or when
// the root icon files are absent or favicon.svg no longer matches the pinned
// artwork. Since 2026-12-28 that is the System by Dave "SD" mark; the AV by Dave
// artwork it replaced moved with avbydave.com. housevideo.app carries its own
// icons ("icons" in scripts/domain-sites.json).
import { createRequire } from 'node:module';
const legacyRedirectPages = createRequire(import.meta.url)('./domain_sites_lib.js').legacyRedirectPages;
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ROOT,
  FAVICON_FILES,
  MANAGED_PREFIXES,
  ensureFaviconLinks,
  hasFaviconLinks,
  publicHtmlFiles,
  SELF_CONTAINED,
  stampFavicons,
} from './favicon_links.mjs';

const failures = [];
const fail = (message) => failures.push(message);

import crypto from 'node:crypto';
const FAVICON_SVG_SHA256 = 'fc2d1dea47b8010df24634783d5e073c31b6fbc9325d693ca3813c8f1911dfce';
for (const name of FAVICON_FILES) {
  const file = path.join(ROOT, name);
  if (!fs.existsSync(file) || fs.statSync(file).size < 32) fail(`missing root icon ${name}`);
}
const rootSvg = fs.existsSync(path.join(ROOT, 'favicon.svg')) ? fs.readFileSync(path.join(ROOT, 'favicon.svg')) : Buffer.alloc(0);
if (crypto.createHash('sha256').update(rootSvg).digest('hex') !== FAVICON_SVG_SHA256) fail('favicon.svg must be the existing favicon artwork');

const domain = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/domain-sites.json'), 'utf8'));
const av = domain.sites.find((site) => site.id === 'avbydave');
for (const name of FAVICON_FILES) {
  if (!av?.assets?.includes(name)) fail(`avbydave staged assets omit ${name}`);
}

for (const rel of publicHtmlFiles()) {
  if (legacyRedirectPages().has(rel)) continue; // kept only as a redirect stub
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  if (!hasFaviconLinks(html)) fail(`${rel} is missing the favicon links`);
}

const managedSamples = ['fmp/index.html', 'noteforge/index.html', 'cheesesteaks/index.html'];
const stampDir = fs.mkdtempSync(path.join(os.tmpdir(), 'favicon-stamp-'));
for (const rel of managedSamples) {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  if (!hasFaviconLinks(ensureFaviconLinks(html))) fail(`publish stamp would leave ${rel} without favicon links`);
  const target = path.join(stampDir, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
}
const lockedRel = 'equipment-lab/data/models/cartoni.maxima30.reference/checklist.html';
const lockedTarget = path.join(stampDir, lockedRel);
fs.mkdirSync(path.dirname(lockedTarget), { recursive: true });
// Equipment Lab moved to avbydave.com; a fixture stands in for a hashed checklist.
const lockedBytes = Buffer.from('<!doctype html><html><head><title>Checklist</title></head><body></body></html>\n');
fs.writeFileSync(lockedTarget, lockedBytes);
stampFavicons(stampDir);
for (const rel of managedSamples) {
  if (!hasFaviconLinks(fs.readFileSync(path.join(stampDir, rel), 'utf8'))) fail(`stampFavicons left ${rel} without favicon links`);
}
if (!fs.readFileSync(lockedTarget).equals(lockedBytes)) fail('stampFavicons rewrote a hashed Equipment Lab checklist');
for (const file of ['scripts/stage_public_site.mjs', 'scripts/stage_domain_sites.mjs']) {
  const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
  if (!source.includes('stampFavicons')) fail(`${file} does not stamp favicon links onto published HTML`);
}
for (const rel of SELF_CONTAINED) {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  if (/href="\/(?:favicon\.(?:svg|ico)|apple-touch-icon\.png)"/.test(html)) {
    fail(`${rel} is opened from disk and cannot link root icons`);
  }
  const stampTarget = path.join(stampDir, rel);
  fs.mkdirSync(path.dirname(stampTarget), { recursive: true });
  fs.writeFileSync(stampTarget, html);
}
stampFavicons(stampDir);
for (const rel of SELF_CONTAINED) {
  const stampTarget = path.join(stampDir, rel);
  if (fs.readFileSync(stampTarget, 'utf8') !== fs.readFileSync(path.join(ROOT, rel), 'utf8')) {
    fail(`stampFavicons rewrote the offline page ${rel}`);
  }
}

const daily = fs.readFileSync(path.join(ROOT, 'demos/engineering-daily/index.html'), 'utf8');
if (!hasFaviconLinks(daily)) fail('demos/engineering-daily/index.html is missing favicon links, so the avbydave blog would 404 /favicon.ico');

const bare = '<html><head><title>x</title></head><body></body></html>';
if (!hasFaviconLinks(ensureFaviconLinks(bare))) fail('ensureFaviconLinks did not add the three icon links');
if (ensureFaviconLinks(ensureFaviconLinks(bare)) !== ensureFaviconLinks(bare)) fail('ensureFaviconLinks is not idempotent');
const frozen = '<html><head><link rel="icon" type="image/svg+xml" href="favicons/favicon-01-classic.svg" data-frozen-favicon></head></html>';
const stampedFrozen = ensureFaviconLinks(frozen);
if (!stampedFrozen.includes('data-frozen-favicon') || !stampedFrozen.includes('href="/favicon.ico"') || stampedFrozen.includes('href="/favicon.svg"')) {
  fail('frozen favicon picker pages must keep their svg icon and gain the root ico');
}
if (MANAGED_PREFIXES.length < 4) fail('managed export prefixes were dropped');

if (failures.length) {
  console.error(`Favicon check failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`Favicon check passed (${publicHtmlFiles().length} public HTML pages, root icons present).`);
