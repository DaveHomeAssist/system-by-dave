// Six simulated projectors, the engine and the panel, with no other package. Run:
//   node server.js        then open http://127.0.0.1:8090/
// It listens on this computer only. A venue app adds its own sign-in, storage and network rules.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProjectorEngine } from '../../src/index.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), PANEL = path.resolve(HERE, '../../src/panel');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const PAGES = { '/': 'index.html', '/app.js': 'app.js', '/app.css': 'app.css' };

export const zones = [
  { id: '1', label: 'Left wall', color: '#f2a33a' }, { id: '2', label: 'Center wall', color: '#5ec8d8' }, { id: '3', label: 'Right wall', color: '#b99cf0' },
  { id: '4', label: 'Floor', color: '#8fcf6a' }, { id: '5', label: 'Lobby', color: '#f08fa8' }, { id: '6', label: 'Courtyard', color: '#d9c94e' },
];
const rig = zones.map((zone, i) => ({ slot: `P${i + 1}`, label: zone.label, model: 'Simulated projector', lane: zone.id, driver: 'simulator', ip: 'sim', inputs: { 31: 'HDMI 1', 32: 'HDMI 2' } }));

async function readBody(req) {
  let text = '';
  for await (const chunk of req) { text += chunk; if (text.length > 65536) throw Object.assign(new Error('request too large'), { status: 413 }); }
  try { return JSON.parse(text) || {}; } catch { throw Object.assign(new Error('invalid JSON'), { status: 400 }); }
}

export async function startExample({ port = 8090, pollMs = 1000 } = {}) {
  const engine = createProjectorEngine({ projectors: () => rig, zones, pollMs });
  const server = http.createServer(async (req, res) => {
    const json = (status, body) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
    try {
      const { pathname } = new URL(req.url, 'http://localhost');
      if (req.method === 'POST') {
        // Only this app's own pages may send a command.
        if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) return json(403, { error: 'use the app itself for this request' });
        const body = await readBody(req);
        if (pathname === '/command') return json(200, await engine.request({ slot: body.slot, cmd: body.cmd, arg: body.arg, confirm: body.confirm, expectedTargets: body.expectedTargets }));
        if (pathname === '/lock') return json(200, engine.setLock(body.lock === true));
        return json(404, { error: 'not found' });
      }
      if (pathname === '/state') return json(200, { ...engine.view(), relay: { pollIntervalMs: pollMs } });
      const panel = /^\/src\/panel\/([a-z-]+\.(?:js|css))$/.exec(pathname)?.[1];
      const file = panel ? path.join(PANEL, panel) : PAGES[pathname] && path.join(HERE, PAGES[pathname]);
      const bytes = file && await fs.readFile(file).catch(() => null);
      if (!bytes) return json(404, { error: 'not found' });
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)], 'cache-control': 'no-store' });
      res.end(bytes);
    } catch (error) { json(error.status || 500, { error: error.message }); }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
  engine.start();
  return { url: `http://127.0.0.1:${server.address().port}/`, engine,
    close() { engine.close(); server.closeAllConnections?.(); return new Promise(resolve => server.close(resolve)); } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const app = await startExample({ port: Number(process.env.PORT || 8090) });
  console.log(`Six-projector example (simulator): ${app.url}`);
}
