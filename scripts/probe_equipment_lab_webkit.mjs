#!/usr/bin/env node
// WebKit smoke for the Equipment Lab phone layouts. Phones in the field are mostly iPhones, while the full
// acceptance probe (scripts/probe_equipment_lab.mjs) runs in Chromium only. This opens the published
// equipment-lab/ page and the same inspector inside the AV console in Playwright's WebKit with iPhone
// emulation, upright and held sideways, and holds each to the layout checks the Chromium probe uses
// (scripts/equipment_lab_layout.mjs): the 3D picture renders at a readable size, the panel and its controls
// are on screen, no part covers another and the page does not scroll. It is a smoke check, not a second
// acceptance suite, and emulated WebKit is not physical Safari.
//
// Usage: node scripts/probe_equipment_lab_webkit.mjs   (needs `npx playwright install webkit`)
// EQUIPMENT_LAB_WEBKIT_ENGINE=chromium runs the same flow in Chromium, to check this script where WebKit is
// not installed. That run says nothing about WebKit.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit, devices } from 'playwright';
import { layoutProblems } from './equipment_lab_layout.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const server = createServer(async (request, response) => {
  let file = join(ROOT, decodeURIComponent(new URL(request.url, 'http://probe').pathname));
  if (!file.startsWith(ROOT)) return response.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    response.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const BASE = `http://127.0.0.1:${server.address().port}`;

// C02 is the plainest package. P02 has the most to fit: eight view buttons and a row of service states.
const ENTRIES = [{ id: 'C02', controls: 10 }, { id: 'P02', controls: 60 }];
// Upright and sideways, on the current phone and on the smallest one Apple still sells. Playwright's sideways
// sizes leave room for Safari's own bars (750 x 342 for iPhone 13), which is the height an operator really gets.
const DEVICES = ['iPhone 13', 'iPhone 13 landscape', 'iPhone SE (3rd gen)', 'iPhone SE (3rd gen) landscape'];
const ROUTES = [
  { where: 'page', path: (id) => `/equipment-lab/?equipment=${id}` },
  { where: 'console', path: (id) => `/av/?app=equipment-lab&equipment=${id}` },
];

const engineName = process.env.EQUIPMENT_LAB_WEBKIT_ENGINE === 'chromium' ? 'chromium' : 'webkit';
const browser = engineName === 'chromium'
  ? await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  : await webkit.launch({ headless: true });
const results = [];
for (const name of DEVICES) {
  // The offline worker is left out: this is about layout and rendering, and the worker has its own tests.
  const context = await browser.newContext({ ...devices[name], serviceWorkers: 'block' });
  context.setDefaultTimeout(45000);
  // The console's first-visit card is covered by the suite shell probe; here it would sit over the panels.
  await context.addInitScript(() => { try { localStorage.setItem('sbd.avSuite.intro.v1', 'dismissed'); } catch { /* storage refused */ } });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error' || /^THREE\./.test(message.text())) problems.push(`console: ${message.text()}`); });
  const check = async (label, fn) => {
    try { const detail = await fn(); results.push({ ok: true, label: `${name}: ${label}`, detail }); }
    catch (error) { results.push({ ok: false, label: `${name}: ${label}`, detail: error.message.split('\n')[0] }); }
  };
  for (const entry of ENTRIES) for (const route of ROUTES) {
    await check(`${route.where} ${entry.id} shows a usable inspector`, async () => {
      await page.goto(BASE + route.path(entry.id));
      await page.locator('.console-shell').waitFor();
      // One panel with a switcher on a phone; the console shows two across on a wide enough sideways phone.
      const switcher = page.locator('.console-shell > .console-quick');
      if (await switcher.count()) await switcher.getByRole('button', { name: 'Inspect', exact: true }).click();
      const ready = page.locator(`.lab-canvas[data-ready=true][data-controls="${entry.controls}"]`);
      try { await ready.waitFor(); }
      catch {
        // WebKit renders with WebGL in CI, so a picture that never arrives is the regression this job exists to catch.
        const notice = await page.locator('.lab-error, .lab-wait').allTextContents();
        throw new Error(`the 3D picture did not render${notice.length ? `: ${notice.join(' ').trim().slice(0, 120)}` : ''}`);
      }
      await page.waitForFunction(() => { const el = document.querySelector('.lab-canvas'); return el && el.clientWidth > 0 && el.dataset.renderSize === `${el.clientWidth}x${el.clientHeight}`; });
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const frame = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight }));
      if (frame.sw > frame.cw + 1 || frame.sh > frame.ch + 1) throw new Error(`the page scrolls: ${JSON.stringify(frame)}`);
      const found = await page.evaluate(layoutProblems, true);
      if (found.length) throw new Error(found.join('; '));
      return page.evaluate(() => { const canvas = document.querySelector('.lab-canvas'), shell = document.querySelector('.console-shell'); return `picture ${canvas.clientWidth} x ${canvas.clientHeight} on ${innerWidth} x ${innerHeight}, ${[...shell.classList].find((x) => x.startsWith('mode-'))}`; });
    });
  }
  await check('raises no page errors', async () => {
    if (problems.length) throw new Error([...new Set(problems)].slice(0, 3).join(' | '));
    return 'none';
  });
  await context.close();
}
await browser.close();
server.close();
for (const r of results) console.log(`${r.ok ? 'ok' : 'not ok'} - ${r.label}${r.detail ? `: ${r.detail}` : ''}`);
const failed = results.filter((r) => !r.ok).length;
console.log(JSON.stringify({ webkitSmoke: failed ? 'FAIL' : 'PASS', engine: engineName, checks: results.length, failed }));
process.exit(failed ? 1 : 0);
