#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { originFor, sitemapFor } = require('./domain_sites_lib');

const ROOT = path.resolve(__dirname, '..');
const failures = [];
const ALLOWED_TYPES = new Set(['specTable', 'table', 'figure', 'figure+table', 'procedure', 'checklist', 'cards', 'accuracyLog', 'parts']);
// Sheets generated from FMP equipment catalogs (scripts/build_gear_reference.js checks they are current).
const { EQUIPMENT } = require('./gear_equipment_adapter');
const GENERATED = new Set(EQUIPMENT.map((item) => item.id));
const ALLOWED_STATUSES = new Set(['confirmed', 'corrected', 'unverified', 'estimate']);

function fail(message) {
  failures.push(message);
}

function read(relative) {
  return fs.readFileSync(path.join(ROOT, relative), 'utf8');
}

function readJson(relative) {
  try {
    return JSON.parse(read(relative));
  } catch (error) {
    fail(`${relative} is not valid JSON: ${error.message}`);
    return null;
  }
}

function exists(relative) {
  return fs.existsSync(path.join(ROOT, String(relative || '').replace(/^\.\//, '')));
}

function loadRegistry() {
  const context = { self: {} };
  vm.createContext(context);
  vm.runInContext(read('js/sbd-registry.js'), context, { filename: 'js/sbd-registry.js' });
  return context.self.SBD_REGISTRY;
}

function verifyRegistry() {
  const registry = loadRegistry();
  const tool = registry.toolById('gear-reference');
  if (!tool) return fail('Gear Reference is missing from the AV registry.');
  if (tool.name !== 'Gear Reference' || tool.href !== 'gear-reference.html' || tool.dept !== 'Logistics') {
    fail('Gear Reference registry identity is incorrect.');
  }
  ['prep', 'loadin'].forEach((phase) => {
    if (!tool.phases.includes(phase)) fail(`Gear Reference is missing phase ${phase}.`);
    if (!(registry.recommended[phase] || []).includes(tool.id)) fail(`Gear Reference is not recommended for ${phase}.`);
  });
  const logistics = registry.navDepartments.find((group) => group.label === 'Logistics');
  if (!logistics || !logistics.toolIds.includes(tool.id)) fail('Gear Reference is missing from Logistics navigation.');
  const offline = registry.offlineAssets();
  [
    './gear-reference.html',
    './data/gear/index.json',
    './data/gear/epson-powerlite-x39.json',
    './data/gear/blackmagic-ursa-broadcast-g2.json',
    './data/gear/fujinon-4k-broadcast-zoom.json',
    './data/gear/blackmagic-camera-fiber-converter.json',
    './data/gear/blackmagic-studio-fiber-converter.json',
    ...EQUIPMENT.map((item) => `./data/gear/${item.id}.json`),
    './data/gear/figures/x39-chassis.svg',
    './data/gear/figures/x39-io.svg'
  ].forEach((asset) => {
    if (!offline.includes(asset)) fail(`Offline manifest is missing ${asset}.`);
  });
  return registry;
}

function verifyEntry(indexEntry) {
  const entry = readJson(indexEntry.file);
  if (!entry) return;
  if (entry.id !== indexEntry.id) fail(`${indexEntry.file} id does not match the index.`);
  if (!Array.isArray(entry.sections) || !entry.sections.length) fail(`${entry.id} has no sections.`);
  if (!Array.isArray(entry.sources) || !entry.sources.length) fail(`${entry.id} has no sources.`);
  if (!Array.isArray(entry.accuracy) || !entry.accuracy.length) fail(`${entry.id} has no accuracy log.`);
  const publicData = { ...entry };
  delete publicData.generated; // Build provenance is not user-facing equipment content.
  if (/\bfmp\b|housevideo\.app|freedom mortgage|kept-with-fmp|fmpEvidence|hv-fmp/i.test(JSON.stringify(publicData))) {
    fail(`${entry.id} exposes workspace-specific content in the public equipment library.`);
  }
  for (const source of entry.sources || []) {
    if (['house-record', 'user-report', 'unit-photo'].includes(source.kind)) fail(`${entry.id} exposes workspace evidence.`);
  }
  const sourceIds = new Set((entry.sources || []).map((source) => source.id));
  const sectionIds = new Set();
  (entry.sections || []).forEach((section) => {
    if (!section.id || sectionIds.has(section.id)) fail(`${entry.id} has a missing or duplicate section id.`);
    sectionIds.add(section.id);
    if (!ALLOWED_TYPES.has(section.type)) fail(`${entry.id} section ${section.id} uses unsupported type ${section.type}.`);
    if (!Array.isArray(section.sourceRefs) || !section.sourceRefs.length) fail(`${entry.id} section ${section.id} has no sourceRefs.`);
    (section.sourceRefs || []).forEach((ref) => {
      if (!sourceIds.has(ref)) fail(`${entry.id} section ${section.id} references unknown source ${ref}.`);
    });
    if (section.type === 'parts') {
      const parts = section.parts || {};
      if (!GENERATED.has(entry.id)) fail(`${entry.id} section ${section.id}: parts sections come only from FMP catalogs.`);
      if (parts.interactive) fail(`${entry.id}: public parts must not link workspace models.`);
      const seen = new Set();
      (parts.groups || []).forEach((group) => (group.parts || []).forEach((part) => {
        if (!part.id || !part.label || !part.evidence) fail(`${entry.id} part ${part.id || '(unnamed)'} is missing id, label or evidence.`);
        if (seen.has(part.id)) fail(`${entry.id} lists part ${part.id} twice.`);
        seen.add(part.id);
        (part.sourceRefs || []).forEach((ref) => {
          if (!sourceIds.has(ref)) fail(`${entry.id} part ${part.id} references unknown source ${ref}.`);
        });
      }));
      if (!seen.size) fail(`${entry.id} section ${section.id} lists no parts.`);
    }
    if (section.figure) {
      if (!exists(section.figure.src)) fail(`${entry.id} figure is missing: ${section.figure.src}.`);
      else {
        const svg = read(section.figure.src);
        if (/<image\b/i.test(svg)) fail(`${section.figure.src} embeds photography instead of schematic vectors.`);
        if (!/<svg\b/i.test(svg) || !/role="img"/.test(svg)) fail(`${section.figure.src} is missing SVG image semantics.`);
      }
    }
  });
  (entry.accuracy || []).forEach((item) => {
    if (!ALLOWED_STATUSES.has(item.status)) fail(`${entry.id} accuracy item ${item.item} has unsupported status ${item.status}.`);
    if (!Array.isArray(item.sourceRefs) || !item.sourceRefs.length) fail(`${entry.id} accuracy item ${item.item} has no sourceRefs.`);
    (item.sourceRefs || []).forEach((ref) => {
      if (!sourceIds.has(ref)) fail(`${entry.id} accuracy item ${item.item} references unknown source ${ref}.`);
    });
  });
  if (entry.id === 'epson-powerlite-x39') {
    if (entry.sections.length !== 12) fail(`Epson X39 has ${entry.sections.length} sections, expected 12.`);
    ['id', 'chassis', 'optical', 'throw', 'lamp', 'power', 'eco', 'io', 'parts', 'intake', 'notes', 'accuracy'].forEach((id) => {
      if (!sectionIds.has(id)) fail(`Epson X39 is missing section ${id}.`);
    });
  }
}

function verifyData() {
  const index = readJson('data/gear/index.json');
  if (!index || !Array.isArray(index.entries)) return fail('Gear Reference index has no entries array.');
  if (/\bfmp\b|housevideo\.app|freedom mortgage/i.test(JSON.stringify(index))) fail('Public index exposes workspace content.');
  // gear-reference.html moved to avbydave.com with its source; the shared data stays checked here.
  const page = exists('gear-reference.html') ? read('gear-reference.html') : '';
  if (/\bfmp\b|housevideo\.app|freedom mortgage|fmp-evidence|FMP rig|kept-with-fmp|fmpEvidence|hv-fmp/i.test(page)) {
    fail('Gear Reference page ships internal strings. Keep that check in this script.');
  }
  if (/frame-src\s+https:\/\/housevideo\.app/.test(page)) fail('Gear Reference CSP still allows a housevideo.app frame.');
  const ids = new Set();
  index.entries.forEach((entry) => {
    if (!entry.id || ids.has(entry.id)) fail('Gear Reference index has a missing or duplicate id.');
    ids.add(entry.id);
    if (entry.sheetStatus !== 'authored') fail(`${entry.id} is listed without an authored sheet.`);
    if (!exists(entry.file)) fail(`Gear Reference data file is missing: ${entry.file}.`);
    else verifyEntry(entry);
  });
  if (!ids.has('epson-powerlite-x39')) fail('Epson PowerLite X39 is missing from the library index.');
  return index;
}

function verifyRenderer(registry) {
  const page = read('gear-reference.html');
  [
    '<title>Gear Reference</title>',
    'Content-Security-Policy',
    'property="og:title" content="Gear Reference"',
    'name="twitter:title" content="Gear Reference"',
    "history.replaceState",
    "JSON.stringify(section).toLowerCase()",
    "function renderParts(container,section,map)",
    "source.reference||source.url",
    "Math.abs(dx)>64",
    "event.key==='Home'",
    "event.key==='End'",
    "transition:none!important",
    "grid-template-columns:minmax(0,1fr)",
    "prefers-reduced-motion:reduce",
    "prefers-color-scheme:light"
  ].forEach((contract) => {
    if (!page.includes(contract)) fail(`Gear Reference renderer is missing contract: ${contract}.`);
  });
  // Gear Prep retired into The Shop panels on 2026-10-13 (docs/av-suite-shell.md); its stub redirects there.
  if (!sitemapFor('gear-reference.html').includes(`${originFor('gear-reference.html')}/gear-reference.html`)) fail('Sitemap does not include Gear Reference.');
  const toolCount = registry.tools.filter((tool) => !tool.retired).length;
  if (!read('index.html').includes(`console brings ${toolCount} tools into a shared workspace`) || !read('tools.html').includes(`hosts ${toolCount} applications and tools`)) {
    fail(`Public AV tool count does not match the registry's ${toolCount} browser tools.`);
  }
}

const registry = verifyRegistry();
const index = verifyData();
// gear-reference.html is kept on systembydave.com only as a redirect stub to avbydave.com.
if (require('./domain_sites_lib').legacyRedirectPages().has('gear-reference.html')) {
  const toolCount = registry.tools.filter((tool) => !tool.retired).length;
  if (!read('index.html').includes(`console brings ${toolCount} tools into a shared workspace`) || !read('tools.html').includes(`hosts ${toolCount} applications and tools`)) {
    fail(`Public AV tool count does not match the registry's ${toolCount} browser tools.`);
  }
} else verifyRenderer(registry);

if (failures.length) {
  console.error('Gear Reference verification failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`Gear Reference verification passed (registryTools=${registry.tools.length}, offlineAssets=${registry.offlineAssets().length}, authoredSheets=${index.entries.length}, epsonPanels=12).`);
