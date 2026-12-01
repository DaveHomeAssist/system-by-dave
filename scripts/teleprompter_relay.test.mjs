// Unit and socket checks for the teleprompter relay (apps/teleprompter-relay/).
// room.mjs holds the rules the Cloudflare relay and the local relay share;
// dev-server.mjs is exercised over real sockets. docs/teleprompter-remote.md

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import WebSocket from 'ws';
import {
  LIMITS, createMeter, handleFrame, originAllowed, peersFrame, roomFromPath,
} from '../apps/teleprompter-relay/room.mjs';
import { startDevRelay } from '../apps/teleprompter-relay/dev-server.mjs';

const ROOM_A = 'a'.repeat(64);
const ROOM_B = 'b'.repeat(64);
const ORIGIN = 'http://relay-test.local';
const message = (id = 'm1') => JSON.stringify({ type: 'command', role: 'remote', command: 'togglePlay', id, session: 's', source: 'x' });

test('rooms are named by a SHA-256 hex digest only', () => {
  assert.equal(roomFromPath(`/room/${ROOM_A}`), ROOM_A);
  assert.equal(roomFromPath(`/room/${ROOM_A.toUpperCase()}`), '');
  assert.equal(roomFromPath('/room/abc'), '');
  assert.equal(roomFromPath(`/room/${ROOM_A}/x`), '');
  assert.equal(roomFromPath('/health'), '');
});

test('only listed origins may open a socket', () => {
  assert.equal(originAllowed('https://avbydave.com'), true);
  assert.equal(originAllowed('https://systembydave.com'), true);
  assert.equal(originAllowed('https://evil.example'), false);
  assert.equal(originAllowed(''), false);
  assert.equal(originAllowed(undefined), false);
  assert.equal(originAllowed('http://127.0.0.1:8080', 'http://127.0.0.1:8080, http://localhost:8080'), true);
});

test('frames: heartbeat, forward, ignore, and limits', () => {
  const meter = createMeter();
  assert.deepEqual(handleFrame('{"t":"ping"}', meter, 0), { action: 'pong' });
  assert.deepEqual(handleFrame(message(), meter, 0), { action: 'forward', text: message() });
  assert.deepEqual(handleFrame('not json', meter, 0), { action: 'ignore' });
  assert.deepEqual(handleFrame('{"type":"command"}', meter, 0), { action: 'ignore' });
  assert.equal(handleFrame(null, meter, 0).action, 'close');
  assert.equal(handleFrame('x'.repeat(LIMITS.maxFrame + 1), meter, 0).code, 1009);
  const busy = createMeter();
  let result;
  for (let i = 0; i <= LIMITS.maxFramesPerWindow; i += 1) result = handleFrame('{"t":"ping"}', busy, 100);
  assert.equal(result.code, 1008, 'a flood is closed');
  assert.equal(handleFrame('{"t":"ping"}', busy, 100 + LIMITS.windowMs).action, 'pong', 'the window resets');
  assert.equal(peersFrame(3), '{"t":"peers","count":3}');
});

test('the Cloudflare relay uses the shared rules and has no debug route', () => {
  const worker = fs.readFileSync(new URL('../apps/teleprompter-relay/worker.mjs', import.meta.url), 'utf8');
  assert.match(worker, /from '\.\/room\.mjs'/);
  assert.match(worker, /handleFrame\(/);
  assert.match(worker, /originAllowed\(/);
  assert.doesNotMatch(worker, /debug/);
  const config = fs.readFileSync(new URL('../apps/teleprompter-relay/wrangler.toml', import.meta.url), 'utf8');
  assert.match(config, /class_name = "TeleprompterRoom"/);
  assert.match(config, /new_sqlite_classes = \["TeleprompterRoom"\]/);
});

function connect(url, room, origin = ORIGIN) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${url}/room/${room}`, { origin });
    const frames = [];
    ws.on('message', (data) => frames.push(data.toString()));
    ws.on('open', () => resolve({ ws, frames }));
    ws.on('unexpected-response', (_req, res) => reject(new Error(`status ${res.statusCode}`)));
    ws.on('error', reject);
  });
}

const settle = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

test('the local relay forwards inside a room and nowhere else', async () => {
  const relay = await startDevRelay({ port: 0, origins: ORIGIN });
  try {
    const a = await connect(relay.url, ROOM_A);
    const b = await connect(relay.url, ROOM_A);
    const c = await connect(relay.url, ROOM_B);
    await settle();
    a.ws.send(message('hello-room'));
    a.ws.send('{"t":"ping"}');
    await settle();
    assert.ok(b.frames.includes(message('hello-room')), 'the other socket in the room gets it');
    assert.ok(!a.frames.includes(message('hello-room')), 'the sender gets no echo');
    assert.ok(a.frames.includes('{"t":"pong"}'));
    assert.ok(!c.frames.some((f) => f.includes('hello-room')), 'another room never sees it');
    assert.equal(b.frames.filter((f) => f.startsWith('{"t":"peers"')).at(-1), peersFrame(2));
    await assert.rejects(connect(relay.url, ROOM_A, 'https://evil.example'), /403/);
    b.ws.close();
    await settle();
    assert.equal(a.frames.at(-1), peersFrame(1), 'the room hears when a peer leaves');
    a.ws.close();
    c.ws.close();
  } finally {
    await relay.close();
  }
});

test('a full room refuses another socket', async () => {
  const relay = await startDevRelay({ port: 0, origins: ORIGIN });
  const open = [];
  try {
    for (let i = 0; i < LIMITS.maxPeers; i += 1) open.push(await connect(relay.url, ROOM_A));
    await assert.rejects(connect(relay.url, ROOM_A), /429/);
  } finally {
    open.forEach(({ ws }) => ws.close());
    await relay.close();
  }
});
