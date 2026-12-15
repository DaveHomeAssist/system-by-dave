import { useRef, useState } from "react";
import { LEGACY, SCHEMA, preview as previewAudio } from "../../av-audio/src/model";

type Input = { channel: string; source: string; patch: string };
type PlotItem = { label: string; x: number; y: number; w: number; h: number; rotation: number };
type RiderPlot = { name: string; items: PlotItem[] };

function readPlot(raw: string): RiderPlot {
  const data = JSON.parse(raw);
  if (data?.schema !== "system-by-dave.plotforge.v1" || !Array.isArray(data.items) || !data.items.length || data.items.length > 80) throw Error("Choose a StagePlotter JSON export with 1 to 80 items.");
  const items: PlotItem[] = data.items.map((item: PlotItem) => {
    if (!item || typeof item.label !== "string" || !item.label.trim() || item.label.length > 60 ||
        ![item.x, item.y, item.w, item.h, item.rotation].every(Number.isFinite) ||
        item.x < 0 || item.y < 0 || item.w <= 0 || item.h <= 0 || item.x + item.w > 100.001 || item.y + item.h > 100.001 ||
        Math.abs(item.rotation) > 180) throw Error("One plot item has invalid geometry or a missing label. Check the StagePlotter export.");
    return { label: item.label, x: item.x, y: item.y, w: item.w, h: item.h, rotation: item.rotation };
  });
  return { name: typeof data.meta?.showName === "string" ? data.meta.showName : "", items };
}

async function readInputs(raw: string, name: string): Promise<Input[]> {
  const data = JSON.parse(raw);
  const legacyRows = data?.rows;
  const recognizedLegacy = data?.schema === LEGACY[0].key || (!data?.schema && Array.isArray(legacyRows) &&
    legacyRows.some(row => row && typeof row === "object" && ("source" in row || "ch" in row || "patch" in row)));
  if (data?.schema !== SCHEMA && !recognizedLegacy) throw Error("Choose an Audio plan or an Input List JSON export.");
  const result = await previewAudio(raw, name, LEGACY[0]);
  const channels = result.restore?.channels || result.channels;
  if (!channels.length) throw Error("The selected plan has no audio inputs.");
  return channels.map(row => ({
    channel: String(row.channel ?? ""), source: String(row.source ?? ""),
    patch: [row.stagebox, row.input].filter(Boolean).join(" / "),
  }));
}

function StageDiagram({ plot }: { plot: RiderPlot }) {
  return <div><svg viewBox="0 0 640 360" role="img" aria-label={"Stage plot, upstage at top. " + plot.items.map((item, i) => (i + 1) + ". " + item.label).join(", ")} width="100%">
    <rect width="640" height="360" fill="#fff" stroke="#222" strokeWidth="2" />
    {plot.items.map((item, i) => {
      const x = item.x * 6.4, y = item.y * 3.6, w = item.w * 6.4, h = item.h * 3.6;
      return <g key={i}><rect x={x} y={y} width={w} height={h} transform={'rotate(' + item.rotation + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')'} fill="#e5ebed" fillOpacity=".75" stroke="#25343c" />
        <text x={x + w / 2} y={y + h / 2} dominantBaseline="middle" textAnchor="middle" fontSize="16" fontFamily="sans-serif" fontWeight="700" fill="#111">{i + 1}</text></g>;
    })}
  </svg><p className="rider-key">{plot.items.map((item, i) => (i + 1) + ". " + item.label).join("  ·  ")}</p></div>;
}

function printableRider(preview: HTMLElement, title: string): boolean {
  const page = window.open("", "_blank");
  if (!page) return false;
  page.opener = null;
  const doc = page.document;
  doc.title = title + " · Tech rider";
  doc.documentElement.lang = "en";
  const css = doc.createElement("style");
  css.textContent = `@page{size:letter portrait;margin:14mm}*{box-sizing:border-box}
    body{margin:0;font:10pt/1.25 Arial,sans-serif;color:#111;background:white}
    article{width:180mm;display:flow-root;overflow-wrap:anywhere}
    h1{font-size:17pt;margin:0 0 2mm}h2{font-size:11pt;margin:3mm 0 1mm}
    p{margin:1mm 0;white-space:pre-line}table{width:100%;border-collapse:collapse;font-size:9pt}
    td,th{text-align:left;vertical-align:top;border-bottom:1px solid #aaa;padding:1mm 2mm}
    svg{display:block;width:115mm;max-width:100%;height:auto}.rider-key{font-size:9pt}
    aside{margin:4mm 0}button{padding:.6rem;font:inherit}
    @media screen{body{padding:4mm}article{max-width:100%}}
    @media print{aside{display:none}}`;
  doc.head.append(css);
  const sheet = doc.importNode(preview, true);
  sheet.hidden = false;
  doc.body.append(sheet);
  const controls = doc.createElement("aside");
  const button = doc.createElement("button");
  button.textContent = "Print rider";
  const note = doc.createElement("p");
  function checkFit() {
    // Measure the actual print width, independently of the phone viewport.
    sheet.style.maxWidth = "none";
    const limit = 245 * 96 / 25.4;
    const fits = sheet.getBoundingClientRect().height <= limit;
    sheet.style.removeProperty("max-width");
    button.disabled = !fits;
    note.textContent = fits ? "One US Letter page at 100% scale." : "This draft exceeds one page. Return to Show Ops, select fewer inputs or plot items, or shorten the needs.";
    return fits;
  }
  button.addEventListener("click", () => { if (checkFit()) page.print(); });
  controls.append(note, button); doc.body.append(controls); checkFit();
  return true;
}

