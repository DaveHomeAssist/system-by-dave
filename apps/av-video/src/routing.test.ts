import { expect, it } from "vitest";
import { buildGraph, deviceHeight, deviceId, diagramSvg, routeDiagram } from "./graph";
import { emptyDocument, newRoute, sampleDocument } from "./model";
import { crosses, orthogonalPath, type Point } from "./routing";

it("routes every sample cable around unrelated equipment, including camera past converter", () => {
  const { devices, wires } = buildGraph(sampleDocument());
  for (const wire of wires) {
    const a = devices.find(d => d.id === wire.source)!, b = devices.find(d => d.id === wire.target)!;
    const route = orthogonalPath({ x: a.position.x + 240, y: a.position.y + 63 + wires.filter(w => w.source === a.id).indexOf(wire) * 26 }, { x: b.position.x - 8, y: b.position.y + 63 + wires.filter(w => w.target === b.id).indexOf(wire) * 26 }, devices.map(d => ({ ...d.position, width: 240, height: deviceHeight(d) })));
    expect(route.blocked).toBe(false);
    for (let i = 1; i < route.points.length; i++) for (const d of devices.filter(d => d.id !== a.id && d.id !== b.id)) expect(crosses(route.points[i - 1], route.points[i], { ...d.position, width: 240, height: deviceHeight(d) })).toBe(false);
  }
});
it("handles reversed directions and reports an enclosed port instead of drawing through a device", () => {
  const boxes = [{ x: 0, y: 0, width: 240, height: 110 }, { x: 400, y: 180, width: 240, height: 110 }];
  const route = orthogonalPath({ x: 640, y: 243 }, { x: -8, y: 63 }, boxes);
  expect(route.blocked).toBe(false);
  for (let i = 1; i < route.points.length; i++) for (const box of boxes) expect(crosses(route.points[i - 1], route.points[i], box)).toBe(false);
  expect(orthogonalPath({ x: 240, y: 63 }, { x: 400, y: 243 }, [...boxes, { x: 230, y: 20, width: 100, height: 100 }]).blocked).toBe(true);
});

it("uses tighter clearance when a moved device is close without being overlapped", () => {
  const boxes = [{ x: 0, y: 140, width: 240, height: 110 }, { x: 100, y: 0, width: 240, height: 110 }, { x: 370, y: 60, width: 240, height: 110 }];
  expect(orthogonalPath({ x: 240, y: 203 }, { x: 362, y: 123 }, boxes).blocked).toBe(false);
});

const switcher = "BlackMagic Tv Studio";
const converterA = "HDMI to SDI converter A";
const converterB = "HDMI to SDI converter B";
const sources = ["Camera 1", "Camera 2", "PTZ camera 1", "Graphics computer", "Playback computer"];
const converters = ["", "", "", converterA, converterB];

function contact(a: Point, b: Point, c: Point, d: Point): boolean {
  const minX = Math.max(Math.min(a.x, b.x), Math.min(c.x, d.x));
  const maxX = Math.min(Math.max(a.x, b.x), Math.max(c.x, d.x));
  const minY = Math.max(Math.min(a.y, b.y), Math.min(c.y, d.y));
  const maxY = Math.min(Math.max(a.y, b.y), Math.max(c.y, d.y));
  return minX <= maxX && minY <= maxY;
}

it.each([
  { placement: "far right", x: 1323, y: 245 },
  { placement: "closer to converters", x: 1003, y: 249 },
  { placement: "higher right", x: 1100, y: 134 },
])("separates the five patched feeds with the switcher $placement", ({ x, y }) => {
  // Reconstructed from the screenshot offsets in canvas units, using the
  // 240-unit node width as scale. Pan and zoom do not change path geometry.
  const doc = emptyDocument();
  doc.routes = sources.map((source, i) => ({
    ...newRoute(), source, converter: converters[i], destination: switcher, input: `Switcher input ${i + 1}`,
  }));
  doc.graphDevices = [switcher, converterA, converterB].map(label => ({ id: deviceId(label), label, kind: "processor" }));
  doc.graphPositions = Object.fromEntries(sources.map((source, i) => [deviceId(source), { x: 40, y: 40 + i * 136 }]));
  doc.graphPositions[deviceId(converterA)] = { x: 407, y: 453 };
  doc.graphPositions[deviceId(converterB)] = { x: 412, y: 590 };
  doc.graphPositions[deviceId(switcher)] = { x, y };
  const { devices, wires } = buildGraph(doc);
  const paths = routeDiagram(devices, wires);
  const incoming = wires.filter(wire => wire.target === deviceId(switcher));
  expect(incoming.map(wire => [wire.source, wire.targetPort])).toEqual(sources.map((source, i) =>
    [deviceId(converters[i] || source), `Switcher input ${i + 1}`]));
  expect(incoming.map(wire => paths.get(wire.id)!.points.at(-1))).toEqual(sources.map((_, i) => ({ x: x - 8, y: y + 63 + i * 26 })));
  const svg = diagramSvg(doc);
  const all = [...paths.values()];
  expect(all).toHaveLength(7);
  for (const [index, path] of all.entries()) {
    expect(path.blocked).toBe(false);
    expect(svg).toContain(`d="${path.path}"`);
    for (const other of all.slice(index + 1)) {
      for (let i = 1; i < path.points.length; i++) {
        for (let j = 1; j < other.points.length; j++) {
          expect(contact(path.points[i - 1], path.points[i], other.points[j - 1], other.points[j])).toBe(false);
        }
      }
    }
  }
});

it("keeps all routed points inside the SVG when crowded feeds take outside detours", () => {
  const doc = emptyDocument();
  doc.routes = Array.from({ length: 10 }, (_, i) => ({
    ...newRoute(), source: `Source ${i + 1}`, destination: switcher, input: `Switcher input ${i + 1}`,
  }));
  doc.graphPositions = Object.fromEntries(doc.routes.map((route, i) =>
    [deviceId(route.source), { x: 40, y: 40 + (9 - i) * 136 }]));
  doc.graphPositions[deviceId(switcher)] = { x: 700, y: 40 };
  const { devices, wires } = buildGraph(doc);
  const paths = routeDiagram(devices, wires);
  const svg = diagramSvg(doc);
  const [left, top, width, height] = svg.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  for (const path of paths.values()) {
    expect(path.blocked).toBe(false);
    for (const point of path.points) {
      expect(point.x).toBeGreaterThanOrEqual(left + 10);
      expect(point.x).toBeLessThanOrEqual(left + width - 10);
      expect(point.y).toBeGreaterThanOrEqual(top + 10);
      expect(point.y).toBeLessThanOrEqual(top + height - 10);
    }
  }
});
