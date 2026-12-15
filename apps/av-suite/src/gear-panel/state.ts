import type { GearViewState } from './panel-host';
export const EQUIPMENT = 'etc-ion-universal-2x20' as const;
export const SMARTFADE = 'etc-smartfade-1248' as const;
export type Equipment = typeof EQUIPMENT | typeof SMARTFADE;
export function stateKey(viewId: string, panelId: string, equipment: Equipment = EQUIPMENT) { return `sbd.avSuite.gear.v1:${JSON.stringify(equipment === EQUIPMENT ? [viewId, panelId] : [viewId, panelId, equipment])}`; }
export function readState(storage: Pick<Storage, 'getItem'>, key: string, equipment: Equipment = EQUIPMENT): GearViewState | undefined {
  try {
    const raw = storage.getItem(key);
    if (!raw || raw.length > 32768) return;
    const state = JSON.parse(raw);
    if (!state || state.version !== 1 || state.equipment !== equipment) return;
    // Shape is checked here; the viewer still checks ids against its component catalog.
    return sanitizeState(state, equipment);
  } catch { return; } // Leave an unreadable value in place; never migrate another tool's data.
}
export function storeState(storage: Pick<Storage, 'setItem'>, key: string, state: GearViewState): boolean {
  try { const clean = sanitizeState(state, state?.equipment); if (!clean) return false; const raw = JSON.stringify(clean); if (raw.length > 32768) return false; storage.setItem(key, raw); return true; } catch { return false; }
}

const finite = (n: unknown, lo: number, hi: number): n is number => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;
const plain = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const ID = /^[\w.:-]{1,100}$/;
/* Host-side shape check for state crossing to or from the viewer: known fields
   with the right types and ranges only (the same limits as panel-contract.js
   normalizeViewState, without its component catalog). Anything else is dropped. */
export function sanitizeState(input: unknown, equipment: unknown): GearViewState | undefined {
  if (!plain(input) || input.version !== 1 || (equipment !== EQUIPMENT && equipment !== SMARTFADE) || input.equipment !== equipment) return;
  const state: GearViewState = { version: 1, equipment };
  const assemblies = equipment === SMARTFADE ? ['smartfade1248'] : ['combined', 'ion', 'wing'];
  if (typeof input.assembly === 'string' && assemblies.includes(input.assembly)) state.assembly = input.assembly as GearViewState['assembly'];
  if (typeof input.selected === 'string' && ID.test(input.selected)) state.selected = input.selected;
  for (const key of ['photo', 'inspector', 'index'] as const) if (typeof input[key] === 'boolean') state[key] = input[key] as boolean;
  if (input.interaction === 'orbit' || input.interaction === 'adjust') state.interaction = input.interaction;
  const c = input.camera;
  if (plain(c) && finite(c.yaw, -1000, 1000) && finite(c.pitch, .16, 1.55) && finite(c.distance, .15, 4) && Array.isArray(c.target) && c.target.length === 3 && c.target.every(n => finite(n, -5, 5))) {
    state.camera = { yaw: c.yaw, pitch: c.pitch, distance: c.distance, target: [c.target[0], c.target[1], c.target[2]] };
    if (finite(c.aspect, .05, 20)) state.camera.aspect = c.aspect;
  }
  if (plain(input.levels)) {
    state.levels = {};
    for (const [id, level] of Object.entries(input.levels).slice(0, 200)) if (ID.test(id) && finite(level, 0, 100)) state.levels[id] = Math.round(level);
  }
  return state;
}

const GEAR_PREFIX = 'sbd.avSuite.gear.v1:';
type ViewLike = { id: string; panels: { id: string; type: string }[] };
/* Gear state is per view and panel. A view made from the one on screen (Duplicate,
   Store as new) starts from that view's gear state instead of defaults, and a
   deleted view's gear state is removed so it does not pile up in storage. */
export function carryGearState(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>, previous: ViewLike[], next: ViewLike[], sourceViewId: string) {
  try {
    const before = new Set(previous.map(view => view.id)), after = new Set(next.map(view => view.id));
    for (const view of next) {
      if (before.has(view.id)) continue;
      for (const panel of view.panels) {
        if (!panel.type.startsWith('gear:')) continue;
        const equipment = panel.type.startsWith('gear:smartfade1248') ? SMARTFADE : EQUIPMENT;
        const from = storage.getItem(stateKey(sourceViewId, panel.id, equipment)), to = stateKey(view.id, panel.id, equipment);
        if (from !== null && storage.getItem(to) === null) storage.setItem(to, from);
      }
    }
    const removed = previous.filter(view => !after.has(view.id)).map(view => view.id);
    if (!removed.length) return;
    const stale: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(GEAR_PREFIX)) continue;
      try { const parts = JSON.parse(key.slice(GEAR_PREFIX.length)); if (Array.isArray(parts) && removed.includes(parts[0])) stale.push(key); } catch { /* not ours to judge */ }
    }
    for (const key of stale) storage.removeItem(key);
  } catch { /* gear state is a convenience; storage problems are reported where views are saved */ }
}
