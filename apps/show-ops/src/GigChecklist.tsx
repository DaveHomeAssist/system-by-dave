import { useId, useState } from "react";
import type { RecordRow } from "../../../show-ops/model.mjs";
import { AdvanceQuestions } from "./AdvanceQuestions";
import { gigExamples } from "./gigTemplates";
import { phases, phaseTasks, printPhase } from "./gigChecklists";
import type { ShowDocument } from "./model";

type Props = {
  doc: ShowDocument;
  add: (rows: RecordRow[]) => void;
  toggle: (row: RecordRow) => void;
};

export function GigChecklist({ doc, add, toggle }: Props) {
  const id = useId();
  const existing = gigExamples.find(example => doc.tasks.some(row => row.id.startsWith("gig-check-" + example.id + "-")));
  const [gigId, chooseGig] = useState(existing?.id || gigExamples.find(example => example.title === doc.show)?.id || "");
  const [phaseId, choosePhase] = useState("advance");
  const [printMessage, setPrintMessage] = useState("");
  const example = gigExamples.find(item => item.id === gigId);
  const phase = phases.find(item => item.id === phaseId)!;
  const required = phaseTasks(gigId, phase);
  const savedRows = new Map(doc.tasks.map(row => [row.id, row]));
  const missing = required.filter(row => !savedRows.has(row.id));
  const current = required.flatMap(row => savedRows.get(row.id) || []);
  return <section aria-label="Gig checklist builder">
    <h2>Gig checklist</h2>
    <label htmlFor={id + "-gig"}>Checklist gig type</label>
    <select id={id + "-gig"} value={gigId} onChange={event => { chooseGig(event.target.value); setPrintMessage(""); }}>
      <option value="">Choose a gig</option>
      {gigExamples.map(gig => <option key={gig.id} value={gig.id}>{gig.label}</option>)}
    </select>
    {example && <>
      <label htmlFor={id + "-phase"}>Checklist phase</label>
      <select id={id + "-phase"} value={phaseId} onChange={event => { choosePhase(event.target.value); setPrintMessage(""); }}>
        {phases.map(item => <option value={item.id} key={item.id}>{item.label}</option>)}
      </select>
      {missing.length > 0 && <div><ul>{missing.map(row => <li key={row.id}>{row.name}</li>)}</ul>
        <button type="button" onClick={() => add(missing)}>Add {phase.label} checks to this show</button></div>}
      {current.length > 0 && <div>
        <p>{current.filter(row => row.status === "Done").length} of {required.length} done · {doc.show || "Untitled show"}</p>
        {current.map(row => <label className="ops-check-choice" key={row.id}><input type="checkbox" checked={row.status === "Done"} onChange={() => toggle(row)} /> {row.name}</label>)}
        <button type="button" onClick={() => setPrintMessage(printPhase(doc.show || "Untitled show", doc.date, example.label, phase.label, current) ? "" : "Allow a new tab to open the printable checklist.")}>Open printable phase checklist</button>
        <p>Use Save to keep these tasks with the show.</p>
      </div>}
      {printMessage && <p role="status">{printMessage}</p>}
      <AdvanceQuestions gig={gigId} label={example.label} show={doc.show} date={doc.date} />
    </>}
  </section>;
}
