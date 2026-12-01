// projctl relay: HTTP + WebSocket API, status polling, presets, OSC/TCP cue input.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { createHash, timingSafeEqual, randomBytes } from 'node:crypto';
import { openStore, simRig } from './store.js';
import { makeDriver } from './drivers/index.js';
import { PATTERNS, pictureSchema } from './drivers/panasonic.js';
import { pjlinkSearch } from './drivers/pjlink.js';
import { emptyStatus, POWER } from './drivers/base.js';
import { projectorDisplayInfo, createHostDisplayReader } from './display-info.js';
import { hasLens, lensSummary, lensPositionMatch, lensMotorState, LENS_AXES } from './preset-lens.js';
import { startOsc, startTcpLines } from './osc.js';
import { LANES } from '../public/lanes.js';
import { RELEASE } from '../public/release.js';
import { confirmations } from './confirmations.js';
import { createCommandBinding } from './command-binding.js';
import { readStagePlot } from './stage-plot.js';
import { readVenue, readVenueAsset } from './venue-model.js';
import { throwlineAsset, withThrowlineImports } from './throwline-assets.js';
import { resolveInputPreference } from './input-preference.js';
import { createPowerSchedules, scheduledPowerGuard } from './power-schedules.js';
import { createPoller, pollIdentity } from './polling.js';
import { createCommandFeedback } from './command-feedback.js';
import { createTelemetryReader } from './telemetry-reader.js';
import { createHealthReports, readHealthConfig, createNotionPublisher, notionTokenReader, ratedAmbientC, isLit } from './health-reports.js';
import { createThermalMonitor, thermalThresholds, plausibleAirC, thermalCsv, RETENTION_MS } from './thermal.js';
import { createManualDiscovery } from './discovery.js';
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
const commandBinding = createCommandBinding();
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
const showRoutes = createShowRoutes({ dataDir: path.dirname(DATA), appDir: path.join(__dirname, '..'), sim: SIM, relay: { projectors: () => rig.projectors, status: slot => ({ ...status.get(slot), connection: connections.get(slot) }), power: (slot, on, guard) => command(slot, 'power', on ? 1 : 0, 'run', guard), refresh: slot => poller.refresh(slot), revision: p => commandBinding.revision(p), locked: () => rig.lock, broadcast: message => broadcast(message), body: req => body(req), maxStatusAgeMs: Math.max(15000, POLL_MS * 3) } });
const VENUE_MODEL = process.env.VENUE_MODEL || path.join(path.dirname(DATA), 'venue');

const store = openStore(DATA, { allowCreate: SIM || !process.env.RIG });
if (SIM) simRig(store.rig);
const rig = store.rig;
let powerSchedules, poller, feedback, health, stopping = false;
// A lit rig gets a final health report before exit; health.stop() is capped at a few seconds.
for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, async () => {
  if (stopping) return; stopping = true;
  feedback?.close();
  try { await health?.stop(); } catch { /* exit regardless */ }
  poller?.close(); powerSchedules?.close(); store.close(); process.exit(0);
});

const drivers = new Map();   // slot -> driver
const status = new Map();    // slot -> status
const busy = new Map();
const connections = new Map();
for (const p of rig.projectors) {
  status.set(p.slot, emptyStatus());
  connections.set(p.slot, { state: p.ip ? 'checking' : 'unassigned', lastAttemptAt: null, lastSuccessAt: null, lastFailureAt: null, error: null, consecutiveFailures: 0, nextRetryAt: null, retryDelayMs: 0 });
}
function connectionError(p, error) {
  let message = String(error?.message || error);
  for (const secret of [p.password, PASSCODE]) if (secret) message = message.split(secret).join('[redacted]');
  return message.slice(0, 240);
}

function driverFor(p) {
  const key = JSON.stringify([p.slot, p.driver, p.ip, p.user, p.password, p.model]);
  let d = drivers.get(p.slot);
  if (!d || d._key !== key) { d?.close?.(); d = makeDriver(p); d._key = key; drivers.set(p.slot, d); }
  return d;
}

function displayInfoFor(p, current = status.get(p.slot)) { return projectorDisplayInfo(p, { ...current, connection: connections.get(p.slot) }, driverFor(p).inputs ?? p.inputs); }

