import { emptyPlan, validatePlan, KEY, type ShopPlan, type ShopItem } from '../../../the-shop/model.mjs';
import { workspaceSchema, type Workspace, type PanelDef, type View } from '../../shared/av-console/layout';

export type Plan = ShopPlan & { workspace?: Workspace };
export const DRAFT_KEY = 'sbd.shop.draft.v1';
export const LAYOUT_KEY = 'sbd.shop.layout.v1';
export const LIBRARY: PanelDef[] = [
  { type: 'worklist', name: 'Worklist', group: 'Common', description: 'Filter and select prep, pack, load in and strike work.', minW: 3, minH: 3, lit: true },
  { type: 'inspector', name: 'Item inspector', group: 'Common', description: 'Edit the selected item, quantities, ownership and blockers.', minW: 3, minH: 3 },
  { type: 'document', name: 'Project', group: 'Utilities', description: 'Plan name, Save, export, restore and copies from Gear Prep, Truck Pack, Load In or Strike plans.', minW: 3, minH: 3 },
];
export const DEFAULT_VIEWS: View[] = [
  { id: 'work', name: 'Work', panels: [
    { id: 'worklist', type: 'worklist', x: 0, y: 0, w: 5, h: 8 },
    { id: 'inspector', type: 'inspector', x: 5, y: 0, w: 7, h: 8 },
  ] },
  { id: 'manage', name: 'Manage', panels: [{ id: 'document', type: 'document', x: 0, y: 0, w: 12, h: 8 }] },
];
// Keep the pure logistics model unchanged; validate optional presentation data here.
export function parsePlan(value: unknown): Plan {
  const plan = validatePlan(value);
  const workspace = (value as { workspace?: unknown }).workspace;
  return workspace === undefined ? plan : { ...plan, workspace: workspaceSchema.parse(workspace) };
}
export function retainWorkspace(current: Plan, next: ShopPlan): Plan {
  return current.workspace ? { ...next, workspace: current.workspace } : next;
}
// Normalize only an explicitly applied edit, never saved imports or retained originals.
export function normalizeItemEdit(item: ShopItem): ShopItem {
  return { ...item, title: item.title.trim(), caseId: item.caseId.trim(), department: item.department.trim(), owner: item.owner.trim(), location: item.location.trim(), destination: item.destination.trim(), notes: item.notes.trim(), blocker: item.blocker.trim() };
}
export function loadPlan(storage: Pick<Storage, 'getItem'>) {
  let raw: string | null = null;
  try { raw = storage.getItem(KEY); return { raw, plan: raw === null ? emptyPlan() : parsePlan(JSON.parse(raw)), error: '' }; }
  catch { return { raw, plan: emptyPlan(), error: raw === null ? 'Browser storage is unavailable. Export work before leaving; Save is disabled until storage is available.' : 'Saved plan could not be opened. Export its original bytes, then review a valid Shop backup before Save.' }; }
}
export function savePlan(storage: Pick<Storage, 'getItem' | 'setItem'>, plan: Plan, baseline: string | null, preserveOriginal = false) {
  if (storage.getItem(KEY) !== baseline) throw Error('Saved plan changed in another tab. Export this work, then reload.');
  const raw = JSON.stringify(parsePlan(plan));
  if (preserveOriginal && baseline !== null) {
    const recoveryKey = `sbd.shop.recovery.${crypto.randomUUID()}`;
    storage.setItem(recoveryKey, baseline);
    if (storage.getItem(recoveryKey) !== baseline) throw Error('Could not preserve the unreadable original.');
  }
  storage.setItem(KEY, raw);
  if (storage.getItem(KEY) !== raw) throw Error('Save could not be verified. Keep this tab open and export your work.');
  return raw;
}
export function quantityLabel(item: ShopItem) {
  return `Requested ${item.requestedQty ?? 'unknown'} · Packed ${item.packedQty ?? 'not counted'}${item.requestedQty !== null && item.packedQty !== null ? ` / ${item.requestedQty}${item.packedQty < item.requestedQty ? ' (partial)' : ''}` : ''}`;
}
// Held covers the Hold status and any item with a blocker, so the Hold filter returns
// exactly what the held / blocked count reports.
export function isHeld(item: ShopItem) { return item.status === 'hold' || Boolean(item.blocker.trim()); }
export function shortBy(item: ShopItem) { return item.requestedQty !== null && item.packedQty !== null ? Math.max(0, item.requestedQty - item.packedQty) : null; }
// Marked ready is the operator's status. Dispatch ready also needs no blocker and a full,
// counted quantity when one was requested.
export function isDispatchReady(item: ShopItem) {
  if (item.status !== 'ready' || isHeld(item)) return false;
  if (item.requestedQty === null) return true;
  return item.packedQty !== null && item.packedQty >= item.requestedQty;
}
export function readinessNote(item: ShopItem) {
  if (item.status !== 'ready' || isDispatchReady(item)) return '';
  const short = shortBy(item);
  return ['Marked ready, not dispatch ready', item.blocker.trim() && 'blocker open', short ? `short ${short}` : item.requestedQty !== null && item.packedQty === null ? 'packed not counted' : ''].filter(Boolean).join(' · ');
}
export function shopCounts(items: ShopItem[]) {
  return { working: items.filter(item => item.status === 'working').length, held: items.filter(isHeld).length, markedReady: items.filter(item => item.status === 'ready').length, dispatchReady: items.filter(isDispatchReady).length };
}
export function filterItems(items: ShopItem[], phase: string, status: string, search: string) {
  const query = search.trim().toLowerCase();
  return items.filter(item => (phase === 'all' || item.phase === phase) && (status === 'all' || (status === 'hold' ? isHeld(item) : item.status === status)) && (!query || [item.title, item.caseId, item.department, item.owner, item.location, item.destination, item.blocker].join(' ').toLowerCase().includes(query)));
}
