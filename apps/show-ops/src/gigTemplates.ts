import { empty, statuses, type Document, type Kind } from "../../../show-ops/model.mjs";

type Entry = [name: string, detail: string];
type Example = {
  id: string;
  label: string;
  title: string;
  brief: string;
  tools: string[];
  rooms: Entry[];
  crew: Entry[];
  tasks: Entry[];
};

export const gigExamples: Example[] = [
  {
    id: "keynote", label: "Corporate general session", title: "Ballroom keynote",
    brief: "A 500-seat keynote with two side screens, a lectern and a breakout room.",
    tools: ["throwline", "av-video", "show-ops"],
    rooms: [["Grand Ballroom", "Stage, lectern and two projection screens."], ["Breakout 201", "Confirm the unlabeled network drop with IT."]],
    crew: [["Avery Chen", "A1 · Lectern, slides playback and room mix."], ["Mara Singh", "V1 · Switcher, screens and backup laptop."]],
    tasks: [["Line check the lectern", "A1 · Check both the room mix and the record feed."], ["Verify the backup laptop", "V1 · Switch to backup before doors and confirm both screens."]]
  },
  {
    id: "club", label: "Club concert", title: "Two-band changeover",
    brief: "A support act hands the stage to a four-piece headliner in 20 minutes.",
    tools: ["av-audio", "stageplotter", "show-ops"],
    rooms: [["Stage left", "Stagebox, guest inputs and spare DI."], ["Front of house", "House mix position and guest desk handoff."]],
    crew: [["Mix engineer", "Advance headliner inputs."], ["Stage patch tech", "Label the shared drum lines before doors."]],
    tasks: [["Mark shared inputs", "Retain drum patch during changeover."], ["Line check the headliner", "Check playback L/R and lead vocal with monitors."]]
  },
  {
    id: "theatre", label: "Theatre", title: "Lantern House rehearsal",
    brief: "A proscenium play uses projection cues through a three-week run.",
    tools: ["cue-sheet", "throwline", "show-timer"],
    rooms: [["Booth", "Playback, stage manager call and house monitor."], ["Stage", "Scenic projection surface."]],
    crew: [["Stage manager", "Call the scene transitions."], ["Projection operator", "Check alignment and record rehearsal notes."]],
    tasks: [["Run the scene two transition", "Review cue 21 against the scenic move."], ["Hand off the cue notes", "Mark the revised hold point before the next call."]]
  },
  {
    id: "worship", label: "House of worship", title: "Sunday service",
    brief: "A volunteer crew runs spoken word, music, lyrics and camera feeds.",
    tools: ["av-audio", "teleprompter", "av-video"],
    rooms: [["Sanctuary", "Lectern and band positions."], ["Media booth", "Lyrics, camera cuts and stream monitoring."]],
    crew: [["Service audio lead", "Check speech and band inputs."], ["Lyrics operator", "Follow transitions and reading cues."]],
    tasks: [["Check spoken word", "Listen in the house and the stream return."], ["Rehearse the lyric handoff", "Confirm the final verse and transition to the reading."]]
  },
  {
    id: "esports", label: "Esports", title: "Campus LAN final",
    brief: "Two teams, a commentary desk and a multi-camera stream with replay.",
    tools: ["av-video", "av-calculator", "cue-sheet"],
    rooms: [["Commentary desk", "Two headsets and a program return."], ["Control room", "Program, clean feed and replay."]],
    crew: [["Technical director", "Switch game, desk and replay sources."], ["Stream operator", "Monitor program return and record status."]],
    tasks: [["Confirm clean and program feeds", "Check logo and score graphics on each output."], ["Run a replay handoff", "Check commentary return and cue back to live play."]]
  },
  {
    id: "broadcast", label: "Broadcast", title: "Harbor Desk Live",
    brief: "A studio host and a remote guest deliver a live bulletin with a clean feed and a captioned program output.",
    tools: ["av-video", "cue-sheet", "teleprompter"],
    rooms: [["Studio floor", "Host on camera one with a confidence return."], ["Gallery", "Program, clean, captions and transmission return."]],
    crew: [["Technical director", "Switch the studio and remote contributions."], ["Broadcast audio mixer", "Supply a mix-minus to the remote guest."]],
    tasks: [["Prove the remote return", "Confirm the guest hears the host without their own delayed voice."], ["Check transmission return", "Compare captioned program and the clean recording before going on air."]]
  }
];

export function makeGigDocument(example: Example): Document {
  const doc = { ...empty(), show: example.title, notes: example.brief };
  for (const kind of ["rooms", "crew", "tasks"] as Kind[]) {
    doc[kind] = example[kind].map(([name, detail], index) => ({
      id: `sample-${example.id}-${kind}-${index + 1}`, name, detail, status: statuses[kind][0]
    }));
  }
  return doc;
}
