// Presenter figure for the Follow the Picture film. Same contract as the pinned
// fmp-camera-sim performer (buildPerformer().update({ position, height, facing, moving, stride })),
// but modelled with jointed limbs, a face, shirt details, a headset mic and PBR materials.
import * as T from 'three';

const REFERENCE_HEIGHT = 1.75;
const STRIDE_RADIANS_PER_METRE = 2.2;

const std = (color, roughness, extra = {}) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });

function lathe(profile, segments = 28) {
  return new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), segments);
}

function taper(rTop, rBottom, length, segments = 18) {
  const g = new T.CylinderGeometry(rTop, rBottom, length, segments, 4);
  g.translate(0, -length / 2, 0);
  return g;
}

function cap(radius, scale, position, material) {
  const m = new T.Mesh(new T.SphereGeometry(radius, 20, 14), material);
  m.scale.set(...scale);
  m.position.set(...position);
  return m;
}

function hairShell(radius) {
  // Irregular short crop: a cap that covers the crown and back, with a lifted, uneven fringe.
  const g = new T.SphereGeometry(radius, 40, 24, 0, Math.PI * 2, 0, Math.PI * .62);
  const p = g.getAttribute('position');
  const v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.x, v.z);
    const tuft = .005 * Math.sin(a * 9 + v.y * 30) + .003 * Math.sin(a * 23);
    v.multiplyScalar(1 + tuft / radius);
    // Front hairline sits higher than the back.
    const front = Math.max(0, Math.cos(a));
    if (v.y < radius * .35 * front) v.y = T.MathUtils.lerp(v.y, radius * .35 * front, .85);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function buildPerformer() {
  const shirt = std('#d4692f', .78);
  const shirtShade = std('#b9552a', .8);
  const trousers = std('#2a2e39', .74);
  const skin = new T.MeshPhysicalMaterial({ color: '#c99a7b', roughness: .52, sheen: .35, sheenColor: new T.Color('#ffb59a') });
  const lips = std('#a8695c', .5);
  const shoes = std('#2b1d16', .34);
  const sole = std('#141312', .7);
  const hair = std('#2a1d16', .88);
  const eye = std('#151215', .18);
  const white = std('#e9e3dc', .3);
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
  const belt = new T.Mesh(new T.CylinderGeometry(.146, .15, .035, 28, 1, true), leather);
  belt.scale.z = .67;
  belt.position.y = .055;
  const buckle = new T.Mesh(new T.BoxGeometry(.04, .03, .01), brass);
  buckle.position.set(0, .055, .1);
  pelvis.add(belt, buckle);

  // Torso (shirt), lathe profile from belt to shoulders.
  const chest = new T.Group();
  chest.position.y = .07;
  pelvis.add(chest);
  const torso = new T.Mesh(lathe([
    [.0, -.01], [.146, -.01], [.142, .06], [.15, .16], [.172, .28], [.178, .36], [.165, .42], [.12, .465], [.055, .49], [0, .49],
  ]), shirt);
  torso.scale.z = .64;
  chest.add(torso);
  // Untucked shirt hem, placket, buttons, chest pocket and collar.
  const hem = new T.Mesh(new T.CylinderGeometry(.15, .158, .05, 28, 1, true), shirt);
  hem.scale.z = .68;
  hem.position.y = .005;
  chest.add(hem);
  const placket = new T.Mesh(new T.BoxGeometry(.028, .43, .006), shirtShade);
  placket.position.set(0, .23, .109);
  placket.rotation.x = -.06;
  chest.add(placket);
  for (let i = 0; i < 5; i++) {
    const b = new T.Mesh(new T.CylinderGeometry(.0055, .0055, .004, 10), white);
    b.rotation.x = Math.PI / 2;
    b.position.set(0, .06 + i * .085, .114 - i * .002);
    chest.add(b);
  }
  const pocket = new T.Mesh(new T.BoxGeometry(.07, .075, .006), shirtShade);
  pocket.position.set(-.075, .33, .108);
  pocket.rotation.set(-.12, -.28, 0);
  chest.add(pocket);
  for (const side of [-1, 1]) {
    const collar = new T.Mesh(new T.BoxGeometry(.075, .045, .012), shirt);
    collar.position.set(side * .04, .47, .055);
    collar.rotation.set(-.55, side * .55, side * .35);
    chest.add(collar);
  }
  const collarBand = new T.Mesh(new T.TorusGeometry(.052, .012, 8, 24), shirt);
  collarBand.rotation.x = Math.PI / 2;
  collarBand.position.y = .475;
  chest.add(collarBand);

  // Neck and head.
  const neck = new T.Mesh(taper(.043, .048, .1), skin);
  neck.position.y = .565;
  chest.add(neck);
  const head = new T.Group();
  head.position.y = .62;
  chest.add(head);
  head.add(cap(.1, [.86, 1.03, .96], [0, .02, 0], skin));
  head.add(cap(.082, [.92, .9, 1], [0, -.035, .012], skin)); // jaw
  head.add(cap(.03, [.6, 1, .8], [0, -.005, .094], skin)); // nose
  head.add(cap(.022, [.42, 1, .7], [.087, 0, 0], skin), cap(.022, [.42, 1, .7], [-.087, 0, 0], skin));
  for (const side of [-1, 1]) {
    head.add(cap(.014, [1, .7, .5], [side * .034, .022, .083], white));
    head.add(cap(.0085, [1, 1, .6], [side * .034, .022, .089], eye));
    const brow = new T.Mesh(new T.BoxGeometry(.034, .007, .008), hair);
    brow.position.set(side * .035, .046, .087);
    brow.rotation.z = side * -.12;
    head.add(brow);
  }
  const mouth = new T.Mesh(new T.BoxGeometry(.034, .006, .006), lips);
  mouth.position.set(0, -.048, .085);
  head.add(mouth);
  const hairMesh = new T.Mesh(hairShell(.104), hair);
  hairMesh.scale.set(.9, 1.02, 1);
  hairMesh.position.set(0, .03, -.006);
  hairMesh.rotation.x = -.12;
  head.add(hairMesh);
  // Headset mic: earpiece, boom to the mouth corner.
  const ear = new T.Mesh(new T.SphereGeometry(.014, 12, 10), kit);
  ear.position.set(.092, .004, .004);
  const boom = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([
    new T.Vector3(.094, .0, .01), new T.Vector3(.09, -.04, .055), new T.Vector3(.05, -.055, .088), new T.Vector3(.026, -.05, .095),
  ]), 16, .0028, 6), kit);
  const capsule = new T.Mesh(new T.SphereGeometry(.0065, 10, 8), kit);
  capsule.position.set(.024, -.05, .096);
  const band = new T.Mesh(new T.TorusGeometry(.098, .0035, 6, 32, Math.PI * .9), kit);
  band.rotation.set(0, Math.PI / 2, Math.PI * .05);
  band.position.y = .01;
  head.add(ear, boom, capsule, band);

  // Legs: hip -> knee -> ankle.
  const makeLeg = x => {
    const hip = new T.Group();
    hip.position.set(x, -.06, 0);
    hip.add(new T.Mesh(taper(.078, .058, .45), trousers));
    const knee = new T.Group();
    knee.position.y = -.45;
    knee.add(new T.Mesh(taper(.058, .046, .40), trousers));
    const cuff = new T.Mesh(new T.CylinderGeometry(.049, .05, .03, 16), trousers);
    cuff.position.y = -.39;
    knee.add(cuff);
    const ankle = new T.Group();
    ankle.position.y = -.40;
    const upper = cap(.06, [.95, .62, 2.05], [0, -.03, .045], shoes);
    const toe = cap(.05, [1, .55, 1.1], [0, -.04, .135], shoes);
    const soleMesh = new T.Mesh(new T.BoxGeometry(.105, .022, .28), sole);
    soleMesh.position.set(0, -.065, .05);
    ankle.add(upper, toe, soleMesh);
    knee.add(ankle);
    hip.add(knee);
    pelvis.add(hip);
    return { hip, knee, ankle };
  };
  // Arms: shoulder -> elbow -> wrist.
  const makeArm = side => {
    const shoulder = new T.Group();
    shoulder.position.set(side * .19, .42, 0);
    shoulder.rotation.z = side * .07;
    shoulder.add(cap(.06, [1, 1, .9], [0, -.01, 0], shirt));
    shoulder.add(new T.Mesh(taper(.054, .046, .29), shirt));
    const elbow = new T.Group();
    elbow.position.y = -.29;
    const roll = new T.Mesh(new T.TorusGeometry(.044, .013, 8, 20), shirtShade);
    roll.rotation.x = Math.PI / 2;
    roll.position.y = -.02;
    elbow.add(roll, new T.Mesh(taper(.04, .031, .25), skin));
    const watch = new T.Mesh(new T.CylinderGeometry(.034, .034, .02, 18), kit);
    watch.position.y = -.22;
    if (side < 0) elbow.add(watch);
    const hand = new T.Group();
    hand.position.y = -.25;
    hand.add(cap(.045, [.75, 1.15, .42], [0, -.045, .005], skin));
    const thumb = new T.Mesh(new T.CapsuleGeometry(.012, .035, 4, 8), skin);
    thumb.position.set(-side * .005, -.035, .03);
    thumb.rotation.x = .6;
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

  const legPose = (leg, swing, flex) => {
    leg.hip.rotation.x = swing - flex * .25;
    leg.knee.rotation.x = flex;
    leg.ankle.rotation.x = -(swing - flex * .25) * .55 - flex * .55;
  };
  return {
    root,
    update(state) {
      root.position.set(-state.position.right, state.position.height, -state.position.upstage);
      root.scale.setScalar(state.height / REFERENCE_HEIGHT);
      root.rotation.y = -state.facing;
      const s = state.stride * STRIDE_RADIANS_PER_METRE;
      const swing = state.moving ? Math.sin(s) * .42 : 0;
      const c = state.moving ? Math.cos(s) : 0;
      // Positive swing sends the foot back; the knee flexes while the leg travels forward.
      legPose(leftLeg, swing, .08 + .62 * Math.max(0, -c));
      legPose(rightLeg, -swing, .08 + .62 * Math.max(0, c));
      leftArm.shoulder.rotation.x = -swing * .75;
      rightArm.shoulder.rotation.x = swing * .75;
      leftArm.elbow.rotation.x = -.22 - .22 * Math.max(0, swing);
      rightArm.elbow.rotation.x = -.22 - .22 * Math.max(0, -swing);
      leftArm.hand.rotation.x = -.15;
      rightArm.hand.rotation.x = -.15;
      pelvis.rotation.y = swing * .12;
      chest.rotation.y = -swing * .2;
      chest.rotation.x = .04;
      head.rotation.y = swing * .08;
      pelvis.rotation.z = c * .025;
      body.position.y = state.moving ? Math.abs(c) * .022 : 0;
    },
  };
}
