// source/apps/fmp-camera-sim/src/render/terrainBuilder.ts
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, Vector3 } from "three";

// source/apps/fmp-camera-sim/src/domain/validate.ts
var IssueList = class {
  issues = [];
  add(path, message) {
    this.issues.push({ path, message });
  }
  get ok() {
    return this.issues.length === 0;
  }
};

// source/apps/fmp-camera-sim/src/domain/structures.ts
var sceneDemo = (value, note = "Unmeasured procedural assumption. Photos establish presence and relationships only.") => ({ value, status: "demo", note, provenance: { method: "assumption", sourceIds: [] } });
var fixture = (id, kind, right, height, upstage, width, tall, depth) => ({ id, kind, enabled: sceneDemo(true), position: sceneDemo({ right, height, upstage }), size: sceneDemo({ right: width, height: tall, upstage: depth }), yaw: sceneDemo(0) });
var operatorConfirmed = (value, note) => ({ value, status: "confirmed", note, provenance: { method: "operator", sourceIds: ["operator-display-spec-20260923"] } });
var operatorPresence = (status, note) => ({ value: true, status, note, provenance: { method: "operator", sourceIds: ["operator-display-spec-20260923"] } });
var WALL_ROLES = {
  side: { pitch: 10, presence: () => operatorPresence("confirmed", "Operator confirmed the flanking house walls (10 mm pitch); P034 and P064/P079 show them. Size and mounting position remain unmeasured.") },
  delay: { pitch: 8, presence: () => operatorPresence("inferred", "Operator confirmed delay walls with 8 mm pitch. The count of four and each position come from the house reference inventory and are unverified; disable any wall that does not exist.") }
};
function led(id, role, x, y, upstage, yaw = 0) {
  const f = fixture(id, "led", x, y, upstage, 7.2, 4.05, 0.25);
  f.yaw.value = yaw;
  f.enabled = WALL_ROLES[role].presence();
  f.size.note = "Demo physical size. The 1600 \xD7 900 pixel space is not verified as native LED resolution and does not establish wall dimensions.";
  f.display = {
    pixelWidth: operatorConfirmed(1600, "Operator supplied pixel space; processor canvas versus native wall resolution unresolved."),
    pixelHeight: operatorConfirmed(900, "Operator supplied pixel space; does not determine physical height."),
    pitchMm: operatorConfirmed(WALL_ROLES[role].pitch, "Operator correction: 10 mm side walls, 8 mm delay walls.")
  };
  return f;
}
function defaultStructures() {
  return { version: 1, shell: {
    halfWidth: sceneDemo(55),
    frontUpstage: sceneDemo(24),
    rearDownstage: sceneDemo(57),
    rearCurve: sceneDemo(12),
    eaveHeight: sceneDemo(17),
    ridgeHeight: sceneDemo(24),
    rearFloor: sceneDemo(13.066),
    bayCount: sceneDemo(12),
    openingHeight: sceneDemo(13),
    catwalkSpan: sceneDemo(30)
  }, fixtures: [
    fixture("fan-left", "fan", -13, 16, -12, 5, 0.4, 5),
    fixture("fan-right", "fan", 13, 16, -12, 5, 0.4, 5),
    fixture("fan-rear", "fan", 0, 18, -30, 5, 0.4, 5),
    fixture("rail-left", "railing", -26, 7, -25, 8, 1.05, 0.08),
    fixture("rail-right", "railing", 26, 7, -25, 8, 1.05, 0.08),
    led("Stage Right LED", "side", 23, 8, 0),
    led("Stage Left LED", "side", -23, 8, 0),
    led("D3 lawn delay", "delay", 40, 17, -47, -30),
    led("D1 lawn delay", "delay", 15, 19, -57, -12),
    led("D2 lawn delay", "delay", -15, 19, -57, 12),
    led("D4 lawn delay", "delay", -40, 17, -47, 30),
    { ...fixture("Front of House", "foh", 0, 0.15, -36.5, 7, 1.1, 6), position: sceneDemo({ right: 0, height: 0.15, upstage: -36.5 }, "Mix position at the front of section 202 in the seating plan. Horizontal position and footprint unmeasured. Height is clearance above the highest local bowl tread.") },
    fixture("display-support-left", "display-support", -23, 5, 0, 0.3, 10, 0.3),
    fixture("display-support-right", "display-support", 23, 5, 0, 0.3, 10, 0.3)
  ] };
}
function defaultShowPackage() {
  return { version: 1, name: "Demo concert", fixtures: [
    fixture("pa-left", "pa", -14, 8, -1, 1.2, 5, 0.9),
    fixture("pa-right", "pa", 14, 8, -1, 1.2, 5, 0.9),
    fixture("leg-left", "drape", -18, 5.75, 1.2, 1.2, 11.5, 0.12),
    fixture("leg-right", "drape", 18, 5.75, 1.2, 1.2, 11.5, 0.12),
    fixture("show-truss", "truss", 0, 11, 2, 30, 0.7, 0.7),
    fixture("Touring video wall", "led", 0, 6.74, 18.34, 14, 7.875, 0.2),
    fixture("demo-backline", "backline", 0, 0, 0, 1, 1, 1)
  ] };
}
function fixtureContains(f, right, upstage, clearance = 0) {
  const angle = f.yaw.value * Math.PI / 180, dx = -right + f.position.value.right, dz = -upstage + f.position.value.upstage;
  const x = Math.cos(angle) * dx - Math.sin(angle) * dz, z = Math.sin(angle) * dx + Math.cos(angle) * dz;
  return Math.abs(x) <= f.size.value.right / 2 + clearance && Math.abs(z) <= f.size.value.upstage / 2 + clearance;
}

// source/apps/fmp-camera-sim/src/domain/terrain.ts
var demo = (value) => sceneDemo(value, "P093/P095 establish an irregular lawn, paths and exterior context. All coordinates and elevations are unmeasured procedural assumptions.");
function defaultTerrain() {
  return {
    version: 1,
    boundary: demo([{ depth: 0, left: -55, right: 55 }, { depth: 20, left: -67, right: 70 }, { depth: 45, left: -73, right: 68 }, { depth: 70, left: -66, right: 60 }]),
    frontElevation: demo(13.066),
    concourseWidth: demo(3),
    longitudinal: demo([{ at: 0, height: 0 }, { at: 0.35, height: 2.1 }, { at: 0.7, height: 5 }, { at: 1, height: 6.4 }]),
    crossLawn: demo([{ at: 0, height: 0.4 }, { at: 0.3, height: 0 }, { at: 0.65, height: 0.25 }, { at: 1, height: 0.7 }]),
    paths: demo([[{ right: -48, upstage: -61 }, { right: -52, upstage: -83 }, { right: -55, upstage: -110 }], [{ right: 48, upstage: -61 }, { right: 54, upstage: -85 }, { right: 52, upstage: -113 }]]),
    fence: demo([{ right: -60, upstage: -117 }, { right: -30, upstage: -125 }, { right: 0, upstage: -127 }, { right: 30, upstage: -124 }, { right: 54, upstage: -115 }]),
    poles: demo([{ right: -48, upstage: -76 }, { right: 48, upstage: -77 }, { right: -47, upstage: -110 }, { right: 46, upstage: -109 }])
  };
}
var rearDownstage = (s, right) => s.shell.rearDownstage.value - s.shell.rearCurve.value * (right / s.shell.halfWidth.value) ** 2;
function interpolate(samples, at) {
  if (at <= samples[0].at) return samples[0].height;
  for (let i = 1; i < samples.length; i++) if (at <= samples[i].at) {
    const a = samples[i - 1], b = samples[i];
    return a.height + (b.height - a.height) * (at - a.at) / (b.at - a.at);
  }
  return samples[samples.length - 1].height;
}
function solveTerrain(t, s) {
  const vertices = [], triangles = [], rows = 32, columns = 32;
  const boundary = t.boundary.value, maxDepth = boundary[boundary.length - 1].depth;
  const widths = (depth) => ({ left: interpolate(boundary.map((v) => ({ at: v.depth, height: v.left })), depth), right: interpolate(boundary.map((v) => ({ at: v.depth, height: v.right })), depth) });
  for (let j = -1; j <= rows; j++) for (let i = 0; i <= columns; i++) {
    const v = Math.max(0, j / rows), u = i / columns, w = widths(v * maxDepth);
    const right = j === -1 ? -s.shell.halfWidth.value + 2 * s.shell.halfWidth.value * u : w.left + (w.right - w.left) * u;
    const frontRight = boundary[0].left + (boundary[0].right - boundary[0].left) * u;
    const upstage = -(rearDownstage(s, j === -1 ? right : frontRight) + (j === -1 ? 0 : t.concourseWidth.value) + v * maxDepth);
    const height = j === -1 ? s.shell.rearFloor.value : t.frontElevation.value + interpolate(t.longitudinal.value, v) + interpolate(t.crossLawn.value, u) * v;
    vertices.push({ right, upstage, height });
  }
  for (let j = 0; j <= rows; j++) for (let i = 0; i < columns; i++) {
    const a = j * (columns + 1) + i, b = a + 1, c = a + columns + 1, d = c + 1;
    triangles.push(a, b, c, b, d, c);
  }
  function surfaceHeightAt(right, upstage) {
    for (let i = 0; i < triangles.length; i += 3) {
      const a = vertices[triangles[i]], b = vertices[triangles[i + 1]], c = vertices[triangles[i + 2]];
      const det = (b.upstage - c.upstage) * (a.right - c.right) + (c.right - b.right) * (a.upstage - c.upstage);
      if (Math.abs(det) < 1e-10) continue;
      const u = ((b.upstage - c.upstage) * (right - c.right) + (c.right - b.right) * (upstage - c.upstage)) / det;
      const v = ((c.upstage - a.upstage) * (right - c.right) + (a.right - c.right) * (upstage - c.upstage)) / det, w = 1 - u - v;
      if (u >= -1e-8 && v >= -1e-8 && w >= -1e-8) return u * a.height + v * b.height + w * c.height;
    }
    return null;
  }
  return { vertices, triangles, surfaceHeightAt, columns, rows };
}

