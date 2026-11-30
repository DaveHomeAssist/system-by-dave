'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Scene = require('./throwline-scene-state.js');

function manualScene() {
  return Scene.createSceneState({ w: 20, ar: 16 / 9, bottom: 4, basisW: 20, rasterAr: 16 / 10, lh: 6, dist: 22.8, wide: 0.978, tele: 1.32, mode: 'manual', allowed: true });
}

test('manual state is explicit and never claims verified safety', () => {
  const geometry = Scene.calculateProjectorGeometry(manualScene());
  assert.equal(geometry.allowed, true);
  assert.equal(geometry.provenance.label, 'MANUAL ESTIMATE');
  assert.equal(geometry.placement.label, 'Fits the ratio you entered');
});

test('blocked state suppresses optical geometry', () => {
  const geometry = Scene.calculateProjectorGeometry(Scene.createSceneState({ mode: 'conflicting', allowed: false }));
  assert.equal(geometry.allowed, false);
  assert.equal(geometry.placement.kind, 'blocked');
  assert.equal(geometry.image, undefined);
});

test('driving edits invalidate job-scoped field verification', () => {
  const stamped = Scene.stampFieldVerification(manualScene(), { measuredDistance: 22, measuredWidth: 20, verifiedBy: 'Dave' });
  assert.equal(Scene.activeProjector(stamped).provenance.mode, 'field_verified');
  const edited = Scene.applyIntent(stamped, { type: 'set-distance', value: 24 });
  assert.equal(Scene.activeProjector(edited).provenance.mode, 'manual');
  assert.match(Scene.activeProjector(edited).provenance.reason, /measure again/i);
});

test('duplicate projectors do not inherit field verification', () => {
  const stamped = Scene.stampFieldVerification(manualScene(), { measuredDistance: 22, measuredWidth: 20, verifiedBy: 'Dave' });
  const duplicated = Scene.applyIntent(stamped, { type: 'add-projector' });
  assert.equal(duplicated.projectors.length, 2);
  assert.equal(Scene.activeProjector(duplicated).provenance.mode, 'manual');
});

test('beam obstruction produces a collision', () => {
  const scene = Scene.applyIntent(manualScene(), { type: 'add-obstacle' });
  assert.equal(Scene.calculateProjectorGeometry(scene).collisions.length, 1);
});

test('scene normalization caps projectors and preserves one active unit', () => {
  const scene = Scene.normalizeSceneState({ projectors: Array.from({ length: 12 }, (_, index) => ({ id: `p-${index}` })) });
  assert.equal(scene.projectors.length, 8);
  assert.ok(scene.projectors.some(projector => projector.id === scene.activeProjectorId));
});

test('scene import repairs duplicate entity identifiers', () => {
  const scene = Scene.normalizeSceneState({ projectors: [{ id: 'same' }, { id: 'same' }], obstacles: [{ id: 'same' }, { id: 'same' }] });
  assert.equal(new Set(scene.projectors.map(item => item.id)).size, 2);
  assert.equal(new Set(scene.obstacles.map(item => item.id)).size, 2);
});

test('obstructions can be selected and edited through scene intents', () => {
  let scene = Scene.applyIntent(manualScene(), { type: 'add-obstacle' });
  const id = scene.activeObstacleId;
  scene = Scene.applyIntent(scene, { type: 'set-obstacle', obstacleId: id, key: 'width', value: 4.25 });
  scene = Scene.applyIntent(scene, { type: 'set-obstacle', obstacleId: id, key: 'x', value: -2.5 });
  const obstacle = scene.obstacles.find(item => item.id === id);
  assert.equal(obstacle.size.width, 4.25);
  assert.equal(obstacle.position.x, -2.5);
});

test('stack and blend arrangements remain explicit scene state', () => {
  let scene = Scene.applyIntent(manualScene(), { type: 'add-projector' });
  scene = Scene.applyIntent(scene, { type: 'arrange-projectors', mode: 'stack' });
  assert.equal(scene.layoutMode, 'stack');
  assert.ok(scene.projectors.every(projector => projector.position.x === 0 && projector.position.targetX === 0));
  scene = Scene.applyIntent(scene, { type: 'arrange-projectors', mode: 'blend' });
  assert.equal(scene.layoutMode, 'blend');
  assert.notEqual(scene.projectors[0].position.targetX, scene.projectors[1].position.targetX);
});

test('manual screen edits preserve the ratio basis relationship', () => {
  const scene = manualScene();
  const resized = Scene.applyIntent(scene, { type: 'set-screen-width', value: 30 });
  assert.equal(resized.screen.width, 30);
  assert.equal(Scene.activeProjector(resized).optical.basisWidth, 30);
});

test('shift limits remain part of the derived spatial envelope', () => {
  const scene = Scene.createSceneState({ w: 20, ar: 16 / 9, basisW: 20, rasterAr: 16 / 10, lh: 6, dist: 22, wide: 0.978, tele: 1.32, mode: 'manual', allowed: true, shift: { up: 60, down: 40, left: 20, right: 20 } });
  assert.deepEqual(Scene.calculateProjectorGeometry(scene).shiftEnvelope, { up: 60, down: 40, left: 20, right: 20 });
});

// Regression coverage from the Stage 3D calculation audit (exact production link:
// ?mode=manual&w=20&bottom=4&ar=1.777778&basisW=20&rasterAr=1.6&lh=6&dist=7.3229&min=0.978&max=1.32).
function auditScene(overrides = {}) {
  return Scene.createSceneState({ w: 20, bottom: 4, ar: 1.777778, basisW: 20, rasterAr: 1.6, lh: 6, dist: 7.3229, wide: 0.978, tele: 1.32, mode: 'manual', allowed: true, ...overrides });
}
const near = (actual, expected, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);

test('audit link reproduces the documented throw geometry in feet', () => {
  const geometry = Scene.calculateProjectorGeometry(auditScene());
  near(geometry.screen.height, 11.25, 1e-5);
  near(geometry.envelope.wideDistance, 19.56);
  near(geometry.envelope.teleDistance, 26.4);
  near(geometry.envelope.safeLow, 20.538);
  near(geometry.envelope.safeHigh, 25.08);
  near(geometry.image.requiredRatio, 0.366145);
  near(geometry.image.currentRatio, 0.978);
  near(geometry.image.width, 7.487628, 1e-6);
  near(geometry.image.height, 4.679767, 1e-6);
  near(geometry.image.shiftPercent, 77.4611, 1e-4);
  assert.equal(geometry.placement.kind, 'undershoot');
  assert.equal(Scene.calculateProjectorGeometry(auditScene({ dist: 7.3229 / 0.3048 })).placement.kind, 'safe');
});

test('snap intents land on the exact optical stops instead of quarter-foot marks', () => {
  const wide = Scene.applyIntent(auditScene(), { type: 'snap-distance', target: 'wide' });
  const tele = Scene.applyIntent(auditScene(), { type: 'snap-distance', target: 'tele' });
  const mid = Scene.applyIntent(auditScene(), { type: 'snap-distance', target: 'mid' });
  near(Scene.activeProjector(wide).position.distance, 19.56);
  near(Scene.activeProjector(tele).position.distance, 26.4);
  near(Scene.activeProjector(mid).position.distance, 22.809);
  assert.equal(Scene.calculateProjectorGeometry(wide).placement.kind, 'near-limit');
  assert.equal(Scene.calculateProjectorGeometry(tele).placement.kind, 'near-limit');
  assert.equal(Scene.calculateProjectorGeometry(mid).placement.kind, 'safe');
  const rounded = Scene.applyIntent(auditScene(), { type: 'set-distance', value: 19.56 });
  assert.equal(Scene.calculateProjectorGeometry(rounded).placement.kind, 'undershoot', 'quarter-foot rounding is the documented failure mode for the raw distance intent');
});

test('snap intents never fall outside the envelope across random ratio ranges', () => {
  let seed = 7;
  const random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let index = 0; index < 2000; index += 1) {
    const min = 0.3 + random() * 2, max = min + random() * 2, basisW = 4 + random() * 60;
    const scene = Scene.createSceneState({ w: basisW, ar: 1.7778, bottom: 4, basisW, rasterAr: 1.6, lh: 6, dist: 22, wide: min, tele: max, mode: 'manual', allowed: true });
    ['wide', 'tele', 'mid'].forEach(target => {
      const kind = Scene.calculateProjectorGeometry(Scene.applyIntent(scene, { type: 'snap-distance', target })).placement.kind;
      assert.ok(kind === 'safe' || kind === 'near-limit' || kind === 'nominal', `${target} snap produced ${kind} for ${min}-${max} × ${basisW}`);
    });
  }
});

test('snap intents are ignored while optical geometry is blocked', () => {
  const blocked = Scene.createSceneState({ mode: 'partial', allowed: false, dist: 22 });
  assert.equal(Scene.activeProjector(Scene.applyIntent(blocked, { type: 'snap-distance', target: 'wide' })).position.distance, 22);
});

