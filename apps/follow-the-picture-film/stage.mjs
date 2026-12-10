import * as T from 'three';
import { buildPerformer, createGait } from './performer-hd.mjs';
import { createWallArt, deckTextures, velourGeometry, velour, hazeBeam, fixture, truss, roomEnvironment, wallEnvironment, upgradeRoom, worldPlanks, createBloom } from './scene-upgrade.mjs';
import { upgradeArena } from './arena-upgrade.mjs';
import { MeshoptSimplifier } from './vendor/meshopt-simplifier.mjs';
import { createRoomLayers } from './vendor/wst-visibility.mjs';
import { GLTFLoader } from './vendor/addons/loaders/GLTFLoader.js';
import { buildP240, buildVenue, defaultVenueProfile, deriveVenueGeometry, stageToWorld } from './vendor/fmp.mjs';

const params = new URLSearchParams(location.search);
const phone = params.get('crop') === 'phone';
// Output scale (logical layout stays 960x1000 / 720x662) and camera-feed scale.
const S = Number(params.get('scale') || 1);
const FS = Number(params.get('feedScale') || S);
const captions = params.get('captions') === '1';
// Profiling switches: ?off=bloom,wall,shadow
const off = new Set((params.get('off') || '').split(','));
const width = phone ? 720 : 960;
const height = phone ? 662 : 1000;
const aspect = width / height;
const duration = 18;
const film = document.querySelector('#film');
film.width = Math.round(width * S);
film.height = Math.round(height * S);
const grade = film.getContext('2d', { alpha: false });
grade.scale(film.width / width, film.height / height);
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
const feedWidth = Math.round((phone ? 1152 : 1600) * FS);
const feedHeight = Math.round((phone ? 720 : 1000) * FS);
const surfaceHeight = Math.max(film.height, feedHeight);
renderer.setSize(Math.max(feedWidth, film.width), surfaceHeight);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = !off.has('shadow');
renderer.shadowMap.type = T.PCFShadowMap;
const studioEnv = roomEnvironment(renderer);

const feedAspect = 1.6;
const feedTarget = new T.WebGLRenderTarget(feedWidth, feedHeight, { samples: 2, depthBuffer: true });
// While the programme feed only plays in a small window (FMP monitor, multiview), it is
// rendered at half resolution and upscaled into the plate; it is still oversampled there.
const feedLow = new T.WebGLRenderTarget(Math.round(feedWidth / 2), Math.round(feedHeight / 2), { samples: 2, depthBuffer: true });
const lowFeedAt = (time) => time > 1.75 && time < 8.4;
const feedPlate = document.createElement('canvas');
feedPlate.width = feedWidth;
feedPlate.height = feedHeight;
const plateContext = feedPlate.getContext('2d', { alpha: false });
const inspection = new GLTFLoader();
const [atemAsset, barcoAsset, roomAsset] = await Promise.all(
  ['atem', 'barco', 'wst-preview'].map(name => inspection.loadAsync(`./input/${name}.glb`)),
);
const venue = deriveVenueGeometry(defaultVenueProfile());
if (!venue.ok) throw new Error('The pinned FMP venue profile did not resolve');
const fmp = buildVenue(venue.geometry);
const mount = stageToWorld(venue.geometry.camera);
const position = new T.Vector3(mount.x, mount.y, mount.z);
const p240 = buildP240();
p240.root.position.copy(position);
const angle = (radians) => radians * (180 / Math.PI);