// source/apps/fmp-camera-sim/src/render/labels.ts
import { CanvasTexture, LinearFilter, Sprite, SpriteMaterial, SRGBColorSpace } from "three";
function makeLabel(text, options) {
  const scale = 4;
  const fontPx = 28 * scale;
  const padX = 14 * scale;
  const padY = 8 * scale;
  const canvas = document.createElement("canvas");
  const measure = canvas.getContext("2d");
  const font = `600 ${fontPx}px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`;
  let width = 200;
  if (measure) {
    measure.font = font;
    width = Math.ceil(measure.measureText(text).width);
  }
  canvas.width = width + padX * 2;
  canvas.height = fontPx + padY * 2;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.font = font;
    ctx.fillStyle = options.background ?? "rgba(12, 16, 22, 0.78)";
    const r = canvas.height / 2.6;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(0, 0, canvas.width, canvas.height, r);
    else ctx.rect(0, 0, canvas.width, canvas.height);
    ctx.fill();
    ctx.fillStyle = options.color ?? "#f4f0e8";
    ctx.textBaseline = "middle";
    ctx.fillText(text, padX, canvas.height / 2 + scale);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  const material = new SpriteMaterial({
    toneMapped: false,
    map: texture,
    transparent: true,
    depthTest: !options.alwaysVisible,
    depthWrite: false
  });
  const sprite = new Sprite(material);
  const aspect = canvas.width / canvas.height;
  sprite.scale.set(options.height * aspect, options.height, 1);
  sprite.renderOrder = options.alwaysVisible ? 20 : 5;
  sprite.name = `label:${text}`;
  return sprite;
}

// source/apps/fmp-camera-sim/src/render/terrainBuilder.ts
function buildTerrain(g, labels = true) {
  const root = new Group();
  root.name = "lawn-terrain";
  const solved = solveTerrain(g.terrain, g.structures), geometries = [], materials = [];
  const material = (color) => {
    const m = new MeshLambertMaterial({ color, side: DoubleSide });
    materials.push(m);
    return m;
  };
  const grass = material(5796679), concrete = material(10066060), steel = material(5396819), trees = material(3493436);
  const mesh = (geometry2, mat, name) => {
    geometries.push(geometry2);
    const m = new Mesh(geometry2, mat);
    m.name = name;
    m.userData.occluder = true;
    root.add(m);
    return m;
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(solved.vertices.flatMap((p) => [-p.right, p.height, -p.upstage]), 3));
  geometry.setIndex(solved.triangles);
  geometry.computeVertexNormals();
  mesh(geometry, [concrete, grass], "lawn-surface");
  geometry.addGroup(0, solved.columns * 6, 0);
  geometry.addGroup(solved.columns * 6, solved.triangles.length - solved.columns * 6, 1);
  const beam = (a, b, width, name) => {
    const m = mesh(new BoxGeometry(width, a.distanceTo(b), width), steel, name);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());
  };
  const point = (p, offset = 0) => {
    const y = solved.surfaceHeightAt(p.right, p.upstage);
    return y === null ? null : new Vector3(-p.right, y + offset, -p.upstage);
  };
  for (const [index, path] of g.terrain.paths.value.entries()) for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], distance = Math.hypot(b.right - a.right, b.upstage - a.upstage), n = Math.max(1, Math.ceil(distance / 0.5));
    const dx = (b.upstage - a.upstage) / Math.max(distance, 1e-3) * 0.8, dz = -(b.right - a.right) / Math.max(distance, 1e-3) * 0.8;
    for (let j = 0; j < n; j++) {
      const corners = [j / n, (j + 1) / n].flatMap((v) => [-1, 1].map((side) => point({ right: a.right + (b.right - a.right) * v + side * dx, upstage: a.upstage + (b.upstage - a.upstage) * v + side * dz }, 0.025)));
      if (corners.some((p) => p === null)) continue;
      const geo = new BufferGeometry();
      geo.setAttribute("position", new Float32BufferAttribute(corners.flatMap((p) => p.toArray()), 3));
      geo.setIndex([0, 2, 1, 1, 2, 3]);
      geo.computeVertexNormals();
      mesh(geo, concrete, `lawn-path-${index}`);
    }
  }
  const fence = g.terrain.fence.value;
  for (let i = 1; i < fence.length; i++) {
    const a = fence[i - 1], b = fence[i], n = Math.max(1, Math.ceil(Math.hypot(b.right - a.right, b.upstage - a.upstage) / 2));
    let previous = null;
    for (let j = 0; j <= n; j++) {
      const p = point({ right: a.right + (b.right - a.right) * j / n, upstage: a.upstage + (b.upstage - a.upstage) * j / n });
      if (!p) {
        previous = null;
        continue;
      }
      beam(p, p.clone().add(new Vector3(0, 1.3, 0)), 0.06, "lawn-fence-post");
      if (previous) for (const h of [0.45, 1.2]) beam(previous.clone().add(new Vector3(0, h, 0)), p.clone().add(new Vector3(0, h, 0)), 0.045, "lawn-fence-rail");
      previous = p;
    }
  }
  for (const p of g.terrain.poles.value) {
    const base = point(p);
    if (!base) continue;
    const m = mesh(new CylinderGeometry(0.07, 0.1, 8, 8), steel, "lawn-pole");
    m.position.copy(base).add(new Vector3(0, 4, 0));
    m.userData.ground = { ...p, height: base.y };
  }
  const rear = solved.vertices.slice(-(solved.columns + 1));
  for (let i = 1; i < rear.length; i += 3) {
    const p = rear[i];
    const m = mesh(new CylinderGeometry(0.3, 2.8, 7, 6), trees, "distant-tree");
    m.position.set(-p.right, p.height + 3.5, -p.upstage + 8);
  }
  for (const mat of [concrete, steel]) {
    const parts = [], remove = [];
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (o instanceof Mesh && o.material === mat && (o.name.startsWith("lawn-path") || o.name.startsWith("lawn-fence"))) {
        parts.push(o.geometry.clone().applyMatrix4(o.matrixWorld));
        remove.push(o);
      }
    });
    if (parts.length) {
      mesh(mergeGeometries(parts), mat, "lawn-circulation");
      remove.forEach((o) => o.removeFromParent());
      parts.forEach((g2) => g2.dispose());
    }
  }
  let label;
  if (labels) {
    label = makeLabel("Lawn \xB7 provisional terrain", { height: 1.6 });
    label.layers.set(1);
    const centre = solved.vertices[Math.floor(solved.vertices.length * 0.65)];
    label.position.set(0, centre.height + 2, -centre.upstage);
    root.add(label);
  }
  root.userData.terrain = { vertices: solved.vertices.length, triangles: solved.triangles.length / 3 };
  return { root, surfaceHeightAt: solved.surfaceHeightAt, dispose() {
    label?.material.map?.dispose();
    label?.material.dispose();
    geometries.forEach((g2) => g2.dispose());
    materials.forEach((m) => m.dispose());
  } };
}

