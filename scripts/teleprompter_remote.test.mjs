// Unit checks for the teleprompter remote link (js/teleprompter-remote.js):
// the message contract, pairing helpers, and both carriers.
// docs/teleprompter-remote.md

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';

const require = createRequire(import.meta.url);
const remote = require('../js/teleprompter-remote.js');

const ROOM = 'f'.repeat(64);
const command = (extra = {}) => ({ type: 'command', role: 'remote', command: 'togglePlay', data: {}, id: 'msg-1', session: 's1', source: 'phone', sentAt: 1, ...extra });
const state = (extra = {}) => ({ type: 'state', role: 'reader', state: { playing: true }, id: 'msg-2', session: 's1', source: 'reader', sentAt: 1, ...extra });

test('the contract accepts reader state and known commands only', () => {
  assert.equal(remote.validMessage(command()), true);
  assert.equal(remote.validMessage(state()), true);
  assert.equal(remote.validMessage(command({ command: 'hello' })), true);
  assert.equal(remote.validMessage(command({ command: 'deleteScript' })), false);
  assert.equal(remote.validMessage(command({ role: 'reader' })), false);
  assert.equal(remote.validMessage(state({ role: 'remote' })), false);
  assert.equal(remote.validMessage(state({ state: null })), false);
  assert.equal(remote.validMessage(command({ id: '' })), false);
  assert.equal(remote.validMessage(command({ data: [1] })), false);
  assert.equal(remote.validMessage({ t: 'peers', count: 2 }), false);
});

test('encode and decode keep frames inside the size limit', () => {
  assert.deepEqual(remote.decode(remote.encode(command())), command());
  assert.equal(remote.decode('not json'), null);
  assert.equal(remote.decode(JSON.stringify(command({ command: 'nope' }))), null);
  assert.equal(remote.encode(state({ state: { title: 'x'.repeat(remote.MAX_FRAME) } })), null);
});

test('relay URLs must be wss, or ws on this machine', () => {
  assert.equal(remote.relayUrl(''), '');
  assert.equal(remote.relayUrl(undefined), '');
  assert.equal(remote.relayUrl('wss://teleprompter-relay.example.workers.dev/'), 'wss://teleprompter-relay.example.workers.dev');
  assert.equal(remote.relayUrl('ws://127.0.0.1:8787'), 'ws://127.0.0.1:8787');
  assert.equal(remote.relayUrl('ws://relay.example.com'), '');
  assert.equal(remote.relayUrl('https://relay.example.com'), '');
  assert.equal(remote.relayUrl('wss://relay.example.com/?x=1'), '');
});

test('pairing tokens carry 256 random bits and hash to a room', async () => {
  const token = remote.newToken(webcrypto);
  assert.equal(remote.isToken(token), true);
  assert.notEqual(remote.newToken(webcrypto), token);
  const room = await remote.roomFor(token, webcrypto);
  assert.equal(remote.isRoom(room), true);
  assert.equal(await remote.roomFor(token, webcrypto), room, 'the same token always names the same room');
  assert.notEqual(await remote.roomFor(remote.newToken(webcrypto), webcrypto), room);
  assert.equal(remote.matchCode(room), `${room.slice(0, 3)}-${room.slice(3, 6)}`.toUpperCase());
  await assert.rejects(remote.roomFor('short', webcrypto));
});

test('the pairing link keeps the token in the fragment', () => {
  const token = 'A'.repeat(43);
  const link = remote.pairUrl('https://avbydave.com/teleprompter.html?x=1#old', 'session-abc', token);
  const url = new URL(link);
  assert.equal(url.searchParams.get('remote'), '1');
  assert.equal(url.searchParams.get('session'), 'session-abc');
  assert.equal(url.searchParams.has('x'), false);
  assert.equal(url.hash, `#pair=${token}`);
  assert.equal(remote.readPairToken(url.hash), token);
  assert.equal(remote.readPairToken('#pair=short'), '');
  assert.equal(remote.readPairToken(''), '');
});

test('the link fans out, drops duplicates and ignores its own echo', () => {
  const got = [];
  const link = remote.createLink((message, via) => got.push([message.id, via]));
  const sent = [];
  link.add({ name: 'a', send: (m) => { sent.push(['a', m.id]); return true; }, close() {} });
  link.add({ name: 'b', send: () => false, close() {} });
  assert.deepEqual(link.send(command({ id: 'out-1' })), ['a']);
  assert.deepEqual(link.send({ bad: true }), []);
  link.receive(command({ id: 'out-1' }), 'b');
  link.receive(state({ id: 'in-1' }), 'a');
  link.receive(state({ id: 'in-1' }), 'b');
  link.receive({ type: 'state' }, 'a');
  assert.deepEqual(got, [['in-1', 'a']]);
  assert.deepEqual(sent, [['a', 'out-1']]);
});