test('field stamps certify the ratio against the planned basis, not the measured throw', () => {
  const stamped = Scene.stampFieldVerification(auditScene({ dist: 22.75 }), { measuredDistance: 12, measuredWidth: 10, verifiedBy: 'Dave' });
  const projector = Scene.activeProjector(stamped);
  const geometry = Scene.calculateProjectorGeometry(stamped);
  assert.equal(projector.optical.basisWidth, 20);
  near(projector.optical.min, 1.2);
  near(geometry.envelope.wideDistance, 24);
  near(geometry.envelope.teleDistance, 24);
  assert.equal(geometry.placement.kind, 'undershoot');
  assert.deepEqual({ ...projector.provenance.verification, verifiedAt: '' }, { ratio: 1.2, measuredDistance: 12, measuredWidth: 10, verifiedBy: 'Dave', verifiedAt: '', note: '' });
});

test('a fixed ratio passes at its exact mark instead of an inverted safe band', () => {
  const stamped = Scene.stampFieldVerification(auditScene({ dist: 24 }), { measuredDistance: 24, measuredWidth: 20, verifiedBy: 'Dave' });
  const geometry = Scene.calculateProjectorGeometry(stamped);
  assert.ok(geometry.envelope.safeLow <= geometry.envelope.safeHigh);
  assert.equal(geometry.placement.kind, 'safe');
  assert.equal(geometry.placement.label, 'At the measured distance');
  assert.equal(geometry.provenance.mode, 'field_verified');
  const off = Scene.applyIntent(stamped, { type: 'set-distance', value: 23 });
  assert.equal(Scene.calculateProjectorGeometry(off).placement.kind, 'nominal', 'after a driving edit the fixed ratio is manual again and 23 ft sits in the verify band');
  const measuredOff = Scene.stampFieldVerification(auditScene({ dist: 23 }), { measuredDistance: 24, measuredWidth: 20, verifiedBy: 'Dave' });
  assert.equal(Scene.calculateProjectorGeometry(measuredOff).placement.kind, 'undershoot', 'a measured ratio has no verify band: off the mark is out of range');
});

test('shift utilization is judged against the limit for its own direction and axis', () => {
  const downward = Scene.calculateProjectorGeometry(auditScene({ dist: 22, lh: 14, shift: { up: 10, down: 80, left: 5, right: 5 } }));
  near(downward.image.shiftPercent, -35, 1e-3);
  assert.equal(downward.shift.vertical.direction, 'down');
  assert.equal(downward.shift.vertical.limit, 80);
  assert.equal(downward.shift.vertical.exceeded, false);
  const upward = Scene.calculateProjectorGeometry(auditScene({ dist: 22, lh: 2, shift: { up: 10, down: 80 } }));
  assert.equal(upward.shift.vertical.direction, 'up');
  assert.equal(upward.shift.vertical.exceeded, true);
  assert.equal(upward.shift.horizontal.limit, undefined);
  assert.equal(upward.shift.horizontal.exceeded, undefined);
  const lateral = Scene.applyIntent(auditScene({ dist: 22, shift: { up: 50, down: 50, left: 10, right: 10 } }), { type: 'set-projector-x', value: -6 });
  const lateralGeometry = Scene.calculateProjectorGeometry(lateral);
  near(lateralGeometry.image.horizontalShiftPercent, 6 / lateralGeometry.image.width * 100, 1e-9);
  assert.equal(lateralGeometry.shift.horizontal.direction, 'right');
  assert.equal(lateralGeometry.shift.horizontal.exceeded, true);
  assert.equal(Scene.calculateProjectorGeometry(auditScene({ dist: 22 })).shift.vertical.limit, undefined);
});

test('room conflicts cover ceiling, lateral bounds, projected image, and inactive units', () => {
  const base = auditScene({ dist: 22 });
  assert.deepEqual(Scene.roomConflicts(base), []);
  const ceiling = Scene.normalizeSceneState({ ...base, screen: { width: 20, aspect: 1.777778, bottom: 10 }, room: { width: 40, depth: 40, height: 8 } });
  assert.deepEqual(Scene.roomConflicts(ceiling).map(item => item.kind), ['screen-height', 'image-height']);
  const lateral = Scene.applyIntent(base, { type: 'set-projector-x', value: 25 });
  assert.ok(Scene.roomConflicts(lateral).some(item => item.kind === 'projector-width'));
  const lens = Scene.normalizeSceneState({ ...base, room: { width: 40, depth: 40, height: 8 }, projectors: [{ ...Scene.activeProjector(base), position: { ...Scene.activeProjector(base).position, lensHeight: 12 } }] });
  assert.ok(Scene.roomConflicts(lens).some(item => item.kind === 'projector-height'));
  let multi = Scene.applyIntent(base, { type: 'add-projector' });
  multi = Scene.applyIntent(multi, { type: 'set-distance', value: 60 });
  multi = Scene.applyIntent(multi, { type: 'select-projector', projectorId: 'projector-a' });
  const inactive = Scene.roomConflicts(multi).filter(item => item.kind === 'projector-depth');
  assert.equal(inactive.length, 1);
  assert.equal(inactive[0].projectorId, 'projector-2');
  assert.match(inactive[0].label, /^Unit B is behind the back wall$/);
  const onFloor = Scene.normalizeSceneState({ ...base, screen: { width: 20, aspect: 1.777778, bottom: 0 } });
  assert.deepEqual(Scene.roomConflicts(Scene.applyIntent(onFloor, { type: 'set-distance', value: 22 })).map(item => item.kind), ['image-floor'], 'a 16:10 raster on a floor-level 16:9 screen overshoots the floor');
  assert.deepEqual(Scene.roomConflicts(Scene.applyIntent(onFloor, { type: 'set-distance', value: 7.3229 })), [], 'an undersized image inside the screen does not breach the floor');
});

// Second-audit regressions: validation, depth-aware collision, tolerance, fixed lenses, coverage, installation check.
test('missing, blank, and boolean optical values never normalize into an allowed ratio', () => {
  [null, '', '   ', true, false, undefined].forEach(value => {
    const projector = Scene.normalizeSceneState({ projectors: [{ allowed: true, optical: { min: value, max: value, mode: 'manual' }, provenance: { mode: 'manual' } }] }).projectors[0];
    assert.equal(projector.allowed, false, `${JSON.stringify(value)} must not be calculation-enabled`);
    assert.ok(Number.isNaN(projector.optical.min));
  });
});

test('an inverted ratio range blocks instead of collapsing to a fixed ratio', () => {
  const projector = Scene.normalizeSceneState({ projectors: [{ allowed: true, optical: { min: 2, max: 1, mode: 'manual' }, provenance: { mode: 'manual' } }] }).projectors[0];
  assert.equal(projector.allowed, false);
  assert.equal(projector.provenance.mode, 'conflicting');
  assert.match(projector.provenance.reason, /tele ratio is smaller/i);
  const scene = Scene.applyIntent(auditScene(), { type: 'set-optical-range', min: 2, max: 1 });
  near(Scene.activeProjector(scene).optical.min, 0.978, 1e-9);
});

test('field stamps outside the optical model are rejected rather than clamped in one place', () => {
  assert.throws(() => Scene.stampFieldVerification(auditScene(), { measuredDistance: 100, measuredWidth: 1 }), RangeError);
  assert.throws(() => Scene.stampFieldVerification(auditScene(), { measuredDistance: 1, measuredWidth: 100 }), RangeError);
});

test('a deep obstruction that only clips the wide end of the beam is a collision', () => {
  const base = Scene.createSceneState({ w: 20, ar: 1.7778, bottom: 4, basisW: 20, rasterAr: 1.7778, lh: 9.625, dist: 20, wide: 1, tele: 1, mode: 'manual', allowed: true });
  const scene = Scene.normalizeSceneState({ ...base, obstacles: [{ position: { x: 5, y: 9.625, z: 15 }, size: { width: 1, height: 1, depth: 10 } }] });
  assert.equal(Scene.calculateProjectorGeometry(scene).collisions.length, 1);
  const clear = Scene.normalizeSceneState({ ...base, obstacles: [{ position: { x: 5, y: 9.625, z: 15 }, size: { width: 1, height: 1, depth: 2 } }] });
  assert.equal(Scene.calculateProjectorGeometry(clear).collisions.length, 0);
});

