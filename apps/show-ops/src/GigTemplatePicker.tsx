import { useId, useState } from "react";
import { download } from "../../shared/av-console/pack";
import { gigExamples, makeGigDocument } from "./gigTemplates";

type ToolEntry = { id: string; href: string; name: string };
export function GigTemplatePicker({ review, cancelPreview }: { review: (file: File) => void; cancelPreview: () => void }) {
  const pickerId = useId();
  const [id, setId] = useState("");
  const example = gigExamples.find(entry => entry.id === id);
  const registry = (window as { SBD_REGISTRY?: { tools?: ToolEntry[] } }).SBD_REGISTRY;
  const tools = example?.tools.flatMap(id => registry?.tools?.filter(tool => tool.id === id) || []) || [];
  const fileName = `sample-${id}.json`;
  const sampleJSON = example ? JSON.stringify(makeGigDocument(example), null, 2) : "";
  return <section aria-label="Fictional show templates">
    <label htmlFor={pickerId}>Pick your gig type</label>
    <select id={pickerId} data-gig-picker value={id} onChange={e => { cancelPreview(); setId(e.target.value); }}>
      <option value="">Choose a gig</option>
      {gigExamples.map(entry => <option value={entry.id} key={entry.id}>{entry.label}</option>)}
    </select>
    {example && <div className="ops-preview">
      <strong>{example.title}</strong><p>{example.brief}</p>
      <p>First task: {example.tasks[0][0]}. {example.tasks[0][1]}</p>
      <ol aria-label="Starter tools">{tools.map(tool => <li key={tool.id}>
        <a href={new URL("../" + tool.href, location.href).href} target="_blank" rel="noopener noreferrer">{tool.name}</a>
      </li>)}</ol>
      <button type="button" onClick={() => review(new File([sampleJSON], fileName, { type: "application/json" }))}>Review sample for import</button>
      <button type="button" onClick={() => download(fileName, sampleJSON)}>Download sample JSON</button>
    </div>}
  </section>;
}
