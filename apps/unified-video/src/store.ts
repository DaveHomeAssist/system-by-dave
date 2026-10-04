import Dexie, { type Table } from "dexie";
import { VIDEO_SCHEMA, videoDocumentSchema, type VideoDocument } from "./model";

export const VIDEO_DB = "av-by-dave-unified-video";

class VideoDb extends Dexie {
  documents!: Table<unknown, string>;

  constructor() {
    super(VIDEO_DB);
    this.version(1).stores({ documents: "documentId, savedAt, title" });
  }
}

let db: VideoDb | undefined;
function database(): VideoDb { return db ??= new VideoDb(); }

export type StoredDocument =
  | { status: "missing" }
  | { status: "ok"; document: VideoDocument }
  | { status: "read-only"; reason: string; raw: unknown };

export function assessDocument(raw: unknown): StoredDocument {
  if (raw === undefined) return { status: "missing" };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { status: "read-only", reason: "This saved document is not a readable Video record.", raw };
  }
  const schema = (raw as Record<string, unknown>).schema;
  if (schema !== VIDEO_SCHEMA) {
    return { status: "read-only", reason: "This document uses a different or newer Video format.", raw };
  }
  const result = videoDocumentSchema.safeParse(raw);
  if (!result.success) {
    return { status: "read-only", reason: "This document has fields or values this version cannot safely edit.", raw };
  }
  return { status: "ok", document: result.data };
}

export async function loadDocument(documentId: string): Promise<StoredDocument> {
  return assessDocument(await database().documents.get(documentId));
}

export async function listDocuments(): Promise<StoredDocument[]> {
  const values = await database().documents.toArray();
  return values.map(assessDocument);
}

export class SaveConflict extends Error {
  constructor(message: string) { super(message); this.name = "SaveConflict"; }
}

export function prepareSave(draft: VideoDocument, stored: unknown, expectedRevision: number, savedAt: string): VideoDocument {
  const parsed = videoDocumentSchema.parse(draft);
  const current = assessDocument(stored);
  if (current.status === "read-only") throw new SaveConflict(current.reason);
  if (current.status === "missing" && expectedRevision !== 0) {
    throw new SaveConflict("This document was removed in another tab. Download your copy before continuing.");
  }
  if (current.status === "ok" && current.document.revision !== expectedRevision) {
    throw new SaveConflict("Another tab saved a newer version. Download your copy before reloading.");
  }
  if (current.status === "ok" && current.document.documentId !== parsed.documentId) {
    throw new SaveConflict("The saved document identity changed. No data was overwritten.");
  }
  return videoDocumentSchema.parse({ ...parsed, revision: expectedRevision + 1, savedAt });
}

export async function saveDocument(draft: VideoDocument, expectedRevision: number): Promise<VideoDocument> {
  const table = database().documents;
  return database().transaction("rw", table, async () => {
    const current = await table.get(draft.documentId);
    const next = prepareSave(draft, current, expectedRevision, new Date().toISOString());
    await table.put(next);
    return next;
  });
}