test('collision detection matches an exact frustum/box oracle across random geometry', () => {
  let seed = 99;
  const random = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const oracle = (obstacle, scene, projector, image) => {
    const d = projector.position.distance;
    const lo = Math.max(0, obstacle.position.z - obstacle.size.depth / 2), hi = Math.min(d, obstacle.position.z + obstacle.size.depth / 2);
    if (hi < lo) return false;
    const centerY = scene.screen.bottom + scene.screen.width / scene.screen.aspect / 2;
    const axes = [
      [projector.position.x, projector.position.targetX, image.width / 2, obstacle.position.x, obstacle.size.width / 2],
      [projector.position.lensHeight, centerY, image.height / 2, obstacle.position.y, obstacle.size.height / 2]
    ];
    const ok = z => axes.every(([apex, target, half, center, size]) => Math.abs(center - (target + (apex - target) * z / d)) <= half * (1 - z / d) + size + 1e-7);
    // Each constraint is linear in z, so the feasible set is an interval whose endpoints are constraint roots or lo/hi.
    const candidates = [lo, hi];
    axes.forEach(([apex, target, half, center, size]) => {
      const cs = (apex - target) / d, es = -half / d;
      [[cs - es, center + half + size - target], [-cs - es, target + half + size - center]].forEach(([slope, offset]) => { if (Math.abs(slope) > 1e-12) candidates.push(Math.min(hi, Math.max(lo, offset / slope))); });
    });
    return candidates.some(ok);
  };
  let disagreements = 0;
  for (let index = 0; index < 4000; index += 1) {
    const dist = 5 + random() * 40;
    const scene = Scene.normalizeSceneState({
      screen: { width: 5 + random() * 30, aspect: 1.2 + random() * 1.2, bottom: random() * 6 },
      projectors: [{ allowed: true, position: { x: random() * 20 - 10, targetX: random() * 10 - 5, distance: dist, lensHeight: random() * 14 }, optical: { min: 0.5 + random(), max: 1.5 + random(), basisWidth: 5 + random() * 30, rasterAspect: 1.6 }, provenance: { mode: 'manual' } }],
      obstacles: [{ position: { x: random() * 30 - 15, y: random() * 16, z: random() * dist * 1.2 }, size: { width: 0.2 + random() * 4, height: 0.2 + random() * 6, depth: 0.2 + random() * 12 } }]
    });
    const projector = scene.projectors[0];
    const geometry = Scene.calculateProjectorGeometry(scene);
    const expected = oracle(scene.obstacles[0], scene, projector, geometry.image);
    if (Scene.obstacleIntersectsBeam(scene.obstacles[0], scene, projector, geometry.image) !== expected) disagreements += 1;
  }
  assert.equal(disagreements, 0);
});

test('planning tolerance is scene state and drives the conservative band', () => {
  const scene = Scene.createSceneState({ ...{ w: 20, bottom: 4, ar: 1.777778, basisW: 20, rasterAr: 1.6, lh: 6, dist: 21, wide: 0.978, tele: 1.32, mode: 'manual', allowed: true }, tolerance: 10 });
  const geometry = Scene.calculateProjectorGeometry(scene);
  assert.equal(scene.tolerance, 10);
  near(geometry.envelope.safeLow, 19.56 * 1.1);
  near(geometry.envelope.safeHigh, 26.4 * 0.9);
  assert.equal(geometry.placement.kind, 'near-limit');
  assert.equal(Scene.calculateProjectorGeometry(auditScene({ dist: 21 })).placement.kind, 'safe');
  assert.equal(Scene.applyIntent(scene, { type: 'set-tolerance', value: 40 }).tolerance, 15);
  assert.equal(Scene.normalizeSceneState({ tolerance: 'abc' }).tolerance, 5);
});

test('a fixed manual lens has a nominal verify band and no safe interior', () => {
  const fixed = Scene.createSceneState({ w: 20, bottom: 4, ar: 1.777778, basisW: 20, rasterAr: 1.6, lh: 6, dist: 13, wide: 0.65, tele: 0.65, mode: 'manual', allowed: true });
  const geometry = Scene.calculateProjectorGeometry(fixed);
  assert.equal(geometry.envelope.fixed, true);
  assert.ok(geometry.envelope.safeLow <= geometry.envelope.safeHigh);
  assert.equal(geometry.placement.kind, 'nominal');
  assert.equal(geometry.placement.label, 'At this lens\u2019s set distance \u2014 check it on site');
  assert.equal(Scene.calculateProjectorGeometry(Scene.applyIntent(fixed, { type: 'set-distance', value: 13.5 })).placement.kind, 'nominal');
  assert.equal(Scene.calculateProjectorGeometry(Scene.applyIntent(fixed, { type: 'set-distance', value: 14 })).placement.kind, 'overshoot');
});

test('coverage reports missing width and spill separately', () => {
  const short = Scene.calculateProjectorGeometry(auditScene()).coverage;
  near(short.missing, 6.256186, 1e-5);
  near(short.spill, 0, 1e-9);
  const over = Scene.calculateProjectorGeometry(auditScene({ dist: 24 })).coverage;
  near(over.spill, 0.625, 1e-6, 'a 16:10 raster on a 16:9 screen spills vertically');
  near(over.missing, 0, 1e-9);
});

test('installation check aggregates every unit and never passes on a manual ratio', () => {
  const audit = Scene.assessInstallation(auditScene());
  assert.equal(audit.tone, 'bad');
  assert.match(audit.label, /^Needs a fix · too close/i);
  assert.ok(audit.issues.some(issue => issue.kind === 'coverage-missing'));
  const manualGood = Scene.assessInstallation(auditScene({ dist: 22, shift: { up: 60, down: 40, left: 10, right: 10 }, rasterAr: 1.777778 }));
  assert.equal(manualGood.tone, 'warn');
  assert.ok(manualGood.issues.every(issue => issue.tone === 'warn'));
  assert.ok(manualGood.issues.some(issue => issue.kind === 'provenance-manual'));
  const verified = Scene.stampFieldVerification(auditScene({ dist: 22, shift: { up: 60, down: 40, left: 10, right: 10 }, rasterAr: 1.777778 }), { measuredDistance: 22, measuredWidth: 20, verifiedBy: 'Dave' });
  assert.equal(Scene.assessInstallation(verified).tone, 'go');
  let multi = Scene.applyIntent(verified, { type: 'add-projector' });
  multi = Scene.applyIntent(multi, { type: 'set-distance', value: 60 });
  multi = Scene.applyIntent(multi, { type: 'select-projector', projectorId: 'projector-a' });
  const aggregate = Scene.assessInstallation(multi);
  assert.equal(aggregate.tone, 'bad');
  assert.ok(aggregate.issues.some(issue => issue.projectorId === 'projector-2' && issue.kind === 'room-projector-depth'));
});

test('verified catalog profiles resolve the ratio for the chosen picture shape and block other shapes', () => {
  const profile = { automaticCalculationAllowed: true, calculationState: 'verified_image_width', throw_ratio_min: 2, throw_ratio_max: 3.41, basisAspect: 4096 / 2160, basisAspectLabel: '17:9 (DCI 4K)', aspectVariants: [{ aspect: 1.6, label: '16:10', throw_ratio_min: 2.36, throw_ratio_max: 4.03 }, { aspect: 16 / 9, label: '16:9', throw_ratio_min: 2.13, throw_ratio_max: 3.63 }] };
  const native = Scene.resolveProfileRatio(profile, 4096 / 2160);
  assert.deepEqual([native.eligible, native.matched, native.min, native.max, native.label], [true, true, 2, 3.41, '17:9 (DCI 4K)']);
  const wide = Scene.resolveProfileRatio(profile, 1.6);
  assert.deepEqual([wide.matched, wide.min, wide.max], [true, 2.36, 4.03]);
  const off = Scene.resolveProfileRatio(profile, 4 / 3);
  assert.equal(off.matched, false);
  assert.match(off.reason, /17:9 \(DCI 4K\), 16:10, 16:9/);
  near(off.min, 2, 1e-9, 'the base ratio is still reported for display');
  const blocked = Scene.resolveProfileRatio({ automaticCalculationAllowed: false, calculationState: 'partial', throw_ratio_min: 1.25, throw_ratio_max: 1.6 }, 1.6);
  assert.equal(blocked.eligible, false);
  assert.equal(blocked.matched, false);
  assert.equal(Scene.resolveProfileRatio(null, 1.6).eligible, false);
});

test('every calculation-ready catalog profile resolves at its own basis shape', () => {
  const fs = require('node:fs');
  const catalog = JSON.parse(fs.readFileSync(require('node:path').join(__dirname, 'data/throwline-pilot-catalog.v1.json'), 'utf8'));
  const ready = catalog.opticalProfiles.filter(profile => profile.automaticCalculationAllowed === true);
  assert.equal(ready.length, catalog.meta.calculationReadyCount);
  ready.forEach(profile => {
    const resolved = Scene.resolveProfileRatio(profile, profile.basisAspect);
    assert.equal(resolved.matched, true, profile.optical_profile_id);
    assert.equal(resolved.min, profile.throw_ratio_min);
    profile.verificationEvidence.crossChecks.forEach(check => {
      assert.ok(Math.abs(check.distanceMinM / check.imageWidthM - check.ratioMinPublished) / check.ratioMinPublished <= 0.02, `${profile.optical_profile_id} min cross-check`);
      assert.ok(Math.abs(check.distanceMaxM / check.imageWidthM - check.ratioMaxPublished) / check.ratioMaxPublished <= 0.02, `${profile.optical_profile_id} max cross-check`);
    });
  });
});

