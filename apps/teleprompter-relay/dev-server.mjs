// Teleprompter relay for local work and tests. Same rules as the Cloudflare
// relay (room.mjs), hosted by Node and the ws package.
//
//   node apps/teleprompter-relay/dev-server.mjs [--port 8787] [--origins http://127.0.0.1:8080]
//
// Then set window.TELEPROMPTER_RELAY_URL = 'ws://127.0.0.1:8787' in a local copy
// of js/teleprompter-remote-config.js. POST /debug/drop/<room> closes every socket
// in a room (the browser test uses it to prove reconnect and resync); it exists
// only here, never in worker.mjs.

import http from 'node:http';
import { WebSocketServer } from 'ws';
import {
  LIMITS,
  DEFAULT_ORIGINS,
  PONG_FRAME,
  createMeter,
  handleFrame,
  originAllowed,
  peersFrame,
  roomFromPath,
} from './room.mjs';

export function startDevRelay({ port = 8787, host = '127.0.0.1', origins = DEFAULT_ORIGINS } = {}) {
  const rooms = new Map();
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://relay.local');
    if (url.pathname === '/health') {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('ok');
      return;
    }
    const drop = /^\/debug\/drop\/([0-9a-f]{64})$/.exec(url.pathname);
    if (drop && req.method === 'POST') {
      const sockets = rooms.get(drop[1]);
      const count = sockets ? sockets.size : 0;
      if (sockets) for (const ws of sockets) ws.terminate();
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ dropped: count }));
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: LIMITS.maxFrame * 2 });

  function broadcastPeers(room) {
    const sockets = rooms.get(room);
    if (!sockets) return;
    const frame = peersFrame(sockets.size);
    for (const ws of sockets) if (ws.readyState === 1) ws.send(frame);
  }

  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url, 'http://relay.local');
    const room = roomFromPath(url.pathname);
    const reject = (status, text) => {
      socket.write(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\n\r\n`);
      socket.destroy();
    };
    if (!room) return reject(404, 'Not Found');
    if (!originAllowed(req.headers.origin, origins)) return reject(403, 'Forbidden');
    const sockets = rooms.get(room) || new Set();
    if (sockets.size >= LIMITS.maxPeers) return reject(429, 'Too Many Requests');
    wss.handleUpgrade(req, socket, head, (ws) => {
      sockets.add(ws);
      rooms.set(room, sockets);
      const meter = createMeter();
      ws.on('message', (data, isBinary) => {
        const result = handleFrame(isBinary ? null : data.toString('utf8'), meter);
        if (result.action === 'pong') ws.send(PONG_FRAME);
        else if (result.action === 'forward') {
          for (const peer of sockets) if (peer !== ws && peer.readyState === 1) peer.send(result.text);
        } else if (result.action === 'close') ws.close(result.code, result.reason);
      });
      ws.on('close', () => {
        sockets.delete(ws);
        if (!sockets.size) rooms.delete(room);
        else broadcastPeers(room);
      });
      broadcastPeers(room);
    });
  });

  return new Promise((resolve) => {
    server.listen(port, host, () => {
      const address = server.address();
      resolve({
        port: address.port,
        url: `ws://${host}:${address.port}`,
        roomSize: (room) => (rooms.get(room) ? rooms.get(room).size : 0),
        close: () => new Promise((done) => {
          for (const sockets of rooms.values()) for (const ws of sockets) ws.terminate();
          wss.close();
          server.close(() => done());
        }),
      });
    });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const option = (name, fallback) => {
    const index = args.indexOf(name);
    return index === -1 ? fallback : args[index + 1];
  };
  const relay = await startDevRelay({
    port: Number(option('--port', 8787)),
    origins: option('--origins', 'http://127.0.0.1:8080,http://localhost:8080'),
  });
  console.log(`Teleprompter dev relay on ${relay.url}`);
}