// source/apps/fmp-camera-sim/src/render/structureBuilder.ts
import { BoxGeometry as BoxGeometry2, BufferGeometry as BufferGeometry2, CylinderGeometry as CylinderGeometry2, DoubleSide as DoubleSide2, Float32BufferAttribute as Float32BufferAttribute2, Group as Group2, Mesh as Mesh2, MeshLambertMaterial as MeshLambertMaterial2, Vector3 as Vector32 } from "three";
import { mergeGeometries as mergeGeometries2 } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// source/apps/fmp-camera-sim/src/domain/bowl.ts
var demo2 = (value, note = "Unmeasured starting geometry; verify on site.") => ({ value, status: "demo", note, provenance: { method: "assumption", sourceIds: [] } });
function defaultBowl() {
  const sectors = [];
  for (const [level, boundaries] of [[1, [-54, -25, -14, 14, 25, 54]], [2, [-58, -35, -20, 20, 35, 58]]]) {
    const rows = level === 1 ? 28 : 22;
    for (let i = 0; i < 5; i++) sectors.push({
      id: `${level}0${i}`,
      label: `${level}0${i}`,
      level: demo2(level),
      fromDeg: demo2(boundaries[i], "Unequal spans informed by P096; angle unmeasured."),
      toDeg: demo2(boundaries[i + 1], "Unequal spans informed by P096; angle unmeasured."),
      rowCount: demo2(rows),
      rowRun: demo2(0.9),
      aisleGap: demo2(1.6),
      seatPitch: demo2(0.52),
      elevations: [{ row: demo2(0), elevation: demo2(0) }, { row: demo2(rows), elevation: demo2(rows * (level === 1 ? 0.15 : 0.42)) }]
    });
  }
  return {
    version: 1,
    focusUpstage: demo2(8),
    frontOffset: demo2(1),
    sectors,
    band: { rowIndex: demo2(28), width: demo2(2.4), elevationStep: demo2(0.9), railingHeight: demo2(1.05) }
  };
}
function elevationAt(s, row) {
  for (let i = 1; i < s.elevations.length; i++) {
    const a = s.elevations[i - 1], b = s.elevations[i];
    if (row <= b.row.value) return a.elevation.value + (b.elevation.value - a.elevation.value) * (row - a.row.value) / (b.row.value - a.row.value);
  }
  return s.elevations.at(-1).elevation.value;
}
function solveBowl(b, pitDepth, deckHeight) {
  const lower = b.sectors.filter((s) => s.level.value === 1);
  const lowerRun = Math.max(...lower.map((s) => s.rowCount.value * s.rowRun.value));
  const lowerRise = Math.max(...lower.map((s) => elevationAt(s, s.rowCount.value)));
  const firstRadius = b.focusUpstage.value + pitDepth + b.frontOffset.value;
  const floor = -deckHeight + 0.25;
  const rows = [];
  const segments = [];
  for (const s of b.sectors) {
    const upper = s.level.value === 2;
    const start = firstRadius + (upper ? lowerRun : 0);
    const base = floor + (upper ? lowerRise : 0);
    for (let row = 0; row < s.rowCount.value; row++) {
      const bandPassed = upper || row >= b.band.rowIndex.value;
      const inner = start + row * s.rowRun.value + (bandPassed ? b.band.width.value : 0);
      const y = base + elevationAt(s, row) + (bandPassed ? b.band.elevationStep.value : 0);
      rows.push({ sectorId: s.id, row, inner, outer: inner + s.rowRun.value, y, nextY: base + elevationAt(s, row + 1) + (bandPassed ? b.band.elevationStep.value : 0), fromDeg: s.fromDeg.value + s.aisleGap.value / 2, toDeg: s.toDeg.value - s.aisleGap.value / 2, seatPitch: s.seatPitch.value });
    }
    const cuts = s.elevations.map((p) => p.row.value);
    if (!upper && b.band.rowIndex.value < s.rowCount.value && !cuts.includes(b.band.rowIndex.value)) cuts.push(b.band.rowIndex.value);
    cuts.sort((a, z) => a - z);
    for (let j = 1; j < cuts.length; j++) {
      const fromRow = cuts[j - 1], toRow = cuts[j];
      const run = (toRow - fromRow) * s.rowRun.value, rise = elevationAt(s, toRow) - elevationAt(s, fromRow);
      const step = upper || fromRow >= b.band.rowIndex.value ? b.band.elevationStep.value : 0;
      segments.push({ sectorId: s.id, fromRow, toRow, run, rise, grade: 100 * rise / run, angle: Math.atan2(rise, run) * 180 / Math.PI, frontY: base + elevationAt(s, fromRow) + step, backY: base + elevationAt(s, toRow) + step });
    }
  }
  const bandRadius = firstRadius + Math.max(...lower.map((s) => Math.min(b.band.rowIndex.value, s.rowCount.value) * s.rowRun.value));
  const bandY = floor + Math.max(...lower.map((s) => elevationAt(s, Math.min(b.band.rowIndex.value, s.rowCount.value))));
  return { rows, segments, firstRadius, floor, bandRadius, bandY, extent: Math.max(...rows.map((r) => r.outer)) + b.focusUpstage.value };
}

// source/apps/fmp-camera-sim/src/domain/units.ts
var M_PER_FT = 0.3048;
var DEG = Math.PI / 180;
var ftToM = (ft) => ft * M_PER_FT;
var mToFt = (m) => m / M_PER_FT;

// source/apps/fmp-camera-sim/src/domain/camera.ts
var P240_PUBLISHED = Object.freeze({
  panMinDeg: -175,
  panMaxDeg: 175,
  tiltMinDeg: -30,
  tiltMaxDeg: 90,
  panMaxSpeedDegS: 100,
  tiltMaxSpeedDegS: 50,
  presetMaxSpeedDegS: 150,
  minSpeedDegS: 0.05,
  hfovWideDeg: 70.2,
  hfovTeleDeg: 4.1,
  focalWideMm: 4.4,
  focalTeleMm: 88.4,
  presetCount: 128,
  source: Object.freeze({
    label: "BirdDog P240 technical specifications",
    url: "https://birddog.tv/p240-techspecs/",
    retrieved: "2026-09-23"
  })
});
var MONITOR_ASPECT = 16 / 9;
var P240_HARDWARE = Object.freeze({
  envelopeMm: Object.freeze([163, 199, 231]),
  massKg: 2.395,
  sensor: "1/2.5-inch CMOS, 8.5 MP",
  apertureWide: 2,
  apertureTele: 3.8,
  power: "12 VDC or PoE+ (IEEE 802.3at)",
  simultaneousPtzWatts: 22.5,
  source: P240_PUBLISHED.source
});

// source/apps/fmp-camera-sim/src/sim/framing.ts
function stageToWorld(point) {
  return { x: -point.right, y: point.height, z: -point.upstage };
}

