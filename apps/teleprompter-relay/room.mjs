// Teleprompter relay: the platform-free rules every relay host follows.
//
// worker.mjs (Cloudflare Worker + one Durable Object per room) and
// dev-server.mjs (Node, for local work and tests) both route frames through
// these functions, so the production relay and the tested relay share one
// behavior. The relay forwards opaque teleprompter messages between the
// sockets in a room; it never stores them and never sees a pairing token
// (rooms are named by its SHA-256 digest). See docs/teleprompter-remote.md.

export const LIMITS = Object.freeze({
  maxPeers: 8,
  maxFrame: 8192,
  windowMs: 10000,
  maxFramesPerWindow: 80,
  idleMs: 6 * 60 * 60 * 1000,
});

export const DEFAULT_ORIGINS = 'https://avbydave.com,https://systembydave.com';

const ROOM_PATTERN = /^[0-9a-f]{64}$/;

export function roomFromPath(pathname) {
  const match = /^\/room\/([0-9a-f]{64})$/.exec(pathname || '');
  return match ? match[1] : '';
}

export function isRoomId(value) {
  return typeof value === 'string' && ROOM_PATTERN.test(value);
}

// A browser always sends Origin on a WebSocket upgrade, so a missing or
// unlisted origin is refused.
export function originAllowed(origin, list = DEFAULT_ORIGINS) {
  if (!origin) return false;
  return String(list)
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter(Boolean)
    .includes(origin.replace(/\/+$/, ''));
}

export function createMeter() {
  return { windowStart: 0, count: 0 };
}

// Decide what to do with one frame from one socket.
//   {action:'pong'}            answer the heartbeat to the sender only
//   {action:'forward', text}   send to every other socket in the room
//   {action:'ignore'}          drop silently
//   {action:'close', code, reason}
export function handleFrame(data, meter, now = Date.now()) {
  if (typeof data !== 'string') return { action: 'close', code: 1003, reason: 'text frames only' };
  if (data.length > LIMITS.maxFrame) return { action: 'close', code: 1009, reason: 'frame too large' };
  if (now - meter.windowStart >= LIMITS.windowMs) {
    meter.windowStart = now;
    meter.count = 0;
  }
  meter.count += 1;
  if (meter.count > LIMITS.maxFramesPerWindow) return { action: 'close', code: 1008, reason: 'rate limit' };
  let frame;
  try {
    frame = JSON.parse(data);
  } catch {
    return { action: 'ignore' };
  }
  if (!frame || typeof frame !== 'object' || Array.isArray(frame)) return { action: 'ignore' };
  if (frame.t === 'ping') return { action: 'pong' };
  if ((frame.type === 'command' || frame.type === 'state') && typeof frame.id === 'string') {
    return { action: 'forward', text: data };
  }
  return { action: 'ignore' };
}

export const PONG_FRAME = '{"t":"pong"}';

export function peersFrame(count) {
  return JSON.stringify({ t: 'peers', count });
}
