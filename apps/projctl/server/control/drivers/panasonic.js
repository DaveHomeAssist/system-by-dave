// Generated from apps/shared/projector-control/src/drivers/panasonic.js by scripts/sync_projector_control.mjs. Edit that file, not this copy.
// Panasonic network control, TCP 1024. Text protocol with optional
// "protect mode" (MD5 of user:pass:random). PJLink (4352) covers power,
// shutter, input and status; the native port does what PJLink lacks:
// test patterns, lens, picture settings. Commands verified against the
// PT-DZ870/DW830 and PT-RZ970 control command specs (2015/2018) and the
// PT-DW830U house units on 2026-11-02.
//
// Control-port fallback (2026-11-18): some projectors answer one PJLink client at a
// time, so another controller holding that link leaves this relay blind. When PJLink
// does not answer but the control port does, power and shutter are read (QPW, QSH) and
// commanded (PON, POF, OSH) on the control port instead. See docs/panasonic-control-port.md.
import net from 'node:net';
import { createPanasonicWebReader } from './panasonic-web.js';
import { createHash } from 'node:crypto';
import { pjlinkDriver } from './pjlink.js';
import { throwIfAborted, transportFailure } from './transport.js';
import { POWER, SHUTTER } from './base.js';

// How long the control port stays the status link before PJLink is tried again.
export const PJLINK_RETRY_MS = 300000;

// Temperature query QTM:n. Replies are "°C/°F" pairs, e.g. "0023/0073".
// QTM:0 is intake air per Panasonic's command list; QTM:1/2 names are unconfirmed.
export const QTM_SENSORS = [
  [0, 'intake', 'Intake air (QTM:0)', 'intake'],
  [1, 'qtm1', 'Internal (QTM:1)', 'internal'],
  [2, 'qtm2', 'Internal (QTM:2)', 'internal'],
];
export function parseQtm(body) {
  const m = /^\s*([+-]?\d{1,4})(?:\s*\/\s*[+-]?\d{1,4})?\s*$/.exec(String(body ?? ''));
  if (!m) throw new Error('Invalid Panasonic temperature reply');
  return Number(m[1]);
}

// Test pattern codes (OTS / QTS), PT-DW830 spec section 2.8.
export const PATTERNS = {
  '00': 'Off', '01': 'White', '02': 'Black', '03': 'Flag', '04': 'Reversed flag',
  '05': 'Window', '06': 'Reversed window', '11': 'Focus (white)', '08': 'Colour bars',
  '22': 'Red', '23': 'Green', '24': 'Blue', '28': 'Cyan', '29': 'Magenta', '30': 'Yellow',
  '41': 'CW index', '51': 'Colour bars (side)', '59': '16:9 / 4:3', '70': 'Focus (red)',
  '71': 'Focus (green)', '72': 'Focus (blue)', '73': 'Focus (cyan)', '74': 'Focus (magenta)', '75': 'Focus (yellow)',
};

// Lens jog: VXX:LNSI{n}=+00{speed}0{dir}. Spec 2.216-2.219 and 3.1.
const LENS_AXIS = { h: 2, v: 3, focus: 4, zoom: 5 };
const LENS_SPEED = { slow: 0, normal: 1, fast: 2 };

