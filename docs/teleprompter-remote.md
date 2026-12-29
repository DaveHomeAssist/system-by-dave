# Teleprompter phone remote

> **Superseded.** AV by Dave moved to [`DaveHomeAssist/avbydave`](https://github.com/DaveHomeAssist/avbydave) on 2026-12-15. The maintained copy of this document is [there](https://github.com/DaveHomeAssist/avbydave/blob/main/docs/teleprompter-remote.md).

The Teleprompter (`teleprompter.html`, published at avbydave.com/teleprompter.html)
can be driven by a remote. The remote is the same page opened with `?remote=1`.
It can run in another window of the same browser (always available) or on a
phone or tablet on any network (available once the relay is switched on).

## Roles

- **Reader**: the page showing the script. It is the only source of truth for
  script position, speed, play state, cueing and the current marker.
- **Remote**: sends commands and renders the state the reader reports back. It
  holds no script state of its own.

## Message contract

Every carrier moves the same two shapes (`js/teleprompter-remote.js`,
`validMessage`):

| Type | Shape |
| --- | --- |
| Command | `{type:'command', role:'remote', command, data, id, session, source, sentAt}` |
| State | `{type:'state', role:'reader', state, id, session, source, sentAt}` |

Commands: `hello` (ask for state), `togglePlay`, `cue`, `rewind`, `restart`,
`speedDelta`, `markerDelta`, `stepDelta` (`data.dir` is 1 or -1), `readMode`,
`editMode`. Anything else is dropped before it reaches the page. Frames are
capped at 8 KB. The link drops duplicate ids, so a message that arrives on two
carriers is handled once.

## Carriers

| Carrier | When | How |
| --- | --- | --- |
| Local | Always | BroadcastChannel `teleprompter.remote.<session>` plus the `teleprompter.remoteBus.v1` storage bus, as before this change. |
| Relay | A relay URL is set and a device is paired | WebSocket to `<relay>/room/<room>`. |

The relay carrier reports `connecting`, `connected`, `reconnecting` or
`closed`. It reconnects with backoff (1, 2, 4, 8, then 15 seconds, with
jitter), pings every 15 seconds and drops a socket that misses a pong for 8
seconds. A command that cannot go right now is reported as not sent on the
phone and is never queued. After a reconnect the phone sends `hello` and the
reader sends full state. The remote also sends a quiet `hello` after 3 seconds
without state and shows Waiting after 7.

## Pairing

1. The reader makes a 256-bit random token (`newToken`) when the operator first
   opens the pairing dialog, and keeps it in this tab only
   (`sessionStorage`, `teleprompter.remotePair.v1`). A reload of the same tab
   keeps the pairing.
2. The pairing link is `teleprompter.html?remote=1&session=<reader session>#pair=<token>`.
   The token is in the fragment, which browsers never send to a server.
3. Both sides join the relay room named by SHA-256 of the token. The relay sees
   only that digest. A wrong token lands in an empty room and controls nothing.
4. Both screens show a six-character code from the room digest so the operator
   can see the phone joined the right reader. The code is for checking, not for
   typing in.
5. **New code** makes a new token and room. The old link stops reaching the
   reader.

Anyone holding the link can control the reader while the reader page is open,
which the dialog says.

## Relay

`apps/teleprompter-relay/` (not published to Pages):

- `room.mjs`: the rules every relay host follows: room names, allowed
  origins, frame handling (heartbeat, forward, ignore), the 8 KB frame cap,
  8 sockets per room, and 80 frames per 10 seconds per socket.
- `worker.mjs` and `wrangler.toml`: the production relay, a Cloudflare Worker
  with one Durable Object per room using the hibernation API. Rooms close
  their sockets after six idle hours and store nothing. Only
  `https://avbydave.com` and `https://systembydave.com` may open sockets.
- `dev-server.mjs`: the same rules on Node and `ws`, for local work and tests.
  Only this host has `POST /debug/drop/<room>`.
- `README.md`: deploy steps.

## Switching it on

`js/teleprompter-remote-config.js` sets `window.TELEPROMPTER_RELAY_URL`. Empty
means same-browser only, and the Remote button opens the remote window exactly
as before. A `wss://` URL turns on the pairing dialog. The page's
`connect-src` allows `wss://*.workers.dev` and `wss://relay.avbydave.com`; any
other relay host must be added there too. Steps:
`apps/teleprompter-relay/README.md`.

## Theme and layout

The phone remote fills the screen without page scrolling, hides the site
navigation (`data-sbd-nav="off"`, `data-sbd-public-nav="off"` in remote mode),
keeps every control at least 44 px, and uses three columns on phones. Its
theme button flips the shared AV theme (`av-theme-mode.v1`, `css/av-theme.css`).

## Verification

- `npm run test:teleprompter-remote`: the contract, pairing helpers, both
  carriers with fake sockets and timers, the relay rules, and the local relay
  over real sockets.
- `npm run probe:teleprompter-remote`: a desktop reader and an iPhone 13
  remote paired through the local relay. It covers the dialog, QR code, Copy
  link, play, pause, speed, marker jump, a wrong code, a dropped room with
  reconnect and no replay, New code, Escape, phone layout at two heights, the
  theme toggle, and the unchanged same-browser remote with no relay. Set
  `TELEPROMPTER_PROBE_SHOTS` to keep its screenshots.

## Known limits

- The relay is not deployed until the README steps are run.
- A script restored in rich-text mode loses its `# Heading` markers when the
  reader enters read mode (existing behavior, not part of the remote). The
  browser check seeds a plain-text script for that reason.
