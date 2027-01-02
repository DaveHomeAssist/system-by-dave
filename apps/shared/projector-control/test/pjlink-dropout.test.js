// A stand-in PJLink projector on this computer that loses the connection part way through a status
// poll. No real projector is involved.
import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { once } from 'node:events';
import { createProjectorEngine } from '../src/index.js';
import { pjlinkDriver } from '../src/drivers/pjlink.js';

const DETAILS = ['AVMT', 'INPT', 'ERST', 'LAMP', 'NAME'];
const FULL = { shutter: 'open', input: '31', errors: { fan: 0, lamp: 0, temp: 0, cover: 0, filter: 0, other: 0 }, lightHours: 10, name: 'fixture' };
const FIELD = { AVMT: 'shutter', INPT: 'input', ERST: 'errors', LAMP: 'lightHours', NAME: 'name' };
const UNAVAILABLE = { shutter: 'unknown', input: null, errors: null, lightHours: null, name: null };

// `dropAt` names the query that loses the connection, every time it is asked. `how` is close, reset or silent.
async function projector(t, { oneReply = false } = {}) {
  const state = { dropAt: null, how: 'close', lines: [], connections: 0, refuse: false,
    values: { POWR: '1', AVMT: '30', INPT: '31', ERST: '000000', LAMP: '10 1', NAME: 'fixture' } };
  const sockets = new Set();
  const server = net.createServer(socket => {
    state.connections += 1;
    sockets.add(socket); socket.on('close', () => sockets.delete(socket)); socket.on('error', () => {});
    if (state.refuse) { socket.destroy(); return; }
    socket.write('PJLINK 0\r');
    let text = '';
    socket.on('data', bytes => {
      text += bytes.toString('latin1');
      let end;
      while ((end = text.indexOf('\r')) >= 0) {
        const line = text.slice(0, end), name = line.slice(2, 6); text = text.slice(end + 1);
        state.lines.push(line);
        state.onQuery?.(name);
        if (name === state.dropAt) {
          if (state.how === 'close') socket.end();
          if (state.how === 'reset') socket.resetAndDestroy();
          return;
        }
        const reply = `${state.raw?.[name] ?? `%1${name}=${state.values[name]}`}\r`;
        if (oneReply) { socket.end(reply); return; }
        socket.write(reply);
      }
    });
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  const { port } = server.address(), drivers = [];
  const makeDriver = () => { const driver = pjlinkDriver({ host: '127.0.0.1', port, timeoutMs: 150 }); drivers.push(driver); return driver; };
  t.after(async () => { for (const d of drivers) d.close(); for (const s of sockets) s.destroy(); await new Promise(done => server.close(done)); });
  return { state, makeDriver };
}
const pick = status => Object.fromEntries(Object.keys(FULL).map(key => [key, status[key]]));
const expectedWhenDroppedAt = query => {
  const expected = { ...FULL };
  for (const missing of DETAILS.slice(DETAILS.indexOf(query))) expected[FIELD[missing]] = UNAVAILABLE[FIELD[missing]];
  return expected;
};

for (const how of ['close', 'reset', 'silent']) for (const query of DETAILS) {
  test(`power and earlier details survive a ${how} at ${query}`, async t => {
    const { state, makeDriver } = await projector(t);
    Object.assign(state, { dropAt: query, how });
    const driver = makeDriver(), status = await driver.getStatus();
    assert.equal(status.power, 'on'); assert.equal(status.online, true);
    assert.deepEqual(pick(status), expectedWhenDroppedAt(query));
    assert.ok(state.connections <= 2, 'at most one new connection is tried');
    assert.ok(state.lines.every(line => /^%1[A-Z]{4} \?$/.test(line)), 'only queries were sent');
    state.dropAt = null;
    const next = await driver.getStatus();
    assert.equal(next.power, 'on'); assert.deepEqual(pick(next), FULL, 'the next poll reads everything again');
  });
}

test('gear that closes after every reply keeps power when it stops accepting connections', async t => {
  const { state, makeDriver } = await projector(t, { oneReply: true });
  state.onQuery = name => { if (name === 'INPT') state.refuse = true; };
  const status = await makeDriver().getStatus();
  assert.equal(status.power, 'on');
  assert.deepEqual(pick(status), expectedWhenDroppedAt('ERST'));
});

for (const how of ['close', 'reset', 'silent']) test(`a ${how} before power is read still fails the poll`, async t => {
  const { state, makeDriver } = await projector(t);
  Object.assign(state, { dropAt: 'POWR', how });
  await assert.rejects(makeDriver().getStatus(), /closed|timeout|ECONNRESET|EPIPE/);
});

for (const value of ['7', '', 'ERR3']) test(`power reply "${value}" still fails the poll`, async t => {
  const { state, makeDriver } = await projector(t);
  state.values.POWR = value;
  await assert.rejects(makeDriver().getStatus(), /Invalid PJLink power status|Unavailable at this time/);
  assert.ok(state.lines.every(line => line === '%1POWR ?'), 'no detail was asked for');
});

for (const [what, reply, error] of [['a malformed reply', 'nonsense', /Mismatched or malformed/], ['a password error', 'PJLINK ERRA', /auth failed/]]) {
  test(`${what} among the details is not a dropout and still fails`, async t => {
    const { state, makeDriver } = await projector(t);
    state.raw = { INPT: reply };
    await assert.rejects(makeDriver().getStatus(), error);
  });
}

test('an abort during the details rejects with its own reason', async t => {
  const { state, makeDriver } = await projector(t);
  Object.assign(state, { dropAt: 'INPT', how: 'silent' });
  const abort = new AbortController();
  state.onQuery = name => { if (name === 'INPT') abort.abort(new Error('test abort')); };
  await assert.rejects(makeDriver().getStatus({ signal: abort.signal }), /test abort/);
});

test('the engine shows a dropout as online with unknown details, and never publishes the old target', async t => {
  const first = await projector(t), second = await projector(t);
  second.state.values.POWR = '0';
  const rig = { slot: 'P1', driver: 'pjlink', ip: '127.0.0.1', model: 'first', inputs: {} };
  const engine = createProjectorEngine({ projectors: () => [rig], pollMs: 60000,
    makeDriver: p => (p.model === 'first' ? first : second).makeDriver() });
  t.after(() => engine.close());
  await engine.refresh('P1');
  assert.deepEqual(pick(engine.status('P1')), FULL);
  Object.assign(first.state, { dropAt: 'AVMT', how: 'close' });
  await engine.refresh('P1');
  const partial = engine.status('P1');
  assert.equal(partial.online, true); assert.equal(partial.power, 'on');
  assert.deepEqual(pick(partial), UNAVAILABLE, 'readings from the poll before are not shown as current');
  // The address is edited while the old projector is silent on a detail query.
  first.state.how = 'silent';
  const asked = new Promise(resolve => { first.state.onQuery = name => { if (name === 'AVMT') resolve(); }; });
  const old = engine.refresh('P1'); await asked;
  rig.model = 'second';
  await engine.retarget('P1'); await old;
  assert.equal(engine.status('P1').power, 'off');
  await new Promise(resolve => setTimeout(resolve, 250));
  assert.equal(engine.status('P1').power, 'off', 'the late result from the old projector was discarded');
});
