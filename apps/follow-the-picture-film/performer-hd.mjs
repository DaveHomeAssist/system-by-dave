// Presenter figure for the Follow the Picture film. Same contract as the pinned
// fmp-camera-sim performer (buildPerformer().update({ position, height, facing, moving, stride })),
// plus an optional `gait` from createGait() and `time`, which drive a planted-foot walk:
// heel strike, foot flat and toe-off on world-fixed footfalls, two-bone leg IK, pelvis
// rotation, drop and sway, counter-rotating shoulders, arms with elbow lag, a stabilised
// head and breathing. Modelled with a sculpted head, jointed limbs, fingers and PBR cloth.
import * as T from 'three';

const REFERENCE_HEIGHT = 1.75;
const STRIDE_RADIANS_PER_METRE = 2.2;
const THIGH = .45;
const SHIN = .40;
// Foot geometry in figure units: ankle height above the sole, heel and toe from the ankle.
const ANKLE_H = .076;
const HEEL = .09;
const TOE = .19;
const STANCE = .6;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const frac = x => x - Math.floor(x);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const std = (color, roughness, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });

// Seeded noise so every render of the film gets identical textures.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function clothMap(kind, seed, repeat) {
  const n = 256;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d');
  const img = g.createImageData(n, n);
  const r = rng(seed);
  const blobs = Array.from({ length: 9 }, () => [r() * n, r() * n, 20 + r() * 50, r() * .5 - .25]);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let w;
      if (kind === 'twill') w = .5 + .5 * Math.sin((x + y) * Math.PI / 2);
      else if (kind === 'hair') w = .5 + .5 * Math.sin(x * 1.7 + Math.sin(y * .05 + x * .02) * 6) * Math.sin(x * .45 + 1.3);
      else w = .5 + .25 * Math.sin(x * Math.PI / 2) + .25 * Math.sin(y * Math.PI / 2);
      let low = 0;
      for (const [bx, by, br, bk] of blobs) {
        const dx = Math.min(Math.abs(x - bx), n - Math.abs(x - bx));
        const dy = Math.min(Math.abs(y - by), n - Math.abs(y - by));
        low += bk * Math.exp(-(dx * dx + dy * dy) / (br * br));
      }
      const v = clamp(.72 + .14 * w + .12 * low + (r() - .5) * .08, 0, 1) * 255;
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

function cloth(color, roughness, kind, seed, repeat, bump = .6) {
  const map = clothMap(kind, seed, repeat);
  return std(color, roughness, { roughnessMap: map, bumpMap: map, bumpScale: bump });
}

function lathe(profile, segments = 48) {
  const g = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), segments);
  g.computeVertexNormals();
  return g;
}

function taper(rTop, rBottom, length, segments = 32) {
  const g = new T.CylinderGeometry(rTop, rBottom, length, segments, 6);
  g.translate(0, -length / 2, 0);
  return g;
}

function cap(radius, scale, position, material, w = 32, h = 22) {
  const m = new T.Mesh(new T.SphereGeometry(radius, w, h), material);
  m.scale.set(...scale);
  m.position.set(...position);
  return m;
}

