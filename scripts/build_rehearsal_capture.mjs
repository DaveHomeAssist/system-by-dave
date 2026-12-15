#!/usr/bin/env node
// Rehearsal Capture managed release (docs/rehearsal-capture.md).
//
// The viewer is built in DaveHomeAssist/frozen-rehearsal-capture. This script
// takes that build, byte-for-byte as committed there, and gives it the
// AV by Dave site shell: page metadata, breadcrumb, skip link, palette and the
// site's shared theme choice. It changes no viewer behavior.
//
//   node scripts/build_rehearsal_capture.mjs                 write rehearsal-capture/index.html
//   node scripts/build_rehearsal_capture.mjs --check         fail if anything drifted
//   node scripts/build_rehearsal_capture.mjs --sync <dir>    refresh the pinned viewer
//                                                     from a frozen-rehearsal-capture
//                                                     checkout, then write
import { createHash } from 'node:crypto';
import { FAVICON_LINKS } from './favicon_links.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withReviewCsp } from '../wst/hosting/scripts/review-csp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(ROOT, 'apps/rehearsal-capture');
const UPSTREAM = path.join(APP, 'upstream/rehearsal-review.html');
const RELEASE = path.join(APP, 'release.json');
const SKIN = path.join(APP, 'avbydave.css');
const OUTPUT = path.join(ROOT, 'rehearsal-capture/index.html');
// The page's first address. It stays as a forward so old links, including a
// session or cue in the query and hash, keep working.
const LEGACY_OUTPUT = path.join(ROOT, 'run-review/index.html');
const SOURCE_REPOSITORY = 'DaveHomeAssist/frozen-rehearsal-capture';
const SOURCE_PATH = 'viewer/dist/rehearsal-review.html';
const ROUTE = '/rehearsal-capture/';
const CANONICAL = `https://avbydave.com${ROUTE}`;
// A real 1200x630 capture of the page with the synthetic sample archive open (img/rehearsal-capture-og.png).
const OG_IMAGE = 'https://avbydave.com/img/rehearsal-capture-og.png';
const OG_ALT = 'Rehearsal Capture reviewing a sample session: the before and after photos around cue 21 with the cue strip underneath';
export const SKIP_TARGET = 'rehearsal-capture-workspace';

const sha256 = (value) => createHash('sha256').update(value).digest('hex');

// Every edit names the exact upstream text it replaces. An upstream change that
// moves or rewords one of them fails the build instead of shipping half a shell.
function once(html, from, to, label) {
  const count = html.split(from).length - 1;
  if (count !== 1) throw new Error(`Rehearsal Capture shell: expected one ${label} in the upstream viewer, found ${count}. Update scripts/build_rehearsal_capture.mjs for the new viewer.`);
  return html.replace(from, () => to);
}

function replaceCount(html, from, to, expected, label) {
  const count = html.split(from).length - 1;
  if (count !== expected) throw new Error(`Rehearsal Capture shell: expected ${expected} ${label} in the upstream viewer, found ${count}. Update scripts/build_rehearsal_capture.mjs for the new viewer.`);
  return html.replaceAll(from, to);
}

const DESCRIPTION = 'Step through a rehearsal capture cue by cue: photos, MIDI firings and observations, with review marks and notes kept in this browser.';
const BRAND = '<h1><a id="workspace-link" class="avd-crumb-home frozen-home-link" href="/">AV by Dave</a><span class="brand-divider" aria-hidden="true"> / </span><a class="avd-crumb-parent frozen-home-link" href="/av/">Console</a><span class="brand-divider" aria-hidden="true"> / </span><span class="avd-crumb-current" aria-current="page">Rehearsal Capture</span></h1>';

// Application-only behavior fails clearly without JavaScript (AGENTS.md): the
// viewer is hidden and this says why, with the way home.
const NOSCRIPT = '<noscript><div class="rr-noscript" role="alert"><h1>Rehearsal Capture needs JavaScript</h1><p>It opens rehearsal capture archives in this browser, so it cannot run with JavaScript turned off. Turn JavaScript on for avbydave.com and reload this page.</p><p><a href="/">AV by Dave home</a> · <a href="/av/">Console</a></p></div></noscript>';