const ease = (x) => {
  const t = T.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const cue = (time, start, end) => ease((time - start) / (end - start));
const returnStart = 17.10;
const mix = T.MathUtils.lerp;
const rect = (x, y, w, h) => ({ x: x * width, y: y * height, w: w * width, h: h * height });
const all = rect(0, 0, 1, 1);
const interpolate = (a, b, n) => ({
  x: mix(a.x, b.x, n), y: mix(a.y, b.y, n),
  w: mix(a.w, b.w, n), h: mix(a.h, b.h, n),
});
const cam = (fov, ratio = aspect, far = 250) => new T.PerspectiveCamera(fov, ratio, .035, far);
const vec = (x, y, z) => new T.Vector3(x, y, z);
const look = (camera, view) => {
  camera.position.copy(view.position);
  camera.lookAt(view.target);
  camera.updateMatrixWorld();
};

function light(stage, ambient, entries) {
  stage.add(new T.HemisphereLight(ambient[0], ambient[1], ambient[2]));
  for (const [color, power, x, y, z] of entries) {
    const source = new T.DirectionalLight(color, power);
    source.position.set(x, y, z);
    stage.add(source);
  }
}

function scene(background, fog) {
  const result = new T.Scene();
  result.background = new T.Color(background);
  if (fog) result.fog = new T.FogExp2(background, fog);
  return result;
}

function textureFor(canvas) {
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const fmpStage = scene('#101625', .0075);
light(fmpStage, ['#c9dfef', '#282f45', .95], [
  ['#a1bcff', 1.55, -10, 20, -16],
  ['#c6e6ff', 1.55, 10, 14, 20],
  ['#ffad69', .85, 5, 6, -14],
]);
fmpStage.add(fmp.root, p240.root);
fmpStage.environment = studioEnv;
fmpStage.environmentIntensity = .12;
// Use the source venue as the set and replace its default color-bar show package for this film.
fmp.root.getObjectByName('show-package').visible = false;
// Amphitheatre rebuild: modelled seats, PBR tiers, aisles, roof girders, stage rig, IMAG feed.
const feedTexture = new T.CanvasTexture(feedPlate);
feedTexture.colorSpace = T.SRGBColorSpace;
const arenaInfo = upgradeArena(fmp.root, { feedTexture });
for (const [color, power, offset] of [
  ['#bddeff', 1.4, vec(-.48, .10, -.34)],
  ['#ffc28c', .82, vec(.26, .25, .30)],
]) {
  const key = new T.PointLight(color, power, 2.7, 2);
  key.position.copy(position).add(offset);
  fmpStage.add(key);
}

const trackingStage = scene('#151a2b');
light(trackingStage, ['#f3e5db', '#526483', 1.1], [
  ['#ffe8d5', 2.4, -3, 6, 9],
  ['#9ebfff', .85, 4, 5, -4],
]);
const wallArt = createWallArt();
wallArt.draw(0, duration);
const wallCanvas = wallArt.canvas;
const wallTexture = textureFor(wallCanvas);
const board = new T.Group();
const backing = new T.Mesh(new T.BoxGeometry(5.0, 2.70, .15),
  new T.MeshStandardMaterial({ color: '#0d0f14', metalness: .55, roughness: .42 }));
const graphic = new T.Mesh(new T.PlaneGeometry(4.9, 2.59),
  new T.MeshBasicMaterial({ map: wallTexture, toneMapped: false }));
graphic.position.z = .082;
// Black-face edge trim and a ground-stack base under the wall.
const trimMaterial = new T.MeshStandardMaterial({ color: '#1a1c22', metalness: .8, roughness: .3 });
for (const [w, h, x, y] of [[5.06, .05, 0, 1.33], [5.06, .05, 0, -1.33], [.05, 2.7, 2.51, 0], [.05, 2.7, -2.51, 0]]) {
  const trim = new T.Mesh(new T.BoxGeometry(w, h, .17), trimMaterial);
  trim.position.set(x, y, .01);
  board.add(trim);
}
const base = new T.Mesh(new T.BoxGeometry(5.2, .1, .9), trimMaterial);
base.position.set(0, -1.63, 0);
board.add(backing, graphic, base);
board.position.set(.29, 1.66, -6.7);
// Light spill from the wall onto the deck and the presenter.
const spill = new T.RectAreaLight('#7f8de0', .7, 4.9, 2.59);
spill.position.set(0, 0, .1);
spill.lookAt(0, -.4, 5);
board.add(spill);
const performer = buildPerformer();
const deckEnv = wallEnvironment(renderer, wallTexture, vec(.29, 1.66, -6.6), [4.9, 2.59]);
const deck = new T.Mesh(new T.BoxGeometry(34, .18, 18), new T.MeshStandardMaterial({
  color: '#0a0b0e', roughness: .3, metalness: .05, envMap: deckEnv, envMapIntensity: .24, ...deckTextures(),
}));
deck.receiveShadow = true;
deck.position.set(0, -.105, -9);
const upstage = new T.Mesh(velourGeometry(34, 11, 46, .11), velour('#0e1018', '#4c5677'));
upstage.receiveShadow = true;
upstage.position.set(0, 4.75, -7.22);
const standMaterial = new T.MeshStandardMaterial({ color: '#242938', roughness: .66 });
for (const x of [-2.1, 2.1]) {
  const stand = new T.Mesh(new T.BoxGeometry(.12, .36, .42), standMaterial);
  stand.position.set(x, -1.50, 0);
  board.add(stand);
}
const shadowCanvas = document.createElement('canvas');
shadowCanvas.width = shadowCanvas.height = 128;
const shadowContext = shadowCanvas.getContext('2d');
const falloff = shadowContext.createRadialGradient(64, 64, 1, 64, 64, 63);
falloff.addColorStop(0, '#090c16d0');
falloff.addColorStop(1, '#090c1600');
shadowContext.fillStyle = falloff;
shadowContext.fillRect(0, 0, 128, 128);
const footShadow = new T.Mesh(new T.PlaneGeometry(.86, .63), new T.MeshBasicMaterial({
  map: textureFor(shadowCanvas), transparent: true, depthWrite: false,
}));
footShadow.rotation.x = -Math.PI / 2;
const spike = new T.Mesh(new T.PlaneGeometry(.21, .055), new T.MeshBasicMaterial({ color: '#d0a851' }));
spike.position.set(.8, -.01, -4.4);
spike.rotation.x = -Math.PI / 2;
trackingStage.add(board, deck, upstage, performer.root, footShadow, spike);
performer.root.traverse(o => { if (o.material?.isMeshStandardMaterial) { o.material.envMap = deckEnv; o.material.envMapIntensity = .25; } });
trackingStage.fog = new T.FogExp2('#151a2b', .007);
// Overhead truss, fixtures and haze beams behind and above the presenter.
trackingStage.add(truss(16, 6.2, -6.1));
for (const [x, tx, color, k] of [[-5.2, -2.6, '#b9c8ff', .9], [-2.0, -.6, '#ffd2a6', 1.1], [2.4, 1.4, '#ffd2a6', 1.1], [5.4, 3.2, '#b9c8ff', .9]]) {
  const origin = vec(x, 6.05, -5.95);
  const target = vec(tx, 0, -3.6);
  trackingStage.add(fixture(origin, target), hazeBeam(origin, target, 1.35, color, k * .55));
}
const presenterKey = new T.SpotLight('#ffe3c8', 120, 24, .32, .55, 2);
presenterKey.position.set(-3.2, 7.5, 3.5);
presenterKey.target.position.set(0, .9, -4.6);
presenterKey.castShadow = true;
presenterKey.shadow.mapSize.set(2048, 2048);
presenterKey.shadow.bias = -.0004;
presenterKey.shadow.camera.near = 3;
presenterKey.shadow.camera.far = 20;
const presenterRim = new T.SpotLight('#a9c4ff', 90, 20, .45, .6, 2);
presenterRim.position.set(3.5, 5.5, -6.2);
presenterRim.target.position.set(0, 1.1, -4.6);
trackingStage.add(presenterKey, presenterKey.target, presenterRim, presenterRim.target);
footShadow.material.opacity = .6;

function performerPath(time) {
  const phase = time / duration * Math.PI * 2 - .66;
  return {
    x: 2.29 * Math.sin(phase),
    z: -4.65 + .60 * Math.cos(phase),
    heading: Math.atan2(2.29 * Math.cos(phase), -.60 * Math.sin(phase)),
  };
}
// Footfalls follow the path: a whole number of gait cycles per loop, feet planted.
const gait = createGait(performerPath, duration, { height: 1.80 });

function followPerformer(time) {
  const phase = time / duration * Math.PI * 2 - .66;
  const { x, z, heading } = performerPath(time);
  performer.update({
    position: { right: -x, upstage: -z, height: 0 },
    height: 1.80,
    facing: -heading,
    moving: true,
    stride: (time / duration * Math.PI * 6 - .56 * Math.sin(phase * 2)) / 2.2,
    time,
    gait,
  });
  footShadow.position.set(x, .006, z);
  const push = pushAt(time);
  return vec(x + mix(.40, .10, push) * Math.cos(phase), mix(1.08, 1.33, push), z);
}

// Push-in: the PTZ eases from its full-figure framing to a medium close-up around the loop
// seam (as the feed returns at 17.1 s), holds while the feed is full frame, then eases back
// out while it shrinks into the FMP monitor. Smoothstep ends keep the seam continuous.
function pushAt(time) {
  const u = time >= 16 ? time - duration : time;
  return cue(u, -.9, .2) * (1 - cue(u, 1.0, 2.6));
}
// Lens model for depth of field: a broadcast box lens, so a ~0.18 m entrance pupil at full
// push. Sub-frames sample the aperture disk; focus stays on the presenter's chest.
let lensSample = [0, 0];
const ptzRight = new T.Vector3();
const ptzUp = new T.Vector3();
function aimPtz(time, aim) {
  const push = pushAt(time);
  ptz.fov = 4.55 * Math.pow(1.8 / 4.55, push);
  ptz.updateProjectionMatrix();
  look(ptz, { position, target: aim });
  const radius = .09 * push;
  if (radius > 0) {
    const focus = aim.distanceTo(position);
    ptzRight.setFromMatrixColumn(ptz.matrixWorld, 0);
    ptzUp.setFromMatrixColumn(ptz.matrixWorld, 1);
    const dx = lensSample[0] * radius;
    const dy = lensSample[1] * radius;
    ptz.position.addScaledVector(ptzRight, dx).addScaledVector(ptzUp, dy);
    ptz.updateMatrixWorld();
    const e = ptz.projectionMatrix.elements;
    e[8] = -e[0] * dx / focus;
    e[9] = -e[5] * dy / focus;
    ptz.projectionMatrixInverse.copy(ptz.projectionMatrix).invert();
  }
}
const ptz = cam(12, feedAspect);
const fmpView = cam(39);
const widePlate = document.createElement('canvas');
widePlate.width = feedPlate.width;
widePlate.height = feedPlate.height;
const wideContext = widePlate.getContext('2d', { alpha: false });
let wideReady = false;
const feedView = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
feedView.position.z = 1;
function copyFeed(context) {
  renderer.setViewport(0, 0, feedWidth, feedHeight);
  renderer.render(feedQuad, feedView);
  context.drawImage(renderer.domElement, 0, surfaceHeight - feedHeight, feedWidth, feedHeight,
    0, 0, feedWidth, feedHeight);
}

const feedQuad = new T.Scene();
feedQuad.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map: feedTarget.texture })));

