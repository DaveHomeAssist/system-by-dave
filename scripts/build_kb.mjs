#!/usr/bin/env node
// Builds Learn (avbydave.com/learn/) from data/kb/. The generated pages are
// committed; `--check` fails when they are stale or an article breaks the
// contract in docs/kb-contract.md. Never hand-edit learn/**/index.html.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  ROOT, KB_DIR, OUT_DIR, ORIGIN, escapeHtml, inline, renderMarkdown,
  loadIndex, loadArticles, loadDenylist, checkArticle, checkBoundary,
} from './kb_lib.mjs';

const check = process.argv.includes('--check');

function loadRegistry() {
  const context = {};
  context.window = context; context.self = context; context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/sbd-registry.js'), 'utf8'), context);
  return context.SBD_REGISTRY;
}

function loadGlossaryTerms() {
  const src = fs.readFileSync(path.join(ROOT, 'js/av-glossary.mjs'), 'utf8');
  const out = [];
  const re = /\['([a-z-]+)', '([^']+)', \/((?:\\\/|[^/])+)\/([a-z]*), '/g;
  let m;
  while ((m = re.exec(src))) out.push({ key: m[1], label: m[2], pattern: new RegExp(m[3], m[4]) });
  if (!out.length) throw new Error('js/av-glossary.mjs: no glossary terms found.');
  return out;
}

const registry = loadRegistry();
const index = loadIndex();
const articles = loadArticles(index);
const denylist = loadDenylist();
const categories = new Map(index.categories.map((c) => [c.id, c]));
const links = new Map();
for (const t of registry.tools) if (!t.retired) links.set(t.id, { name: t.name, href: t.href, external: false });
for (const g of registry.guides) links.set(g.id, { name: g.name, href: g.href, external: Boolean(g.external) });
const gearIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/gear/index.json'), 'utf8'));
const gearList = gearIndex.entries || gearIndex.sheets || gearIndex.items || [];
const gear = new Map(gearList.map((g) => [g.id, g]));
const glossary = loadGlossaryTerms();

function listGenerated() {
  if (!fs.existsSync(OUT_DIR)) return [];
  const out = [];
  if (fs.existsSync(path.join(OUT_DIR, 'index.html'))) out.push('learn/index.html');
  for (const e of fs.readdirSync(OUT_DIR, { withFileTypes: true })) {
    if (e.isDirectory() && fs.existsSync(path.join(OUT_DIR, e.name, 'index.html'))) out.push(`learn/${e.name}/index.html`);
  }
  return out;
}

function expectedFiles() {
  const map = new Map();
  const published = articles.filter((a) => a.status === 'published');
  map.set('learn/index.html', indexPage(published));
  for (const a of published) map.set(`learn/${a.id}/index.html`, articlePage(a, published));
  return map;
}

function head({ title, description, canonical, depth }) {
  const up = '../'.repeat(depth);
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  return `<!doctype html>
<html lang="en" data-av-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${d}">
<meta name="theme-color" content="#eee8df" data-av-theme-color="light"><meta name="theme-color" content="#0c1016" data-av-theme-color="dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:type" content="article"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${ORIGIN}/img/av-by-dave-og.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${t}"><meta name="twitter:description" content="${d}"><meta name="twitter:image" content="${ORIGIN}/img/av-by-dave-og.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="${up}css/av-theme.css"><link rel="stylesheet" href="${up}css/av-glossary.css"><link rel="stylesheet" href="${up}learn/learn.css">
<script src="${up}js/av-theme-mode.js"></script>
<script src="${up}learn/learn.js" defer></script>
<script type="module" src="${up}js/av-glossary.mjs"></script>
</head>`;
}

function topBar(depth, skipLabel) {
  const up = '../'.repeat(depth);
  return `<body>
<a href="#main" class="kb-skip">${skipLabel}</a>
<header class="kb-top">
<a class="kb-brand" href="/">AV by Dave</a>
<nav aria-label="AV by Dave">
<a href="${up}learn/"${depth === 1 ? ' aria-current="page"' : ''}>Learn</a><a href="${up}av/">Console</a><a href="${up}field-kit/">Field Kit</a><a href="${up}blog/">Blog</a>
</nav>
<button type="button" class="kb-theme" data-kb-theme aria-pressed="false">Light mode</button>
</header>`;
}

function rail(published, depth, currentId) {
  const up = '../'.repeat(depth);
  const groups = index.categories.map((c) => {
    const items = published.filter((a) => a.category === c.id);
    if (!items.length) return '';
    return `<h2>${escapeHtml(c.name)}</h2><ul>${items.map((a) => `<li><a href="${up}learn/${a.id}/"${a.id === currentId ? ' aria-current="page"' : ''}>${escapeHtml(a.title)}</a></li>`).join('')}</ul>`;
  }).join('');
  return `<nav class="kb-rail" aria-label="Learn articles"><a class="kb-rail-home" href="${up}learn/"${currentId ? '' : ' aria-current="page"'}>All articles</a>${groups}</nav>`;
}