test('projector bodies are normalized, edited through intents, and dropped when incomplete', () => {
  const scene = Scene.createSceneState({ ...{ w: 20, bottom: 4, ar: 1.777778, basisW: 20, rasterAr: 1.6, lh: 6, dist: 22, wide: 0.978, tele: 1.32, mode: 'manual', allowed: true }, body: { width: 2.36, height: 1.46, depth: 3.51, lensProtrusion: 0.68, source: 'catalog', label: 'PT-RQ50K + ET-D3QT500' } });
  const body = Scene.activeProjector(scene).body;
  assert.deepEqual(body, { width: 2.36, height: 1.46, depth: 3.51, lensProtrusion: 0.68, source: 'catalog', label: 'PT-RQ50K + ET-D3QT500' });
  const extents = Scene.bodyExtents(Scene.activeProjector(scene));
  near(extents.front, 22.68); near(extents.rear, 26.19); near(extents.top, 6.73); near(extents.bottom, 5.27); near(extents.left, -1.18); near(extents.right, 1.18);
  const edited = Scene.applyIntent(scene, { type: 'set-body', key: 'depth', value: 4 });
  assert.equal(Scene.activeProjector(edited).body.depth, 4);
  assert.equal(Scene.activeProjector(edited).body.source, 'manual');
  assert.equal(Scene.activeProjector(Scene.applyIntent(scene, { type: 'clear-body' })).body, undefined);
  assert.equal(Scene.normalizeSceneState({ projectors: [{ body: { width: 2, height: '' } }] }).projectors[0].body, undefined);
  assert.equal(Scene.normalizeSceneState({ room: {} }).room.clearance, 0, 'saved scenes without a margin keep 0');
  assert.equal(Scene.applyIntent(scene, { type: 'set-room', key: 'clearance', value: 1.4 }).room.clearance, 1.5);
});

test('room checks judge the projector body and the keep-clear margin', () => {
  const base = Scene.createSceneState({ w: 20, bottom: 4, ar: 1.777778, basisW: 20, rasterAr: 1.6, lh: 6, dist: 22, wide: 0.978, tele: 1.32, mode: 'manual', allowed: true, body: { width: 2, height: 1.5, depth: 3, lensProtrusion: 0.5 } });
  const kinds = scene => Scene.roomConflicts(scene).map(item => `${item.kind}:${item.tone}`);
  assert.deepEqual(kinds(base), []);
  const tightDepth = Scene.normalizeSceneState({ ...base, room: { ...base.room, depth: 25 } });
  assert.deepEqual(kinds(tightDepth), ['body-depth:bad'], 'lens at 22 ft plus 0.5 ft protrusion plus 3 ft body = 25.5 ft rear, through a 25 ft wall');
  const margin = Scene.normalizeSceneState({ ...base, room: { ...base.room, depth: 26, clearance: 1 } });
  assert.deepEqual(kinds(margin), ['body-depth-clearance:warn']);
  assert.equal(Scene.assessInstallation(margin).tone, 'warn');
  const lowCeiling = Scene.normalizeSceneState({ ...base, screen: { width: 20, aspect: 1.777778, bottom: 0 }, room: { ...base.room, height: 8 }, projectors: [{ ...base.projectors[0], position: { ...base.projectors[0].position, lensHeight: 7.5 } }] });
  assert.ok(kinds(lowCeiling).includes('body-height:bad'));
  const floor = Scene.normalizeSceneState({ ...base, projectors: [{ ...base.projectors[0], position: { ...base.projectors[0].position, lensHeight: 0.5 } }] });
  assert.ok(kinds(floor).includes('body-floor:bad'));
  const side = Scene.applyIntent(base, { type: 'set-projector-x', value: 19.5 });
  assert.ok(kinds(side).includes('body-width:bad'));
  const noBody = Scene.normalizeSceneState({ ...tightDepth, projectors: [{ ...tightDepth.projectors[0], body: undefined }] });
  assert.deepEqual(kinds(noBody), [], 'without body data the lens position alone is inside the room');
});

test('combined up-and-sideways shift follows the maker rule shape and its evidence tone', () => {
  // 22 ft on a 20 ft basis: image 20 × 12.5; screen centre 9.625 ft; lens at 6 ft → +29% up. x = −3 ft aims 15% to the right.
  const sony = { up: 50, down: 50, left: 18, right: 18, combined: { shape: 'linear', basis: 'maker_formula' } };
  const scene = Scene.applyIntent(auditScene({ dist: 22, shift: sony }), { type: 'set-projector-x', value: -3 });
  const geometry = Scene.calculateProjectorGeometry(scene);
  near(geometry.image.shiftPercent, 29, 1e-4);
  near(geometry.image.horizontalShiftPercent, 15, 1e-6);
  assert.equal(geometry.shift.vertical.exceeded, false);
  assert.equal(geometry.shift.horizontal.exceeded, false);
  near(geometry.shift.combined.use, 29 / 50 + 15 / 18, 1e-5);
  assert.equal(geometry.shift.combined.exceeded, true);
  assert.equal(geometry.shift.combined.tone, 'bad');
  const verdict = Scene.assessInstallation(scene);
  assert.equal(verdict.tone, 'bad');
  assert.equal(verdict.label, 'Needs a fix · the lens can’t shift the picture that far up and to the right at the same time');
  const assumed = Scene.applyIntent(auditScene({ dist: 22, shift: { ...sony, combined: { shape: 'ellipse', basis: 'assumed' } } }), { type: 'set-projector-x', value: -3 });
  const oval = Scene.calculateProjectorGeometry(assumed).shift.combined;
  near(oval.use, Math.hypot(29 / 50, 15 / 18), 1e-5);
  assert.equal(oval.exceeded, true);
  assert.equal(oval.tone, 'warn');
  const softVerdict = Scene.assessInstallation(assumed);
  assert.equal(softVerdict.tone, 'warn');
  assert.match(softVerdict.issues.find(issue => issue.kind === 'shift-combined').label, /may not shift the picture that far up and to the right at the same time — check the maker’s shift diagram/);
  const inside = Scene.applyIntent(auditScene({ dist: 22, shift: { ...sony, combined: { shape: 'ellipse', basis: 'assumed' } } }), { type: 'set-projector-x', value: -2 });
  assert.equal(Scene.calculateProjectorGeometry(inside).shift.combined.exceeded, false);
  assert.ok(!Scene.assessInstallation(inside).issues.some(issue => issue.kind === 'shift-combined'));
});

test('combined shift needs both limits and defers to a single-axis failure', () => {
  const noSideways = Scene.applyIntent(auditScene({ dist: 22, shift: { up: 50, down: 50, combined: 'linear.maker_formula' } }), { type: 'set-projector-x', value: -3 });
  const partial = Scene.calculateProjectorGeometry(noSideways).shift.combined;
  assert.equal(partial.exceeded, undefined);
  assert.equal(partial.shape, 'linear');
  assert.ok(!Scene.assessInstallation(noSideways).issues.some(issue => issue.kind === 'shift-combined'));
  const tooHigh = Scene.applyIntent(auditScene({ dist: 22, shift: { up: 10, down: 50, left: 18, right: 18, combined: 'linear.maker_formula' } }), { type: 'set-projector-x', value: -3 });
  const issues = Scene.assessInstallation(tooHigh).issues;
  assert.ok(issues.some(issue => issue.kind === 'shift-vertical'));
  assert.ok(!issues.some(issue => issue.kind === 'shift-combined'));
  assert.equal(Scene.calculateProjectorGeometry(auditScene({ dist: 22, shift: { up: 50, down: 50, left: 18, right: 18 } })).shift.combined.exceeded, undefined);
});

test('combined shift rules normalize from transfer strings and objects', () => {
  const asString = Scene.activeProjector(Scene.createSceneState({ shift: { up: 50, down: 50, left: 18, right: 18, combined: 'linear.maker_formula' } })).optical.shift.combined;
  assert.deepEqual(asString, { shape: 'linear', basis: 'maker_formula' });
  const bareShape = Scene.activeProjector(Scene.createSceneState({ shift: { up: 50, down: 50, combined: 'ellipse' } })).optical.shift.combined;
  assert.deepEqual(bareShape, { shape: 'ellipse', basis: 'assumed' });
  const unknown = Scene.activeProjector(Scene.createSceneState({ shift: { up: 50, down: 50, combined: { shape: 'square', basis: 'maker_formula' } } })).optical.shift.combined;
  assert.equal(unknown, undefined);
  const roundTrip = Scene.normalizeSceneState(JSON.parse(JSON.stringify(Scene.createSceneState({ shift: { up: 50, down: 50, left: 18, right: 18, combined: { shape: 'ellipse', basis: 'maker_note' } } }))));
  assert.deepEqual(Scene.activeProjector(roundTrip).optical.shift.combined, { shape: 'ellipse', basis: 'maker_note' });
});

