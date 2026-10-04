#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  let file = resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://probe').pathname));
  if (!file.startsWith(root + '/')) return response.writeHead(403).end();
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    response.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(await readFile(file));
  } catch { response.writeHead(404).end('not found'); }
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const base = `http://127.0.0.1:${server.address().port}/video/`;
let browser;
try {
  const channel = process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL }
    : process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {};
  browser = await chromium.launch({ headless: true, ...channel, args: process.argv.includes('--no-sandbox') ? ['--no-sandbox'] : [] });
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(base, { waitUntil: 'networkidle' });
  if (await page.getByRole('button', { name: 'Add route' }).count() !== 1) throw new Error('Video route editor is missing');
  await page.getByRole('button', { name: 'Add route' }).click();
  await page.getByRole('textbox', { name: 'Source', exact: true }).fill('Cam 1');
  await page.getByRole('textbox', { name: 'Destination', exact: true }).fill('Program switcher');
  await page.getByRole('textbox', { name: 'Backup path' }).fill('Cam 3 wide');
  await page.getByRole('button', { name: 'Save plan' }).click();
  await page.getByRole('status').getByText(/Saved locally/).waitFor();
  const savedUrl = page.url();
  if (!savedUrl.includes('?document=')) throw new Error('Saved plan has no direct URL');
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Source', exact: true }).waitFor();
  if (await page.getByRole('textbox', { name: 'Source', exact: true }).inputValue() !== 'Cam 1'
    || await page.getByRole('textbox', { name: 'Backup path' }).inputValue() !== 'Cam 3 wide') {
    throw new Error('Saved Video route did not survive reload');
  }
  console.log('ok - create, edit, save and reload an app-owned Video route');

  const stale = await context.newPage();
  await stale.goto(savedUrl, { waitUntil: 'networkidle' });
  await stale.getByRole('textbox', { name: 'Source', exact: true }).waitFor();
  await page.getByRole('textbox', { name: 'Source', exact: true }).fill('Cam 2');
  await page.getByRole('button', { name: 'Save plan' }).click();
  await page.getByRole('status').getByText(/Revision 2/).waitFor();
  await stale.getByRole('textbox', { name: 'Source', exact: true }).fill('Stale tab');
  await stale.getByRole('button', { name: 'Save plan' }).click();
  await stale.getByRole('status').getByText(/Another tab saved a newer version/).waitFor();
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Source', exact: true }).waitFor();
  if (await page.getByRole('textbox', { name: 'Source', exact: true }).inputValue() !== 'Cam 2') throw new Error('Stale tab overwrote the newer route');
  console.log('ok - stale tab cannot overwrite a newer Video revision');

  for (const [width, height] of [[375, 812], [680, 720], [1440, 900], [2560, 720]]) {
    await page.setViewportSize({ width, height });
    if (process.env.AV_VIDEO_SCREENSHOT_DIR && (width === 375 || width === 1440)) {
      await page.screenshot({ path: `${process.env.AV_VIDEO_SCREENSHOT_DIR}/unified-video-${width}.png` });
    }
    const overflow = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      height: document.documentElement.scrollHeight > document.documentElement.clientHeight,
    }));
    if (overflow.width || overflow.height) throw new Error(`${width}x${height} page overflow: ${JSON.stringify(overflow)}`);
    console.log(`ok - ${width}x${height} viewport stays locked`);
  }
  if (errors.length) throw new Error(`Page errors: ${errors.join('; ')}`);
  await context.close();
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
