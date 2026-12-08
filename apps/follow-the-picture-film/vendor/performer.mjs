// ../follow-the-picture/source/apps/fmp-camera-sim/src/render/performerModel.ts
import { BoxGeometry, CapsuleGeometry, Group, Mesh, MeshLambertMaterial, SphereGeometry } from "three";

// ../follow-the-picture/source/apps/fmp-camera-sim/src/domain/units.ts
var DEG = Math.PI / 180;

// ../follow-the-picture/source/apps/fmp-camera-sim/src/domain/camera.ts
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

// ../follow-the-picture/source/apps/fmp-camera-sim/src/sim/framing.ts
function stageToWorld(point) {
  return { x: -point.right, y: point.height, z: -point.upstage };
}

// ../follow-the-picture/source/apps/fmp-camera-sim/src/render/performerModel.ts
var REFERENCE_HEIGHT = 1.75;
var STRIDE_RADIANS_PER_METRE = 2.2;
function buildPerformer() {
  const shirt = new MeshLambertMaterial({ color: 14250810 });
  const trousers = new MeshLambertMaterial({ color: 2830138 });
  const skin = new MeshLambertMaterial({ color: 13213824 });
  const shoes = new MeshLambertMaterial({ color: 1513499 });
  const hair = new MeshLambertMaterial({ color: 2759958 });
  const root = new Group();
  root.name = "performer";
  const body = new Group();
  root.add(body);
  const makeLeg = (x) => {
    const hip = new Group();
    hip.position.set(x, 0.92, 0);
    const leg = new Mesh(new CapsuleGeometry(0.075, 0.72, 4, 10), trousers);
    leg.position.y = -0.44;
    const shoe = new Mesh(new BoxGeometry(0.11, 0.07, 0.24), shoes);
    shoe.position.set(0, -0.89, 0.05);
    hip.add(leg, shoe);
    return hip;
  };
  const makeArm = (x) => {
    const shoulder = new Group();
    shoulder.position.set(x, 1.42, 0);
    const arm = new Mesh(new CapsuleGeometry(0.055, 0.56, 4, 10), shirt);
    arm.position.y = -0.33;
    const hand = new Mesh(new SphereGeometry(0.055, 10, 8), skin);
    hand.position.y = -0.66;
    shoulder.add(arm, hand);
    return shoulder;
  };
  const leftLeg = makeLeg(-0.1);
  const rightLeg = makeLeg(0.1);
  const leftArm = makeArm(-0.25);
  const rightArm = makeArm(0.25);
  const torso = new Mesh(new CapsuleGeometry(0.19, 0.38, 6, 14), shirt);
  torso.position.y = 1.2;
  torso.scale.set(1, 1, 0.62);
  const neck = new Mesh(new CapsuleGeometry(0.05, 0.06, 4, 8), skin);
  neck.position.y = 1.52;
  const head = new Mesh(new SphereGeometry(0.11, 18, 14), skin);
  head.position.y = 1.64;
  head.scale.set(0.9, 1.1, 0.95);
  const hairCap = new Mesh(new SphereGeometry(0.112, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), hair);
  hairCap.position.y = 1.665;
  body.add(leftLeg, rightLeg, leftArm, rightArm, torso, neck, head, hairCap);
  return {
    root,
    update(state) {
      const world = stageToWorld(state.position);
      root.position.set(world.x, world.y, world.z);
      root.scale.setScalar(state.height / REFERENCE_HEIGHT);
      root.rotation.y = -state.facing;
      const swing = state.moving ? Math.sin(state.stride * STRIDE_RADIANS_PER_METRE) * 0.45 : 0;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.7;
      rightArm.rotation.x = swing * 0.7;
      body.position.y = state.moving ? Math.abs(Math.cos(state.stride * STRIDE_RADIANS_PER_METRE)) * 0.025 : 0;
    }
  };
}
export {
  buildPerformer
};
