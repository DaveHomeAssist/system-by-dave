// The panel for any rig: any number of zones or none, any time zone, its own words, and no
// count it cannot back up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { zoneViews, groupState, groupSummary, actionState, panelWords, runSummary, clockShort } from '../src/panel/projector-control-model.js';
import { rigZones, panelZones, gridShape } from '../src/panel/zones.js';
import { createConnectionMonitor } from '../src/panel/projector-connection.js';
import { HOST } from '../src/panel/host.js';

const NOW = Date.parse('2026-11-18T19:00:00Z');
const ago = ms => new Date(NOW - ms).toISOString();
const projector = (n, lane, status = {}, extra = {}) => ({ slot: `P${n}`, label: `Unit ${n}`, lane, driver: 'simulator', ip: 'sim', controlRevision: String(n).repeat(64),
  status: { power: 'on', shutter: 'open', online: true, updatedAt: ago(1000), connection: { state: 'online', lastSuccessAt: ago(1000) }, ...status }, ...extra });
const zonesOf = n => Array.from({ length: n }, (_, i) => ({ id: `Z${i + 1}`, label: `Screen ${i + 1}` }));
const rigOf = n => ({ lock: false, relay: { pollIntervalMs: 5000 }, projectors: Array.from({ length: n }, (_, i) => projector(i + 1, `Z${i + 1}`)) });
const see = (snapshot, zones, extra = {}) => zoneViews(snapshot, { zones, relayConnected: true, everConnected: true, monitor: createConnectionMonitor(), now: NOW, ...extra });
const wordsIn = value => JSON.stringify(value);

test('one view per zone for 1, 4 and 6 zones, each on its own projector', () => {
  for (const n of [1, 4, 6]) {
    const views = see(rigOf(n), zonesOf(n));
    assert.deepEqual(views.map(view => [view.lane, view.surface, view.slot, view.reach]), zonesOf(n).map((zone, i) => [zone.id, zone.label, `P${i + 1}`, 'live']));
    assert.deepEqual(groupSummary(views), { total: n, reading: n, lit: n, closed: 0 });
    assert.equal(groupState(views, 'shutter-close', { lock: false }).ready.length, n);
  }
});

test('a rig with no zones shows each projector by slot and label, and every one can be controlled', () => {
  const rig = rigOf(3);
  for (const p of rig.projectors) delete p.lane;
  const views = see(rig, []);
  assert.deepEqual(views.map(view => [view.lane, view.surface, view.slot]), [['P1', 'Unit 1', 'P1'], ['P2', 'Unit 2', 'P2'], ['P3', 'Unit 3', 'P3']]);
  assert.equal(actionState(views[0], 'power-off', { lock: false }).enabled, true);
  assert.deepEqual(see({ projectors: [] }, []), []);
  assert.deepEqual(see(null, []), []);
});

test('an empty zone and a zone claimed twice are named, never guessed', () => {
  const rig = rigOf(3);
  rig.projectors[1].lane = 'Z1';
  const [twice, empty, live] = see(rig, zonesOf(3));
  assert.deepEqual([twice.reach, twice.slot, twice.blocked], ['conflict', null, 'Zone claimed twice. Check by eye.']);
  assert.deepEqual([empty.reach, empty.slot, empty.blocked, empty.power], ['unassigned', null, 'No projector on this zone.', null]);
  assert.equal(live.reach, 'live');
  assert.deepEqual(rigZones(rig.projectors, zonesOf(3)).map(zone => zone.conflict), [true, false, false]);
  assert.deepEqual(groupState([twice, empty, live], 'power-off', { lock: false }).ready.map(target => target.slot), ['P3']);
});

test('times are shown in the time zone the host names', () => {
  const lost = { projectors: [projector(1, 'Z1', { online: false, connection: { state: 'reconnecting', lastSuccessAt: '2026-11-18T18:30:00Z' } })] };
  const [view] = see(lost, zonesOf(1), { timeZone: 'America/Chicago' });
  assert.equal(view.freshText, 'Last reply 12:30 PM');
  assert.equal(clockShort('2026-11-18T18:30:00Z', 'America/Chicago'), '12:30 PM');
  assert.equal(clockShort('2026-11-18T18:30:00Z', 'Europe/London'), '6:30 PM');
  const reply = createConnectionMonitor({ timeZone: 'America/Chicago' })(projector(1, 'Z1'), true, 5000, NOW);
  assert.equal(reply.lastReply, '12:59:59 PM CST');
  assert.match(runSummary({ direction: 'off', state: 'done', endedAt: '2026-11-18T18:30:00Z' }, [], { timeZone: 'America/Chicago' }), /^Units off at 12:30 PM\./);
});

test('nothing says "four" unless there are four', () => {
  for (const n of [0, 1, 2, 3, 5, 6, 12]) {
    const run = { direction: 'on', state: 'attention', endedAt: ago(0) };
    assert.doesNotMatch(wordsIn([panelWords(n), runSummary(run, [], { count: n })]), /four/i, `${n} zones`);
  }
  assert.match(wordsIn(panelWords(4)), /all four/i);
  assert.equal(panelWords(6).run.running.on, 'Turning all six on');
  assert.equal(panelWords(2).run.running.off, 'Turning both off');
  assert.equal(panelWords(1).run.running.off, 'Turning all off');
  assert.equal(runSummary({ direction: 'on', state: 'attention', endedAt: '2026-11-18T18:30:00Z' }, [], { count: 6, timeZone: 'America/Chicago' }), 'Not all six on at 12:30 PM.');
});

test('the host chooses the words for a zone', () => {
  const labels = { zone: 'screen', zones: 'screens' };
  assert.equal(panelWords(6, labels).AllZones, 'All screens');
  const [view] = see({ projectors: [] }, zonesOf(1), { labels });
  assert.equal(view.blocked, 'No projector on this screen.');
  assert.equal(groupState(see(rigOf(1), zonesOf(1)), 'power-on', { lock: true, policy: { lockBlocksGroup: true }, labels }).reason, 'Show Lock is on. All-screens actions are locked.');
});

test('the component assumes no zones, no time zone, no suggestion', () => {
  assert.deepEqual([HOST.zones, HOST.timeZone, HOST.suggest], [[], undefined, null]);
});

test('zones are checked once, and the grid fits any count', () => {
  assert.throws(() => panelZones([{ id: 'A' }, { id: 'A' }]), /twice/);
  assert.throws(() => panelZones([{ id: 'ALL', label: 'x' }]), /ALL/);
  assert.throws(() => panelZones([{ label: 'x' }]), /id/);
  assert.deepEqual(panelZones([{ id: 'A' }]), [{ id: 'A', label: 'A', color: null }]);
  assert.deepEqual(gridShape(4), { cols: 4, rows: 1, midCols: 2, midRows: 2, picks: 5 });
  assert.deepEqual(gridShape(1), { cols: 1, rows: 1, midCols: 1, midRows: 1, picks: 2 });
  assert.deepEqual(gridShape(6), { cols: 3, rows: 2, midCols: 2, midRows: 3, picks: 7 });
  for (let n = 1; n < 20; n++) { const g = gridShape(n); assert.ok(g.cols * g.rows >= n && g.midCols * g.midRows >= n && g.cols <= 4); }
});