export function buildRehearsalCapture(upstream, skin) {
  let html = upstream;
  // Metadata: AV by Dave title family, the site's canonical address.
  html = once(html, '<title>Rehearsal Review</title>', '<title>Rehearsal Capture | AV by Dave</title>', 'title');
  html = once(html, '<meta name="description" content="Review Frozen rehearsal photos, individual MIDI firings and recorded observations.">', `<meta name="description" content="${DESCRIPTION}">`, 'description');
  html = once(html, '<meta name="robots" content="noindex,nofollow">\n', '', 'robots policy');
  html = once(html, '<meta name="theme-color" content="#edf5fa">', '<meta name="theme-color" content="#f3f2ec">', 'theme color');
  html = once(html, '<link rel="canonical" href="https://wst.housevideo.app/run-review/">', `<link rel="canonical" href="${CANONICAL}">\n${FAVICON_LINKS}\n<link rel="stylesheet" href="../css/avd/tokens.css">`, 'canonical link');
  html = once(html, '<meta property="og:title" content="Frozen Rehearsal Review">', '<meta property="og:title" content="Rehearsal Capture | AV by Dave">', 'Open Graph title');
  html = once(html, '<meta property="og:description" content="Rehearsal photos and observations, organized by session and firing.">', `<meta property="og:description" content="${DESCRIPTION}">`, 'Open Graph description');
  html = once(html, '<meta property="og:url" content="https://wst.housevideo.app/run-review/">', `<meta property="og:url" content="${CANONICAL}">\n<meta property="og:site_name" content="AV by Dave">\n<meta property="og:image" content="${OG_IMAGE}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="${OG_ALT}">`, 'Open Graph address');
  html = once(html, '<meta name="twitter:card" content="summary">', `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="Rehearsal Capture | AV by Dave">\n<meta name="twitter:description" content="${DESCRIPTION}">\n<meta name="twitter:image" content="${OG_IMAGE}">\n<meta name="twitter:image:alt" content="${OG_ALT}">`, 'Twitter card');
  // One theme owner per origin: avbydave.com tools share av-theme-mode.v1.
  // The console's White and Black read as light and dark here.
  html = once(html, "const KEY = 'frozen.theme.v1';", "const KEY = 'av-theme-mode.v1';", 'theme storage key');
  html = once(html, '<script>// Shared browser preference for the workspace, controller, login and Monitor.', '<script>// Rehearsal Capture appearance, shared with the console. Earlier browser keys are copied forward on read.', 'theme comment');
  html = once(html,
    "const legacy = [localStorage.getItem('wst.frozen.theme.v1'), localStorage.getItem('projctl.monitor.theme.v1'), localStorage.getItem('theme')];\n      try { legacy.unshift(JSON.parse(localStorage.getItem('projctl.ui.v1') || 'null')?.theme); } catch { /* Another preference may still be valid. */ }",
    `function carry(nextKey, previousKey) {
        try {
          const current = localStorage.getItem(nextKey);
          if (current != null) return current;
          const previous = localStorage.getItem(previousKey);
          if (previous != null) localStorage.setItem(nextKey, previous);
          return previous;
        } catch { return null; }
      }
      const legacy = [carry('rehearsal-capture.theme.v1', 'wst.frozen.theme.v1'), carry('rehearsal-capture.monitor-theme.v1', 'projctl.monitor.theme.v1'), localStorage.getItem('theme')];
      try { legacy.unshift(JSON.parse(carry('rehearsal-capture.ui.v1', 'projctl.ui.v1') || 'null')?.theme); } catch { /* Another preference may still be valid. */ }`,
    'theme key migration');
  html = replaceCount(html, 'frozen:themechange', 'rehearsal-capture:themechange', 3, 'theme events');
  html = once(html, 'if (valid(saved)) return saved;', "if (valid(saved)) return saved;\n      if (saved === 'white') return 'light';\n      if (saved === 'black') return 'dark';", 'saved theme read');
  html = once(html, "theme() === 'dark' ? '#102438' : '#edf5fa'", "theme() === 'dark' ? '#0f0f0e' : '#f3f2ec'", 'theme color switch');
  html = once(html, "store.get('frozen.theme.v1')", "store.get('av-theme-mode.v1')", 'shared theme migration');
  html = once(html, "['light', 'dark', 'system'].includes(sharedTheme)", "['light', 'dark', 'system', 'white', 'black'].includes(sharedTheme)", 'shared theme check');
  // Palette and fonts follow the viewer's own styles.
  html = once(html, '</style>\n</head>', `\n${skin.trim()}\n</style>\n<noscript><style>.shell, .sbd-skip-link { display: none; }</style></noscript>\n</head>`, 'style block end');
  // Public shell: skip link first, then home, parent and current location.
  html = once(html, '<body>\n<div class="shell" id="shell">', `<body>\n<a class="sbd-skip-link" href="#${SKIP_TARGET}">Skip to the review</a>\n${NOSCRIPT}\n<div class="shell" id="shell">`, 'body start');
  html = once(html, '<h1><a id="workspace-link" class="frozen-brand frozen-home-link" href="/" aria-label="Frozen workspace home">Frozen <span aria-hidden="true">✳</span></a><span class="brand-divider" aria-hidden="true"> / </span>Run review</h1>', BRAND, 'Frozen breadcrumb');
  html = once(html, '<main class="panels">', `<main class="panels" id="${SKIP_TARGET}" tabindex="-1">`, 'workspace');
  html = once(html, "if (location.protocol === 'file:') $('#workspace-link').href = 'https://wst.housevideo.app/';", "if (location.protocol === 'file:') $('#workspace-link').href = 'https://avbydave.com/';", 'saved-copy home link');
  // Offer the public synthetic sample without changing the viewer's import flow.
  const openArchive = '<button type="button" class="btn primary" id="welcome-open">Open archive</button>';
  html = once(html, openArchive, `<div class="rr-welcome-actions">
            ${openArchive}
            <a class="btn" href="../av-home/rehearsal-example.zip" download>Download sample archive</a>
          </div>
          <p class="muted rr-sample-hint">Choose Open archive to review the downloaded ZIP.</p>`, 'welcome archive action');
  // Hosted mode reads a production's catalog, manifests and photos from beside
  // the page. Upstream pins that to /run-review/; here the page lives at ROUTE.
  html = once(html, "!url.pathname.startsWith('/run-review/')", `!url.pathname.startsWith('${ROUTE}')`, 'hosted asset path');
  // This page does not ship catalog.json or source/config.json. Probing them logs a 404
  // on every visit. Hosted capture stays unwired (docs/rehearsal-capture.md).
  html = once(html, "const catalogResponse = await fetch('catalog.json', { cache: 'no-store' });", 'const catalogResponse = { status: 404, ok: false };', 'catalog probe');
  html = once(html, "const res = await fetch('source/config.json', { cache: 'no-store' });", 'const res = { status: 404, ok: false };', 'local source probe');
  // Only presentation identifiers change across every occurrence. Storage and
  // archive contracts use explicit, per-key mappings below.
  html = html.replaceAll('--frozen-', '--rc-')
    .replaceAll('frozen-theme-menu', 'rc-theme-menu')
    .replaceAll('frozen-home-link', 'rc-home-link')
    .replaceAll('frozen-brand', 'rc-brand')
    .replaceAll('window.FrozenTheme', 'window.RehearsalCaptureTheme');
  html = once(html, 'Shared Frozen surfaces.', 'Shared review surfaces.', 'surface comment');
  html = once(html, 'Frozen review skin uses the canonical WST palette', 'Review skin uses the shared palette', 'palette comment');
  html = once(html, "store.get('frozen-review-layout')", "readPreviousPreference('rehearsal-capture.photo-layout', 'frozen-review-layout')", 'layout read');
  html = once(html, "store.set('frozen-review-layout',", "store.set('rehearsal-capture.photo-layout',", 'layout write');
  html = once(html, "store.get('frozen-review-theme')", "readPreviousPreference('rehearsal-capture.review-theme', 'frozen-review-theme')", 'legacy review theme');
  html = once(html, 'const unsavedNotes = new Map();', `function readPreviousPreference(currentKey, legacyKey) {
    const current = store.get(currentKey);
    if (current !== null) return current;
    const previous = store.get(legacyKey);
    if (previous !== null) store.set(currentKey, previous);
    return previous;
  }
  const unsavedNotes = new Map();`, 'preference migration');
  return withReviewCsp(html);
}

