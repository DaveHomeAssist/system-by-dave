import { COLS, fits, ROWS, workspaceSchema, type Panel, type PanelDef, type View } from "../../shared/av-console/layout";
import type { Pack, PackDef } from "../../shared/av-console/pack";
import { DEFAULT_VIEWS as calculatorViews } from "../../av-calculator/src/model";
import { SPECIALISTS, type Specialist } from "./packs";

/* Shell-owned views (docs/av-suite-shell.md). Panel types and view ids are
   namespaced `<app>:<name>`; application documents never hold them. The
   console opens on an empty Workspace view: call up any panels from there. */
export const WORKSPACE_KEY = "sbd.avSuite.workspace.v1";
export const LAYOUT_KEY = "sbd.avSuite.layout.v1";
export const TOOL_PREFIX = "tool";
export const SUITE_PREFIX = "suite";
export const BLANK_VIEW: View = { id: `${SUITE_PREFIX}:workspace`, name: "Workspace", panels: [] };

export const appOf = (id: string) => id.includes(":") ? id.slice(0, id.indexOf(":")) : "";
export const shortOf = (id: string) => id.slice(id.indexOf(":") + 1);
export const namespaced = (app: string, panel: Panel): Panel => ({ ...panel, id: `${app}:${panel.id}`, type: `${app}:${panel.type}` });

export function packLibrary(pack: Pick<Pack, "id" | "label" | "library">): PanelDef[] {
  return pack.library.map(def => ({ ...def, type: `${pack.id}:${def.type}`, key: def.type, app: pack.label }));
}
/* Display-time compatibility only: never rewrite stored layouts on opening.
   A former Calculator app tile becomes native controls inside its old bounds.
   Small tiles show Audio Delay; every other calculation remains in the menu. */
const MIN_CARD = 3;
export function nativePanels(panels: Panel[]): Panel[] {
  const occupied = new Set(panels.filter(panel => panel.type !== "tool:av-calculator").map(panel => panel.type));
  return panels.flatMap(panel => {
    if (panel.type !== "tool:av-calculator") return [panel];
    if (panel.w < 6 || panel.h < 6) {
      // A small tile shows Audio Delay; it grows to the card's 3 x 3 minimum when that space is free.
      const type = "calculator:audioCard";
      if (occupied.has(type)) return [];
      occupied.add(type);
      const w = Math.max(panel.w, MIN_CARD), h = Math.max(panel.h, MIN_CARD);
      const grown = { id: panel.id, type, x: Math.max(0, Math.min(panel.x, COLS - w)), y: Math.max(0, Math.min(panel.y, ROWS - h)), w, h };
      return [fits(grown, panels.filter(other => other.id !== panel.id)) ? grown : { ...panel, type }];
    }
    const defaults = calculatorViews[0].panels;
    return defaults.flatMap((child, index) => {
      const type = `calculator:${child.type}`;
      if (occupied.has(type)) return [];
      occupied.add(type);
      const x = Math.floor(child.x * panel.w / 12), y = Math.floor(child.y * panel.h / 8);
      return [{ id: index ? `${panel.id}:native:${index}` : panel.id, type, x: panel.x + x, y: panel.y + y, w: Math.floor((child.x + child.w) * panel.w / 12) - x, h: Math.floor((child.y + child.h) * panel.h / 8) - y }];
    });
  });
}
/* Specialist tools that have no native pack yet are offered as chrome-less
   panels of their own pages (Dave, 2026-10-15); each leaves the chooser the
   day it gains a pack, as AV Calculator did. */
export function specialistLibrary(specialists: Specialist[] = SPECIALISTS): PanelDef[] {
  return specialists.map(tool => ({ type: `${TOOL_PREFIX}:${tool.id}`, key: tool.id, name: tool.label, group: "Utilities" as const, description: tool.description, minW: tool.minW, minH: tool.minH, app: "Show tools", keywords: tool.id === "throwline" ? "throw projector lens" : tool.id === "led-wall-calculator" ? "led wall cabinet raster" : "" }));
}
export function defaultViews(packs: PackDef[], specialists: Specialist[] = SPECIALISTS): View[] {
  return [
    BLANK_VIEW,
    ...packs.flatMap(pack => pack.defaultViews.map(view => ({ id: `${pack.id}:${view.id}`, name: view.name, panels: view.panels.map(panel => namespaced(pack.id, panel)) }))),
    ...specialists.map(tool => ({ id: `${TOOL_PREFIX}:${tool.id}`, name: tool.label, panels: [{ id: `${TOOL_PREFIX}:${tool.id}:main`, type: `${TOOL_PREFIX}:${tool.id}`, x: 0, y: 0, w: 12, h: 8 }] })),
  ];
}
/* Stored views plus any default view that a newer pack adds, in memory only.
   Each stored view is read on its own: one unreadable view (or an unknown field
   from a newer build) never discards the rest. Duplicate ids keep the first.
   When anything could not be read, the original text is copied to BACKUP_KEY
   before any later write; if that copy cannot be made, or the document is a
   version this build does not know, `protect` keeps every write in memory so
   the stored copy is never overwritten. */
