// projctl relay: HTTP + WebSocket API, status polling, presets, OSC/TCP cue input.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { createHash, timingSafeEqual, randomBytes } from 'node:crypto';
import { openStore, simRig } from './store.js';
import { makeDriver } from './drivers/index.js';
import { createProjectorEngine, targetIdentity } from './control/engine.js';
import { PATTERNS, pictureSchema } from './drivers/panasonic.js';
import { pjlinkSearch } from './drivers/pjlink.js';
import { POWER } from './drivers/base.js';
import { projectorDisplayInfo, createHostDisplayReader } from './display-info.js';
import { startOsc, startTcpLines } from './osc.js';
import { LANES } from '../public/lanes.js';
import { RELEASE } from '../public/release.js';
import { readStagePlot } from './stage-plot.js';
import { readVenue, readVenueAsset } from './venue-model.js';
import { throwlineAsset, withThrowlineImports } from './throwline-assets.js';
import { createPowerSchedules, scheduledPowerGuard } from './power-schedules.js';
import { createHealthReports, readHealthConfig, createNotionPublisher, notionTokenReader, ratedAmbientC, isLit } from './health-reports.js';
import { createThermalMonitor, thermalThresholds, plausibleAirC, thermalCsv, RETENTION_MS } from './thermal.js';
import { readJsonBody, proxyPolicy, createLoginThrottle, applyServerLimits, browserRequestAllowed, LOGIN_BODY_BYTES } from './http-security.js';
import { readSoftwareChecks } from './software-checks.js';
import { readCrewLinks } from './crew-links.js';
import { createShowRoutes } from './show-routes.js';
import { createMacStatus, projectorSummary, statusToken, bearerToken, tokenMatches, STATUS_ROUTES, REPORT_MAX_BYTES, STALE_AFTER_MS } from './mac-status.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const OSC_PORT = Number(process.env.OSC_PORT || 9000);
const TCP_PORT = Number(process.env.TCP_PORT || 9001);
const POLL_MS = Number(process.env.POLL_MS || 5000);
const SIM = process.env.SIM === '1';
const readHostDisplays = createHostDisplayReader({ sim: SIM });
const STARTED_AT = new Date().toISOString();
// ---- Login (optional). Set PJ_PASSCODE to require it: needed before exposing the relay beyond the LAN.
const PASSCODE = (process.env.PROJCTL_PASSWORD || process.env.PJ_PASSCODE || '').trim();
const SESSION_SECRET = randomBytes(32).toString('hex'); // sessions end when the relay restarts
const SESSION = createHash('sha256').update(`pj:${SESSION_SECRET}:${PASSCODE}`).digest('hex');
const loginThrottle = createLoginThrottle(); // bounded per-client backoff; active lockouts survive eviction
const proxy = proxyPolicy(); // PROJCTL_TRUSTED_PROXIES (default loopback); invalid values stop startup
// Show Mac status reports (docs/mac-status.md). PROJCTL_STATUS_TOKEN is a write-only credential for the show Macs: it
// opens POST /api/mac-status and the read-only projector summary, and nothing else. A bad token never stops the relay.
let STATUS_TOKEN = '';
try { STATUS_TOKEN = statusToken(); } catch (error) { console.error(`[projctl] ${error.message}; status reports then need the normal sign-in`); }
const statusThrottle = createLoginThrottle(); // wrong status tokens back off per client, apart from passcode logins
const macStatus = createMacStatus({ staleAfterMs: Math.max(1000, Number(process.env.PROJCTL_MAC_STALE_MS) || STALE_AFTER_MS), simulation: SIM });
function cookies(req) { return Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((kv) => kv[0]).map(([k, ...v]) => [k, v.join('=')])); }
// The public workspace embeds this controller in a cross-site frame, where browsers never send
// the SameSite=Strict login cookie. Login therefore also sets a partitioned copy (CHIPS): the
// browser keeps it separate per top-level site and only returns it inside that site's frames.
// It is accepted only for the controller's own same-origin requests and for page loads into a
// frame, never for cross-site API calls or WebSockets, so other sites cannot drive the relay.
const EMBED_COOKIE = 'pj_embed';
const SESSION_MAX_AGE = 60 * 60 * 24 * 90;
const TRUSTED_PARENTS = ['https://wst.housevideo.app', 'https://wst-frozen.davein4k.chatgpt.site'];
const FRAME_ANCESTORS = `frame-ancestors 'self' ${TRUSTED_PARENTS.join(' ')}`;
function sessionMatches(c) { const want = Buffer.from(SESSION), got = Buffer.from(String(c || '')); return got.length === want.length && timingSafeEqual(got, want); }
function ownOrigin(req) { return `${proxy.isHttps(req) ? 'https' : 'http'}://${req.headers.host}`; }
function embedRequestOk(req, pathname) {
  if (req.headers.origin) return req.headers.origin === ownOrigin(req); // fetch POST/CORS and WebSocket handshakes
  if (req.headers['sec-fetch-site'] === 'same-origin') return true; // the controller's own pages, assets and GETs
  return req.method === 'GET' && req.headers['sec-fetch-mode'] === 'navigate' && req.headers['sec-fetch-dest'] === 'iframe' && !pathname.startsWith('/api/');
}
function authed(req, pathname = new URL(req.url, 'http://x').pathname) {
  if (!PASSCODE) return true;
  const jar = cookies(req);
  if (sessionMatches(jar.pj)) return true;
  return sessionMatches(jar[EMBED_COOKIE]) && embedRequestOk(req, pathname);
}
function clientIp(req) { return proxy.clientAddress(req); }
function enforceLoginThrottle(ip, res) {
  const wait = loginThrottle.retryAfterMs(ip);
  if (!wait) return;
  const seconds = Math.ceil(wait / 1000);
  res.setHeader('retry-after', seconds);
  throw httpErr(429, `too many tries, wait ${seconds} s`);
}
const DATA = process.env.RIG || path.join(__dirname, '..', 'data', SIM ? 'rig.sim.json' : 'rig.json');
const STAGE_PLOT = process.env.STAGE_PLOT || path.join(path.dirname(DATA), 'stage-plot.json');
const showRoutes = createShowRoutes({ dataDir: path.dirname(DATA), appDir: path.join(__dirname, '..'), sim: SIM, relay: { projectors: () => rig.projectors, status: slot => engine.reading(slot), power: (slot, on, guard) => engine.command(slot, 'power', on ? 1 : 0, { source: 'run', guard }), refresh: slot => engine.refresh(slot), revision: p => engine.revision(p), locked: () => engine.locked, broadcast: message => broadcast(message), body: req => body(req), maxStatusAgeMs: Math.max(15000, POLL_MS * 3) } });
const VENUE_MODEL = process.env.VENUE_MODEL || path.join(path.dirname(DATA), 'venue');