// ---- Head: one ellipsoid sculpted with soft displacement fields, so the brow ridge,
// eye sockets, nose, cheekbones, lips, jaw and chin share smooth normals.
const HX = .077, HY = .108, HZ = .092;
const gauss = (x, y, cx, cy, wx, wy) => Math.exp(-(((x - cx) / wx) ** 2 + ((y - cy) / wy) ** 2));
function faceRelief(X, Y) {
  let d = 0;
  for (const s of [-1, 1]) {
    d += .0055 * gauss(X, Y, s * .032, .041, .026, .009); // brow ridge
    d -= .0085 * gauss(X, Y, s * .033, .018, .017, .012); // eye socket
    d += .0042 * gauss(X, Y, s * .046, -.008, .016, .013); // cheekbone
    d += .0045 * gauss(X, Y, s * .012, -.03, .007, .006); // nostril wing
    d -= .0018 * gauss(X, Y, s * .062, .045, .012, .02); // temple
  }
  d += .0035 * gauss(X, Y, 0, .036, .012, .01); // glabella
  d += .013 * gauss(X, Y, 0, .0, .0065, .022); // nose bridge
  d += .0135 * gauss(X, Y, 0, -.024, .0105, .0095); // nose tip
  d -= .0022 * gauss(X, Y, 0, -.038, .005, .004); // philtrum
  d += .0052 * gauss(X, Y, 0, -.046, .017, .0045); // upper lip
  d -= .0034 * gauss(X, Y, 0, -.0515, .018, .0016); // mouth line
  d += .0058 * gauss(X, Y, 0, -.057, .015, .005); // lower lip
  d -= .0022 * gauss(X, Y, 0, -.066, .014, .004); // chin crease
  d += .0085 * gauss(X, Y, 0, -.08, .02, .012); // chin
  return d;
}
function headPoint(n, out) {
  const low = smooth((-n.y - .1) / .75);
  let sx = HX * (1 - .2 * low);
  let sz = HZ * (1 - .05 * low);
  if (n.z < 0) sz *= 1 + .07 * smooth(-n.z) * smooth((n.y + .3) / .6);
  out.set(n.x * sx, n.y * HY, n.z * sz);
  const face = smooth((n.z - .3) / .4);
  if (face > 0) out.addScaledVector(n, faceRelief(out.x, out.y) * face);
  return out;
}
const SKIN = new T.Color('#c99a7b');
const LIP = new T.Color('#a0605a');
const BLUSH = new T.Color('#d0806e');
const tint = new T.Color();
function headGeometry() {
  const col = [];
  const g = new T.SphereGeometry(1, 128, 96);
  const p = g.getAttribute('position');
  const n = new T.Vector3();
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i).normalize();
    headPoint(n, v);
    p.setXYZ(i, v.x, v.y, v.z);
    const front = smooth((n.z - .3) / .4);
    let lip = 0;
    let blush = 0;
    let shade = 0;
    if (front > 0) {
      lip = Math.min(1, 1.15 * (gauss(v.x, v.y, 0, -.0465, .0165, .0042) + gauss(v.x, v.y, 0, -.0565, .0145, .0048))) * front;
      for (const sd of [-1, 1]) {
        blush += .5 * gauss(v.x, v.y, sd * .045, -.022, .018, .016) * front;
        shade += gauss(v.x, v.y, sd * .034, .021, .016, .011) * front;
      }
      shade += .6 * gauss(v.x, v.y, 0, -.069, .016, .006) * front; // stubble shadow under the lip
    }
    tint.copy(SKIN).lerp(BLUSH, blush * .35).lerp(LIP, lip).multiplyScalar(1 - .16 * shade);
    col.push(tint.r, tint.g, tint.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
// Surface point in front of the face at (X, Y), found by refining the direction.
function faceSurface(X, Y, lift = 0) {
  const n = new T.Vector3(X / HX, Y / HY, 0);
  n.z = Math.sqrt(Math.max(.02, 1 - n.x * n.x - n.y * n.y));
  const v = new T.Vector3();
  for (let i = 0; i < 6; i++) {
    headPoint(n.normalize(), v);
    n.x += (X - v.x) / HX;
    n.y += (Y - v.y) / HY;
  }
  return headPoint(n.normalize(), v).addScaledVector(n, lift);
}
// Hair: the same skull pushed outward above a sculpted hairline (widow-free front,
// receding temples, sideburns, nape) and tucked under the skin below it.
function hairline(n) {
  const a = Math.abs(Math.atan2(n.x, n.z));
  let line = a < .8 ? T.MathUtils.lerp(.64, .52, smooth(a / .8))
    : a < 1.6 ? T.MathUtils.lerp(.52, .3, smooth((a - .8) / .8))
      : T.MathUtils.lerp(.3, -.52, smooth((a - 1.6) / 1.1));
  line -= .34 * Math.exp(-(((a - 1.3) / .085) ** 2));
  line += .008 * Math.sin(a * 7);
  return line;
}
function hairGeometry() {
  const g = new T.SphereGeometry(1, 128, 96);
  const p = g.getAttribute('position');
  const n = new T.Vector3();
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    n.fromBufferAttribute(p, i).normalize();
    headPoint(n, v);
    const a = Math.atan2(n.x, n.z);
    const edge = smooth((n.y - hairline(n)) / .09);
    const full = .0045 + .009 * smooth((n.y + .1) / 1.1) + .003 * Math.exp(-((a / .5) ** 2)) * smooth((n.y - .5) / .3);
    const tuft = .0012 * Math.sin(a * 13 + n.y * 9) * edge * smooth((n.y - hairline(n) - .05) / .1);
    // Below the hairline the shell collapses deep inside the skull, so the edge is a clean cut.
    if (edge < .03) v.multiplyScalar(.82);
    else v.addScaledVector(n, T.MathUtils.lerp(.0008, full, edge) + tuft);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function soleGeometry(depth) {
  const s = new T.Shape();
  s.moveTo(0, -HEEL);
  s.quadraticCurveTo(.038, -HEEL, .036, -.03);
  s.quadraticCurveTo(.05, .06, .048, .11);
  s.quadraticCurveTo(.047, TOE + .005, 0, TOE + .008);
  s.quadraticCurveTo(-.044, TOE, -.044, .11);
  s.quadraticCurveTo(-.032, .03, -.034, -.03);
  s.quadraticCurveTo(-.037, -HEEL, 0, -HEEL);
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: .002, bevelSize: .002, bevelSegments: 2, curveSegments: 24 });
  g.rotateX(Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

export function createGait(path, duration, { height = REFERENCE_HEIGHT, samples = 7200 } = {}) {
  // Phase advances with distance walked; step length grows with speed, and the cycle
  // count is rounded to a whole number so the 18-second loop stays seamless.
  const sc = height / REFERENCE_HEIGHT;
  const dt = duration / samples;
  const pts = Array.from({ length: samples + 1 }, (_, i) => path(i * dt));
  const speed = new Float64Array(samples + 1);
  const phi = new Float64Array(samples + 1);
  const step = v => sc * (.3 + .33 * Math.min(v, 1.1));
  for (let i = 0; i < samples; i++) {
    speed[i] = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z) / dt;
    phi[i + 1] = phi[i] + speed[i] / (2 * step(speed[i])) * dt;
  }
  speed[samples] = speed[0];
  const cycles = Math.max(1, Math.round(phi[samples]));
  const k = cycles / phi[samples];
  for (let i = 0; i <= samples; i++) phi[i] *= k;
  const sample = (arr, t) => {
    const u = frac(t / duration) * samples;
    const i = Math.min(samples - 1, Math.floor(u));
    return arr[i] + (arr[i + 1] - arr[i]) * (u - i);
  };
  const phaseAt = t => Math.floor(t / duration) * cycles + sample(phi, t);
  const timeAt = c => {
    const w = Math.floor(c / cycles);
    const target = c - w * cycles;
    let lo = 0;
    let hi = samples;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (phi[m] <= target) lo = m; else hi = m; }
    return w * duration + (lo + (target - phi[lo]) / Math.max(1e-9, phi[hi] - phi[lo])) * dt;
  };
  const plants = new Map();
  // Footfall for a stance: under the hip a quarter of the way through it, toe out a touch.
  const plant = (side, n) => {
    const key = side + ':' + n;
    if (!plants.has(key)) {
      const p = path(timeAt(n + (side > 0 ? .5 : 0) + .27));
      const off = side * .088 * sc;
      plants.set(key, { x: p.x + off * Math.cos(p.heading), z: p.z - off * Math.sin(p.heading), yaw: p.heading + side * .07 });
    }
    return plants.get(key);
  };
  const stanceFoot = (pl, p, ground) => {
    const fx = Math.sin(pl.yaw);
    const fz = Math.cos(pl.yaw);
    let pivot = 0;
    let oy = ANKLE_H;
    let oz = 0;
    let pitch = 0;
    if (p < .12) {
      pitch = -.24 * (1 - smooth(p / .12));
      pivot = -HEEL;
      oy = ANKLE_H * Math.cos(pitch) - HEEL * Math.sin(pitch);
      oz = ANKLE_H * Math.sin(pitch) + HEEL * Math.cos(pitch);
    } else if (p > .42) {
      pitch = .62 * smooth((p - .42) / (STANCE - .42));
      pivot = TOE;
      oy = ANKLE_H * Math.cos(pitch) + TOE * Math.sin(pitch);
      oz = ANKLE_H * Math.sin(pitch) - TOE * Math.cos(pitch);
    }
    const along = (pivot + oz) * sc;
    return { x: pl.x + fx * along, y: ground + oy * sc, z: pl.z + fz * along, yaw: pl.yaw, pitch };
  };
  const foot = (side, c, ground) => {
    const fc = c - (side > 0 ? .5 : 0);
    const n = Math.floor(fc);
    const p = fc - n;
    if (p < STANCE) return stanceFoot(plant(side, n), p, ground);
    const s = (p - STANCE) / (1 - STANCE);
    const a = stanceFoot(plant(side, n), STANCE, ground);
    const b = stanceFoot(plant(side, n + 1), 0, ground);
    const e = .5 - .5 * Math.cos(Math.PI * s);
    const lift = .07 * sc * Math.sin(Math.PI * Math.pow(s, .7));
    return {
      x: T.MathUtils.lerp(a.x, b.x, e), y: T.MathUtils.lerp(a.y, b.y, e) + lift, z: T.MathUtils.lerp(a.z, b.z, e),
      yaw: a.yaw + wrap(b.yaw - a.yaw) * e, pitch: T.MathUtils.lerp(a.pitch, b.pitch, smooth(s * 1.35)),
    };
  };
  return { cycles, phaseAt, speedAt: t => sample(speed, t), foot, cycleSeconds: t => 1 / Math.max(1e-6, (sample(phi, t + .01) - sample(phi, t - .01)) / .02) };
}