// Picture settings: set command, query command, encoding. Spec 2.42-2.63.
const off32 = { enc: (v) => String(Number(v) + 32).padStart(3, '0'), dec: (s) => Number(s) - 32 };
const plain3 = { enc: (v) => String(Number(v)).padStart(3, '0'), dec: (s) => Number(s) };
const asis = { enc: (v) => String(v), dec: (s) => s };
export const PICTURE = {
  mode:       { label: 'Picture mode', set: 'VPM', query: 'QPM', type: 'enum', options: { NAT: 'Natural', STD: 'Standard', DYN: 'Dynamic', CIN: 'Cinema', GRA: 'Graphic', DIC: 'DICOM sim.', USR: 'User', 709: 'REC709' }, codec: asis },
  contrast:   { label: 'Contrast', set: 'VCN', query: 'QVR', type: 'range', min: -31, max: 31, codec: off32 },
  brightness: { label: 'Brightness', set: 'VBR', query: 'QVB', type: 'range', min: -31, max: 31, codec: off32 },
  color:      { label: 'Colour', set: 'VCO', query: 'QVC', type: 'range', min: -31, max: 31, codec: off32 },
  tint:       { label: 'Tint', set: 'VTN', query: 'QVT', type: 'range', min: -31, max: 31, codec: off32 },
  sharpness:  { label: 'Sharpness', set: 'VSR', query: 'QVS', type: 'range', min: 0, max: 15, codec: plain3 },
  gamma:      { label: 'Gamma', set: 'VGA', query: 'QGA', type: 'enum', options: { DEF: 'Default', 1.8: '1.8', 2.0: '2.0', 2.2: '2.2' }, codec: asis },
  colorTemp:  { label: 'Colour temperature', set: 'OTE', query: 'QTE', type: 'enum', options: Object.fromEntries([['10', 'Default'], ['4', 'User 1'], ['9', 'User 2'], ...Array.from({ length: 62 }, (_, i) => [String(3200 + i * 100), `${3200 + i * 100} K`])]), codec: asis },
  noise:      { label: 'Noise reduction', set: 'VNS', query: 'QNS', type: 'enum', options: { 0: 'Off', 1: '1', 2: '2', 3: '3' }, codec: asis },
  iris:       { label: 'Dynamic iris', set: 'OAI', query: 'QAI', type: 'enum', options: { 0: 'Off', 1: '1', 2: '2', 3: '3', 4: 'User' }, codec: asis },
};
// PT-RZ970 supports a subset (RZ970 command spec 2018); code 11 is Convergence there.
export const PATTERNS_RZ970 = {
  '00': 'Off', '01': 'White', '02': 'Black', '05': 'Window', '06': 'Reversed window', '08': 'Colour bars',
  '11': 'Convergence', '51': 'Colour bars (side)', '59': '16:9 / 4:3', '70': 'Focus (red)', '71': 'Focus (green)',
  '72': 'Focus (blue)', '73': 'Focus (cyan)', '74': 'Focus (magenta)', '75': 'Focus (yellow)',
};
export function patternsFor(model = '') { return /RZ970|RZ770|RZ660/i.test(model) ? PATTERNS_RZ970 : PATTERNS; }
export function pictureSchema() {
  return Object.fromEntries(Object.entries(PICTURE).map(([k, v]) => [k, { label: v.label, type: v.type, min: v.min, max: v.max, options: v.options }]));
}