const store = openStore(DATA, { allowCreate: SIM || !process.env.RIG });
if (SIM) simRig(store.rig);
const rig = store.rig;
let powerSchedules, health, stopping = false;
// A lit rig gets a final health report before exit; health.stop() is capped at a few seconds.
for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, async () => {
  if (stopping) return; stopping = true;
  engine.quiet();
  try { await health?.stop(); } catch { /* exit regardless */ }
  engine.close(); powerSchedules?.close(); store.close(); process.exit(0);
});

// ---- Control engine (./control, generated from apps/shared/projector-control) ----
// The engine owns polling, Show Lock, confirmations, guarded commands, readback, presets and cues.
// This file owns the rig file, the network, and what Projctl adds: health, temperature and schedules.
const engine = createProjectorEngine({
  projectors: () => rig.projectors, presets: () => rig.presets,
  zones: Object.entries(LANES).map(([id, lane]) => ({ id, label: lane.target })),
  initialLock: rig.lock, preferredInput: () => rig.preferredInput || 'HDMI',
  makeDriver, scan: () => SIM ? [] : pjlinkSearch(), secrets: [PASSCODE], pollMs: POLL_MS,
  onLock(lock) { rig.lock = lock; store.save(); },
  onEvent(event, { live }) { store.event(event); if (live) broadcast({ type: 'event', event: rig.events.at(-1) }); },
  onBusy: (slot, busy) => broadcast({ type: 'busy', slot, busy }),
  // Health readings start alongside the off command; the command itself is never held.
  onCommand({ slot, cmd, arg, source }) { if (cmd === 'power' && !arg) health?.powerOff(slot, source); },
  onStatus(slot, { reason, projector: p, status, identityChanged, visible }) {
    if (reason === 'attempt') {
      // Temperature history follows the physical target. Correcting a model or lane label keeps it; a new driver or address starts fresh.
      const target = JSON.stringify([p.driver, p.ip]);
      if (thermalTargets.has(slot) && thermalTargets.get(slot) !== target) { thermal.reset(slot); thermalReads.delete(slot); webDiagnostics.delete(slot); }
      thermalTargets.set(slot, target);
      if (identityChanged) webDiagnostics.delete(slot);
      if (visible) broadcastStatus(p);
    } else if (reason === 'offline') {
      health?.observe(slot, null);
      const { status: reading, inputPreference } = engine.projectorView(slot);
      broadcast({ type: 'status', slot, status: reading, thermal: thermalView(p), displayInfo: displayInfoFor(p), inputPreference });
    } else {
      if (reason === 'reading') { health?.observe(slot, status.power); sampleThermal(p, status); }
      broadcastStatus(p);
    }
  },
});
const { driverFor } = engine;
function displayInfoFor(p) { return projectorDisplayInfo(p, engine.reading(p.slot), driverFor(p).inputs ?? p.inputs); }

