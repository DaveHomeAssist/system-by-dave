import { z } from "zod";

export const VIDEO_SCHEMA = "av-by-dave.unified-video.v1" as const;

const text = z.string();
const fields = z.record(text);
const provenance = z.object({
  tool: text,
  storageKey: text,
  rowId: text,
  sourceHash: text,
  importedAt: text,
  importerVersion: text,
  unmappedFields: z.record(z.unknown()),
}).strict();

const recordBase = z.object({
  id: text.min(1),
  notes: text,
  provenance: provenance.optional(),
});

export const endpointSchema = recordBase.extend({
  label: text,
  kind: z.enum([
    "camera", "playback", "graphics", "switcher", "router", "processor",
    "converter", "encoder", "recorder", "display", "projector", "led-wall",
    "confidence", "monitor", "platform", "other",
  ]),
  room: text,
  gearReferenceId: text,
}).strict();

export const routeSchema = recordBase.extend({
  family: z.enum(["signal-flow", "video-patch"]),
  sourceEndpointId: text,
  destinationEndpointId: text,
  hopEndpointIds: z.array(text),
  source: text,
  processor: text,
  destination: text,
  system: text,
  type: text,
  format: text,
  connector: text,
  input: text,
  converter: text,
  route: text,
  backup: text,
  status: text,
}).strict();

export const displaySchema = recordBase.extend({
  family: z.enum(["display-plan", "projection-plan"]),
  display: text,
  screen: text,
  type: text,
  surface: text,
  size: text,
  aspect: text,
  projector: text,
  lens: text,
  throwDistance: text,
  position: text,
  input: text,
  processor: text,
  resolution: text,
  refresh: text,
  route: text,
  blend: text,
  backup: text,
  status: text,
}).strict();

export const streamSchema = recordBase.extend({
  encoder: text,
  type: text,
  platform: text,
  destination: text,
  server: text,
  keyLabel: text,
  input: text,
  resolution: text,
  bitrate: text,
  audio: text,
  record: text,
  backup: text,
  status: text,
}).strict();

export const recordingSchema = recordBase.extend({
  record: text,
  source: text,
  type: text,
  format: text,
  resolution: text,
  audio: text,
  media: text,
  status: text,
  duration: text,
  backup: text,
}).strict();

export const shotSchema = recordBase.extend({
  number: text,
  cue: text,
  camera: text,
  type: text,
  subject: text,
  framing: text,
  movement: text,
  preset: text,
  status: text,
}).strict();

export const cueSchema = recordBase.extend({
  cue: text,
  file: text,
  type: text,
  duration: text,
  aspect: text,
  audio: text,
  destination: text,
  status: text,
  backup: text,
}).strict();

export const videoDocumentSchema = z.object({
  schema: z.literal(VIDEO_SCHEMA),
  documentId: text.min(1),
  revision: z.number().int().nonnegative(),
  savedAt: text,
  title: text,
  // Launch hints are descriptive. They never identify a document or authorize a write.
  showContext: z.object({ showName: text, venue: text, date: text }).strict(),
  // One entry per imported legacy page keeps its original show metadata verbatim.
  sourceMetadata: z.array(z.object({ tool: text, fields }).strict()),
  endpoints: z.array(endpointSchema),
  routes: z.array(routeSchema),
  displays: z.array(displaySchema),
  streams: z.array(streamSchema),
  recordings: z.array(recordingSchema),
  shots: z.array(shotSchema),
  cues: z.array(cueSchema),
}).strict();

export type VideoDocument = z.infer<typeof videoDocumentSchema>;
export type VideoRoute = z.infer<typeof routeSchema>;

export function createVideoDocument(documentId: string): VideoDocument {
  return {
    schema: VIDEO_SCHEMA,
    documentId,
    revision: 0,
    savedAt: "",
    title: "Untitled video plan",
    showContext: { showName: "", venue: "", date: "" },
    sourceMetadata: [],
    endpoints: [],
    routes: [],
    displays: [],
    streams: [],
    recordings: [],
    shots: [],
    cues: [],
  };
}

export type Readiness = "open" | "ready" | "issue" | "spare" | "done";

const readinessByFamily: Record<string, Record<string, Readiness>> = {
  "signal-flow": { verified: "ready", pending: "open", issue: "issue", backup: "spare" },
  "video-patch": { planned: "open", patched: "open", routed: "open", tested: "ready", ready: "ready", issue: "issue", spare: "spare" },
  "display-plan": { planned: "open", cabled: "open", routed: "open", tested: "ready", ready: "ready", issue: "issue", backup: "spare" },
  "projection-plan": { planned: "open", rigged: "open", focused: "open", lined: "open", tested: "ready", ready: "ready", issue: "issue", spare: "spare" },
  "stream-plan": { planned: "open", configured: "open", sending: "open", tested: "ready", ready: "ready", issue: "issue", backup: "spare" },
  "record-log": { armed: "open", rolling: "open", stopped: "done", issue: "issue", delivered: "done" },
  "camera-shot-list": { ready: "ready", hold: "open", problem: "issue", taken: "done" },
  "playback-check": { ready: "ready", pending: "open", issue: "issue", played: "done" },
};

export function deriveReadiness(family: keyof typeof readinessByFamily, status: string): Readiness {
  return readinessByFamily[family]?.[status] ?? "open";
}
