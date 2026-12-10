// Headless frame renderer for the Follow the Picture film.
// node render.cjs --crop desktop --scale 2 --fps 30 --out frames/desktop [--from 0 --to N] [--times 1,5,13] [--html stage.html] [--captions]
const { chromium } = require('playwright');
const { createServer } = require('node:http');
const { readFile, writeFile, mkdir } = require('node:fs/promises');
const { extname, resolve, sep } = require('node:path');
const arg = (name, fallback) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : fallback; };
const crop = arg('crop', 'desktop');
const scale = arg('scale', '1');
const feedScale = arg('feed-scale', scale);
const fps = Number(arg('fps', '24'));
const out = resolve(arg('out', `frames/${crop}`));
const html = arg('html', 'stage.html');
const captions = process.argv.includes('--captions') ? '1' : '0';
// Motion blur / DOF accumulation is on by default; --no-blur renders single pinhole frames.
const blur = !process.argv.includes('--no-blur');
const stats = [];
const root = __dirname;
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const server = createServer(async (req, res) => {
  const path = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
  try {
    if (!path.startsWith(root + sep)) throw new Error('scope');
    const data = await readFile(path);
    res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(data);
  } catch { res.writeHead(404).end(); }
});
(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  let browser;
  try {
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const page = await browser.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' || m.text().startsWith('THREE.')) errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${server.address().port}/${html}?crop=${crop}&scale=${scale}&feedScale=${feedScale}&captions=${captions}`);
    await page.waitForFunction(() => window.filmInfo, null, { timeout: 60000 }).catch(e => { throw new Error(errors.join('\n') || e.message); });
    const info = await page.evaluate(() => window.filmInfo);
    if (info.revision !== '184') throw new Error('Wrong three.js revision ' + info.revision);
    console.log(JSON.stringify({ crop, scale, fps, ...info, roomInstances: undefined, meshes: undefined }));
    await mkdir(out, { recursive: true });
    const total = Math.round(info.duration * fps);
    const list = arg('times') ? arg('times').split(',').map(Number).map(t => Math.round(t * fps)) :
      Array.from({ length: Number(arg('to', total)) - Number(arg('from', 0)) }, (_, i) => i + Number(arg('from', 0)));
    const t0 = Date.now();
    for (const [n, frame] of list.entries()) {
      const data = await page.evaluate(([time, fps, blur]) => {
        const info = blur && window.filmFrameBlurred ? window.filmFrameBlurred(time, fps) : (window.filmFrame(time), null);
        if (info) window.lastBlur = info;
        const url = document.querySelector('#film').toDataURL('image/png');
        return url.slice(url.indexOf(',') + 1);
      }, [frame / fps, fps, blur]);
      if (blur) stats.push(await page.evaluate(() => window.lastBlur));
      await writeFile(resolve(out, `frame-${String(frame).padStart(4, '0')}.png`), Buffer.from(data, 'base64'));
      if (process.env.BLUR_LOG && stats.length) console.log(JSON.stringify(stats[stats.length - 1]));
      if (n % 60 === 0) console.log(`${crop} ${n + 1}/${list.length} ${((Date.now() - t0) / (n + 1)).toFixed(0)} ms/frame`);
    }
    if (errors.length) throw new Error(errors.join('\n'));
    await writeFile(resolve(out, `render-${list[0]}.json`), JSON.stringify({ info, crop, scale, fps, blur, frames: list.length, samples: stats }, null, 2));
    await writeFile(resolve(out, 'render.json'), JSON.stringify({ info, crop, scale, fps, blur, frames: list.length }, null, 2));
    console.log(`Rendered ${list.length} ${crop} frames, no browser errors`);
  } finally { await browser?.close(); server.closeAllConnections(); server.close(); }
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