export function useTechRider(show: string, date: string) {
  const [inputs, setInputs] = useState<Input[]>([]);
  const [plot, setPlot] = useState<RiderPlot>({ name: "", items: [] });
  const [pickedInputs, setPickedInputs] = useState<number[]>([]);
  const [pickedItems, setPickedItems] = useState<number[]>([]);
  const [needs, setNeeds] = useState("");
  const [message, setMessage] = useState("");
  const [inputFile, setInputFile] = useState("");
  const reading = useRef({ inputs: 0, plot: 0 });
  function clear() {
    reading.current.inputs++; reading.current.plot++;
    setInputs([]); setPickedInputs([]); setInputFile("");
    setPlot({ name: "", items: [] }); setPickedItems([]); setNeeds(""); setMessage("");
  }
  const selectedInputs = inputs.filter((_, i) => pickedInputs.includes(i));
  const selectedPlot = { ...plot, items: plot.items.filter((_, i) => pickedItems.includes(i)) };
  async function importFile(file: File, kind: "inputs" | "plot") {
    const request = ++reading.current[kind];
    try {
      if (file.size > 5000000) throw Error("Choose an export smaller than 5 MB.");
      const raw = await file.text();
      if (kind === "inputs") {
        const rows = await readInputs(raw, file.name);
        if (request !== reading.current[kind]) return;
        setInputs(rows); setInputFile(file.name); setPickedInputs(rows.map((_, i) => i));
      } else {
        const value = readPlot(raw);
        if (request !== reading.current[kind]) return;
        setPlot(value); setPickedItems(value.items.map((_, i) => i));
      }
      setMessage("");
    } catch (error) {
      if (request === reading.current[kind]) setMessage(error instanceof Error ? error.message : "Could not read this export.");
    }
  }
  function fileField(kind: "inputs" | "plot", label: string) {
    return <label>{label}<input type="file" accept=".json,application/json" onChange={event => {
      const file = event.target.files?.[0]; event.target.value = ""; if (file) void importFile(file, kind);
    }} /></label>;
  }
  function include(set: number[], position: number) {
    return set.includes(position) ? set.filter(i => i !== position) : [...set, position];
  }
  const editor = <section className="ops-rider" aria-label="One-page tech rider"><h2>Tech rider</h2>
    <p>Combine an Audio or Input List export, a StagePlotter export and the production needs for this show. The draft stays open for this session. Use the print preview to save a PDF.</p>
    {fileField("inputs", "Audio inputs JSON")}
    {inputs.length > 0 && <details><summary>{pickedInputs.length} of {inputs.length} inputs · {inputFile}</summary>{inputs.map((row, i) => <label className="ops-check-choice" key={i}><input type="checkbox" checked={pickedInputs.includes(i)} onChange={() => setPickedInputs(current => include(current, i))} />{row.channel} · {row.source || "Unnamed source"}</label>)}</details>}
    {fileField("plot", "StagePlotter JSON")}
    {plot.items.length > 0 && <details><summary>{pickedItems.length} of {plot.items.length} plot items · {plot.name || "Stage plot"}</summary>{plot.items.map((row, i) => <label className="ops-check-choice" key={i}><input type="checkbox" checked={pickedItems.includes(i)} onChange={() => setPickedItems(current => include(current, i))} />{row.label}</label>)}</details>}
    <label>Production needs<textarea rows={3} value={needs} onChange={event => setNeeds(event.target.value)} /></label>
    <button type="button" disabled={!show.trim() || !selectedInputs.length || !selectedPlot.items.length || !needs.trim()} onClick={event => {
      const content = event.currentTarget.closest("section")?.querySelector("article");
      if (content && !printableRider(content, show)) setMessage("Allow a new tab to open the rider.");
    }}>Preview printable rider</button>
    <p>Name the show, include at least one input and plot item, and enter production needs. The print preview checks the page length.</p>
    {message && <p role="alert">{message}</p>}
    <article hidden><h1>{show} · Tech rider</h1>{date && <p>{date}</p>}
      <h2>Audio inputs</h2><table><thead><tr><th>Ch</th><th>Source</th><th>Patch</th></tr></thead><tbody>{selectedInputs.map((row, i) => <tr key={i}><td>{row.channel}</td><td>{row.source}</td><td>{row.patch}</td></tr>)}</tbody></table>
      <h2>Stage plot</h2><p>Upstage at top · Audience at bottom</p><StageDiagram plot={selectedPlot} />
      <h2>Production needs</h2><p>{needs}</p>
    </article>
  </section>;
  return { editor, clear };
}