test('catalog combined shift rules exist for every profile with maker shift limits and reproduce Sony’s coefficients', () => {
  const catalog = require('./data/throwline-pilot-catalog.v1.json');
  catalog.opticalProfiles.forEach(profile => {
    if (!Number.isFinite(profile.lens_shift_vertical_percent_max)) return;
    const rule = profile.lens_shift_combined_rule;
    assert.ok(rule && ['linear', 'ellipse'].includes(rule.shape) && ['maker_formula', 'maker_note', 'assumed'].includes(rule.basis), `${profile.optical_profile_id} needs a combined shift rule`);
    assert.deepEqual(Scene.activeProjector(Scene.createSceneState({ shift: { up: profile.lens_shift_vertical_percent_max, down: -profile.lens_shift_vertical_percent_min, combined: rule } })).optical.shift.combined, { shape: rule.shape, basis: rule.basis });
  });
  // Sony's published slope is the ratio of the two maximums, which is exactly the straight-line (diamond) rule.
  const z8008 = catalog.opticalProfiles.find(profile => profile.lens_id === 'LNS-010');
  near(z8008.lens_shift_vertical_percent_max / z8008.lens_shift_horizontal_percent_max, 2.778, 1e-3);
  const z8014 = catalog.opticalProfiles.find(profile => profile.lens_id === 'LNS-011');
  near(z8014.lens_shift_vertical_percent_max / z8014.lens_shift_horizontal_percent_max, 2.581, 1e-3);
  assert.equal(z8008.lens_shift_combined_rule.basis, 'maker_formula');
  assert.equal(catalog.opticalProfiles.find(profile => profile.lens_id === 'LNS-008').lens_shift_combined_rule.basis, 'maker_note');
  assert.equal(catalog.opticalProfiles.find(profile => profile.lens_id === 'LNS-004').lens_shift_combined_rule.basis, 'assumed');
});

test('the field-verification rule is one shared list: driving edits drop the stamp, other edits keep it', () => {
  const stamped = Scene.stampFieldVerification(manualScene(), { measuredDistance: 22, measuredWidth: 20, verifiedBy: 'Dave' });
  ['set-distance', 'set-lens-height', 'set-screen-width', 'set-screen-bottom', 'set-screen-aspect', 'set-projector-x', 'set-body', 'clear-body'].forEach(type => {
    assert.ok(Scene.invalidatesFieldVerification(type), `${type} is a driving edit`);
  });
  const moved = Scene.applyIntent(stamped, { type: 'set-lens-height', value: 7 });
  assert.equal(Scene.activeProjector(moved).provenance.mode, 'manual');
  assert.equal(Scene.activeProjector(moved).provenance.reason, Scene.FIELD_VERIFICATION.reason);
  assert.match(Scene.FIELD_VERIFICATION.reason, /measure again/);
  [{ type: 'set-tolerance', value: 8 }, { type: 'set-room', key: 'depth', value: 60 }, { type: 'toggle-overlay', key: 'grid' }, { type: 'set-camera', camera: 'side' }, { type: 'add-obstacle' }].forEach(intent => {
    assert.ok(!Scene.invalidatesFieldVerification(intent.type), `${intent.type} is not a driving edit`);
    assert.equal(Scene.activeProjector(Scene.applyIntent(stamped, intent)).provenance.mode, 'field_verified', `${intent.type} keeps the stamp`);
  });
});

test('link lengths convert to feet by their unit marker', () => {
  assert.equal(Scene.lengthToFeet(22, 'ft'), 22);
  assert.equal(Scene.lengthToFeet(22), 22);
  near(Scene.lengthToFeet(6.7056, 'm'), 22, 1e-9);
  assert.equal(Scene.lengthToFeet(264, 'in'), 22);
  assert.equal(Scene.lengthToFeet(22, 'furlongs'), 22);
  assert.ok(Number.isNaN(Scene.lengthToFeet('', 'm')));
  near(Scene.LENGTH_UNITS.m, 3.280839895, 1e-9);
});

test('a scene turns back into a Stage 3D link that carries the unit, catalog identity, shift, body, room, and stamp', () => {
  const verified = Scene.createSceneState({ w: 20, bottom: 4, ar: 1.8962963, basisW: 20, rasterAr: 1.8962963, lh: 6, dist: 50, x: -2, targetX: 0.5, wide: 2, tele: 3.41, mode: 'verified_image_width', allowed: true, label: 'PT-RQ50K + ET-D3QT500', catalog: { projector: 'PRJ-001', lens: 'LNS-004', profile: 'OPT-002' }, shift: { up: 45, down: 45, left: 16, right: 16, combined: 'ellipse.assumed' }, tolerance: 7, room: { clearance: 1.5, depth: 60 } });
  const params = Scene.transferParamsFor(verified);
  assert.equal(params.u, 'ft');
  assert.deepEqual([params.mode, params.projector, params.lens, params.profile], ['verified_image_width', 'PRJ-001', 'LNS-004', 'OPT-002']);
  assert.deepEqual([params.w, params.bottom, params.dist, params.lh, params.px, params.tx, params.tolPct, params.clr, params.rd], ['20', '4', '50', '6', '-2', '0.5', '7', '1.5', '60']);
  assert.deepEqual([params.su, params.sl, params.sc], ['45', '16', 'ellipse.assumed']);
  assert.equal(params.min, undefined, 'catalog scenes re-resolve the maker ratio instead of carrying numbers');
  assert.equal(params.bw, undefined, 'catalog bodies come back from the ids');
  assert.equal(Scene.activeProjector(verified).provenance.catalog.profile, 'OPT-002');
  const manual = Scene.applyIntent(Scene.createSceneState({ w: 20, bottom: 4, ar: 16 / 9, basisW: 20, rasterAr: 1.6, lh: 6, dist: 22, wide: 0.978, tele: 1.32, mode: 'manual', allowed: true, body: { width: 2, height: 1, depth: 3, lensProtrusion: 0.5, source: 'manual' } }), { type: 'set-distance', value: 24 });
  const manualParams = Scene.transferParamsFor(manual);
  assert.deepEqual([manualParams.mode, manualParams.min, manualParams.max, manualParams.dist, manualParams.bw, manualParams.bd, manualParams.lp], ['manual', '0.978', '1.32', '24', '2', '3', '0.5']);
  assert.equal(manualParams.projector, undefined);
  const stamped = Scene.stampFieldVerification(manual, { measuredDistance: 12, measuredWidth: 10, verifiedBy: 'Dave' });
  const stampParams = Scene.transferParamsFor(stamped);
  assert.deepEqual([stampParams.mode, stampParams.ratio, stampParams.md, stampParams.mw, stampParams.vb], ['field_verified', '1.2', '12', '10', 'Dave']);
  assert.ok(Number.isFinite(Date.parse(stampParams.stamp)));
  const restored = Scene.createSceneState({ w: Number(stampParams.w), bottom: Number(stampParams.bottom), ar: Number(stampParams.ar), basisW: Number(stampParams.basisW), rasterAr: Number(stampParams.rasterAr), lh: Number(stampParams.lh), dist: Number(stampParams.dist), wide: Number(stampParams.ratio), tele: Number(stampParams.ratio), mode: stampParams.mode, allowed: true, verification: { ratio: Number(stampParams.ratio), measuredDistance: Number(stampParams.md), measuredWidth: Number(stampParams.mw), verifiedBy: stampParams.vb, verifiedAt: stampParams.stamp } });
  assert.equal(Scene.calculateProjectorGeometry(restored).envelope.wideDistance, Scene.calculateProjectorGeometry(stamped).envelope.wideDistance);
  assert.equal(Scene.activeProjector(Scene.createSceneState({ catalog: { projector: '', lens: 'LNS-004' } })).provenance.catalog, undefined);
});

