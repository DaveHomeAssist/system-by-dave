# Projector Control

Drivers, a control engine and an operator panel for any app that runs projectors. Projctl uses it;
`examples/six-projector/` shows a second app. Private package `@system-by-dave/projector-control`
1.0.0, Node 18 or newer, no other packages.

## Quick start

Try the example on the simulator. It listens on this computer only:

```bash
node apps/shared/projector-control/examples/six-projector/server.js
```

In an app:

```js
import { createProjectorEngine } from '@system-by-dave/projector-control';

const engine = createProjectorEngine({
  projectors: () => rig.projectors,          // [{ slot: 'P1', label, lane: 'north', driver: 'pjlink', ip, password }]
  presets: () => rig.presets,
  zones: [{ id: 'north', label: 'North wall' }],
  initialLock: rig.lock,
  onLock: lock => { rig.lock = lock; save(); },
  onEvent: event => log(event),
});
engine.start();
```

The rig starts empty. A projector's `lane` is the id of the zone it lights; leave zones out and each
projector appears by its slot and label. Drivers: `panasonic`, `pjlink`, `pulse`, `simulator`.

## The rules

These hold in the engine, whatever the app or page does.

1. Show Lock blocks power off, input, pattern, picture and lens moves. Shutter, power on and Stop lens stay available.
2. The lock and the target are checked again right before every driver write.
3. An operator's power off needs a second confirmation within 3 seconds, tied to the exact targets.
4. A command is sent once. Reading back never repeats it.
5. Nothing is reported done until the projector reports it.
6. A missing reading is unknown, never assumed.
7. A saved address changes only through an explicit search or edit.
8. Rig files, slot IDs, cue addresses and replies keep their format.

Rule 3 covers `engine.request()`, so send operator input there. `engine.command()`, cues and a preset
that stores power off are direct: they keep every other rule, Show Lock included, but do not ask twice.
A preset that moves lenses does ask first.

## Engine

`createProjectorEngine(options)`

| Option | Meaning |
| --- | --- |
| `projectors`, `presets` | Functions returning the app's own lists, read on every use |
| `zones` | `[{ id, label, color }]`, optional |
| `initialLock` | Show Lock at start |
| `preferredInput` | `() => 'HDMI'`; what "reset input" selects |
| `makeDriver` | Replaces the driver lookup |
| `scan`, `setAddress` | Used only by `discover()` |
| `secrets` | Extra strings to remove from connection errors |
| `pollMs`, `now` | Poll interval (5000) and clock |
| `onStatus(slot, { reason, status, projector })` | `reason` is `attempt`, `reading`, `offline` or `feedback`. `attempt` also has `identityChanged` and `visible` |
| `onEvent(event, { live })` | One log entry. `live` is true for commands and cues |
| `onLock(lock)`, `onBusy(slot, busy)`, `onCommand({ slot, cmd, arg, source })` | Lock changed, lens moving, command about to go out |

If `onEvent` throws or rejects, or `onLock` throws, the result is still returned with `storageError`
beside it. `setLock()` does not wait, so an `onLock` that rejects later shows in `view().storageError`.

| Method | Meaning |
| --- | --- |
| `start()`, `close()` | Begin polling; stop everything and leave no timer or socket |
| `view()` | `{ lock, pollIntervalMs, storageError, zones, projectors }`, with no password |
| `request({ slot, cmd, arg, confirm, expectedTargets })` | An operator's command. `slot` may be `all` |
| `command(slot, cmd, arg, { source, guard })` | One direct command. `guard` runs again before the write and may throw |
| `setLock(on)` | Withdraws every confirmation and refuses commands still waiting |
| `recallPreset(name, { source, confirm })`, `capture()` | Recall a preset; read what one would store |
| `cue(address, args, source)` | `/proj/<slot or all>/<power, shutter or input>`, `/proj/preset/<name>`, `/proj/preset/lens/<name> 1` |
| `refresh(slot)`, `retarget(slot)`, `discover()` | Read again; the app edited this projector; search for saved MAC addresses |
| `quiet()` | Stop following sent commands but keep reading, for an app writing a last report |
| `status`, `connection`, `reading`, `projectorView`, `picture`, `healthReadings`, `revision`, `isBusy`, `describeError`, `driverFor` | Per projector. Do not send commands through `driverFor`: it skips every rule |

Commands: `power` 0 or 1, `shutter` 1 closed or 0 open, `input`, `resetInput`, `pattern`, `lens`, `picture`.

The engine has no sign-in, network listener or storage. The app must decide who may call it, and
refuse requests from other sites. `osc.js` has optional OSC and TCP cue listeners; their messages
carry no sign-in, so limit who can reach them.

## Panel

`src/panel/` runs in the browser with no build step. Load `projector-control.css`, then:

```js
import { createProjectorPanel } from './panel/projector-control.js';

const panel = createProjectorPanel({ root, zones, timeZone: 'America/Chicago', post });
panel.render({ snapshot, connected });   // snapshot is engine.view(); call again on every change
```

`post(body)` sends one command and resolves to `{ status, body }`, where `body` is the reply from
`engine.request(body)`. The panel never opens a connection. Call `render` about once a second so ages
and countdowns move.

| Option | Meaning |
| --- | --- |
| `zones`, `timeZone`, `labels` | Defaults: the projectors themselves, the device's time zone, `{ zone: 'zone', zones: 'zones' }` |
| `pick` | Element for the zone buttons a small screen needs. Give it the class `pc-picker` |
| `rows` | `['power', 'shutter']` or one of them |
| `run`, `runRoot`, `suggest` | An app's own shared power run for all zones, its banner, and a hint for when to start it |
| `announce` | Text for a screen reader's live region |

Give `root` the class `pc-grid` and a fixed height. Colors: set `--panel-surface`, `--panel-raised`,
`--panel-ink`, `--panel-muted`, `--panel-hairline`, `--panel-control`, `--panel-accent` and
`--panel-on-accent`. `data-theme="dark"` on the page selects the dark state colors.

## Add a driver

1. Write `src/drivers/<name>.js` following `src/drivers/base.js`: `getStatus()`, `power(on, { guard })`,
   `shutter(closed, { guard })`, `input(id, { guard })`, and `pattern`, `lens`, `picture` if it has them.
2. Call `guard()` right before every write to the socket, after any connect or sign-in wait.
3. Send each command once. Return `'OK'` only when the projector accepted it.
4. Leave out, or report as `unknown`, anything the projector did not say.
5. Add `close()` if it holds a socket or timer.
6. Register it in `src/drivers/index.js`, and test it against a local fake, never a real projector.

## Change it

Projctl's installers ship only `apps/projctl`, so it carries generated copies. Edit here, then:

```bash
node scripts/sync_projector_control.mjs
```

Tests: `npm test` in this folder, and `node scripts/probe_projector_control_example.cjs` for the browser.
CI also fails when a copy is out of date. What only Projctl needs stays in
`apps/projctl/public/projector-control-host.js` and `apps/projctl/server/index.js`.
