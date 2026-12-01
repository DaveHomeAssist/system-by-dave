#!/usr/bin/env node
// Two-device browser check of the teleprompter phone remote
// (docs/teleprompter-remote.md).
//
// A desktop reader and an iPhone-sized remote pair through the local relay in
// apps/teleprompter-relay/dev-server.mjs (the same rules as the Cloudflare
// relay). Two static servers serve this checkout: one with the relay switched
// on (its config names the local relay and its connect-src allows it), one
// exactly as published, where the remote must behave as it always has.
//
//   npm run probe:teleprompter-remote
//   TELEPROMPTER_PROBE_SHOTS=/some/dir npm run probe:teleprompter-remote   # keep screenshots

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';
import { startDevRelay } from '../apps/teleprompter-relay/dev-server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = process.env.TELEPROMPTER_PROBE_SHOTS || fs.mkdtempSync(path.join(os.tmpdir(), 'teleprompter-remote-'));
const launchArgs = process.argv.includes('--no-sandbox') ? ['--no-sandbox'] : [];

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

const SCRIPT = [
  '# Act one',
  ...Array.from({ length: 40 }, (_, i) => `Line ${i + 1} of the opening. The quick brown fox jumps over the lazy dog while the crew waits for the cue.`),
  '# Act two',
  ...Array.from({ length: 40 }, (_, i) => `Line ${i + 1} of the second act. Keep the pace steady and look straight down the lens.`),
  '# Act three',
  ...Array.from({ length: 40 }, (_, i) => `Line ${i + 1} of the close. Thank the room and hand back to the stage manager.`),
].join('\n');