// ---- WebSocket broadcast ----
const clients = new Set();
function sendSnapshotMessage(client, data) {
  if (client.readyState !== 1) return;
  // Slow or broken clients reconnect for a fresh snapshot instead of retaining
  // an unbounded backlog of obsolete state in the relay process.
  if (client.bufferedAmount > 1024 * 1024) { client.terminate(); return; }
  client.send(data, error => { if (error) client.terminate(); });
}
function broadcast(msg) { const s = JSON.stringify(msg); for (const c of clients) sendSnapshotMessage(c, s); }
// Relay liveness is independent of potentially slow device polling.
setInterval(() => broadcast({ type: 'heartbeat', at: new Date().toISOString() }), 5000).unref();
function snapshot() {
  return {
    type: 'snapshot', show: rig.show, lock: engine.locked, simulation: SIM, preferredInput: rig.preferredInput || 'HDMI',
    relay: { startedAt: STARTED_AT, pollIntervalMs: POLL_MS, commandTargetBinding: 1, release: RELEASE },
    projectors: rig.projectors.map((p) => ({ ...engine.projectorView(p.slot), thermal: thermalView(p), webDiagnostics: webDiagnostics.get(p.slot) || null, displayInfo: displayInfoFor(p) })),
    presets: rig.presets, events: rig.events.slice(-200), powerSchedules: powerSchedules?.view(),
  };
}

function broadcastStatus(p) {
  const { status, commandFeedback, inputPreference, inputs, pictureSchema } = engine.projectorView(p.slot);
  broadcast({ type: 'status', slot: p.slot, status, commandFeedback, thermal: thermalView(p), webDiagnostics: webDiagnostics.get(p.slot) || null, displayInfo: displayInfoFor(p), inputPreference, inputs, pictureSchema });
}
// ---- Health reports (read-only readings; see docs/health-reports.md) ----
const healthConfig = readHealthConfig(path.join(path.dirname(DATA), 'health-reports.json'));
health = createHealthReports({
  dir: path.join(path.dirname(DATA), 'health-reports'),
  config: healthConfig,
  projectors: () => rig.projectors,
  status: (slot) => engine.status(slot),
  connection: (slot) => engine.connection(slot),
  events: () => rig.events,
  readTelemetry, // shared with the Thermal watch below, through the coordinated reader
  recentAir: (p) => thermal.latest(p.slot),
  describeError: (p, e) => engine.describeError(store.projector(p.slot) || p, e),
  publish: healthConfig.notion.databaseId ? createNotionPublisher({ databaseId: healthConfig.notion.databaseId, token: notionTokenReader({ keychain: !SIM }) }) : null,
  powerOnDelayMs: Number(process.env.PROJCTL_HEALTH_POWER_ON_DELAY_MS || 120000),
}).start();
console.log(`[health] reports ${healthConfig.enabled ? 'on' : 'off'}; Notion ${healthConfig.notion.databaseId ? 'database configured' : 'not configured'}${healthConfig.error ? `; ${healthConfig.error}` : ''}`);