test('blend layout reports exact per-unit coverage, adjacent overlap, and configured adequacy', () => {
  let scene = auditScene({ dist: 22, rasterAr: 16 / 9 });
  scene = Scene.applyIntent(scene, { type: 'add-projector' });
  scene = Scene.applyIntent(scene, { type: 'arrange-projectors', mode: 'blend' });
  let layout = Scene.calculateMultiProjectorLayout(scene);
  assert.equal(layout.mode, 'blend');
  assert.equal(layout.calculated, true);
  assert.equal(layout.units.length, 2);
  layout.units.forEach(unit => near(unit.screenCoverage.percent, 82.5, 1e-9));
  near(layout.coverage.percent, 100, 1e-9);
  near(layout.overlapRegions[0].width, 13, 1e-9);
  near(layout.overlapRegions[0].overlapPercent, 65, 1e-9);
  assert.equal(layout.overlapRegions[0].adequacy.status, 'unconfigured');
  assert.ok(layout.warnings.some(warning => warning.kind === 'blend-unconfigured'));
  assert.equal(layout.brightness.calculated, false);
  assert.match(layout.brightness.reason, /measure aligned output on site/i);

  scene = Scene.applyIntent(scene, { type: 'set-layout-config', layout: 'blend', key: 'minimumOverlapPercent', value: 60 });
  scene = Scene.applyIntent(scene, { type: 'set-layout-config', layout: 'blend', key: 'maximumOverlapPercent', value: 70 });
  scene = Scene.applyIntent(scene, { type: 'arrange-projectors', mode: 'blend' });
  assert.deepEqual(scene.layoutConfig.blend, { minimumOverlapPercent: 60, maximumOverlapPercent: 70 });
  layout = Scene.calculateMultiProjectorLayout(scene);
  assert.equal(layout.overlapRegions[0].adequacy.status, 'adequate');
  assert.equal(layout.overlapRegions[0].adequacy.tone, 'go');
  assert.equal(layout.tone, 'go');
  scene = Scene.applyIntent(scene, { type: 'set-layout-config', layout: 'blend', key: 'maximumOverlapPercent', value: null });
  assert.deepEqual(scene.layoutConfig.blend, { minimumOverlapPercent: 60, maximumOverlapPercent: undefined });
  assert.equal(Scene.calculateMultiProjectorLayout(scene).overlapRegions[0].adequacy.status, 'unconfigured');
});

test('blend calculation detects gaps and never treats incomplete optical data as coverage', () => {
  const base = auditScene({ dist: 22, rasterAr: 16 / 9 });
  const first = Scene.activeProjector(base);
  const scene = Scene.normalizeSceneState({
    ...base,
    layoutMode: 'blend',
    projectors: [
      { ...first, id: 'left', label: 'Left', position: { ...first.position, targetX: -12 } },
      { ...first, id: 'right', label: 'Right', position: { ...first.position, targetX: 12 } },
      { ...first, id: 'blocked', label: 'Blocked', allowed: false, provenance: { mode: 'partial' } }
    ]
  });
  const layout = Scene.calculateMultiProjectorLayout(scene);
  assert.equal(layout.calculated, false);
  assert.ok(layout.warnings.some(warning => warning.kind === 'unit-blocked' && warning.projectorId === 'blocked'));
  assert.ok(layout.warnings.some(warning => warning.kind === 'blend-missing'));
  assert.equal(layout.tone, 'bad');
  assert.ok(layout.coverage.percent < 100);
});

test('stack layout reports picture mismatch against explicit alignment tolerances', () => {
  let scene = auditScene({ dist: 22, rasterAr: 16 / 9 });
  scene = Scene.applyIntent(scene, { type: 'add-projector' });
  scene = Scene.applyIntent(scene, { type: 'arrange-projectors', mode: 'stack' });
  let layout = Scene.calculateMultiProjectorLayout(scene);
  assert.equal(layout.tone, 'go');
  near(layout.mismatch.imageWidthPercent, 0);
  near(layout.mismatch.centerX, 0);
  const second = scene.projectors[1];
  scene = Scene.normalizeSceneState({ ...scene, layoutMode: 'stack', projectors: [scene.projectors[0], { ...second, position: { ...second.position, distance: 18 } }] });
  layout = Scene.calculateMultiProjectorLayout(scene);
  assert.ok(layout.mismatch.imageWidthPercent > 4);
  assert.ok(layout.warnings.some(warning => warning.kind === 'stack-size-mismatch'));
  assert.equal(layout.tone, 'bad');
});

test('multi-projector layouts cannot pass while an individual unit is outside its lens placement', () => {
  let scene = auditScene({ dist: 40, wide: 1, tele: 1, rasterAr: 16 / 9 });
  scene = Scene.applyIntent(scene, { type: 'add-projector' });
  scene = Scene.applyIntent(scene, { type: 'arrange-projectors', mode: 'stack' });
  const stack = Scene.calculateMultiProjectorLayout(scene);
  assert.equal(stack.coverage.percent, 100);
  assert.equal(stack.tone, 'bad');
  assert.equal(stack.warnings.filter(warning => warning.kind === 'unit-placement-overshoot').length, 2);
  stack.units.forEach(unit => assert.equal(unit.placement.tone, 'bad'));
});

test('commissioning records capture planned versus measured geometry with verifier evidence', () => {
  const scene = Scene.stampCommissioningRecord(auditScene({ dist: 22, rasterAr: 16 / 9 }), {
    measured: { throwDistance: 22.25, imageWidth: 20.1, lensHeight: 6.125, horizontalOffset: 0.25, targetOffset: -0.25 },
    notes: { shift: 'Centred after lens shift reset.', focus: 'Checked centre and corners.', alignment: 'Grid converged.' },
    verifiedBy: 'Dave',
    verifiedAt: '2026-09-23T12:00:00.000Z'
  });
  const record = Scene.commissioningRecordFor(scene);
  assert.equal(record.schemaVersion, 1);
  assert.equal(record.status, 'current');
  assert.deepEqual(record.planned, { throwDistance: 22, imageWidth: 20, lensHeight: 6, horizontalOffset: 0, targetOffset: 0 });
  near(record.delta.throwDistance, 0.25);
  near(record.delta.imageWidth, 0.1);
  assert.equal(record.notes.focus, 'Checked centre and corners.');
  assert.equal(record.verifiedBy, 'Dave');
  assert.equal(record.verifiedAt, '2026-09-23T12:00:00.000Z');
  assert.ok(Scene.COMMISSIONING_FIELDS.every(field => record.validity[field].status === 'current'));
  assert.deepEqual(Scene.commissioningRecordFor(Scene.normalizeSceneState(JSON.parse(JSON.stringify(scene)))), record, 'commissioning survives a schema-v1 JSON round trip');
});

test('commissioning invalidation is selective and non-geometric edits preserve evidence', () => {
  let scene = Scene.stampCommissioningRecord(auditScene({ dist: 22, rasterAr: 16 / 9 }), {
    measured: { throwDistance: 22, imageWidth: 20, lensHeight: 6, horizontalOffset: 0, targetOffset: 0 },
    verifiedBy: 'Dave', verifiedAt: '2026-09-23T12:00:00.000Z'
  });
  scene = Scene.applyIntent(scene, { type: 'set-room', key: 'depth', value: 60 });
  assert.equal(Scene.commissioningRecordFor(scene).status, 'current');
  scene = Scene.applyIntent(scene, { type: 'set-distance', value: 22 });
  assert.equal(Scene.commissioningRecordFor(scene).status, 'current', 're-entering the planned value does not stale evidence');
  scene = Scene.applyIntent(scene, { type: 'set-lens-height', value: 7 });
  let record = Scene.commissioningRecordFor(scene);
  assert.equal(record.status, 'partially_stale');
  assert.equal(record.validity.lensHeight.status, 'stale');
  assert.equal(record.validity.shift.status, 'stale');
  assert.equal(record.validity.alignment.status, 'stale');
  assert.equal(record.validity.throwDistance.status, 'current');
  assert.equal(record.validity.imageWidth.status, 'current');
  assert.equal(record.validity.focus.status, 'current');
  scene = Scene.applyIntent(scene, { type: 'set-distance', value: 24 });
  record = Scene.commissioningRecordFor(scene);
  assert.equal(record.validity.throwDistance.status, 'stale');
  assert.equal(record.validity.imageWidth.status, 'stale');
  assert.equal(record.validity.focus.status, 'stale');
  assert.equal(record.validity.horizontalOffset.status, 'current');
  assert.equal(record.validity.targetOffset.status, 'current');
});

test('new commissioning records supersede old evidence while schema-v1 scenes still import', () => {
  const legacy = Scene.normalizeSceneState({ schemaVersion: 1, screen: { width: 12 }, projectors: [{ id: 'legacy-unit' }] });
  assert.equal(legacy.schemaVersion, 2);
  assert.deepEqual(legacy.projectors[0].commissioningRecords, []);
  const unverifiedImport = Scene.normalizeSceneState({ projectors: [{ commissioningRecords: [{ planned: {}, measured: {}, verifiedBy: '', verifiedAt: 'not-a-date' }] }] });
  assert.deepEqual(unverifiedImport.projectors[0].commissioningRecords, [], 'imports never invent missing commissioning evidence');
  let scene = auditScene({ dist: 22, rasterAr: 16 / 9 });
  const measurements = { throwDistance: 22, imageWidth: 20, lensHeight: 6, horizontalOffset: 0, targetOffset: 0 };
  scene = Scene.stampCommissioningRecord(scene, { measured: measurements, verifiedBy: 'Dave', verifiedAt: '2026-09-23T12:00:00.000Z' });
  scene = Scene.stampCommissioningRecord(scene, { measured: measurements, verifiedBy: 'Alex', verifiedAt: '2026-09-23T13:00:00.000Z' });
  const records = Scene.activeProjector(scene).commissioningRecords;
  assert.equal(records.length, 2);
  assert.equal(records[0].status, 'superseded');
  assert.equal(records[0].supersededAt, '2026-09-23T13:00:00.000Z');
  assert.equal(records[1].status, 'current');
  assert.equal(Scene.commissioningRecordFor(scene).verifiedBy, 'Alex');
  const duplicated = Scene.applyIntent(scene, { type: 'add-projector' });
  assert.deepEqual(Scene.activeProjector(duplicated).commissioningRecords, [], 'a copied unit needs its own commissioning record');
  assert.throws(() => Scene.stampCommissioningRecord(scene, { measured: measurements, verifiedBy: '' }), /Name the person/);
});