export function buildPerformer() {
  const shirt = cloth('#d4692f', .95, 'weave', 11, [7, 5], .35);
  const shirtShade = cloth('#b9552a', .95, 'weave', 12, [3, 3], .35);
  const trousers = cloth('#2a2e39', .92, 'twill', 13, [5, 7], .45);
  const skin = new T.MeshPhysicalMaterial({ color: '#c99a7b', roughness: .5, sheen: .3, sheenColor: new T.Color('#ffb59a'), clearcoat: .05, clearcoatRoughness: .6 });
  const lips = new T.MeshPhysicalMaterial({ color: '#a8695c', roughness: .42, sheen: .2, sheenColor: new T.Color('#ff9f90') });
  const shoes = new T.MeshPhysicalMaterial({ color: '#2b1d16', roughness: .34, clearcoat: .3, clearcoatRoughness: .4 });
  const sole = std('#141312', .8);
  const welt = std('#5a4534', .6);
  const hair = cloth('#2a1d16', 1, 'hair', 14, [10, 2], .5);
  hair.roughness = .8;
  const brows = std('#3a281e', .95);
  const iris = std('#4a3020', .25);
  const pupil = std('#060506', .1);
  const white = std('#ebe5de', .22);
  const button = std('#e9e3dc', .35);
  const kit = std('#26282e', .45, { metalness: .5 });
  const leather = std('#3a2618', .55);
  const brass = std('#b8924e', .3, { metalness: .9 });

  const root = new T.Group();
  root.name = 'performer';
  const body = new T.Group();
  root.add(body);

  // Pelvis and trousers.
  const pelvis = new T.Group();
  pelvis.position.y = .975;
  body.add(pelvis);
  const hips = new T.Mesh(lathe([[.0, -.12], [.13, -.11], [.155, -.04], [.15, .03], [.142, .07], [0, .07]]), trousers);
  hips.scale.z = .66;
  pelvis.add(hips);
  const belt = new T.Mesh(new T.CylinderGeometry(.146, .15, .035, 48, 1, true), leather);
  belt.scale.z = .67;
  belt.position.y = .055;
  pelvis.add(belt);
  // Buckle: an open brass frame with a prong over a leather tongue.
  const buckle = new T.Group();
  buckle.position.set(0, .055, .1015);
  for (const [w, h, x, y] of [[.042, .005, 0, .0135], [.042, .005, 0, -.0135], [.005, .032, -.0185, 0], [.005, .032, .0185, 0]]) {
    const b = new T.Mesh(new T.BoxGeometry(w, h, .005), brass);
    b.position.set(x, y, 0);
    buckle.add(b);
  }
  const prong = new T.Mesh(new T.BoxGeometry(.026, .003, .003), brass);
  prong.position.set(.004, 0, .002);
  const tongue = new T.Mesh(new T.BoxGeometry(.034, .024, .003), leather);
  tongue.position.z = -.002;
  buckle.add(prong, tongue);
  pelvis.add(buckle);
  for (const x of [-.11, -.05, .05, .11]) {
    const loop = new T.Mesh(new T.BoxGeometry(.011, .045, .006), trousers);
    loop.position.set(x, .055, Math.sqrt(Math.max(0, 1 - (x / .148) ** 2)) * .1 + .002);
    loop.rotation.y = Math.asin(clamp(x / .148, -1, 1)) * .8;
    pelvis.add(loop);
  }
  // Beltpack for the headset, on the back of the belt.
  const pack = new T.Mesh(new T.BoxGeometry(.065, .09, .028), kit);
  pack.position.set(.07, .03, -.108);
  pelvis.add(pack);

  // Torso (shirt), lathe profile from belt to shoulders.
  const chest = new T.Group();
  chest.position.y = .07;
  pelvis.add(chest);
  const torso = new T.Mesh(lathe([
    [.0, -.01], [.146, -.01], [.142, .06], [.15, .16], [.172, .28], [.178, .36], [.165, .42], [.12, .465], [.055, .49], [0, .49],
  ]), shirt);
  torso.scale.z = .64;
  chest.add(torso);
  // Untucked shirt hem (swings a little), placket, buttons, chest pocket with flap, collar.
  const hem = new T.Mesh(new T.CylinderGeometry(.153, .161, .05, 48, 1, true), shirt.clone());
  hem.material.side = T.DoubleSide;
  hem.scale.z = .68;
  hem.position.y = .005;
  chest.add(hem);
  const placket = new T.Mesh(new T.BoxGeometry(.028, .43, .006), shirtShade);
  placket.position.set(0, .23, .109);
  placket.rotation.x = -.06;
  chest.add(placket);
  for (let i = 0; i < 5; i++) {
    const b = new T.Mesh(new T.CylinderGeometry(.0058, .0058, .004, 16), button);
    b.rotation.x = Math.PI / 2;
    b.position.set(0, .06 + i * .085, .1135 - i * .002);
    chest.add(b);
  }
  const pocket = new T.Mesh(new T.BoxGeometry(.07, .075, .006), shirtShade);
  pocket.position.set(-.075, .33, .108);
  pocket.rotation.set(-.12, -.28, 0);
  const flap = new T.Mesh(new T.BoxGeometry(.072, .02, .008), shirt);
  flap.position.set(-.075, .366, .111);
  flap.rotation.set(-.12, -.28, 0);
  const flapButton = new T.Mesh(new T.CylinderGeometry(.0045, .0045, .004, 12), button);
  flapButton.rotation.x = Math.PI / 2;
  flapButton.position.set(-.073, .36, .117);
  chest.add(pocket, flap, flapButton);
  const collarStand = new T.Mesh(new T.CylinderGeometry(.056, .06, .03, 32, 1, true, Math.PI * .12, Math.PI * 1.76), shirt.clone());
  collarStand.position.y = .49;
  collarStand.material.side = T.DoubleSide;
  chest.add(collarStand);
  for (const side of [-1, 1]) {
    // Collar points: thin bevelled leaves lying open on the chest.
    const leaf = new T.Mesh(new T.BoxGeometry(.07, .05, .006, 2, 2, 1), shirt);
    leaf.position.set(side * .042, .468, .062);
    leaf.rotation.set(-.62, side * .5, side * .42);
    chest.add(leaf);
  }
  // Headset cable down the back to the beltpack.
  const cable = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(.055, .45, -.078), new T.Vector3(.07, .36, -.11), new T.Vector3(.08, .2, -.103), new T.Vector3(.075, .02, -.11),
  ]), 24, .0022, 6), kit);
  chest.add(cable);

  // Neck and head.
  const neck = new T.Mesh(taper(.043, .049, .11), skin);
  neck.position.y = .57;
  chest.add(neck);
  const head = new T.Group();
  head.position.y = .615;
  chest.add(head);
  const face = new T.Group();
  face.position.y = .005;
  head.add(face);
  const faceSkin = skin.clone();
  faceSkin.color.set('#ffffff');
  faceSkin.vertexColors = true;
  face.add(new T.Mesh(headGeometry(), faceSkin));
  const hairMesh = new T.Mesh(hairGeometry(), hair);
  face.add(hairMesh);
  for (const side of [-1, 1]) {
    // Eye: white, iris and pupil set into the socket, with upper and lower lids.
    const c = faceSurface(side * .033, .018, -.0105);
    const eye = new T.Group();
    eye.position.copy(c);
    eye.rotation.y = side * .06;
    eye.add(new T.Mesh(new T.SphereGeometry(.0118, 24, 16), white));
    const ir = cap(.0067, [1, 1, .4], [0, 0, .0108], iris, 20, 12);
    const pu = cap(.0032, [1, 1, .4], [0, 0, .0119], pupil, 12, 8);
    eye.add(ir, pu);
    const lid = new T.Mesh(new T.SphereGeometry(.0128, 24, 12, 0, Math.PI * 2, 0, Math.PI * .4), skin);
    lid.rotation.x = .55;
    const lower = new T.Mesh(new T.SphereGeometry(.0124, 24, 8, 0, Math.PI * 2, Math.PI * .74, Math.PI * .26), skin);
    lower.rotation.x = -.35;
    eye.add(lid, lower);
    face.add(eye);
    // Brow: tapered hair tube along the ridge.
    const pts = [[.012, .035], [.025, .0395], [.039, .0395], [.051, .0345]].map(([x, y]) => faceSurface(side * x, y, .0012));
    const brow = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, .0019, 8), brows);
    brow.scale.y = .85;
    brow.position.y = .006;
    face.add(brow);
    // Ear: a flattened lobe with a rolled helix rim, tilted back.
    const ear = new T.Group();
    ear.position.set(side * (HX - .004), .002, -.01);
    ear.rotation.set(0, side * .3, side * -.05);
    ear.add(cap(.024, [.3, 1, .62], [side * .003, 0, 0], skin, 20, 16));
    const helix = new T.Mesh(new T.TorusGeometry(.019, .0042, 10, 24, Math.PI * 1.35), skin);
    helix.rotation.set(0, Math.PI / 2, Math.PI * .55);
    helix.scale.set(1, 1.15, .7);
    helix.position.x = side * .006;
    ear.add(helix);
    face.add(ear);
  }
  // Headset: band over the crown, earpiece, boom to the mouth corner.
  const band = new T.Mesh(new T.TorusGeometry(.086, .0032, 8, 48, Math.PI), kit);
  band.scale.y = 1.46;
  band.position.set(0, .0, -.012);
  const earpiece = cap(.017, [.55, 1, 1], [.088, .002, -.008], kit, 16, 12);
  const mouthCorner = faceSurface(.02, -.052, .007);
  const boom = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(.092, -.004, -.002), new T.Vector3(.086, -.04, .04), new T.Vector3(.055, -.058, .074), mouthCorner,
  ]), 24, .0026, 8), kit);
  const mic = new T.Mesh(new T.SphereGeometry(.006, 12, 10), kit);
  mic.position.copy(mouthCorner);
  face.add(band, earpiece, boom, mic);

  // Legs: hip -> knee -> ankle, with a welted shoe on an extruded sole.
  const makeLeg = x => {
    const hip = new T.Group();
    hip.rotation.order = 'YZX';
    hip.position.set(x, -.06, 0);
    hip.add(new T.Mesh(taper(.078, .058, THIGH), trousers));
    const knee = new T.Group();
    knee.position.y = -THIGH;
    knee.add(cap(.056, [1, .9, 1], [0, 0, .004], trousers, 20, 14));
    knee.add(new T.Mesh(taper(.056, .047, SHIN), trousers));
    const cuff = new T.Mesh(new T.CylinderGeometry(.05, .051, .03, 24), trousers);
    cuff.position.y = -SHIN + .01;
    knee.add(cuff);
    const ankle = new T.Group();
    ankle.position.y = -SHIN;
    const upper = cap(.06, [.82, .6, 1.95], [0, -.034, .05], shoes);
    const toe = cap(.048, [.98, .56, 1.08], [0, -.044, .132], shoes);
    const heelCounter = cap(.04, [.95, .9, .9], [0, -.035, -.055], shoes, 20, 14);
    const welted = new T.Mesh(soleGeometry(.004), welt);
    welted.position.y = -ANKLE_H + .018;
    const soleMesh = new T.Mesh(soleGeometry(.011), sole);
    soleMesh.position.y = -ANKLE_H + .013;
    ankle.add(upper, toe, heelCounter, welted, soleMesh);
    for (let i = 0; i < 3; i++) {
      const z = .02 + i * .028;
      const lace = new T.Mesh(new T.BoxGeometry(.03, .0025, .004), welt);
      lace.position.set(0, -.034 + .036 * Math.sqrt(Math.max(0, 1 - ((z - .05) / .117) ** 2)) + .0005, z);
      lace.rotation.x = -.35 - i * .12;
      ankle.add(lace);
    }
    knee.add(ankle);
    hip.add(knee);
    pelvis.add(hip);
    return { hip, knee, ankle };
  };
  // Arms: shoulder -> elbow -> wrist, rolled sleeves, a relaxed hand with curled fingers.
  const makeArm = side => {
    const shoulder = new T.Group();
    shoulder.position.set(side * .19, .42, 0);
    shoulder.rotation.z = side * .07;
    shoulder.add(cap(.06, [1, 1, .9], [0, -.01, 0], shirt));
    shoulder.add(new T.Mesh(taper(.054, .046, .29), shirt));
    const elbow = new T.Group();
    elbow.position.y = -.29;
    for (const [y, r] of [[-.012, .046], [-.032, .044]]) {
      const roll = new T.Mesh(new T.TorusGeometry(r, .011, 10, 28), shirtShade);
      roll.rotation.x = Math.PI / 2;
      roll.position.y = y;
      elbow.add(roll);
    }
    elbow.add(new T.Mesh(taper(.041, .03, .25), skin));
    const watch = new T.Mesh(new T.CylinderGeometry(.033, .033, .018, 24), kit);
    watch.position.y = -.215;
    if (side < 0) elbow.add(watch);
    const hand = new T.Group();
    hand.position.y = -.25;
    hand.add(cap(.04, [.42, 1, .88], [0, -.038, .002], skin));
    // Fingers spread front-to-back, curling toward the thigh.
    for (let f = 0; f < 4; f++) {
      let parent = hand;
      const lengths = [.026 - f * .0012, .019 - f * .001, .016 - f * .0008];
      const base = new T.Group();
      base.position.set(-side * .002, -.072 + Math.abs(f - 1.2) * .003, .022 - f * .0135);
      parent.add(base);
      parent = base;
      lengths.forEach((len, j) => {
        const joint = new T.Group();
        joint.rotation.z = -side * (.35 + j * .22 + f * .05);
        const seg = new T.Mesh(new T.CapsuleGeometry(.0066 - j * .0006, len, 4, 10), skin);
        seg.position.y = -len / 2;
        joint.add(seg);
        parent.add(joint);
        const next = new T.Group();
        next.position.y = -len;
        joint.add(next);
        parent = next;
      });
    }
    const thumb = new T.Group();
    thumb.position.set(-side * .01, -.03, .03);
    thumb.rotation.set(.75, 0, -side * .35);
    const t1 = new T.Mesh(new T.CapsuleGeometry(.0085, .026, 4, 10), skin);
    t1.position.y = -.017;
    const t2 = new T.Mesh(new T.CapsuleGeometry(.0074, .018, 4, 10), skin);
    t2.position.set(-side * .004, -.042, .003);
    t2.rotation.z = -side * .4;
    thumb.add(t1, t2);
    hand.add(thumb);
    elbow.add(hand);
    shoulder.add(elbow);
    chest.add(shoulder);
    return { shoulder, elbow, hand };
  };
  const leftLeg = makeLeg(-.092);
  const rightLeg = makeLeg(.092);
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const Y = new T.Vector3(0, 1, 0);
  const v = new T.Vector3();
  const q = new T.Quaternion();
  const qa = new T.Quaternion();
  const qb = new T.Quaternion();
  const e = new T.Euler();
  const solveLeg = (leg, foot, heading) => {
    v.set(foot.x, foot.y, foot.z);
    if (root.parent) root.parent.localToWorld(v);
    pelvis.worldToLocal(v).sub(leg.hip.position);
    const yaw = wrap(foot.yaw - heading - pelvis.rotation.y) * .8;
    v.applyAxisAngle(Y, -yaw);
    const gamma = Math.atan2(v.x, -v.y);
    const py = -Math.hypot(v.x, v.y);
    const pz = v.z;
    const d = clamp(Math.hypot(py, pz), .3, (THIGH + SHIN) * .9995);
    const phi = Math.atan2(-pz, -py);
    const knee = Math.PI - Math.acos(clamp((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN), -1, 1));
    const beta = Math.acos(clamp((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d), -1, 1));
    leg.hip.rotation.set(phi - beta, yaw, gamma);
    leg.knee.rotation.set(knee, 0, 0);
    leg.hip.updateMatrix();
    // Foot orientation: heading plus pitch in the walk frame, expressed under the shin.
    q.setFromEuler(e.set(foot.pitch, foot.yaw, 0, 'YXZ'));
    if (root.parent) q.premultiply(root.parent.getWorldQuaternion(qa));
    pelvis.getWorldQuaternion(qa).invert();
    q.premultiply(qa);
    qb.copy(leg.hip.quaternion).multiply(leg.knee.quaternion).invert();
    leg.ankle.quaternion.copy(qb.multiply(q));
  };

  const legPose = (leg, swing, flex) => {
    leg.hip.rotation.set(swing - flex * .25, 0, 0);
    leg.knee.rotation.set(flex, 0, 0);
    leg.ankle.rotation.set(-(swing - flex * .25) * .55 - flex * .55, 0, 0);
  };
  return {
    root,
    update(state) {
      const t = state.time ?? 0;
      root.position.set(-state.position.right, state.position.height, -state.position.upstage);
      root.scale.setScalar(state.height / REFERENCE_HEIGHT);
      const heading = -state.facing;
      root.rotation.y = heading;
      const breath = Math.sin(t * Math.PI * 2 / 4.6);
      torso.scale.set(1 + .006 * breath, 1 + .003 * breath, .64 * (1 + .012 * breath));
      if (!state.gait) {
        // Legacy stride-driven swing (no footfall data).
        const s = state.stride * STRIDE_RADIANS_PER_METRE;
        const swing = state.moving ? Math.sin(s) * .42 : 0;
        const c = state.moving ? Math.cos(s) : 0;
        legPose(leftLeg, swing, .08 + .62 * Math.max(0, -c));
        legPose(rightLeg, -swing, .08 + .62 * Math.max(0, c));
        leftArm.shoulder.rotation.x = -swing * .75;
        rightArm.shoulder.rotation.x = swing * .75;
        pelvis.rotation.set(0, swing * .12, c * .025);
        chest.rotation.set(.04, -swing * .2, 0);
        head.rotation.set(0, swing * .08, 0);
        body.position.set(0, state.moving ? Math.abs(c) * .022 : 0, 0);
        return;
      }
      const g = state.gait;
      let pl;
      let amp;
      let feet;
      if (state.moving) {
        const c = g.phaseAt(t);
        pl = frac(c);
        amp = clamp(g.speedAt(t) / .75, .35, 1.1);
        feet = [g.foot(-1, c, state.position.height), g.foot(1, c, state.position.height)];
      } else {
        // Standing: slow weight shift between planted feet, breathing.
        pl = .25 + .06 * Math.sin(t * Math.PI * 2 / 7);
        amp = .15;
        const sc = state.height / REFERENCE_HEIGHT;
        feet = [-1, 1].map(side => ({
          x: root.position.x + side * .1 * sc * Math.cos(heading) + .02 * side * Math.sin(heading),
          y: state.position.height + ANKLE_H * sc,
          z: root.position.z - side * .1 * sc * Math.sin(heading) + .02 * side * Math.cos(heading),
          yaw: heading + side * .12, pitch: 0,
        }));
      }
      const w = Math.PI * 2 * pl;
      // Hips: rotate toward the leading leg, drop on the swing side, sway over the stance foot.
      const pYaw = .085 * amp * Math.cos(w);
      const pRoll = -.035 * amp * Math.sin(w);
      pelvis.rotation.set(0, pYaw, pRoll);
      body.position.set(-.017 * Math.sin(w) * (state.moving ? 1 : 2.5), (state.moving ? .004 : -.008) - .01 * amp * Math.cos(2 * w), 0);
      // Shoulders counter-rotate; lean into the walk; head stays level and on heading.
      const lean = .045 + .035 * amp + .006 * breath;
      chest.rotation.set(lean, -pYaw * 1.9, -pRoll * 1.25);
      head.rotation.set(-lean * .75 + .014 * Math.cos(2 * w - .5), -(pYaw - pYaw * 1.9) * .85 + .02 * Math.sin(t * .7), -(pRoll - pRoll * 1.25) * .85);
      hem.rotation.set(.025 * amp * Math.sin(2 * w - 1.2), 0, .02 * amp * Math.sin(w - .9));
      // Arms swing opposite the legs, the forearm trailing the upper arm.
      const arm = state.moving ? .3 * amp : .02;
      const aw = w - .3;
      leftArm.shoulder.rotation.set(arm * Math.cos(aw) + .03, 0, -.07 - .02 * amp);
      rightArm.shoulder.rotation.set(-arm * Math.cos(aw) + .03, 0, .07 + .02 * amp);
      const flex = x => .5 + .5 * Math.cos(Math.PI * 2 * x);
      leftArm.elbow.rotation.x = -(.26 + (state.moving ? .3 * amp : 0) * flex(pl - .62));
      rightArm.elbow.rotation.x = -(.26 + (state.moving ? .3 * amp : 0) * flex(pl - .12));
      leftArm.hand.rotation.x = -.12 + .1 * amp * Math.cos(aw - .9);
      rightArm.hand.rotation.x = -.12 - .1 * amp * Math.cos(aw - .9);
      root.updateMatrixWorld(true);
      solveLeg(leftLeg, feet[0], heading);
      solveLeg(rightLeg, feet[1], heading);
    },
  };
}