function inputPreferenceFor(p) { return resolveInputPreference(driverFor(p).inputs ?? p.inputs, rig.preferredInput || 'HDMI'); }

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
    type: 'snapshot', show: rig.show, lock: rig.lock, simulation: SIM, preferredInput: rig.preferredInput || 'HDMI',
    relay: { startedAt: STARTED_AT, pollIntervalMs: POLL_MS, commandTargetBinding: 1, release: RELEASE },
    projectors: rig.projectors.map((p) => {
      const d = driverFor(p);
      return { ...p, password: undefined, controlRevision: commandBinding.revision(p), status: { ...status.get(p.slot), connection: connections.get(p.slot) }, busy: busy.get(p.slot) || null, thermal: thermalView(p), webDiagnostics: webDiagnostics.get(p.slot) || null, commandFeedback: feedback?.get(p.slot) || null,
        inputs: d.inputs ?? p.inputs, displayInfo: displayInfoFor(p), inputPreference: inputPreferenceFor(p), patterns: p.ip ? (d.patterns || null) : null,
        pictureSchema: d.pictureSchema ?? (d.getPicture ? pictureSchema() : {}),
        capabilities: { lens: !!d.lensJog?.axes.length, lensJog: d.lensJog, picture: !!d.getPicture, lensRecall: !!d.recallLens } };
    }),
    presets: rig.presets, events: rig.events.slice(-200), powerSchedules: powerSchedules?.view(),
  };
}