test('the local carrier uses BroadcastChannel and the storage bus', () => {
  const channels = [];
  class FakeChannel {
    constructor(name) { this.name = name; this.posted = []; channels.push(this); }
    postMessage(m) { this.posted.push(m); }
    close() { this.closed = true; }
  }
  const store = new Map();
  const storage = { isAvailable: () => true, set: (k, v) => { store.set(k, v); return true; } };
  const listeners = {};
  const win = { addEventListener: (t, f) => { listeners[t] = f; }, removeEventListener: (t) => { delete listeners[t]; } };
  const got = [];
  const carrier = remote.createLocalCarrier({ session: 's1', channelPrefix: 'tp.', busKey: 'bus', storage, window: win, BroadcastChannel: FakeChannel, onMessage: (m) => got.push(m) });
  assert.equal(channels[0].name, 'tp.s1');
  assert.equal(carrier.send(command()), true);
  assert.equal(channels[0].posted.length, 1);
  assert.deepEqual(JSON.parse(store.get('bus')), command());
  channels[0].onmessage({ data: state() });
  listeners.storage({ key: 'bus', newValue: JSON.stringify(state({ id: 'm3' })) });
  listeners.storage({ key: 'other', newValue: '{}' });
  assert.equal(got.length, 2);
  carrier.close();
  assert.equal(channels[0].closed, true);
  assert.equal(listeners.storage, undefined);
});

function fakeTimers() {
  let now = 0;
  let next = 1;
  const pending = new Map();
  return {
    setTimeout: (fn, ms) => { const id = next++; pending.set(id, { fn, at: now + ms }); return id; },
    clearTimeout: (id) => pending.delete(id),
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const due = [...pending.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        pending.delete(due[0]);
        now = due[1].at;
        due[1].fn();
      }
      now = end;
    },
  };
}

function fakeSocketClass() {
  const sockets = [];
  class FakeSocket {
    constructor(url) { this.url = url; this.readyState = 0; this.sent = []; sockets.push(this); }
    send(text) { this.sent.push(text); }
    close() { if (this.readyState === 3) return; this.readyState = 3; if (this.onclose) this.onclose({}); }
    open() { this.readyState = 1; this.onopen(); }
    frame(text) { this.onmessage({ data: text }); }
  }
  return { FakeSocket, sockets };
}

test('the relay carrier connects, sends only while connected, and reports peers', () => {
  const timers = fakeTimers();
  const { FakeSocket, sockets } = fakeSocketClass();
  const statuses = [];
  const got = [];
  const carrier = remote.createRelayCarrier({
    url: 'wss://relay.example.com/', room: ROOM, WebSocket: FakeSocket, ...timers, random: () => 0.5,
    onMessage: (m) => got.push(m), onStatus: (s, d) => statuses.push([s, d.peers]),
  });
  assert.equal(sockets[0].url, `wss://relay.example.com/room/${ROOM}`);
  assert.equal(carrier.send(command()), false, 'nothing goes before the socket opens');
  sockets[0].open();
  assert.equal(carrier.status(), 'connected');
  assert.equal(carrier.send(command()), true);
  assert.deepEqual(JSON.parse(sockets[0].sent[0]), command());
  sockets[0].frame('{"t":"peers","count":2}');
  assert.equal(carrier.peers(), 2);
  sockets[0].frame(JSON.stringify(state()));
  sockets[0].frame('garbage');
  assert.equal(got.length, 1);
  assert.deepEqual(statuses.at(-1), ['connected', 2]);
  carrier.close();
  assert.equal(carrier.status(), 'closed');
  assert.equal(carrier.send(command()), false);
});

test('the relay carrier reconnects with backoff and never replays', () => {
  const timers = fakeTimers();
  const { FakeSocket, sockets } = fakeSocketClass();
  const statuses = [];
  const carrier = remote.createRelayCarrier({
    url: 'wss://relay.example.com', room: ROOM, WebSocket: FakeSocket, ...timers, random: () => 0,
    onMessage() {}, onStatus: (s) => statuses.push(s),
  });
  sockets[0].open();
  sockets[0].close();
  assert.equal(carrier.status(), 'reconnecting');
  assert.equal(carrier.send(command()), false, 'a command while reconnecting is refused, not queued');
  timers.advance(999);
  assert.equal(sockets.length, 1, 'the first retry waits a second');
  timers.advance(1);
  assert.equal(sockets.length, 2);
  sockets[1].close();
  timers.advance(1999);
  assert.equal(sockets.length, 2, 'the second retry waits two seconds');
  timers.advance(1);
  assert.equal(sockets.length, 3);
  sockets[2].open();
  assert.equal(carrier.status(), 'connected');
  assert.equal(sockets[2].sent.length, 0, 'nothing from the outage is replayed');
  assert.deepEqual(statuses, ['connected', 'reconnecting', 'connected']);
  carrier.close();
});

test('the relay carrier drops a silent socket after a missed heartbeat', () => {
  const timers = fakeTimers();
  const { FakeSocket, sockets } = fakeSocketClass();
  const carrier = remote.createRelayCarrier({
    url: 'wss://relay.example.com', room: ROOM, WebSocket: FakeSocket, ...timers, random: () => 0,
    pingMs: 1000, pongMs: 500, onMessage() {},
  });
  sockets[0].open();
  timers.advance(1000);
  assert.deepEqual(sockets[0].sent, ['{"t":"ping"}']);
  sockets[0].frame('{"t":"pong"}');
  timers.advance(1000);
  assert.equal(carrier.status(), 'connected', 'an answered ping keeps the socket');
  timers.advance(600);
  assert.equal(carrier.status(), 'reconnecting', 'an unanswered ping drops it');
  carrier.close();
});

test('the relay carrier refuses bad settings', () => {
  const { FakeSocket } = fakeSocketClass();
  assert.throws(() => remote.createRelayCarrier({ url: 'http://relay.example.com', room: ROOM, WebSocket: FakeSocket, onMessage() {} }));
  assert.throws(() => remote.createRelayCarrier({ url: 'wss://relay.example.com', room: 'abc', WebSocket: FakeSocket, onMessage() {} }));
});
