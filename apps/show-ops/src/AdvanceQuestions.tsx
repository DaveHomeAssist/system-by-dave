import { useState } from "react";
import { download } from "../../shared/av-console/pack";

const topics = [
  ["Power", "Which circuits or services are available at each production position, who verifies capacity, and when can the house electrician meet the crew?"],
  ["Network", "Which drops are assigned to production, what traffic is permitted, and who can test the connection with us before doors?"],
  ["Rigging", "Which elements require suspension, who approves the design and hardware, and when will the qualified rigging lead review it?"],
  ["Access", "What are the dock appointment, vehicle restrictions, route dimensions and building access hours?"],
  ["Labor", "Who supplies each department, what are the call and break arrangements, and who can approve a change?"],
] as const;

const specific: Record<string, [string, string]> = {
  keynote: ["Network", "Does the presenter’s remote contribution need a dedicated wired connection, and when can both ends rehearse?"],
  club: ["Access", "When can the support act clear the deck, and where can the headliner stage the changeover cases?"],
  theatre: ["Rigging", "Which scenic moves share space with the projected image, and when can the qualified leads review the plot together?"],
  worship: ["Labor", "Which volunteer covers lyrics, stream monitoring and speaking-microphone handoff during the service?"],
  esports: ["Network", "Who supplies the isolated competition and broadcast networks, and when can observer feeds and replay be tested?"],
  broadcast: ["Network", "Who owns the primary and backup contribution paths, and when can the remote guest and transmission desk join a line test?"],
};

export function AdvanceQuestions({ gig, label, show, date }: { gig: string; label: string; show: string; date: string }) {
  const [selected, setSelected] = useState<string[]>(topics.map(([topic]) => topic));
  const questions = topics.filter(([topic]) => selected.includes(topic)).map(([topic, question]) => {
    const extra = specific[gig];
    return { topic, lines: extra && extra[0] === topic ? [question, extra[1]] : [question] };
  });
  const text = [show || label, [date, label, "Advance questions"].filter(Boolean).join(" · "), ...questions.flatMap(({topic, lines}) => ["", topic, ...lines.map(line => "- " + line)])].join("\n");
  return <details className="ops-advance-questions"><summary>Generate advance questions</summary>
    <fieldset><legend>Topics to include</legend>
      {topics.map(([topic]) => <label className="ops-check-choice" key={topic}><input type="checkbox" checked={selected.includes(topic)}
        onChange={() => setSelected(current => current.includes(topic) ? current.filter(name => name !== topic) : [...current, topic])} /> {topic}</label>)}
    </fieldset>
    {questions.map(({topic, lines}) => <div key={topic}><h3>{topic}</h3><ul>{lines.map(line => <li key={line}>{line}</li>)}</ul></div>)}
    {!questions.length && <p>Choose a topic to generate questions.</p>}
    <button type="button" disabled={!questions.length} onClick={() => download("advance-" + gig + ".txt", text, "text/plain;charset=utf-8")}>Download selected questions</button>
  </details>;
}
