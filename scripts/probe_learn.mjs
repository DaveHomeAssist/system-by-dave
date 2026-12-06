#!/usr/bin/env node
// Browser probe for Learn (avbydave.com/learn/). Serves nothing itself: set
// BASE_URL to a server rooted at the repository (or the live origin). Checks
// every generated page at desktop, the 680px breakpoint and a phone in both
// themes: no page-level scroll, the toggle flips and persists the shared AV
// theme, the skip link is first, glossary terms mount, and no console errors.
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT, loadIndex, loadArticles } from './kb_lib.mjs';

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' };
let server = null;
let base = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, '') : null;
if (!base) {
  // Serve the repository root the way Pages does: directories open index.html.
  server = http.createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
}
const shots = process.env.SHOTS_DIR;
const routes = ['/learn/', ...loadArticles(loadIndex()).filter((a) => a.status === 'published').map((a) => `/learn/${a.id}/`)];
const sizes = [[1280, 800], [680, 900], [390, 844]];
const failures = [];
const browser = await chromium.launch(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {});
try {
  for (const route of routes) {
    for (const [width, height] of sizes) {
      for (const theme of ['dark', 'light']) {
        const page = await browser.newPage({ viewport: { width, height } });
        const errors = [];
        page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
        page.on('pageerror', (e) => errors.push(e.message));
        await page.addInitScript((t) => { try { localStorage.setItem('av-theme-mode.v1', t); } catch {} }, theme);
        const res = await page.goto(base + route, { waitUntil: 'load' });
        const label = `${route} ${width}x${height} ${theme}`;
        if (!res || res.status() !== 200) failures.push(`${label}: HTTP ${res && res.status()}`);
        const m = await page.evaluate(() => {
          const first = document.querySelector('body a, body button');
          const main = document.querySelector('.kb-main');
          return {
            overflow: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight,
            overflowX: document.documentElement.scrollWidth - innerWidth,
            skipFirst: first && first.classList.contains('kb-skip') && first.getAttribute('href') === '#main',
            theme: document.documentElement.dataset.avTheme,
            mainScrolls: main ? getComputedStyle(main).overflowY : null,
            h1: document.querySelectorAll('h1').length,
            current: document.querySelectorAll('[aria-current="page"]').length,
          };
        });
        if (m.overflow > 1) failures.push(`${label}: page scrolls by ${m.overflow}px`);
        if (m.overflowX > 1) failures.push(`${label}: page scrolls sideways by ${m.overflowX}px`);
        if (!m.skipFirst) failures.push(`${label}: first focusable element is not the skip link`);
        if (m.theme !== theme) failures.push(`${label}: theme ${m.theme}, expected ${theme}`);
        if (m.mainScrolls !== 'auto') failures.push(`${label}: article panel does not scroll`);
        if (m.h1 !== 1) failures.push(`${label}: ${m.h1} h1 elements`);
        if (m.current < 1) failures.push(`${label}: no aria-current location`);
        if (route !== '/learn/') {
          const terms = await page.locator('[data-av-terms] button').count();
          if (!terms) failures.push(`${label}: glossary terms did not mount`);
        }
        const toggle = page.locator('[data-kb-theme]');
        await toggle.click();
        const flipped = await page.evaluate(() => [document.documentElement.dataset.avTheme, localStorage.getItem('av-theme-mode.v1')]);
        const expected = theme === 'dark' ? 'light' : 'dark';
        if (flipped[0] !== expected || flipped[1] !== expected) failures.push(`${label}: toggle gave ${flipped.join('/')}, expected ${expected}`);
        const small = await page.evaluate(() => [...document.querySelectorAll('.kb-top a, .kb-top button, .kb-rail a')]
          .filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.height && r.height < 43.5; })
          .map((el) => el.textContent.trim()).slice(0, 3));
        if (small.length) failures.push(`${label}: targets under 44px: ${small.join(', ')}`);
        if (errors.length) failures.push(`${label}: console errors: ${errors.join(' | ')}`);
        if (shots && width !== 680) {
          fs.mkdirSync(shots, { recursive: true });
          await page.evaluate((t) => { document.documentElement.dataset.avTheme = t; }, theme);
          await page.screenshot({ path: `${shots}/${route.replace(/\//g, '_')}${width}-${theme}.png` });
        }
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
  server?.close();
}
if (failures.length) {
  for (const f of failures) console.error(`✗ ${f}`);
  process.exit(1);
}
console.log(`Learn probe: ${routes.length} pages x ${sizes.length} sizes x 2 themes passed.`);
