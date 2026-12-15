#!/usr/bin/env node
// avbydave.com home page: the "Get behind the console" entry is visible, keyboard reachable, opens /av/,
// leads the actions with "Send the show brief" kept as the secondary action, and the page stays free of
// console errors and sideways scrolling at desktop and phone widths.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
};
const server = createServer(async (request, response) => {
  let file = resolve(ROOT, '.' + decodeURIComponent(new URL(request.url, 'http://probe').pathname));
  if (file !== ROOT && !file.startsWith(ROOT + sep)) return response.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end('not found');
  }
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const base = `http://127.0.0.1:${server.address().port}`;
const launch = { headless: true, args: ['--no-sandbox'] };
if (process.env.CHROME_BIN) launch.executablePath = process.env.CHROME_BIN;
const browser = await chromium.launch(launch);
let checked = 0;
try {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) errors.push(message.text()); });
    await page.goto(base + '/av-home/index.html');
    const entry = page.getByRole('link', { name: /^Get behind the console/ });
    await entry.waitFor({ state: 'visible', timeout: 5000 });
    assert.equal(await entry.getAttribute('href'), '../av/', `entry points at the console at ${width}`);
    const box = await entry.boundingBox();
    assert.ok(box && box.height >= 44, `entry is a full-size target at ${width}`);
    assert.ok(box.x >= 0 && box.x + box.width <= width, `entry sits inside the viewport at ${width}`);
    // The hero leads with the console entry; the brief stays a secondary action.
    const actions = await page.locator('#overview .actions a').evaluateAll((links) => links.map((a) => ({ text: a.textContent.replace(/\s+/g, ' ').trim(), cls: a.className })));
    assert.match(actions[0].text, /^Get behind the console/);
    assert.match(actions[0].cls, /primary/);
    assert.match(actions[1].text, /^Send the show brief/);
    assert.match(actions[1].cls, /secondary/);
    // Reachable by keyboard: Tab from the skip link and the masthead lands on it without a pointer.
    await page.keyboard.press('Tab');
    let reached = false;
    for (let step = 0; step < 14 && !reached; step += 1) {
      reached = await page.evaluate(() => document.activeElement?.id === 'getBehindConsole');
      if (!reached) await page.keyboard.press('Tab');
    }
    assert.ok(reached, `entry takes keyboard focus at ${width}`);
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    assert.notEqual(outline, 'none', 'focused entry shows a focus ring');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 0, `no sideways scrolling at ${width} (over by ${overflow}px)`);
    await page.keyboard.press('Enter');
    await page.waitForURL(/\/av\/(\?|$)/, { timeout: 8000 });
    assert.ok(new URL(page.url()).pathname === '/av/', 'Enter on the entry opens the console');
    assert.deepEqual(errors, [], `no console errors at ${width}`);
    await page.close();
    checked += 1;
  }
  console.log(`av home entry: ${checked} viewports passed`);
} finally {
  await browser.close();
  server.close();
}