// ---- Thermal watch (operator panel; README "Thermal watch") ----
// Air temperature between health reports: the same read-only driver query, at most once per
// THERMAL_SAMPLE_MS per projector and only while it is on, warming or cooling. It is never part
// of the 5-second status poll. Limits and the watch threshold are the health reports' own.
const THERMAL_SAMPLE_MS = Math.min(600000, Math.max(50, Number(process.env.PROJCTL_THERMAL_SAMPLE_MS) || 60000));
const THERMAL_READ_TIMEOUT_MS = 8000;
const thermalLevels = thermalThresholds(healthConfig.watchHeadroomC);
const thermal = createThermalMonitor({ thresholds: thermalLevels }); // in memory; a restart begins empty
const webDiagnostics = new Map();
const thermalTargets = new Map();  // slot -> driver and address behind the history
const thermalReads = new Map();    // slot -> { at, ok } for the latest finished temperature read
const thermalAttempts = new Map(); // slot -> when the latest read started
const limitFor = (p) => ratedAmbientC(p, healthConfig.ratedAmbientC);
const airSource = (p) => { const d = driverFor(p); return d.healthReadings ? (d.kind === 'pulse' ? 'ambient' : 'intake') : null; };
// `source` says what the driver can report (intake, ambient or nothing), so the page can tell
// "no reading yet" from "this driver does not report temperature".
function thermalView(p) {
  const read = thermalReads.get(p.slot);
  return { ...thermal.view(p.slot, limitFor(p)), source: p.ip ? airSource(p) : null, sampleMs: THERMAL_SAMPLE_MS,
    lastReadAt: read ? new Date(read.at).toISOString() : null, lastReadOk: read ? read.ok : null };
}
function recordThermal(p, readings) {
  if (readings?.webDiagnostics) webDiagnostics.set(p.slot, readings.webDiagnostics);
  const sensor = readings?.sensors?.find((s) => s.role === 'intake'), c = sensor?.c, at = Date.now(), ok = plausibleAirC(c);
  thermalReads.set(p.slot, { at, ok });
  if (ok) {
    const limitC = limitFor(p), kind = sensor.id === 'ambient' ? 'ambient' : 'intake';
    const r = thermal.observe(p.slot, { at, c, kind, limitC });
    if (r?.changed) {
      const where = typeof p.lane === 'string' && Object.hasOwn(LANES, p.lane) ? `${p.lane} · ${LANES[p.lane].target}` : p.slot;
      store.event({ source: 'thermal', slot: p.slot, command: `air ${r.level}`, result: r.level === 'ok' ? 'OK' : 'WARN', detail: `${where}: ${kind} air ${c} °C, ${r.headroomC} °C below the ${limitC} °C rated limit` });
      broadcast({ type: 'event', event: rig.events.at(-1) });
    }
  }
  broadcastStatus(p);
}
// One temperature reader per projector for health reports and the Thermal watch. It goes through
// the coordinated reader, so a read never overlaps that projector's status poll or another read,
// and every finished read reaches the watch, whoever asked for it.
function readTelemetry(p, options) {
  const current = store.projector(p.slot) || p;
  if (!driverFor(current).healthReadings) return null;
  const identity = targetIdentity(current);
  thermalAttempts.set(current.slot, Date.now());
  return engine.healthReadings(current, { ...options, onPartial: readings => {
    if (readings.webDiagnostics && targetIdentity(store.projector(current.slot) || {}) === identity) { webDiagnostics.set(current.slot, readings.webDiagnostics); broadcastStatus(current); }
    options?.onPartial?.(readings);
  } }).then(
    (readings) => { if (targetIdentity(store.projector(current.slot) || {}) !== identity) return readings; try { recordThermal(current, readings); } catch (e) { console.error('[thermal]', e.message); } return readings; },
    (error) => { thermalReads.set(current.slot, { at: Date.now(), ok: false }); throw error; });
}
// Called after each successful status poll; takes a sample only when one is due.
function sampleThermal(p, st) {
  if (!p.ip || !(isLit(st.power) || st.power === POWER.COOLING) || engine.isBusy(p.slot) || !airSource(p)) return;
  if (Date.now() - (thermalAttempts.get(p.slot) ?? -Infinity) < THERMAL_SAMPLE_MS) return;
  const controller = new AbortController();
  const deadline = setTimeout(() => controller.abort(Object.assign(new Error('temperature read timed out'), { code: 'POLL_TIMEOUT' })), THERMAL_READ_TIMEOUT_MS);
  deadline.unref?.();
  Promise.resolve().then(() => readTelemetry(p, { signal: controller.signal })).catch(() => {}).finally(() => clearTimeout(deadline));
}
function thermalReport(minutes, points) {
  return {
    at: new Date().toISOString(), windowMinutes: minutes, retentionMinutes: RETENTION_MS / 60000, thresholds: thermalLevels, sampleMs: THERMAL_SAMPLE_MS,
    projectors: rig.projectors.map((p) => ({ slot: p.slot, lane: p.lane || null, ...thermalView(p), series: thermal.series(p.slot, { windowMs: minutes * 60000, maxPoints: points }) })),
  };
}

engine.start();
// Saved addresses remain authoritative. Rediscovery is an explicit operator action.

