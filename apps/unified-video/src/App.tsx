import { useEffect, useMemo, useState } from "react";
import { createVideoDocument, deriveReadiness, type VideoDocument, type VideoRoute } from "./model";
import { listDocuments, loadDocument, saveDocument } from "./store";

type RouteField = "source" | "processor" | "destination" | "format" | "connector" | "input" | "converter" | "backup" | "notes";
type Panel = "routes" | "documents";

const routeFields: { key: RouteField; label: string; wide?: boolean }[] = [
  { key: "source", label: "Source" },
  { key: "processor", label: "Processor / switcher" },
  { key: "destination", label: "Destination" },
  { key: "format", label: "Format" },
  { key: "connector", label: "Connector" },
  { key: "input", label: "Input / port" },
  { key: "converter", label: "Converter" },
  { key: "backup", label: "Backup path", wide: true },
  { key: "notes", label: "Operator notes", wide: true },
];

const plannedModules = ["Cameras", "Playback", "Displays & Projection", "Stream & Record"];

function fresh(): VideoDocument { return createVideoDocument(crypto.randomUUID()); }

function downloadJson(value: unknown, name: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ThemeButton() {
  const modes = ["light", "dark", "system"] as const;
  type Mode = typeof modes[number];
  const [mode, setMode] = useState<Mode>(() => {
    const current = document.documentElement.getAttribute("data-av-theme");
    return modes.includes(current as Mode) ? current as Mode : "light";
  });
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "av-theme-mode.v1") return;
      const next = modes.includes(event.newValue as Mode) ? event.newValue as Mode : "light";
      document.documentElement.setAttribute("data-av-theme", next);
      setMode(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function cycle() {
    const next = modes[(modes.indexOf(mode) + 1) % modes.length];
    document.documentElement.setAttribute("data-av-theme", next);
    try { localStorage.setItem("av-theme-mode.v1", next); } catch { /* Theme still changes in this tab. */ }
    setMode(next);
  }
  return <button type="button" className="quiet" onClick={cycle} aria-label={`Switch theme; current ${mode}`}>Theme: {mode}</button>;
}

export function App() {
  const [plan, setPlan] = useState<VideoDocument>(fresh);
  const [savedPlans, setSavedPlans] = useState<VideoDocument[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [panel, setPanel] = useState<Panel>("routes");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("New local plan. Nothing has been saved yet.");
  const [readOnly, setReadOnly] = useState<unknown>(undefined);
  const selected = plan.routes.find((route) => route.id === selectedId);
  const routeCounts = useMemo(() => plan.routes.reduce((counts, route) => {
    const value = deriveReadiness(route.family, route.status);
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {} as Record<string, number>), [plan.routes]);

  async function refreshList() {
    try {
      const records = await listDocuments();
      setSavedPlans(records.flatMap((record) => record.status === "ok" ? [record.document] : []));
    } catch (error) {
      setNotice(`Saved plans could not be listed: ${String(error)}. The open plan can still be downloaded.`);
    }
  }

  async function openDocument(id: string) {
    setBusy(true);
    try {
      const record = await loadDocument(id);
      if (record.status === "ok") {
        setPlan(record.document);
        setSelectedId(record.document.routes[0]?.id ?? "");
        setReadOnly(undefined);
        setDirty(false);
        setNotice("Saved plan loaded. Legacy tool records were not changed.");
      } else if (record.status === "read-only") {
        setReadOnly(record.raw);
        setNotice(`${record.reason} Download the original copy; this app will not overwrite it.`);
      } else {
        setReadOnly(undefined);
        setNotice("This plan was not found in this browser. No saved work was changed.");
      }
    } catch (error) {
      setNotice(`Plan storage could not be read: ${String(error)}. No saved work was changed.`);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const id = new URLSearchParams(location.search).get("document");
    if (id) void openDocument(id);
    void refreshList();
    const onPopState = () => {
      const next = new URLSearchParams(location.search).get("document");
      if (next) void openDocument(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function newPlan() {
    if (dirty && !window.confirm("Leave this unsaved plan? Download JSON first if you need a copy.")) return;
    setPlan(fresh());
    setSelectedId("");
    setReadOnly(undefined);
    setDirty(false);
    setPanel("routes");
    setNotice("New local plan. Nothing has been saved yet.");
    history.pushState(null, "", "/video/");
  }

  function choosePlan(id: string) {
    if (dirty && !window.confirm("Open another plan? Download or save your current changes first.")) return;
    history.pushState(null, "", `/video/?document=${encodeURIComponent(id)}`);
    void openDocument(id);
    setPanel("routes");
  }

  function addRoute() {
    const sourceId = crypto.randomUUID();
    const destinationId = crypto.randomUUID();
    const route: VideoRoute = {
      id: crypto.randomUUID(), family: "video-patch", sourceEndpointId: sourceId,
      destinationEndpointId: destinationId, hopEndpointIds: [], source: "", processor: "",
      destination: "", system: "video", type: "", format: "", connector: "",
      input: "", converter: "", route: "", backup: "", status: "planned", notes: "",
    };
    setPlan((current) => ({ ...current,
      endpoints: [...current.endpoints,
        { id: sourceId, kind: "other", label: "", room: "", gearReferenceId: "", notes: "" },
        { id: destinationId, kind: "other", label: "", room: "", gearReferenceId: "", notes: "" }],
      routes: [...current.routes, route],
    }));
    setSelectedId(route.id);
    setDirty(true);
    setNotice("Route added locally. Save the plan to keep it in this browser.");
  }

  function changeRoute(field: RouteField | "status", value: string) {
    setPlan((current) => {
      const route = current.routes.find((item) => item.id === selectedId);
      if (!route) return current;
      const endpoints = current.endpoints.map((endpoint) => {
        if (field === "source" && endpoint.id === route.sourceEndpointId) return { ...endpoint, label: value };
        if (field === "destination" && endpoint.id === route.destinationEndpointId) return { ...endpoint, label: value };
        return endpoint;
      });
      return { ...current, endpoints, routes: current.routes.map((item) => item.id === selectedId ? { ...item, [field]: value } : item) };
    });
    setDirty(true);
  }

  function removeRoute() {
    if (!selected || !window.confirm("Remove this route from the open plan? Save to commit the removal.")) return;
    setPlan((current) => ({ ...current, routes: current.routes.filter((route) => route.id !== selectedId) }));
    setSelectedId("");
    setDirty(true);
  }

  async function save() {
    if (busy || readOnly !== undefined) return;
    setBusy(true);
    try {
      const saved = await saveDocument(plan, plan.revision);
      setPlan(saved);
      setDirty(false);
      setNotice(`Saved locally at ${new Date(saved.savedAt).toLocaleTimeString()}. Revision ${saved.revision}.`);
      history.replaceState(null, "", `/video/?document=${encodeURIComponent(saved.documentId)}`);
      await refreshList();
    } catch (error) {
      setNotice(`Save stopped: ${String(error)} Download JSON to keep your open changes.`);
    } finally {
      setBusy(false);
    }
  }

  const exportValue = readOnly === undefined ? plan : readOnly;
  return <div className="video-app">
    <header className="app-header">
      <div className="brand-block"><span className="eyebrow">AV by Dave / Video</span><h1>Unified Video <small>Foundation preview</small></h1></div>
      <div className="header-actions">
        <span className={`save-state ${dirty ? "unsaved" : ""}`}>{readOnly !== undefined ? "Read only" : dirty ? "Unsaved changes" : plan.revision ? "Saved locally" : "Not saved"}</span>
        <ThemeButton />
        <button type="button" className="quiet" onClick={() => downloadJson(exportValue, `video-${plan.documentId}.json`)}>Download JSON</button>
        <button type="button" className="primary" onClick={() => void save()} disabled={busy || readOnly !== undefined}>Save plan</button>
      </div>
    </header>

    <nav className="task-rail" aria-label="Video tasks">
      <button type="button" className={panel === "routes" ? "active" : ""} onClick={() => setPanel("routes")}><span>01</span> Switching & Routes</button>
      <button type="button" className={panel === "documents" ? "active" : ""} onClick={() => setPanel("documents")}><span>02</span> Saved plans</button>
      <div className="coming-modules"><p>Next in Video</p>{plannedModules.map((module) => <span key={module}>{module}</span>)}</div>
      <a className="toolbox-return" href="/av-suite.html?entry=toolbox">← Back to Toolbox</a>
    </nav>

    <main className="workspace" id="video-main">
      <div className="workspace-heading">
        <div><span className="eyebrow">{panel === "routes" ? "Switching & signal flow" : "This browser"}</span>{panel === "routes" ? <input className="plan-title" aria-label="Plan title" value={plan.title} onChange={(event) => { setPlan((current) => ({ ...current, title: event.target.value })); setDirty(true); }} /> : <h2>Saved Video plans</h2>}</div>
        <div className="workspace-actions"><button type="button" className="quiet" onClick={newPlan}>New plan</button>{panel === "routes" && <button type="button" className="primary" onClick={addRoute} disabled={readOnly !== undefined}>Add route</button>}</div>
      </div>
      <p className="notice" role="status" aria-live="polite">{notice}</p>
      {readOnly !== undefined ? <section className="empty-state"><h3>Saved plan needs a newer or different reader</h3><p>The original data remains in this browser. Download it before making changes elsewhere.</p></section> : panel === "documents" ?
        <section className="documents-panel"><p>Plans are stored only in this browser. Opening one does not change legacy tools or Workbook.</p>{savedPlans.length ? savedPlans.map((item) => <button type="button" key={item.documentId} onClick={() => choosePlan(item.documentId)}><strong>{item.title}</strong><span>{item.routes.length} routes · revision {item.revision}</span></button>) : <p>No plans saved yet. Create a route and save the plan to see it here.</p>}</section>
        : <div className="route-workspace">
          <section className="route-list" aria-label="Routes"><div className="panel-title"><h3>Routes <span>{plan.routes.length}</span></h3><p>{routeCounts.ready ?? 0} ready · {routeCounts.issue ?? 0} issues</p></div>
            {plan.routes.length ? plan.routes.map((route, index) => <button type="button" key={route.id} className={route.id === selectedId ? "selected" : ""} onClick={() => setSelectedId(route.id)}><span className="route-number">{String(index + 1).padStart(2, "0")}</span><span className="route-names"><strong>{route.source || "Source needed"}</strong><small>→ {route.destination || "Destination needed"}</small></span><span className={`route-status status-${deriveReadiness(route.family, route.status)}`}>{route.status}</span></button>) : <div className="list-empty"><strong>Start with a source and a destination.</strong><p>Add a route to track its path, format, backup and readiness.</p></div>}
          </section>
          <section className="route-inspector" aria-label="Route details">
            {selected ? <><div className="panel-title"><h3>Route details</h3><button type="button" className="text-danger" onClick={removeRoute}>Remove route</button></div>
              <div className="fields">{routeFields.map(({ key, label, wide }) => <label key={key} className={wide ? "wide" : ""}><span>{label}</span>{key === "notes" ? <textarea value={selected[key]} onChange={(event) => changeRoute(key, event.target.value)} rows={4} /> : <input value={selected[key]} onChange={(event) => changeRoute(key, event.target.value)} />}</label>)}
                <label><span>Route status</span><select value={selected.status} onChange={(event) => changeRoute("status", event.target.value)}>{["planned", "patched", "routed", "tested", "ready", "issue", "spare"].map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
              </div><p className="inspector-note">Readiness is derived from the route status. No Show Console status is changed.</p></> : <div className="inspector-empty"><span aria-hidden="true">↗</span><h3>Select a route</h3><p>Its source, path, destination and handoff details appear here.</p></div>}
          </section>
        </div>}
    </main>
  </div>;
}
