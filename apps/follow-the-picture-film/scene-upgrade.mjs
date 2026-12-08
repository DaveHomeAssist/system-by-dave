// Scene polish for the Follow the Picture film: LED wall content and structure, the FMP set
// (glossy deck, velour drape, haze beams, wall light spill), image-based reflections, WST
// masking and finishes, and a 2D bloom pass. Everything is deterministic in film time.
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

RectAreaLightUniformsLib.init();

const TAU = Math.PI * 2;
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function canvasTexture(canvas, srgb = true, repeat) {
  const t = new T.CanvasTexture(canvas);
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// ---- LED wall ---------------------------------------------------------------------------------
// 8 x 4 cabinets on a 2048 x 1024 canvas. Content is a looping motion graphic; the panel
// structure (cabinet seams, slight per-cabinet colour mismatch, LED pixel lattice) sits on top.
export function createWallArt() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048; canvas.height = 1024;
  const g = canvas.getContext('2d', { alpha: false });
  const lattice = document.createElement('canvas');
  lattice.width = 2048; lattice.height = 1024;
  const l = lattice.getContext('2d');
  const random = rng(7);
  const cabinets = Array.from({ length: 32 }, () => 1 + (random() - .5) * .07);
  // Pixel lattice: dark gaps between LED packages (pitch = 4 canvas px).
  l.fillStyle = 'rgba(4,6,12,0.22)';
  for (let x = 0; x < 2048; x += 4) l.fillRect(x, 0, 1, 1024);
  for (let y = 0; y < 1024; y += 4) l.fillRect(0, y, 2048, 1);
  cabinets.forEach((gain, i) => {
    const x = (i % 8) * 256, y = Math.floor(i / 8) * 256;
    l.fillStyle = gain > 1 ? `rgba(255,255,255,${(gain - 1) * .9})` : `rgba(0,0,8,${(1 - gain) * 1.4})`;
    l.fillRect(x, y, 256, 256);
  });
  l.fillStyle = 'rgba(2,3,8,0.9)';
  for (let x = 256; x < 2048; x += 256) l.fillRect(x - 2, 0, 4, 1024);
  for (let y = 256; y < 1024; y += 256) l.fillRect(0, y - 2, 2048, 4);

  function draw(time, duration) {
    const p = time / duration * TAU;
    const wash = g.createLinearGradient(0, 0, 2048, 1024);
    wash.addColorStop(0, '#1f2c66');
    wash.addColorStop(.5 + .06 * Math.sin(p), '#3f63b4');
    wash.addColorStop(1, '#b066ae');
    g.fillStyle = wash;
    g.fillRect(0, 0, 2048, 1024);
    // Soft travelling light band.
    const bx = 1024 + 1300 * Math.sin(p);
    const band = g.createLinearGradient(bx - 520, 0, bx + 520, 0);
    band.addColorStop(0, 'rgba(255,255,255,0)');
    band.addColorStop(.5, 'rgba(190,215,255,0.16)');
    band.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = band;
    g.fillRect(0, 0, 2048, 1024);
    // Rings: the existing identity, now breathing and with a rotating arc segment.
    const cx = 1378, cy = 480;
    g.strokeStyle = '#c8e6fb';
    g.lineWidth = 76;
    for (const [radius, alpha, k] of [[302, .74, 0], [486, .3, 1.3]]) {
      g.globalAlpha = alpha;
      g.beginPath();
      g.arc(cx, cy, radius + 10 * Math.sin(p * 2 + k), 0, TAU);
      g.stroke();
    }
    g.globalAlpha = .9;
    g.lineWidth = 22;
    g.strokeStyle = '#f6fbff';
    g.beginPath();
    g.arc(cx, cy, 394, p, p + 1.1);
    g.stroke();
    g.globalAlpha = .45;
    g.beginPath();
    g.arc(cx, cy, 394, p + Math.PI, p + Math.PI + .6);
    g.stroke();
    g.globalAlpha = 1;
    g.drawImage(lattice, 0, 0);
  }
  return { canvas, draw };
}