// Scheduling has separate private persistence and never replays missed occurrences.
try {
  powerSchedules = createPowerSchedules({
    file: path.join(path.dirname(DATA), 'power-schedules.json'),
    targets: () => rig.projectors.map(p => ({ slot: p.slot, assigned: !!p.ip && Object.hasOwn(LANES, p.lane || ''), identity: createHash('sha256').update(targetIdentity(p) + '|' + (p.lane || '')).digest('hex') })),
    guard: (slot, action) => {
      const p = store.projector(slot), st = engine.status(slot), connection = engine.connection(slot);
      return scheduledPowerGuard({ assigned: !!p?.ip && Object.hasOwn(LANES, p?.lane || ''), online: !!st?.online && connection?.state === 'online', lastReplyAt: connection?.lastSuccessAt, busy: engine.isBusy(slot), lock: engine.locked, power: st?.power }, action, Date.now(), engine.maxStatusAgeMs);
    },
    dispatch: async (slot, action, guard) => {
      try { return await engine.command(slot, 'power', action === 'on', { source: 'schedule', guard }); }
      catch (error) { throw Object.assign(new Error(engine.describeError(store.projector(slot) || {}, error)), { scheduleSkip: !!error.scheduleSkip }); }
    },
    changed: schedules => broadcast({ type: 'powerSchedules', schedules }),
  });
  powerSchedules.start();
} catch {
  const unavailable = { engine: { state: 'unavailable', reason: 'Saved power schedules are unreadable. Restore a valid power-schedules.json; controller access is still available.' }, timeZone: 'America/New_York', schedules: [], audit: [] };
  const blocked = () => { throw httpErr(503, unavailable.engine.reason); };
  powerSchedules = { view: () => unavailable, save: blocked, enable: blocked, remove: blocked, close() {} };
  console.error('[schedules] Saved power schedules unavailable; scheduling disabled, controller remains available.');
}

function savePreset(name) {
  const perSlot = engine.capture();
  const existing = rig.presets.find((x) => x.name === name);
  if (existing) { existing.perSlot = perSlot; existing.createdAt = new Date().toISOString(); }
  else rig.presets.push({ name, createdAt: new Date().toISOString(), perSlot });
  store.save(); store.event({ source: 'ui', slot: '*', command: `preset save ${name}`, result: 'OK' });
  broadcast(snapshot());
}

// ---- OSC / TCP cue input: /proj/<slot>/<power|shutter|input> <arg>, /proj/preset/<name>, /proj/all/<power|shutter> <arg>
startOsc({ port: OSC_PORT, onMessage: engine.cue });
startTcpLines({ port: TCP_PORT, onMessage: engine.cue });

