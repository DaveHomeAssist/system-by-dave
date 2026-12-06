// Re-renders the Equipment Lab splash previews of native packages on the inspector's stage (apps/equipment-lab/src/stage.ts)
// and updates equipment-lab/previews/manifest.json. Usage: node scripts/equipment_lab_previews.mjs [inventoryId ...]
// Other previews (entries whose models open in an existing viewer) are left as they are.
import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname, join, resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium } from 'playwright';
const root = resolve(import.meta.dirname, '..'), previews = resolve(root, 'equipment-lab/previews');
const bundle = (await build({ entryPoints: [resolve(root, 'apps/equipment-lab/capture/capture.ts')], bundle: true, write: false, format: 'esm', loader: { '.json': 'json' }, logLevel: 'error' })).outputFiles[0].text;
const mime = { '.json': 'application/json', '.glb': 'model/gltf-binary' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://local').pathname);
  if (path === '/') return res.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><body style="margin:0"><script type="module" src="/capture.js"></script>');
  if (path === '/capture.js') return res.writeHead(200, { 'content-type': 'text/javascript' }).end(bundle);
  const file = resolve(root, '.' + path); if (!file.startsWith(root + '/')) return res.writeHead(403).end();
  try { if ((await stat(file)).isFile()) return res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); } catch {} res.writeHead(404).end();
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 800, height: 500 } }); const errors = []; page.on('pageerror', error => errors.push(error.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction(() => document.title === 'ready');
const manifest = JSON.parse(await readFile(join(previews, 'manifest.json'), 'utf8')), catalog = JSON.parse(await readFile(resolve(root, 'equipment-lab/data/catalog.json'), 'utf8'));
// Only the card image splash.ts shows for each entry; stand-ins and retired captures stay as they are.
const shown = new Set([...(await readFile(resolve(root, 'apps/equipment-lab/src/splash.ts'), 'utf8')).matchAll(/\b[A-Z]\d\d: '([a-z0-9-]+\.jpg)'/g)].map(match => match[1]));
const native = new Set(catalog.entries.filter(row => row.representation.kind === 'glb').map(row => row.inventoryId)), only = process.argv.slice(2);
let count = 0;
for (const image of manifest.images) {
  if (image.inventoryIds.length !== 1 || !shown.has(image.file) || !native.has(image.inventoryIds[0]) || only.length && !only.includes(image.inventoryIds[0])) continue;
  const id = image.inventoryIds[0], url = await page.evaluate(id => window.capture(id), id), bytes = Buffer.from(url.split(',')[1], 'base64');
  await writeFile(join(previews, image.file), bytes);
  Object.assign(image, { source: `Rendered by scripts/equipment_lab_previews.mjs on the inspector stage (apps/equipment-lab/src/stage.ts) from the view the inspector opens on; only a shared rig marks its row, as the inspector does; 800 x 500 JPEG`, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') });
  count++; console.log(id, image.file, bytes.length);
}
await writeFile(join(previews, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
await browser.close(); server.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log(`${count} previews rendered`);
