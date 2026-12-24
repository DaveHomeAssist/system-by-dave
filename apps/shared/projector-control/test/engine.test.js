// The rules a venue relies on: Show Lock, exact targets, one write per command, honest readback.
import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createProjectorEngine } from '../src/engine.js';
import { pjlinkDriver } from '../src/drivers/pjlink.js';
import { unit, driverFor, projector, until } from './helpers.js';

async function rig(t, slots = ['P1', 'P2', 'P3'], options = {}) {
  const units = options.units || Object.fromEntries(slots.map(slot => [slot, unit()]));
  const projectors = slots.map(slot => projector(slot)), events = [];
  const clock = { offset: 0 };
  const engine = createProjectorEngine({ projectors: () => projectors, makeDriver: driverFor(units), pollMs: 20, now: () => Date.now() + clock.offset,
    onEvent: event => { events.push(event); }, ...options.engine });
  t.after(() => engine.close());
  engine.start();
  await until(() => slots.every(slot => units[slot].offline || engine.status(slot).online));
  return { engine, units, projectors, events, clock, writes: () => slots.flatMap(slot => units[slot].writes.map(([name, arg]) => [slot, name, arg])) };
}
const hold = target => { let release, reached; const waiting = new Promise(r => { reached = r; }), open = new Promise(r => { release = r; }); target.gate = async () => { reached(); await open; }; return { waiting, release: () => { target.gate = null; release(); } }; };

test('two engines in one process keep separate locks', async t => {
  const a = await rig(t, ['P1']), b = await rig(t, ['P1']);
  a.engine.setLock(true);
  assert.deepEqual([a.engine.locked, b.engine.locked, a.engine.view().lock, b.engine.view().lock], [true, false, true, false]);
  await assert.rejects(a.engine.command('P1', 'input', '2'), { status: 423, message: 'show lock is on' });
  assert.equal((await b.engine.command('P1', 'input', '2')).result, 'OK');
  assert.deepEqual([a.writes(), b.writes()], [[], [['P1', 'input', '2']]]);
});

test('Show Lock blocks power off, input, pattern, picture and lens moves; shutter, power on and Stop lens stay available', async t => {
  const { engine, writes } = await rig(t, ['P1'], { engine: { initialLock: true } });
  for (const [cmd, arg] of [['power', 0], ['input', '2'], ['resetInput'], ['pattern', '08'], ['picture', { key: 'contrast', value: 1 }], ['lens', { axis: 'h', dir: '+' }], ['lens', { op: 'home' }], ['lens', { op: 'recall', targets: { h: 1 } }]]) {
    await assert.rejects(engine.command('P1', cmd, arg), { status: 423 }, `${cmd} ${JSON.stringify(arg)}`);
  }
  assert.deepEqual(writes(), []);
  for (const [cmd, arg] of [['shutter', 1], ['shutter', 0], ['power', 1], ['lens', { op: 'stop' }]]) assert.equal((await engine.command('P1', cmd, arg)).result, 'OK', cmd);
  assert.deepEqual(writes().map(([, name]) => name), ['shutter', 'shutter', 'power', 'lens']);
});

test('a lock that turns on while a power off waits for its socket writes nothing', async t => {
  const { engine, units, writes } = await rig(t, ['P1']);
  const gate = hold(units.P1), sent = engine.command('P1', 'power', 0);
  const outcome = assert.rejects(sent, { status: 423 });
  await gate.waiting;
  engine.setLock(true);
  gate.release();
  await outcome;
  assert.deepEqual(writes(), []);
});

test('a lock switched on and off again still cancels the power off that was queued before it', async t => {
  const { engine, units, writes } = await rig(t, ['P1']);
  const gate = hold(units.P1), outcome = assert.rejects(engine.command('P1', 'power', 0), /Show lock changed/);
  await gate.waiting;
  engine.setLock(true); engine.setLock(false);
  gate.release();
  await outcome;
  assert.deepEqual(writes(), []);
});