// ---- HTTP ----
function httpErr(status, message) { return Object.assign(new Error(message), { status }); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const PUB = path.join(__dirname, '..', 'public');
function body(req) { return readJsonBody(req); } // 64 KiB JSON object, 10 s to arrive
function confirmTokenFor(_name, token) { return typeof token === 'string' && token.length <= 256 ? token : ''; }
function json(res, code, obj) { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(JSON.stringify(obj)); }
// A read error ends this response instead of surfacing as an uncaught stream error.
function sendFile(res, file, type) {
  const stream = fs.createReadStream(file);
  stream.once('open', () => { res.writeHead(200, { 'content-type': type }); stream.pipe(res); });
  stream.once('error', () => { if (res.headersSent) res.destroy(); else { res.writeHead(500); res.end('read error'); } });
}

const server = http.createServer(async (req, res) => {
  try {
    let url;
    try { url = new URL(req.url, 'http://x'); } catch { throw httpErr(400, 'invalid request URL'); }
    res.setHeader('cache-control', 'no-store');
    if (url.pathname === '/api/health' && req.method === 'GET') return json(res, 200, { ok: true, service: 'projctl', simulation: SIM, uptimeSeconds: Math.floor(process.uptime()), release: RELEASE });
    if (url.pathname.startsWith('/api/') && !browserRequestAllowed(req, proxy)) throw httpErr(403, 'use the controller origin for this request');
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET,POST' }); return res.end(); }
    if (url.pathname === '/api/login' && req.method === 'POST') {
      if (!PASSCODE) return json(res, 200, { ok: true, open: true });
      const ip = clientIp(req);
      enforceLoginThrottle(ip, res);
      const { code } = await readJsonBody(req, { maxBytes: LOGIN_BODY_BYTES });
      // A parallel attempt may have failed while this body was arriving; check again before comparing.
      enforceLoginThrottle(ip, res);
      const a = Buffer.from(String(code || '')), b = Buffer.from(PASSCODE);
      if (a.length !== b.length || !timingSafeEqual(a, b)) { loginThrottle.fail(ip); store.event({ source: 'ui', slot: '*', command: 'login', result: 'ERR', detail: `wrong passcode from ${ip}` }); throw httpErr(401, 'wrong passcode'); }
      loginThrottle.succeed(ip); store.event({ source: 'ui', slot: '*', command: 'login', result: 'OK', detail: ip });
      const secure = proxy.isHttps(req) ? '; Secure' : '';
      res.writeHead(200, { 'content-type': 'application/json', 'set-cookie': [
        `pj=${SESSION}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MAX_AGE}${secure}`,
        `${EMBED_COOKIE}=${SESSION}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${SESSION_MAX_AGE}`,
      ] }); return res.end(JSON.stringify({ ok: true }));
    }
    if (url.pathname === '/api/logout' && req.method === 'POST') { res.writeHead(200, { 'content-type': 'application/json', 'set-cookie': ['pj=; Path=/; HttpOnly; Max-Age=0', `${EMBED_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`] }); return res.end('{"ok":true}'); }
    let viaStatusToken = false;
    if (STATUS_TOKEN && STATUS_ROUTES.has(`${req.method} ${url.pathname}`) && bearerToken(req)) {
      const ip = clientIp(req), wait = statusThrottle.retryAfterMs(ip);
      if (wait) { res.setHeader('retry-after', Math.ceil(wait / 1000)); throw httpErr(429, `too many tries, wait ${Math.ceil(wait / 1000)} s`); }
      if (tokenMatches(bearerToken(req), STATUS_TOKEN)) { statusThrottle.succeed(ip); viaStatusToken = true; } else statusThrottle.fail(ip);
    }
    if (url.pathname === '/login.html' || url.pathname === '/login.js' || url.pathname.startsWith('/avd/') || url.pathname === '/app.css' || url.pathname === '/frozen-theme.js' || url.pathname === '/frozen-theme.css' || url.pathname === '/frozen-favicon.js' || url.pathname === '/frozen-favicon.css' || url.pathname === '/frozen-zone-nav.js' || url.pathname === '/frozen-zone-nav.css' || url.pathname.startsWith('/favicons/')) { /* public assets */ }
    else if (!viaStatusToken && !authed(req)) {
      if (url.pathname.startsWith('/api/')) throw httpErr(401, 'login required');
      const next = url.pathname + url.search;
      res.writeHead(302, { location: next === '/' ? '/login.html' : `/login.html?next=${encodeURIComponent(next)}` }); return res.end();
    }
    if (url.pathname === '/api/state') return json(res, 200, snapshot());
    if (url.pathname === '/api/power-schedules' && req.method === 'GET') return json(res, 200, powerSchedules.view());
    if (url.pathname === '/api/power-schedules/save' && req.method === 'POST') return json(res, 200, powerSchedules.save(await body(req)));
    if (url.pathname === '/api/power-schedules/enable' && req.method === 'POST') { const { id, enabled } = await body(req); return json(res, 200, powerSchedules.enable(id, enabled)); }
    if (url.pathname === '/api/power-schedules/delete' && req.method === 'POST') { const { id } = await body(req); return json(res, 200, powerSchedules.remove(id)); }
    // Show Mac status: a report is only stored, never acted on. The page reads the latest ones; a Mac reads the projector summary.
    if (url.pathname === '/api/mac-status' && req.method === 'POST') return json(res, 200, macStatus.accept(await readJsonBody(req, { maxBytes: REPORT_MAX_BYTES })));
    if (url.pathname === '/api/mac-status' && req.method === 'GET') return json(res, 200, macStatus.view());
    if (url.pathname === '/api/mac-status/projectors' && req.method === 'GET') return json(res, 200, projectorSummary({ projectors: () => rig.projectors, status: slot => engine.reading(slot), maxStatusAgeMs: engine.maxStatusAgeMs }));
    if (url.pathname === '/api/health-reports' && req.method === 'GET') return json(res, 200, health.view());
    if (url.pathname === '/api/software-checks' && req.method === 'GET') return json(res, 200, await readSoftwareChecks(path.join(path.dirname(DATA), 'software-checks.json'), path.join(__dirname, '../DELIVERY.json'), RELEASE));
    if (url.pathname === '/api/crew-links' && req.method === 'GET') return json(res, 200, await readCrewLinks(path.join(path.dirname(DATA), 'crew-links.json')));
    if (await showRoutes(req, res, url, json)) return; // cue feed, host checks and documents for the role pages (read only)
    if (url.pathname === '/api/health-reports/run' && req.method === 'POST') return json(res, 200, { report: await health.run(), ...health.view() });
    if (url.pathname === '/api/thermal' && req.method === 'GET') {
      const minutes = Math.min(RETENTION_MS / 60000, Math.max(1, Number(url.searchParams.get('minutes')) || 30));
      const points = Math.min(600, Math.max(20, Number(url.searchParams.get('points')) || 180));
      return json(res, 200, thermalReport(minutes, points));
    }
    if (url.pathname === '/api/thermal.csv' && req.method === 'GET') {
      const meta = (slot) => { const p = store.projector(slot); return p ? { lane: p.lane || '', model: p.model || p.label || '', limitC: limitFor(p) } : {}; };
      res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="projctl-air-temperature.csv"' });
      return res.end(thermalCsv(thermal.rows(), meta));
    }

    if (url.pathname === '/api/display-info' && req.method === 'GET') {
      const p = store.projector(url.searchParams.get('slot'));
      if (!p) throw httpErr(404, 'no slot');
      return json(res, 200, displayInfoFor(p));
    }
    if (url.pathname === '/api/host-displays' && req.method === 'GET') return json(res, 200, await readHostDisplays());
    if (url.pathname === '/api/preferred-input' && req.method === 'POST') {
      const { input } = await body(req);
      if (input !== 'HDMI') throw httpErr(400, 'The supported default input is HDMI.');
      rig.preferredInput = input; store.save(); broadcast(snapshot());
      return json(res, 200, { preferredInput: input });
    }
    if (url.pathname === '/api/schema') return json(res, 200, { patterns: PATTERNS, picture: pictureSchema() });
    if (url.pathname === '/api/stage-plot' && req.method === 'GET') return json(res, 200, { plot: await readStagePlot(STAGE_PLOT) });
    if ((url.pathname === '/api/venue-model' || url.pathname.startsWith('/api/venue-model/')) && req.method === 'GET') {
      res.setHeader('cache-control', 'no-store');
      if (url.pathname === '/api/venue-model') return json(res, 200, { venue: await readVenue(VENUE_MODEL) });
      const asset = await readVenueAsset(VENUE_MODEL, url.pathname.slice('/api/venue-model/'.length));
      if (!asset) throw httpErr(404, 'No building asset');
      res.writeHead(200, { 'content-type': asset.type, 'content-length': asset.bytes.length });
      return res.end(asset.bytes);
    }
    if (url.pathname === '/api/picture' && req.method === 'GET') {
      const slot = url.searchParams.get('slot'); if (!store.projector(slot)) throw httpErr(404, 'no slot');
      return json(res, 200, await engine.picture(slot));
    }
    if (url.pathname === '/api/command' && req.method === 'POST') {
      const { slot, cmd, arg, confirm, expectedTargets } = await body(req);
      if (slot === 'all' && req.headers.origin && !expectedTargets) throw httpErr(409, 'Reload the controller before sending a group command.');
      return json(res, 200, await engine.request({ slot, cmd, arg, confirm, expectedTargets }));
    }
    if (url.pathname === '/api/preset/save' && req.method === 'POST') { const { name } = await body(req); if (!name) throw httpErr(400, 'name required'); savePreset(name); return json(res, 200, { ok: true }); }
    if (url.pathname === '/api/preset/recall' && req.method === 'POST') { const { name, confirmLens } = await body(req); return json(res, 200, await engine.recallPreset(name, { confirm: confirmTokenFor(name, confirmLens) })); }
    if (url.pathname === '/api/preset/delete' && req.method === 'POST') { const { name } = await body(req); rig.presets = rig.presets.filter((x) => x.name !== name); store.save(); broadcast(snapshot()); return json(res, 200, { ok: true }); }
    if (url.pathname === '/api/lock' && req.method === 'POST') { const { lock } = await body(req); const reply = engine.setLock(lock); broadcast(snapshot()); return json(res, 200, reply); }
    if (url.pathname === '/api/projector' && req.method === 'POST') {
      const upd = await body(req); const p = store.projector(upd.slot); if (!p) throw httpErr(404, 'no slot');
      for (const k of ['reverseH', 'reverseV']) {
        if (k in upd && typeof upd[k] !== 'boolean') throw httpErr(400, `${k} must be true or false`);
      }
      if ('lane' in upd) {
        if (typeof upd.lane !== 'string' || (upd.lane !== '' && !Object.hasOwn(LANES, upd.lane))) throw httpErr(400, 'Unknown drawing lane');
        if (upd.lane && rig.projectors.some((other) => other.slot !== p.slot && other.lane === upd.lane)) throw httpErr(409, 'Drawing lane already assigned. Clear its current assignment first.');
      }
      for (const k of ['lane', 'label', 'make', 'model', 'owner', 'driver', 'mac', 'ip', 'notes', 'user', 'password', 'inputs', 'reverseH', 'reverseV']) if (k in upd) p[k] = upd[k];
      store.save(); store.event({ source: 'ui', slot: p.slot, command: 'edit', result: 'OK' }); engine.retarget(p.slot); broadcast(snapshot()); return json(res, 200, { ok: true });
    }
    if (url.pathname === '/api/discover' && req.method === 'POST') { const found = await engine.discover(); if (found.updates.length) { store.save(); broadcast(snapshot()); } return json(res, 200, found); }
    if (url.pathname === '/api/sim' && req.method === 'POST' && SIM) { // test hook: toggle offline or set an out-of-position reported lens readback
      const { slot, offline, lens, temps } = await body(req); const d = driverFor(store.projector(slot)); if (offline !== undefined) d._state.flaky = !!offline; if (temps && typeof temps === 'object') d._state.temps = { intake: 24, qtm1: 36, qtm2: 31, ...d._state.temps, ...temps }; if (lens) Object.assign(d._state.lens, lens); if (lens?._pollFocus != null) d._state.pollFocus = lens._pollFocus; return json(res, 200, { ok: true });
    }
    // static
    if (url.pathname.startsWith('/ProjectorThrow/')) {
      const asset = throwlineAsset(url.pathname);
      if (!asset) { res.writeHead(404); return res.end('not found'); }
      return sendFile(res, asset, 'application/javascript');
    }
    let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
    let fp = path.join(PUB, path.normalize(filePath));
    if (!fp.startsWith(PUB) || !fs.existsSync(fp)) { res.writeHead(404); return res.end('not found'); }
    // A folder serves its index.html (the Frozen Monitor lives at /monitor/). Reading a folder as a
    // file used to throw outside this handler and stop the relay.
    if (fs.statSync(fp).isDirectory()) {
      const folder = '/' + path.relative(PUB, fp).split(path.sep).filter(Boolean).map(encodeURIComponent).join('/');
      if (!url.pathname.endsWith('/')) { res.writeHead(301, { location: (folder === '/' ? '' : folder) + '/' }); return res.end(); }
      fp = path.join(fp, 'index.html');
      if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) { res.writeHead(404); return res.end('not found'); }
    }
    if (path.extname(fp) === '.html') res.setHeader('content-security-policy', FRAME_ANCESTORS);
    if (fp === path.join(PUB, 'index.html')) {
      const html = withThrowlineImports(fs.readFileSync(fp, 'utf8'));
      res.writeHead(200, { 'content-type': MIME['.html'] });
      return res.end(html);
    }
    sendFile(res, fp, MIME[path.extname(fp)] || 'application/octet-stream');
  } catch (e) { if (e.closeConnection) res.setHeader('connection', 'close'); json(res, e.status || 500, { error: e.message }); }
});
applyServerLimits(server);

// Browsers never send messages on this socket; keep any inbound frame small.
const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });
server.on('upgrade', (req, sock, head) => {
  const reject = (code, reason) => sock.end(`HTTP/1.1 ${code} ${reason}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  sock.on('error', () => sock.destroy());
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { return reject(400, 'Bad Request'); }
  if (url.pathname !== '/ws' || !authed(req)) return reject(401, 'Unauthorized');
  if (!browserRequestAllowed(req, proxy)) return reject(403, 'Forbidden');
  wss.handleUpgrade(req, sock, head, (ws) => wss.emit('connection', ws, req));
});
wss.on('connection', (ws) => {
  ws.on('error', () => ws.terminate());
  ws.on('close', () => clients.delete(ws));
  clients.add(ws);
  sendSnapshotMessage(ws, JSON.stringify(snapshot()));
});

server.listen(PORT, () => console.log(`[projctl] ${SIM ? 'SIMULATOR ' : ''}http://0.0.0.0:${server.address().port}  rig=${DATA}  login=${PASSCODE ? 'passcode' : 'open (LAN only)'}  mac-status=${STATUS_TOKEN ? 'token' : 'sign-in only'}`));
