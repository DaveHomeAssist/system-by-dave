import { GEAR_PANELS, GearViewerPanel, gearHref } from './gear-panel/GearViewerPanel';
import { carryGearState as carryGear } from './gear-panel/state';
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ErrorBoundary } from "./ErrorBoundary";
import { TopicMenu } from "../../shared/av-console/TopicMenu";
import { ConsoleWorkspace, useConsoleWorkspace } from "../../shared/av-console/Workspace";
import { readLayout, writeLayout, type LayoutState } from "../../shared/av-console/drafts";
import { overlaps, type Panel, type View } from "../../shared/av-console/layout";
import { CONTEXT_KEYS, showContext, type Pack, type PackHost } from "../../shared/av-console/pack";
import { groupIcons, PACKS, SPECIALISTS, specialistHref } from "./packs";
import { storageState } from "./storage";
import { appOf, BLANK_VIEW, defaultViews, LAYOUT_KEY, loadViews, nativePanels, packLibrary, saveViews, shortOf, specialistLibrary, SUITE_PREFIX, TOOL_PREFIX, viewApp, viewTool } from "./views";

/* AV Suite shell (docs/av-suite-shell.md): one console. Every application is a
   native panel pack mounted here; specialist tools without a pack yet are
   chrome-less panels of their own pages (Dave, 2026-10-15). The Rail recalls
   each application's views in this same workspace. */
const RAIL_SELECT_EVENT = "sbd:rail-console-select";
const RAIL_ACTIVE_EVENT = "sbd:console-snapshot-active";
const FOCUS_KEY = "sbd.avSuite.focus.v1";
/* First-visit explainer (AUD-004): shown only when this browser has no saved console
   state and the visit is not a deep link. Dismissing it (or following one of its
   links) is remembered; saved console state (sbd.avSuite.*) also marks a returning
   visitor. Other tools on this site keep their own keys and do not count. It sits in
   the page flow above the workspace, never over it. */
const SUITE_KEY_PREFIX = "sbd.avSuite.";
const INTRO_KEY = "sbd.avSuite.intro.v1";
const PHONE_INTRO = "(max-width: 719px)";
// A phone held sideways is tablet width with room for one row of panels. Under this height a view of
// three or more panels shows one panel with the switcher; one or two stay side by side (PHONE-LANDSCAPE-1).
const SHORT_HEIGHT = 500;
const SIDE_BY_SIDE = 2;
function firstVisit(): boolean {
  const query = new URLSearchParams(location.search);
  if (query.has("app") || query.has("gear") || query.has("sbdEmbed")) return false;
  try {
    if (localStorage.getItem(INTRO_KEY)) return false;
    for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (key !== INTRO_KEY && key?.startsWith(SUITE_KEY_PREFIX)) return false; }
  } catch { /* storage blocked: show it; dismissal then lasts for this visit */ }
  return true;
}
const PALETTES = ["light", "dark", "white", "black"] as const;
type Palette = typeof PALETTES[number];
type ThemeMode = Palette | "system";
type Status = { app: string; text: string; error: boolean };
/* One line per state js/av-offline.js can report, so a cache that failed or
   cannot exist never reads as "preparing" in the Status menu. */
const OFFLINE_STATUS: Record<string, string> = {
  ready: "Offline ready.",
  preparing: "Offline cache preparing.",
  partial: "Offline not ready. Stay online.",
  error: "Offline unavailable. Keep your connection.",
  unavailable: "Offline use is not available in this browser.",
  unknown: "Offline status unknown. Keep your connection.",
};
// js/av-offline.js reports within a few seconds; silence past this means it never loaded or ran.
const OFFLINE_SILENT_MS = 20000;
const THEME_KEY = "av-theme-mode.v1";
const DEFAULT_THEME: ThemeMode = "dark";
/* Applies a theme to the page: data-av-theme and the theme-color metas. */
function applyTheme(value: ThemeMode) {
  document.documentElement.dataset.avTheme = value;
  for (const meta of Array.from(document.querySelectorAll<HTMLMetaElement>("meta[data-av-theme-color]"))) meta.media = value === "system" ? (["light", "dark"].includes(meta.dataset.avThemeColor || "") ? `(prefers-color-scheme: ${meta.dataset.avThemeColor})` : "not all") : meta.dataset.avThemeColor === value ? "all" : "not all";
}
/* A draft's saved time, or null when the stored value is not a real date. */
function draftTime(at: string): string | null {
  const date = new Date(at);
  return Number.isFinite(date.getTime()) ? date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null;
}

