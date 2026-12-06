// Short-window rail: Show tools, Reference and Learn stay reachable at
// 1280x800, 1280x700 and 1280x600, and after a resize from 1000px to 650px tall.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};
const GROUPS = ['Show tools', 'Reference', 'Learn'];

const server = createServer(async (request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://rail-short').pathname);
  let file = join(ROOT, pathname);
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

const args = process.argv.slice(2);
const channel = process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL }
  : process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {};
const browser = await chromium.launch({
  headless: true,
  ...channel,
  args: args.includes('--no-sandbox') ? ['--no-sandbox'] : [],
});
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

async function assertGroups(label) {
  await page.locator('.sbd-rail').waitFor();
  const structure = await page.evaluate((names) => {
    const rail = document.querySelector('.sbd-rail');
    return {
      overflowY: getComputedStyle(rail).overflowY,
      width: rail.getBoundingClientRect().width,
      groups: names.map((name) => {
        const heading = [...document.querySelectorAll('.sbd-rail__heading')].find((node) => node.textContent.trim() === name);
        const section = heading && heading.closest('.sbd-rail__section');
        return {
          name,
          tag: section ? section.tagName : '',
          entries: section ? section.querySelectorAll('a, button').length : 0,
        };
      }),
    };
  }, GROUPS);
  assert.equal(structure.overflowY, 'auto', `${label} rail scrolls`);
  assert.ok(structure.width <= 64, `${label} icon rail stays narrow (${structure.width})`);
  for (const group of structure.groups) {
    assert.equal(group.tag, 'SECTION', `${label} ${group.name} is not a collapsed details element`);
    assert.ok(group.entries > 0, `${label} ${group.name} has entries`);
  }
  for (const name of GROUPS) {
    const entry = page.locator('.sbd-rail__section').filter({ has: page.locator('.sbd-rail__heading', { hasText: new RegExp(`^${name}$`) }) }).locator('a, button').first();
    await entry.evaluate((node) => node.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    const box = await entry.boundingBox();
    const rail = await page.locator('.sbd-rail').boundingBox();
    assert.ok(box && box.height >= 44, `${label} ${name} entry is at least 44px (got ${box && box.height})`);
    assert.ok(box.y + 1 >= rail.y && box.y + box.height <= rail.y + rail.height + 1, `${label} ${name} is inside the rail`);
    const hit = await entry.evaluate((node) => getComputedStyle(node).pointerEvents !== 'none' && !node.hasAttribute('disabled'));
    assert.equal(hit, true, `${label} ${name} can be activated`);
  }
}

try {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`http://127.0.0.1:${server.address().port}/av/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => [...document.querySelectorAll('.sbd-rail__heading')].some((node) => node.textContent.trim() === 'Learn'));
  await assertGroups('1280x900');

  for (const height of [800, 700, 600]) {
    await page.setViewportSize({ width: 1280, height });
    await page.waitForTimeout(50);
    await assertGroups(`1280x${height}`);
  }

  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.waitForTimeout(50);
  await assertGroups('1280x1000');
  await page.setViewportSize({ width: 1280, height: 650 });
  await page.waitForTimeout(50);
  await assertGroups('resized 1000 to 650');
  assert.deepEqual(errors, []);
  console.log('Short-height AV rail probe passed at 1280x800, 1280x700, 1280x600, and a resize from 1000 to 650.');
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
