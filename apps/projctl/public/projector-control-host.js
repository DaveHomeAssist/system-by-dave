// What Projctl tells the shared projector panel: its four drawing lanes, its time zone, which links
// are proven on this rig, and when to suggest an all-four run. The panel itself is generated from
// apps/shared/projector-control/src/panel by scripts/sync_projector_control.mjs.
import { LANES } from './lanes.js';

// Which all-four run to suggest now, or null. A suggestion only highlights a button and says why; it
// never presses one, arms one or starts a timer. B and C, the two laser units, are read all day, so both
// must have current replies and agree:
//   B and C read OFF -> "Turn all on", but not within 6 hours of an off run ending (that is the night).
//   B and C read ON and Show Lock is off -> "Turn all off", but not within an hour of an on run ending
//   (that is the morning check). Show Lock is on through the shows, so the off run is not suggested then.
// No clock is read: the rig's own state and the last run decide it. `run` is the shared run state.
export const SUGGEST_QUIET_MS = Object.freeze({ afterOff: 6 * 3600000, afterOn: 3600000 });
export function suggestRun(views, { lock = null, run = undefined, now = Date.now() } = {}) {
  if (!run || run.active) return null; // not read yet, no run on this relay, or one in progress
  const b = views.find(view => view.lane === 'B'), c = views.find(view => view.lane === 'C');
  if (b?.reach !== 'live' || c?.reach !== 'live' || b.power !== c.power) return null;
  const last = run.run, ended = Date.parse(last?.endedAt || ''), since = Number.isFinite(ended) ? now - ended : Infinity;
  if (b.power === 'off') {
    if (last?.direction === 'off' && since < SUGGEST_QUIET_MS.afterOff) return null;
    return { direction: 'on', text: 'B and C read OFF. Morning: Turn all on?' };
  }
  if (b.power === 'on') {
    if (lock !== false || (last?.direction === 'on' && since < SUGGEST_QUIET_MS.afterOn)) return null;
    return { direction: 'off', text: 'B and C read ON and Show Lock is off. Night: Turn all off?' };
  }
  return null;
}

// Added to a finished run's summary: the Barco's state at night, lamp hours in the morning.
const DEEP = 'deep standby: the morning power on cannot reach it.';
export function summaryNotes(run, views) {
  const notes = [], c = views.find(view => view.lane === 'C');
  if (run.direction === 'off' && c?.reach === 'live' && c.power === 'off' && c.raw && !/deep standby/i.test(run.message || '')) {
    notes.push(c.deepStandby ? `C reads ${c.raw.toUpperCase()}: ${DEEP}` : `C reads ${c.raw.toUpperCase()}.`);
  }
  if (run.direction === 'on') for (const step of run.steps || []) {
    const lamp = /Lamp hours [^.]*\./.exec(String(step.note || ''));
    if (lamp) notes.push(`${step.lane}: ${lamp[0].charAt(0).toLowerCase()}${lamp[0].slice(1)}`);
  }
  return notes;
}

export const HOST = Object.freeze({
  zones: Object.freeze(Object.entries(LANES).map(([id, lane]) => Object.freeze({ id, label: lane.target }))),
  timeZone: 'America/New_York',
  labels: Object.freeze({ zone: 'lane', zones: 'lanes' }),
  // As reported from the rig on November 18, the shutter over the control port works there and power
  // over it has not been sent. The tag stays until a watched power test passes.
  linkCautions: Object.freeze({
    'control-port': Object.freeze({ caution: 'power untested', text: 'Shutter over this link is proven on the rig. Power over it has not been tested on the rig yet.' }),
  }),
  suggest: suggestRun, summaryNotes,
});
