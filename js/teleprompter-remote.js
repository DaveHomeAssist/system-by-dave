/*
 * Teleprompter remote link: one message contract, two carriers.
 *
 * The reader (teleprompter.html) stays the source of truth. A remote only sends
 * commands and renders the state the reader reports back. Every message, on
 * every carrier, has the same shape:
 *
 *   command  {type:'command', role:'remote', command, data, id, session, source, sentAt}
 *   state    {type:'state',   role:'reader', state,         id, session, source, sentAt}
 *
 * Carriers:
 *   local  BroadcastChannel plus a localStorage bus, for a remote window in the
 *          same browser. Always on.
 *   relay  A WebSocket room on the teleprompter relay (apps/teleprompter-relay/),
 *          for a phone or tablet on any network. On only when a relay URL is set
 *          in js/teleprompter-remote-config.js and the operator pairs a device.
 *
 * Pairing: the reader makes a random 256-bit token. The phone gets it in the
 * link's fragment, which browsers never send to a server. Both sides join the
 * relay room named by SHA-256 of the token, so the relay never sees the token
 * and a wrong token lands in an empty room. See docs/teleprompter-remote.md.
 */
(function(root, factory){
  var api = factory(root);
  if(typeof module === 'object' && module.exports) module.exports = api;
  else root.TeleprompterRemote = api;
})(typeof self !== 'undefined' ? self : this, function(root){
  'use strict';

  var PROTOCOL = 1;
  var MAX_FRAME = 8192;
  var COMMANDS = ['hello', 'togglePlay', 'cue', 'rewind', 'restart', 'speedDelta', 'markerDelta', 'stepDelta', 'readMode', 'editMode'];
  var TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
  var ROOM_PATTERN = /^[0-9a-f]{64}$/;

  // ---- Message contract ----

  function isCommand(name){
    return COMMANDS.indexOf(name) !== -1;
  }

  function isPlainObject(value){
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function validMessage(message){
    if(!isPlainObject(message)) return false;
    if(typeof message.id !== 'string' || !message.id || message.id.length > 80) return false;
    if(typeof message.session !== 'string' || !message.session || message.session.length > 80) return false;
    if(typeof message.source !== 'string' || !message.source || message.source.length > 80) return false;
    if(message.type === 'command'){
      return message.role === 'remote' && isCommand(message.command) && (message.data == null || isPlainObject(message.data));
    }
    if(message.type === 'state'){
      return message.role === 'reader' && isPlainObject(message.state);
    }
    return false;
  }

  function encode(message){
    if(!validMessage(message)) return null;
    var text = JSON.stringify(message);
    return text.length <= MAX_FRAME ? text : null;
  }

  function decode(text){
    if(typeof text !== 'string' || text.length > MAX_FRAME) return null;
    try{
      var message = JSON.parse(text);
      return validMessage(message) ? message : null;
    }catch(e){
      return null;
    }
  }

  // ---- Relay address and pairing ----

  // Accept wss:// anywhere and ws:// only for a machine-local development relay.
  function relayUrl(value){
    if(typeof value !== 'string') return '';
    var trimmed = value.trim().replace(/\/+$/, '');
    if(!trimmed) return '';
    var parsed;
    try{ parsed = new URL(trimmed); }catch(e){ return ''; }
    if(parsed.search || parsed.hash) return '';
    if(parsed.protocol === 'wss:') return trimmed;
    if(parsed.protocol === 'ws:' && /^(127\.0\.0\.1|localhost|\[::1\])$/.test(parsed.hostname)) return trimmed;
    return '';
  }

  function cryptoSource(){
    return (root && root.crypto) || (typeof globalThis !== 'undefined' ? globalThis.crypto : null);
  }

  function base64url(bytes){
    var binary = '';
    for(var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    var b64 = typeof btoa === 'function' ? btoa(binary) : Buffer.from(binary, 'binary').toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function newToken(cryptoImpl){
    var c = cryptoImpl || cryptoSource();
    if(!c || typeof c.getRandomValues !== 'function') throw new Error('Secure random numbers are unavailable.');
    var bytes = new Uint8Array(32);
    c.getRandomValues(bytes);
    return base64url(bytes);
  }

  function isToken(value){
    return typeof value === 'string' && TOKEN_PATTERN.test(value);
  }

  function isRoom(value){
    return typeof value === 'string' && ROOM_PATTERN.test(value);
  }

  function roomFor(token, cryptoImpl){
    if(!isToken(token)) return Promise.reject(new Error('Invalid pairing token.'));
    var c = cryptoImpl || cryptoSource();
    if(!c || !c.subtle) return Promise.reject(new Error('Secure hashing is unavailable.'));
    var data = new TextEncoder().encode('teleprompter-remote:v' + PROTOCOL + ':' + token);
    return c.subtle.digest('SHA-256', data).then(function(buffer){
      var bytes = new Uint8Array(buffer);
      var hex = '';
      for(var i = 0; i < bytes.length; i++) hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
      return hex;
    });
  }

  // Six characters both screens show, so the operator can see the phone joined
  // the right reader. It is for checking only; scanning the link pairs.
  function matchCode(room){
    if(!isRoom(room)) return '';
    var code = room.slice(0, 6).toUpperCase();
    return code.slice(0, 3) + '-' + code.slice(3);
  }

  function pairUrl(pageHref, session, token){
    var url = new URL(pageHref);
    url.search = '';
    url.searchParams.set('remote', '1');
    url.searchParams.set('session', session);
    url.hash = 'pair=' + token;
    return url.toString();
  }

  function readPairToken(hash){
    if(typeof hash !== 'string') return '';
    var match = /(?:^#|&)pair=([A-Za-z0-9_-]+)/.exec(hash);
    return match && isToken(match[1]) ? match[1] : '';
  }

  // ---- Link: fans messages out to every carrier and drops duplicates ----

  function createLink(onMessage){
    var carriers = [];
    var seen = Object.create(null);
    var order = [];

    function receive(message, via){
      if(!validMessage(message)) return;
      if(seen[message.id]) return;
      seen[message.id] = true;
      order.push(message.id);
      if(order.length > 400) delete seen[order.shift()];
      onMessage(message, via);
    }

    return {
      receive: receive,
      add: function(carrier){
        carriers = carriers.filter(function(c){ return c.name !== carrier.name; });
        carriers.push(carrier);
        return carrier;
      },
      remove: function(name){
        carriers = carriers.filter(function(c){
          if(c.name === name){ c.close(); return false; }
          return true;
        });
      },
      get: function(name){
        for(var i = 0; i < carriers.length; i++) if(carriers[i].name === name) return carriers[i];
        return null;
      },
      // Returns the names of the carriers that took the message.
      send: function(message){
        if(!validMessage(message)) return [];
        seen[message.id] = true;
        var took = [];
        carriers.forEach(function(carrier){
          if(carrier.send(message)) took.push(carrier.name);
        });
        return took;
      }
    };
  }

  // ---- Local carrier: same browser ----

  function createLocalCarrier(options){
    var BC = options.BroadcastChannel !== undefined ? options.BroadcastChannel : root.BroadcastChannel;
    var storage = options.storage;
    var win = options.window || null;
    var channel = null;

    if(BC){
      try{
        channel = new BC(options.channelPrefix + options.session);
        channel.onmessage = function(event){ options.onMessage(event.data, 'local'); };
      }catch(e){
        channel = null;
      }
    }

    function onStorage(event){
      if(event.key !== options.busKey || !event.newValue) return;
      try{ options.onMessage(JSON.parse(event.newValue), 'local'); }catch(e){}
    }
    if(win && win.addEventListener) win.addEventListener('storage', onStorage);

    return {
      name: 'local',
      send: function(message){
        var took = false;
        if(channel){
          try{ channel.postMessage(message); took = true; }catch(e){}
        }
        if(storage && storage.isAvailable() && storage.set(options.busKey, JSON.stringify(message))) took = true;
        return took;
      },
      close: function(){
        if(channel){ try{ channel.close(); }catch(e){} }
        if(win && win.removeEventListener) win.removeEventListener('storage', onStorage);
      }
    };
  }

  // ---- Relay carrier: any network ----
  //
  // Status: connecting, connected, reconnecting, closed. Messages are sent only
  // while connected and are never queued: a command that cannot go now is
  // reported as not sent, and the reader resends full state after a reconnect.

  function createRelayCarrier(options){
    var WS = options.WebSocket || root.WebSocket;
    var setT = options.setTimeout || setTimeout;
    var clearT = options.clearTimeout || clearTimeout;
    var random = options.random || Math.random;
    var pingMs = options.pingMs || 15000;
    var pongMs = options.pongMs || 8000;
    var base = relayUrl(options.url);
    var room = options.room;
    var socket = null;
    var attempt = 0;
    var status = 'connecting';
    var peers = 0;
    var closed = false;
    var retryTimer = null;
    var pingTimer = null;
    var pongTimer = null;

    if(!base) throw new Error('Relay URL must be wss:// (or ws:// on this machine).');
    if(!isRoom(room)) throw new Error('Relay room must be a SHA-256 hex digest.');
    if(typeof WS !== 'function') throw new Error('WebSockets are unavailable.');

    function report(){
      if(options.onStatus) options.onStatus(status, {peers: peers, attempt: attempt});
    }

    function setStatus(next){
      if(status === next) return;
      status = next;
      if(next !== 'connected') peers = 0;
      report();
    }

    function clearTimers(){
      if(retryTimer){ clearT(retryTimer); retryTimer = null; }
      if(pingTimer){ clearT(pingTimer); pingTimer = null; }
      if(pongTimer){ clearT(pongTimer); pongTimer = null; }
    }

    function backoffMs(){
      var ceiling = Math.min(15000, 1000 * Math.pow(2, Math.min(attempt, 4)));
      return Math.round(ceiling / 2 + random() * ceiling / 2);
    }

    function retry(){
      if(closed || retryTimer) return;
      attempt += 1;
      setStatus('reconnecting');
      retryTimer = setT(function(){
        retryTimer = null;
        open();
      }, backoffMs());
    }

    function drop(ws){
      if(socket !== ws) return;
      socket = null;
      clearTimers();
      try{ ws.close(); }catch(e){}
      retry();
    }

    function schedulePing(ws){
      if(pingTimer) clearT(pingTimer);
      pingTimer = setT(function(){
        pingTimer = null;
        if(socket !== ws) return;
        try{ ws.send('{"t":"ping"}'); }catch(e){ drop(ws); return; }
        if(!pongTimer){
          pongTimer = setT(function(){
            pongTimer = null;
            drop(ws);
          }, pongMs);
        }
        schedulePing(ws);
      }, pingMs);
    }

    function onFrame(ws, data){
      if(socket !== ws || typeof data !== 'string') return;
      if(pongTimer){ clearT(pongTimer); pongTimer = null; }
      if(data.length > MAX_FRAME) return;
      var frame;
      try{ frame = JSON.parse(data); }catch(e){ return; }
      if(!isPlainObject(frame)) return;
      if(frame.t === 'pong') return;
      if(frame.t === 'peers'){
        peers = Math.max(0, Math.min(64, frame.count | 0));
        report();
        return;
      }
      options.onMessage(frame, 'relay');
    }

    function open(){
      if(closed) return;
      if(attempt === 0) setStatus('connecting');
      var ws;
      try{
        ws = new WS(base + '/room/' + room);
      }catch(e){
        retry();
        return;
      }
      socket = ws;
      ws.onopen = function(){
        if(socket !== ws) return;
        attempt = 0;
        setStatus('connected');
        schedulePing(ws);
        if(options.onOpen) options.onOpen();
      };
      ws.onmessage = function(event){ onFrame(ws, event.data); };
      ws.onclose = function(){ drop(ws); };
      ws.onerror = function(){};
    }

    open();

    return {
      name: 'relay',
      room: room,
      status: function(){ return status; },
      peers: function(){ return peers; },
      send: function(message){
        if(closed || status !== 'connected' || !socket || socket.readyState !== 1) return false;
        var text = encode(message);
        if(!text) return false;
        try{ socket.send(text); return true; }catch(e){ return false; }
      },
      close: function(){
        if(closed) return;
        closed = true;
        clearTimers();
        var ws = socket;
        socket = null;
        if(ws){ try{ ws.close(1000, 'closed'); }catch(e){} }
        status = 'closed';
        peers = 0;
        report();
      }
    };
  }

  return {
    PROTOCOL: PROTOCOL,
    MAX_FRAME: MAX_FRAME,
    COMMANDS: COMMANDS.slice(),
    validMessage: validMessage,
    encode: encode,
    decode: decode,
    relayUrl: relayUrl,
    newToken: newToken,
    isToken: isToken,
    isRoom: isRoom,
    roomFor: roomFor,
    matchCode: matchCode,
    pairUrl: pairUrl,
    readPairToken: readPairToken,
    createLink: createLink,
    createLocalCarrier: createLocalCarrier,
    createRelayCarrier: createRelayCarrier
  };
});
