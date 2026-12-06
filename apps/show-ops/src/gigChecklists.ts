import type { RecordRow } from "../../../show-ops/model.mjs";

export const phases = [
  { id: "advance", label: "Advance", common: "Confirm the schedule, access window and crew call." },
  { id: "prep", label: "Prep", common: "Label the primary and spare signal paths." },
  { id: "loadin", label: "Load In", common: "Walk the installed path with the department lead." },
  { id: "show", label: "Show", common: "Log cue changes and hand them to the next operator." },
  { id: "strike", label: "Strike", common: "Confirm that recording and playback media are clear to remove." },
  { id: "closeout", label: "Closeout", common: "Send the show report and record unresolved faults." },
] as const;

type Phase = typeof phases[number]["id"];
const byGig: Record<string, Record<Phase, string>> = {
  keynote: { advance: "Confirm the final slide deck and aspect ratio.", prep: "Load the deck on primary and backup playback.", loadin: "Check the lectern and both side screens.", show: "Preview the next presenter and verify the confidence feed.", strike: "Collect the presenter’s playback adapter.", closeout: "Confirm the client received the session recording." },
  club: { advance: "Confirm the headliner’s patch and changeover time.", prep: "Label the shared drum lines and guest returns.", loadin: "Line check the stagebox with the monitor engineer.", show: "Confirm playback and lead vocal after changeover.", strike: "Return guest microphones to their cases.", closeout: "Record substitutions against the advance." },
  theatre: { advance: "Confirm the cue caller and rehearsal windows.", prep: "Match the cue list revision to the playback session.", loadin: "Walk scenic positions during the projection check.", show: "Confirm the standby and go for the first transition.", strike: "Archive the final cue file before clearing playback.", closeout: "Hand off the final cue notes and file revision." },
  worship: { advance: "Confirm the service order and speaking positions.", prep: "Load lyrics and readings in service order.", loadin: "Listen to speech in the sanctuary and stream return.", show: "Confirm the handoff from music to the reading.", strike: "Collect wireless packs and log their return.", closeout: "Hand the volunteer crew the revised service notes." },
  esports: { advance: "Confirm team stations, replay sources and clean feed.", prep: "Match the observer formats and score graphics.", loadin: "Check commentary return and stream sync.", show: "Run the replay handoff back to live play.", strike: "Collect local replay and program recordings.", closeout: "Deliver the final match recording and score log." },
  broadcast: { advance: "Confirm the transmission window and remote guest booking.", prep: "Prepare the captioned program and clean-feed routes.", loadin: "Test remote mix-minus with the guest on the line.", show: "Monitor the transmission return through the live segment.", strike: "Verify the program and clean records before disconnecting.", closeout: "Deliver both files with segment times and caption status." },
};

export function phaseTasks(gig: string, phase: typeof phases[number]): RecordRow[] {
  const detail = byGig[gig]?.[phase.id];
  if (!detail) return [];
  return [phase.common, detail].map((name, index) => ({
    id: 'gig-check-' + gig + '-' + phase.id + '-' + (index + 1),
    name, detail: phase.label, status: "Open",
  }));
}

export function printPhase(show: string, date: string, gig: string, phase: string, tasks: RecordRow[]): boolean {
  const page = window.open("", "_blank");
  if (!page) return false;
  page.opener = null;
  const doc = page.document;
  doc.title = [show, phase, "Checklist"].join(" · ");
  doc.documentElement.lang = "en";
  const style = doc.createElement("style");
  style.textContent = "@page{margin:18mm}body{font:16px/1.5 system-ui,sans-serif;max-width:44rem;margin:2rem auto;padding:0 1rem;color:#111}li{margin:.8rem 0;break-inside:avoid}button{padding:.5rem 1rem;font:inherit}@media print{button{display:none}body{margin:0}}";
  doc.head.append(style);
  const heading = doc.createElement("h1");
  heading.textContent = show;
  const subheading = doc.createElement("p");
  subheading.textContent = [date, gig, phase + " checklist"].filter(Boolean).join(" · ");
  const list = doc.createElement("ul");
  tasks.forEach(row => {
    const item = doc.createElement("li");
    item.textContent = "[" + row.status + "] " + row.name + (row.detail && row.detail !== phase ? " · " + row.detail : "");
    list.append(item);
  });
  const print = doc.createElement("button");
  print.type = "button";
  print.textContent = "Print checklist";
  print.addEventListener("click", () => page.print());
  doc.body.append(heading, subheading, list, print);
  return true;
}
