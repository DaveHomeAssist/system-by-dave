// The six-projector example, over HTTP on the simulator: the shape a new venue app starts from.
import test from 'node:test';
import assert from 'node:assert/strict';
import { startExample } from '../examples/six-projector/server.js';

test('the example runs six simulated projectors behind the two-step power off and Show Lock', async t => {
  const app = await startExample({ port: 0, pollMs: 50 });
  t.after(() => app.close());
  const state = async () => (await fetch(`${app.url}state`)).json();
  const post = async (path, body, headers = {}) => { const r = await fetch(`${app.url}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json() }; };
  let now;
  for (let i = 0; i < 40 && !now?.projectors.every(p => p.status.online); i++) { now = await state(); await new Promise(r => setTimeout(r, 25)); }
  assert.equal(now.projectors.length, 6);
  assert.deepEqual(now.zones.map(zone => zone.slot), now.projectors.map(p => p.slot));
  assert.ok(now.projectors.every(p => p.driver === 'simulator' && p.status.online));

  const { slot, controlRevision } = now.projectors[0], expectedTargets = [{ slot, revision: controlRevision }];
  const first = await post('command', { slot, cmd: 'power', arg: 0, expectedTargets });
  assert.equal(typeof first.body[slot].confirm, 'string', 'the first step only confirms');
  assert.equal((await post('command', { slot, cmd: 'power', arg: 0, expectedTargets, confirm: first.body[slot].confirm })).body[slot].result, 'OK');
  assert.deepEqual((await post('lock', { lock: true })).body, { lock: true });
  assert.equal((await post('command', { slot, cmd: 'power', arg: 0, expectedTargets })).status, 423);
  assert.equal((await post('command', { slot, cmd: 'shutter', arg: 0, expectedTargets })).body[slot].result, 'OK', 'shutter stays available');

  assert.equal((await post('lock', { lock: false }, { origin: 'http://elsewhere.example' })).status, 403, 'another site cannot send a command');
  assert.equal((await fetch(`${app.url}src/panel/../../package.json`)).status, 404);
  assert.equal((await fetch(`${app.url}src/panel/%2e%2e%2findex.js`)).status, 404);
  for (const file of ['', 'app.js', 'app.css', 'src/panel/projector-control.js', 'src/panel/projector-control.css', 'src/panel/zones.js']) assert.equal((await fetch(`${app.url}${file}`)).status, 200, file || 'index');
});