test('named scenario snapshots compare state and provide bounded undo and redo', () => {
  const base = auditScene({ dist: 22 });
  const wider = Scene.applyIntent(base, { type: 'set-screen-width', value: 24 });
  const first = Scene.createScenarioSnapshot(base, 'Original', { id: 'original', createdAt: '2026-09-23T12:00:00.000Z' });
  const second = Scene.createScenarioSnapshot(wider, 'Wider screen', { id: 'wider', createdAt: '2026-09-23T12:01:00.000Z' });
  const comparison = Scene.compareScenarioSnapshots(first, second);
  assert.equal(comparison.hasChanges, true);
  assert.ok(comparison.changes.some(change => change.path === 'screen.width' && change.before === 20 && change.after === 24));
  assert.deepEqual(comparison.changedProjectorIds, ['projector-a']);
  assert.equal(Scene.compareScenarioSnapshots(first, first).hasChanges, false);

  let history = Scene.createScenarioHistory(base, { name: 'Original', id: 'original', createdAt: '2026-09-23T12:00:00.000Z', limit: 2 });
  history = Scene.commitScenario(history, wider, 'Wider screen', { id: 'wider', createdAt: '2026-09-23T12:01:00.000Z' });
  history = Scene.commitScenario(history, Scene.applyIntent(wider, { type: 'set-screen-bottom', value: 6 }), 'Raised screen', { id: 'raised', createdAt: '2026-09-23T12:02:00.000Z' });
  assert.equal(history.past.length, 2);
  history = Scene.undoScenario(history);
  assert.equal(history.present.name, 'Wider screen');
  assert.equal(history.future[0].name, 'Raised screen');
  history = Scene.redoScenario(history);
  assert.equal(history.present.name, 'Raised screen');
  assert.equal(history.future.length, 0);
});

// Show Rig fixtures. Numbers are synthetic lane records. Ratios are cited from maker spec sheets,
// not copied out of a venue page.
// ET-DLE170: Panasonic spec p.1, WUXGA 1.71–2.41:1 and WXGA 1.80–2.54:1.
// https://eu.connect.panasonic.com/sites/default/files/media/document/2025-03/et-dle170_spec_en.pdf
// ET-DLE085: Panasonic PT-RZ970 spec p.8 (16:10), 0.782–0.977:1.
// https://eu.connect.panasonic.com/sites/default/files/media/document/2024-04/PT-RZ970G_STE_04%28sec%29_0.pdf
// PT-RZ970 light output on that spec's p.2 is 9,400 lm (ISO 21118). The 10,000 lm figure is the centre value.
// These fixtures do not carry lumens. Brightness stays out of scope.
const DLE170_SPEC = 'https://eu.connect.panasonic.com/sites/default/files/media/document/2025-03/et-dle170_spec_en.pdf';
const RZ970_SPEC = 'https://eu.connect.panasonic.com/sites/default/files/media/document/2024-04/PT-RZ970G_STE_04%28sec%29_0.pdf';
const PORTRAIT_D_HEIGHT_FT = (19 * 12 + 11) / 12;
const PORTRAIT_D_WIDTH_FT = (12 * 12 + 5) / 12;
const SHOW_RIG_ALIAS_PRESET = {
  dave: { A: 'P2', B: 'P4', C: 'P1', D: 'P3' },
  kylee: { A: 'P3', B: 'P2', C: 'P1', D: 'P4' },
  'scaler-asbuilt-3.1': { name: 'Scaler As-Built 3.1', lanes: { A: 'P1', B: 'P2', C: 'P3', D: 'P4' } }
};

test('portrait D uses the chip long axis and the WXGA ET-DLE170 band', () => {
  // Throw basis is the vertical size, 19 ft 11 in = 239/12 ft.
  // Nominal band is the WXGA ratio 1.80–2.54 times that basis (exact products, not rounded feet-and-inches).
  // The comfort band is the existing 5% interior: wide × 1.05 through tele × 0.95.
  // 35.85 ft is 35 ft 10.2 in and 50.5883… ft is 50 ft 7.06 in, the "about 35'10\"–50'7\"" reading.
  const wide = 1.8 * PORTRAIT_D_HEIGHT_FT;
  const tele = 2.54 * PORTRAIT_D_HEIGHT_FT;
  const comfortNear = wide * 1.05;
  const comfortFar = tele * 0.95;
  assert.equal(wide, 35.85);
  near(tele, 50.5883333333, 1e-9);
  near(comfortNear, 37.6425, 1e-9);
  const scene = Scene.createSceneState({
    w: PORTRAIT_D_WIDTH_FT,
    ar: PORTRAIT_D_WIDTH_FT / PORTRAIT_D_HEIGHT_FT,
    basisW: PORTRAIT_D_WIDTH_FT,
    rasterAr: PORTRAIT_D_WIDTH_FT / PORTRAIT_D_HEIGHT_FT,
    wide: 1.8,
    tele: 2.54,
    orientation: 'portrait-right',
    chipClass: 'WXGA',
    lane: 'D',
    dist: 38.5,
    mode: 'manual',
    allowed: true,
    source: DLE170_SPEC
  });
  const geometry = Scene.calculateProjectorGeometry(scene);
  near(geometry.envelope.throwBasis, PORTRAIT_D_HEIGHT_FT);
  near(geometry.envelope.wideDistance, wide);
  near(geometry.envelope.teleDistance, tele);
  near(geometry.envelope.safeLow, comfortNear);
  near(geometry.envelope.safeHigh, comfortFar);
  [38, 39].forEach(feet => {
    assert.ok(feet >= wide && feet <= tele, `${feet} ft is outside the nominal band`);
    assert.ok(feet >= comfortNear && feet <= comfortFar, `${feet} ft is outside the 5% comfort band`);
  });
  const at = Scene.calculateProjectorGeometry(Scene.applyIntent(scene, { type: 'set-distance', value: 38.5 }));
  assert.equal(at.placement.kind, 'safe');
});

test('ET-DLE170 on a PT-DW830 uses the WXGA range, and a single-ratio lens is unchanged', () => {
  // Lanes A and D are WXGA PT-DW830 bodies. The older list's 1.71–2.41 (shown as 1.710–2.410) stays the WUXGA entry.
  const wxga = Scene.ratioForChipClass({ model: 'ET-DLE170', min: 1.71, max: 2.41 }, 'PT-DW830');
  assert.equal(Scene.chipClassForProjector('PT-DW830'), 'WXGA');
  assert.deepEqual([wxga.min, wxga.max, wxga.chipClass], [1.8, 2.54, 'WXGA']);
  const wuxga = Scene.ratioForChipClass({ model: 'ET-DLE170', min: 1.71, max: 2.41 }, 'WUXGA');
  assert.deepEqual([wuxga.min, wuxga.max], [1.71, 2.41]);
  const single = Scene.ratioForChipClass({ model: 'ET-DLE105', min: 0.978, max: 1.32 }, 'WXGA');
  assert.equal(single.ranged, false);
  assert.deepEqual([single.min, single.max], [0.978, 1.32]);
  const dle085 = Scene.ratioForChipClass({ model: 'ET-DLE085' }, 'PT-RZ970');
  assert.deepEqual([dle085.min, dle085.max, dle085.chipClass], [0.782, 0.977, 'WUXGA']);
  assert.equal(DLE170_SPEC.includes('et-dle170_spec_en.pdf'), true);
  assert.equal(RZ970_SPEC.includes('PT-RZ970'), true);
});

test('lane C with no placement zone does not raise Fix before you hang it', () => {
  const open = Scene.placementZoneVerdict({ lane: 'C', zoneSet: false, resultCount: 0 });
  assert.equal(open.stop, false);
  assert.equal(open.label, '');
  assert.equal(open.text, '');
  const set = Scene.placementZoneVerdict({ lane: 'C', zoneSet: true, resultCount: 0 });
  assert.equal(set.stop, true);
  assert.equal(set.label, 'Fix before you hang it');
});