function indexPage(published) {
  const sections = index.categories.map((c) => {
    const items = published.filter((a) => a.category === c.id);
    if (!items.length) return '';
    return `<section aria-labelledby="cat-${c.id}"><h2 id="cat-${c.id}">${escapeHtml(c.name)}</h2><ul class="kb-cards">${items.map((a) => `<li><a href="${a.id}/"><strong>${escapeHtml(a.title)}</strong><span>${escapeHtml(a.summary)}</span><small>${typeLabel(a.type)} · Last verified ${a.last_verified}</small></a></li>`).join('')}</ul></section>`;
  }).join('\n');
  return `${head({ title: 'Learn | AV by Dave', description: index.summary, canonical: `${ORIGIN}/learn/`, depth: 1 })}
${topBar(1, 'Skip to the article list')}
<div class="kb-shell">
${rail(published, 1, null)}
<main id="main" class="kb-main" tabindex="-1">
<article class="kb-article">
<h1>Learn</h1>
<p class="kb-lead">${escapeHtml(index.summary)}</p>
${sections}
<section aria-labelledby="more"><h2 id="more">Practice and quick references</h2>
<ul class="kb-more"><li><a href="../field-kit/learn/">Live AV practice</a>: a first gig, seven crew roles and study cards</li><li><a href="../field-kit/references/">AV field references</a>: color, levels, connectors, RF, intercom, rigging</li><li><a href="../field-kit/troubleshooting/">Troubleshooting</a>: handshake walkthrough and fault packs</li><li><a href="../blog/">Video Engineering Daily</a>: one sourced lesson a day</li></ul>
</section>
<p class="kb-foot">Every article lists its sources and an accuracy log. Corrections and tips: <a href="mailto:avbydave@gmail.com">avbydave@gmail.com</a>.</p>
</article>
</main>
</div>
</body>
</html>
`;
}

function typeLabel(type) {
  return { explainer: 'Explainer', 'how-to': 'How-to', 'decision-guide': 'Decision guide', troubleshooting: 'Troubleshooting', 'field-note': 'Field note', 'gear-guide': 'Gear guide', reference: 'Reference' }[type];
}

const STATUS_TEXT = {
  confirmed: 'Confirmed: the named source states this directly.',
  corrected: 'Corrected: an earlier reading was overturned by the named source.',
  unverified: 'Unverified: stated here but not yet rechecked against a primary source.',
  estimate: 'Estimate: field judgement or illustration, not a maker claim.',
};

function linkFor(id, depth) {
  const l = links.get(id);
  const href = l.external ? l.href : `${'../'.repeat(depth)}${l.href}`;
  return `<a href="${escapeHtml(href)}"${l.external ? ' rel="noopener noreferrer"' : ''}>${escapeHtml(l.name)}</a>`;
}

function articlePage(a, published) {
  const { html, toc } = renderMarkdown(a.body);
  const cat = categories.get(a.category);
  const terms = glossary.filter((g) => g.pattern.test(a.body)).map((g) => g.key).slice(0, 6);
  const sources = (a.sources || []).map((s) => `<li id="src-${s.id}"><a href="${escapeHtml(s.url)}" rel="noopener noreferrer">${escapeHtml(s.title)}</a></li>`).join('');
  const accuracy = (a.accuracy || []).map((x) => `<tr><td>${inline(x.claim)}</td><td><span class="kb-status kb-${x.status}" title="${escapeHtml(STATUS_TEXT[x.status])}">${x.status}</span></td><td>${x.source ? `<a href="#src-${x.source}">Source</a>` : ''}${x.note ? `${x.source ? '. ' : ''}${inline(x.note)}` : ''}</td></tr>`).join('');
  const tools = (a.related_tools || []).map((id) => `<li>${linkFor(id, 2)}</li>`).join('');
  const gearLinks = (a.related_gear || []).map((id) => `<li><a href="../../gear-reference.html#${id}">${escapeHtml(gear.get(id).displayName || id)}</a></li>`).join('');
  const i = published.indexOf(a);
  const prev = published[i - 1];
  const next = published[i + 1];
  return `${head({ title: `${a.title} | AV by Dave`, description: a.summary, canonical: `${ORIGIN}/learn/${a.id}/`, depth: 2 })}
${topBar(2, 'Skip to the article')}
<div class="kb-shell">
${rail(published, 2, a.id)}
<main id="main" class="kb-main" tabindex="-1">
<article class="kb-article">
<p class="kb-crumb"><a href="../">Learn</a> › ${escapeHtml(cat.name)}</p>
<h1>${escapeHtml(a.title)}</h1>
<p class="kb-lead">${escapeHtml(a.summary)}</p>
<p class="kb-meta">${typeLabel(a.type)} · Last verified ${a.last_verified} · <a href="#accuracy">Accuracy log</a></p>
${terms.length ? `<div data-av-terms="${terms.join(' ')}" hidden></div>` : ''}
${toc.length > 2 ? `<nav class="kb-toc" aria-label="On this page"><h2>On this page</h2><ul>${toc.map((t) => `<li><a href="#${t.id}">${inline(t.text)}</a></li>`).join('')}</ul></nav>` : ''}
${html}
${tools ? `<section class="kb-related" aria-labelledby="try"><h2 id="try">Try it</h2><ul>${tools}</ul></section>` : ''}
${gearLinks ? `<section class="kb-related" aria-labelledby="gear"><h2 id="gear">Gear sheets</h2><ul>${gearLinks}</ul></section>` : ''}
<section aria-labelledby="sources"><h2 id="sources">Sources</h2><ol class="kb-sources">${sources}</ol></section>
<section aria-labelledby="accuracy"><h2 id="accuracy">Accuracy log</h2>
<p>Each claim is labeled confirmed, corrected, unverified or estimate, the same scale the Gear Reference uses.</p>
<div class="kb-table" tabindex="0" role="region" aria-label="Accuracy log"><table><thead><tr><th scope="col">Claim</th><th scope="col">Status</th><th scope="col">Evidence</th></tr></thead><tbody>${accuracy}</tbody></table></div>
</section>
<nav class="kb-pager" aria-label="More articles">${prev ? `<a href="../${prev.id}/" rel="prev">Previous: ${escapeHtml(prev.title)}</a>` : '<span></span>'}${next ? `<a href="../${next.id}/" rel="next">Next: ${escapeHtml(next.title)}</a>` : ''}</nav>
<p class="kb-foot">Spot an error or have a field tip? <a href="mailto:avbydave@gmail.com">avbydave@gmail.com</a>.</p>
</article>
</main>
</div>
</body>
</html>
`;
}