// No inline script beyond this one line, so its hash is fixed here.
export function buildLegacyForward() {
  const target = ROUTE;
  const script = `location.replace('${target}' + location.search + location.hash);`;
  const hash = createHash('sha256').update(script).digest('base64');
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'self' 'unsafe-inline'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Rehearsal Capture | AV by Dave</title><meta name="robots" content="noindex,follow">
<meta name="description" content="Run Review is now Rehearsal Capture on AV by Dave.">
<link rel="canonical" href="${CANONICAL}">
${FAVICON_LINKS}
<meta property="og:title" content="Rehearsal Capture | AV by Dave"><meta name="twitter:title" content="Rehearsal Capture | AV by Dave">
<meta http-equiv="refresh" content="0;url=${target}">
<link rel="stylesheet" href="../css/avd/tokens.css">
<style>html,body{margin:0;height:100%;overflow:hidden}body{display:grid;place-items:center;background:var(--ground);color:var(--ink);font:16px/1.5 var(--font-sans);text-align:center}a{color:var(--ink)}p{margin:0 0 12px}</style>
</head><body><main><p>Run Review is now Rehearsal Capture.</p><a href="${target}">Open Rehearsal Capture</a> · <a href="/">AV by Dave home</a></main>
<script>${script}</script></body></html>
`;
}

function readRelease() {
  const release = JSON.parse(fs.readFileSync(RELEASE, 'utf8'));
  if (release.schema !== 'system-by-dave.rehearsal-capture-release.v1' || release.sourceRepository !== SOURCE_REPOSITORY || release.sourcePath !== SOURCE_PATH || !/^[0-9a-f]{40}$/.test(release.sourceCommit) || !/^[0-9a-f]{64}$/.test(release.sourceSha256)) {
    throw new Error('apps/rehearsal-capture/release.json is not a valid Rehearsal Capture release record.');
  }
  return release;
}

function sync(checkout) {
  const dir = path.resolve(checkout);
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
  const remote = git('remote', 'get-url', 'origin');
  if (!remote.includes(SOURCE_REPOSITORY)) throw new Error(`${dir} is not a ${SOURCE_REPOSITORY} checkout (origin ${remote}).`);
  if (git('status', '--porcelain', '--', SOURCE_PATH)) throw new Error(`${SOURCE_PATH} has uncommitted changes. Sync a committed viewer build only.`);
  const commit = git('rev-parse', 'HEAD');
  const body = fs.readFileSync(path.join(dir, SOURCE_PATH));
  fs.mkdirSync(path.dirname(UPSTREAM), { recursive: true });
  fs.writeFileSync(UPSTREAM, body);
  const built = /const BUILT = '([^']+)';/.exec(body.toString('utf8'))?.[1] || null;
  const release = { schema: 'system-by-dave.rehearsal-capture-release.v1', sourceRepository: SOURCE_REPOSITORY, sourceCommit: commit, sourcePath: SOURCE_PATH, sourceSha256: sha256(body), viewerBuilt: built };
  fs.writeFileSync(RELEASE, JSON.stringify(release, null, 2) + '\n');
  console.log(`rehearsal-capture: pinned ${SOURCE_REPOSITORY}@${commit.slice(0, 7)} (${SOURCE_PATH}, built ${built})`);
}

function main(argv) {
  const syncAt = argv.indexOf('--sync');
  if (syncAt !== -1) {
    if (!argv[syncAt + 1]) throw new Error('--sync needs a frozen-rehearsal-capture checkout path.');
    sync(argv[syncAt + 1]);
  }
  const release = readRelease();
  const upstream = fs.readFileSync(UPSTREAM);
  if (sha256(upstream) !== release.sourceSha256) throw new Error('apps/rehearsal-capture/upstream/rehearsal-review.html does not match its pinned release. Do not edit it by hand; run --sync from a frozen-rehearsal-capture checkout.');
  const outputs = [[OUTPUT, buildRehearsalCapture(upstream.toString('utf8'), fs.readFileSync(SKIN, 'utf8'))], [LEGACY_OUTPUT, buildLegacyForward()]];
  if (argv.includes('--check')) {
    // Rehearsal Capture moved to the avbydave repository; systembydave.com keeps these routes as redirect stubs.
    const moved = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/domain-sites.json'), 'utf8'))
      .sites.some((site) => site.id === 'avbydave' && site.redirectOnly);
    for (const [file, body] of moved ? [] : outputs) {
      const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (current !== body) throw new Error(`${path.relative(ROOT, file)} is out of date or hand-edited. Run node scripts/build_rehearsal_capture.mjs and commit the result.`);
    }
    console.log(`rehearsal-capture: OK (${SOURCE_REPOSITORY}@${release.sourceCommit.slice(0, 7)})`);
    return;
  }
  for (const [file, body] of outputs) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, body);
  }
  console.log(`rehearsal-capture: wrote rehearsal-capture/index.html and the run-review/ forward from ${SOURCE_REPOSITORY}@${release.sourceCommit.slice(0, 7)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exit(1); }
}