// ---- Materials and textures --------------------------------------------------------------------
export function deckTextures() {
  // Black dance floor: low-frequency sheen variation, scuffs and seams between rolls.
  const size = 1024;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, size, size);
  const random = rng(11);
  for (let i = 0; i < 2600; i++) {
    const x = random() * size, y = random() * size, r = 2 + random() * 26;
    g.strokeStyle = `rgba(${random() > .5 ? 255 : 0},${random() > .5 ? 255 : 0},${random() > .5 ? 255 : 0},${.03 + random() * .05})`;
    g.lineWidth = 1 + random() * 2;
    g.beginPath(); g.arc(x, y, r, random() * TAU, random() * TAU + 1.4); g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,0.35)';
  for (let x = 0; x < size; x += 256) g.fillRect(x, 0, 3, size);
  return { roughnessMap: canvasTexture(c, false, [6, 3]) };
}

export function velourGeometry(width, height, folds, depth = .09, segments = 360) {
  const geometry = new T.PlaneGeometry(width, height, segments, 1);
  const p = geometry.getAttribute('position');
  const random = rng(3);
  const phases = Array.from({ length: 4 }, () => random() * TAU);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const u = x / width * folds * TAU;
    const z = depth * (.75 * Math.sin(u + phases[0]) + .25 * Math.sin(u * 2.3 + phases[1]));
    p.setZ(i, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function velour(color, sheenColor) {
  return new T.MeshPhysicalMaterial({ color, roughness: .92, sheen: 1, sheenRoughness: .45, sheenColor: new T.Color(sheenColor) });
}

// Additive haze cone from a stage light: brighter near the source and toward the axis.
export function hazeBeam(origin, target, radius, color, strength = 1) {
  const height = origin.distanceTo(target);
  const geometry = new T.ConeGeometry(radius, height, 48, 1, true);
  geometry.translate(0, -height / 2, 0);
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    uniforms: { tint: { value: new T.Color(color) }, height: { value: height }, strength: { value: strength } },
    vertexShader: `
      varying float along; varying vec3 normalView; varying vec3 viewDir;
      uniform float height;
      void main() {
        along = -position.y / height;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        normalView = normalize(normalMatrix * normal);
        viewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 tint; uniform float strength;
      varying float along; varying vec3 normalView; varying vec3 viewDir;
      void main() {
        float facing = abs(dot(normalView, viewDir));
        float core = pow(facing, 1.6);
        float fade = (1.0 - smoothstep(0.55, 1.0, along)) * smoothstep(0.0, 0.06, along);
        gl_FragColor = vec4(tint, core * fade * 0.085 * strength);
      }`,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.position.copy(origin);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), target.clone().sub(origin).normalize());
  mesh.renderOrder = 9;
  return mesh;
}

export function fixture(origin, target) {
  const group = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(.13, .16, .34, 20),
    new T.MeshStandardMaterial({ color: '#16181d', roughness: .45, metalness: .6 }));
  const lens = new T.Mesh(new T.CircleGeometry(.12, 20), new T.MeshBasicMaterial({ color: '#fff3df' }));
  lens.position.y = -.171; lens.rotation.x = Math.PI / 2;
  group.add(body, lens);
  group.position.copy(origin);
  group.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), target.clone().sub(origin).normalize());
  return group;
}

export function truss(length, y, z) {
  // Box truss merged into one mesh (one draw call).
  const parts = [];
  const s = .29;
  const tube = (from, to, r) => {
    const g = new T.CylinderGeometry(r, r, from.distanceTo(to), 8);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
    g.translate(...from.clone().add(to).multiplyScalar(.5).toArray());
    parts.push(g);
  };
  for (const [dy, dz] of [[0, 0], [0, s], [-s, 0], [-s, s]]) tube(new T.Vector3(-length / 2, dy, dz), new T.Vector3(length / 2, dy, dz), .024);
  for (let x = -length / 2; x < length / 2; x += s) {
    for (const [a, b] of [[[0, 0], [-s, 0]], [[0, s], [-s, s]], [[0, 0], [0, s]], [[-s, 0], [-s, s]]]) {
      tube(new T.Vector3(x, a[0], a[1]), new T.Vector3(x + s / 2, b[0], b[1]), .01);
    }
  }
  const mesh = new T.Mesh(mergeGeometries(parts), new T.MeshStandardMaterial({ color: '#8d939c', roughness: .32, metalness: .9 }));
  mesh.position.set(0, y, z);
  return mesh;
}

export function roomEnvironment(renderer, intensity = .8) {
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  pmrem.dispose();
  return env;
}