const freezeAt = 9.78;
let lastFeedTime = -1;
function renderCameraFeed(time) {
  if (!off.has('wall')) wallArt.draw(time, duration);
  wallTexture.needsUpdate = true;
  let aim = followPerformer(time);
  const direction = aim.clone().sub(position);
  p240.setPose(
    angle(Math.atan2(direction.x, -direction.z)),
    angle(Math.atan2(direction.y, Math.hypot(direction.x, direction.z))),
    venue.geometry.mountOrientation,
  );
  p240.root.visible = false;
  renderer.setRenderTarget(feedTarget);
  if (!wideReady) {
    // Capture the cached wide shot at a fixed film time so partial renders and spot
    // checks reproduce the matching frames of a full render, whatever frame comes first.
    const aim0 = followPerformer(0);
    wallArt.draw(0, duration);
    wallTexture.needsUpdate = true;
    // Put the t=0 programme feed on the IMAG screens before the wide shot is cached.
    const saved = lensSample;
    lensSample = [0, 0];
    aimPtz(0, aim0);
    renderer.render(trackingStage, ptz);
    renderer.setRenderTarget(null);
    copyFeed(plateContext);
    feedTexture.needsUpdate = true;
    lensSample = saved;
    lastFeedTime = -1;
    renderer.setRenderTarget(feedTarget);
    const wide = cam(29, feedAspect);
    wide.layers.enable(arenaInfo.roofLayer);
    look(wide, { position, target: vec(0, .88, -5) });
    fmpStage.add(board, performer.root);
    renderer.render(fmpStage, wide);
    trackingStage.add(board, performer.root);
    renderer.setRenderTarget(null);
    copyFeed(wideContext);
    wideReady = true;
    renderer.setRenderTarget(feedTarget);
    aim = followPerformer(time);
    if (!off.has('wall')) wallArt.draw(time, duration);
    wallTexture.needsUpdate = true;
  }
  // The programme feed is frozen on the WST screen between 9.78 s and the return. The frozen
  // picture is always the 9.78 s feed, so chunked or resumed renders match a full pass.
  let feedAt = time;
  if (time > freezeAt && time < returnStart) feedAt = lastFeedTime === freezeAt ? null : freezeAt;
  if (feedAt !== null) {
    if (feedAt !== time) {
      aim = followPerformer(feedAt);
      if (!off.has('wall')) wallArt.draw(feedAt, duration);
      wallTexture.needsUpdate = true;
    }
    const saved = lensSample;
    if (feedAt !== time) lensSample = [0, 0];
    const target = lowFeedAt(feedAt) ? feedLow : feedTarget;
    renderer.setRenderTarget(target);
    aimPtz(feedAt, aim);
    renderer.render(trackingStage, ptz);
    renderer.setRenderTarget(null);
    feedQuad.children[0].material.map = target.texture;
    copyFeed(plateContext);
    feedTexture.needsUpdate = true;
    lensSample = saved;
    lastFeedTime = feedAt;
    if (feedAt !== time) followPerformer(time);
  }
  renderer.setRenderTarget(null);
  p240.root.visible = true;
}

