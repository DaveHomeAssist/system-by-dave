import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
/* One stage for every package, shared by Viewer.tsx and the preview capture (scripts/equipment_lab_previews.mjs), so a card
   shows the model the way the inspector does. Neutral tone mapping keeps paint and label colours; a small room environment
   gives metal and plastic something to reflect; a warm key from front-right above, a cool fill and a soft contact shadow
   ground each model at its real size. Nothing here adds a draw call per mesh. */
export const STAGE = {
  background: { light: '#e5e1da', dark: '#171e24' },
  exposure: 1, environment: .5,
  hemi: { sky: 0xf4f1ea, ground: 0x585e66, intensity: 1.1 },
  key: { color: 0xfff0dc, intensity: 2.4, position: [1.6, 2.4, 2] },
  fill: { color: 0xc9d8ff, intensity: .9, position: [-2, 1, -1] },
  /* Previews and a bare inspector open from the front, right and above. */
  angle: [.85, .65, 1],
  shadow: .32,
  highlight: { color: '#c0601c', strong: .55, soft: .1 },
} as const;
/* The reflection map costs about a second to build on a software renderer (SwiftShader, llvmpipe), which only test browsers use,
   and the probe opens a viewer many times. Those renderers skip it unless the link says `stage=full`; real GPUs always build it. */
export function softwareRenderer(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
  return !!info && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));
}
export function setupStage(renderer: THREE.WebGLRenderer, scene: THREE.Scene, full = false) {
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = STAGE.exposure;
  let environment: THREE.Texture | null = null;
  if (full || !softwareRenderer(renderer) || new URLSearchParams(location.search).get('stage') === 'full') {
    const pmrem = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(); environment = pmrem.fromScene(room, .04).texture;
    pmrem.dispose(); room.dispose?.(); scene.environment = environment; scene.environmentIntensity = STAGE.environment;
  }
  const { hemi, key, fill } = STAGE, lights = [new THREE.HemisphereLight(hemi.sky, hemi.ground, hemi.intensity), new THREE.DirectionalLight(key.color, key.intensity), new THREE.DirectionalLight(fill.color, fill.intensity)];
  lights[1].position.set(key.position[0], key.position[1], key.position[2]); lights[2].position.set(fill.position[0], fill.position[1], fill.position[2]);
  scene.add(...lights);
  return () => { environment?.dispose(); scene.environment = null; scene.remove(...lights); lights.forEach(light => light.dispose()); };
}
/* A soft disc under the model's footprint: one draw call, no shadow map. Not part of the model, so selection ignores it. */
export function contactShadow(bounds: THREE.Box3) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!, gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,1)'); gradient.addColorStop(.55, 'rgba(0,0,0,.45)'); gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient; context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas), size = bounds.getSize(new THREE.Vector3()), center = bounds.getCenter(new THREE.Vector3());
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: STAGE.shadow, depthWrite: false, toneMapped: false, color: 0x000000 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.rotation.x = -Math.PI / 2; mesh.scale.set(size.x * 1.35 + .02, size.z * 1.35 + .02, 1); mesh.position.set(center.x, bounds.min.y + .0005, center.z); mesh.renderOrder = -1;
  mesh.raycast = () => {}; mesh.userData.stage = true;
  const dispose = () => { mesh.geometry.dispose(); material.dispose(); texture.dispose(); };
  return { mesh, dispose };
}