test('the same is true on the wire with the real PJLink driver', async t => {
  const lines = [], sockets = new Set();
  let holdNext = false, held;
  const reached = new Promise(r => { held = r; });
  let greet;
  const server = net.createServer(socket => {
    sockets.add(socket); socket.on('error', () => {});
    const hello = () => socket.write('PJLINK 0\r');
    if (holdNext) { greet = hello; held(); } else hello();
    socket.on('data', data => { for (const line of data.toString().split('\r').filter(Boolean)) {
      lines.push(line);
      socket.write({ '%1POWR ?': '%1POWR=1\r', '%1AVMT ?': '%1AVMT=30\r', '%1INPT ?': '%1INPT=31\r', '%1ERST ?': '%1ERST=000000\r' }[line] || `${line.slice(0, 6)}=ERR1\r`);
    } });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { for (const socket of sockets) socket.destroy(); server.close(); });
  const engine = createProjectorEngine({ projectors: () => [{ slot: 'P1', driver: 'pjlink', ip: '127.0.0.1', inputs: {} }], pollMs: 60000,
    makeDriver: p => pjlinkDriver({ host: p.ip, port: server.address().port }) });
  t.after(() => engine.close());
  engine.start();
  await until(() => engine.status('P1').online);
  holdNext = true;
  const outcome = assert.rejects(engine.command('P1', 'power', 0), { status: 423 });
  await reached;
  engine.setLock(true);
  greet();
  await outcome;
  assert.deepEqual(lines.filter(line => /POWR [01]/.test(line)), []);
});

test('power off needs a second step within 3 seconds, tied to the exact targets', async t => {
  const { engine, writes, clock } = await rig(t);
  const first = await engine.request({ slot: 'all', cmd: 'power', arg: 0 });
  assert.deepEqual(first.all.targets, ['P1', 'P2', 'P3']);
  assert.deepEqual(writes(), [], 'the first step sends nothing');
  clock.offset += 3001;
  const late = await engine.request({ slot: 'all', cmd: 'power', arg: 0, confirm: first.all.confirm });
  assert.ok(late.all.confirm, 'an expired confirmation asks again');
  assert.deepEqual(writes(), [], 'an expired confirmation sends nothing');
  await engine.refresh('P1'); await engine.refresh('P2'); await engine.refresh('P3');
  const one = await engine.request({ slot: 'P1', cmd: 'power', arg: 0, confirm: late.all.confirm });
  assert.ok(one.P1.confirm, 'a confirmation for all targets does not confirm one');
  const done = await engine.request({ slot: 'all', cmd: 'power', arg: 0, confirm: late.all.confirm });
  assert.deepEqual(Object.values(done).map(item => item.result), ['OK', 'OK', 'OK']);
  const again = await engine.request({ slot: 'all', cmd: 'power', arg: 0, confirm: late.all.confirm });
  assert.ok(again.all.confirm, 'a used confirmation asks again');
  assert.deepEqual(writes(), [['P1', 'power', false], ['P2', 'power', false], ['P3', 'power', false]], 'one write each');
});

test('a lock change withdraws a confirmation already issued', async t => {
  const { engine, writes } = await rig(t, ['P1']);
  const first = await engine.request({ slot: 'P1', cmd: 'power', arg: 0 });
  engine.setLock(true);
  await assert.rejects(engine.request({ slot: 'P1', cmd: 'power', arg: 0, confirm: first.P1.confirm }), { status: 423 });
  engine.setLock(false);
  const next = await engine.request({ slot: 'P1', cmd: 'power', arg: 0, confirm: first.P1.confirm });
  assert.ok(next.P1.confirm && next.P1.confirm !== first.P1.confirm);
  assert.deepEqual(writes(), []);
});

test('a target that changed after review, after confirming or while waiting is refused', async t => {
  const { engine, projectors, units, writes } = await rig(t);
  const reviewed = [{ slot: 'P1', revision: engine.revision(projectors[0]) }];
  const first = await engine.request({ slot: 'P2', cmd: 'power', arg: 0 });
  projectors[0].ip = '192.0.2.99'; projectors[1].ip = '192.0.2.98';
  await assert.rejects(engine.request({ slot: 'P1', cmd: 'shutter', arg: 1, expectedTargets: reviewed }), { status: 409 });
  assert.match((await engine.request({ slot: 'P2', cmd: 'power', arg: 0, confirm: first.P2.confirm })).P2.error, /configuration changed/);
  const gate = hold(units.P3), outcome = assert.rejects(engine.command('P3', 'shutter', 1), /configuration changed/);
  await gate.waiting;
  projectors[2].ip = '192.0.2.97';
  gate.release();
  await outcome;
  assert.deepEqual(writes(), []);
});

test('one projector that fails or drops off between the two steps does not stop the others', async t => {
  const { engine, units, events, writes } = await rig(t);
  const first = await engine.request({ slot: 'all', cmd: 'power', arg: 0 });
  units.P1.offline = true; units.P2.fail = 'refused by projector';
  await until(() => !engine.status('P1').online);
  const out = await engine.request({ slot: 'all', cmd: 'power', arg: 0, confirm: first.all.confirm });
  assert.match(out.P1.error, /P1 is offline/);
  assert.equal(out.P2.error, 'refused by projector');
  assert.equal(out.P3.result, 'OK');
  assert.deepEqual(writes(), [['P3', 'power', false]]);
  assert.ok(events.some(event => event.slot === 'P2' && event.result === 'ERR' && event.detail === 'refused by projector'));
});

test('a storage failure still reports the command result, with the storage error', async t => {
  for (const onEvent of [() => { throw new Error('disk full'); }, async () => { throw new Error('disk full'); }]) {
    const { engine, writes } = await rig(t, ['P1'], { engine: { onEvent } });
    const out = await engine.command('P1', 'shutter', 1);
    assert.deepEqual([out.result, out.storageError], ['OK', 'disk full']);
    assert.deepEqual(writes(), [['P1', 'shutter', true]], 'and it is not sent again');
    assert.equal(engine.view().storageError, 'disk full');
    const failed = await engine.command('P1', 'nonsense', 1).catch(error => error);
    assert.deepEqual([failed.message, failed.status, failed.storageError], ['unknown command nonsense', 400, 'disk full'], 'a refusal keeps its own reason');
    await engine.close();
  }
  const { engine } = await rig(t, ['P1']);
  assert.equal('storageError' in await engine.command('P1', 'shutter', 1), false, 'absent when storage worked');
});

test('the lock holds even when the host cannot save it', async t => {
  const { engine, writes } = await rig(t, ['P1'], { engine: { onLock: () => { throw new Error('disk full'); } } });
  assert.deepEqual(engine.setLock(true), { lock: true, storageError: 'disk full' });
  await assert.rejects(engine.command('P1', 'power', 0), { status: 423 });
  assert.deepEqual(writes(), []);
});

test('a host hook that rejects later is contained, and a lock that could not be saved is reported', async t => {
  const reject = async () => { throw new Error('disk full'); };
  const { engine } = await rig(t, ['P1'], { engine: { onLock: reject, onStatus: reject, onBusy: reject, onCommand: reject } });
  assert.deepEqual(engine.setLock(true), { lock: true });
  assert.equal((await engine.command('P1', 'shutter', 1)).result, 'OK');
  await new Promise(resolve => setImmediate(resolve)); // an unhandled rejection would fail this test
  assert.equal(engine.view().storageError, 'disk full');
});

test('a command is sent once and is confirmed only by the projector; readback never repeats it', async t => {
  const { engine, units, clock, writes } = await rig(t, ['P1']);
  units.P1.deaf = true; // acknowledges, then does nothing
  assert.equal((await engine.command('P1', 'power', 0)).result, 'OK');
  assert.equal(engine.view().projectors[0].commandFeedback.phase, 'waiting');
  assert.equal(engine.status('P1').power, 'on', 'the reading stays what the projector says');
  await new Promise(resolve => setTimeout(resolve, 900));
  assert.equal(engine.view().projectors[0].commandFeedback.phase, 'waiting');
  clock.offset += 421000;
  await engine.refresh('P1');
  assert.deepEqual(writes(), [['P1', 'power', false]]);
});

test('two host apps controlling one projector each show its own report, not their last command', async t => {
  const units = { P1: unit() };
  const a = await rig(t, ['P1'], { units }), b = await rig(t, ['P1'], { units });
  await a.engine.command('P1', 'shutter', 1);
  await b.engine.refresh('P1');
  assert.equal(b.engine.status('P1').shutter, 'closed');
  await b.engine.command('P1', 'shutter', 0);
  await a.engine.refresh('P1');
  assert.equal(a.engine.status('P1').shutter, 'open');
  assert.equal(units.P1.writes.length, 2);
});

test('view() holds no password, even in an error, and a missing reading is unknown', async t => {
  const units = { P1: unit(), P2: unit({ offline: true }) };
  const { engine } = await rig(t, ['P1', 'P2'], { units });
  await until(() => engine.connection('P2').error);
  const view = engine.view();
  assert.doesNotMatch(JSON.stringify(view), /pw-P/);
  assert.ok(view.projectors.every(item => !('password' in item)));
  assert.match(view.projectors[1].status.connection.error, /\[redacted\]/);
  assert.deepEqual([view.projectors[1].status.power, view.projectors[1].status.shutter, view.projectors[1].status.input, view.projectors[1].status.online], ['unknown', 'unknown', null, false]);
});

test('zones name the projector they hold; an empty or doubly claimed zone names none', async t => {
  const zones = [{ id: 'N', label: 'North' }, { id: 'S', label: 'South' }, { id: 'E', label: 'East' }];
  const { engine, projectors } = await rig(t, ['P1', 'P2', 'P3'], { engine: { zones } });
  projectors[0].lane = 'N'; projectors[1].lane = 'S'; projectors[2].lane = 'S';
  assert.deepEqual(engine.view().zones, [{ id: 'N', label: 'North', slot: 'P1', conflict: false }, { id: 'S', label: 'South', slot: null, conflict: true }, { id: 'E', label: 'East', slot: null, conflict: false }]);
});

test('cues keep their addresses, obey Show Lock and report a bad cue as an event', async t => {
  const { engine, events, writes } = await rig(t, ['P1', 'P2']);
  await engine.cue('/proj/all/shutter', [1], 'osc test');
  await engine.cue('/proj/p1/input', [2], 'osc test');
  await engine.cue('/other/P1/power', [0], 'osc test');
  await engine.cue('/proj/P1/power', [7], 'osc test');
  engine.setLock(true);
  assert.equal((await engine.cue('/proj/P2/power', [0], 'osc test')).P2.error, 'show lock is on');
  assert.deepEqual(writes(), [['P1', 'shutter', true], ['P1', 'input', '2'], ['P2', 'shutter', true]]);
  assert.ok(events.some(event => event.command === '/proj/P1/power' && event.detail === 'power needs 0 or 1'));
});

test('a lens preset needs its confirmation; only the token counts as one', async t => {
  const presets = [{ name: 'Look', perSlot: { P1: { power: true, lens: { h: 5 } } } }];
  const { engine, writes } = await rig(t, ['P1'], { engine: { presets: () => presets } });
  const first = await engine.recallPreset('Look');
  assert.ok(first.confirm);
  assert.ok((await engine.recallPreset('Look', { confirm: true })).confirm, 'true from a host is not a confirmation');
  assert.deepEqual(writes(), []);
  const done = await engine.recallPreset('Look', { confirm: first.confirm });
  assert.deepEqual(done.projectors.P1.position, { h: 'match' });
  assert.equal((await engine.recallPreset('Look', { confirm: first.confirm })).confirm, null, 'used once');
  assert.deepEqual(writes(), [['P1', 'recallLens', { h: 5 }]]);
  await assert.rejects(engine.recallPreset('Missing'), { status: 404 });
});

test('a saved address changes only through an explicit search', async t => {
  const found = [{ mac: 'AA:BB', ip: '192.0.2.50' }];
  const { engine, projectors, units } = await rig(t, ['P1'], { engine: { scan: async () => found } });
  projectors[0].mac = 'aa:bb';
  units.P1.offline = true;
  await until(() => engine.connection('P1').consecutiveFailures >= 2);
  assert.equal(projectors[0].ip, '192.0.2.1', 'losing the projector never starts a search');
  assert.equal((await engine.discover()).changed, 1);
  assert.equal(projectors[0].ip, '192.0.2.50');
});

test('a hook that throws does not stop polling', async t => {
  const quiet = t.mock.method(console, 'error', () => {});
  const { engine } = await rig(t, ['P1'], { engine: { onStatus: () => { throw new Error('host bug'); } } });
  const before = engine.connection('P1').lastSuccessAt;
  await until(() => engine.connection('P1').lastSuccessAt !== before);
  assert.ok(quiet.mock.callCount() > 0, 'and it is logged');
});

test('close() stops reads, refuses new and queued commands, and leaves no timer or socket', async t => {
  const { engine, units, writes } = await rig(t, ['P1', 'P2']);
  await engine.command('P1', 'power', 0);
  await engine.command('P1', 'pattern', '08');
  const gate = hold(units.P2), queued = assert.rejects(engine.command('P2', 'shutter', 1), /closed/);
  await gate.waiting;
  engine.close(); engine.close();
  gate.release();
  await queued;
  await assert.rejects(engine.command('P1', 'shutter', 1), { status: 503 });
  assert.deepEqual(writes(), [['P1', 'power', false], ['P1', 'pattern', '08']]);
  assert.deepEqual([units.P1.closed, units.P2.closed], [1, 1]);
  // In a fresh process, on the real simulator, right after commands that start timers.
  const script = `
    import { createProjectorEngine } from ${JSON.stringify(new URL('../src/engine.js', import.meta.url).href)};
    const engine = createProjectorEngine({ projectors: () => [{ slot: 'P1', driver: 'simulator', ip: 'sim', inputs: { 1: 'HDMI' } }], pollMs: 20 });
    engine.start();
    while (!engine.status('P1').online) await new Promise(r => setTimeout(r, 5));
    await engine.command('P1', 'power', 1);
    await engine.command('P1', 'pattern', '08');
    engine.close();
    await new Promise(r => setImmediate(r));
    console.log(JSON.stringify(process.getActiveResourcesInfo().filter(name => /Timeout|TCP|UDP|Socket/i.test(name))));`;
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8', timeout: 3000 });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.trim(), '[]');
});