// ---- Polling ----
const telemetry = createTelemetryReader();
function poll(p) {
  return poller.poll(p.slot);
}
poller = createPoller({
  target: (slot) => store.projector(slot),
  intervalMs: POLL_MS,
  timeoutMs: 10000,
  maxRetryMs: Math.max(POLL_MS, 15000),
  coordinate: (p, read, options) => telemetry.poll(p.slot, read, options),
  read: (p, options) => p.ip ? driverFor(p).getStatus(options) : null,
  started(p, { identityChanged, at }) {
    // Temperature history follows the physical target. Correcting a model or lane label keeps it; a new driver or address starts fresh.
    const target = JSON.stringify([p.driver, p.ip]);
    if (thermalTargets.has(p.slot) && thermalTargets.get(p.slot) !== target) { thermal.reset(p.slot); thermalReads.delete(p.slot); webDiagnostics.delete(p.slot); }
    thermalTargets.set(p.slot, target);
    if (identityChanged) {
      webDiagnostics.delete(p.slot);
      status.set(p.slot, emptyStatus());
      connections.set(p.slot, { state: 'checking', lastSuccessAt: null, lastFailureAt: null, error: null, consecutiveFailures: 0, retryDelayMs: 0 });
    }
    const c = connections.get(p.slot);
    Object.assign(c, { lastAttemptAt: new Date(at).toISOString(), nextRetryAt: null });
    if (!p.ip) Object.assign(c, { state: 'unassigned', error: null, consecutiveFailures: 0, retryDelayMs: 0 });
    // Healthy reads retain the existing fresh sample until their result arrives.
    // Broadcast start only when it changes operator-visible recovery/identity state.
    if (identityChanged || c.state !== 'online') broadcastStatus(p);
  },
  succeeded(p, s, { at }) {
    if (!p.ip) return;
    Object.assign(connections.get(p.slot), { state: 'online', lastSuccessAt: new Date(at).toISOString(), error: null, consecutiveFailures: 0, nextRetryAt: null, retryDelayMs: 0 });
    const prev = status.get(p.slot);
    const next = { ...prev, ...s, online: true, updatedAt: new Date().toISOString() };
    status.set(p.slot, next);
    if (!prev.online) store.event({ source: 'poll', slot: p.slot, command: 'online', result: 'OK' });
    health?.observe(p.slot, next.power);
    sampleThermal(p, next);
    broadcastStatus(p);
  },
  failed(p, e, { at, consecutiveFailures, nextRetryAt, retryDelayMs }) {
    const connection = connections.get(p.slot);
    Object.assign(connection, { state: 'reconnecting', error: connectionError(p, e), lastFailureAt: new Date(at).toISOString(), consecutiveFailures, nextRetryAt: new Date(nextRetryAt).toISOString(), retryDelayMs });
    setOffline(p.slot, connection.error);
  },
});
function broadcastStatus(p) {
  const next = status.get(p.slot), d = driverFor(p);
  broadcast({ type: 'status', slot: p.slot, status: { ...next, connection: connections.get(p.slot) }, commandFeedback: feedback?.get(p.slot) || null, thermal: thermalView(p), webDiagnostics: webDiagnostics.get(p.slot) || null, displayInfo: displayInfoFor(p, next), inputPreference: inputPreferenceFor(p), inputs: d.inputs ?? p.inputs, pictureSchema: d.pictureSchema ?? (d.getPicture ? pictureSchema() : {}) });
}
function setOffline(slot, why) {
  const prev = status.get(slot);
  // Keep the last reply available, explicitly marked unavailable until a new reply.
  const next = { ...prev, online: false, updatedAt: new Date().toISOString() };
  status.set(slot, next);
  health?.observe(slot, null);
  if (prev.online) store.event({ source: 'poll', slot, command: 'offline', result: why });
  broadcast({ type: 'status', slot, status: { ...next, connection: connections.get(slot) }, thermal: thermalView(store.projector(slot)), displayInfo: displayInfoFor(store.projector(slot), next), inputPreference: inputPreferenceFor(store.projector(slot)) });
}
// ---- Health reports (read-only readings; see docs/health-reports.md) ----
const healthConfig = readHealthConfig(path.join(path.dirname(DATA), 'health-reports.json'));
health = createHealthReports({
  dir: path.join(path.dirname(DATA), 'health-reports'),
  config: healthConfig,
  projectors: () => rig.projectors,
  status: (slot) => status.get(slot),
  connection: (slot) => connections.get(slot),
  events: () => rig.events,
  readTelemetry, // shared with the Thermal watch below, through the coordinated reader
  recentAir: (p) => thermal.latest(p.slot),
  describeError: (p, e) => connectionError(store.projector(p.slot) || p, e),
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
  const current = store.projector(p.slot) || p, d = driverFor(current);
  if (!d.healthReadings) return null;
  const identity = targetIdentity(current);
  thermalAttempts.set(current.slot, Date.now());
  return telemetry.read(current.slot, d, { ...options, onPartial: readings => {
    if (readings.webDiagnostics && targetIdentity(store.projector(current.slot) || {}) === identity) { webDiagnostics.set(current.slot, readings.webDiagnostics); broadcastStatus(current); }
    options?.onPartial?.(readings);
  } }).then(
    (readings) => { if (targetIdentity(store.projector(current.slot) || {}) !== identity) return readings; try { recordThermal(current, readings); } catch (e) { console.error('[thermal]', e.message); } return readings; },
    (error) => { thermalReads.set(current.slot, { at: Date.now(), ok: false }); throw error; });
}
// Called after each successful status poll; takes a sample only when one is due.
function sampleThermal(p, st) {
  if (!p.ip || !(isLit(st.power) || st.power === POWER.COOLING) || busy.has(p.slot) || !airSource(p)) return;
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

feedback = createCommandFeedback({ target: slot => store.projector(slot),
  status: slot => status.get(slot), refresh: slot => poller.refresh(slot),
  changed: slot => { const p = store.projector(slot); if (p) broadcastStatus(p); } });
rig.projectors.forEach(poll);

// ---- Discovery (PJLink class 2 search by MAC) ----
const discover = createManualDiscovery({
  projectors: () => rig.projectors,
  scan: () => SIM ? [] : pjlinkSearch(),
  apply(updates) {
    for (const update of updates) {
      const p = store.projector(update.slot);
      store.event({ source: 'ui', slot: p.slot, command: 'discover', result: 'OK', detail: `${p.ip || 'none'} -> ${update.ip}` });
      p.ip = update.ip;
      poll(p);
    }
    if (updates.length) { store.save(); broadcast(snapshot()); }
  },
});
// Saved addresses remain authoritative. Rediscovery is an explicit operator action.

// ---- Commands ----
const pendingConfirm = confirmations();
let lockRevision = 0;
const targetIdentity = (p) => JSON.stringify([p.slot, p.driver, p.ip, p.user, p.password, p.model]);

function commandGuard(slot) {
  return commandBinding.commandGuard(slot, () => ({
    projector: store.projector(slot), status: status.get(slot),
    connection: connections.get(slot), maxStatusAgeMs: Math.max(15000, POLL_MS * 3),
    lock: rig.lock, lockRevision, busy: busy.has(slot),
  }));
}
function captureCommandGuards(slots) {
  return new Map(slots.map(slot => [slot, commandGuard(slot)]));
}
function fmtArg(a) { return a && typeof a === 'object' ? Object.values(a).join(' ') : String(a); }
async function command(slot, cmd, arg, source = 'ui', executionGuard) {
  const p = store.projector(slot);
  if (!p) throw httpErr(404, `no projector ${slot}`);
  const feedbackIdentity = pollIdentity(p);
  const commandStartedAt = Date.now();
  const check = commandGuard(slot);
  let ownsMovement = false;
  const guard = () => { executionGuard?.(); check(cmd, arg, { allowBusy: ownsMovement }); };
  const resettingInput = cmd === 'resetInput';
  if (resettingInput) {
    const preference = inputPreferenceFor(p);
    if (!preference.available) throw httpErr(409, preference.reason);
    cmd = 'input'; arg = preference.value;
  }
  guard();
  const stop = cmd === 'lens' && arg?.op === 'stop';
  const d = driverFor(p);
  const moving = cmd === 'lens' && !stop;
  if (moving) { ownsMovement = true; busy.set(slot, 'lens'); broadcast({ type: 'busy', slot, busy: 'lens' }); }
  let result, detail;
  // Readings start alongside the off command; the command itself is never held.
  if (cmd === 'power' && !arg) health?.powerOff(slot, source);
  try {
    if (cmd === 'power') result = await d.power(!!arg, { guard });
    else if (cmd === 'shutter') result = await d.shutter(!!arg, { guard });
    else if (cmd === 'input') result = await d.input(String(arg), { guard });
    else if (cmd === 'pattern') { if (!d.pattern) throw httpErr(400, `${slot}: test pattern not supported by ${d.kind} driver`); let code = String(arg); if (d.kind === 'pulse') code = code === '08' ? 'internal:colorbars' : code === '00' ? 'off' : code; result = await d.pattern(code, { guard }); }
    else if (cmd === 'lens') { if (arg?.op === 'recall') { if (!d.recallLens) throw httpErr(400, `${slot}: absolute lens recall not stored by this driver`); result = await d.recallLens(arg.targets || {}, { guard }); } else { if (!d.lens) throw httpErr(400, `${slot}: lens not supported by ${d.kind} driver`); result = await d.lens(arg, { guard }); } }
    else if (cmd === 'picture') { if (!d.picture) throw httpErr(400, `${slot}: picture settings not supported by ${d.kind} driver`); result = await d.picture(arg.key, arg.value, { guard }); }
    else throw httpErr(400, `unknown command ${cmd}`);
  } catch (e) { result = 'ERR'; detail = e.message; store.event({ source, slot, command: `${cmd} ${resettingInput ? inputPreferenceFor(p).label : fmtArg(arg)}`, result, detail }); broadcast({ type: 'event', event: rig.events.at(-1) }); throw Object.assign(httpErr(e.status || 502, e.message), { scheduleSkip: !!e.scheduleSkip }); }
  finally { if (moving) { busy.delete(slot); broadcast({ type: 'busy', slot, busy: null }); } }
  store.event({ source, slot, command: `${cmd} ${resettingInput ? inputPreferenceFor(p).label : fmtArg(arg)}`, result, detail });
  broadcast({ type: 'event', event: rig.events.at(-1) });
  if (cmd !== 'power' && cmd !== 'shutter') feedback.clear(slot);
  if (cmd === 'lens' || cmd === 'input' || cmd === 'picture') await poller.refresh(slot);
  else if (cmd === 'power' || cmd === 'shutter') feedback.follow(slot, cmd,
    cmd === 'power' ? (arg ? 'on' : 'off') : (arg ? 'closed' : 'open'), feedbackIdentity, commandStartedAt);
  else setTimeout(() => poll(p), 400);
  return { result, status: { ...status.get(slot), connection: connections.get(slot) } };
}

// Scheduling has separate private persistence and never replays missed occurrences.
try {
  powerSchedules = createPowerSchedules({
    file: path.join(path.dirname(DATA), 'power-schedules.json'),
    targets: () => rig.projectors.map(p => ({ slot: p.slot, assigned: !!p.ip && Object.hasOwn(LANES, p.lane || ''), identity: createHash('sha256').update(targetIdentity(p) + '|' + (p.lane || '')).digest('hex') })),
    guard: (slot, action) => {
      const p = store.projector(slot), st = status.get(slot), connection = connections.get(slot);
      return scheduledPowerGuard({ assigned: !!p?.ip && Object.hasOwn(LANES, p?.lane || ''), online: !!st?.online && connection?.state === 'online', lastReplyAt: connection?.lastSuccessAt, busy: busy.has(slot), lock: rig.lock, power: st?.power }, action, Date.now(), Math.max(15000, POLL_MS * 3));
    },
    dispatch: async (slot, action, guard) => {
      try { return await command(slot, 'power', action === 'on', 'schedule', guard); }
      catch (error) { throw Object.assign(new Error(connectionError(store.projector(slot) || {}, error)), { scheduleSkip: !!error.scheduleSkip }); }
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

async function uiCommand(slot, cmd, arg, confirm, expectedTargets) {
  const checkReviewedTarget = commandBinding.guard(expectedTargets, () => rig.projectors, slot);
  if ((cmd === 'power' || cmd === 'shutter') && ![0, 1, false, true].includes(arg)) throw httpErr(400, `${cmd} needs 0 or 1`);
  const slots = slot === 'all' ? rig.projectors.map((p) => p.slot) : [slot];
  const out = {};
  let targets = slots.map((s) => ({ slot: s }));
  if (cmd === 'power' && !arg) {
    if (rig.lock) throw httpErr(423, 'show lock is on');
    const key = `${slot}:power:off`;
    const confirmed = pendingConfirm.take(key, confirm);
    if (!confirmed) {
      targets = [];
      for (const s of slots) {
        const p = store.projector(s);
        if (!p || !status.get(s)?.online) { out[s] = { error: p ? `${s} is offline` : `no projector ${s}` }; continue; }
        targets.push({ slot: s, identity: commandBinding.revision(p) });
      }
      if (targets.length) out[slot] = {
        confirm: pendingConfirm.issue(key, targets),
        targets: targets.map((t) => t.slot),
        message: `Tap again within 3 s to power off ${targets.map((t) => t.slot).join(', ')}`,
      };
      return out;
    }
    targets = confirmed;
    for (const s of slots) if (!targets.some((t) => t.slot === s)) out[s] = { error: 'not in confirmed target list; skipped' };
  }
  // Consume the batch confirmation before any network wait. A slow target must not
  // expire confirmations for later devices, and a failed target must not stop them.
  const guards = captureCommandGuards(targets.map(target => target.slot));
  for (const target of targets) {
    try {
      checkReviewedTarget(target.slot);
      const p = store.projector(target.slot);
      if (target.identity && (!p || commandBinding.revision(p) !== target.identity)) throw httpErr(409, 'configuration changed; confirm again');
      out[target.slot] = await command(target.slot, cmd, arg, 'ui', () => {
        checkReviewedTarget(target.slot);
        guards.get(target.slot)(cmd, arg, { allowBusy: true });
      });
    } catch (e) { out[target.slot] = { error: e.message }; }
  }
  return out;
}

async function recallPreset(name, source = 'ui', confirmedLens = false) {
  const found = rig.presets.find((x) => x.name === name);
  const pr = found && structuredClone(found);
  if (!pr) throw httpErr(404, `no preset ${name}`);
  if (!hasLens(pr)) return recallOldPreset(pr, source);
  const key = `preset:${name}:lens`;
  const summary = lensSummary(pr, (slot) => { const p = store.projector(slot); return p ? driverFor(p).lensControls || {} : {}; });
  if (!confirmedLens) {
    const targets = Object.entries(summary).filter(([, v]) => v.supported.length).map(([slot]) => slot);
    if (rig.lock && targets.some((slot) => status.get(slot)?.online)) throw httpErr(423, 'show lock is on');
    return { preset: name, confirm: targets.length ? pendingConfirm.issue(key, targets.map((slot) => ({ slot, identity: commandBinding.revision(store.projector(slot)) }))) : null,
      message: targets.length ? `Recall lens positions for ${targets.join(', ')}? Re-hang still needs alignment and focus checked.` : 'No absolute lens recall is stored for this rig.',
      projectors: summary };
  }
  const targetsForRecall = (items) => Object.entries(items).filter(([, v]) => v.supported.length).map(([slot]) => slot);
  const confirmed = confirmedLens === true ? targetsForRecall(summary).map((slot) => ({ slot, identity: commandBinding.revision(store.projector(slot)) })) : pendingConfirm.take(key, confirmedLens);
  if (!confirmed) return { preset: name, confirm: null, message: 'Lens confirmation expired. Recall and confirm again.', projectors: summary };
  const out = {};
  const guards = captureCommandGuards(Object.keys(summary));
  for (const [slot, info] of Object.entries(summary)) {
    if (!confirmed.some((t) => t.slot === slot)) { out[slot] = { ...info, result: 'not confirmed', lens: 'unknown' }; continue; }
    if (commandBinding.revision(store.projector(slot)) !== confirmed.find((t) => t.slot === slot).identity) { out[slot] = { ...info, result: 'configuration changed; confirm again', lens: 'unknown' }; continue; }
    try {
      const r = await command(slot, 'lens', { op: 'recall', targets: Object.fromEntries(info.supported.map((k) => [k, info.saved[k]])) }, `${source} preset ${name}`, () => guards.get(slot)('lens', { op: 'recall' }, { allowBusy: true }));
      // Failed polls preserve last-known status for the UI. Those cached values
      // must not verify the movement that just finished.
      const freshLens = r.status?.online && r.status?.connection?.state === 'online' ? r.status.lens : null;
      out[slot] = { ...info, position: lensPositionMatch(freshLens, info.saved, info.supported), motors: lensMotorState(freshLens, info.supported), result: freshLens ? 'fresh feedback received; verify position per axis' : 'fresh lens feedback unavailable; cached values are not verification', lens: freshLens ?? null, status: r.status };
    } catch (e) { out[slot] = { ...info, result: e.message, lens: 'unknown' }; }
  }
  return { preset: name, projectors: out, message: 'Position and motor feedback are reported separately. Check alignment and focus after any re-hang.' };
}
async function recallOldPreset(pr, source) {
  const out = {};
  const guards = captureCommandGuards(Object.keys(pr.perSlot));
  for (const [slot, want] of Object.entries(pr.perSlot)) {
    const st = status.get(slot); if (!st?.online) { out[slot] = 'offline'; continue; }
    try {
      const send = (cmd, arg) => command(slot, cmd, arg, `${source} preset ${pr.name}`, () => guards.get(slot)(cmd, arg, { allowBusy: true }));
      if (want.power !== undefined) await send('power', want.power);
      if (want.input) await send('input', want.input);
      if (want.shutter !== undefined) await send('shutter', want.shutter === 'closed');
      out[slot] = 'OK';
    } catch (e) { out[slot] = e.message; }
  }
  return out;
}
function savePreset(name) {
  const perSlot = {};
  for (const p of rig.projectors) {
    const s = status.get(p.slot); if (!s.online) continue;
    perSlot[p.slot] = { power: s.power !== POWER.OFF, shutter: s.shutter, input: s.input };
    if (driverFor(p).recallLens && s.lens) {
      perSlot[p.slot].lens = Object.fromEntries(LENS_AXES.filter((k) => Number.isFinite(s.lens[k])).map((k) => [k, s.lens[k]]));
      if (!Object.keys(perSlot[p.slot].lens).length) delete perSlot[p.slot].lens;
    }
  }
  const existing = rig.presets.find((x) => x.name === name);
  if (existing) { existing.perSlot = perSlot; existing.createdAt = new Date().toISOString(); }
  else rig.presets.push({ name, createdAt: new Date().toISOString(), perSlot });
  store.save(); store.event({ source: 'ui', slot: '*', command: `preset save ${name}`, result: 'OK' });
  broadcast(snapshot());
}

// ---- OSC / TCP cue input: /proj/<slot>/<power|shutter|input> <arg>, /proj/preset/<name>, /proj/all/<power|shutter> <arg>
async function onCue(addr, args, source) {
  const parts = addr.split('/').filter(Boolean);
  if (parts[0] !== 'proj') return;
  try {
    if (parts[1] === 'preset' && parts[2] === 'lens' && args.length === 1 && args[0] === 1) {
      // An explicit numeric 1 is the local cue equivalent of the UI's deliberate confirmation.
      return await recallPreset(parts.slice(3).join('/'), source, true);
    }
    if (parts[1] === 'preset') return await recallPreset(parts.slice(2).join('/'), source);
    if (!parts[1] || !['power', 'shutter', 'input'].includes(parts[2]) || args.length !== 1) throw new Error('cue needs slot, power/shutter/input and one argument');
    const slots = parts[1] === 'all' ? rig.projectors.map((p) => p.slot) : [parts[1].toUpperCase()];
    const cmd = parts[2]; const arg = args[0];
    if (cmd !== 'input' && ![0, 1, '0', '1'].includes(arg)) throw new Error(`${cmd} needs 0 or 1`);
    const out = {};
    const guards = captureCommandGuards(slots);
    for (const s of slots) {
      try {
        const value = cmd === 'input' ? arg : Number(arg) === 1;
        out[s] = await command(s, cmd, value, source, () => guards.get(s)(cmd, value, { allowBusy: true }));
      }
      catch (e) {
        out[s] = { error: e.message };
        store.event({ source, slot: s, command: addr, result: 'ERR', detail: e.message });
        broadcast({ type: 'event', event: rig.events.at(-1) });
      }
    }
    return out;
  } catch (e) { store.event({ source, slot: parts[1], command: addr, result: 'ERR', detail: e.message }); broadcast({ type: 'event', event: rig.events.at(-1) }); return { error: e.message }; }
}
startOsc({ port: OSC_PORT, onMessage: onCue });
startTcpLines({ port: TCP_PORT, onMessage: onCue });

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
    if (url.pathname === '/api/mac-status/projectors' && req.method === 'GET') return json(res, 200, projectorSummary({ projectors: () => rig.projectors, status: slot => ({ ...status.get(slot), connection: connections.get(slot) }), maxStatusAgeMs: Math.max(15000, POLL_MS * 3) }));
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
      const slot = url.searchParams.get('slot'); const p = store.projector(slot); if (!p) throw httpErr(404, 'no slot');
      const d = driverFor(p); if (!d.getPicture) throw httpErr(400, `${slot}: picture settings not supported by ${d.kind} driver`);
      if (!status.get(slot).online) throw httpErr(409, `${slot} is offline`);
      return json(res, 200, await d.getPicture());
    }
    if (url.pathname === '/api/command' && req.method === 'POST') {
      const { slot, cmd, arg, confirm, expectedTargets } = await body(req);
      if (slot === 'all' && req.headers.origin && !expectedTargets) throw httpErr(409, 'Reload the controller before sending a group command.');
      return json(res, 200, await uiCommand(slot, cmd, arg, confirm, expectedTargets));
    }
    if (url.pathname === '/api/preset/save' && req.method === 'POST') { const { name } = await body(req); if (!name) throw httpErr(400, 'name required'); savePreset(name); return json(res, 200, { ok: true }); }
    if (url.pathname === '/api/preset/recall' && req.method === 'POST') { const { name, confirmLens } = await body(req); return json(res, 200, await recallPreset(name, 'ui', confirmTokenFor(name, confirmLens) || false)); }
    if (url.pathname === '/api/preset/delete' && req.method === 'POST') { const { name } = await body(req); rig.presets = rig.presets.filter((x) => x.name !== name); store.save(); broadcast(snapshot()); return json(res, 200, { ok: true }); }
    if (url.pathname === '/api/lock' && req.method === 'POST') { const { lock } = await body(req); rig.lock = !!lock; lockRevision++; pendingConfirm.clear(); store.save(); store.event({ source: 'ui', slot: '*', command: `lock ${rig.lock ? 'on' : 'off'}`, result: 'OK' }); broadcast(snapshot()); return json(res, 200, { lock: rig.lock }); }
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
      store.save(); store.event({ source: 'ui', slot: p.slot, command: 'edit', result: 'OK' }); poll(p); broadcast(snapshot()); return json(res, 200, { ok: true });
    }
    if (url.pathname === '/api/discover' && req.method === 'POST') return json(res, 200, await discover('ui'));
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