// An environment that is mostly dark with the LED wall as the one big light, so glossy
// surfaces in the FMP set pick up a soft reflection of the wall.
export function wallEnvironment(renderer, wallTexture, wallPosition, size) {
  const scene = new T.Scene();
  scene.background = new T.Color('#06070b');
  const wall = new T.Mesh(new T.PlaneGeometry(size[0], size[1]), new T.MeshBasicMaterial({ map: wallTexture }));
  wall.position.copy(wallPosition);
  scene.add(wall);
  const top = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshBasicMaterial({ color: '#2a2d36' }));
  top.position.set(0, 9, -3); top.rotation.x = Math.PI / 2;
  scene.add(top);
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(scene, .02, .1, 60).texture;
  pmrem.dispose();
  return env;
}

// Map WST room material names to finishes with real roughness and metalness.
export function upgradeRoom(root, env) {
  const finishes = [
    [/stage deck/i, { color: '#4a3527', roughness: .6, metalness: 0 }],
    [/red velvet/i, { roughness: .9, sheen: 1, sheenRoughness: .4, sheenColor: '#ff6a6a' }],
    [/brass/i, { color: '#b38a48', roughness: .32, metalness: .9 }],
    [/arm caps|worn brown wood/i, { roughness: .45, metalness: 0 }],
    [/masking/i, { color: '#0b0b0e', roughness: .95 }],
    [/plaster/i, { roughness: .85 }],
    [/fixture finish/i, { roughness: .4, metalness: .6 }],
  ];
  const seen = new Map();
  root.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    const m = o.material;
    if (seen.has(m)) { o.material = seen.get(m); return; }
    const rule = finishes.find(([re]) => re.test(m.name || ''));
    let next = m;
    if (rule) {
      const { sheen, sheenRoughness, sheenColor, color, ...rest } = rule[1];
      if (sheen) {
        next = new T.MeshPhysicalMaterial({ map: m.map, color: m.color, roughness: rest.roughness, sheen, sheenRoughness, sheenColor: new T.Color(sheenColor) });
        next.name = m.name;
      } else {
        next = m.clone();
        Object.assign(next, rest);
        if (color) next.color.set(color);
      }
    }
    if (next.isMeshStandardMaterial) { next.envMap = env; next.envMapIntensity = /plaster/i.test(next.name || '') ? .08 : .28; }
    seen.set(m, next);
    o.material = next;
  });
}

export function worldPlanks(material, plankWidth = .16) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPlankWorld;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvPlankWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPlankWorld;
        float plankHash(float n) { return fract(sin(n * 127.1) * 43758.5453); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float row = floor(vPlankWorld.x / ${plankWidth.toFixed(3)});
        float along = vPlankWorld.z + plankHash(row) * 3.0;
        float butt = floor(along / 2.4);
        float tone = 0.78 + 0.24 * plankHash(row * 7.0 + butt);
        float grain = 0.94 + 0.06 * sin(along * 40.0 + plankHash(row) * 10.0) * sin(along * 9.0);
        float seam = smoothstep(0.0, 0.012, fract(vPlankWorld.x / ${plankWidth.toFixed(3)})) * smoothstep(0.0, 0.004, fract(along / 2.4));
        diffuseColor.rgb *= tone * grain * mix(0.45, 1.0, seam);`);
  };
}

// ---- 2D finishing -----------------------------------------------------------------------------
export function createBloom(width, height) {
  const small = document.createElement('canvas');
  small.width = Math.round(width / 4); small.height = Math.round(height / 4);
  const s = small.getContext('2d');
  const blur = document.createElement('canvas');
  blur.width = small.width; blur.height = small.height;
  const b = blur.getContext('2d');
  return function apply(grade, source, logicalWidth, logicalHeight, amount = .55) {
    s.filter = 'brightness(0.5) contrast(3.4) saturate(1.3)';
    s.drawImage(source, 0, 0, small.width, small.height);
    b.clearRect(0, 0, blur.width, blur.height);
    b.filter = `blur(${Math.round(small.width / 70)}px)`;
    b.drawImage(small, 0, 0);
    b.filter = `blur(${Math.round(small.width / 22)}px)`;
    b.globalAlpha = .6;
    b.drawImage(small, 0, 0);
    b.globalAlpha = 1;
    b.filter = 'none';
    grade.save();
    grade.globalCompositeOperation = 'screen';
    grade.globalAlpha = amount;
    grade.drawImage(blur, 0, 0, logicalWidth, logicalHeight);
    grade.restore();
  };
}
