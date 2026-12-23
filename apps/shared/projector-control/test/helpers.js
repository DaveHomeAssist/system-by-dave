// An in-memory projector for engine tests. `unit` is the physical device: two engines may share one.
import { setTimeout as delay } from 'node:timers/promises';

export const ZEROS = { fan: 0, lamp: 0, temp: 0, cover: 0, filter: 0, other: 0 };
export function unit(extra = {}) { return { power: 'on', shutter: 'open', input: '1', writes: [], offline: false, gate: null, fail: null, ...extra }; }
export function driverFor(units) {
  return projector => {
    const u = units[projector.slot];
    const write = async (name, arg, guard, apply) => {
      await u.gate?.(name);          // waiting for a socket
      guard();                       // the last check before the write
      if (u.fail) throw new Error(u.fail);
      u.writes.push([name, arg]);
      apply?.();
      return 'OK';
    };
    return {
      kind: 'fake', inputs: { 1: 'HDMI', 2: 'SDI' }, patterns: { '00': 'Off', '08': 'Grid' },
      lensJog: { axes: ['h'] }, lensControls: { h: true },
      async getStatus() { if (u.offline) throw new Error(`no route using ${projector.password}`); return { power: u.power, shutter: u.shutter, input: u.input, lens: { h: 5 }, errors: ZEROS }; },
      power: (on, { guard }) => write('power', on, guard, () => { if (!u.deaf) u.power = on ? 'on' : 'off'; }),
      shutter: (closed, { guard }) => write('shutter', closed, guard, () => { u.shutter = closed ? 'closed' : 'open'; }),
      input: (id, { guard }) => write('input', id, guard, () => { u.input = id; }),
      pattern: (code, { guard }) => write('pattern', code, guard),
      lens: (op, { guard }) => write('lens', op, guard),
      recallLens: (targets, { guard }) => write('recallLens', targets, guard),
      picture: (key, value, { guard }) => write('picture', key, guard),
      async getPicture() { return {}; },
      close() { u.closed = (u.closed || 0) + 1; },
    };
  };
}
export const projector = (slot, extra = {}) => ({ slot, label: `Unit ${slot}`, driver: 'fake', ip: `192.0.2.${slot.replace(/\D/g, '')}`, user: 'op', password: `pw-${slot}`, model: 'M', inputs: {}, lane: '', ...extra });
export async function until(check, ms = 3000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await check()) return; await delay(5); }
  throw new Error('timed out waiting');
}