export function panasonicDriver({ host, port = 1024, pjlinkPort = 4352, pjlinkRetryMs = PJLINK_RETRY_MS, now = Date.now, user = 'admin1', password = '', timeoutMs = 5000, model = '', ...rest }) {
  const pj = pjlinkDriver({ host, password, timeoutMs, ...rest, port: pjlinkPort });
  const patterns = patternsFor(model);
  const readWeb = createPanasonicWebReader({ host, user, password });

  function native(cmd, { signal, guard } = {}) {
    throwIfAborted(signal);
    return new Promise((resolve, reject) => {
      const sock = net.createConnection({ host, port });
      let buf = '', prefix = null, done = false;
      const cleanup = () => { clearTimeout(t); signal?.removeEventListener('abort', abort); };
      const fail = (e) => { if (!done) { done = true; cleanup(); sock.destroy(); reject(e); } };
      const abort = () => fail(signal.reason || new Error('Projector poll cancelled'));
      const t = setTimeout(() => fail(new Error('timeout (port 1024)')), timeoutMs);
      signal?.addEventListener('abort', abort, { once: true });
      let bytes = 0;
      sock.on('error', fail);
      sock.on('end', () => fail(new Error('connection closed before Panasonic reply')));
      sock.on('close', () => fail(new Error('connection closed before Panasonic reply')));
      sock.on('data', (d) => {
        bytes += d.length;
        if (bytes > 8192) return fail(new Error('Panasonic response exceeds size limit'));
        buf += d.toString('latin1');
        let idx;
        while ((idx = buf.indexOf('\r')) >= 0) {
          const line = buf.slice(0, idx); buf = buf.slice(idx + 1);
          if (prefix === null) {
            if (!line.startsWith('NTCONTROL ')) return fail(new Error('not Panasonic network control: ' + line));
            prefix = line[10] === '1' ? createHash('md5').update(`${user}:${password}:${line.slice(12, 20)}`).digest('hex') : '';
            try { throwIfAborted(signal); guard?.(); sock.write(prefix + '00' + cmd + '\r'); } catch (e) { return fail(e); }
          } else {
            cleanup(); done = true; sock.end();
            const body = line.startsWith('00') ? line.slice(2) : line;
            const commandName = cmd.split('=')[0];
            const echoed = /^([A-Z]{2,}(?::[A-Z0-9]+)?)=(.*)$/.exec(body);
            // The exchange is already marked done above, so fail() would do nothing here.
            if (echoed && echoed[1] !== commandName) return reject(new Error('Panasonic reply does not match the command'));
            const payload = echoed ? echoed[2] : body;
            if (payload === 'ERRA') return reject(new Error('auth failed: admin user/password wrong (Setup tab)'));
            if (payload.startsWith('ER401')) return reject(Object.assign(new Error('projector refuses this now (no signal, wrong state, or unsupported)'), { code: 'ER401' }));
            if (payload.startsWith('ER402')) return reject(new Error('invalid parameter'));
            if (payload.startsWith('ER')) return reject(new Error(payload));
            resolve(payload);
          }
        }
      });
    });
  }

  // Which link carries power and shutter: PJLink while it answers, the control port while it does not.
  let link = 'pjlink', pjlinkRetryAt = 0, lampStatus = true;

  // Power and shutter from the control port. Input, alarms, light hours and name are PJLink-only
  // readings: they come back null (not reported), never as a guess or a remembered value.
  async function controlPortStatus(signal) {
    const powered = await native('QPW', { signal });
    let power = powered === '001' ? POWER.ON : powered === '000' ? POWER.OFF : POWER.UNKNOWN;
    // Lamp control status tells warming and cooling apart from on and off. A model that refuses the
    // query is not asked again; on and off from QPW still stand.
    if (lampStatus && power !== POWER.UNKNOWN) {
      try {
        const lamp = await native('Q$S', { signal });
        if (lamp === '1') power = POWER.WARMING; else if (lamp === '3') power = POWER.COOLING;
        else if (lamp !== '0' && lamp !== '2') lampStatus = false;
      } catch (error) { throwIfAborted(signal); if (transportFailure(error)) throw error; lampStatus = false; }
    }
    const status = { power, online: true, shutter: SHUTTER.UNKNOWN, input: null, errors: null, lightHours: null, name: null, pattern: null, controlLink: 'control-port' };
    if (power !== POWER.ON) return status;
    try { const shutter = await native('QSH', { signal }); status.shutter = shutter === '1' ? SHUTTER.CLOSED : shutter === '0' ? SHUTTER.OPEN : SHUTTER.UNKNOWN; }
    catch (error) { throwIfAborted(signal); if (transportFailure(error)) throw error; }
    try { status.pattern = await native('QTS', { signal }); } catch { throwIfAborted(signal); status.pattern = null; }
    throwIfAborted(signal);
    return status;
  }
  async function pjlinkStatus(signal, onDropout) {
    const s = await pj.getStatus({ signal, onDropout });
    s.controlLink = 'pjlink';
    if (s.power !== 'on') return s;
    try { s.pattern = await native('QTS', { signal }); } catch { throwIfAborted(signal); s.pattern = null; }
    throwIfAborted(signal);
    return s;
  }

  return {
    ...pj,
    kind: 'panasonic',
    lensJog: { axes: ['h', 'v', 'focus', 'zoom'], speeds: ['slow', 'normal', 'fast'], mode: 'native-jog', stop: false, positionReadback: false },
    lensControls: { h: false, v: false, focus: false, zoom: false },
    patterns,
    get controlLink() { return link === 'pjlink' ? 'pjlink' : 'control-port'; },
    async getStatus({ signal } = {}) {
      if (link === 'control-port') {
        // Read the control port first so feedback stays fresh, then see whether PJLink is back.
        const status = await controlPortStatus(signal);
        if (now() < pjlinkRetryAt) return status;
        try { const full = await pjlinkStatus(signal, error => { throw error; }); link = 'pjlink'; return full; }
        catch { if (!signal?.aborted) pjlinkRetryAt = now() + pjlinkRetryMs; return status; }
      }
      let partial = null, pjlinkError = null;
      try {
        const status = await pjlinkStatus(signal, error => { pjlinkError = error; });
        if (!pjlinkError) return status;
        partial = status;
      } catch (error) { pjlinkError = error; }
      throwIfAborted(signal);
      // PJLink did not answer, or was lost after it gave power. If the control port answers, the
      // projector is reachable there. If not, a power reading PJLink did give still stands.
      let status;
      try { status = await controlPortStatus(signal); } catch { throwIfAborted(signal); if (partial) return partial; throw pjlinkError; }
      link = 'control-port'; pjlinkRetryAt = now() + pjlinkRetryMs;
      return status;
    },
    // Power and shutter follow the link that is currently answering. A command is sent once, on one link.
    async power(on, options) {
      if (link !== 'control-port') return pj.power(on, options);
      await native(on ? 'PON' : 'POF', options);
      return 'OK';
    },
    async shutter(closed, options) {
      if (link !== 'control-port') return pj.shutter(closed, options);
      await native(`OSH:${closed ? 1 : 0}`, options);
      return 'OK';
    },
    // Read-only temperatures for health reports; never part of the status poll.
    // A refused sensor reads as null; a dead connection stops the remaining queries.
    async healthReadings({ signal, onPartial } = {}) {
      let webDiagnostics;
      const sensors = [];
      for (const [n, id, label, role] of QTM_SENSORS) {
        let c = null;
        try { c = parseQtm(await native(`QTM:${n}`, { signal })); }
        catch (e) {
          if (transportFailure(e) || signal?.aborted) {
            if (!sensors.some((s) => Number.isFinite(s.c))) throw e;
            sensors.push({ id, label, role, c: null });
            return { sensors, webDiagnostics, readError: String(e.message || e) };
          }
        }
        sensors.push({ id, label, role, c });
        onPartial?.({ sensors: sensors.map((sensor) => ({ ...sensor })), webDiagnostics });
      }
      webDiagnostics = await readWeb({ signal });
      onPartial?.({ sensors: sensors.map(sensor => ({ ...sensor })), webDiagnostics });
      return { sensors, webDiagnostics };
    },
    async pattern(code, options) {
      const c = String(code).padStart(2, '0');
      if (!patterns[c]) throw new Error(`pattern ${c} not on this model`);
      await native(`OTS:${c}`, options);
      return 'OK';
    },
    // lens({ axis: 'h'|'v'|'focus'|'zoom', speed: 'slow'|'normal'|'fast', dir: '+'|'-' }) or lens({ op: 'home' })
    async lens(op = {}, options) {
      if (op.op === 'home') { await native('VXX:LNSI1=+00001', options); return 'OK'; }
      const n = LENS_AXIS[op.axis], s = LENS_SPEED[op.speed || 'normal'];
      if (n == null || s == null || !['+', '-'].includes(op.dir)) throw new Error('lens needs axis h|v|focus|zoom, speed slow|normal|fast, dir + or -');
      await native(`VXX:LNSI${n}=+00${s}0${op.dir === '+' ? 0 : 1}`, options);
      return 'OK';
    },
    async getPicture() {
      const out = {};
      for (const [k, d] of Object.entries(PICTURE)) {
        try { out[k] = d.codec.dec(await native(d.query)); } catch (e) { out[k] = null; out._error = e.message; }
      }
      return out;
    },
    async picture(key, value, options) {
      const d = PICTURE[key];
      if (!d) throw new Error(`unknown picture setting ${key}`);
      if (d.type === 'range' && (Number(value) < d.min || Number(value) > d.max || Number.isNaN(Number(value)))) throw new Error(`${key} must be ${d.min}..${d.max}`);
      if (d.type === 'enum' && !(String(value) in d.options)) throw new Error(`${key}: unknown option ${value}`);
      await native(`${d.set}:${d.codec.enc(value)}`, options);
      return 'OK';
    },
  };
}