function prepareModel(source, span) {
  const bounds = new T.Box3().setFromObject(source);
  const center = bounds.getCenter(new T.Vector3());
  const size = bounds.getSize(new T.Vector3());
  source.position.sub(vec(center.x, bounds.min.y, center.z));
  const model = new T.Group();
  model.add(source);
  model.scale.setScalar(span / Math.max(size.x, size.z));
  return model;
}

function originalPart(root, id) {
  let found;
  root.traverse((part) => {
    if ((part.userData.name === id || part.name === id.replaceAll('.', '')) && !found) found = part;
  });
  if (!found) throw new Error(`Missing model part ${id}`);
  return found;
}

const switchStage = scene('#10151f', .035);
light(switchStage, ['#c7d8fa', '#30313a', 1.23], [
  ['#cedeff', 3.40, -4, 8, 6],
  ['#82a9ee', 2.67, 6, 3, -5],
  ['#e99a61', .82, -5, 3, -6],
]);
const atem = prepareModel(atemAsset.scene, 3.26);
switchStage.add(atem);
const take = originalPart(atem, 'atem.program.4');
const takeMaterials = [];
take.traverse((part) => {
  if (part.isMesh && part.material.color && !Array.isArray(part.material)) {
    part.material = part.material.clone();
    takeMaterials.push({ material: part.material, color: part.material.color.clone() });
  }
});
switchStage.environment = studioEnv;
switchStage.environmentIntensity = .18;
const desk = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshStandardMaterial({
  color: '#131820', metalness: .25, roughness: .5, ...deckTextures(),
}));
desk.rotation.x = -Math.PI / 2;
desk.position.y = -.014;
switchStage.add(desk);

const soft = document.createElement('canvas');
soft.width = soft.height = 256;
const softContext = soft.getContext('2d');
const shadow = softContext.createRadialGradient(128, 128, 28, 128, 128, 127);
shadow.addColorStop(0, '#090c12c4');
shadow.addColorStop(.68, '#090c1295');
shadow.addColorStop(1, '#090c1200');
softContext.fillStyle = shadow;
softContext.fillRect(0, 0, 256, 256);
const contact = new T.Mesh(new T.PlaneGeometry(5.7, 3.4), new T.MeshBasicMaterial({
  map: textureFor(soft), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
}));
contact.rotation.x = -Math.PI / 2;
contact.position.y = -.006;
switchStage.add(contact);
const switchView = cam(phone ? 43 : 45);

await MeshoptSimplifier.ready;
const seatLod = [];
function instanceRoomFurniture(room) {
  const batches = new Map();
  room.updateMatrixWorld(true);
  room.traverse(object => {
    if (!object.isMesh || Array.isArray(object.material) || object.material.transparent) return;
    for (let layer = object; layer; layer = layer.parent) if (!layer.visible) return;
    const key = `${object.geometry.uuid}:${object.material.uuid}`;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(object);
  });
  let instances = 0;
  for (const members of batches.values()) {
    if (members.length < 5) continue;
    const { geometry, material } = members[0];
    let presentation = geometry;
    const positions = geometry.getAttribute('position');
    if (members.length > 30 && geometry.index?.count > 480 && !positions.isInterleavedBufferAttribute) {
      const original = geometry.index.array;
      const [indices, error] = MeshoptSimplifier.simplify(new Uint32Array(original),
        positions.array, positions.itemSize, Math.max(90, Math.floor(original.length / 15) * 3),
        .028, ['Permissive', 'Prune']);
      if (indices.length >= 90 && indices.length < original.length) {
        presentation = geometry.clone();
        presentation.setIndex(new T.BufferAttribute(indices, 1));
        seatLod.push({ triangles: [original.length / 3, indices.length / 3], instances: members.length, error });
      }
    }
    const batch = new T.InstancedMesh(presentation, material, members.length);
    for (const [index, object] of members.entries()) {
      batch.setMatrixAt(index, object.matrixWorld);
      object.visible = false;
    }
    batch.computeBoundingSphere();
    room.add(batch);
    instances += members.length;
  }
  return instances;
}

