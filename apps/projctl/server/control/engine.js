// Generated from apps/shared/projector-control/src/engine.js by scripts/sync_projector_control.mjs. Edit that file, not this copy.
// The control engine: polling, Show Lock, confirmations, guarded commands, readback, presets and cues.
// The host app owns the projector list, presets, storage and network; the engine owns the lock and
// everything between a request and a driver write. See README.md for the contract and the eight rules.
import { makeDriver as defaultDriver } from './drivers/index.js';
import { pictureSchema } from './drivers/panasonic.js';
import { pjlinkSearch } from './drivers/pjlink.js';
import { emptyStatus, POWER } from './drivers/base.js';
import { hasLens, lensSummary, lensPositionMatch, lensMotorState, LENS_AXES } from './preset-lens.js';
import { confirmations } from './confirmations.js';
import { createCommandBinding } from './command-binding.js';
import { resolveInputPreference } from './input-preference.js';
import { createPoller, pollIdentity } from './polling.js';
import { createCommandFeedback } from './command-feedback.js';
import { createTelemetryReader } from './telemetry-reader.js';
import { createManualDiscovery } from './discovery.js';

const fail = (status, message) => Object.assign(new Error(message), { status });
const formatArg = arg => arg && typeof arg === 'object' ? Object.values(arg).join(' ') : String(arg);
const messageOf = error => String(error?.message || error);

// The physical target and its credentials. A change here means a different projector may answer.
export const targetIdentity = p => JSON.stringify([p.slot, p.driver, p.ip, p.user, p.password, p.model]);