// source/apps/fmp-camera-sim/src/render/structureBuilder.ts
var SHELL_LAYER = 2;
function shellRoofHeight(s, right) {
  const p = s.shell, fraction = Math.min(1, Math.abs(right) / p.halfWidth.value);
  return p.eaveHeight.value + (p.ridgeHeight.value - p.eaveHeight.value) * (1 - fraction * fraction);
}
function shellRearDownstage(s, right) {
  return s.shell.rearDownstage.value - s.shell.rearCurve.value * (right / s.shell.halfWidth.value) ** 2;
}
function fohFloorHeight(g, f) {
  let height = -g.deckHeight;
  for (const row of solveBowl(g.bowl, g.pitDepth, g.deckHeight).rows) {
    for (let angle = row.fromDeg; angle <= row.toDeg; angle += 0.5) {
      const r = row.outer, radians = angle * Math.PI / 180;
      if (fixtureContains(f, -r * Math.sin(radians), g.bowl.focusUpstage.value - r * Math.cos(radians), 0.4)) height = Math.max(height, row.nextY);
    }
  }
  return height + f.position.value.height;
}
function buildStructures(g, show, labels = true) {
  const record = g.structures, p = record.shell;
  const root = new Group2(), shell = new Group2(), fixtures = new Group2(), production = new Group2(), anchors = new Group2();
  root.name = "structures";
  shell.name = "venue-shell";
  fixtures.name = "house-fixtures";
  production.name = "show-package";
  anchors.name = "mount-and-stage-opening";
  root.add(shell, anchors, fixtures, production);
  const labelDisposables = [];
  const geometries = [], materials = /* @__PURE__ */ new Map();
  const mat = (color, lit = false) => {
    const key = `${color}:${lit}`;
    if (!materials.has(key)) materials.set(key, new MeshLambertMaterial2({ color, side: DoubleSide2, emissive: lit ? color : 0, emissiveIntensity: lit ? 0.7 : 0 }));
    return materials.get(key);
  };
  const add = (parent, geometry, color, name = "") => {
    geometries.push(geometry);
    const mesh = new Mesh2(geometry, mat(color));
    mesh.name = name;
    mesh.userData.occluder = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (parent, x, y, z, w, h, d, color) => {
    const m = add(parent, new BoxGeometry2(w, Math.max(0.01, h), d), color);
    m.position.set(x, y, z);
    return m;
  };
  const beam = (parent, a, b, width, color) => {
    const m = add(parent, new BoxGeometry2(width, a.distanceTo(b), width), color);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new Vector32(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  const steel = 4475728, wall = 7370613;
  const positions = [], indices = [], nx = 24, nz = 8, half = p.halfWidth.value;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = -half + 2 * half * i / nx, z = -p.frontUpstage.value + (shellRearDownstage(record, x) + p.frontUpstage.value) * j / nz;
    positions.push(x, shellRoofHeight(record, x), z);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
    indices.push(a, c, b, b, c, d);
  }
  const roof = new BufferGeometry2();
  roof.setAttribute("position", new Float32BufferAttribute2(positions, 3));
  roof.setIndex(indices);
  roof.computeVertexNormals();
  add(shell, roof, 6910318, "pavilion-roof");
  const floor = p.rearFloor.value;
  for (let i = 0; i <= p.bayCount.value; i++) {
    const x = -half + 2 * half * i / p.bayCount.value, z = shellRearDownstage(record, x), top = shellRoofHeight(record, x);
    box(shell, x, (floor + top) / 2, z, 0.75, top - floor, 0.8, wall);
    if (i) {
      const oldX = -half + 2 * half * (i - 1) / p.bayCount.value;
      beam(shell, new Vector32(oldX, shellRoofHeight(record, oldX) - 0.65, shellRearDownstage(record, oldX)), new Vector32(x, top - 0.65, z), 1.3, wall);
    }
  }
  for (let j = 0; j <= 6; j++) {
    const z = -p.frontUpstage.value + (p.rearDownstage.value - p.rearCurve.value + p.frontUpstage.value) * j / 6;
    for (let i = 0; i < 12; i++) {
      const x1 = -half + 2 * half * i / 12, x2 = -half + 2 * half * (i + 1) / 12;
      const a = new Vector32(x1, shellRoofHeight(record, x1) - 0.4, z), b = new Vector32(x2, shellRoofHeight(record, x2) - 0.4, z);
      beam(shell, a, b, 0.2, steel);
      beam(shell, a.clone().add(new Vector32(0, -1, 0)), b.clone().add(new Vector32(0, -1, 0)), 0.16, steel);
      beam(shell, a, b.clone().add(new Vector32(0, -1, 0)), 0.07, steel);
    }
    for (const side of [-1, 1]) box(shell, side * half, (p.eaveHeight.value - g.deckHeight) / 2, z, 0.65, p.eaveHeight.value + g.deckHeight, 0.65, steel);
  }
  for (let i = 0; i <= 8; i++) {
    const x = -half + 2 * half * i / 8;
    beam(shell, new Vector32(x, shellRoofHeight(record, x) - 0.4, -p.frontUpstage.value), new Vector32(x, shellRoofHeight(record, x) - 0.4, shellRearDownstage(record, x)), 0.13, steel);
  }
  const W = g.stageWidth, D = g.stageDepth, opening = p.openingHeight.value, houseW = W + 10;
  box(anchors, 0, (opening - g.deckHeight) / 2, -D - 0.2, houseW, opening + g.deckHeight, 0.4, 1250328);
  for (const side of [-1, 1]) box(anchors, side * (houseW / 2 + 0.2), (opening - g.deckHeight) / 2, -D / 2, 0.4, opening + g.deckHeight, D, 1513500);
  box(anchors, 0, opening - 0.7, 0.2, houseW, 1.4, 0.6, 1710880);
  const camera = stageToWorld(g.camera), inverted = g.mountOrientation === "inverted";
  const deckY = camera.y + (inverted ? 0.55 : -0.5), span = p.catwalkSpan.value;
  const catwalk = new Group2();
  catwalk.name = "catwalk";
  anchors.add(catwalk);
  box(catwalk, camera.x, deckY, camera.z + 0.6, span, 0.08, 0.9, steel);
  for (const dz of [0.17, 1.03]) {
    box(catwalk, camera.x, deckY + 1.05, camera.z + dz, span, 0.05, 0.05, steel);
    for (let x = -span / 2; x <= span / 2; x += 2.5) box(catwalk, camera.x + x, deckY + 0.52, camera.z + dz, 0.05, 1.05, 0.05, steel);
  }
  for (let x = -span / 2; x <= span / 2; x += 5) beam(catwalk, new Vector32(camera.x + x, deckY, camera.z + 0.6), new Vector32(camera.x + x, shellRoofHeight(record, camera.x + x) - 1, camera.z + 0.6), 0.04, steel);
  if (labels) {
    const label = makeLabel("Catwalk", { height: 0.9 });
    label.layers.set(1);
    label.position.set(camera.x + span / 2, deckY + 2, camera.z + 0.6);
    anchors.add(label);
    labelDisposables.push(() => {
      label.material.map?.dispose();
      label.material.dispose();
    });
  }
  const baseY = camera.y + (inverted ? 0.18 : -0.18);
  box(catwalk, camera.x, (deckY + baseY) / 2, camera.z, 0.05, Math.abs(deckY - baseY), 0.05, steel);
  box(catwalk, camera.x, baseY, camera.z, 0.2, 0.025, 0.22, steel);
  function buildFixture(f, parent) {
    if (!f.enabled.value) return;
    const group = new Group2();
    group.name = f.id;
    group.userData.evidence = { position: f.position, size: f.size };
    parent.add(group);
    const size = f.size.value, pos = f.position.value;
    if (f.kind === "backline") {
      box(group, 0, 0.3, -D * 0.8, 2.6, 0.6, 2.4, 3948358);
      const kick = add(group, new CylinderGeometry2(0.28, 0.28, 0.4, 20), 9080729);
      kick.rotation.x = Math.PI / 2;
      kick.position.set(0, 0.88, -D * 0.8 + 0.4);
      for (const [x, y, r, h] of [[0.45, 1.25, 0.18, 0.14], [-0.45, 1.3, 0.2, 0.2]]) {
        const drum = add(group, new CylinderGeometry2(r, r, h, 18), 9080729);
        drum.position.set(x, y, -D * 0.8 + 0.2);
      }
      for (const side of [-1, 1]) box(group, side * W * 0.3, 0.8, -D * 0.82, 0.8, 1.6, 0.45, 2105895);
      const stand = add(group, new CylinderGeometry2(0.012, 0.012, 1.5, 6), 7040888);
      stand.position.set(0, 0.75, -D * 0.06);
      const foot = add(group, new CylinderGeometry2(0.14, 0.14, 0.02, 12), steel);
      foot.position.set(0, 0.01, -D * 0.06);
      group.scale.set(size.right, size.height, size.upstage);
    } else if (f.kind === "led") {
      box(group, 0, 0, 0, size.right + 0.16, size.height + 0.16, size.upstage, 1448992);
      if (f.id.includes("lawn delay")) for (const side of [-1, 1]) {
        const supportHeight = Math.max(0.1, pos.height - size.height / 2 - p.rearFloor.value);
        box(group, side * size.right * 0.35, -size.height / 2 - supportHeight / 2, -0.15, 0.22, supportHeight, 0.3, steel);
      }
      const colors = [14277591, 14206529, 3778741, 4367216, 10767262, 12604229, 4549562];
      for (let i = 0; i < colors.length; i++) {
        const face = box(group, -size.right / 2 + (i + 0.5) * size.right / 7, 0, size.upstage / 2 + 6e-3, size.right / 7, size.height, 0.01, colors[i]);
        face.material = mat(colors[i], true);
      }
    } else if (f.kind === "foh") {
      box(group, 0, -0.1, 0, size.right, 0.2, size.upstage, 3423296);
      for (const x of [-size.right * 0.25, size.right * 0.25]) {
        box(group, x, 0.78, -size.upstage * 0.15, size.right * 0.38, 0.16, 1.05, 2633268);
        for (const side of [-1, 1]) box(group, x + side * size.right * 0.13, 0.35, -size.upstage * 0.15, 0.06, 0.7, 0.8, steel);
        for (const screen of [-0.45, 0.45]) {
          box(group, x + screen, 1.12, -size.upstage * 0.15 - 0.4, 0.55, 0.35, 0.07, 2107438);
          box(group, x + screen, 1.12, -size.upstage * 0.15 - 0.355, 0.48, 0.27, 0.01, 5013904);
        }
      }
      for (const x of [-size.right / 2, size.right / 2]) {
        box(group, x, size.height, 0, 0.05, 0.05, size.upstage, steel);
        for (let z = -size.upstage / 2; z <= size.upstage / 2; z += 1) box(group, x, size.height / 2, z, 0.05, size.height, 0.05, steel);
      }
      for (const x of [-size.right / 2, size.right / 2]) box(group, x, -1.5, 0, 0.1, 3, size.upstage, 3423296);
    } else if (f.kind === "fan") {
      const hub = add(group, new CylinderGeometry2(0.2, 0.2, size.height, 12), steel);
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4, radius = size.right / 2;
        const blade = box(group, Math.cos(angle) * radius / 2, 0, -Math.sin(angle) * radius / 2, radius, 0.035, 0.15, 11185837);
        blade.rotation.y = angle;
      }
      group.scale.z = size.upstage / size.right;
      hub.position.y = 0.08;
    } else if (f.kind === "railing" || f.kind === "truss") {
      for (const y of [-size.height / 2, size.height / 2]) box(group, 0, y, 0, size.right, 0.06, Math.max(0.06, size.upstage), steel);
      const count = Math.max(2, Math.ceil(size.right / 2));
      for (let i = 0; i <= count; i++) box(group, -size.right / 2 + size.right * i / count, 0, 0, 0.045, size.height, 0.045, steel);
      if (f.kind === "truss") for (let i = 0; i < count; i++) beam(group, new Vector32(-size.right / 2 + size.right * i / count, -size.height / 2, 0), new Vector32(-size.right / 2 + size.right * (i + 1) / count, size.height / 2, 0), 0.05, steel);
    } else if (f.kind === "pa") {
      for (let i = 0; i < 8; i++) {
        const cab = box(group, 0, -size.height / 2 + (i + 0.5) * size.height / 8, Math.sin(i / 7 * 0.45) * size.upstage, size.right, size.height / 8 * 0.94, size.upstage, 1448219);
        cab.rotation.x = -i / 7 * 0.3;
      }
    } else box(group, 0, 0, 0, size.right, size.height, size.upstage, f.kind === "drape" ? 1578780 : steel);
    group.position.set(-pos.right, f.kind === "foh" ? fohFloorHeight(g, f) : pos.height, -pos.upstage);
    group.rotation.y = f.yaw.value * Math.PI / 180;
    if (labels && (f.kind === "led" || f.kind === "foh")) {
      const label = makeLabel(f.id, { height: 0.9 });
      label.layers.set(1);
      label.position.set(-pos.right, group.position.y + (f.kind === "foh" ? 2 : size.height / 2 + 1), -pos.upstage);
      parent.add(label);
      labelDisposables.push(() => {
        label.material.map?.dispose();
        label.material.dispose();
      });
    }
  }
  record.fixtures.forEach((f) => buildFixture(f, fixtures));
  show.fixtures.forEach((f) => buildFixture(f, production));
  for (const owner of [shell, anchors, fixtures, production]) {
    owner.updateMatrixWorld(true);
    const batches = /* @__PURE__ */ new Map();
    owner.traverse((child) => {
      if (child instanceof Mesh2 && child.name !== "pavilion-roof") {
        const m = child.material;
        if (!batches.has(m)) batches.set(m, []);
        batches.get(m).push(child.geometry.clone().applyMatrix4(child.matrixWorld));
      }
    });
    const remove = [];
    owner.traverse((child) => {
      if (child instanceof Mesh2 && child.name !== "pavilion-roof") remove.push(child);
    });
    remove.forEach((m) => m.removeFromParent());
    for (const [m, parts] of batches) {
      const geometry = mergeGeometries2(parts);
      geometries.push(geometry);
      const mesh = new Mesh2(geometry, m);
      mesh.userData.occluder = true;
      owner.add(mesh);
      parts.forEach((p2) => p2.dispose());
    }
  }
  shell.traverse((child) => child.layers.set(SHELL_LAYER));
  root.updateMatrixWorld(true);
  return { root, shell, fixtures, show: production, dispose() {
    labelDisposables.forEach((dispose) => dispose());
    geometries.forEach((g2) => g2.dispose());
    materials.forEach((m) => m.dispose());
  } };
}

// source/apps/fmp-camera-sim/src/render/bowlBuilder.ts
import { BoxGeometry as BoxGeometry3, Color, Float32BufferAttribute as Float32BufferAttribute3, CylinderGeometry as CylinderGeometry3, DoubleSide as DoubleSide3, FrontSide, Group as Group3, InstancedMesh, Mesh as Mesh3, MeshLambertMaterial as MeshLambertMaterial3, Object3D, PlaneGeometry, RingGeometry } from "three";
import { mergeGeometries as mergeGeometries3 } from "three/examples/jsm/utils/BufferGeometryUtils.js";
function buildBowl(record, pitDepth, deckHeight, labels = true, fixtures = []) {
  const solved = solveBowl(record, pitDepth, deckHeight);
  const root = new Group3();
  root.name = "seating-bowl";
  const geometries = [];
  const materials = [];
  const geometry = (g) => {
    geometries.push(g);
    return g;
  };
  const material = (color, doubleSide = false) => {
    const m = new MeshLambertMaterial3({ color, side: doubleSide ? DoubleSide3 : FrontSide });
    materials.push(m);
    return m;
  };
  const concrete = material(6908777, true), teal = material(2391680, true), steel = material(2436657, true);
  const focus = record.focusUpstage.value;
  const treads = [], risers = [];
  const arc = (inner, outer, from, to, y) => {
    const g = new RingGeometry(inner, outer, Math.max(4, Math.ceil((to - from) / 2)), 1, (from - 90) * Math.PI / 180, (to - from) * Math.PI / 180);
    g.rotateX(-Math.PI / 2);
    g.translate(0, y, -focus);
    return g;
  };
  const placements = [];
  for (const row of solved.rows) {
    const sector = record.sectors.find((s) => s.id === row.sectorId);
    treads.push(arc(row.inner, row.outer, sector.fromDeg.value, sector.toDeg.value, row.y));
    if (row.row === 0) {
      const foundationHeight = row.y + deckHeight;
      const foundation = new CylinderGeometry3(row.inner, row.inner, foundationHeight, 20, 1, true, sector.fromDeg.value * Math.PI / 180, (sector.toDeg.value - sector.fromDeg.value) * Math.PI / 180);
      foundation.translate(0, -deckHeight + foundationHeight / 2, -focus);
      risers.push(foundation);
    }
    const height = Math.max(0.03, row.nextY - row.y);
    const riser = new CylinderGeometry3(row.outer, row.outer, height, Math.max(4, Math.ceil((sector.toDeg.value - sector.fromDeg.value) / 2)), 1, true, sector.fromDeg.value * Math.PI / 180, (sector.toDeg.value - sector.fromDeg.value) * Math.PI / 180);
    riser.translate(0, row.y + height / 2, -focus);
    risers.push(riser);
    const r = row.inner + (row.outer - row.inner) * 0.57;
    const length = r * (row.toDeg - row.fromDeg) * Math.PI / 180;
    const count = Math.max(1, Math.floor(length / row.seatPitch));
    for (let i = 0; i < count; i++) {
      const angle = (row.fromDeg + (i + 0.5) / count * (row.toDeg - row.fromDeg)) * Math.PI / 180;
      const x = r * Math.sin(angle), z = -focus + r * Math.cos(angle);
      if (!fixtures.some((f) => f.enabled.value && f.kind === "foh" && fixtureContains(f, -x, -z, 0.6))) placements.push({ sectorId: row.sectorId, x, y: row.y, z, angle });
    }
  }
  const addMerged = (parts, name) => {
    const mesh = new Mesh3(geometry(mergeGeometries3(parts)), concrete);
    mesh.name = name;
    root.add(mesh);
    parts.forEach((g) => g.dispose());
  };
  addMerged(treads, "bowl-treads");
  addMerged(risers, "bowl-risers");
  const transform = new Object3D();
  const shell = geometry(new PlaneGeometry(0.4, 0.4).rotateX(-Math.PI / 2));
  const back = geometry(new PlaneGeometry(0.4, 0.44));
  const legFront = new PlaneGeometry(0.08, 0.43), legSide = new PlaneGeometry(0.22, 0.43).rotateY(Math.PI / 2);
  const supports = geometry(mergeGeometries3([legFront, legSide]));
  legFront.dispose();
  legSide.dispose();
  const seatMaterial = material(16777215, true);
  seatMaterial.vertexColors = true;
  for (const [shape, offset, color] of [[shell, [0, 0.45, 0], 2391680], [back, [0, 0.67, 0.19], 2391680], [supports, [0, 0.215, 0], 2436657]]) {
    shape.translate(offset[0], offset[1], offset[2]);
    const c = new Color(color), colors = [];
    for (let i = 0; i < shape.getAttribute("position").count; i++) colors.push(c.r, c.g, c.b);
    shape.setAttribute("color", new Float32BufferAttribute3(colors, 3));
  }
  const completeSeat = geometry(mergeGeometries3([shell, back, supports]));
  const reducedSeat = geometry(mergeGeometries3([shell, back]));
  for (const [name, shape] of [["seat-detail", completeSeat], ["seat-reduced", reducedSeat]]) {
    record.sectors.forEach((sector, index) => {
      const seats = placements.filter((p) => p.sectorId === sector.id);
      const mesh = new InstancedMesh(shape, seatMaterial, seats.length);
      mesh.name = index === 0 ? name : `${name}:${sector.id}`;
      mesh.visible = name === "seat-detail";
      seats.forEach((p, i) => {
        transform.position.set(p.x, p.y, p.z);
        transform.rotation.set(0, p.angle, 0);
        transform.updateMatrix();
        mesh.setMatrixAt(i, transform.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      root.add(mesh);
    });
  }
  const band = new Group3();
  band.name = "cross-aisle-box-band";
  for (const s of record.sectors.filter((s2) => s2.level.value === 1)) {
    const bandRow = Math.min(record.band.rowIndex.value, s.rowCount.value);
    const bandRadius = solved.firstRadius + bandRow * s.rowRun.value;
    const bandY = solved.floor + elevationAt(s, bandRow);
    const platform = new Mesh3(geometry(arc(bandRadius, bandRadius + record.band.width.value, s.fromDeg.value, s.toDeg.value, bandY + record.band.elevationStep.value)), concrete);
    band.add(platform);
    const fascia = new CylinderGeometry3(bandRadius, bandRadius, record.band.elevationStep.value, 16, 1, true, s.fromDeg.value * Math.PI / 180, (s.toDeg.value - s.fromDeg.value) * Math.PI / 180);
    fascia.translate(0, bandY + record.band.elevationStep.value / 2, -focus);
    band.add(new Mesh3(geometry(fascia), concrete));
    const rail = new CylinderGeometry3(bandRadius + 0.15, bandRadius + 0.15, 0.055, 20, 1, true, (s.fromDeg.value + 1) * Math.PI / 180, (s.toDeg.value - s.fromDeg.value - 2) * Math.PI / 180);
    const base = bandY + record.band.elevationStep.value;
    rail.translate(0, base + record.band.railingHeight.value, -focus);
    band.add(new Mesh3(geometry(rail), steel));
    for (let a = s.fromDeg.value + 2; a < s.toDeg.value; a += 5) {
      const radians = a * Math.PI / 180;
      const post = new Mesh3(geometry(new BoxGeometry3(0.05, record.band.railingHeight.value, 0.05)), steel);
      post.position.set((bandRadius + 0.15) * Math.sin(radians), base + record.band.railingHeight.value / 2, (bandRadius + 0.15) * Math.cos(radians) - focus);
      band.add(post);
    }
    const localEnd = solved.firstRadius + s.rowCount.value * s.rowRun.value + record.band.width.value;
    const upperRows = solved.rows.filter((r) => record.sectors.find((sector) => sector.id === r.sectorId).level.value === 2);
    const upperStart = Math.min(...upperRows.map((r) => r.inner));
    const upperY = Math.min(...upperRows.map((r) => r.y));
    const localY = solved.floor + elevationAt(s, s.rowCount.value) + record.band.elevationStep.value;
    if (upperStart > localEnd) {
      const landing = new Mesh3(geometry(arc(localEnd, upperStart, s.fromDeg.value, s.toDeg.value, upperY)), concrete);
      landing.name = "level-transition-landing";
      band.add(landing);
    }
    if (upperY > localY) {
      const transition = new CylinderGeometry3(localEnd, localEnd, upperY - localY, 20, 1, true, s.fromDeg.value * Math.PI / 180, (s.toDeg.value - s.fromDeg.value) * Math.PI / 180);
      transition.translate(0, (upperY + localY) / 2, -focus);
      const mesh = new Mesh3(geometry(transition), concrete);
      mesh.name = "level-transition-fascia";
      band.add(mesh);
    }
    const mid = (s.fromDeg.value + s.toDeg.value) / 2 * Math.PI / 180, radius = bandRadius + record.band.width.value * 0.6;
    if (Math.abs(mid) < Math.PI / 6) {
      for (const [width, height, depth, radialOffset, elevation, mat] of [
        [1.4, 0.48, 0.65, 0, 0.24, teal],
        [1.4, 0.4, 0.1, 0.28, 0.68, teal],
        [0.45, 0.55, 0.45, -0.6, 0.275, steel]
      ]) {
        const furniture = new Mesh3(geometry(new BoxGeometry3(width, height, depth)), mat);
        furniture.position.set((radius + radialOffset) * Math.sin(mid), base + elevation, (radius + radialOffset) * Math.cos(mid) - focus);
        furniture.rotation.y = mid;
        band.add(furniture);
      }
    }
  }
  for (const mat of [concrete, teal, steel]) {
    const parts = [];
    for (const child of [...band.children]) if (child instanceof Mesh3 && child.material === mat && !child.name) {
      child.updateMatrix();
      parts.push(child.geometry.clone().applyMatrix4(child.matrix));
      band.remove(child);
    }
    if (parts.length) {
      band.add(new Mesh3(geometry(mergeGeometries3(parts)), mat));
      parts.forEach((g) => g.dispose());
    }
  }
  root.add(band);
  if (labels) for (const s of record.sectors) {
    const row = solved.rows.find((r) => r.sectorId === s.id && r.row === Math.floor(s.rowCount.value / 2));
    const a = (s.fromDeg.value + s.toDeg.value) / 2 * Math.PI / 180;
    const label = makeLabel(s.label, { height: 1.1 });
    label.layers.set(1);
    label.position.set(row.inner * Math.sin(a), row.y + 1.4, row.inner * Math.cos(a) - focus);
    root.add(label);
  }
  root.userData.bowl = { rows: solved.rows, segments: solved.segments, seats: placements.length };
  return { root, extent: solved.extent, dispose() {
    root.traverse((child) => {
      if (child instanceof InstancedMesh) child.dispose();
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  } };
}

// source/apps/fmp-camera-sim/src/render/venueScene.ts
import {
  BoxGeometry as BoxGeometry4,
  Group as Group4,
  Mesh as Mesh4,
  MeshBasicMaterial,
  MeshLambertMaterial as MeshLambertMaterial4,
  PlaneGeometry as PlaneGeometry2
} from "three";
var OVERVIEW_LAYER = 1;
var WING_WIDTH = 5;
function onOverviewLayer(object) {
  object.traverse((child) => child.layers.set(OVERVIEW_LAYER));
  return object;
}
function buildVenue(g, show = defaultShowPackage()) {
  const root = new Group4();
  root.name = "venue";
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };
  const mat = (color) => track(new MeshLambertMaterial4({ color }));
  const W = g.stageWidth;
  const D = g.stageDepth;
  const deck = g.deckHeight;
  const pitFloor = -deck;
  const stage = new Mesh4(track(new BoxGeometry4(W, Math.max(deck, 0.05), D)), mat(921361));
  stage.position.set(0, -Math.max(deck, 0.05) / 2, -D / 2);
  stage.name = "stage-deck";
  root.add(stage);
  const deckTop = new Mesh4(track(new PlaneGeometry2(W, D)), mat(3026741));
  deckTop.rotation.x = -Math.PI / 2;
  deckTop.position.set(0, 2e-3, -D / 2);
  root.add(deckTop);
  for (const side of [-1, 1]) {
    const wing = new Mesh4(track(new BoxGeometry4(WING_WIDTH, Math.max(deck, 0.05), D)), mat(2039844));
    wing.position.set(side * (W / 2 + WING_WIDTH / 2), -Math.max(deck, 0.05) / 2, -D / 2);
    root.add(wing);
  }
  const edge = new Mesh4(track(new BoxGeometry4(W, 0.012, 0.06)), track(new MeshBasicMaterial({ color: 14726730, toneMapped: false })));
  edge.position.set(0, 6e-3, -0.03);
  edge.name = "dse";
  root.add(edge);
  const tape = track(new MeshLambertMaterial4({ color: 15855074 }));
  const tapeA = track(new BoxGeometry4(0.5, 0.01, 0.05));
  const tapeB = track(new BoxGeometry4(0.05, 0.01, 0.5));
  for (const mark of g.marks) {
    const p = stageToWorld(mark.point);
    const a = new Mesh4(tapeA, tape);
    const b = new Mesh4(tapeB, tape);
    a.position.set(p.x, 6e-3, p.z);
    b.position.set(p.x, 6e-3, p.z);
    root.add(a, b);
    const label = onOverviewLayer(makeLabel(mark.id, { height: 0.55 }));
    label.position.set(p.x, 0.5, p.z);
    root.add(label);
  }
  const firstRow = g.pitDepth + 1;
  const pitWidth = Math.max(W + 16, 40);
  const pit = new Mesh4(track(new PlaneGeometry2(pitWidth, firstRow + 2)), mat(2369067));
  pit.rotation.x = -Math.PI / 2;
  pit.position.set(0, pitFloor + 1e-3, (firstRow + 2) / 2);
  root.add(pit);
  if (g.pitDepth > 2) {
    const barricade = new Mesh4(track(new BoxGeometry4(W, 1.1, 0.12)), mat(2369324));
    barricade.position.set(0, pitFloor + 0.55, 1.6);
    root.add(barricade);
  }
  const pitLabel = onOverviewLayer(makeLabel("Pit (varies per show)", { height: 0.9 }));
  pitLabel.position.set(0, pitFloor + 1.4, Math.max(2.5, g.pitDepth * 0.6));
  root.add(pitLabel);
  const bowl = buildBowl(g.bowl, g.pitDepth, g.deckHeight, true, g.structures.fixtures);
  root.add(bowl.root);
  const terrain = buildTerrain(g);
  root.add(terrain.root);
  const structures = buildStructures(g, show);
  root.add(structures.root);
  const dseLabel = onOverviewLayer(makeLabel("DSE \xB7 stage origin", { height: 0.8 }));
  dseLabel.position.set(W / 2 + 2.2, 0.8, 0.4);
  root.add(dseLabel);
  const extent = bowl.extent;
  return {
    root,
    extent,
    dispose() {
      bowl.dispose();
      structures.dispose();
      terrain.dispose();
      root.traverse((child) => {
        if (child.isMesh || child.isSprite) {
          const material = child.material;
          if (child.name.startsWith("label:")) {
            material.map?.dispose();
            material.dispose();
          }
        }
      });
      disposables.forEach((item) => item.dispose());
    }
  };
}

// source/apps/fmp-camera-sim/src/render/p240Model.ts
import {
  BoxGeometry as BoxGeometry5,
  CylinderGeometry as CylinderGeometry4,
  Group as Group5,
  Mesh as Mesh5,
  MeshBasicMaterial as MeshBasicMaterial2,
  MeshLambertMaterial as MeshLambertMaterial5
} from "three";
var P240_DISPLAY_SCALE = 1;
var TALLY_ON = 16729402;
var TALLY_OFF = 3811882;
function buildP240() {
  const body = new MeshLambertMaterial5({ color: 2764083 });
  const trim = new MeshLambertMaterial5({ color: 4869976 });
  const glass = new MeshLambertMaterial5({ color: 723982 });
  const tally = new MeshBasicMaterial2({ color: TALLY_OFF, toneMapped: false });
  const root = new Group5();
  root.name = "p240";
  const mount = new Group5();
  root.add(mount);
  const base = new Mesh5(new BoxGeometry5(0.163, 0.07, 0.2), body);
  base.position.y = -0.145;
  mount.add(base);
  const pan = new Group5();
  mount.add(pan);
  const yokeFloor = new Mesh5(new CylinderGeometry4(0.075, 0.08, 0.03, 20), trim);
  yokeFloor.position.y = -0.1;
  const armLeft = new Mesh5(new BoxGeometry5(0.02, 0.13, 0.07), trim);
  armLeft.position.set(-0.075, -0.04, 0);
  const armRight = armLeft.clone();
  armRight.position.x = 0.075;
  pan.add(yokeFloor, armLeft, armRight);
  const tilt = new Group5();
  pan.add(tilt);
  const head = new Mesh5(new BoxGeometry5(0.12, 0.11, 0.17), body);
  head.position.z = 0.01;
  const lensBarrel = new Mesh5(new CylinderGeometry4(0.038, 0.042, 0.03, 24), trim);
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.z = -0.085;
  const lensGlass = new Mesh5(new CylinderGeometry4(0.03, 0.03, 5e-3, 24), glass);
  lensGlass.rotation.x = Math.PI / 2;
  lensGlass.position.z = -0.101;
  const mohawk = new Mesh5(new BoxGeometry5(0.018, 0.012, 0.12), tally);
  mohawk.position.y = 0.061;
  tilt.add(head, lensBarrel, lensGlass, mohawk);
  root.scale.setScalar(P240_DISPLAY_SCALE);
  return {
    root,
    pan,
    tilt,
    setTally(onAir) {
      tally.color.setHex(onAir ? TALLY_ON : TALLY_OFF);
    },
    setPose(headingDeg, tiltDeg, orientation) {
      if (orientation === "inverted") {
        mount.rotation.set(0, 0, Math.PI);
        pan.rotation.set(0, headingDeg * DEG, 0);
        tilt.rotation.set(-tiltDeg * DEG, 0, 0);
      } else {
        mount.rotation.set(0, 0, 0);
        pan.rotation.set(0, -headingDeg * DEG, 0);
        tilt.rotation.set(tiltDeg * DEG, 0, 0);
      }
    }
  };
}

// source/apps/fmp-camera-sim/src/domain/venue.ts
var VENUE_SCHEMA = "fmp-camera-simulator.venue";
var VENUE_VERSION = 6;
var DIMENSION_SPECS = [
  {
    key: "cameraToDse",
    label: "Camera to downstage edge",
    help: "From the P240 lens to the centre of the downstage edge (the stage origin), on the basis chosen below.",
    min: ftToM(20),
    max: ftToM(400),
    critical: true
  },
  {
    key: "cameraHeight",
    label: "Camera height above stage",
    help: "P240 lens height above the stage deck.",
    min: 0,
    max: ftToM(150),
    critical: true
  },
  {
    key: "cameraLateral",
    label: "Camera lateral offset",
    help: "Positive toward stage right (house left). Negative toward stage left (house right).",
    min: ftToM(-150),
    max: ftToM(150),
    signed: true,
    critical: true
  },
  {
    key: "stageWidth",
    label: "Stage width",
    help: "Stage-left to stage-right width of the performance deck.",
    min: ftToM(10),
    max: ftToM(250),
    critical: true
  },
  {
    key: "stageDepth",
    label: "Stage depth",
    help: "Downstage edge to the upstage limit of the performance deck.",
    min: ftToM(10),
    max: ftToM(200),
    critical: true
  },
  {
    key: "deckHeight",
    label: "Deck height above pit floor",
    help: "Shapes the pit and bowl drawing only. It does not move the camera.",
    min: 0,
    max: ftToM(12),
    critical: false
  },
  {
    key: "pitDepth",
    label: "Pit depth",
    help: "Downstage edge to the front of the reserved seating. Varies per show; schematic only.",
    min: 0,
    max: ftToM(60),
    critical: false
  }
];
var DIMENSION_SPEC_BY_KEY = Object.fromEntries(
  DIMENSION_SPECS.map((spec) => [spec.key, spec])
);
function defaultVenueProfile() {
  return {
    schema: VENUE_SCHEMA,
    version: VENUE_VERSION,
    id: "fmp",
    name: "Freedom Mortgage Pavilion",
    bowl: defaultBowl(),
    structures: defaultStructures(),
    terrain: defaultTerrain(),
    dimensions: {
      cameraToDse: {
        value: ftToM(110),
        status: "estimated",
        note: "Reported as 100\u2013120 ft from the catwalk camera to the downstage edge. Not yet measured, and the report does not say whether it is horizontal or line of sight.",
        provenance: { method: "staff-report", sourceIds: ["camera-distance-report"] }
      },
      cameraHeight: {
        value: ftToM(35),
        status: "demo",
        note: "Unknown. Demo value until the catwalk lens height above the stage deck is measured."
      },
      cameraLateral: {
        value: 0,
        status: "demo",
        note: "Centred on the stage centreline as a demo assumption."
      },
      stageWidth: {
        value: ftToM(113),
        status: "estimated",
        note: "Revised interpretation of Live Nation\u2019s rotated Stage & Pit plan: approximately 113 ft across stage. Performance deck boundaries remain provisional.",
        provenance: { method: "scaled-plan", sourceIds: ["live-nation-stage-pit-plan"] }
      },
      stageDepth: {
        value: ftToM(61),
        status: "estimated",
        note: "Revised plan interpretation: approximately 61 ft from downstage to upstage. The 75 ft video-office inference remains an alternative, not a surveyed boundary.",
        provenance: { method: "scaled-plan", sourceIds: ["live-nation-stage-pit-plan"] }
      },
      deckHeight: {
        value: ftToM(5),
        status: "demo",
        note: "Not published. Demo value for drawing the pit and bowl."
      },
      pitDepth: {
        value: ftToM(12),
        status: "demo",
        note: "The pit and barricade line change per show. Public seating guides place the pit in front of sections 101\u2013103."
      }
    },
    distanceBasis: {
      value: "horizontal",
      status: "demo",
      note: "The reported 100\u2013120 ft has not established whether it is horizontal or line of sight. Horizontal is a demo assumption."
    },
    mount: {
      orientation: "inverted",
      panZeroBearingDeg: 0,
      status: "confirmed",
      note: "P100 shows the installed P240 hanging inverted. This observation does not establish lens position, heading or firmware image settings.",
      provenance: { method: "photo", sourceIds: ["P100"] },
      headingEvidence: {
        status: "demo",
        note: "Pan 0\xB0 is assumed to point at stage centre. The real heading has not been checked.",
        provenance: { method: "assumption", sourceIds: [] }
      }
    },
    reference: {
      cableRoute: "SDI from the catwalk head across the ceiling to the video office, reaching ATEM Input 4. Traced on site in 2025. Reference only: cable length is never used as optical distance.",
      geometryRevision: "photo-review-2026-09"
    }
  };
}
var MARK_ROWS = [
  { prefix: "DS", name: "Downstage", fraction: 0.12 },
  { prefix: "CS", name: "Centre stage", fraction: 0.35 },
  { prefix: "US", name: "Upstage", fraction: 0.6 }
];
var MARK_COLUMNS = [
  { suffix: "R", name: "right", fraction: 0.3 },
  { suffix: "C", name: "centre", fraction: 0 },
  { suffix: "L", name: "left", fraction: -0.3 }
];
function stageMarks(stageWidth, stageDepth) {
  const marks = [];
  for (const row of MARK_ROWS) {
    for (const column of MARK_COLUMNS) {
      const id = row.prefix === "CS" && column.suffix === "C" ? "CS" : column.suffix === "C" ? `${row.prefix}C` : `${row.prefix}${column.suffix}`;
      const label = row.prefix === "CS" && column.suffix === "C" ? "Centre stage" : column.suffix === "C" ? `${row.name} centre` : `${row.name} ${column.name}`;
      marks.push({
        id,
        label,
        point: { right: column.fraction * stageWidth, upstage: row.fraction * stageDepth, height: 0 }
      });
    }
  }
  return marks;
}
var MIN_HOUSE_SEPARATION = ftToM(5);
function deriveVenueGeometry(venue, path = "venue") {
  const issues = new IssueList();
  const d = venue.dimensions;
  const distance = d.cameraToDse.value;
  const height = d.cameraHeight.value;
  const lateral = d.cameraLateral.value;
  let plan = distance;
  if (venue.distanceBasis.value === "line-of-sight") {
    const planSquared = distance * distance - height * height;
    if (planSquared <= MIN_HOUSE_SEPARATION * MIN_HOUSE_SEPARATION) {
      issues.add(
        `${path}.dimensions.cameraToDse.value`,
        `A line-of-sight distance must be longer than the camera height (${Math.round(mToFt(height))} ft).`
      );
    } else {
      plan = Math.sqrt(planSquared);
    }
  }
  const upstageSquared = plan * plan - lateral * lateral;
  if (issues.ok && upstageSquared <= MIN_HOUSE_SEPARATION * MIN_HOUSE_SEPARATION) {
    issues.add(
      `${path}.dimensions.cameraLateral.value`,
      "The lateral offset must be smaller than the camera's horizontal distance to the downstage edge."
    );
  }
  if (!issues.ok) return { ok: false, issues: issues.issues };
  const houseDistance = Math.sqrt(upstageSquared);
  const camera = { right: lateral, upstage: -houseDistance, height };
  const lineOfSight = Math.sqrt(plan * plan + height * height);
  return {
    ok: true,
    geometry: {
      bowl: venue.bowl,
      structures: venue.structures,
      terrain: venue.terrain,
      camera,
      horizontalDistance: plan,
      lineOfSight,
      depressionToOriginDeg: Math.atan2(height, plan) * 180 / Math.PI,
      stageWidth: d.stageWidth.value,
      stageDepth: d.stageDepth.value,
      deckHeight: d.deckHeight.value,
      pitDepth: d.pitDepth.value,
      marks: stageMarks(d.stageWidth.value, d.stageDepth.value),
      mountOrientation: venue.mount.orientation,
      panZeroBearingDeg: venue.mount.panZeroBearingDeg
    }
  };
}
export {
  buildP240,
  buildVenue,
  defaultVenueProfile,
  deriveVenueGeometry,
  stageToWorld
};