test('a bare P-number and an unknown scheme are refused, and lane A shows each scheme by its display name', () => {
  assert.throws(() => Scene.parseAliasEntry('P3', SHOW_RIG_ALIAS_PRESET), /bare P-number/);
  assert.throws(() => Scene.parseAliasEntry({ label: 'P3' }, SHOW_RIG_ALIAS_PRESET), /no default scheme/);
  assert.throws(() => Scene.parseAliasEntry({ scheme: 'not-a-scheme', label: 'P3' }, SHOW_RIG_ALIAS_PRESET), /Unknown alias scheme/);
  const laneA = Scene.aliasesForLane('A', SHOW_RIG_ALIAS_PRESET);
  assert.deepEqual(laneA.map(item => [item.name, item.label]), [
    ['dave', 'P2'],
    ['kylee', 'P3'],
    ['Scaler As-Built 3.1', 'P1']
  ]);
  assert.equal(laneA.find(item => item.name === 'Scaler As-Built 3.1').scheme, 'scaler-asbuilt-3.1');
  assert.equal(Scene.SHOW_RIG_DEFAULTS.defaultAliasScheme, null);
});

test('editing a Verified value makes it Pending and says why', () => {
  const verified = { value: 38, status: 'Verified', source: 'tape', asOf: '2026-11-01T00:00:00.000Z', by: 'qa' };
  const edited = Scene.editVerifiedEvidence(verified, 39);
  assert.equal(edited.evidence.status, 'Pending');
  assert.equal(edited.evidence.value, 39);
  assert.match(edited.reason, /pending/i);
  assert.deepEqual(Scene.editVerifiedEvidence(null, ''), { evidence: Scene.blankEvidence(), reason: '' });
  let scene = Scene.normalizeSceneState({
    projectors: [{ id: 'lane-a', lane: 'A', allowed: true, optical: { min: 1, max: 2, basisWidth: 10, rasterAspect: 1.6 }, provenance: { mode: 'manual' }, position: { distance: 22 }, evidence: { throw: verified } }]
  });
  scene = Scene.applyIntent(scene, { type: 'set-distance', value: 24 });
  assert.equal(Scene.activeProjector(scene).evidence.throw.status, 'Pending');
  assert.match(Scene.activeProjector(scene).evidenceNotes.throw, /pending/i);
});

test('a saved v1 scene migrates to v2 with the same throw numbers', () => {
  const v1 = {
    schemaVersion: 1,
    tolerance: 5,
    screen: { width: 20, aspect: 1.6, bottom: 4 },
    projectors: [{
      id: 'projector-a',
      position: { distance: 22.8, lensHeight: 6, x: 0, targetX: 0 },
      optical: { min: 0.978, max: 1.32, basisWidth: 20, rasterAspect: 1.6 },
      allowed: true,
      provenance: { mode: 'manual' }
    }]
  };
  const before = Scene.calculateProjectorGeometry(v1);
  const migrated = Scene.normalizeSceneState(v1);
  assert.equal(migrated.schemaVersion, 2);
  assert.equal(migrated.projectors[0].orientation, 'landscape');
  assert.equal(migrated.projectors[0].lane, 'A');
  const after = Scene.calculateProjectorGeometry(migrated);
  assert.equal(after.envelope.wideDistance, before.envelope.wideDistance);
  assert.equal(after.envelope.teleDistance, before.envelope.teleDistance);
  assert.equal(after.image.width, before.image.width);
  assert.equal(after.placement.kind, before.placement.kind);
  const store = { 'throwline:stage-scene:v1': JSON.stringify(v1) };
  const loaded = Scene.loadStoredScene(key => store[key] || null);
  assert.equal(Scene.calculateProjectorGeometry(loaded).envelope.wideDistance, before.envelope.wideDistance);
  const link = Scene.createSceneState({ w: 20, ar: 1.6, basisW: 20, rasterAr: 1.6, wide: 0.978, tele: 1.32, dist: 22.8, mode: 'manual', allowed: true });
  assert.equal(Scene.calculateProjectorGeometry(link).envelope.wideDistance, before.envelope.wideDistance);
  assert.equal(Scene.transferParamsFor(link).ori, undefined);
});

test('fitted and candidate lenses stay side by side, and pending lanes are not auto-picked', () => {
  const fixture = Scene.SHOW_RIG_DEFAULTS.laneDFixture;
  assert.deepEqual([fixture.fitted, fixture.candidate, fixture.chipClass], ['ET-DLE170', 'ET-DLE150', 'WXGA']);
  const pending = (source) => ({ value: null, status: 'Pending', source, asOf: '2026-11-14T00:00:00.000Z', by: 'fixture' });
  const scene = Scene.normalizeSceneState({
    aliasSchemes: SHOW_RIG_ALIAS_PRESET,
    projectors: [
      { id: 'a', lane: 'A', chipClass: 'WXGA', projectorModel: 'PT-DW830', lens: { fitted: { model: 'ET-DLE170', chipClass: 'WXGA' } } },
      {
        id: 'b', lane: 'B', chipClass: 'WUXGA', projectorModel: 'PT-RZ970',
        // Fitted lens is Pending because ET-DLE080 and ET-DLE085 disagree. DLE080 stays a candidate.
        evidence: { lens: { value: 'ET-DLE085', status: 'Pending', source: `${RZ970_SPEC} p.8`, asOf: '2026-11-14T00:00:00.000Z', by: 'fixture' } },
        lens: { fitted: { model: 'ET-DLE085', chipClass: 'WUXGA' }, candidates: [{ model: 'ET-DLE080' }] }
      },
      {
        id: 'c', lane: 'C', chipClass: '4K',
        evidence: { model: pending('unsettled'), lens: pending('unsettled'), position: pending('unsettled'), throw: pending('unsettled'), shift: pending('unsettled'), orientation: pending('unsettled') }
      },
      {
        id: 'd', lane: 'D', chipClass: 'WXGA', orientation: 'portrait-right', projectorModel: 'PT-DW830',
        lens: { fitted: { model: fixture.fitted, chipClass: 'WXGA' }, candidates: [{ model: fixture.candidate, min: 1.3, max: 1.89 }] }
      }
    ]
  });
  assert.equal(scene.projectors[0].chipClass, 'WXGA');
  assert.equal(scene.projectors[1].evidence.lens.status, 'Pending');
  assert.equal(scene.projectors[1].lens.candidates[0].model, 'ET-DLE080');
  assert.ok(Scene.EVIDENCE_FIELDS.every(field => scene.projectors[2].evidence[field].status === 'Pending'));
  const compared = Scene.lensComparison(scene.projectors[3], { basis: PORTRAIT_D_HEIGHT_FT, tolerance: 5 });
  assert.deepEqual(compared.map(row => row.role), ['fitted', 'candidate']);
  assert.equal(compared.every(row => row.picked === false), true);
  assert.deepEqual([compared[0].ratio.min, compared[0].ratio.max], [1.8, 2.54]);
  assert.deepEqual([compared[1].model, compared[1].ratio.min, compared[1].ratio.max], ['ET-DLE150', 1.3, 1.89]);
  assert.notEqual(compared[0].band.wide, compared[1].band.wide);
});

test('portrait body extents swap width and height around the lens axis', () => {
  const landscape = Scene.bodyExtents({
    orientation: 'landscape',
    position: { x: 0, distance: 20, lensHeight: 8 },
    body: { width: 1.6, height: 0.66, depth: 1.7, lensProtrusion: 0.1 }
  });
  const portrait = Scene.bodyExtents({
    orientation: 'portrait-right',
    position: { x: 0, distance: 20, lensHeight: 8 },
    body: { width: 1.6, height: 0.66, depth: 1.7, lensProtrusion: 0.1 }
  });
  near(landscape.left, -0.8);
  near(landscape.top, 8 + 0.33);
  near(portrait.left, -0.33);
  near(portrait.right, 0.33);
  near(portrait.top, 8 + 0.8);
  near(portrait.bottom, 8 - 0.8);
  near(portrait.front, landscape.front);
  near(portrait.rear, landscape.rear);
});

test('formatUnitCaption uses the lane letter and names each P-number scheme', () => {
  const scene = Scene.createSceneState({
    w: 12.4166666667, ar: 12.4166666667 / 19.9166666667, lane: 'D', orientation: 'portrait-right'
  });
  const projector = Scene.activeProjector(scene);
  assert.equal(projector.lane, 'D');
  assert.match(projector.label, /Lane D/);
  const caption = Scene.formatUnitCaption(projector, Scene.SHOW_RIG_ALIAS_SCHEMES);
  assert.match(caption, /^Lane D/);
  assert.match(caption, /P3 \(Dave\)/);
  assert.match(caption, /P4 \(Kylee\)/);
  assert.match(caption, /P4 \(Scaler As-Built 3\.1\)/);
  assert.doesNotMatch(caption, /(?<!Lane )D\/P[0-9]/);
});