export function createProjectorEngine({
  projectors,                       // () => Projector[]; the host's own list, read on every use
  presets = () => [],               // () => Preset[]
  zones = [],                       // [{ id, label }]; a projector is in zone `projector.lane`
  initialLock = false,
  preferredInput = () => 'HDMI',
  makeDriver = defaultDriver,
  scan = pjlinkSearch,              // used only by discover()
  setAddress = (projector, ip) => { projector.ip = ip; }, // called only by discover()
  secrets = [],                     // extra strings removed from connection errors
  pollMs = 5000,
  now = Date.now,
  onStatus = () => {},              // (slot, { reason, status, projector, ... }); see README.md
  onEvent = () => {},               // (event, { live }); may throw or reject when storage fails
  onLock = () => {},                // (lock); may throw when storage fails
  onBusy = () => {},                // (slot, 'lens' | null)
  onCommand = () => {},             // ({ slot, cmd, arg, source }) just before a command goes to the driver
}) {
  const maxStatusAgeMs = Math.max(15000, pollMs * 3);
  const drivers = new Map(), statuses = new Map(), connections = new Map(), busy = new Map(), timers = new Set();
  const binding = createCommandBinding({ now }), pending = confirmations({ now }), telemetry = createTelemetryReader();
  let lock = !!initialLock, lockRevision = 0, started = false, closed = false, storageError = null;

  const find = slot => projectors().find(p => p.slot === slot);
  const iso = at => new Date(at).toISOString();
  // A slot the rig does not have reads as unknown and is never remembered.
  function status(slot) {
    if (!statuses.has(slot)) { if (!find(slot)) return emptyStatus(); statuses.set(slot, emptyStatus()); }
    return statuses.get(slot);
  }
  function connection(slot) {
    if (!connections.has(slot)) {
      const fresh = { state: find(slot)?.ip ? 'checking' : 'unassigned', lastAttemptAt: null, lastSuccessAt: null, lastFailureAt: null, error: null, consecutiveFailures: 0, nextRetryAt: null, retryDelayMs: 0 };
      if (!find(slot)) return fresh;
      connections.set(slot, fresh);
    }
    return connections.get(slot);
  }
  const reading = slot => ({ ...status(slot), connection: connection(slot) });
  function driverFor(p) {
    const key = targetIdentity(p), held = drivers.get(p.slot);
    if (held?.key === key) return held.driver;
    held?.driver.close?.();
    const driver = makeDriver(p);
    drivers.set(p.slot, { key, driver });
    return driver;
  }
  function describeError(p, error) {
    let message = messageOf(error);
    for (const secret of [p.password, ...secrets]) if (secret) message = message.split(secret).join('[redacted]');
    return message.slice(0, 240);
  }

  // ---- Host hooks. A host error never changes what happens to a projector.
  function tell(hook, ...args) {
    const failed = error => console.error('[projector-control] host hook failed:', messageOf(error));
    try { hook(...args)?.then?.(null, failed); } catch (error) { failed(error); }
  }
  function storageFailed(error) { storageError = messageOf(error); return storageError; }
  // Resolves to the storage error, or null. Synchronous hosts are told in order, before anything else.
  function record(event, live = true) {
    try {
      const saved = onEvent(event, { live });
      return typeof saved?.then === 'function' ? saved.then(() => null, storageFailed) : null;
    } catch (error) { return storageFailed(error); }
  }

  // ---- Reading
  function changed(slot, reason, extra = {}) {
    const p = find(slot);
    if (p) tell(onStatus, slot, { reason, projector: p, status: status(slot), ...extra });
  }
  const poller = createPoller({
    target: find, intervalMs: pollMs, timeoutMs: 10000, maxRetryMs: Math.max(pollMs, 15000), now,
    coordinate: (p, read, options) => telemetry.poll(p.slot, read, options),
    read: (p, options) => p.ip ? driverFor(p).getStatus(options) : null,
    started(p, { identityChanged, at }) {
      if (identityChanged) {
        statuses.set(p.slot, emptyStatus());
        connections.set(p.slot, { state: 'checking', lastSuccessAt: null, lastFailureAt: null, error: null, consecutiveFailures: 0, retryDelayMs: 0 });
      }
      const c = connection(p.slot);
      Object.assign(c, { lastAttemptAt: iso(at), nextRetryAt: null });
      if (!p.ip) Object.assign(c, { state: 'unassigned', error: null, consecutiveFailures: 0, retryDelayMs: 0 });
      // A healthy read keeps the last sample until its result arrives, so `visible` is false for it.
      changed(p.slot, 'attempt', { identityChanged, visible: identityChanged || c.state !== 'online' });
    },
    succeeded(p, sample, { at }) {
      if (!p.ip) return;
      Object.assign(connection(p.slot), { state: 'online', lastSuccessAt: iso(at), error: null, consecutiveFailures: 0, nextRetryAt: null, retryDelayMs: 0 });
      const previous = status(p.slot);
      statuses.set(p.slot, { ...previous, ...sample, online: true, updatedAt: iso(now()) });
      if (!previous.online) record({ source: 'poll', slot: p.slot, command: 'online', result: 'OK' }, false);
      changed(p.slot, 'reading');
    },
    failed(p, error, { at, consecutiveFailures, nextRetryAt, retryDelayMs }) {
      const why = describeError(p, error), previous = status(p.slot);
      Object.assign(connection(p.slot), { state: 'reconnecting', error: why, lastFailureAt: iso(at), consecutiveFailures, nextRetryAt: iso(nextRetryAt), retryDelayMs });
      // The last reply stays available, marked offline until a new one arrives.
      statuses.set(p.slot, { ...previous, online: false, updatedAt: iso(now()) });
      if (previous.online) record({ source: 'poll', slot: p.slot, command: 'offline', result: why }, false);
      changed(p.slot, 'offline');
    },
  });
  const feedback = createCommandFeedback({ target: find, status, refresh: slot => poller.refresh(slot), changed: slot => changed(slot, 'feedback'), now });

  // ---- Commands
  function commandGuard(slot) {
    const check = binding.commandGuard(slot, () => ({ projector: find(slot), status: status(slot), connection: connection(slot), maxStatusAgeMs, lock, lockRevision, busy: busy.has(slot) }));
    return (...args) => { if (closed) throw fail(503, 'The projector engine is closed.'); check(...args); };
  }
  const guardsFor = slots => new Map(slots.map(slot => [slot, commandGuard(slot)]));
  const inputPreference = p => resolveInputPreference(driverFor(p).inputs ?? p.inputs, preferredInput());

  function dispatch(slot, d, cmd, arg, guard) {
    const unsupported = what => { throw fail(400, `${slot}: ${what} by ${d.kind} driver`); };
    if (cmd === 'power') return d.power(!!arg, { guard });
    if (cmd === 'shutter') return d.shutter(!!arg, { guard });
    if (cmd === 'input') return d.input(String(arg), { guard });
    if (cmd === 'pattern') {
      if (!d.pattern) unsupported('test pattern not supported');
      let code = String(arg);
      if (d.kind === 'pulse') code = code === '08' ? 'internal:colorbars' : code === '00' ? 'off' : code;
      return d.pattern(code, { guard });
    }
    if (cmd === 'lens' && arg?.op === 'recall') {
      if (!d.recallLens) throw fail(400, `${slot}: absolute lens recall not stored by this driver`);
      return d.recallLens(arg.targets || {}, { guard });
    }
    if (cmd === 'lens') { if (!d.lens) unsupported('lens not supported'); return d.lens(arg, { guard }); }
    if (cmd === 'picture') { if (!d.picture) unsupported('picture settings not supported'); return d.picture(arg.key, arg.value, { guard }); }
    throw fail(400, `unknown command ${cmd}`);
  }

  // One command, sent once. `guard` is the caller's extra check; it runs with the engine's own
  // check now and again inside the driver immediately before the write.
  async function command(slot, cmd, arg, { source = 'ui', guard: callerGuard } = {}) {
    if (closed) throw fail(503, 'The projector engine is closed.');
    const p = find(slot);
    if (!p) throw fail(404, `no projector ${slot}`);
    const identity = pollIdentity(p), startedAt = now(), check = commandGuard(slot);
    let ownsMovement = false;
    const guard = () => { callerGuard?.(); check(cmd, arg, { allowBusy: ownsMovement }); };
    const resettingInput = cmd === 'resetInput';
    if (resettingInput) {
      const preference = inputPreference(p);
      if (!preference.available) throw fail(409, preference.reason);
      cmd = 'input'; arg = preference.value;
    }
    guard();
    const d = driverFor(p), moving = cmd === 'lens' && arg?.op !== 'stop';
    const name = () => `${cmd} ${resettingInput ? inputPreference(p).label : formatArg(arg)}`;
    if (moving) { ownsMovement = true; busy.set(slot, 'lens'); tell(onBusy, slot, 'lens'); }
    tell(onCommand, { slot, cmd, arg, source });
    let result;
    try { result = await dispatch(slot, d, cmd, arg, guard); }
    catch (error) {
      const unsaved = await record({ source, slot, command: name(), result: 'ERR', detail: error.message });
      throw Object.assign(fail(error.status || 502, error.message), { scheduleSkip: !!error.scheduleSkip }, unsaved ? { storageError: unsaved } : {});
    } finally { if (moving) { busy.delete(slot); tell(onBusy, slot, null); } }
    const saved = record({ source, slot, command: name(), result, detail: undefined });
    if (cmd !== 'power' && cmd !== 'shutter') feedback.clear(slot);
    if (cmd === 'lens' || cmd === 'input' || cmd === 'picture') await poller.refresh(slot);
    else if (cmd === 'power' || cmd === 'shutter') feedback.follow(slot, cmd,
      cmd === 'power' ? (arg ? 'on' : 'off') : (arg ? 'closed' : 'open'), identity, startedAt);
    else if (!closed) { const timer = setTimeout(() => { timers.delete(timer); poller.poll(slot); }, 400); timers.add(timer); }
    const unsaved = await saved;
    return { result, status: reading(slot), ...(unsaved ? { storageError: unsaved } : {}) };
  }

  // An operator request for one slot or 'all'. Power off answers the first request with a
  // confirmation for the exact targets; only the second, within 3 seconds, sends anything.
  async function request({ slot, cmd, arg, confirm, expectedTargets, source = 'ui' }) {
    const checkReviewed = binding.guard(expectedTargets, projectors, slot);
    if ((cmd === 'power' || cmd === 'shutter') && ![0, 1, false, true].includes(arg)) throw fail(400, `${cmd} needs 0 or 1`);
    const slots = slot === 'all' ? projectors().map(p => p.slot) : [slot], out = {};
    let targets = slots.map(s => ({ slot: s }));
    if (cmd === 'power' && !arg) {
      if (lock) throw fail(423, 'show lock is on');
      const key = `${slot}:power:off`, confirmed = pending.take(key, confirm);
      if (!confirmed) {
        targets = [];
        for (const s of slots) {
          const p = find(s);
          if (!p || !status(s).online) { out[s] = { error: p ? `${s} is offline` : `no projector ${s}` }; continue; }
          targets.push({ slot: s, identity: binding.revision(p) });
        }
        if (targets.length) out[slot] = { confirm: pending.issue(key, targets), targets: targets.map(t => t.slot), message: `Tap again within 3 s to power off ${targets.map(t => t.slot).join(', ')}` };
        return out;
      }
      targets = confirmed;
      for (const s of slots) if (!targets.some(t => t.slot === s)) out[s] = { error: 'not in confirmed target list; skipped' };
    }
    // The confirmation is used up before any network wait: a slow target must not expire it for
    // later ones, and a failed target must not stop them.
    const guards = guardsFor(targets.map(target => target.slot));
    for (const target of targets) {
      try {
        checkReviewed(target.slot);
        const p = find(target.slot);
        if (target.identity && (!p || binding.revision(p) !== target.identity)) throw fail(409, 'configuration changed; confirm again');
        out[target.slot] = await command(target.slot, cmd, arg, { source, guard: () => {
          checkReviewed(target.slot);
          guards.get(target.slot)(cmd, arg, { allowBusy: true });
        } });
      } catch (error) { out[target.slot] = { error: error.message, ...(error.storageError ? { storageError: error.storageError } : {}) }; }
    }
    return out;
  }

  function setLock(on) {
    lock = !!on; lockRevision++; pending.clear();
    let unsaved = null;
    try { onLock(lock)?.then?.(null, storageFailed); } catch (error) { unsaved = storageFailed(error); }
    record({ source: 'ui', slot: '*', command: `lock ${lock ? 'on' : 'off'}`, result: 'OK' }, false);
    return { lock, ...(unsaved ? { storageError: unsaved } : {}) };
  }

  // ---- Presets
  // `trusted` is internal: an explicit local cue is its own confirmation. A host cannot pass it.
  async function recall(name, source, token, trusted) {
    const found = presets().find(item => item.name === name), preset = found && structuredClone(found);
    if (!preset) throw fail(404, `no preset ${name}`);
    if (!hasLens(preset)) return recallStates(preset, source);
    const key = `preset:${name}:lens`;
    const summary = lensSummary(preset, slot => { const p = find(slot); return p ? driverFor(p).lensControls || {} : {}; });
    const movable = () => Object.entries(summary).filter(([, item]) => item.supported.length).map(([slot]) => ({ slot, identity: binding.revision(find(slot)) }));
    if (!token && !trusted) {
      const targets = movable();
      if (lock && targets.some(target => status(target.slot).online)) throw fail(423, 'show lock is on');
      return { preset: name, confirm: targets.length ? pending.issue(key, targets) : null,
        message: targets.length ? `Recall lens positions for ${targets.map(t => t.slot).join(', ')}? Re-hang still needs alignment and focus checked.` : 'No absolute lens recall is stored for this rig.',
        projectors: summary };
    }
    const confirmed = trusted ? movable() : pending.take(key, token);
    if (!confirmed) return { preset: name, confirm: null, message: 'Lens confirmation expired. Recall and confirm again.', projectors: summary };
    const out = {}, guards = guardsFor(Object.keys(summary));
    for (const [slot, info] of Object.entries(summary)) {
      const target = confirmed.find(item => item.slot === slot), p = find(slot);
      if (!target) { out[slot] = { ...info, result: 'not confirmed', lens: 'unknown' }; continue; }
      if (!p || binding.revision(p) !== target.identity) { out[slot] = { ...info, result: 'configuration changed; confirm again', lens: 'unknown' }; continue; }
      try {
        const reply = await command(slot, 'lens', { op: 'recall', targets: Object.fromEntries(info.supported.map(axis => [axis, info.saved[axis]])) },
          { source: `${source} preset ${name}`, guard: () => guards.get(slot)('lens', { op: 'recall' }, { allowBusy: true }) });
        // A failed poll keeps the last status for display. Those values must not verify this movement.
        const fresh = reply.status.online && reply.status.connection.state === 'online' ? reply.status.lens : null;
        out[slot] = { ...info, position: lensPositionMatch(fresh, info.saved, info.supported), motors: lensMotorState(fresh, info.supported), result: fresh ? 'fresh feedback received; verify position per axis' : 'fresh lens feedback unavailable; cached values are not verification', lens: fresh ?? null, status: reply.status };
      } catch (error) { out[slot] = { ...info, result: error.message, lens: 'unknown' }; }
    }
    return { preset: name, projectors: out, message: 'Position and motor feedback are reported separately. Check alignment and focus after any re-hang.' };
  }
  async function recallStates(preset, source) {
    const out = {}, guards = guardsFor(Object.keys(preset.perSlot));
    for (const [slot, want] of Object.entries(preset.perSlot)) {
      if (!find(slot) || !status(slot).online) { out[slot] = 'offline'; continue; }
      try {
        const send = (cmd, arg) => command(slot, cmd, arg, { source: `${source} preset ${preset.name}`, guard: () => guards.get(slot)(cmd, arg, { allowBusy: true }) });
        if (want.power !== undefined) await send('power', want.power);
        if (want.input) await send('input', want.input);
        if (want.shutter !== undefined) await send('shutter', want.shutter === 'closed');
        out[slot] = 'OK';
      } catch (error) { out[slot] = error.message; }
    }
    return out;
  }
  // What each online projector reports now, in the shape a preset stores.
  function capture() {
    const perSlot = {};
    for (const p of projectors()) {
      const s = status(p.slot);
      if (!s.online) continue;
      perSlot[p.slot] = { power: s.power !== POWER.OFF, shutter: s.shutter, input: s.input };
      if (driverFor(p).recallLens && s.lens) {
        const lens = Object.fromEntries(LENS_AXES.filter(axis => Number.isFinite(s.lens[axis])).map(axis => [axis, s.lens[axis]]));
        if (Object.keys(lens).length) perSlot[p.slot].lens = lens;
      }
    }
    return perSlot;
  }

  // ---- Cues: /proj/<slot>/<power|shutter|input> <arg>, /proj/all/..., /proj/preset/<name>, /proj/preset/lens/<name> 1
  async function cue(address, args, source = 'cue') {
    const parts = address.split('/').filter(Boolean);
    if (parts[0] !== 'proj') return undefined;
    const refused = (slot, error) => { record({ source, slot, command: address, result: 'ERR', detail: error.message }); return { error: error.message }; };
    try {
      if (parts[1] === 'preset' && parts[2] === 'lens' && args.length === 1 && args[0] === 1) return await recall(parts.slice(3).join('/'), source, null, true);
      if (parts[1] === 'preset') return await recall(parts.slice(2).join('/'), source);
      if (!parts[1] || !['power', 'shutter', 'input'].includes(parts[2]) || args.length !== 1) throw new Error('cue needs slot, power/shutter/input and one argument');
      const slots = parts[1] === 'all' ? projectors().map(p => p.slot) : [parts[1].toUpperCase()], cmd = parts[2], arg = args[0];
      if (cmd !== 'input' && ![0, 1, '0', '1'].includes(arg)) throw new Error(`${cmd} needs 0 or 1`);
      const out = {}, guards = guardsFor(slots), value = cmd === 'input' ? arg : Number(arg) === 1;
      for (const slot of slots) {
        try { out[slot] = await command(slot, cmd, value, { source, guard: () => guards.get(slot)(cmd, value, { allowBusy: true }) }); }
        catch (error) { out[slot] = refused(slot, error); }
      }
      return out;
    } catch (error) { return refused(parts[1], error); }
  }

  const discover = createManualDiscovery({ projectors, scan: () => scan(), apply(updates) {
    for (const { slot, ip } of updates) {
      const p = find(slot);
      record({ source: 'ui', slot, command: 'discover', result: 'OK', detail: `${p.ip || 'none'} -> ${ip}` }, false);
      setAddress(p, ip);
      poller.poll(slot);
    }
  } });

  // ---- What a page may see. Passwords never leave the engine.
  function projectorView(p) {
    const { password, ...shown } = p, d = driverFor(p);
    return { ...shown, controlRevision: binding.revision(p), status: reading(p.slot), busy: busy.get(p.slot) || null, commandFeedback: feedback.get(p.slot) || null,
      inputs: d.inputs ?? p.inputs, inputPreference: inputPreference(p), patterns: p.ip ? (d.patterns || null) : null,
      pictureSchema: d.pictureSchema ?? (d.getPicture ? pictureSchema() : {}),
      capabilities: { lens: !!d.lensJog?.axes.length, lensJog: d.lensJog, picture: !!d.getPicture, lensRecall: !!d.recallLens } };
  }
  function zoneView() {
    return zones.map(({ id, label, color }) => {
      const held = projectors().filter(p => p.lane === id);
      return { id, label, ...(color ? { color } : {}), slot: held.length === 1 ? held[0].slot : null, conflict: held.length > 1 };
    });
  }

  return {
    start() { if (started || closed) return; started = true; for (const p of projectors()) poller.poll(p.slot); },
    // Stop following sent commands but keep reading, for a host that still has a report to write.
    quiet() { feedback.close(); },
    close() {
      if (closed) return;
      closed = true;
      feedback.close(); poller.close(); pending.clear();
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      for (const { driver } of drivers.values()) driver.close?.();
    },
    view: () => ({ lock, pollIntervalMs: pollMs, storageError, zones: zoneView(), projectors: projectors().map(projectorView) }),
    projectorView: slot => { const p = find(slot); return p ? projectorView(p) : null; },
    command, request, setLock, cue, capture,
    recallPreset: (name, { source = 'ui', confirm } = {}) => recall(name, source, typeof confirm === 'string' ? confirm : ''),
    discover: () => discover(),
    refresh: slot => poller.refresh(slot),   // a new read, after any read already under way
    retarget: slot => poller.poll(slot),     // the host edited this projector: drop the old target's readings now
    // One reader per projector: a temperature or health read never overlaps a status poll.
    healthReadings(p, options) { const d = driverFor(p); return d.healthReadings ? telemetry.read(p.slot, d, options) : null; },
    async picture(slot) {
      const p = find(slot);
      if (!p) throw fail(404, `no projector ${slot}`);
      const d = driverFor(p);
      if (!d.getPicture) throw fail(400, `${slot}: picture settings not supported by ${d.kind} driver`);
      if (!status(slot).online) throw fail(409, `${slot} is offline`);
      return d.getPicture();
    },
    status, connection, reading, describeError, driverFor, maxStatusAgeMs,
    revision: p => binding.revision(p),
    isBusy: slot => busy.has(slot),
    get locked() { return lock; },
  };
}