const theatre = scene('#1c1923', .010);
const cutaway = createRoomLayers(roomAsset.scene);
cutaway.set('balcony', false);
const roomInstances = instanceRoomFurniture(roomAsset.scene);
light(theatre, ['#dfe1f6', '#453449', 1.30], [
  ['#ffbd88', 1.90, 0, 11, 6],
  ['#89abdf', 1.24, 6, 6, -5],
  ['#ffe1b7', .43, -5, 5, 14],
]);
upgradeRoom(roomAsset.scene, studioEnv);
roomAsset.scene.traverse(o => { if (o.isMesh && /stage deck/i.test(o.material.name || '')) worldPlanks(o.material); });
theatre.add(roomAsset.scene);
const screen = { center: vec(0, 3.48, -4.7), w: 9.45, h: 9.45 / feedAspect };
const projectedImage = new T.MeshBasicMaterial({ map: feedTarget.texture });
projectedImage.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
    #include <map_fragment>
    float luminance = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    vec3 reflected = mix(diffuseColor.rgb, vec3(luminance), 0.37);
    diffuseColor.rgb = reflected * vec3(0.83, 0.73, 0.61) + vec3(0.072, 0.060, 0.048);
  `);
};
const surface = new T.Mesh(new T.PlaneGeometry(screen.w, screen.h), projectedImage);
surface.position.copy(screen.center);
theatre.add(surface);

const cloth = new T.Mesh(new T.BoxGeometry(screen.w + .56, screen.h + .52, .055),
  new T.MeshStandardMaterial({ color: '#b3a694', roughness: 1 }));
cloth.position.copy(screen.center).add(vec(0, 0, -.037));
theatre.add(cloth);
// Red velvet house drapes framing the proscenium: two legs and a swagged valance.
roomAsset.scene.updateMatrixWorld(true);
const piers = [];
let header = null;
roomAsset.scene.traverse(o => {
  const name = String(o.userData.name || o.name || '');
  if (!o.isMesh && !/proscenium (?:pier|header)/i.test(name)) return;
  const label = o.isMesh ? String(o.userData.name || o.name || o.parent?.userData.name || o.parent?.name || '') : name;
  if (!/proscenium (?:pier|header)/i.test(label)) return;
  const box = new T.Box3().setFromObject(o);
  if (/pier/i.test(label)) piers.push(box); else header = header ? header.union(box) : box;
});
const left = piers.filter(b => b.getCenter(new T.Vector3()).x < 0);
const right = piers.filter(b => b.getCenter(new T.Vector3()).x > 0);
const opening = {
  left: left.length ? Math.max(...left.map(b => b.max.x)) : -6.4,
  right: right.length ? Math.min(...right.map(b => b.min.x)) : 6.4,
  bottomOfHeader: header ? header.min.y : 7.0,
  z: Math.min(...[...piers, header].filter(Boolean).map(b => b.min.z), -.6) - .14,
};
const drapeInfo = { piers: piers.length, header: !!header, ...opening };
{
  const redVelvet = velour('#6d1018', '#ff5a5a');
  const legWidth = 1.7, legHeight = opening.bottomOfHeader + .3;
  for (const side of [-1, 1]) {
    const leg = new T.Mesh(velourGeometry(legWidth, legHeight, 7, .07, 120), redVelvet);
    const edge = side < 0 ? opening.left : opening.right;
    leg.position.set(edge - side * (legWidth / 2 - .45), legHeight / 2 - .02, opening.z);
    theatre.add(leg);
  }
  const span = opening.right - opening.left + .9;
  const valance = new T.Mesh(velourGeometry(span, .95, 24, .06, 260), redVelvet);
  valance.position.set((opening.left + opening.right) / 2, opening.bottomOfHeader - .25, opening.z + .02);
  theatre.add(valance);
  const fringe = new T.Mesh(new T.BoxGeometry(span, .06, .03),
    new T.MeshStandardMaterial({ color: '#b48a42', roughness: .35, metalness: .85, envMap: studioEnv, envMapIntensity: .5 }));
  fringe.position.set(valance.position.x, opening.bottomOfHeader - .72, opening.z + .05);
  theatre.add(fringe);
}
const projector = prepareModel(barcoAsset.scene, 1.13);
projector.position.set(2.44, 1.79, 5.8);
projector.rotation.y = Math.PI + .18;
theatre.add(projector);
const supportColor = new T.MeshStandardMaterial({ color: '#28262a', metalness: .45, roughness: .56 });
const stand = new T.Mesh(new T.BoxGeometry(.09, 1.81, .12), supportColor);
stand.position.copy(projector.position).add(vec(0, -.94, 0));
const shelf = new T.Mesh(new T.BoxGeometry(1.22, .065, .87), supportColor);
shelf.position.copy(projector.position).add(vec(0, -.03, 0));
theatre.add(stand, shelf);
const projectorFill = new T.PointLight('#d4e3ff', 29, 7, 2);
projectorFill.position.copy(projector.position).add(vec(1.6, 2.35, 1.6));
theatre.add(projectorFill);
projector.updateMatrixWorld(true);
const lens = originalPart(projector, 'lens.barrel');
const lensBounds = new T.Box3().setFromObject(lens);
const lensCenter = lensBounds.getCenter(new T.Vector3());
const rayStart = lensCenter.clone().add(screen.center.clone().sub(lensCenter).normalize().multiplyScalar(.16));
const lensGlow = new T.PointLight('#e6eafd', 8, 2.1, 2);
lensGlow.position.copy(rayStart);
theatre.add(lensGlow);

const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(
  ([x, y]) => screen.center.clone().add(vec(x * screen.w / 2, y * screen.h / 2, .024)),
);
const beamGeometry = new T.BufferGeometry();
beamGeometry.setFromPoints(corners.flatMap((corner, i) => [rayStart, corner, corners[(i + 1) % 4]]));
beamGeometry.computeVertexNormals();
const beam = new T.Mesh(beamGeometry, new T.ShaderMaterial({
  side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
  uniforms: { origin: { value: rayStart }, tint: { value: new T.Color('#e5d4bd') } },
  vertexShader: `
    varying vec3 world;
    varying vec3 normalWorld;
    void main() {
      world = (modelMatrix * vec4(position, 1.0)).xyz;
      normalWorld = normalize(mat3(modelMatrix) * normal);
      gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 origin;
    uniform vec3 tint;
    varying vec3 world;
    varying vec3 normalWorld;
    void main() {
      float path = distance(world, origin);
      float edge = pow(1.0 - abs(dot(normalWorld, normalize(cameraPosition - world))), 2.4);
      float dispersion = .052 + .18 * exp(-path * .19);
      gl_FragColor = vec4(tint, edge * dispersion);
    }`,
}));
beam.renderOrder = 8;
theatre.add(beam);
const theatreView = cam(33);

function background(stage, camera) {
  renderer.setViewport(0, 0, film.width, film.height);
  renderer.render(stage, camera);
  grade.drawImage(renderer.domElement, 0, surfaceHeight - film.height, film.width, film.height, 0, 0, width, height);
}

function cover(image, target, zoom = 1, center = .5) {
  const ratio = target.w / target.h;
  const sourceAspect = image.width / image.height;
  const sourceW = (ratio < sourceAspect ? image.height * ratio : image.width) / zoom;
  const sourceH = sourceW / ratio;
  const offset = Math.max(0, Math.min(image.width - sourceW, image.width * center - sourceW / 2));
  grade.drawImage(image, offset, (image.height - sourceH) / 2, sourceW, sourceH,
    target.x, target.y, target.w, target.h);
}

function round(box, radius, fill, border) {
  grade.beginPath();
  grade.roundRect(box.x, box.y, box.w, box.h, radius);
  if (fill) {
    grade.fillStyle = fill;
    grade.fill();
  }
  if (border) {
    grade.lineWidth = Math.max(1.2, width / 720);
    grade.strokeStyle = border;
    grade.stroke();
  }
}

function label(text, x, y, color = '#f6f1ed', align = 'left', size = phone ? 24 : 21) {
  grade.textAlign = align;
  grade.textBaseline = 'middle';
  grade.font = `600 ${size}px "DejaVu Sans", sans-serif`;
  grade.fillStyle = color;
  grade.fillText(text, x, y);
}

function chapter(name, detail, opacity) {
  // The homepage cut is captions-clean; ?captions=1 restores the chapter cards.
  if (!captions || opacity <= 0) return;
  grade.save();
  grade.globalAlpha = opacity;
  const x = width * (phone ? .075 : .084);
  const y = height * (phone ? .115 : .10);
  grade.shadowColor = '#0a0e16';
  grade.shadowBlur = 16;
  label(name, x, y, '#ffdeb9', 'left', phone ? 25 : 22);
  label(detail, x, y + (phone ? 33 : 29), '#f1f4f8', 'left', phone ? 22 : 19);
  grade.restore();
}

function shadeEdges(strength) {
  const shadow = grade.createRadialGradient(width / 2, height * .49, height * .24,
    width / 2, height * .50, Math.hypot(width, height) / 2);
  shadow.addColorStop(0, '#090b1200');
  shadow.addColorStop(1, `rgba(6, 9, 16, ${strength})`);
  grade.fillStyle = shadow;
  grade.fillRect(0, 0, width, height);
}

const monitor = phone ? rect(.37, .43, .55, .40) : rect(.46, .41, .48, .30);
const multiview = phone ? rect(.115, .19, .78, .38) : rect(.14, .24, .76, .29);
const inset = phone ? 22 : 18;
const screenGap = phone ? 15 : 13;
const split = (box) => {
  const w = (box.w - inset * 2 - screenGap) / 2;
  const y = box.y + inset + (phone ? 26 : 22);
  const h = box.h - inset * 2 - (phone ? 28 : 25);
  return [{ x: box.x + inset, y, w, h }, { x: box.x + inset + w + screenGap, y, w, h }];
};
const [previewWindow, programWindow] = split(multiview);
const tallGreen = '#8bd0a5';
const tallRed = '#ff8d79';

function imageScreen(box, border, plate = feedPlate, zoom = 1, center = .5) {
  grade.save();
  grade.beginPath();
  grade.roundRect(box.x, box.y, box.w, box.h, Math.min(10, box.h * .045));
  grade.clip();
  cover(plate, box, zoom, center);
  grade.restore();
  if (border) round(box, Math.min(10, box.h * .045), null, border);
}

function frameFmp(time) {
  const pull = cue(time, .91, 2.18);
  const drift = cue(time, .6, 4.8);
  fmpView.layers.enable(2);
  fmpView.layers.enable(arenaInfo.roofLayer);
  fmpView.setViewOffset(width, height, (.5 - (phone ? .25 : .28)) * width,
    (.5 - (phone ? .42 : .46)) * height, width, height);
  look(fmpView, {
    position: position.clone().add(vec(mix(-.54, -.72, drift), mix(-.29, -.22, drift), mix(-.55, -.36, drift))),
    target: position.clone().add(vec(0, -.035, 0)),
  });
  background(fmpStage, fmpView);
  shadeEdges(.47);
  chapter('FMP', 'Virtual Camera 4', pull * (1 - cue(time, 3.4, 4.6)));
  return interpolate(all, monitor, pull);
}

function frameSwitcher(time) {
  const drift = cue(time, 4.1, 9.3);
  const switchOn = cue(time, 6.63, 6.82);
  for (const { material, color } of takeMaterials) {
    material.color.copy(color).lerp(new T.Color('#f06054'), switchOn * .55);
    if (material.emissive) {
      material.emissive.set('#ff4130');
      material.emissiveIntensity = switchOn * 1.55;
    }
  }
  look(switchView, {
    position: vec(mix(-.90, .25, drift), phone ? 2.52 : 2.58, phone ? 4.35 : 4.25),
    target: vec(0, phone ? .91 : .98, -.13),
  });
  background(switchStage, switchView);
  shadeEdges(.40);
  chapter('ATEM', 'Multiview', cue(time, 4.3, 5.1) * (1 - cue(time, 7.65, 9.16)));
  const ui = cue(time, 4.15, 5.08) * (1 - cue(time, 8.47, 9.27));
  grade.save();
  grade.globalAlpha = ui;
  grade.shadowColor = '#0b101c88';
  grade.shadowBlur = 30;
  round(multiview, 20, '#101721f5', '#54667a');
  grade.shadowBlur = 0;
  imageScreen(programWindow, tallRed, time < 6.79 ? widePlate : feedPlate);
  if (time < 6.79 && time > 5.1) imageScreen(previewWindow, tallGreen);
  if (time >= 6.79) imageScreen(previewWindow, tallGreen, widePlate);
  label('PREVIEW', previewWindow.x + 2, previewWindow.y - (phone ? 22 : 19), tallGreen, 'left', phone ? 19 : 16);
  label('PROGRAM', programWindow.x + 2, programWindow.y - (phone ? 22 : 19), tallRed, 'left', phone ? 19 : 16);
  grade.restore();
  if (time < 5.35) return interpolate(monitor, previewWindow, cue(time, 3.7, 5.15));
  return interpolate(previewWindow, programWindow, cue(time, 6.47, 6.98));
}

function positionTheatreCamera(time) {
  const reveal = .73 * cue(time, 9.25, 11.4) + .27 * cue(time, 10.35, 12.8);
  const pull = reveal * (1 - cue(time, 14.15, 17.68));
  const rise = ease(pull * 1.8);
  const retreat = ease((pull - .19) / .81);
  const start = screen.h / (2 * Math.tan(33 * Math.PI / 360));
  const wide = phone ? 22.0 : 23.0;
  const center = screen.center.clone().add(vec(.19 * pull, -1.03 * pull, 1.75 * pull));
  theatreView.fov = mix(33, phone ? 47 : 51, pull);
  theatreView.updateProjectionMatrix();
  look(theatreView, {
    position: screen.center.clone().add(vec(
      retreat * (phone ? 4.7 : 5.35), rise * 5.20, mix(start, wide, retreat),
    )),
    target: center,
  });
  return pull;
}

function frameTheatre(time) {
  const pull = positionTheatreCamera(time);
  background(theatre, theatreView);
  shadeEdges(.40 * pull);
  chapter('WST', 'Barco projection', cue(time, 9.89, 10.88) * (1 - cue(time, 15.32, 16.85)));
}

const bloom = createBloom(film.width, film.height);
const frozenFmp = document.createElement('canvas');
frozenFmp.width = film.width;
frozenFmp.height = film.height;
const frozenContext = frozenFmp.getContext('2d');
frozenContext.scale(film.width / width, film.height / height);

function frameAt(inputTime, finish = true) {
  const time = ((inputTime % duration) + duration) % duration;
  renderCameraFeed(time);
  let target;
  if (time < 3.76) {
    target = frameFmp(time);
    if (time < .91) cover(feedPlate, all);
    else imageScreen(target, time > 1.35 ? '#9bb9c58c' : undefined);
  } else if (time < 9.31) {
    const transition = cue(time, 3.76, 4.91);
    if (transition < 1) {
      frameFmp(time);
      frozenContext.drawImage(film, 0, 0, width, height);
    }
    target = frameSwitcher(time);
    if (transition < 1) {
      grade.save();
      const edge = width * (1.12 - 1.22 * transition);
      const slit = grade.createLinearGradient(edge - width * .075, 0, edge + width * .075, 0);
      slit.addColorStop(0, '#fff');
      slit.addColorStop(1, '#ffffff00');
      frozenContext.globalCompositeOperation = 'destination-in';
      frozenContext.fillStyle = slit;
      frozenContext.fillRect(0, 0, width, height);
      frozenContext.globalCompositeOperation = 'source-over';
      grade.drawImage(frozenFmp, 0, 0, width, height);
      grade.restore();
    }
    if (time >= 7.93) {
      target = interpolate(programWindow, all, cue(time, 7.93, 9.31));
    }
    imageScreen(target, time < 8.42 ? (time < 6.69 ? tallGreen : tallRed) : undefined);
  } else {
    frameTheatre(time);
    const overlay = Math.max(1 - cue(time, 9.31, 9.78), cue(time, returnStart, 17.76));
    if (overlay > 0) {
      grade.save();
      grade.globalAlpha = overlay;
      cover(feedPlate, all);
      grade.restore();
    }
    target = all;
  }
  if (finish && !off.has('bloom')) bloom(grade, film, width, height, .22);
  return { time, crop: phone ? 'phone' : 'desktop', target };
}

// ---- Motion blur and depth of field: true sub-frame accumulation -------------------------
// A 180-degree shutter integrates film time over half a frame. Sub-frames are averaged in
// linear light; N adapts to the measured on-screen motion (block matching between the two
// shutter ends) so sub-frame spacing stays under ~3.5 px, and the push-in DOF section takes
// enough samples to fill the aperture disk. Capped at 12 sub-frames to bound render time.
const toLinear = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const toSrgb = new Uint8ClampedArray(4097).map((_, i) => { const l = i / 4096; return Math.round(255 * (l <= .0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - .055)); });
function grab() { return grade.getImageData(0, 0, film.width, film.height); }
function luma(data, w, h, f) {
  const W = Math.floor(w / f);
  const H = Math.floor(h / f);
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let j = 0; j < f; j++) {
        let i = ((y * f + j) * w + x * f) * 4;
        for (let k = 0; k < f; k++, i += 4) s += data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11;
      }
      out[y * W + x] = s / (f * f);
    }
  }
  return { a: out, W, H };
}
function sad(A, B, W, x, y, dx, dy, n, best) {
  let s = 0;
  for (let j = 0; j < n; j++) {
    const ra = (y + j) * W + x;
    const rb = (y + j + dy) * W + x + dx;
    for (let i = 0; i < n; i++) s += Math.abs(A[ra + i] - B[rb + i]);
    if (s >= best) return s;
  }
  return s;
}
function motionPixels(a, b) {
  // Coarse search at 1/4 resolution (+/-10 px there), refined at 1/2; returns the 97th
  // percentile block displacement in output pixels.
  const w = film.width;
  const h = film.height;
  const A4 = luma(a.data, w, h, 4);
  const B4 = luma(b.data, w, h, 4);
  const A2 = luma(a.data, w, h, 2);
  const B2 = luma(b.data, w, h, 2);
  const n = 12;
  const R = 10;
  const found = [];
  for (let y = R; y + n + R < A4.H; y += 10) {
    for (let x = R; x + n + R < A4.W; x += 10) {
      let mean = 0;
      let vari = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) mean += A4.a[(y + j) * A4.W + x + i];
      mean /= n * n;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) vari += (A4.a[(y + j) * A4.W + x + i] - mean) ** 2;
      if (vari / (n * n) < 12) continue;
      const still = sad(A4.a, B4.a, A4.W, x, y, 0, 0, n, Infinity);
      if (still < n * n * .6) { found.push(0); continue; }
      let best = still;
      let bx = 0;
      let by = 0;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const v = sad(A4.a, B4.a, A4.W, x, y, dx, dy, n, best);
        if (v < best) { best = v; bx = dx; by = dy; }
      }
      // Refine at 1/2 resolution around the coarse match.
      const x2 = x * 2;
      const y2 = y * 2;
      let best2 = Infinity;
      let fx = bx * 2;
      let fy = by * 2;
      for (let dy = by * 2 - 2; dy <= by * 2 + 2; dy++) for (let dx = bx * 2 - 2; dx <= bx * 2 + 2; dx++) {
        if (y2 + dy < 0 || x2 + dx < 0 || y2 + dy + 2 * n >= A2.H || x2 + dx + 2 * n >= A2.W) continue;
        const v = sad(A2.a, B2.a, A2.W, x2, y2, dx, dy, 2 * n, best2);
        if (v < best2) { best2 = v; fx = dx; fy = dy; }
      }
      found.push(Math.hypot(fx, fy) * 2);
    }
  }
  if (!found.length) return 0;
  found.sort((p, q) => p - q);
  return found[Math.min(found.length - 1, Math.floor(found.length * .97))];
}
const disk = (i, n) => {
  const r = Math.sqrt((i + .5) / n);
  const a = i * 2.399963;
  return [r * Math.cos(a), r * Math.sin(a)];
};
function frameBlurred(inputTime, fps = 30, maxSamples = 12) {
  const time = ((inputTime % duration) + duration) % duration;
  const span = .5 / fps;
  const t0 = time - span / 2;
  const dofSamples = Math.ceil(10 * Math.min(1, pushAt(time) * 1.4));
  lensSample = [.7, 0];
  frameAt(t0, false);
  const first = grab();
  lensSample = [-.7, 0];
  frameAt(t0 + span, false);
  const last = grab();
  const motion = motionPixels(first, last);
  const n = Math.min(maxSamples, Math.max(2, Math.ceil(motion / 3.5) + 1, dofSamples));
  const sum = new Float32Array(first.data.length);
  const add = d => { for (let i = 0; i < d.length; i++) sum[i] += toLinear[d[i]]; };
  add(first.data);
  add(last.data);
  for (let k = 1; k < n - 1; k++) {
    lensSample = disk(k, n);
    frameAt(t0 + span * k / (n - 1), false);
    add(grab().data);
  }
  lensSample = [0, 0];
  const out = first;
  const scale = 4096 / n;
  for (let i = 0; i < sum.length; i += 4) {
    out.data[i] = toSrgb[Math.min(4096, Math.round(sum[i] * scale))];
    out.data[i + 1] = toSrgb[Math.min(4096, Math.round(sum[i + 1] * scale))];
    out.data[i + 2] = toSrgb[Math.min(4096, Math.round(sum[i + 2] * scale))];
    out.data[i + 3] = 255;
  }
  grade.putImageData(out, 0, 0);
  if (!off.has('bloom')) bloom(grade, film, width, height, .22);
  return { time, samples: n, motion, dof: dofSamples > 0 };
}
window.filmFrameBlurred = frameBlurred;

window.filmInfo = {
  arena: arenaInfo,
  gaitCycles: gait.cycles,
  width: film.width, height: film.height, scale: S, captions, duration, revision: T.REVISION, antialias: renderer.getContext().getContextAttributes().antialias, feed: [feedWidth, feedHeight], samples: feedTarget.samples,
  mount: position.toArray(), drapes: drapeInfo,
  venueGeometry: { stage: [venue.geometry.stageWidth, venue.geometry.stageDepth], orientation: venue.geometry.mountOrientation },
  lens: rayStart.toArray(), projectionCenter: screen.center.toArray(), roomInstances, seatLod,
  meshes: [atem, projector, roomAsset.scene].map(root => {
    let n = 0;
    root.traverse(object => { if (object.isMesh) n++; });
    return n;
  }),
};
window.filmFrame = frameAt;
window.auditProjection = () => {
  const obstructors = [];
  const meshes = [];
  roomAsset.scene.traverse(object => {
    if (!object.isMesh) return;
    for (let parent = object; parent; parent = parent.parent) if (!parent.visible) return;
    meshes.push(object);
  });
  const ray = new T.Raycaster();
  for (let frame = 224; frame <= 429; frame++) {
    positionTheatreCamera(frame / 24);
    const from = theatreView.position;
    const direction = screen.center.clone().sub(from);
    const distance = direction.length();
    ray.set(from, direction.normalize());
    ray.near = .036;
    ray.far = distance - .06;
    const [top] = ray.intersectObjects(meshes, false);
    if (top) obstructors.push({
      frame, time: frame / 24, name: top.object.userData.name || top.object.name,
      parent: top.object.parent?.userData.name, distance: top.distance, point: top.point.toArray(),
    });
  }
  return obstructors;
};
window.addEventListener('pagehide', ({ persisted }) => {
  if (!persisted) renderer.dispose();
});
