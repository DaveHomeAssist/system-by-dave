import { describe, expect, it } from "vitest";
import { createVideoDocument, deriveReadiness, videoDocumentSchema } from "./model";
import { assessDocument, prepareSave, SaveConflict } from "./store";

describe("Unified Video document", () => {
  it("starts without samples or a show identity", () => {
    const document = createVideoDocument("video-1");
    expect(videoDocumentSchema.parse(document)).toEqual(document);
    expect(document.routes).toEqual([]);
    expect(document.showContext.showName).toBe("");
  });

  it("keeps original field text, statuses, source metadata and unmapped import fields", () => {
    const document = createVideoDocument("video-2");
    document.sourceMetadata.push({ tool: "signal-flow", fields: { venue: "  FMP  ", videoLead: "" } });
    document.routes.push({
      id: "route-1", notes: "Line one\n  Line two", family: "signal-flow",
      sourceEndpointId: "", destinationEndpointId: "", hopEndpointIds: [],
      source: "  Cam 1  ", processor: "Switcher", destination: "  Screen A  ",
      system: "video", type: "", format: "1080p59.94", connector: "BNC",
      input: "4", converter: "", route: "A > B", backup: "TBD", status: "backup",
      provenance: {
        tool: "signal-flow", storageKey: "signal-flow.v1", rowId: "route-1",
        sourceHash: "sha256:fixture", importedAt: "2026-10-02T00:00:00Z",
        importerVersion: "test", unmappedFields: { custom: { label: "keep me" } },
      },
    });
    const encoded = JSON.stringify(videoDocumentSchema.parse(document));
    expect(videoDocumentSchema.parse(JSON.parse(encoded))).toEqual(document);
  });

  it("rejects fields this version would otherwise discard", () => {
    const document = { ...createVideoDocument("video-3"), futureField: "must survive" };
    expect(videoDocumentSchema.safeParse(document).success).toBe(false);
  });

  it("keeps each legacy status vocabulary separate from derived readiness", () => {
    expect(deriveReadiness("signal-flow", "backup")).toBe("spare");
    expect(deriveReadiness("video-patch", "tested")).toBe("ready");
    expect(deriveReadiness("record-log", "rolling")).toBe("open");
    expect(deriveReadiness("record-log", "delivered")).toBe("done");
    expect(deriveReadiness("camera-shot-list", "problem")).toBe("issue");
    expect(deriveReadiness("playback-check", "played")).toBe("done");
    expect(deriveReadiness("stream-plan", "future-status")).toBe("open");
  });
});

describe("Video save guard", () => {
  it("saves a new document and increments its revision", () => {
    const draft = createVideoDocument("video-4");
    const saved = prepareSave(draft, undefined, 0, "2026-10-02T01:00:00Z");
    expect(saved.revision).toBe(1);
    expect(saved.savedAt).toBe("2026-10-02T01:00:00Z");
  });

  it("does not replace newer, unknown-field, or incompatible records", () => {
    const draft = createVideoDocument("video-5");
    const current = prepareSave(draft, undefined, 0, "2026-10-02T01:00:00Z");
    expect(() => prepareSave(draft, current, 0, "later")).toThrow(SaveConflict);
    expect(() => prepareSave(draft, { ...current, futureField: "keep" }, 1, "later")).toThrow(SaveConflict);
    expect(() => prepareSave(draft, { ...current, schema: "av-by-dave.unified-video.v2" }, 1, "later")).toThrow(SaveConflict);
    expect(assessDocument({ ...current, futureField: "keep" }).status).toBe("read-only");
  });
});