export const BACKUP_KEY = `${WORKSPACE_KEY}.backup`;
const viewSchema = workspaceSchema.shape.views.element;
export type LoadedViews = { views: View[]; error?: string; protect?: boolean };
function readView(input: unknown): View | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  const panels = Array.isArray(value.panels) ? value.panels.flatMap(item => {
    if (!item || typeof item !== "object") return [];
    const panel = item as Record<string, unknown>;
    const picked = { id: panel.id, type: panel.type, x: panel.x, y: panel.y, w: panel.w, h: panel.h } as Panel;
    // A panel stored past the grid edge moves back inside it when its size still fits.
    if (typeof picked.w === "number" && typeof picked.x === "number" && picked.w <= COLS && picked.x + picked.w > COLS) picked.x = COLS - picked.w;
    if (typeof picked.h === "number" && typeof picked.y === "number" && picked.h <= ROWS && picked.y + picked.h > ROWS) picked.y = ROWS - picked.h;
    return [picked];
  }) : value.panels;
  const parsed = viewSchema.safeParse({ id: value.id, name: value.name, panels });
  return parsed.success ? parsed.data : null;
}
export function loadViews(storage: Pick<Storage, "getItem"> & Partial<Pick<Storage, "setItem">>, defaults: View[]): LoadedViews {
  let raw: string | null = null;
  try { raw = storage.getItem(WORKSPACE_KEY); } catch { return { views: defaults, error: "Browser storage is unavailable. Views stay in this visit." }; }
  if (raw === null) return { views: defaults };
  let document: unknown = null;
  try { document = JSON.parse(raw); } catch { /* handled below */ }
  const list = document && typeof document === "object" && (document as { version?: unknown }).version === 1 && Array.isArray((document as { views?: unknown }).views) ? (document as { views: unknown[] }).views : null;
  const read: View[] = [];
  let skipped = 0;
  for (const item of list || []) {
    const view = readView(item);
    if (!view || read.some(existing => existing.id === view.id)) { skipped++; continue; }
    read.push(view);
  }
  const unreadable = list === null;
  let backedUp = !unreadable && skipped === 0 && JSON.stringify((document as { views: unknown[] }).views) === JSON.stringify(read);
  if (!backedUp) {
    try {
      const existing = storage.getItem(BACKUP_KEY);
      // An earlier, different backup is never replaced: this copy gets its own key.
      const key = existing === null || existing === raw ? BACKUP_KEY : `${BACKUP_KEY}.${Date.now()}`;
      if (storage.getItem(key) !== raw) storage.setItem?.(key, raw);
      backedUp = storage.getItem(key) === raw;
    } catch { backedUp = false; }
  }
  const version = document && typeof document === "object" ? (document as { version?: unknown }).version : undefined;
  const protect = !backedUp || (version !== undefined && version !== 1);
  const stored = read.map(view => ({ ...view, panels: nativePanels(view.panels) }));
  const missing = defaults.filter(view => !stored.some(existing => existing.id === view.id) && !stored.some(existing => appOf(existing.id) === appOf(view.id) && view.panels.length > 0 && view.panels.every(panel => existing.panels.some(p => p.type === panel.type))));
  const views = [...stored, ...missing];
  // The empty Workspace view always leads, so the console can open blank.
  const ordered = [...views.filter(view => view.id === BLANK_VIEW.id), ...views.filter(view => view.id !== BLANK_VIEW.id)];
  if (unreadable) return { views: ordered, protect, error: protect ? "Stored console views could not be read; defaults are shown. The stored copy is left untouched and changes stay for this visit." : "Stored console views could not be read; defaults are shown. A backup of the stored copy was kept on this device." };
  if (skipped) return { views: ordered, protect, error: `${skipped} stored view${skipped === 1 ? "" : "s"} could not be read and ${skipped === 1 ? "is" : "are"} not shown. ${protect ? "The stored copy is left untouched and changes stay for this visit." : "A backup of the stored copy was kept on this device."}` };
  return { views: ordered, protect: protect || undefined };
}
export function saveViews(storage: Pick<Storage, "setItem" | "getItem">, views: View[]) {
  const raw = JSON.stringify({ version: 1, views });
  storage.setItem(WORKSPACE_KEY, raw);
  if (storage.getItem(WORKSPACE_KEY) !== raw) throw Error("Console views could not be verified after writing.");
}
/* The application a view belongs to: its id prefix, or for a view the engine
   named itself (Store as new, Duplicate, New view) the application owning
   most of its panels; an empty view belongs to the suite Workspace. */
export function viewApp(view: View | undefined): string {
  if (!view) return "";
  if (view.id === "tool:av-calculator") return "calculator";
  const prefix = appOf(view.id);
  if (prefix) return prefix;
  const counts = new Map<string, number>();
  // Gear 3D panels belong to Equipment Lab; panels of no known application do not claim the view.
  for (const panel of view.panels) { const type = appOf(panel.type), app = type === "gear" ? "equipment-lab" : type; if (app) counts.set(app, (counts.get(app) || 0) + 1); }
  let best = SUITE_PREFIX, max = 0;
  for (const [app, count] of counts) if (count > max) { best = app; max = count; }
  return best;
}
/* The specialist a tool view belongs to: its id, or for a view the engine
   named itself the tool with most panels. Empty for non-tool views. */
export function viewTool(view: View | undefined): string {
  if (!view || viewApp(view) !== TOOL_PREFIX) return "";
  if (appOf(view.id) === TOOL_PREFIX) return shortOf(view.id);
  const counts = new Map<string, number>();
  for (const panel of view.panels) if (appOf(panel.type) === TOOL_PREFIX) { const id = shortOf(panel.type); counts.set(id, (counts.get(id) || 0) + 1); }
  let best = "", max = 0;
  for (const [id, count] of counts) if (count > max) { best = id; max = count; }
  return best;
}
