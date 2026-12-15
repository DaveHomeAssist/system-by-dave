/* Preview capture for the Equipment Lab splash cards. scripts/equipment_lab_previews.mjs bundles this page and calls
   `capture(inventoryId)` once per card. It renders the package on the same stage as the inspector (stage.ts), from the
   view the inspector opens on, with no highlight. A rig entry is framed on its own parts, marked as the inspector marks them, with the rest of the rig around it. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ENTRIES, packageBase, packageOf } from '../src/model';
import { STAGE, setupStage, contactShadow } from '../src/stage';
const WIDTH = 800, HEIGHT = 500, FOV = 37;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(WIDTH, HEIGHT); renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(STAGE.background.light); setupStage(renderer, scene, true);
const camera = new THREE.PerspectiveCamera(FOV, WIDTH / HEIGHT, .005, 50);
const loaded = new Map<string, THREE.Object3D>();
async function load(base: string, manifest: string) {
  const key = base + manifest; if (loaded.has(key)) return loaded.get(key)!;
  const files = (await (await fetch(base + manifest)).json()).files, bytes = await (await fetch(base + files.model.name)).arrayBuffer();
  const root = (await new GLTFLoader().parseAsync(bytes, '')).scene; loaded.set(key, root); return root;
}
(window as unknown as { capture: (id: string) => Promise<string> }).capture = async id => {
  const entry = ENTRIES.find(item => item.inventoryId === id)!, pack = packageOf(entry)!;
  const root = await load(packageBase(entry), entry.representation.manifest!);
  scene.children.filter(child => child.userData.stage || child.userData.model).forEach(child => scene.remove(child));
  root.userData.model = true; scene.add(root); root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root), shadow = contactShadow(bounds); scene.add(shadow.mesh);
  // A shared rig is framed on the parts of this row; any other package on its whole box.
  const marked: THREE.Mesh[] = [], own = pack.controls.filter(control => control.entry === id).map(control => control.id), focus = new THREE.Box3();
  if (own.length && own.length < pack.ids.length) root.traverse(node => { if (node instanceof THREE.Mesh) { let item: THREE.Object3D | null = node; while (item && !own.includes(item.userData.componentId) && !own.includes(item.userData.ownerId)) item = item.parent; if (item) { focus.expandByObject(node); marked.push(node); } } });
  // A rig row is marked the way the inspector marks it when that entry opens, so thirteen cards of one rig tell apart.
  const restore = marked.map(node => { const before = node.material; node.material = [before].flat().map(material => { const copy = material.clone() as THREE.MeshStandardMaterial; if (copy.emissive) copy.emissive.copy(new THREE.Color(STAGE.highlight.color).multiplyScalar(STAGE.highlight.strong)); return copy; }); if (!Array.isArray(before)) node.material = (node.material as THREE.Material[])[0]; return () => { [node.material].flat().forEach(material => material.dispose()); node.material = before; }; });
  const frame = focus.isEmpty() ? bounds : focus, center = frame.getCenter(new THREE.Vector3()), size = frame.getSize(new THREE.Vector3());
  const view = pack.views.find(item => item.id === (pack.firstView || pack.views[0].id))!, direction = new THREE.Vector3(...(view.direction as [number, number, number])).normalize();
  const halfFov = Math.min(THREE.MathUtils.degToRad(FOV) / 2, Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV) / 2) * camera.aspect));
  // A part is shown at least 0.9 m away, so even a small module reads in its place on the rig.
  const distance = focus.isEmpty() ? size.length() / 2 / Math.sin(halfFov) * 1.08 : Math.max(size.length() / 2 / Math.sin(halfFov) * 2, .9);
  camera.position.copy(center).addScaledVector(direction, distance); camera.lookAt(center); camera.near = distance / 200; camera.far = distance * 20; camera.updateProjectionMatrix();
  renderer.render(scene, camera); const url = renderer.domElement.toDataURL('image/jpeg', .84); shadow.dispose(); restore.forEach(undo => undo()); return url;
};
document.title = 'ready';
