// Teleprompter relay on Cloudflare: a Worker in front of one Durable Object per
// room. Rules live in room.mjs; deploy steps in README.md.
//
//   GET /health                     -> 200 ok
//   GET /room/<64 hex> (WebSocket)  -> joins that room
//
// Sockets use the hibernation API, so an idle room costs nothing while phones
// stay connected. A room closes its sockets after LIMITS.idleMs without
// traffic and keeps no data once they are gone.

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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/health') return new Response('ok', { headers: { 'cache-control': 'no-store' } });
    const room = roomFromPath(url.pathname);
    if (!room) return new Response('Not found', { status: 404 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket upgrade', { status: 426 });
    if (!originAllowed(request.headers.get('Origin'), env.ALLOWED_ORIGINS || DEFAULT_ORIGINS)) {
      return new Response('Origin not allowed', { status: 403 });
    }
    const stub = env.ROOMS.get(env.ROOMS.idFromName(room));
    return stub.fetch(request);
  },
};

export class TeleprompterRoom {
  constructor(ctx) {
    this.ctx = ctx;
    this.meters = new WeakMap();
  }

  async fetch() {
    if (this.ctx.getWebSockets().length >= LIMITS.maxPeers) return new Response('Room full', { status: 429 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    await this.touch();
    this.broadcastPeers();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    let meter = this.meters.get(ws);
    if (!meter) {
      meter = createMeter();
      this.meters.set(ws, meter);
    }
    const result = handleFrame(typeof message === 'string' ? message : null, meter);
    if (result.action === 'pong') {
      ws.send(PONG_FRAME);
    } else if (result.action === 'forward') {
      for (const peer of this.ctx.getWebSockets()) {
        if (peer !== ws) {
          try { peer.send(result.text); } catch { /* the peer is closing */ }
        }
      }
    } else if (result.action === 'close') {
      ws.close(result.code, result.reason);
    }
    if (result.action !== 'close') await this.touch();
  }

  async webSocketClose(ws, code) {
    try { ws.close(code === 1005 ? 1000 : code, 'closing'); } catch { /* already closed */ }
    this.broadcastPeers(ws);
  }

  async webSocketError(ws) {
    this.broadcastPeers(ws);
  }

  async alarm() {
    for (const ws of this.ctx.getWebSockets()) {
      try { ws.close(4000, 'idle'); } catch { /* already closed */ }
    }
  }

  async touch() {
    await this.ctx.storage.setAlarm(Date.now() + LIMITS.idleMs);
  }

  broadcastPeers(leaving) {
    const sockets = this.ctx.getWebSockets().filter((ws) => ws !== leaving);
    const frame = peersFrame(sockets.length);
    for (const ws of sockets) {
      try { ws.send(frame); } catch { /* the peer is closing */ }
    }
  }
}
