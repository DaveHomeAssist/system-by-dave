// FMP amphitheatre rebuild for the Follow the Picture film: PBR concrete tiers, a modelled
// seat (cushioned pan and back, plastic shell, armrest and standard) instanced on the venue's
// own seat placements, aisle handrails and step lights, the pavilion roof with steel girders
// and house downlights, an overhead stage truss with fixtures and haze beams, and IMAG
// screens flanking the stage that carry the live camera feed. Deterministic in film time.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hazeBeam, fixture, truss } from './scene-upgrade.mjs';

const FOCUS_Z = -8; // seating arcs are centred on (0, -8) in the venue's world frame
const ROOF_LAYER = 2; // the venue shell (walls, pavilion roof) layer

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function noiseMap(seed, repeat, kind = 'concrete') {
  const n = 256;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d');
  const img = g.createImageData(n, n);
  const r = rng(seed);
  const blobs = Array.from({ length: 14 }, () => [r() * n, r() * n, 12 + r() * 40, r() - .5]);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let low = 0;
      for (const [bx, by, br, bk] of blobs) {
        const dx = Math.min(Math.abs(x - bx), n - Math.abs(x - bx));
        const dy = Math.min(Math.abs(y - by), n - Math.abs(y - by));
        low += bk * Math.exp(-(dx * dx + dy * dy) / (br * br));
      }
      const weave = kind === 'fabric' ? .5 + .25 * Math.sin(x * Math.PI / 2) + .25 * Math.sin(y * Math.PI / 2) : .5;
      const v = Math.min(1, Math.max(0, .74 + .1 * low + .1 * (weave - .5) + (r() - .5) * .16)) * 255;
      const i = (y * n + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = T.NoColorSpace;
  return t;
}

function roundedBox(w, h, d, r, seg = 2) {
  const g = new T.BoxGeometry(w, h, d, seg, seg, seg);
  const p = g.getAttribute('position');
  const v = new T.Vector3();
  const inner = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
  const c = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(T.MathUtils.clamp(v.x, -inner.x, inner.x), T.MathUtils.clamp(v.y, -inner.y, inner.y), T.MathUtils.clamp(v.z, -inner.z, inner.z));
    v.sub(c);
    if (v.lengthSq() > 0) v.setLength(r);
    v.add(c);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  const merged = mergeVertices(g);
  merged.computeVertexNormals();
  return merged;
}
function mergeVertices(g) {
  // Weld coincident corners so the rounded box shades smoothly.
  const p = g.getAttribute('position');
  const index = g.index.array;
  const map = new Map();
  const pos = [];
  const remap = new Uint32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(5)},${p.getY(i).toFixed(5)},${p.getZ(i).toFixed(5)}`;
    if (!map.has(key)) { map.set(key, pos.length / 3); pos.push(p.getX(i), p.getY(i), p.getZ(i)); }
    remap[i] = map.get(key);
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  out.setIndex(Array.from(index, i => remap[i]));
  return out;
}
const place = (g, x, y, z, rx = 0) => { g.rotateX(rx); g.translate(x, y, z); return g; };

// Local seat frame matches the venue's: faces -z (the stage), pan at ~0.45 m.
function seatGeometries() {
  // Local seat faces -z (toward the stage once the instance yaw is applied). Pan sits at
  // about 0.45 m, matching the venue's original seat height.
  const pan = place(new T.BoxGeometry(.46, .08, .44, 1, 1, 1).toNonIndexed(), 0, .45, -.02);
  const back = place(new T.BoxGeometry(.46, .52, .07, 1, 1, 1).toNonIndexed(), 0, .72, .20, -.18);
  const arms = [];
  for (const side of [-1, 1]) {
    arms.push(place(new T.BoxGeometry(.04, .04, .38).toNonIndexed(), side * .25, .64, -.02));
    arms.push(place(new T.BoxGeometry(.04, .66, .04).toNonIndexed(), side * .25, .33, .13));
  }
  const stand = place(new T.BoxGeometry(.28, .06, .28).toNonIndexed(), 0, .12, .05);
  const cushion = mergeGeometries([pan, back].map(g => { g.deleteAttribute('uv'); return g; }));
  cushion.computeVertexNormals();
  const frame = mergeGeometries([...arms, stand].map(g => { g.deleteAttribute('uv'); return g; }));
  frame.computeVertexNormals();
  return { cushion, frame };
}

export function upgradeArena(root, { feedTexture }) {
  root.updateMatrixWorld(true);
  const concreteMap = noiseMap(31, [6, 6]);
  const swap = new Map();
  const upgrade = m => {
    if (!m || !m.isMeshLambertMaterial) return m;
    if (swap.has(m)) return swap.get(m);
    const hex = m.color.getHex();
    const steel = [0x252e31, 0x444b50, 0x16191b, 0x17181c].includes(hex);
    const concrete = [0x696b69, 0x707775, 0x69716e].includes(hex);
    const n = new T.MeshStandardMaterial({
      color: concrete ? new T.Color(m.color).multiplyScalar(.82) : m.color, map: m.map, vertexColors: m.vertexColors, side: m.side,
      transparent: m.transparent, opacity: m.opacity,
      roughness: steel ? .42 : concrete ? 1 : .8, metalness: steel ? .65 : 0,
      ...(concrete ? { roughnessMap: concreteMap, bumpMap: concreteMap, bumpScale: .8 } : {}),
    });
    swap.set(m, n);
    return n;
  };
  const seats = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    if (o.isInstancedMesh && o.name.startsWith('seat-')) { seats.push(o); return; }
    o.material = Array.isArray(o.material) ? o.material.map(upgrade) : upgrade(o.material);
  });

  // Seats: two instanced meshes per section sharing the venue's placements.
  const { cushion, frame } = seatGeometries();
  const fabricMap = noiseMap(37, [3, 3], 'fabric');
  const cushionMaterial = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, roughnessMap: fabricMap, bumpMap: fabricMap, bumpScale: .5 });
  const frameMaterial = new T.MeshStandardMaterial({ color: '#2a3136', roughness: .38, metalness: .55 });
  const base = new T.Color('#24838c');
  const c = new T.Color();
  const r = rng(101);
  const m = new T.Matrix4();
  const p = new T.Vector3();
  const sections = [];
  for (const mesh of seats) {
    mesh.visible = false;
    if (!mesh.name.startsWith('seat-detail')) continue;
    const a = new T.InstancedMesh(cushion, cushionMaterial, mesh.count);
    const b = new T.InstancedMesh(frame, frameMaterial, mesh.count);
    const rows = new Map();
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      a.setMatrixAt(i, m);
      b.setMatrixAt(i, m);
      a.setColorAt(i, c.copy(base).multiplyScalar(.86 + .2 * r()).offsetHSL((r() - .5) * .01, 0, 0));
      p.setFromMatrixPosition(m);
      const key = p.y.toFixed(2);
      if (!rows.has(key)) rows.set(key, []);
      rows.get(key).push({ angle: Math.atan2(p.x, p.z - FOCUS_Z), radius: Math.hypot(p.x, p.z - FOCUS_Z), y: p.y });
    }
    for (const x of [a, b]) {
      x.computeBoundingSphere();
      x.castShadow = x.receiveShadow = false;
      mesh.parent.add(x);
    }
    const list = [...rows.values()].map(seatsInRow => ({
      y: seatsInRow[0].y,
      radius: seatsInRow.reduce((s, q) => s + q.radius, 0) / seatsInRow.length,
      min: Math.min(...seatsInRow.map(q => q.angle)), max: Math.max(...seatsInRow.map(q => q.angle)),
    })).sort((u, v) => u.y - v.y);
    sections.push({ name: mesh.name, rows: list, mean: (list[0].min + list[0].max) / 2 });
  }

  // Aisles between neighbouring sections on the same level: handrail, posts, step lights, nosings.
  const steel = new T.MeshStandardMaterial({ color: '#9aa3a8', roughness: .3, metalness: .9 });
  const railParts = [];
  const stepLights = [];
  const nosings = [];
  const byLevel = new Map();
  for (const s of sections) {
    const key = s.rows[0].y.toFixed(1);
    if (!byLevel.has(key)) byLevel.set(key, []);
    byLevel.get(key).push(s);
  }
  for (const level of byLevel.values()) {
    level.sort((u, v) => u.mean - v.mean);
    for (let i = 0; i + 1 < level.length; i++) {
      const left = level[i];
      const right = level[i + 1];
      const pts = [];
      const n = Math.min(left.rows.length, right.rows.length);
      for (let k = 0; k < n; k++) {
        const angle = (left.rows[k].max + right.rows[k].min) / 2;
        const radius = (left.rows[k].radius + right.rows[k].radius) / 2;
        const y = (left.rows[k].y + right.rows[k].y) / 2;
        const run = k + 1 < n ? (left.rows[k + 1].radius - left.rows[k].radius) : .85;
        const at = (rad, h, side = 0) => {
          const a = angle + side / Math.max(1, rad);
          return new T.Vector3(rad * Math.sin(a), h, FOCUS_Z + rad * Math.cos(a));
        };
        pts.push(at(radius, y + .92));
        if (k % 3 === 0) {
          const post = new T.CylinderGeometry(.035, .035, .92, 8);
          post.translate(...at(radius, y + .46).toArray());
          railParts.push(post.toNonIndexed());
        }
        for (const side of [-.62, .62]) {
          const light = new T.BoxGeometry(.09, .035, .02);
          light.rotateY(angle + Math.PI);
          light.translate(...at(radius - run * .57 + .012, y - .1, side).toArray());
          stepLights.push(light.toNonIndexed());
        }
        const nose = new T.BoxGeometry(1.15, .012, .05);
        nose.rotateY(angle);
        nose.translate(...at(radius - run * .57 + .03, y + .006).toArray());
        nosings.push(nose.toNonIndexed());
      }
      if (pts.length > 1) {
        const tube = new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 3, .04, 8);
        railParts.push(tube.toNonIndexed());
      }
    }
  }
  const strip = list => list.map(g => { for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; });
  const extras = new T.Group();
  extras.name = 'arena-upgrade';
  if (railParts.length) extras.add(new T.Mesh(mergeGeometries(strip(railParts)), steel));
  if (stepLights.length) extras.add(new T.Mesh(mergeGeometries(strip(stepLights)), new T.MeshBasicMaterial({ color: '#ffc879', toneMapped: false })));
  if (nosings.length) extras.add(new T.Mesh(mergeGeometries(strip(nosings)), new T.MeshStandardMaterial({ color: '#8a7a3a', roughness: .7 })));

  // Pavilion roof: find its underside by raycasting, then hang girders and downlights from it.
  const roof = root.getObjectByName('pavilion-roof');
  const roofInfo = { found: !!roof };
  if (roof) {
    roof.material = upgrade(roof.material);
    roof.material.side = T.DoubleSide;
    const ray = new T.Raycaster();
    ray.layers.set(ROOF_LAYER);
    const up = new T.Vector3(0, 1, 0);
    const hit = (x, z) => {
      ray.set(new T.Vector3(x, 0, z), up);
      const [h] = ray.intersectObject(roof, false);
      return h ? h.point.y : null;
    };
    const girders = [];
    const cans = [];
    let hits = 0;
    for (let x = -48; x <= 48; x += 8) {
      const pts = [];
      for (let z = -22; z <= 55; z += 3) {
        const y = hit(x, z);
        if (y !== null) { pts.push(new T.Vector3(x, y - .55, z)); hits++; }
      }
      if (pts.length > 2) {
        for (const dy of [0, -.9]) {
          const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => q.clone().add(new T.Vector3(0, dy, 0)))), pts.length * 2, .07, 6);
          girders.push(g.toNonIndexed());
        }
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i];
          const b = pts[i + 1].clone().add(new T.Vector3(0, -.9, 0));
          const len = a.distanceTo(b);
          const g = new T.CylinderGeometry(.035, .035, len, 6);
          g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize()));
          g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());
          girders.push(g.toNonIndexed());
        }
      }
    }
    for (let x = -44; x <= 44; x += 8) {
      for (let z = 4; z <= 52; z += 8) {
        const y = hit(x + 4, z);
        if (y === null) continue;
        const can = new T.CylinderGeometry(.22, .22, .12, 14);
        can.translate(x + 4, y - .08, z);
        cans.push(can.toNonIndexed());
      }
    }
    roofInfo.hits = hits;
    if (girders.length) extras.add(new T.Mesh(mergeGeometries(strip(girders)), new T.MeshStandardMaterial({ color: '#6a737a', roughness: .45, metalness: .6 })));
    if (cans.length) extras.add(new T.Mesh(mergeGeometries(strip(cans)), new T.MeshBasicMaterial({ color: '#c9b27e', toneMapped: false })));
  }

  // Stage rig: two box-truss spans with fixtures and haze beams onto the deck.
  for (const [z, y, tint] of [[-2.4, 13.2, '#ffd9b0'], [-11, 14.2, '#a9bfff']]) {
    const span = truss(32, 0, 0);
    span.scale.setScalar(1.8);
    span.position.set(0, y, z);
    extras.add(span);
    for (let i = 0; i < 9; i++) {
      const x = -14 + i * 3.5;
      const origin = new T.Vector3(x, y - .6, z + .25);
      const target = new T.Vector3(x * .55 + Math.sin(i * 1.7) * 2.5, 0, -4.6 + Math.cos(i * 2.3) * 3);
      const f = fixture(origin, target);
      f.scale.setScalar(2.2);
      extras.add(f, hazeBeam(origin, target, 2.0, tint, .4));
    }
  }
  // IMAG screens either side of the stage, showing the P240 programme feed.
  const imag = new T.MeshBasicMaterial({ map: feedTexture, toneMapped: false, color: '#d8dbe6' });
  const frameMat = new T.MeshStandardMaterial({ color: '#111317', roughness: .4, metalness: .6 });
  for (const side of [-1, 1]) {
    const g = new T.Group();
    const w = 9.2;
    const h = 5.6;
    const box = new T.Mesh(new T.BoxGeometry(w + .4, h + .4, .5), frameMat);
    const face = new T.Mesh(new T.PlaneGeometry(w, h), imag);
    face.position.z = .26;
    g.add(box, face);
    g.position.set(side * 15.2, 8.2, -.4);
    g.rotation.y = -side * .18;
    extras.add(g);
  }
  root.add(extras);
  return { roofLayer: ROOF_LAYER, roof: roofInfo, sections: sections.length, seats: seats.filter(s => s.name.startsWith('seat-detail')).reduce((n, s) => n + s.count, 0) };
}