function serve(relayUrlFor) {
  const server = http.createServer((req, res) => {
    const relayUrl = relayUrlFor();
    const url = new URL(req.url, 'http://local');
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    let body = fs.readFileSync(file);
    if (relayUrl && rel === '/js/teleprompter-remote-config.js') {
      body = Buffer.from(`window.TELEPROMPTER_RELAY_URL = ${JSON.stringify(relayUrl)};\n`);
    } else if (relayUrl && rel === '/teleprompter.html') {
      const html = body.toString('utf8');
      const patched = html.replace("connect-src 'self'", `connect-src 'self' ${relayUrl}`);
      if (patched === html) throw new Error('teleprompter.html no longer declares connect-src.');
      body = Buffer.from(patched);
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}

let failures = 0;
let passes = 0;
function check(condition, label, detail = '') {
  if (condition) {
    passes += 1;
    console.log(`ok   ${label}`);
  } else {
    failures += 1;
    console.log(`FAIL ${label}${detail ? ` (${detail})` : ''}`);
  }
}

const pageErrors = [];
function watch(page, name) {
  page.on('pageerror', (error) => pageErrors.push(`${name}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    // A socket the test or the relay closes on purpose is not a page fault.
    if (/WebSocket connection to .* failed|ERR_CONNECTION_REFUSED/.test(text)) return;
    pageErrors.push(`${name}: ${text}`);
  });
  return page;
}

async function waitText(locator, pattern, timeout = 10000) {
  try {
    await locator.filter({ hasText: pattern }).first().waitFor({ timeout });
    return true;
  } catch {
    return false;
  }
}

async function seed(context) {
  await context.addInitScript((script) => {
    try {
      if (!sessionStorage.getItem('probe.seeded')) {
        // Plain-text mode: the rich editor's round trip drops "# Heading"
        // markers when entering read mode (a separate, existing issue), and
        // this check needs markers to prove Next Marker travels.
        localStorage.setItem('teleprompter.v1', JSON.stringify({ richText: false }));
        localStorage.setItem('teleprompter.script.v1', script);
        sessionStorage.setItem('probe.seeded', '1');
      }
    } catch { /* storage blocked */ }
  }, SCRIPT);
}

async function readerPlaying(page) {
  return (await page.locator('#playBtn').getAttribute('aria-pressed')) === 'true';
}

async function enterReadMode(page) {
  await page.locator('#doneBtn').click();
  await page.waitForTimeout(300);
}

async function layoutReport(page) {
  return page.evaluate(() => {
    const doc = document.scrollingElement;
    const buttons = [...document.querySelectorAll('.remote-panel button')].filter((b) => b.offsetParent);
    const small = buttons.filter((b) => {
      const r = b.getBoundingClientRect();
      return r.height < 44 || r.width < 44;
    }).map((b) => b.id);
    const card = document.querySelector('.remote-card').getBoundingClientRect();
    const grid = document.querySelector('.remote-controls');
    return {
      pageScroll: doc.scrollHeight - window.innerHeight,
      sideScroll: doc.scrollWidth - window.innerWidth,
      small,
      cardInside: card.bottom <= window.innerHeight + 1,
      gridScrolls: grid.scrollHeight > grid.clientHeight + 1,
      nav: !!document.querySelector('.sbd-nav, .sbd-public-nav'),
    };
  });
}

// The relay must know the page origin and the page must know the relay URL.
let relayUrl = '';
const onServer = await serve(() => relayUrl);
const off = await serve(() => '');
const relay = await startDevRelay({ port: 0, origins: onServer.origin });
relayUrl = relay.url;

const browser = await chromium.launch({ args: launchArgs });
try {
  // ---- Network on: desktop reader plus phone remote through the relay ----
  const readerContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await readerContext.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: onServer.origin });
  await seed(readerContext);
  const reader = watch(await readerContext.newPage(), 'reader');
  await reader.goto(`${onServer.origin}/teleprompter.html`);
  await enterReadMode(reader);

  await reader.locator('#remoteBtn').click();
  check(await reader.locator('#pairBackdrop.open').isVisible(), 'Remote opens the pairing dialog when a relay is set');
  check(await waitText(reader.locator('#pairStatus'), /Connected/), 'reader joins the relay room');
  await reader.waitForFunction(() => document.querySelector('#pairQr svg'), null, { timeout: 5000 }).catch(() => {});
  check(await reader.locator('#pairQr svg').count() === 1, 'pairing dialog draws a QR code');
  const readerCode = (await reader.locator('#pairCode').textContent()).trim();
  check(/^[0-9A-F]{3}-[0-9A-F]{3}$/.test(readerCode), 'pairing dialog shows a six-character code', readerCode);
  await reader.screenshot({ path: path.join(SHOTS, 'reader-pairing-dialog.png') });

  await reader.locator('#pairCopyBtn').click();
  const link = await reader.evaluate(() => navigator.clipboard.readText());
  check(/teleprompter\.html\?remote=1&session=[^#]+#pair=[A-Za-z0-9_-]{43}$/.test(link), 'Copy link copies the pairing link', link.replace(/#pair=.*/, '#pair=…'));

  const phoneContext = await browser.newContext({ ...devices['iPhone 13'] });
  const phone = watch(await phoneContext.newPage(), 'phone');
  await phone.goto(link);
  check(await waitText(phone.locator('#remoteStatus'), /Linked/), 'phone links to the reader');
  check((await phone.locator('#remoteCodeOut').textContent()).trim() === readerCode, 'phone shows the same code as the reader');
  check(await waitText(reader.locator('#pairStatus'), /1 device linked/), 'reader shows one device linked');

  await phone.locator('#remotePlayBtn').click();
  await reader.waitForFunction(() => document.querySelector('#playBtn').getAttribute('aria-pressed') === 'true', null, { timeout: 5000 }).catch(() => {});
  check(await readerPlaying(reader), 'phone Play starts the reader');
  check(await waitText(phone.locator('#remoteStateOut'), /Playing/), 'phone shows the reader playing');

  const speedBefore = Number(await reader.locator('#speedOut').textContent());
  await phone.locator('#remoteSpeedUpBtn').click();
  await reader.waitForFunction((before) => Number(document.querySelector('#speedOut').textContent) > before, speedBefore, { timeout: 5000 }).catch(() => {});
  const speedAfter = Number(await reader.locator('#speedOut').textContent());
  check(speedAfter > speedBefore, 'phone Speed + raises the reader speed', `${speedBefore} -> ${speedAfter}`);

  await phone.locator('#remotePlayBtn').click();
  await reader.waitForFunction(() => document.querySelector('#playBtn').getAttribute('aria-pressed') === 'false', null, { timeout: 5000 }).catch(() => {});
  check(!(await readerPlaying(reader)), 'phone Play / Pause pauses the reader');

  const markerBefore = (await reader.locator('#markerOut').textContent()).trim();
  await phone.locator('#remoteMarkerNextBtn').click();
  await reader.waitForFunction((before) => document.querySelector('#markerOut').textContent.trim() !== before, markerBefore, { timeout: 5000 }).catch(() => {});
  const markerAfter = (await reader.locator('#markerOut').textContent()).trim();
  check(markerAfter !== markerBefore && !/No markers/.test(markerAfter), 'phone Next Marker moves the reader', `${markerBefore} -> ${markerAfter}`);
  check(await waitText(phone.locator('#remoteMarkerOut'), new RegExp(markerAfter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))), 'phone shows the reader marker');

  // Phone layout at the iPhone 13 viewport and a taller phone.
  for (const size of [devices['iPhone 13'].viewport, { width: 390, height: 844 }]) {
    await phone.setViewportSize(size);
    await phone.waitForTimeout(150);
    const layout = await layoutReport(phone);
    const name = `${size.width}x${size.height}`;
    check(layout.pageScroll <= 0 && layout.sideScroll <= 0, `phone remote page does not scroll at ${name}`, JSON.stringify(layout));
    check(layout.small.length === 0, `phone remote buttons are at least 44px at ${name}`, layout.small.join(','));
    check(layout.cardInside, `phone remote card fits the screen at ${name}`);
    check(!layout.gridScrolls, `every remote button is on screen without scrolling at ${name}`);
    check(!layout.nav, `site navigation is off in the phone remote at ${name}`);
  }
  await phone.setViewportSize(devices['iPhone 13'].viewport);
  await phone.waitForTimeout(400);
  await phone.screenshot({ path: path.join(SHOTS, 'phone-remote-dark.png') });
  await phone.locator('#remoteThemeBtn').click();
  check(await phone.evaluate(() => document.documentElement.getAttribute('data-av-theme') === 'light' && localStorage.getItem('av-theme-mode.v1') === 'light'), 'theme button switches to the shared light theme');
  await phone.waitForTimeout(400);
  await phone.screenshot({ path: path.join(SHOTS, 'phone-remote-light.png') });

  // Wrong code: a different valid token lands in an empty room.
  const strangerContext = await browser.newContext({ ...devices['iPhone 13'] });
  const stranger = watch(await strangerContext.newPage(), 'stranger');
  const wrong = link.replace(/#pair=.*/, `#pair=${'A'.repeat(43)}`);
  await stranger.goto(wrong);
  await stranger.waitForTimeout(1500);
  await stranger.locator('#remotePlayBtn').click();
  await reader.waitForTimeout(800);
  check(!(await readerPlaying(reader)), 'a wrong code cannot control the reader');
  check(!(await waitText(stranger.locator('#remoteStatus'), /Linked/, 1500)), 'a wrong code never shows Linked');
  check(await waitText(reader.locator('#pairStatus'), /1 device linked/), 'the wrong code does not join the reader room');
  await strangerContext.close();

  // Kill every socket in the room: both ends reconnect and the phone resyncs.
  const room = await phone.evaluate(async (token) => window.TeleprompterRemote.roomFor(token), link.split('#pair=')[1]);
  const dropped = await (await fetch(`http://127.0.0.1:${relay.port}/debug/drop/${room}`, { method: 'POST' })).json();
  check(dropped.dropped === 2, 'relay drops both sockets', JSON.stringify(dropped));
  check(await waitText(phone.locator('#remoteStatus'), /Reconnecting|Connecting|Offline/, 4000), 'phone shows the lost connection');
  await phone.locator('#remotePlayBtn').click();
  check(!(await readerPlaying(reader)), 'a command while reconnecting is not delivered later');
  check(await waitText(phone.locator('#remoteStatus'), /Linked/, 20000), 'phone reconnects and resyncs');
  check(await waitText(reader.locator('#pairStatus'), /1 device linked/, 20000), 'reader reconnects');
  await reader.waitForTimeout(500);
  check(!(await readerPlaying(reader)), 'the dropped command was not replayed after reconnect');
  await phone.locator('#remotePlayBtn').click();
  await reader.waitForFunction(() => document.querySelector('#playBtn').getAttribute('aria-pressed') === 'true', null, { timeout: 5000 }).catch(() => {});
  check(await readerPlaying(reader), 'phone controls the reader again after reconnect');
  await phone.locator('#remotePlayBtn').click();

  // Reader keyboard shortcuts stay off while the dialog is open.
  await reader.keyboard.press(' ');
  await reader.waitForTimeout(300);
  check(!(await readerPlaying(reader)), 'Space does not start the reader behind the pairing dialog');

  // New code ends the old link.
  await reader.locator('#pairNewBtn').click();
  check(await waitText(reader.locator('#pairStatus'), /Connected · waiting/), 'New code opens a fresh room');
  const newCode = (await reader.locator('#pairCode').textContent()).trim();
  check(newCode !== readerCode, 'New code changes the code', `${readerCode} -> ${newCode}`);
  await phone.waitForTimeout(500);
  await phone.locator('#remotePlayBtn').click();
  await reader.waitForTimeout(800);
  check(!(await readerPlaying(reader)), 'the old link no longer reaches the reader');

  await reader.keyboard.press('Escape');
  check(!(await reader.locator('#pairBackdrop').evaluate((el) => el.classList.contains('open'))), 'Escape closes the pairing dialog');
  await readerContext.close();
  await phoneContext.close();

  // ---- Network off: the published page, unchanged behavior ----
  const plainContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await seed(plainContext);
  const plain = watch(await plainContext.newPage(), 'plain reader');
  await plain.goto(`${off.origin}/teleprompter.html`);
  await enterReadMode(plain);
  const popupPromise = plainContext.waitForEvent('page', { timeout: 5000 }).catch(() => null);
  await plain.locator('#remoteBtn').click();
  const popup = await popupPromise;
  check(!(await plain.locator('#pairBackdrop').evaluate((el) => el.classList.contains('open'))), 'with no relay, Remote does not open the pairing dialog');
  check(!!popup && /remote=1/.test(popup.url()), 'with no relay, Remote opens the same-browser remote window');
  if (popup) {
    watch(popup, 'plain remote');
    await popup.waitForLoadState();
    check(await waitText(popup.locator('#remoteNote'), /Linked to reader\./), 'same-browser remote links without a relay');
    check(await popup.locator('#remoteCodeRow').isHidden(), 'same-browser remote shows no pairing code');
    await popup.locator('#remotePlayBtn').click();
    await plain.waitForFunction(() => document.querySelector('#playBtn').getAttribute('aria-pressed') === 'true', null, { timeout: 5000 }).catch(() => {});
    check(await readerPlaying(plain), 'same-browser remote still starts the reader');
  }
  await plainContext.close();

  check(pageErrors.length === 0, 'no page errors', pageErrors.join(' | '));
} finally {
  await browser.close();
  await relay.close();
  onServer.server.close();
  off.server.close();
}

console.log(`\n${passes} passed, ${failures} failed. Screenshots: ${SHOTS}`);
process.exit(failures ? 1 : 0);