function main() {
const problems = [];
const ids = new Set();
for (const a of articles) {
  if (ids.has(a.id)) problems.push(`data/kb/index.json: duplicate article ${a.id}.`);
  ids.add(a.id);
  problems.push(...checkArticle(a, { tools: new Set(links.keys()), gear: new Set(gear.keys()), categories, denylist }));
}
problems.push(...checkBoundary(JSON.stringify(index), 'data/kb/index.json', denylist));
const learnGuide = registry.guides.find((g) => g.id === 'learn');
if (!learnGuide || learnGuide.href !== 'learn/') problems.push('js/sbd-registry.js: GUIDES needs the Learn library entry {id:"learn", href:"learn/"}.');
if (!registry.menu.learn.includes('learn')) problems.push('js/sbd-registry.js: MENU.learn must list "learn".');
for (const a of articles.filter((x) => x.status === 'published')) {
  if (!registry.guides.some((g) => g.href === `learn/${a.id}/`)) problems.push(`js/sbd-registry.js: GUIDES needs an ARTICLE entry with href "learn/${a.id}/" for console search.`);
}
const offline = new Set(registry.offlineAssets());
for (const asset of ['./learn/learn.css', './learn/learn.js']) if (!offline.has(asset)) problems.push(`js/sbd-registry.js: offline list is missing ${asset}.`);
for (const file of expectedFiles().keys()) {
  const asset = `./${file.replace(/index\.html$/, '')}`;
  if (!offline.has(asset)) problems.push(`js/sbd-registry.js: offline list is missing ${asset}.`);
}

if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}

const files = expectedFiles();
if (check) {
  // Learn moved to the avbydave repository; systembydave.com keeps learn/ only as redirect stubs.
  const learnMoved = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/domain-sites.json'), 'utf8'))
    .sites.some((site) => site.id === 'avbydave' && site.redirectOnly);
  if (learnMoved) {
    console.log(`Learn: ${articles.length} articles verified; generated pages live in the avbydave repository.`);
    process.exit(0);
  }
  const stale = [];
  for (const [file, content] of files) {
    const target = path.join(ROOT, file);
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== content) stale.push(file);
  }
  const extra = listGenerated().filter((f) => !files.has(f));
  if (stale.length || extra.length) {
    for (const f of stale) console.error(`✗ ${f} is stale. Run node scripts/build_kb.mjs.`);
    for (const f of extra) console.error(`✗ ${f} has no source article. Run node scripts/build_kb.mjs.`);
    process.exit(1);
  }
  console.log(`Learn: ${articles.length} articles verified, ${files.size} generated pages current.`);
} else {
  for (const f of listGenerated()) if (!files.has(f)) fs.rmSync(path.join(ROOT, path.dirname(f)), { recursive: true, force: true });
  for (const [file, content] of files) {
    fs.mkdirSync(path.join(ROOT, path.dirname(file)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, file), content);
  }
  console.log(`Learn: wrote ${files.size} pages.`);
}

}

main();
