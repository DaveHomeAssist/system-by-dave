#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { siteSitemap, cutoverSites, legacyRedirectPages } = require('./domain_sites_lib');

const ROOT = path.resolve(__dirname, '..');
const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
}

function read(relative) {
  return fs.readFileSync(path.join(ROOT, relative), 'utf8');
}

function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] ?? match[2] ?? match[3]) : '';
}

function tags(source, name) {
  return [...source.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((match) => match[0]);
}

function meta(source, key, value) {
  return tags(source, 'meta').some((tag) => attribute(tag, key).toLowerCase() === value.toLowerCase());
}

function link(source, rel) {
  return tags(source, 'link').find((tag) => attribute(tag, 'rel').toLowerCase().split(/\s+/).includes(rel)) || '';
}

function routeFile(url) {
  const parsed = new URL(url);
  const route = parsed.pathname;
  if (route === '/') {
    const site = cutoverSites().find((entry) => entry.domain === parsed.hostname && entry.landingPage);
    return site ? site.landingPage : 'index.html';
  }
  if (route.endsWith('/')) return `${route.slice(1)}index.html`;
  // avbydave.com/privacy-policy.html is staged from AV by Dave's own source; the repo's
  // privacy-policy.html is System by Dave's policy (scripts/stage_domain_sites.mjs).
  if (parsed.hostname === 'avbydave.com' && route === '/privacy-policy.html') return 'docs/avbydave/privacy-policy.src';
  return route.slice(1);
}

function verifyNavigation() {
  const result = spawnSync(process.execPath, [path.join(__dirname, 'verify_public_navigation.js')], { encoding: 'utf8' });
  if (result.status !== 0) {
    fail(`minimum shell contract failed:\n${(result.stderr || result.stdout).trim()}`);
  }
}

// systembydave.com's sitemap plus the generated sitemap of every site that has
// cut over (scripts/domain-sites.json), so moved pages keep their metadata gate.
function sitemapEntries() {
  const sitemaps = [['systembydave\\.com', read('sitemap.xml')]]
    .concat(cutoverSites().map((site) => [site.domain.replace(/\./g, '\\.'), siteSitemap(site.id)]));
  const legacy = legacyRedirectPages();
  return sitemaps.flatMap(([host, xml]) => [...xml.matchAll(new RegExp(`<loc>(https://${host}[^<]*)</loc>`, 'g'))].map((match) => ({
    url: match[1],
    file: routeFile(match[1])
  }))).filter((entry) => !legacy.has(entry.file));
}

function verifyMetadata(entries) {
  const requiredMeta = [
    ['name', 'viewport'],
    ['name', 'description'],
    ['name', 'theme-color'],
    ['http-equiv', 'Content-Security-Policy'],
    ['property', 'og:type'],
    ['property', 'og:title'],
    ['property', 'og:description'],
    ['property', 'og:url'],
    ['property', 'og:image'],
    ['name', 'twitter:card'],
    ['name', 'twitter:title'],
    ['name', 'twitter:description'],
    ['name', 'twitter:image']
  ];

  entries.forEach(({ url, file }) => {
    const absolute = path.join(ROOT, file);
    if (!fs.existsSync(absolute)) {
      fail(`${file} is missing for sitemap URL ${url}.`);
      return;
    }
    const source = read(file);
    if (!/<title>[^<]+<\/title>/i.test(source)) fail(`${file} is missing a nonempty title.`);
    requiredMeta.forEach(([key, value]) => {
      if (!meta(source, key, value)) fail(`${file} is missing ${key}="${value}" metadata.`);
    });
    const canonical = link(source, 'canonical');
    if (!canonical) fail(`${file} is missing a canonical link.`);
    else if (attribute(canonical, 'href') !== url) fail(`${file} canonical does not match ${url}.`);
    const ogUrlTag = tags(source, 'meta').find((tag) => attribute(tag, 'property').toLowerCase() === 'og:url');
    if (ogUrlTag && attribute(ogUrlTag, 'content') !== url) fail(`${file} og:url does not match ${url}.`);
  });
  notes.push(`metadataRoutes=${entries.length}`);
}

function registry() {
  const context = { self: {} };
  vm.createContext(context);
  vm.runInContext(read('js/sbd-registry.js'), context, { filename: 'js/sbd-registry.js' });
  return context.self.SBD_REGISTRY;
}

function verifyCounts() {
  // Public copy counts the live applications and tools; retired sheet routes are
  // redirect stubs into the console (docs/av-suite-shell.md).
  const tools = registry()?.tools;
  const count = Array.isArray(tools) ? tools.filter((tool) => !tool.retired).length : NaN;
  if (!Number.isInteger(count) || count < 1) {
    fail('canonical AV registry count is unavailable.');
    return;
  }
  const contracts = new Map([
    ['index.html', [`console brings ${count} tools into a shared workspace`]],
    ['tools.html', [`hosts ${count} applications and tools`]],
    ['README.md', [`contains **${count} browser tools**`]],
    ['av-home/index.html', [`${count} browser tools`]]
  ]);
  if (!legacyRedirectPages().has('av-home/index.html') && read('av-home/index.html').includes('avd-tab__count')) {
    fail('av-home/index.html shows a tools-tab count that is not the registry count.');
  }
  contracts.forEach((snippets, file) => {
    if (legacyRedirectPages().has(file)) return; // kept only as a redirect stub
    const source = read(file);
    snippets.forEach((snippet) => {
      if (!source.includes(snippet)) fail(`${file} is missing canonical AV count marker: ${snippet}.`);
    });
  });
  if (/groups\s+43\s+browser-based AV show tools/i.test(read('tools.html'))) fail('tools.html retains the stale 43-tool card count.');
  notes.push(`avTools=${count}`);
}

function verifyPromptLabClaims() {
  const files = ['index.html', 'prompt-lab.html', 'privacy-policy.html', 'agents.html', 'tools.html'];
  const prohibited = [
    /no sign[ -]?up/i,
    /no subscriptions?/i,
    /nothing (?:is )?proxied/i,
    /does not proxy (?:your )?prompts/i,
    /no account required/i,
    /A\/B Compare[^.]{0,80}\bfree\b/i
  ];
  files.forEach((file) => {
    const source = read(file);
    prohibited.forEach((pattern) => {
      if (pattern.test(source)) fail(`${file} contains prohibited stale Prompt Lab claim ${pattern}.`);
    });
  });
  const promptLab = read('prompt-lab.html');
  [
    'https://promptlab.tools/#pricing',
    'https://promptlab.tools/app',
    'Free editor · Pro $9/month',
    'A/B Compare · Pro',
    'requires sign-in',
    'domain-allowlisted proxy'
  ].forEach((marker) => {
    if (!promptLab.includes(marker)) fail(`prompt-lab.html is missing current product marker: ${marker}.`);
  });
  const publicLabelFiles = ['index.html', 'tools.html', 'prompt-lab.html', 'profile/index.html', 'agents.html', 'notion.html', 'widgets.html', 'privacy-policy.html'];
  publicLabelFiles.forEach((file) => {
    if (/PromptLab/.test(read(file))) fail(`${file} uses noncanonical PromptLab prose.`);
  });
}

function verifyAgentDestinations() {
  const source = read('agents.html');
  const agents = ['promptkeeper', 'daily-prophet', 'formatting-wizard', 'sort-inbox'];
  const destinations = agents.map((id) => `#${id}-details`);
  destinations.forEach((destination) => {
    if (!source.includes(`href="${destination}"`)) fail(`agents.html is missing unique card destination ${destination}.`);
  });
  if (new Set(destinations).size !== agents.length) fail('agent card destinations are not unique.');
  agents.forEach((id) => {
    if (!source.includes(`id="${id}-details" tabindex="-1"`)) fail(`agents.html is missing focusable detail target ${id}-details.`);
  });
  if (/promptlab\.tools\/\?agent=/i.test(source)) fail('agents.html still routes agents through a generic Prompt Lab destination.');
}

// Graph Explorer (the standalone Labs app) and Workspace Map (the Notion widget)
// are different products whose URLs both end in "graph-explorer". Nothing caught
// the collision, so a rename on either side could silently alias the other.
// See docs/public-content-contract.md on canonical product names.
const GRAPH_EXPLORER_APP = 'https://davehomeassist.github.io/graph-explorer/';
const WORKSPACE_MAP_WIDGET = 'https://davehomeassist.github.io/NotionWidgets/graph-explorer.html';

function verifyGraphExplorerBoundary() {
  if (GRAPH_EXPLORER_APP === WORKSPACE_MAP_WIDGET) {
    fail('Graph Explorer and Workspace Map must not resolve to the same destination.');
  }

  const tools = read('tools.html');
  if (!tools.includes(GRAPH_EXPLORER_APP)) {
    fail(`tools.html is missing the Graph Explorer destination ${GRAPH_EXPLORER_APP}.`);
  }
  if (tools.includes(WORKSPACE_MAP_WIDGET)) {
    fail('tools.html must not point the Graph Explorer card at the Workspace Map widget.');
  }

  ['widgets.html', 'notion.html'].forEach((file) => {
    const source = read(file);
    if (!source.includes(WORKSPACE_MAP_WIDGET)) {
      fail(`${file} is missing the Workspace Map destination ${WORKSPACE_MAP_WIDGET}.`);
    }
    if (source.includes(GRAPH_EXPLORER_APP)) {
      fail(`${file} must not point a widget card at the standalone Graph Explorer app.`);
    }
    const tag = tags(source, 'a').find((candidate) => attribute(candidate, 'href') === WORKSPACE_MAP_WIDGET);
    if (tag && /Graph Explorer/i.test(tag)) {
      fail(`${file} names the Workspace Map widget "Graph Explorer"; the two are separate products.`);
    }
  });
}

function verifyRequiredExternalLinks() {
  const contracts = new Map([
    ['prompt-lab.html', ['https://promptlab.tools/#pricing', 'https://promptlab.tools/app']],
    ['privacy-policy.html', ['https://promptlab.tools/privacy']],
    ['widgets.html', [
      'https://davehomeassist.github.io/NotionWidgets/project-status.html',
      'https://davehomeassist.github.io/NotionWidgets/quest-log.html',
      'https://davehomeassist.github.io/NotionWidgets/client-approval.html',
      'https://davehomeassist.github.io/NotionWidgets/graph-explorer.html'
    ]]
  ]);
  contracts.forEach((urls, file) => {
    const source = read(file);
    urls.forEach((url) => {
      const tag = tags(source, 'a').find((candidate) => attribute(candidate, 'href') === url);
      if (!tag) fail(`${file} is missing required external destination ${url}.`);
      else if (attribute(tag, 'target') !== '_blank' || !attribute(tag, 'rel').split(/\s+/).includes('noopener') || !attribute(tag, 'rel').split(/\s+/).includes('noreferrer')) {
        fail(`${file} external destination ${url} is missing safe new-tab attributes.`);
      }
    });
  });
}

function verifyNamesAndPrivacy(entries) {
  const canonicalDavai = 'Davai — System by Dave Memory Architecture';
  ['tools.html', 'systembydave/index.html'].forEach((file) => {
    if (!read(file).includes(canonicalDavai)) fail(`${file} is missing the canonical Davai display name.`);
  });
  if (!read('systembydave/index.html').includes('Davai is the System by Dave memory architecture')) {
    fail('Davai overview does not explain its relationship to System by Dave.');
  }
  const publicSources = entries.map(({ file }) => read(file));
  if (publicSources.some((source) => /https:\/\/fonts\.(?:googleapis|gstatic)\.com/i.test(source))) {
    fail('a sitemap route still requests Google Fonts.');
  }
  if (/<iframe\b/i.test(read('widgets.html'))) fail('widgets.html unexpectedly embeds an iframe.');
  const privacy = read('privacy-policy.html');
  [
    'typefaces are self-hosted',
    'shows local poster cards',
    'does not embed those demos or load them in iframes'
  ].forEach((marker) => {
    if (!privacy.includes(marker)) fail(`privacy-policy.html is missing verified behavior marker: ${marker}.`);
  });
}

function verifyEnvisionDirections() {
  const publicDir = path.join(ROOT, 'envision/directions');
  const privateDir = path.join(ROOT, 'apps/envision-studio/web/directions');
  const catalog = {};
  vm.runInNewContext(read('envision/directions/catalog.js'), catalog);
  const expected = ['catalog.js', ...catalog.EnvisionDirections.map((study) => study.id + '.webp')].sort();
  for (const dir of [publicDir, privateDir]) {
    if (JSON.stringify(fs.readdirSync(dir).sort()) !== JSON.stringify(expected))
      fail('Envision direction files differ from the catalog in ' + path.relative(ROOT, dir));
  }
  for (const name of expected) {
    const a = path.join(publicDir, name), b = path.join(privateDir, name);
    if (!fs.existsSync(a) || !fs.existsSync(b) || !fs.readFileSync(a).equals(fs.readFileSync(b)))
      fail('Envision public and private direction bundles differ for ' + name);
  }
}

verifyEnvisionDirections();
verifyNavigation();
const entries = sitemapEntries();
// Keep the Field Notes mirror under the same metadata checks as listed pages.
const blog = cutoverSites().find((site) => site.id === 'avbydave');
if (!blog) fail('Missing AV blog domain for the Field Notes mirror.');
else entries.push({ file: 'demos/engineering-daily/index.html', url: `https://${blog.domain}/blog/` });
verifyMetadata(entries);
verifyCounts();
verifyPromptLabClaims();
verifyAgentDestinations();
verifyRequiredExternalLinks();
verifyGraphExplorerBoundary();
verifyNamesAndPrivacy(entries);

if (failures.length) {
  console.error('Public consistency verification failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`Public consistency verification passed (${notes.join(', ')}).`);