declare global {
  interface Window {
    AVOffline?: { prepare(repair?: boolean): Promise<boolean> };
    AVShowSite?: { set(enabled: boolean): boolean };
  }
}

function railRef(app: string, toolId?: string) {
  if (app === SUITE_PREFIX) return "toolbox";
  if (app === TOOL_PREFIX) { const tool = SPECIALISTS.find(entry => entry.id === toolId); return tool?.consoleId ? `console:${tool.consoleId}` : `tool:${toolId}`; }
  const pack = PACKS.find(entry => entry.id === app);
  return pack ? `console:${pack.consoleId}` : "";
}
/* A specialist panel is its own page with the show context forwarded and its
   chrome hidden; nothing else from this page's query reaches it. */
function contextHref(href: string, embed: boolean) {
  const target = new URL(href, location.origin);
  const source = new URLSearchParams(location.search);
  for (const key of CONTEXT_KEYS) if (source.has(key)) target.searchParams.set(key, source.get(key)!);
  if (embed) target.searchParams.set("sbdEmbed", "panel");
  return `${target.pathname}${target.search}${target.hash}`;
}
const embedHref = (href: string) => contextHref(href, true);

export function App() {
  const workspace = useRef<ReturnType<typeof useConsoleWorkspace> | null>(null);
  const [status, setStatus] = useState<Status>({ app: "", text: "Pick an application on the Rail, or add any panel to this view.", error: false });
  const [hosts] = useState<Record<string, PackHost>>(() => Object.fromEntries(PACKS.map(def => [def.id, {
    show: (type: string) => workspace.current?.show(`${def.id}:${type}`) ?? false,
    notify: (text: string, error = false) => setStatus({ app: def.label, text, error }),
    resetLayout: () => { workspace.current?.setMax({}); },
    panels: () => (workspace.current?.panels || []).filter(panel => appOf(panel.type) === def.id).map(panel => shortOf(panel.type)),
    mode: () => workspace.current?.mode || "desktop",
  }])));
  // PACKS is a module constant, so this hook order never changes between renders.
  const packs: Pack[] = PACKS.map(def => def.use(hosts[def.id]));
  const library = useMemo(() => [...PACKS.flatMap(packLibrary), ...specialistLibrary(), ...GEAR_PANELS], []);
  const chooserIcons = useMemo(() => groupIcons(), []);
  const [initialViews] = useState(() => loadViews(localStorage, defaultViews(PACKS)));
  const [views, setViews] = useState<View[]>(initialViews.views);
  const [layoutPersist] = useState(() => {
    let initial: LayoutState | null = null; try { initial = readLayout(localStorage, LAYOUT_KEY); } catch { /* reported on write */ }
    if (initial) initial = { ...initial, live: Object.fromEntries(Object.entries(initial.live).map(([id, panels]) => [id, nativePanels(panels)])) };
    return { initial, save: (state: LayoutState) => { let ok = false; try { ok = writeLayout(localStorage, LAYOUT_KEY, state); } catch { /* report below */ } if (!ok) setStatus({ app: "", text: "Layout could not be saved. This arrangement is available for this visit only.", error: true }); } };
  });
  const [shortScreen, setShortScreen] = useState(() => window.innerHeight < SHORT_HEIGHT);
  useEffect(() => { const resize = () => setShortScreen(window.innerHeight < SHORT_HEIGHT); window.addEventListener("resize", resize); return () => window.removeEventListener("resize", resize); }, []);
  const sized = useConsoleWorkspace(views, library, layoutPersist);
  // Packs read the presentation through their host, so they are told what the operator actually sees.
  const ws = sized.mode === "tablet" && shortScreen && sized.panels.length > SIDE_BY_SIDE ? { ...sized, mode: "phone" as const } : sized;
  workspace.current = ws;
  const activeApp = viewApp(ws.view);
  const activeTool = viewTool(ws.view);
  const activePack = packs.find(pack => pack.id === activeApp);
  // The view each application or specialist was last on, so the Rail recalls stored arrangements, not defaults.
  const lastView = useRef<Record<string, string>>({});
  const viewsRef = useRef(views); viewsRef.current = views;
  useEffect(() => {
    if (activeApp) lastView.current[activeApp === TOOL_PREFIX ? `${TOOL_PREFIX}:${activeTool}` : activeApp] = ws.viewId;
    const ref = railRef(activeApp, activeTool);
    if (ref) window.dispatchEvent(new CustomEvent(RAIL_ACTIVE_EVENT, { detail: { ref } }));
  }, [ws.viewId, activeApp, activeTool]);
  // A status line from one application does not follow the operator into another.
  useEffect(() => {
    const label = activePack?.label;
    setStatus(current => current.app && current.app !== label && PACKS.some(def => def.label === current.app) ? { app: "", text: "Pick an application on the Rail, or add any panel to this view.", error: false } : current);
  }, [activeApp]);
  const requestedGearOpened = useRef(false);
  // The views-load problem stays on screen as its own notice; later status lines never replace it.
  const [viewsNotice, setViewsNotice] = useState(initialViews.error || "");
  // A ?gear= panel opens after any ?app= view switch has rendered, so it lands in the view on screen.
  const [pendingGear, setPendingGear] = useState<{ gear: string; retried: boolean } | null>(null);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const requested = query.get("app");
    if (requested === "show-ops" && query.get("start") === "gig") openGigPicker();
    else if (requested && !openApp(requested)) setStatus({ app: "", text: `This link asks for "${requested.slice(0, 40)}", which this console does not have. Pick an application on the Rail.`, error: true });
    const gear = query.get("gear");
    if ((gear === "ion" || gear === "wing" || gear === "smartfade1248" || gear === "smartfade1248-second") && !requestedGearOpened.current) {
      requestedGearOpened.current = true;
      setPendingGear({ gear, retried: false });
    }
  }, []);
  useEffect(() => {
    if (!pendingGear) return;
    setPendingGear(null);
    if (ws.show(`gear:${pendingGear.gear}`)) return;
    // No room in the view on screen: open the gear panel in the empty Workspace view instead.
    const blank = viewsRef.current.find(view => view.id === BLANK_VIEW.id);
    if (!pendingGear.retried && blank && ws.viewId !== blank.id) { ws.setViewId(blank.id); setPendingGear({ ...pendingGear, retried: true }); return; }
    setStatus({ app: "Equipment Lab", text: "No room in this view. Add the gear panel to an empty workspace area.", error: true });
  }, [pendingGear, ws.viewId]);
  function openGigPicker() {
    if (ws.show("show-ops:document")) {
      setStatus({ app: "Show Ops", text: "Choose a gig type to preview its sample.", error: false });
      requestAnimationFrame(() => document.querySelector<HTMLSelectElement>("[data-gig-picker]")?.focus());
    } else {
      setStatus({ app: "Show Ops", text: "Open a view with space for the Project panel to browse gig samples.", error: true });
    }
  }
  function openApp(id: string): boolean {
    const current = viewsRef.current;
    if (id === "toolbox" || id === "workspace") {
      const blank = current.find(view => view.id === BLANK_VIEW.id);
      if (!blank) return false;
      ws.setViewId(blank.id); setStatus({ app: "", text: "Empty workspace. Add any panel, or pick an application on the Rail.", error: false }); return true;
    }
    const pack = PACKS.find(entry => entry.id === id || entry.consoleId === id);
    if (pack) {
      const target = current.find(view => view.id === lastView.current[pack.id]) || current.find(view => viewApp(view) === pack.id);
      if (!target) return false;
      ws.setViewId(target.id); setStatus({ app: pack.label, text: `${pack.label} ready.`, error: false }); return true;
    }
    const tool = SPECIALISTS.find(entry => entry.id === id || entry.consoleId === id);
    if (!tool) return false;
    const key = `${TOOL_PREFIX}:${tool.id}`;
    const target = current.find(view => view.id === lastView.current[key]) || current.find(view => view.id === key) || current.find(view => viewTool(view) === tool.id);
    if (!target) return false;
    ws.setViewId(target.id); setStatus({ app: tool.label, text: `${tool.label} opened as a panel. Open full for its own page.`, error: false }); return true;
  }
  useEffect(() => {
    (window as Window & { SBD_PANEL_INDEX?: { type: string; name: string; description: string; keywords?: string; app?: string }[] }).SBD_PANEL_INDEX = library.map(def => ({ type: def.type, name: def.name, description: def.description, keywords: def.keywords, app: def.app }));
  }, [library]);
  useEffect(() => {
    const openPanel = (event: Event) => {
      const type = (event as CustomEvent<{ type?: string }>).detail?.type;
      if (!type) return;
      if (ws.show(type)) event.preventDefault();
    };
    window.addEventListener("sbd:rail-open-panel", openPanel);
    return () => window.removeEventListener("sbd:rail-open-panel", openPanel);
  }, [ws]);
  useEffect(() => {
    const select = (event: Event) => {
      const detail = (event as CustomEvent<{ ref?: string }>).detail;
      const ref = detail?.ref || "";
      const id = ref.slice(ref.indexOf(":") + 1);
      if (openApp(id)) event.preventDefault();
    };
    window.addEventListener(RAIL_SELECT_EVENT, select);
    return () => window.removeEventListener(RAIL_SELECT_EVENT, select);
  }, []);
  useEffect(() => {
    const leave = (event: BeforeUnloadEvent) => { if (packs.some(pack => pack.dirty || pack.pending)) { event.preventDefault(); event.returnValue = ""; } };
    window.addEventListener("beforeunload", leave); return () => window.removeEventListener("beforeunload", leave);
  }, [packs.map(pack => pack.dirty || pack.pending).join(",")]);
  const systemQuery = useMemo(() => matchMedia("(prefers-color-scheme: dark)"), []);
  const [systemPalette, setSystemPalette] = useState<Palette>(() => systemQuery.matches ? "dark" : "light");
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const value = document.documentElement.dataset.avTheme;
    return value === "system" || PALETTES.includes(value as Palette) ? value as ThemeMode : "dark";
  });
  const [focusMode, setFocusMode] = useState(() => {
    let active = false; try { active = localStorage.getItem(FOCUS_KEY) === "true"; } catch { /* focus remains available for this visit */ }
    document.documentElement.dataset.avFocus = active ? "true" : "false";
    return active;
  });
  useEffect(() => {
    const receive = (event: MediaQueryListEvent) => setSystemPalette(event.matches ? "dark" : "light");
    systemQuery.addEventListener("change", receive); return () => systemQuery.removeEventListener("change", receive);
  }, [systemQuery]);
  useEffect(() => {
    // Another tab changed (or cleared) the theme: follow it, theme-color metas included.
    const receive = (event: StorageEvent) => {
      if (event.key !== THEME_KEY && event.key !== null) return;
      const value = event.key === null ? null : event.newValue;
      const next: ThemeMode = value === "system" || PALETTES.includes(value as Palette) ? value as ThemeMode : DEFAULT_THEME;
      applyTheme(next); setTheme(next);
    };
    window.addEventListener("storage", receive); return () => window.removeEventListener("storage", receive);
  }, []);
  function changeTheme(value: ThemeMode) {
    applyTheme(value); setTheme(value);
    try { localStorage.setItem(THEME_KEY, value); } catch { setStatus({ app: "", text: "Theme changed for this visit; browser preferences could not be saved.", error: true }); }
  }
  /* One tap between light and dark, beside Menu. White and Black swap with each other; Follow system stays in Appearance. */
  const shownPalette: Palette = theme === "system" ? systemPalette : theme;
  const lightShown = shownPalette === "light" || shownPalette === "white";
  function toggleLight() {
    changeTheme(shownPalette === "white" ? "black" : shownPalette === "black" ? "white" : lightShown ? "dark" : "light");
  }
  function toggleFocus() {
    const next = !focusMode;
    document.documentElement.dataset.avFocus = next ? "true" : "false"; setFocusMode(next);
    try { localStorage.setItem(FOCUS_KEY, String(next)); } catch { setStatus({ app: "", text: "Focus mode changed for this visit; browser preferences could not be saved.", error: true }); }
  }
  function storeViews(next: View[], text: string) {
    const previous = viewsRef.current;
    setViews(next);
    // Stored views that could not be read are never overwritten (see loadViews): changes stay for this visit.
    if (initialViews.protect) { setStatus({ app: "", text: `${text.replace(/ Save to keep it\.?/, "")} It lasts for this visit; the stored views are left untouched.`, error: true }); return; }
    try { saveViews(localStorage, next); }
    catch (error) {
      const full = error instanceof DOMException && (error.name === "QuotaExceededError" || error.code === 22);
      setStatus({ app: "", text: full ? "This browser's storage is full, so views could not be saved. They stay for this visit." : "Views could not be saved in this browser. They stay for this visit.", error: true });
      return;
    }
    setStatus({ app: "", text: text.replace(/ in the plan/, " in this console").replace(/ Save to keep it\.?/, ""), error: false });
    carryGearState(previous, next, ws.viewId);
  }
  function carryGearState(previous: View[], next: View[], sourceViewId: string) { carryGear(localStorage, previous, next, sourceViewId); }
  // Each panel body renders inside its own boundary: one failing panel shows a notice, the rest keep working.
  function guard(label: string, body: ReactNode) { return <ErrorBoundary scope="panel" label={label}>{body}</ErrorBoundary>; }
  function render(type: string, panel: Panel) {
    let result: ReturnType<typeof renderPanel>;
    try { result = renderPanel(type, panel); }
    catch (error) { console.error("AV by Dave panel error", error); result = { body: <p className="muted" role="alert">This panel could not open. The rest of the workspace is unaffected.</p> }; }
    const label = library.find(def => def.type === type)?.name;
    return { ...result, body: guard(label || "This panel", result.body) };
  }
  function renderPanel(type: string, panel: Panel) {
    const app = appOf(type), short = shortOf(type);
    if (app === "gear" && (short === "ion" || short === "wing" || short === "smartfade1248" || short === "smartfade1248-second")) return {
      body: <GearViewerPanel viewId={ws.viewId} panelId={panel.id} gear={short} theme={theme === "system" ? systemPalette : theme} />,
      context: "Private gear viewer · local practice only",
      actions: <a className="suite-app-open" href={gearHref(short)} target="_blank" rel="noopener noreferrer">Open full</a>,
    };
    if (app === TOOL_PREFIX) {
      const tool = SPECIALISTS.find(entry => entry.id === short);
      if (!tool) return { body: <p className="muted">This tool is not available.</p> };
      const href = specialistHref(tool);
      return { body: <iframe className="suite-app-frame" src={embedHref(href)} title={tool.label} />, context: "Own page and saved data", actions: <a className="suite-app-open" href={contextHref(href, false)} target="_blank" rel="noreferrer">Open full</a> };
    }
    const pack = packs.find(entry => entry.id === app);
    return pack ? pack.render(short, panel) : { body: <p className="muted">This panel is not available.</p> };
  }
  const viewTabs = views.filter(view => viewApp(view) === activeApp && (activeApp !== TOOL_PREFIX || viewTool(view) === activeTool));
  const packQuick = activePack ? activePack.quick.map(item => ({ ...item, type: `${activePack.id}:${item.type}` })) : [];
  // With one panel on screen the switcher is the way to the others, so it also lists the panels in this
  // view that the application's own list leaves out: another department's, or any in the blank Workspace.
  const quick = ws.mode !== "phone" ? packQuick : [...packQuick, ...ws.panels.filter((panel, index, all) => !packQuick.some(item => item.type === panel.type) && all.findIndex(other => other.type === panel.type) === index).map(panel => {
    const def = library.find(entry => entry.type === panel.type);
    return { type: panel.type, label: def ? (def.app && def.app !== activePack?.label ? `${def.app}: ${def.name}` : def.name) : shortOf(panel.type) };
  })];
  const activeTitle = activePack ? activePack.label : SPECIALISTS.find(entry => entry.id === activeTool)?.label || "AV by Dave";
  // Readiness as js/av-offline.js reports it. Offline ready is withheld until a
  // service worker actually controls this page.
  const [offline, setOffline] = useState(document.documentElement.dataset.workspaceOffline || "");
  const [showSite, setShowSite] = useState(document.documentElement.dataset.avShowSite === "true");
  const [inventory, setInventory] = useState({ total: 0, missing: 0 });
  const [checking, setChecking] = useState(false);
  async function checkFieldCache() {
    setChecking(true);
    try { await window.AVOffline?.prepare(true); } finally { setChecking(false); }
  }
  const [persisted, setPersisted] = useState(document.documentElement.dataset.storagePersisted || "");
  const [controlled, setControlled] = useState(() => Boolean(navigator.serviceWorker?.controller));
  const [installEvent, setInstallEvent] = useState<{ prompt: () => Promise<void> } | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => { setOffline(root.dataset.workspaceOffline || ""); setPersisted(root.dataset.storagePersisted || "");
      setInventory({ total: Number(root.dataset.workspaceOfflineTotal) || 0, missing: Number(root.dataset.workspaceOfflineMissing) || 0 });
      setShowSite(root.dataset.avShowSite === "true");
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-workspace-offline", "data-workspace-offline-total", "data-workspace-offline-missing", "data-storage-persisted", "data-av-show-site"] });
    const worker = navigator.serviceWorker;
    const onController = () => setControlled(Boolean(worker?.controller));
    worker?.addEventListener("controllerchange", onController);
    const onInstall = (event: Event) => { event.preventDefault(); setInstallEvent(event as unknown as { prompt: () => Promise<void> }); };
    window.addEventListener("beforeinstallprompt", onInstall);
    return () => { observer.disconnect(); worker?.removeEventListener("controllerchange", onController); window.removeEventListener("beforeinstallprompt", onInstall); };
  }, []);
  const [offlineSilent, setOfflineSilent] = useState(false);
  useEffect(() => {
    if (offline) { setOfflineSilent(false); return; }
    const timer = setTimeout(() => setOfflineSilent(true), OFFLINE_SILENT_MS);
    return () => clearTimeout(timer);
  }, [offline]);
  const offlineLabel = !offline && offlineSilent ? OFFLINE_STATUS.unknown : offline === "ready" && controlled ? (inventory.missing ? `Console saved. ${inventory.missing} offline file${inventory.missing === 1 ? "" : "s"} missing.` : OFFLINE_STATUS.ready) : offline === "ready" ? OFFLINE_STATUS.preparing : (OFFLINE_STATUS[offline] || OFFLINE_STATUS.preparing);
  const storageLabel = persisted === "true" ? "Storage kept on this device." : persisted === "false" ? "Storage can be cleared by this browser." : "Checking whether this browser will keep saved shows.";
  async function promptInstall() { if (!installEvent) return; await installEvent.prompt(); setInstallEvent(null); }
  const [intro, setIntro] = useState(firstVisit);
  // Phone widths start collapsed so the workspace switcher is not pushed down.
  // The heading button opens it again. Dismiss is what remembers a first visit.
  const [introOpen, setIntroOpen] = useState(() => typeof matchMedia !== "function" || !matchMedia(PHONE_INTRO).matches);
  function closeIntro(moveFocus: boolean) {
    setIntro(false);
    try { localStorage.setItem(INTRO_KEY, "dismissed"); } catch { /* dismissed for this visit */ }
    if (moveFocus) requestAnimationFrame(() => document.getElementById("workspace")?.focus());
  }
  const [busy, setBusy] = useState("");
  // Save, export, restore and discard report failures and ignore repeat clicks while one is running.
  async function run(action: string, label: string, task: () => unknown) {
    if (busy) return;
    setBusy(action);
    try { await task(); }
    catch (error) { setStatus({ app: label, text: `${action} did not finish${error instanceof Error && error.message ? `: ${error.message}` : "."} Export your work before leaving.`, error: true }); }
    finally { setBusy(""); }
  }
  const context = showContext();
  const offer = activePack?.recovery.offer;
  const dirtyApps = packs.filter(pack => pack.dirty).map(pack => pack.label);
  // Hidden legacy app slots must not collide with a newly chosen native panel.
  // Only an explicit arrangement action changes the live layout; saved views stay intact.
  const panelWorkspace = {
    ...ws, hidden: 0,
    // Unavailable saved slots are carried through unchanged unless the change puts a panel on top of one.
    setPanels: (change: (panels: Panel[]) => Panel[]) => ws.setPanels(current => {
      const known = current.filter(panel => library.some(def => def.type === panel.type));
      const kept = current.filter(panel => !known.includes(panel));
      const next = change(known);
      return [...next, ...kept.filter(slot => !next.some(panel => panel.id === slot.id || overlaps(panel, slot)))];
    }),
    // Menu selection must supersede the phone quick bar's previously selected type.
    setFocus: (id: Parameters<typeof ws.setFocus>[0]) => { ws.setPhoneType(null); ws.setFocus(id); },
  };
  return <div className="suite-app" data-active-app={activeApp} data-panels={ws.panels.length}>
    <header className="suite-header">
      <div className="suite-identity"><span className="suite-mark" aria-hidden="true">AV</span><div><h1>{activeTitle}</h1><p className="suite-plan" title={activePack?.title}>{activePack ? `${activePack.title} · ${activePack.dirty ? "Unsaved" : "Saved"}` : activeTool ? "Specialist tool · own saved data" : ws.panels.length ? `${ws.panels.length} ${ws.panels.length === 1 ? "panel" : "panels"} open` : "Empty workspace · add any panel"}</p></div></div>
      {context && <span className="suite-context" aria-label="Read-only show context">{context}</span>}
      <div className="suite-actions">
        <span className="suite-utilities">{installEvent && <button type="button" onClick={() => void promptInstall()}>Install</button>}<button type="button" disabled={!activePack} title={activePack ? `Export the ${activePack.label} show file` : "Open an application to export its show file"} onClick={() => activePack && void run("Export", activePack.label, () => activePack.exportDoc())}>Export show</button></span>
        <span className="suite-theme-toggle"><button type="button" aria-label={lightShown ? "Switch to dark mode" : "Switch to light mode"} title={lightShown ? "Dark mode" : "Light mode"} onClick={toggleLight}><svg aria-hidden="true" viewBox="0 0 24 24">{lightShown ? <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}</svg></button></span>
        <TopicMenu label="Menu" topics={[
          { name: "Project", description: "Save, export and edit history", content: <>{activePack?.actions}
            <button type="button" onClick={e => { e.currentTarget.closest("dialog")?.close(); openGigPicker(); }}>Pick your gig type</button>
            <button type="button" className="primary" disabled={!activePack || activePack.blocked || busy === "Save"} aria-busy={busy === "Save" || undefined} onClick={() => activePack && void run("Save", activePack.label, () => activePack.save())}>Save{activePack?.dirty ? " •" : ""}</button>
        {installEvent && <button type="button" className="suite-install-menu" onClick={() => void promptInstall()}>Install app</button>}
        <button type="button" disabled={!activePack} onClick={() => activePack && void run("Export", activePack.label, () => activePack.exportDoc())}>Export</button></> },
          { name: "Appearance", description: "Palette, system theme and focus", content: <>
            <label className="theme-label"><span>Palette</span><select aria-label="Palette" value={theme === "system" ? systemPalette : theme} onChange={e => changeTheme(e.target.value as Palette)}><option value="light">Light</option><option value="dark">Dark</option><option value="white">White</option><option value="black">Black</option></select></label>
        <label className="follow-system"><input type="checkbox" checked={theme === "system"} onChange={e => changeTheme(e.target.checked ? "system" : systemPalette)} /><span>Follow system</span></label>
        <button type="button" className="focus-toggle" aria-label={focusMode ? "Exit focus" : "Focus"} aria-pressed={focusMode} title={focusMode ? "Restore workspace chrome" : "Collapse workspace chrome"} onClick={toggleFocus}><svg aria-hidden="true" viewBox="0 0 24 24"><path d={focusMode ? "M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5" : "M9 4H4v5m16 0V4h-5m0 16h5v-5M4 15v5h5"} /></svg><span>{focusMode ? "Exit focus" : "Focus"}</span></button>
          </> },
          { name: "Show-site mode", description: "Low light, large type and offline files", content: <>
            <label className="follow-system"><input type="checkbox" checked={showSite} onChange={event => {
              const enabled = event.target.checked;
              if (!window.AVShowSite?.set(enabled)) setStatus({ app: "", text: "Display setting lasts for this visit.", error: true });
              if (enabled) void checkFieldCache();
            }} /><span>Low light and large type</span></label>
            <p role="status">{offlineLabel} {offline === "ready" && controlled && inventory.total > 0 && `${inventory.total - inventory.missing} of ${inventory.total} offline files saved.`}</p>
            <button type="button" disabled={checking} onClick={() => void checkFieldCache()}>{checking ? "Checking files…" : "Check offline files"}</button>
          </> },
          { name: "Status", description: "Plan summary, saved state and offline readiness", content: <><p>{activePack?.title || "Workspace"}</p><p>{activePack?.summary || "Add any panel to this workspace."}</p><p>{offlineLabel}</p><p>{storageLabel}</p>{context && <p>{context}</p>}{dirtyApps.length > 0 && <p>Unsaved: {dirtyApps.join(", ")}</p>}</> },
        ]} />
      </div>
    </header>
    {intro && <section className={introOpen ? "suite-intro" : "suite-intro suite-intro--collapsed"} aria-labelledby="suite-intro-title">
      <div className="suite-intro__text"><h2 id="suite-intro-title">{introOpen ? "New to AV by Dave?" : <button type="button" aria-expanded="false" onClick={() => setIntroOpen(true)}>New to AV by Dave?</button>}</h2>{introOpen && <p>This is a working console of AV production tools (video, audio, lighting, show control and more) that runs in your browser. Add any panel to the workspace below; what you save stays in this browser.</p>}</div>
      {introOpen && <div className="suite-intro__actions"><a className="suite-intro__primary" href="https://systembydave.com/demos/?utm_source=avbydave&utm_medium=home-explainer&utm_campaign=console" onClick={() => closeIntro(false)}>Try a demo</a><a href="/field-kit/" onClick={() => closeIntro(false)}>See the Field Kit</a><button type="button" onClick={() => closeIntro(true)}>Dismiss</button>{typeof matchMedia === "function" && matchMedia(PHONE_INTRO).matches && <button type="button" onClick={() => setIntroOpen(false)}>Hide</button>}</div>}
    </section>}
    {offer && activePack && <div className="draft-offer" role="alert"><p><strong>{activePack.label} unsaved edits</strong> {draftTime(offer.at) ? `from ${draftTime(offer.at)}` : "from an unknown time"}<span className="draft-more"> were kept on this device. Restore them to keep working, then Save.</span></p><div className="row-actions"><button type="button" className="primary" disabled={Boolean(busy)} aria-busy={busy === "Restore" || undefined} onClick={() => void run("Restore", activePack.label, () => activePack.recovery.restore())}>Restore draft</button><button type="button" disabled={Boolean(busy)} aria-busy={busy === "Discard" || undefined} onClick={() => void run("Discard", activePack.label, () => activePack.recovery.discard())}>Discard draft</button></div></div>}
    <main id="workspace" tabIndex={-1} className="workspace-host">
      {viewsNotice && <div className="console-notice console-notice--warn" role="alert"><span>{viewsNotice}</span> <button type="button" onClick={() => setViewsNotice("")}>Dismiss</button></div>}
      {storageState === "blocked" && <div className="console-notice" role="note">This browser is blocking site storage, so nothing can be saved here. Your work lasts for this visit only. Export anything you need before you leave.</div>}
      {ws.hidden > 0 && <div className="console-notice" role="note">{ws.hidden} unavailable saved slot{ws.hidden === 1 ? " is" : "s are"} retained in this layout. Add panels here; the saved view changes only when you store or update it.</div>}
      <ConsoleWorkspace compact ws={panelWorkspace} label="AV Suite" quick={quick} render={render} onViewsChange={storeViews} notify={text => setStatus({ app: "", text, error: false })} viewTabs={viewTabs} defaultGroup={activePack?.label || (activeApp === TOOL_PREFIX ? "Show tools" : undefined)} groupIcons={chooserIcons} />
    </main>
    <footer role="status" className={`message ${status.error || activePack?.problem ? "error" : ""}`}>{[offlineLabel, storageLabel, ...(activePack?.recovery.errors || []), status.app ? `${status.app}: ${status.text}` : status.text].join(" ")}</footer>
    {packs.map(pack => <div key={pack.id} data-pack-dialogs={pack.id}>{pack.dialogs}</div>)}
  </div>;
}
