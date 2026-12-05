import { TopicMenu } from "../../shared/av-console/TopicMenu";
import { useEffect, useMemo, useRef, useState } from "react";
import { BaseEdge, Edge, EdgeProps, Background, BackgroundVariant, Controls, ControlButton, Handle, MarkerType, MiniMap, Node, NodeProps, Position, ReactFlow, ReactFlowInstance, useNodesState, useUpdateNodeInternals } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { DeviceKind, VideoDocument } from "./model";
import { addDevices, buildGraph, connectDevices, Device, DEVICE_BATCH_LIMIT, deviceHeight, deviceId, deviceNames, diagramSvg, numberedDeviceNames, renameDevice, routeDiagram, Wire } from "./graph";
import { DEVICE_TYPES, GearChoice, groupChoices, loadGearLibrary, suggestName } from "./gear";

import type { RoutedPath } from "./routing";

type DeviceData = { device: Device; incoming: Wire[]; outgoing: Wire[]; active: boolean; dim: boolean };
type DeviceNodeType = Node<DeviceData, "device">;
const names: Record<DeviceKind, string> = { source: "Source", converter: "Converter", processor: "Routing / processing", destination: "Destination" };
function DeviceNode({ id, data }: NodeProps<DeviceNodeType>) {
  const { device, incoming, outgoing, active, dim } = data;
  // The diagram reads a device's ports when it measures the device. Naming a route's source or destination
  // renames that cable's ports without changing the device's size, so ask for the ports to be read again;
  // otherwise the newest cable has nowhere to attach and is not drawn until the page is reloaded.
  const readPorts = useUpdateNodeInternals();
  const ports = [...incoming.map(w => `i:${w.id}`), ...outgoing.map(w => `o:${w.id}`)].join("\n");
  useEffect(() => { readPorts(id); }, [id, ports, readPorts]);
  const rows = Math.max(incoming.length, outgoing.length, 1);
  return <div className={`diagram-device kind-${device.kind} ${active ? "is-traced" : ""} ${dim ? "is-dimmed" : ""}`} style={{ height: 76 + rows * 26 }}>
    <div className="device-title"><span className="device-icon" aria-hidden="true">{device.kind === "source" ? "↗" : device.kind === "destination" ? "▣" : device.kind === "converter" ? "⇄" : "⤨"}</span><div><small>{names[device.kind]}</small><strong title={device.label}>{device.label}</strong></div></div>
    <div className="device-port-labels"><div>{incoming.map((w, i) => <div key={w.id} title={w.targetPort || w.label}><Handle type="target" id={`i:${w.id}`} position={Position.Left} style={{ top: 63 + i * 26 }} /><span>{w.targetPort.replace(/^(Switcher|Recorder|Encoder) /i, "") || "Input"}</span></div>)}</div><div>{outgoing.map((w, i) => <div key={w.id}><span>{w.sourcePort || "Output"}</span><Handle type="source" id={`o:${w.id}`} position={Position.Right} style={{ top: 63 + i * 26 }} /></div>)}</div></div>
    <div className="device-new-ports">{device.kind !== "source" ? <span><Handle type="target" id="new-in" position={Position.Left} style={{ top: "auto", bottom: 11 }} />+ in</span> : <span />}{device.kind !== "destination" && <span>out +<Handle type="source" id="new-out" position={Position.Right} style={{ top: "auto", bottom: 11 }} /></span>}</div>
  </div>;
}
type CableEdgeType = Edge<{ routed: RoutedPath; text: string; detail: string }, "cable">;
function CableEdge({ id, data, markerEnd, style }: EdgeProps<CableEdgeType>) {
  if (!data) return null;
  const { routed, text, detail } = data;
  const label = routed.label;
  return <g><title>{detail}{routed.blocked ? " · Devices overlap: arrange to show this cable" : ""}</title>
    <BaseEdge id={id} path={routed.path} markerEnd={routed.blocked ? undefined : markerEnd} style={style} interactionWidth={28} />
    {label && label.width > text.length * 7 + 20 && <g className="cable-label" transform={`translate(${label.x}, ${label.y})`}><rect x={-text.length * 3.5 - 6} y={-19} width={text.length * 7 + 12} height={16} rx={3} /><text textAnchor="middle" y={-7}>{text}</text></g>}
    {routed.blocked && <text x={routed.points[0].x + 24} y={routed.points[0].y - 9} className="cable-blocked">Arrange overlapping devices</text>}
  </g>;
}
const edgeTypes = { cable: CableEdge };
const nodeTypes = { device: DeviceNode };
type Props = { doc: VideoDocument; selected: string; onChange: (doc: VideoDocument) => void; onSelect: (id: string) => void; onChecks: () => void; onEdit: () => void; onAddRoute: () => void; onSample: () => void; onImport: () => void; notify: (message: string, error?: boolean) => void };
export function FlowCanvas({ doc, selected, onChange, onSelect, onChecks, onEdit, onAddRoute, onSample, onImport, notify }: Props) {
  const graph = useMemo(() => buildGraph(doc), [doc]);
  const [trace, setTrace] = useState(true);
  const [overview, setOverview] = useState(false);
  const [picked, setPicked] = useState("");
  const [connectTarget, setConnectTarget] = useState("");
  const [nodes, setNodes, onNodesChange] = useNodesState<DeviceNodeType>([]);
  const flow = useRef<ReactFlowInstance<DeviceNodeType> | null>(null);
  const previousCount = useRef(0);
  const arrangePending = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<Device | null>(null);
  const [duplicate, setDuplicate] = useState<Device | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [startNumber, setStartNumber] = useState(1);
  const [overrides, setOverrides] = useState<Record<number, string>>({});
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<DeviceKind>("source");
  const [deviceError, setDeviceError] = useState("");
  /* Gear choices fill in the name and role. The Gear Reference list is read the first time the dialog
     opens; null means not asked yet. A name the operator typed is never replaced by a later choice. */
  const [gear, setGear] = useState("");
  const [library, setLibrary] = useState<GearChoice[] | null>(null);
  const suggested = useRef("");
  const gearGroups = useMemo(() => groupChoices([...DEVICE_TYPES, ...(library || [])]), [library]);
  const device = graph.devices.find(d => d.id === picked);
  const selectedRoute = doc.routes.find(r => r.id === selected);
  useEffect(() => { setTrace(true); }, [selected]);
  const tracing = trace && Boolean(selectedRoute);
  const active = new Set(graph.devices.filter(d => d.routes.includes(selected)).map(d => d.id));
  useEffect(() => {
    setNodes(previous => graph.devices.map(d => ({ ...previous.find(p => p.id === d.id), id: d.id, type: "device", position: previous.find(p => p.id === d.id)?.dragging ? previous.find(p => p.id === d.id)!.position : d.position,
      selected: d.id === picked, ariaLabel: `${names[d.kind]}: ${d.label}`, data: { device: d, incoming: graph.wires.filter(w => w.target === d.id), outgoing: graph.wires.filter(w => w.source === d.id), active: tracing && active.has(d.id), dim: tracing && !active.has(d.id) } })));
  }, [graph, trace, selected, picked, setNodes]);
  useEffect(() => {
    if (!graph.devices.length) previousCount.current = 0;
    if ((previousCount.current === 0 || arrangePending.current) && nodes.length && nodes.length === graph.devices.length && nodes.every(n => n.measured?.width && n.measured?.height)) {
      previousCount.current = nodes.length; arrangePending.current = false; fit();
    }
  }, [nodes, graph.devices.length]);
  const paths = useMemo(() => routeDiagram(
    graph.devices.map(d => ({ ...d, position: nodes.find(n => n.id === d.id)?.position || d.position })),
    graph.wires,
  ), [graph, nodes]);
  const edges: CableEdgeType[] = graph.wires.map(w => {
    const a = graph.devices.find(d => d.id === w.source)!, b = graph.devices.find(d => d.id === w.target)!;
    const routed = paths.get(w.id)!;
    const active = tracing && w.routes.includes(selected);
    const color = w.issue ? "var(--av-danger)" : active ? "var(--av-info)" : "var(--av-text-2)";
    const transport = /hdmi/i.test(w.connector) ? "hdmi" : /sdi/i.test(w.connector) ? "sdi" : "other";
    return { id: w.id, source: w.source, target: w.target, sourceHandle: `o:${w.id}`, targetHandle: `i:${w.id}`, type: "cable",
      data: { routed, text: [w.connector || "?", !w.format ? "?" : selectedRoute && w.format !== selectedRoute.format ? w.format : ""].filter(Boolean).join(" · "), detail: `${w.label}${w.issue ? " · Reported route issue; failed step unconfirmed" : ""}` },
      ariaLabel: `Connection ${a.label} to ${b.label}: ${w.label}`,
      markerEnd: { type: MarkerType.ArrowClosed, width: 20, height: 20, color, markerUnits: "userSpaceOnUse" },
      className: `diagram-wire transport-${transport} ${w.issue ? "wire-issue" : ""} ${active ? "wire-traced" : ""} ${tracing && !active ? "wire-dimmed" : ""}`,
      style: { stroke: color, strokeWidth: active ? 3 : 1.8 },
    };
  });
  function fit() { if (window.innerWidth <= 680) { const first = flow.current?.getNodes()[0]; if (first) { void flow.current?.setCenter(first.position.x + 120, first.position.y + 60, { zoom: .85, duration: 0 }); return; } } void flow.current?.fitView({ padding: .15, duration: 0, maxZoom: 1, minZoom: .2 }); }
  const taken = useMemo(() => deviceNames(doc), [doc]);
  const count = Number(quantity);
  const validCount = Number.isInteger(count) && count >= 1 && count <= DEVICE_BATCH_LIMIT;
  const showPreview = !editing && (duplicate !== null || count > 1);
  const selectedGear = gearGroups.flatMap(([, choices]) => choices).find(choice => choice.id === gear);
  const prefix = selectedGear && label === suggested.current ? selectedGear.label : label;
  const preview = showPreview && validCount && prefix.trim()
    ? numberedDeviceNames(prefix, count, taken, startNumber).map((name, index) => overrides[index] ?? name)
    : [];

  function openDevice(old: Device | null = null, copy = false) {
    if (old?.id.startsWith("empty:")) { onSelect(old.routes[0]); onEdit(); setPicked(""); return; }
    setEditing(copy ? null : old);
    setDuplicate(copy ? old : null);
    setQuantity("1");
    setOverrides({});
    setStartNumber(1);
    setLabel(old?.label || "");
    setKind(old?.kind || "source");
    setDeviceError("");
    setGear("");
    suggested.current = "";
    if (copy && old) {
      const number = /^(.*) (\d{1,6})$/.exec(old.label);
      if (number && !gearGroups.some(([, choices]) => choices.some(choice => choice.label === old.label))) {
        const [, base, suffix] = number;
        const isSeries = DEVICE_TYPES.some(choice => choice.label === base)
          || taken.some(name => name !== old.label && name.slice(0, name.lastIndexOf(" ")) === base && / \d+$/.test(name));
        if (isSeries) { setLabel(base); setStartNumber(Number(suffix) + 1); }
      }
    }
    if (!old && library === null) { setLibrary([]); loadGearLibrary().then(setLibrary, () => setLibrary(null)); }
    dialog.current?.showModal();
  }
  function changeLabel(value: string) {
    setLabel(value);
    setOverrides({});
    setStartNumber(1);
  }
  function pickGear(id: string) {
    setGear(id);
    const choice = gearGroups.flatMap(([, choices]) => choices).find(entry => entry.id === id);
    if (!choice) return;
    setKind(choice.kind);
    if (label.trim() && label !== suggested.current) return;
    suggested.current = suggestName(choice, taken);
    changeLabel(suggested.current);
  }
  function commitDevice() {
    try {
      if (editing) {
        onChange(renameDevice(doc, editing.label, label));
        notify("Shared device renamed in every connected route.");
      } else {
        if (!validCount) throw new Error(`Enter a whole quantity from 1 to ${DEVICE_BATCH_LIMIT}.`);
        if (showPreview && !prefix.trim()) throw new Error("Enter a naming prefix.");
        const labels = showPreview ? preview : [label];
        const next = addDevices(doc, labels, kind, duplicate?.id);
        onChange(next);
        const positions = labels.map(name => next.graphPositions[deviceId(name.trim())]);
        if (positions.length === 1) {
          const { x, y } = positions[0];
          void flow.current?.setCenter(x + 120, y + 60, { zoom: Math.min(flow.current.getZoom(), 1), duration: 0 });
        } else {
          const { x, y } = positions[0];
          const bottom = positions.at(-1)!.y + deviceHeight({ inputs: 0, outputs: 0 });
          void flow.current?.fitBounds({ x, y, width: 240, height: bottom - y }, { padding: .2, duration: 0 });
        }
        notify(labels.length === 1 ? "Device added. Drag between its output and another device's input to connect them." : `${labels.length} devices added. Connect each device when ready.`);
      }
      dialog.current?.close();
      setPicked("");
    } catch (error) { setDeviceError(error instanceof Error ? error.message : "Could not update this device."); }
  }
  function connect(sourceId: string, targetId: string, sourceHandle?: string | null, targetHandle?: string | null) {
    const source = graph.devices.find(d => d.id === sourceId), target = graph.devices.find(d => d.id === targetId);
    if (!source || !target) return;
    try { const result = connectDevices(doc, source, target); result.route.output = graph.wires.find(w => `o:${w.id}` === sourceHandle)?.sourcePort || ""; result.route.input = graph.wires.find(w => `i:${w.id}` === targetHandle)?.targetPort || ""; onChange(result.doc); onSelect(result.route.id); setTrace(true); setPicked(""); onEdit(); notify("Connection added. Assign its format, connector and ports in Route details."); }
    catch (error) { notify(error instanceof Error ? error.message : "Connection could not be added.", true); }
  }
  function exportDiagram() {
    const url = URL.createObjectURL(new Blob([diagramSvg(doc)], { type: "image/svg+xml" }));
    const a = document.createElement("a"); a.href = url; a.download = "signal-flow.svg"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const routeControls = <div className="flow-route-bar"><label>Route<select aria-label="Select route to trace" value={selectedRoute?.id || ""} onChange={e => { onSelect(e.target.value); setTrace(true); setPicked(""); }}><option value="">All routes</option>{doc.routes.map(r => <option value={r.id} key={r.id}>{r.route || r.source || "Untitled route"}</option>)}</select></label><button type="button" aria-pressed={tracing} disabled={!selectedRoute} onClick={() => setTrace(!trace)}>Trace path</button><button type="button" onClick={onEdit} disabled={!selectedRoute}>Edit route</button></div>;
  const routeContext = <div className="flow-context"><span className="flow-route-format">{selectedRoute ? [`Source: ${selectedRoute.format || "format unknown"}`, selectedRoute.connector, `Operator status: ${selectedRoute.status || "unspecified"}`].filter(Boolean).join(" · ") : doc.routes.length ? `${doc.routes.length} routes · select a route for format and status` : "Connect devices to build your signal paths"}</span></div>;
  return <section className="flow-workspace" aria-label="Interactive signal flow">
    {document.documentElement.dataset.avTool === "av-suite" ? <div className="flow-compact-tools"><TopicMenu label="Diagram" topics={[
      { name: "Devices", closeOnAction: true, description: "Add devices and connect the signal path", content: <><p>{graph.devices.length} devices · {graph.wires.length} connections</p><button type="button" className="primary" onClick={() => openDevice()}>Add device</button><button type="button" onClick={onAddRoute}>Add route</button><button type="button" onClick={onSample}>Try a sample plan</button><button type="button" onClick={onImport}>Import existing sheets</button></> },
      { name: "Routes", closeOnAction: true, description: "Select, trace and edit a route", content: <>{routeControls}{routeContext}</> },
      { name: "Arrange and export", closeOnAction: true, description: "Arrange devices or download the diagram", content: <><button type="button" onClick={() => { arrangePending.current = true; onChange({ ...doc, graphPositions: {} }); }}>Arrange</button><button type="button" onClick={exportDiagram} disabled={!graph.devices.length}>Export diagram</button></> },
    ]} /></div> : <><div className="flow-toolbar"><div className="flow-heading"><h2>Signal flow</h2><span>{graph.devices.length} devices <i>·</i> {graph.wires.length} connections</span></div><div className="flow-actions"><button type="button" className="primary" onClick={() => openDevice()}>Add device</button><button type="button" onClick={onAddRoute}>Add route</button><button type="button" onClick={() => { arrangePending.current = true; onChange({ ...doc, graphPositions: {} }); }}>Arrange</button><button type="button" onClick={exportDiagram} disabled={!graph.devices.length}>Export diagram</button></div></div>
    {routeControls}
    {routeContext}</>}
    {selectedRoute?.status === "issue" && doc.modules.checks && <button type="button" className="flow-issue" onClick={onChecks}>Reported route issue · {active.size} devices on path · failed step unconfirmed. Open Checks →</button>}
    <div className="flow-canvas">
      <ReactFlow<DeviceNodeType> proOptions={{ hideAttribution: true }} nodes={nodes} edges={edges} edgeTypes={edgeTypes} nodeTypes={nodeTypes} onInit={instance => { flow.current = instance; }} fitView={window.innerWidth > 680} fitViewOptions={{ padding: .15, maxZoom: 1 }} minZoom={.15} maxZoom={2} deleteKeyCode={null} nodesConnectable edgesReconnectable={false} onNodesChange={changes => {
        onNodesChange(changes);
        const moved = changes.filter(c => c.type === "position" && !c.dragging && c.position);
        if (moved.length) { const positions = Object.fromEntries(nodes.map(n => [n.id, n.position])); moved.forEach(c => { if (c.type === "position" && c.position) positions[c.id] = c.position; }); onChange({ ...doc, graphPositions: positions }); }
      }} onNodeClick={(_, n) => { setPicked(n.id); setConnectTarget(""); }} onNodeDoubleClick={(_, n) => openDevice(n.data.device)} onPaneClick={() => setPicked("")} onEdgeClick={(_, e) => { const wire = graph.wires.find(w => w.id === e.id); if (wire) { onSelect(wire.routes[0]); setTrace(true); setPicked(""); } }} onConnect={c => connect(c.source, c.target, c.sourceHandle, c.targetHandle)} isValidConnection={c => c.source !== c.target} aria-label="Signal flow diagram">
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="var(--av-line-strong)" />
        <Controls showZoom={false} showInteractive={false} fitViewOptions={{ padding: .15, maxZoom: 1 }}>
          <ControlButton title="Zoom in" aria-label="Zoom in" onClick={() => void flow.current?.zoomIn({ duration: 120 })}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M10.5 7.5v6m-3-3h6" /></svg></ControlButton>
          <ControlButton title="Zoom out" aria-label="Zoom out" onClick={() => void flow.current?.zoomOut({ duration: 120 })}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5m-8-10h-6" /></svg></ControlButton>
          <ControlButton title="Toggle overview" aria-label="Toggle overview" aria-pressed={overview} onClick={() => setOverview(!overview)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="18" rx="2" /><path d="m8 3 1 18m7-18-1 18" /></svg></ControlButton>
        </Controls>
        {overview && <MiniMap<DeviceNodeType> pannable zoomable nodeColor={n => n.data.device.kind === "processor" ? "#396b83" : "#a99584"} maskColor="var(--av-overlay)" />}
      </ReactFlow>
      {!graph.devices.length && <div className="flow-empty"><span aria-hidden="true" className="flow-empty-symbol">↗ → ▣</span><h3>Design the signal path</h3><p>Add sources, processors and destinations. Connect their ports, then trace the path from camera to screen.</p><button type="button" className="primary" onClick={() => openDevice()}>Add your first device</button><button type="button" onClick={onSample}>Try a sample plan</button><button type="button" onClick={onImport}>Import existing sheets</button></div>}
      {device && <div className="device-selection"><div><small>Selected device</small><strong>{device.label}</strong><span>{device.routes.length} connected routes</span></div><button type="button" onClick={() => openDevice(device)}>Rename device</button>{!device.id.startsWith("empty:") && <button type="button" onClick={() => openDevice(device, true)}>Duplicate device</button>}{device.kind !== "destination" && <form onSubmit={e => { e.preventDefault(); if (connectTarget) connect(device.id, connectTarget); }}><label>Connect to<select aria-label="Connect to device" value={connectTarget} onChange={e => setConnectTarget(e.target.value)}><option value="">Choose destination</option>{graph.devices.filter(d => d.id !== device.id && d.kind !== "source").map(d => <option key={d.id} value={d.id}>{d.label}</option>)}</select></label><button type="submit" disabled={!connectTarget}>Connect</button></form>}{device.routes.length === 0 && <button type="button" className="danger" onClick={() => { const positions = { ...doc.graphPositions }; delete positions[device.id]; onChange({ ...doc, graphDevices: doc.graphDevices.filter(d => d.label !== device.label), graphPositions: positions }); setPicked(""); notify("Unused device removed."); }}>Remove unused device</button>}<button type="button" className="device-close" aria-label="Close device details" onClick={() => setPicked("")}>×</button></div>}
      {graph.devices.length > 0 && <div className="diagram-hint">Drag to arrange · connect ports · HDMI dashed / SDI solid · ? unspecified output</div>}
    </div>
    <dialog ref={dialog} aria-labelledby="device-dialog-title">
      <form noValidate onSubmit={e => { e.preventDefault(); commitDevice(); }}>
        <header className="flow-dialog-bar">
          <h2 id="device-dialog-title">{editing ? "Rename shared device" : duplicate ? "Duplicate device" : "Add device"}</h2>
          <button type="button" className="flow-dialog-close" aria-label="Close" onClick={() => dialog.current?.close()}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </header>
        {editing ? <p>Updates the device name in {editing.routes.length} connected routes.</p>
          : duplicate ? <p>Copy {duplicate.label} as {names[duplicate.kind].toLowerCase()}. New copies start unpatched.</p>
            : <label>Gear
                <select value={gear} onChange={e => pickGear(e.target.value)}>
                  <option value="">Choose gear…</option>
                  {gearGroups.map(([group, choices]) => <optgroup key={group} label={group}>{choices.map(choice => <option key={choice.id} value={choice.id}>{choice.label}</option>)}</optgroup>)}
                </select>
              </label>}
        {!editing && !duplicate && <label>Device role
          <select value={kind} onChange={e => setKind(e.target.value as DeviceKind)}>{Object.entries(names).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
        </label>}
        {!editing && <label>Quantity
          <input type="number" min={1} max={DEVICE_BATCH_LIMIT} step={1} inputMode="numeric" value={quantity}
            onChange={e => { setQuantity(e.target.value); setOverrides({}); setDeviceError(""); }} />
        </label>}
        <label>{showPreview ? "Naming prefix" : "Device name"}
          <input autoFocus value={showPreview ? prefix : label} onChange={e => { changeLabel(e.target.value); setDeviceError(""); }}
            placeholder="e.g. Camera or Production switcher" />
        </label>
        {preview.length > 0 && <fieldset className="device-name-preview"><legend>Device names</legend>
          {preview.map((name, index) => <label key={index}>Unit {index + 1} name
            <input value={name} onChange={e => { const value = e.target.value; setOverrides(current => ({ ...current, [index]: value })); setDeviceError(""); }} />
          </label>)}
        </fieldset>}
        {deviceError && <p role="alert">{deviceError}</p>}
        <div className="row-actions device-batch-actions">
          <button type="button" onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="submit" className="primary">{editing ? "Rename device" : validCount && count > 1 ? `Add ${count} devices` : "Add to diagram"}</button>
        </div>
      </form>
    </dialog>
  </section>;
}
