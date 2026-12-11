import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Sky } from 'three/addons/objects/Sky.js';
import './style.css';

const mount = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db5b7);
scene.fog = new THREE.Fog(0x9db5b7, 45, 145);
const sky = new Sky();
sky.scale.setScalar(170);
sky.material.uniforms.turbidity.value = 8;
sky.material.uniforms.rayleigh.value = 2.4;
sky.material.uniforms.mieCoefficient.value = 0.006;
sky.material.uniforms.mieDirectionalG.value = 0.82;
scene.add(sky);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 180);
camera.position.set(0, 1.68, 2.1);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnvironment = new RoomEnvironment(renderer);
scene.environment = pmremGenerator.fromScene(roomEnvironment, 0.04).texture;
scene.environmentIntensity = 0.72;
roomEnvironment.dispose();
pmremGenerator.dispose();
mount.appendChild(renderer.domElement);

const hemisphere = new THREE.HemisphereLight(0xdce9dc, 0x665b43, 1.45);
scene.add(hemisphere);
const sun = new THREE.DirectionalLight(0xffedc4, 2.4);
sun.position.set(-25, 34, 17);
sun.castShadow = true;
sun.shadow.mapSize.set(3072, 3072);
sun.shadow.camera.left = -38;
sun.shadow.camera.right = 38;
sun.shadow.camera.top = 38;
sun.shadow.camera.bottom = -38;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.025;
scene.add(sun);

const material = (color, roughness = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
function makeNoiseTexture(seedColor, count = 5000) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = seedColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < count; i++) {
    const light = Math.random() > 0.5;
    ctx.fillStyle = light ? 'rgba(255,255,255,.075)' : 'rgba(0,0,0,.09)';
    const size = 1 + Math.random() * 3;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}
function makePaintTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#915644';
  ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const r = 3 + Math.random() * 30;
    ctx.fillStyle = i % 3 ? 'rgba(35,31,27,.10)' : 'rgba(193,124,75,.16)';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.8, r, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    ctx.strokeStyle = Math.random() > 0.55 ? 'rgba(226,188,144,.25)' : 'rgba(48,34,27,.23)';
    ctx.lineWidth = 0.5 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2 + Math.random() * 20, y + (Math.random() - 0.5) * 3);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.8, 1);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}
const grassBump = makeNoiseTexture('#808080', 9000);
const grassMat = material(0x718051, 1, { map: grassBump, bumpMap: grassBump, bumpScale: 0.12 });
grassMat.map.repeat.set(26, 26);
grassMat.bumpMap.repeat.set(26, 26);
const dirtMat = material(0x907b59, 0.98, { map: makeNoiseTexture('#85817a', 6500) });
dirtMat.map.repeat.set(8, 24);
const dirtBump = makeNoiseTexture('#808080', 6500);
dirtMat.bumpMap = dirtBump;
dirtMat.bumpMap.repeat.set(8, 24);
dirtMat.bumpScale = 0.075;
const concreteBump = makeNoiseTexture('#808080', 7200);
const concreteMat = material(0x77756a, 0.92, { map: makeNoiseTexture('#888888', 7200), bumpMap: concreteBump, bumpScale: 0.055 });
concreteMat.map.repeat.set(32, 2);
concreteMat.bumpMap.repeat.set(32, 2);
const woodMat = material(0x9b7856);
const darkWoodMat = material(0x604c3b);
const creamMat = material(0xd4c9a9);
const whiteMat = material(0xe4ddca);
const roofMat = material(0x48544d);
const redMat = material(0xa34f39);
const blueMat = material(0x536e78);
const rubberMat = material(0x171816, 0.94);
const metalMat = new THREE.MeshPhysicalMaterial({ color: 0x8c9491, roughness: 0.24, metalness: 0.78, clearcoat: 0.35 });
const paintTexture = makePaintTexture();
const bodyPaintMat = new THREE.MeshPhysicalMaterial({
  color: 0xf2e5d6,
  map: paintTexture,
  roughness: 0.32,
  metalness: 0.58,
  bumpMap: paintTexture,
  bumpScale: 0.012,
  clearcoat: 0.72,
  clearcoatRoughness: 0.2,
  envMapIntensity: 1.25,
});
const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0x9bb7b5, roughness: 0.12, metalness: 0.08, transparent: true, opacity: 0.42,
  clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1, side: THREE.DoubleSide,
});
const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xc3cbc7, roughness: 0.16, metalness: 0.92, clearcoat: 0.6 });
const alloyMat = new THREE.MeshPhysicalMaterial({ color: 0x414844, roughness: 0.34, metalness: 0.82 });
const boltMat = new THREE.MeshPhysicalMaterial({ color: 0xd0d2cb, roughness: 0.2, metalness: 0.8 });
const brakeDiscMat = new THREE.MeshPhysicalMaterial({ color: 0x777e7a, roughness: 0.48, metalness: 0.7 });

function box(parent, name, x, y, z, w, h, d, mat, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = true;
  if (opts.rotationY) mesh.rotation.y = opts.rotationY;
  parent.add(mesh);
  return mesh;
}
function roundedBox(parent, name, x, y, z, w, h, d, mat, radius = 0.045) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radius), mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, x, y, z, radiusTop, radiusBottom, height, mat, segments = 12, rotation = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function tube(parent, points, radius, mat) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 8, false), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function addDetailedWheel(parent, radius = 0.48, thickness = 0.24) {
  const wheel = group(parent);
  cylinder(wheel, 0, 0, 0, radius, radius, thickness, rubberMat, 32, [Math.PI / 2, 0, 0]);
  const treadCount = 28;
  const treadGeometry = new RoundedBoxGeometry(0.075, 0.115, thickness * 0.91, 1, 0.012);
  const treadMesh = new THREE.InstancedMesh(treadGeometry, rubberMat, treadCount);
  const instance = new THREE.Object3D();
  for (let i = 0; i < treadCount; i++) {
    const angle = i / treadCount * Math.PI * 2;
    instance.position.set(Math.cos(angle) * (radius - 0.015), Math.sin(angle) * (radius - 0.015), 0);
    instance.rotation.set(0, 0, angle);
    instance.updateMatrix();
    treadMesh.setMatrixAt(i, instance.matrix);
  }
  treadMesh.castShadow = false;
  treadMesh.receiveShadow = true;
  wheel.add(treadMesh);
  for (const z of [-thickness * 0.53, thickness * 0.53]) {
    const sidewall = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.83, 0.018, 8, 32), rubberMat);
    sidewall.position.z = z;
    wheel.add(sidewall);
  }
  cylinder(wheel, 0, 0, thickness * 0.53, radius * 0.43, radius * 0.43, thickness * 0.08, brakeDiscMat, 32, [Math.PI / 2, 0, 0]);
  roundedBox(wheel, 'brake-caliper', radius * 0.28, 0, thickness * 0.64, radius * 0.2, radius * 0.44, 0.07, material(0x75463a, 0.62), 0.03);
  const rimLip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.48, 0.025, 8, 32), chromeMat);
  rimLip.position.z = thickness * 0.77;
  wheel.add(rimLip);
  cylinder(wheel, 0, 0, thickness * 0.8, radius * 0.18, radius * 0.18, 0.045, chromeMat, 24, [Math.PI / 2, 0, 0]);
  const spokeGeometry = new RoundedBoxGeometry(radius * 0.12, radius * 0.58, 0.035, 2, 0.012);
  const spokes = new THREE.InstancedMesh(spokeGeometry, chromeMat, 5);
  const bolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.035, 8), boltMat, 5);
  for (let i = 0; i < 5; i++) {
    const angle = i / 5 * Math.PI * 2;
    instance.position.set(Math.cos(angle) * radius * 0.19, Math.sin(angle) * radius * 0.19, thickness * 0.83);
    instance.rotation.set(0, 0, angle + Math.PI / 2);
    instance.updateMatrix();
    spokes.setMatrixAt(i, instance.matrix);
    instance.position.set(Math.cos(angle) * radius * 0.28, Math.sin(angle) * radius * 0.28, thickness * 0.88);
    instance.rotation.set(Math.PI / 2, 0, 0);
    instance.updateMatrix();
    bolts.setMatrixAt(i, instance.matrix);
  }
  spokes.castShadow = true;
  bolts.castShadow = true;
  treadMesh.instanceMatrix.needsUpdate = true;
  spokes.instanceMatrix.needsUpdate = true;
  bolts.instanceMatrix.needsUpdate = true;
  wheel.add(spokes, bolts);
  return wheel;
}

// Yard, lanes, and the fields beyond the little homestead.
box(scene, 'yard', 0, -0.28, 0, 220, 0.5, 220, grassMat, { castShadow: false });
box(scene, 'driveway', -8, -0.01, -8, 10, 0.08, 25, dirtMat, { castShadow: false });
box(scene, 'garage-gravel-apron', -14, -0.015, 2, 12, 0.07, 9, dirtMat, { castShadow: false });
box(scene, 'driveway-connector', 0, -0.01, -23.5, 10, 0.07, 8, concreteMat, { castShadow: false });
box(scene, 'lane', 9, -0.005, -28, 150, 0.09, 7, concreteMat, { castShadow: false });
box(scene, 'road-gravel-south', 9, -0.06, -23.6, 150, 0.12, 0.9, dirtMat, { castShadow: false });
box(scene, 'road-gravel-north', 9, -0.06, -32.4, 150, 0.12, 0.9, dirtMat, { castShadow: false });
box(scene, 'lane-edge', 9, 0.04, -24.4, 150, 0.04, 0.14, material(0xc9bd91), { castShadow: false });
box(scene, 'lane-edge', 9, 0.04, -31.6, 150, 0.04, 0.14, material(0xc9bd91), { castShadow: false });
for (let i = -65; i < 90; i += 9) box(scene, 'road-mark', i, 0.05, -28, 4.1, 0.035, 0.12, creamMat, { castShadow: false });

// A simple, walk-in home with the front door open to the yard.
const house = group(scene, 0, 0, 0);
box(house, 'house-floor', 0, 0.04, 0, 11, 0.18, 9, woodMat);
box(house, 'back-wall', 0, 1.65, 4.35, 11, 3.3, 0.3, creamMat);
box(house, 'left-wall', -5.35, 1.65, 0, 0.3, 3.3, 8.8, creamMat);
box(house, 'right-wall', 5.35, 1.65, 0, 0.3, 3.3, 8.8, creamMat);
box(house, 'front-left', -4.05, 1.65, -4.35, 2.9, 3.3, 0.3, creamMat);
box(house, 'front-right', 4.05, 1.65, -4.35, 2.9, 3.3, 0.3, creamMat);
box(house, 'door-header', 0, 3, -4.35, 2.3, 0.6, 0.3, creamMat);
box(house, 'roof', 0, 3.5, 0, 12, 0.25, 10, roofMat);
box(house, 'welcome-mat', 0, 0.15, -5.1, 2, 0.08, 1.1, material(0x7d583d));
box(house, 'kitchen-counter', -3.2, 0.9, 2.7, 2.3, 0.9, 0.75, darkWoodMat);
box(house, 'counter-top', -3.2, 1.39, 2.7, 2.45, 0.12, 0.86, material(0xc5b99b));
box(house, 'fridge', -4.45, 1.2, 1.25, 0.8, 2.2, 0.75, whiteMat);
box(house, 'fridge-handle', -4.02, 1.3, 1.25, 0.04, 0.5, 0.06, metalMat);
box(house, 'table', 0, 0.82, 0.7, 2.5, 0.12, 1.5, darkWoodMat);
for (const x of [-0.9, 0.9]) for (const z of [0.1, 1.3]) box(house, 'table-leg', x, 0.42, z, 0.12, 0.8, 0.12, darkWoodMat);
box(house, 'sofa', 2.5, 0.65, -1.2, 3, 0.75, 1, material(0x59645b));
box(house, 'sofa-back', 2.5, 1.15, -1.58, 3, 0.85, 0.28, material(0x59645b));
box(house, 'bed-frame', 3.8, 0.42, 2.35, 1.85, 0.35, 3.35, darkWoodMat);
box(house, 'mattress', 3.8, 0.69, 2.35, 1.78, 0.32, 3.25, material(0xd1c8b1));
box(house, 'quilt', 3.8, 0.88, 2.05, 1.72, 0.1, 2, material(0x66796d));
box(house, 'pillow', 3.8, 0.9, 3.55, 1.05, 0.16, 0.55, material(0xe4ddca));
for (const x of [3.15, 4.45]) box(house, 'bed-post', x, 0.8, 3.95, 0.12, 1.6, 0.12, darkWoodMat);
box(house, 'nightstand', 2.55, 0.55, 3.55, 0.65, 1.05, 0.65, woodMat);
box(house, 'bedside-lamp-base', 2.55, 1.12, 3.55, 0.3, 0.08, 0.3, metalMat);
const bedsideLamp = new THREE.PointLight(0xffd69a, 0.35, 7);
bedsideLamp.position.set(2.55, 1.65, 3.55);
house.add(bedsideLamp);
box(house, 'window-back', 0.8, 2, 4.17, 2.1, 1.15, 0.08, glassMat);
box(house, 'window-frame', 0.8, 2, 4.1, 2.25, 1.3, 0.12, whiteMat);
box(house, 'window-glass', 0.8, 2, 4.02, 1.98, 1.04, 0.06, glassMat);
box(house, 'window-mullion', 0.8, 2, 3.97, 0.07, 1.07, 0.05, whiteMat);
box(scene, 'porch', 0, 0.02, -5.2, 4.8, 0.12, 1.7, woodMat);
for (const x of [-2, 2]) box(scene, 'porch-post', x, 1.5, -5.7, 0.12, 3, 0.12, whiteMat);

// The garage: shelving and individually grabbable pieces on work benches.
const garage = group(scene, -16, 0, -3.8);
box(garage, 'garage-floor', 0, 0.06, 0, 10.5, 0.2, 10.5, concreteMat);
box(garage, 'garage-back', 0, 1.8, -5.1, 10.5, 3.6, 0.25, blueMat);
box(garage, 'garage-left', -5.1, 1.8, 0, 0.25, 3.6, 10.5, blueMat);
box(garage, 'garage-right', 5.1, 1.8, 0, 0.25, 3.6, 10.5, blueMat);
box(garage, 'garage-roof', 0, 3.7, 0, 11, 0.25, 11, roofMat);
box(garage, 'garage-door-left', -4.25, 1.55, 5.08, 1.7, 3.1, 0.16, material(0x9ca08e));
box(garage, 'garage-door-right', 4.25, 1.55, 5.08, 1.7, 3.1, 0.16, material(0x9ca08e));
for (let y = 0.5; y < 3; y += 0.5) box(garage, 'door-rib', 4.25, y, 4.97, 1.7, 0.045, 0.06, material(0x70796e));
box(garage, 'workbench', -2.6, 0.95, -2.6, 3.7, 0.16, 1.1, darkWoodMat);
for (const x of [-4.1, -1.1]) for (const z of [-3, -2.2]) box(garage, 'bench-leg', x, 0.48, z, 0.1, 0.9, 0.1, metalMat);
box(garage, 'shelf-top', 2.7, 2.6, -3.6, 3.7, 0.13, 0.9, woodMat);
box(garage, 'shelf-mid', 2.7, 1.65, -3.6, 3.7, 0.13, 0.9, woodMat);
for (const x of [1, 4.4]) box(garage, 'shelf-upright', x, 1.85, -3.6, 0.12, 2.3, 0.7, darkWoodMat);
box(garage, 'toolboard', 0, 2.35, -4.88, 3, 1.4, 0.1, material(0x866c4d));
for (let i = 0; i < 5; i++) box(garage, 'tool-hanging', -1 + i * 0.5, 2.45 + (i % 2) * 0.16, -4.75, 0.08, 0.65, 0.08, metalMat);
box(garage, 'tool-chest', -4.25, 0.55, -3.4, 1.15, 1.05, 0.9, material(0x52636a));
box(garage, 'tool-chest-top', -4.25, 1.1, -3.4, 1.2, 0.08, 0.94, material(0x73817d));
for (let y = 0.32; y < 0.9; y += 0.27) {
  box(garage, 'tool-drawer', -4.25, y, -2.92, 0.94, 0.2, 0.035, material(0x788681));
  box(garage, 'drawer-pull', -4.25, y, -2.88, 0.22, 0.035, 0.035, metalMat);
}
cylinder(garage, 4.05, 0.72, -1.3, 0.42, 0.42, 1.4, blueMat, 12);
cylinder(garage, 4.05, 1.46, -1.3, 0.1, 0.1, 0.08, metalMat, 10);
box(garage, 'air-hose', 3.55, 0.65, -1.3, 0.75, 0.06, 0.06, rubberMat);
for (let i = 0; i < 3; i++) {
  const tire = cylinder(garage, -0.5 + i * 0.43, 0.5 + i * 0.78, -4.1, 0.46, 0.46, 0.22, rubberMat, 16, [Math.PI / 2, 0, 0]);
  tire.rotation.z = Math.PI / 2;
}
box(garage, 'mechanic-stool-seat', -1.8, 0.75, 0.1, 0.65, 0.15, 0.65, redMat);
for (const [x, z] of [[-2.05,-0.1],[-1.55,-0.1],[-2.05,0.3],[-1.55,0.3]]) box(garage, 'stool-leg', x, 0.38, z, 0.07, 0.72, 0.07, metalMat);

const partDefinitions = [
  { id: 'engine', label: 'Engine block', short: 'ENGINE', color: 0x59605a, position: [-2.7, 1.35, -2.65], size: [1.2, 0.75, 0.9] },
  { id: 'battery', label: 'Car battery', short: 'BATTERY', color: 0x343a35, position: [1.8, 2.05, -3.55], size: [0.63, 0.65, 0.48] },
  { id: 'fuel-tank', label: 'Fuel tank', short: 'FUEL TANK', color: 0x8b8b77, position: [3.2, 2.05, -3.55], size: [0.8, 0.4, 0.55] },
  { id: 'front-left-wheel', label: 'Front left wheel', short: 'WHEEL 1', color: 0x242522, position: [-4.15, 0.48, 1.2], wheel: true },
  { id: 'front-right-wheel', label: 'Front right wheel', short: 'WHEEL 2', color: 0x242522, position: [-2.8, 0.48, 1.2], wheel: true },
  { id: 'rear-left-wheel', label: 'Rear left wheel', short: 'WHEEL 3', color: 0x242522, position: [-4.15, 0.48, 3.1], wheel: true },
  { id: 'rear-right-wheel', label: 'Rear right wheel', short: 'WHEEL 4', color: 0x242522, position: [-2.8, 0.48, 3.1], wheel: true },
  { id: 'radiator', label: 'Radiator', short: 'RADIATOR', color: 0x687a78, position: [1.8, 2.93, -3.55], size: [1.1, 0.72, 0.22] },
  { id: 'alternator', label: 'Alternator', short: 'ALTERNATOR', color: 0x78807a, position: [3.75, 2.06, -3.55], size: [0.68, 0.55, 0.6] },
  { id: 'spark-plugs', label: 'Spark plugs', short: 'SPARK PLUGS', color: 0xb9b29a, position: [0.1, 0.7, -2.5], size: [0.75, 0.3, 0.35] },
];
const partMeshes = new Map();
const interactables = [];
const hiddenTargetMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
const bedTarget = box(scene, 'bed-interaction', 3.8, 1.35, 0.72, 1.6, 1.8, 0.35, hiddenTargetMaterial, { castShadow: false });
bedTarget.userData = { kind: 'bed', label: 'Bed', action: 'sleep' };
interactables.push(bedTarget);

const wrenchPickup = group(garage, -4.25, 1.17, -3.4);
const wrenchShape = new THREE.Shape();
wrenchShape.moveTo(-0.54, -0.055);
wrenchShape.lineTo(0.13, -0.055);
wrenchShape.lineTo(0.26, -0.12);
wrenchShape.lineTo(0.22, -0.3);
wrenchShape.lineTo(0.43, -0.43);
wrenchShape.lineTo(0.61, -0.25);
wrenchShape.lineTo(0.52, -0.08);
wrenchShape.lineTo(0.4, 0);
wrenchShape.lineTo(0.52, 0.08);
wrenchShape.lineTo(0.61, 0.25);
wrenchShape.lineTo(0.43, 0.43);
wrenchShape.lineTo(0.22, 0.3);
wrenchShape.lineTo(0.26, 0.12);
wrenchShape.lineTo(0.13, 0.055);
wrenchShape.lineTo(-0.54, 0.055);
wrenchShape.closePath();
const wrenchMesh = new THREE.Mesh(
  new THREE.ExtrudeGeometry(wrenchShape, { depth: 0.07, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.025, bevelThickness: 0.018 }),
  chromeMat,
);
wrenchMesh.rotation.x = -Math.PI / 2;
wrenchMesh.position.y = 0.03;
wrenchMesh.castShadow = true;
wrenchPickup.add(wrenchMesh);
wrenchPickup.userData = { kind: 'tool', label: 'Mechanic wrench', action: 'tool' };
wrenchPickup.traverse(o => { if (o.isMesh) o.userData.root = wrenchPickup; });
interactables.push(wrenchPickup);

function makePart(def) {
  const g = group(garage, ...def.position);
  if (def.wheel) {
    addDetailedWheel(g);
  } else {
    box(g, def.id, 0, 0, 0, ...def.size, material(def.color, 0.62, { metalness: 0.18 }));
    if (def.id === 'engine') {
      for (let i = 0; i < 3; i++) box(g, 'engine-cover', -0.3 + i * 0.3, 0.42, 0, 0.12, 0.12, 0.75, metalMat);
      cylinder(g, 0.57, 0.05, 0, 0.16, 0.16, 0.22, metalMat, 12, [0, 0, Math.PI / 2]);
    } else if (def.id === 'battery') {
      box(g, 'battery-terminal', -0.17, 0.36, 0, 0.1, 0.06, 0.1, redMat);
      box(g, 'battery-terminal', 0.17, 0.36, 0, 0.1, 0.06, 0.1, metalMat);
    } else if (def.id === 'radiator') {
      for (let i = 0; i < 8; i++) box(g, 'radiator-fin', -0.46 + i * 0.13, 0, 0.13, 0.035, 0.64, 0.035, metalMat);
      box(g, 'radiator-cap', 0.38, 0.39, 0, 0.18, 0.08, 0.18, metalMat);
    } else if (def.id === 'alternator') {
      cylinder(g, 0.02, 0, 0.32, 0.2, 0.2, 0.1, metalMat, 12, [Math.PI / 2, 0, 0]);
    } else if (def.id === 'spark-plugs') {
      for (let i = 0; i < 4; i++) cylinder(g, -0.27 + i * 0.18, 0.23, 0, 0.04, 0.055, 0.24, whiteMat, 8);
    }
  }
  g.userData = { kind: 'part', partId: def.id, label: def.label, action: 'pick' };
  g.traverse(o => { if (o.isMesh) o.userData.root = g; });
  interactables.push(g);
  partMeshes.set(def.id, g);
}
partDefinitions.forEach(makePart);

// A rusty project car waiting just outside the garage.
const car = group(scene, -16, 0, 4);
car.rotation.y = Math.PI / 2;
const bodyProfile = new THREE.Shape();
bodyProfile.moveTo(-2.36, 0.45);
bodyProfile.lineTo(-2.14, 0.45);
bodyProfile.quadraticCurveTo(-2.14, 1.07, -1.55, 1.07);
bodyProfile.quadraticCurveTo(-0.96, 1.07, -0.96, 0.45);
bodyProfile.lineTo(0.96, 0.45);
bodyProfile.quadraticCurveTo(0.96, 1.07, 1.55, 1.07);
bodyProfile.quadraticCurveTo(2.14, 1.07, 2.14, 0.45);
bodyProfile.lineTo(2.36, 0.45);
bodyProfile.lineTo(2.4, 0.96);
bodyProfile.lineTo(2.17, 1.2);
bodyProfile.lineTo(1.05, 1.34);
bodyProfile.lineTo(0.82, 1.31);
bodyProfile.lineTo(0.53, 0.88);
bodyProfile.lineTo(-0.74, 0.88);
bodyProfile.lineTo(-1.04, 1.31);
bodyProfile.lineTo(-1.35, 1.34);
bodyProfile.lineTo(-1.78, 1.25);
bodyProfile.lineTo(-2.34, 1.12);
bodyProfile.closePath();
const bodyGeometry = new THREE.ExtrudeGeometry(bodyProfile, {
  depth: 2.06, steps: 1, bevelEnabled: true, bevelSegments: 3, bevelThickness: 0.045, bevelSize: 0.035,
});
bodyGeometry.translate(0, 0, -1.03);
const carBase = new THREE.Mesh(bodyGeometry, bodyPaintMat);
carBase.name = 'sculpted-body-shell';
carBase.castShadow = true;
carBase.receiveShadow = true;
car.add(carBase);

const hoodClosedAngle = -0.125;
const hoodAssembly = group(car, 0.98, 1.34, 0);
hoodAssembly.rotation.z = hoodClosedAngle;
roundedBox(hoodAssembly, 'hood-panel', 0.6, 0, 0, 1.18, 0.12, 1.82, bodyPaintMat, 0.055);
const trunkPanel = roundedBox(car, 'trunk-panel', -1.88, 1.28, 0, 0.78, 0.11, 1.82, bodyPaintMat, 0.05);
trunkPanel.rotation.z = 0.24;
roundedBox(car, 'roof', -0.18, 2.22, 0, 2.02, 0.13, 1.72, bodyPaintMat, 0.06);

const windshield = box(car, 'windshield', 0.91, 1.84, 0, 0.055, 0.68, 1.62, glassMat);
windshield.rotation.z = -0.31;
const rearWindow = box(car, 'rear-window', -1.13, 1.82, 0, 0.055, 0.62, 1.53, glassMat);
rearWindow.rotation.z = 0.34;
const tailLightMaterials = [];
for (const side of [-1, 1]) {
  const z = side * 0.98;
  const sideWindowShape = new THREE.Shape();
  sideWindowShape.moveTo(-0.98, 1.62);
  sideWindowShape.lineTo(0.55, 1.62);
  sideWindowShape.lineTo(0.48, 2.11);
  sideWindowShape.lineTo(-0.72, 2.11);
  sideWindowShape.closePath();
  const sideWindow = new THREE.Mesh(new THREE.ShapeGeometry(sideWindowShape), glassMat);
  sideWindow.name = 'side-window';
  sideWindow.position.z = z;
  sideWindow.castShadow = false;
  sideWindow.receiveShadow = true;
  car.add(sideWindow);

  for (const x of [-0.98, -0.18, 0.55]) {
    roundedBox(car, 'window-pillar', x, 1.86, side * 0.99, 0.075, 0.58, 0.075, bodyPaintMat, 0.018);
  }
  tube(car, [
    [-0.98, 1.62, z],
    [0.55, 1.62, z],
    [0.48, 2.11, z],
    [-0.72, 2.11, z],
    [-0.98, 1.62, z],
  ], 0.018, chromeMat);
  roundedBox(car, 'door-panel', -0.18, 1.02, side * 1.02, 1.43, 0.47, 0.065, bodyPaintMat, 0.025);
  box(car, 'door-seam-front', 0.57, 1.03, side * 1.06, 0.018, 0.48, 0.018, material(0x433830, 0.78));
  box(car, 'door-seam-rear', -0.92, 1.03, side * 1.06, 0.018, 0.48, 0.018, material(0x433830, 0.78));
  roundedBox(car, 'window-bright-trim', -0.16, 1.59, side * 1.005, 1.38, 0.035, 0.035, chromeMat, 0.012);
  roundedBox(car, 'door-handle', 0.34, 1.15, side * 1.06, 0.2, 0.055, 0.045, chromeMat, 0.018);
  cylinder(car, 0.48, 1.15, side * 1.116, 0.025, 0.025, 0.012, metalMat, 10, [Math.PI / 2, 0, 0]);
  const mirrorStem = roundedBox(car, 'mirror-stem', 0.69, 1.42, side * 1.05, 0.24, 0.035, 0.035, metalMat, 0.012);
  mirrorStem.rotation.z = 0.24;
  roundedBox(car, 'side-mirror', 0.8, 1.5, side * 1.13, 0.24, 0.16, 0.13, bodyPaintMat, 0.04);
  box(car, 'mirror-glass', 0.8, 1.5, side * 1.2, 0.17, 0.105, 0.014, glassMat);
  roundedBox(car, 'front-headlamp', 2.37, 1.02, side * 0.66, 0.13, 0.27, 0.43, material(0xe6d9ac, 0.2, { emissive: 0x332711, emissiveIntensity: 0.18 }), 0.06);
  roundedBox(car, 'front-indicator', 2.35, 0.96, side * 0.91, 0.09, 0.12, 0.17, material(0xc78345, 0.35, { emissive: 0x321500 }), 0.035);
  const tailLightMaterial = material(0x9f4334, 0.28, { emissive: 0x260803, emissiveIntensity: 0.12 });
  tailLightMaterials.push(tailLightMaterial);
  roundedBox(car, 'tail-light', -2.38, 1.05, side * 0.72, 0.09, 0.31, 0.38, tailLightMaterial, 0.04);
}

const grille = roundedBox(car, 'front-grille', 2.405, 0.94, 0, 0.035, 0.39, 0.82, material(0x202522, 0.62), 0.015);
for (let i = 0; i < 7; i++) roundedBox(car, 'grille-slat', 2.43, 0.78 + i * 0.052, 0, 0.025, 0.018, 0.7, chromeMat, 0.007);
roundedBox(car, 'front-bumper', 2.42, 0.61, 0, 0.17, 0.17, 2.2, chromeMat, 0.055);
roundedBox(car, 'rear-bumper', -2.4, 0.61, 0, 0.17, 0.17, 2.2, chromeMat, 0.055);
for (const z of [-0.65, 0.65]) {
  box(car, 'bumper-rubber', 2.52, 0.62, z, 0.055, 0.12, 0.19, rubberMat);
  box(car, 'bumper-rubber', -2.5, 0.62, z, 0.055, 0.12, 0.19, rubberMat);
}
roundedBox(car, 'front-plate', 2.52, 0.72, 0, 0.025, 0.17, 0.53, whiteMat, 0.012);
roundedBox(car, 'rear-plate', -2.51, 0.73, 0, 0.025, 0.17, 0.53, whiteMat, 0.012);
box(car, 'front-plate-text', 2.54, 0.72, 0, 0.012, 0.025, 0.23, blueMat);
box(car, 'rear-plate-text', -2.53, 0.72, 0, 0.012, 0.025, 0.23, blueMat);
const exhaust = cylinder(car, -2.21, 0.38, 0.57, 0.075, 0.075, 0.32, chromeMat, 12, [0, 0, Math.PI / 2]);
const chassisMat = material(0x343936, 0.72, { metalness: 0.42 });
for (const z of [-0.66, 0.66]) roundedBox(car, 'chassis-rail', -0.05, 0.34, z, 3.9, 0.14, 0.13, chassisMat, 0.045);
for (const x of [-1.65, -0.2, 1.15]) roundedBox(car, 'chassis-crossmember', x, 0.32, 0, 0.16, 0.12, 1.3, chassisMat, 0.045);
cylinder(car, -0.2, 0.39, 0, 0.055, 0.055, 2.2, metalMat, 12, [0, 0, Math.PI / 2]);
cylinder(car, -1.72, 0.35, 0.56, 0.12, 0.12, 0.38, material(0x6b716e, 0.42, { metalness: 0.72 }), 16, [0, 0, Math.PI / 2]);
box(car, 'fuel-tank-strap', -1.72, 0.31, 0, 0.07, 0.12, 1.55, metalMat);
box(car, 'fuel-tank-strap', -1.28, 0.31, 0, 0.07, 0.12, 1.55, metalMat);
tube(car, [[-1.85,0.35,0.56],[-1.3,0.34,0.56],[-0.55,0.34,0.56]], 0.035, chromeMat);
for (const side of [-1, 1]) {
  for (const x of [-1.55, 1.55]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.59, 0.035, 8, 32, Math.PI), bodyPaintMat);
    arch.position.set(x, 0.49, side * 1.06);
    arch.castShadow = true;
    car.add(arch);
  }
  for (let i = 0; i < 3; i++) {
    roundedBox(hoodAssembly, 'hood-vent', 0.24 + i * 0.15, 0.075, side * 0.55, 0.085, 0.018, 0.18, metalMat, 0.007);
  }
  roundedBox(car, 'side-protection-strip', -0.15, 0.93, side * 1.055, 1.55, 0.045, 0.04, chromeMat, 0.015);
  roundedBox(car, 'rear-reflector', -2.38, 0.88, side * 0.88, 0.055, 0.08, 0.15, material(0xc78345, 0.3), 0.02);
}
for (const z of [-0.34, 0.34]) {
  const wiper = roundedBox(car, 'windscreen-wiper', 0.88, 1.57, z, 0.34, 0.018, 0.022, rubberMat, 0.008);
  wiper.rotation.z = -0.12;
}

const cabinFloor = roundedBox(car, 'cabin-floor', -0.16, 0.66, 0, 2.35, 0.12, 1.72, material(0x292c28, 0.93), 0.04);
const seatFabric = material(0x333b35, 0.96);
const seatSide = material(0x242a26, 0.92);
for (const side of [-1, 1]) {
  roundedBox(car, 'seat-cushion', -0.12, 0.88, side * 0.47, 0.8, 0.2, 0.67, seatFabric, 0.09);
  const seatBack = roundedBox(car, 'seat-back', -0.58, 1.35, side * 0.47, 0.22, 0.88, 0.69, seatFabric, 0.09);
  seatBack.rotation.z = -0.08;
  roundedBox(car, 'seat-headrest', -0.67, 1.91, side * 0.47, 0.25, 0.28, 0.45, seatSide, 0.08);
  roundedBox(car, 'seat-side-bolster', -0.15, 0.98, side * 0.78, 0.63, 0.28, 0.11, seatSide, 0.045);
  for (let seam = 0; seam < 3; seam++) {
    box(car, 'seat-stitch', -0.69 + seam * 0.1, 1.37, side * 0.47, 0.012, 0.62, 0.012, material(0x63685e));
  }
  roundedBox(car, 'interior-door-card', -0.18, 0.99, side * 0.96, 1.28, 0.25, 0.045, seatSide, 0.018);
  roundedBox(car, 'interior-door-pull', -0.18, 1.11, side * 1.0, 0.28, 0.035, 0.035, chromeMat, 0.012);
  const belt = roundedBox(car, 'seatbelt', -0.42, 1.39, side * 0.83, 0.045, 0.72, 0.035, material(0x9b8d6e), 0.015);
  belt.rotation.z = -0.42;
  roundedBox(car, 'seatbelt-buckle', -0.02, 0.92, side * 0.76, 0.07, 0.11, 0.08, redMat, 0.02);
}
for (const side of [-1, 1]) roundedBox(car, 'rubber-floor-mat', -0.03, 0.74, side * 0.47, 1.45, 0.035, 0.62, rubberMat, 0.012);
roundedBox(car, 'dashboard', 0.79, 1.45, 0, 0.39, 0.38, 1.75, material(0x292e2b, 0.76), 0.07);
roundedBox(car, 'dash-top', 0.72, 1.66, 0, 0.43, 0.07, 1.8, seatSide, 0.03);
for (const z of [-0.7, 0.7]) {
  roundedBox(car, 'dashboard-air-vent', 0.995, 1.48, z, 0.045, 0.12, 0.28, material(0x111513), 0.018);
  for (let i = 0; i < 3; i++) box(car, 'air-vent-slat', 1.02, 1.45 + i * 0.03, z, 0.015, 0.008, 0.22, chromeMat);
}
for (const z of [-0.4, 0.05, 0.42]) {
  cylinder(car, 0.995, 1.56, z, 0.13, 0.13, 0.04, material(0x121615, 0.4), 24, [0, 0, Math.PI / 2]);
  cylinder(car, 1.019, 1.56, z, 0.092, 0.092, 0.012, material(0xd0c8ac, 0.35), 24, [0, 0, Math.PI / 2]);
  cylinder(car, 1.028, 1.56, z, 0.012, 0.012, 0.055, redMat, 8, [0, 0, Math.PI / 2]);
}
const steeringAssembly = group(car, 0.42, 1.51, -0.52);
steeringAssembly.rotation.y = -Math.PI / 2;
const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 10, 32), rubberMat);
steeringWheel.castShadow = true;
steeringAssembly.add(steeringWheel);
for (let i = 0; i < 3; i++) {
  const spoke = roundedBox(steeringAssembly, 'steering-spoke', 0, 0.12, 0, 0.035, 0.23, 0.035, chromeMat, 0.012);
  spoke.rotation.z = i * Math.PI * 2 / 3;
}
const steeringHub = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), seatSide);
steeringAssembly.add(steeringHub);
roundedBox(car, 'gear-stick', -0.02, 0.94, -0.24, 0.045, 0.38, 0.045, chromeMat, 0.018);
const gearKnob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), seatSide);
gearKnob.position.set(-0.02, 1.15, -0.24);
gearKnob.castShadow = true;
car.add(gearKnob);
roundedBox(car, 'rear-view-mirror-stem', 0.24, 2.05, 0, 0.045, 0.28, 0.045, chromeMat, 0.015);
roundedBox(car, 'rear-view-mirror', 0.22, 2.0, 0, 0.07, 0.12, 0.37, material(0x52615d, 0.18, { metalness: 0.3 }), 0.025);
for (const [x, z] of [[0.56, -0.67], [0.59, -0.37], [0.53, -0.08]]) {
  const pedal = roundedBox(car, 'pedal', x, 0.82, z, 0.045, 0.18, 0.14, metalMat, 0.02);
  pedal.rotation.z = -0.18;
}
const headlightLamps = [];
for (const z of [-0.62, 0.62]) {
  const lamp = new THREE.SpotLight(0xffedc4, 0, 42, 0.34, 0.45, 1.4);
  lamp.position.set(2.3, 0.98, z);
  const aim = new THREE.Object3D();
  aim.position.set(13, 0.1, z * 2.5);
  car.add(aim);
  lamp.target = aim;
  car.add(lamp);
  headlightLamps.push(lamp);
}
const installed = new Set();
const activeWrenches = [];
const wheelMounts = [
  [-1.55, 0.48, -1.02], [1.55, 0.48, -1.02],
  [-1.55, 0.48, 1.02], [1.55, 0.48, 1.02],
];
const wheelIds = ['rear-left-wheel', 'front-left-wheel', 'rear-right-wheel', 'front-right-wheel'];
const installedVisuals = new Map();
const supportStands = wheelMounts.map(([x, y, z]) => {
  const stand = group(car, x, 0, z);
  box(stand, 'jack-stand-foot', 0, 0.08, 0, 0.48, 0.12, 0.48, material(0x453e32));
  cylinder(stand, 0, 0.29, 0, 0.09, 0.2, 0.42, material(0x984b37), 6);
  box(stand, 'jack-stand-saddle', 0, 0.51, 0, 0.34, 0.08, 0.34, material(0x984b37));
  return stand;
});
const partLabelMesh = (text, x, y, z, parent) => {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ede4ce'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(text, 128, 42);
  const texture = new THREE.CanvasTexture(canvas);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
  label.position.set(x, y, z); parent.add(label);
};
partLabelMesh('PROJECT CAR', -16, 3.15, 4, scene);
car.userData = { kind: 'car', label: 'Project car', action: 'car', seat: new THREE.Vector3(-0.32, 1.65, -0.48) };
car.traverse(o => { if (o.isMesh) o.userData.root = car; });
interactables.push(car);
const hoodTarget = box(car, 'hood-interaction', 1.55, 1.48, 0, 1.35, 0.45, 1.65, hiddenTargetMaterial, { castShadow: false });
hoodTarget.userData = { kind: 'hood', label: 'Hood', action: 'hood', root: hoodTarget };
interactables.push(hoodTarget);

// Nearby grocery store with a readable facade and stocked shelves in the doorway.
const shop = group(scene, 25, 0, -15);
box(shop, 'shop-floor', 0, 0.06, 0, 11, 0.18, 10, concreteMat);
box(shop, 'shop-back', 0, 2.1, -4.85, 11, 4.2, 0.3, material(0xd0c3a2));
box(shop, 'shop-left', -5.35, 2.1, 0, 0.3, 4.2, 10, material(0xd0c3a2));
box(shop, 'shop-right', 5.35, 2.1, 0, 0.3, 4.2, 10, material(0xd0c3a2));
box(shop, 'shop-roof', 0, 4.3, 0, 11.4, 0.3, 10.5, material(0x6a6859));
box(scene, 'market-parking', 25, -0.015, -23.2, 15, 0.07, 7.3, dirtMat, { castShadow: false });
box(shop, 'shop-front-left', -3.6, 2, 4.85, 3.5, 4, 0.25, material(0xd0c3a2));
box(shop, 'shop-front-right', 3.6, 2, 4.85, 3.5, 4, 0.25, material(0xd0c3a2));
box(shop, 'shop-sign', 0, 3.55, 5.05, 3.3, 0.76, 0.16, material(0x324a3a));
partLabelMesh('K-MARKET', 25, 3.62, -9.83, scene);
box(shop, 'shop-window', -3.6, 2.35, 5, 2.8, 1.35, 0.08, glassMat);
box(shop, 'shop-door', 0, 1.95, 4.84, 1.3, 3.8, 0.12, glassMat);
for (let row = 0; row < 3; row++) {
  box(shop, 'market-shelf', 2.4, 0.8 + row * 0.8, -1.5, 3.6, 0.09, 0.7, darkWoodMat);
  for (let i = 0; i < 5; i++) box(shop, 'market-goods', 1 + i * 0.67, 1.05 + row * 0.8, -1.5, 0.28, 0.35, 0.32, [redMat, material(0xe0bb67), blueMat, material(0x9aaf73), material(0x725440)][i]);
}
const shopTarget = box(shop, 'shop-interact', 0, 1.4, 4.7, 3, 2.5, 0.45, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), { castShadow: false });
shopTarget.userData = { kind: 'shop', label: 'K-Market', action: 'shop' };
interactables.push(shopTarget);

// A nearby parked car makes the settlement feel lived in.
const parked = group(scene, 32, 0, -22.5);
box(parked, 'parked-body', 0, 0.75, 0, 4.2, 0.75, 1.9, material(0x52646a));
box(parked, 'parked-roof', -0.2, 1.6, 0, 1.8, 0.8, 1.5, material(0x596f73));
box(parked, 'parked-glass', 0.62, 1.55, 0, 0.05, 0.55, 1.42, glassMat, { rotationY: -0.18 });
for (const x of [-1.35, 1.35]) for (const z of [-1, 1]) {
  const wheel = group(parked, x, 0.48, z);
  if (z < 0) wheel.rotation.y = Math.PI;
  addDetailedWheel(wheel, 0.39, 0.22);
}

// Tall pines and low shrubs frame the playable area.
function makeTree(x, z, scale = 1) {
  const g = group(scene, x, 0, z);
  cylinder(g, 0, 1.7 * scale, 0, 0.18 * scale, 0.25 * scale, 3.4 * scale, darkWoodMat, 7);
  for (let i = 0; i < 3; i++) {
    const h = (2.1 - i * 0.48) * scale;
    const cone = new THREE.Mesh(new THREE.ConeGeometry((1.45 - i * 0.35) * scale, h, 7), material(i === 1 ? 0x466144 : 0x506c4b));
    cone.position.set(0, (2.3 + i * 0.72) * scale, 0);
    cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
  }
}
const treePositions = [
  [-31,-18,1.3],[-30,-6,1],[-29,12,1.2],[-25,20,1],[-22,28,1.25],[-8,22,1.2],
  [7,20,1.4],[15,17,1.1],[38,6,1.3],[42,-4,1.1],[44,-20,1.2],[15,-4,1],
  [12,-42,1.3],[-8,-42,1.3],[-34,-38,1.4],[51,-38,1.2],[55,14,1.4],
];
for (const [x, z, s] of treePositions) makeTree(x, z, s);
for (let i = 0; i < 24; i++) {
  const x = -48 + (i * 13.7) % 100;
  const z = -60 + (i * 17.3) % 112;
  if (Math.abs(x + 16) < 9 && z > -12 && z < 12) continue;
  const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.16, 0), material(i % 2 ? 0x718051 : 0x82905c));
  shrub.position.set(x, 0.35, z); shrub.castShadow = true; scene.add(shrub);
}

// Utility pole and warm lights along the lane.
const streetLights = [];
for (const x of [-31, -8, 15, 38, 61]) {
  box(scene, 'power-pole', x, 4, -26, 0.14, 8, 0.14, darkWoodMat);
  box(scene, 'pole-arm', x, 7.6, -26, 2.2, 0.12, 0.12, darkWoodMat);
  box(scene, 'lamp-housing', x + 0.8, 7.45, -26, 0.42, 0.12, 0.28, material(0x44483f));
  const lamp = new THREE.PointLight(0xffdca2, 0, 16, 2);
  lamp.position.set(x + 0.8, 7.2, -26);
  scene.add(lamp);
  streetLights.push(lamp);
}

const requiredParts = [
  'engine', 'battery', 'fuel-tank', 'radiator', 'alternator', 'spark-plugs',
  'front-left-wheel', 'front-right-wheel', 'rear-left-wheel', 'rear-right-wheel',
];
const totalRequired = requiredParts.length;
const partNames = Object.fromEntries(partDefinitions.map(p => [p.id, p.label]));
const inventory = new Set();
let hasWrench = false;
let cash = 450;
let foodStock = 0;
let drinkStock = 0;
let hunger = 82;
let thirst = 70;
let energy = 100;
let simulationMinutes = 10 * 60 + 24;
let fuelLitres = 32;
let distanceKm = 0;
let driving = false;
let hoodOpen = false;
let engineRunning = false;
let headlightsOn = false;
let speed = 0;
let uiElapsed = 0;
let toastTimer;
const keys = new Set();
const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);
let target = null;
let yaw = 0;
let pitch = 0;
let walkBob = 0;

const el = {
  prompt: document.querySelector('#interact-prompt'),
  promptText: document.querySelector('#prompt-text'),
  toast: document.querySelector('#toast'),
  progressFill: document.querySelector('#progress-fill'),
  partCount: document.querySelector('#part-count'),
  progressPercent: document.querySelector('#progress-percent'),
  toolStatus: document.querySelector('#tool-status'),
  partList: document.querySelector('#part-list'),
  money: document.querySelector('#money'),
  location: document.querySelector('#location-name'),
  startHint: document.querySelector('#start-hint'),
  banner: document.querySelector('#built-banner'),
  driveHud: document.querySelector('#drive-hud'),
  speed: document.querySelector('#speed-readout'),
  fuel: document.querySelector('#fuel-readout'),
  odometer: document.querySelector('#odometer-readout'),
  engineState: document.querySelector('#engine-state'),
  mapPlayer: document.querySelector('.map-player'),
  weekday: document.querySelector('#weekday'),
  clock: document.querySelector('#clock'),
  hungerFill: document.querySelector('#hunger-fill'),
  thirstFill: document.querySelector('#thirst-fill'),
  energyFill: document.querySelector('#energy-fill'),
  hungerValue: document.querySelector('#hunger-value'),
  thirstValue: document.querySelector('#thirst-value'),
  energyValue: document.querySelector('#energy-value'),
  foodStock: document.querySelector('#food-stock'),
  drinkStock: document.querySelector('#drink-stock'),
};

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('visible'), 2600);
}
function updateProgress() {
  const count = installed.size;
  const percent = Math.round(count / totalRequired * 100);
  el.progressFill.style.width = `${percent}%`;
  el.partCount.textContent = `${count} / ${totalRequired} PARTS INSTALLED`;
  el.progressPercent.textContent = `${percent}%`;
  el.partList.innerHTML = requiredParts.map(id => `<div class="part-item ${installed.has(id) ? 'done' : ''}">${partNames[id].toUpperCase()}</div>`).join('');
}
updateProgress();

function updateNeedsHud() {
  for (const [value, fill, label] of [
    [hunger, el.hungerFill, el.hungerValue],
    [thirst, el.thirstFill, el.thirstValue],
    [energy, el.energyFill, el.energyValue],
  ]) {
    fill.style.width = `${Math.max(0, value)}%`;
    fill.style.background = value < 25 ? '#bd715b' : '';
    label.textContent = `${Math.round(value)}%`;
  }
  el.foodStock.textContent = `FOOD · ${foodStock}`;
  el.drinkStock.textContent = `DRINK · ${drinkStock}`;
}

function updateClockAndLight() {
  const day = Math.floor(simulationMinutes / 1440);
  const dayMinutes = simulationMinutes % 1440;
  const hour = Math.floor(dayMinutes / 60);
  const minute = Math.floor(dayMinutes % 60);
  const weekdayNames = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const hour12 = hour % 12 || 12;
  el.weekday.textContent = `${weekdayNames[day % 7]} · DAY ${day + 1}`;
  el.clock.textContent = `${hour12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'} · 22°C`;
  const sunElevation = Math.sin((hour + minute / 60 - 6) / 12 * Math.PI);
  const daylight = Math.max(0, sunElevation);
  sun.position.set(-25, sunElevation * 34, 17);
  sky.material.uniforms.sunPosition.value.copy(sun.position).normalize();
  sun.intensity = 0.08 + daylight * 2.32;
  hemisphere.intensity = 0.12 + daylight * 1.33;
  scene.background.setRGB(0.055 + daylight * 0.56, 0.075 + daylight * 0.63, 0.11 + daylight * 0.58);
  scene.fog.color.copy(scene.background);
  bedsideLamp.intensity = daylight < 0.18 ? 1.1 : 0.08;
  streetLights.forEach(light => { light.intensity = daylight < 0.12 ? 0.85 : 0; });
}

function nearestLabel(object) {
  const p = new THREE.Vector3();
  object.getWorldPosition(p);
  const distance = camera.position.distanceTo(p);
  if (distance > 4.3) return null;
  if (object.userData.action === 'tool') return hasWrench ? null : 'Take the wrench from the toolbox';
  if (object.userData.action === 'pick') {
    return inventory.has(object.userData.partId) ? null : `Pick up ${object.userData.label}`;
  }
  if (object.userData.action === 'car') {
    if (driving) return 'Get out of the car';
    if (installed.size === totalRequired) return 'Take the wheel';
    const carried = requiredParts.find(id => inventory.has(id) && !installed.has(id));
    if (carried) {
      if (!hasWrench) return 'Get the wrench from the garage toolbox first';
      const underBonnet = ['engine', 'battery', 'radiator', 'alternator', 'spark-plugs'].includes(carried);
      return underBonnet && !hoodOpen ? `Open the bonnet to fit ${partNames[carried]}` : `Install ${partNames[carried]}`;
    }
    return `${totalRequired - installed.size} parts still needed`;
  }
  if (object.userData.action === 'shop') return 'Shop · E groceries $25 · F drinks $8 · G fuel $40';
  if (object.userData.action === 'sleep') return 'Sleep until morning';
  if (object.userData.action === 'hood') return driving ? null : hoodOpen ? 'Close the bonnet' : 'Open the bonnet';
  return null;
}

function getTarget() {
  raycaster.setFromCamera(center, camera);
  const hits = raycaster.intersectObjects(interactables, true);
  for (const hit of hits) {
    const root = hit.object.userData.root || hit.object;
    if (!root.userData.action) continue;
    const label = nearestLabel(root);
    if (label) return { object: root, label };
  }
  return null;
}

function makeInstalledWheel(id, mountIndex) {
  const g = group(car, ...wheelMounts[mountIndex]);
  if (wheelMounts[mountIndex][2] < 0) g.rotation.y = Math.PI;
  addDetailedWheel(g);
  supportStands[mountIndex].visible = false;
  installedVisuals.set(id, g);
  addSuspension(mountIndex);
}
function addSuspension(mountIndex) {
  const [x, , z] = wheelMounts[mountIndex];
  const innerZ = -Math.sign(z) * 0.43;
  const suspension = group(car, x, 0, z);
  cylinder(suspension, 0, 0.63, innerZ, 0.055, 0.075, 0.7, chromeMat, 12);
  const springMaterial = material(0x9d6949, 0.55, { metalness: 0.5 });
  for (let i = 0; i < 6; i++) {
    const spring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.016, 6, 12), springMaterial);
    spring.position.set(0, 0.36 + i * 0.09, innerZ);
    spring.rotation.x = Math.PI / 2;
    suspension.add(spring);
  }
  roundedBox(suspension, 'lower-control-arm', 0, 0.27, innerZ * 0.48, 0.09, 0.09, 0.74, metalMat, 0.025);
}
function addFastener(parent, x, y, z, size = 0.045) {
  cylinder(parent, x, y, z, size, size, 0.012, metalMat, 16);
  cylinder(parent, x, y + 0.014, z, size * 0.62, size * 0.62, 0.026, boltMat, 6);
}
function showWrenchWork(id) {
  const positions = {
    engine: [1.38, 1.38, 0],
    battery: [1.15, 1.57, -0.66],
    'fuel-tank': [-1.7, 0.7, 0],
    radiator: [1.82, 1.32, 0],
    alternator: [1.08, 1.49, 0.66],
    'spark-plugs': [1.42, 1.58, 0.25],
    'front-left-wheel': [-1.55, 0.72, -1.02],
    'front-right-wheel': [1.55, 0.72, -1.02],
    'rear-left-wheel': [-1.55, 0.72, 1.02],
    'rear-right-wheel': [1.55, 0.72, 1.02],
  };
  const work = group(car, ...positions[id]);
  work.add(wrenchMesh.clone());
  activeWrenches.push({ object: work, elapsed: 0 });
}
function installPart(id) {
  if (installed.has(id)) return;
  if (id.includes('wheel')) {
    const index = wheelIds.indexOf(id);
    makeInstalledWheel(id, index);
  } else if (id === 'engine') {
    const engine = roundedBox(car, 'installed-engine', 1.38, 0.98, 0, 1.18, 0.65, 1.12, material(0x515b53, 0.55, { metalness: 0.35 }), 0.1);
    engine.userData.installed = true;
    for (const x of [1.02, 1.74]) for (const z of [-0.42, 0.42]) addFastener(car, x, 0.67, z);
    for (let i = 0; i < 4; i++) roundedBox(car, 'engine-cover-rib', 1.25 + i * 0.18, 1.33, 0, 0.035, 0.06, 0.85, metalMat, 0.012);
    tube(car, [[1.63,1.32,-0.43],[1.92,1.35,-0.45],[2.02,1.16,-0.5]], 0.045, rubberMat);
    tube(car, [[1.64,1.27,0.42],[1.9,1.31,0.47],[2.02,1.09,0.48]], 0.038, rubberMat);
  } else if (id === 'battery') {
    roundedBox(car, 'installed-battery', 1.15, 1.33, -0.66, 0.47, 0.38, 0.38, material(0x343a35), 0.05);
    addFastener(car, 1.02, 1.14, -0.8, 0.035);
    addFastener(car, 1.28, 1.14, -0.8, 0.035);
    box(car, 'battery-positive', 1.05, 1.54, -0.66, 0.09, 0.045, 0.09, redMat);
    tube(car, [[1.05,1.56,-0.66],[0.92,1.48,-0.55],[0.79,1.42,-0.25]], 0.018, redMat);
    box(car, 'battery-negative', 1.25, 1.54, -0.66, 0.09, 0.045, chromeMat);
    tube(car, [[1.25,1.56,-0.66],[1.3,1.38,-0.72],[0.9,0.43,-0.7]], 0.016, rubberMat);
  } else if (id === 'fuel-tank') {
    box(car, 'installed-fuel-tank', -1.7, 0.46, 0, 0.9, 0.3, 1.5, material(0x777d72, 0.55, { metalness: 0.4 }));
    for (const x of [-1.72, -1.28]) for (const z of [-0.68, 0.68]) addFastener(car, x, 0.4, z, 0.035);
  } else if (id === 'radiator') {
    const radiator = box(car, 'installed-radiator', 1.82, 0.89, 0, 0.18, 0.72, 1.2, material(0x566a68, 0.52, { metalness: 0.5 }));
    for (const x of [1.7, 1.94]) for (const z of [-0.48, 0.48]) addFastener(car, x, 1.27, z, 0.035);
    for (let i = 0; i < 9; i++) box(car, 'radiator-fin', 1.93, 0.58 + i * 0.075, -0.5, 0.03, 0.025, 1, metalMat);
    tube(car, [[1.78,1.21,-0.48],[1.64,1.41,-0.42],[1.95,1.36,-0.42]], 0.045, rubberMat);
    tube(car, [[1.78,0.59,0.48],[1.59,0.52,0.42],[1.48,0.68,0.36]], 0.04, rubberMat);
    radiator.userData.installed = true;
  } else if (id === 'alternator') {
    cylinder(car, 1.08, 1.22, 0.66, 0.25, 0.25, 0.35, metalMat, 18, [Math.PI / 2, 0, 0]);
    cylinder(car, 1.08, 1.22, 0.86, 0.14, 0.14, 0.06, rubberMat, 18, [Math.PI / 2, 0, 0]);
    addFastener(car, 0.96, 0.95, 0.66, 0.03);
    addFastener(car, 1.2, 0.95, 0.66, 0.03);
  } else if (id === 'spark-plugs') {
    for (let i = 0; i < 4; i++) {
      cylinder(car, 1.18 + i * 0.18, 1.44, 0.25, 0.045, 0.06, 0.25, whiteMat, 8);
      cylinder(car, 1.18 + i * 0.18, 1.34, 0.25, 0.075, 0.075, 0.055, metalMat, 6);
    }
  }
  showWrenchWork(id);
  installed.add(id);
  const source = partMeshes.get(id);
  if (source) source.visible = false;
  updateProgress();
  if (installed.size === totalRequired) {
    el.banner.classList.add('visible');
    showToast('All the big bits are in. That old engine is ready for its first turn!');
  } else {
    showToast(`${partNames[id]} fitted. ${totalRequired - installed.size} more to go.`);
  }
}

function interact() {
  if (!target) return;
  const { object } = target;
  if (object.userData.action === 'tool') {
    hasWrench = true;
    object.visible = false;
    el.toolStatus.textContent = 'WRENCH · CARRIED';
    showToast('Wrench picked up. Bring it to the car to fasten each part.');
  } else if (object.userData.action === 'pick') {
    const id = object.userData.partId;
    if (inventory.has(id)) return;
    inventory.add(id);
    object.visible = false;
    showToast(`${partNames[id]} picked up. Take it to the project car.`);
  } else if (object.userData.action === 'hood') {
    if (driving) return;
    hoodOpen = !hoodOpen;
    showToast(hoodOpen ? 'Bonnet open. The engine bay is ready for a closer look.' : 'Bonnet latched shut.');
  } else if (object.userData.action === 'car') {
    if (driving) {
      driving = false;
      engineRunning = false;
      speed = 0;
      camera.position.set(car.position.x - 3.2, 1.68, car.position.z + 3.2);
      yaw = Math.PI / 4;
      el.driveHud.classList.remove('visible');
      showToast('Back on your own two feet.');
      return;
    }
    const partToInstall = requiredParts.find(id => inventory.has(id) && !installed.has(id));
    if (partToInstall) {
      if (!hasWrench) {
        showToast('You need the wrench from the garage toolbox to fasten parts.');
        return;
      }
      const underBonnet = ['engine', 'battery', 'radiator', 'alternator', 'spark-plugs'].includes(partToInstall);
      if (underBonnet && !hoodOpen) {
        showToast('Open the bonnet before fitting that engine-bay part.');
        return;
      }
      inventory.delete(partToInstall);
      installPart(partToInstall);
      return;
    }
    if (installed.size < totalRequired) {
      showToast(`The car needs ${totalRequired - installed.size} more parts. Check the garage shelves.`);
      return;
    }
    if (hoodOpen) return showToast('Close the bonnet before taking the car out.');
    driving = true;
    el.banner.classList.remove('visible');
    el.driveHud.classList.add('visible');
    camera.position.copy(car.userData.seat).applyQuaternion(car.quaternion).add(car.position);
    yaw = car.rotation.y - Math.PI / 2;
    showToast('You slide behind the wheel. Press R to turn the key.');
  } else if (object.userData.action === 'shop') {
    buySupplies('food');
  } else if (object.userData.action === 'sleep') {
    const currentDay = Math.floor(simulationMinutes / 1440);
    let wakeTime = currentDay * 1440 + 6 * 60;
    if (wakeTime <= simulationMinutes) wakeTime += 1440;
    simulationMinutes = wakeTime;
    energy = 100;
    hunger = Math.max(0, hunger - 18);
    thirst = Math.max(0, thirst - 24);
    showToast('A proper rest. The birds are up and there is work to do.');
    updateClockAndLight();
    updateNeedsHud();
  }
}

function buySupplies(type) {
  const cost = type === 'food' ? 25 : type === 'drink' ? 8 : 40;
  if (type === 'fuel' && fuelLitres >= 32) return showToast('The tank is already full.');
  if (cash < cost) return showToast('Not enough cash. You will need to earn a little first.');
  cash -= cost;
  if (type === 'food') foodStock += 3;
  else if (type === 'drink') drinkStock += 3;
  else fuelLitres = Math.min(32, fuelLitres + 20);
  el.money.textContent = `$ ${cash}`;
  updateNeedsHud();
  showToast(type === 'food' ? 'Pantry stocked: three meals for $25.' : type === 'drink' ? 'Three cold drinks for $8. Best keep them cool.' : 'A fuel can for the garage. Twenty litres for $40.');
}

function consume(type) {
  const isFood = type === 'food';
  const quantity = isFood ? foodStock : drinkStock;
  if (quantity <= 0) return showToast(isFood ? 'No food in your bag. K-Market is down the lane.' : 'Nothing to drink. Pick up a few at K-Market.');
  if (isFood) {
    foodStock -= 1;
    hunger = Math.min(100, hunger + 38);
    energy = Math.min(100, energy + 5);
  } else {
    drinkStock -= 1;
    thirst = Math.min(100, thirst + 42);
  }
  updateNeedsHud();
  showToast(isFood ? 'You eat a quick meal. Much better.' : 'A cold drink hits the spot.');
}

updateNeedsHud();
updateClockAndLight();

const mapCanvas = document.querySelector('#map-canvas');
const mapContext = mapCanvas.getContext('2d');
const mapBounds = { minX: -42, maxX: 48, minZ: -44, maxZ: 10 };
function mapPoint(x, z) {
  const padding = 18;
  return {
    x: padding + (x - mapBounds.minX) / (mapBounds.maxX - mapBounds.minX) * (mapCanvas.width - padding * 2),
    y: padding + (mapBounds.maxZ - z) / (mapBounds.maxZ - mapBounds.minZ) * (mapCanvas.height - padding * 2),
  };
}
function drawMapPath(points, color, width, dash = []) {
  mapContext.beginPath();
  points.forEach(([x, z], index) => {
    const point = mapPoint(x, z);
    if (index === 0) mapContext.moveTo(point.x, point.y);
    else mapContext.lineTo(point.x, point.y);
  });
  mapContext.strokeStyle = color;
  mapContext.lineWidth = width;
  mapContext.lineCap = 'round';
  mapContext.lineJoin = 'round';
  mapContext.setLineDash(dash);
  mapContext.stroke();
  mapContext.setLineDash([]);
}
function drawMapBuilding(x, z, width, depth, roofColor, label) {
  const center = mapPoint(x, z);
  const sizeX = width / (mapBounds.maxX - mapBounds.minX) * (mapCanvas.width - 36);
  const sizeY = depth / (mapBounds.maxZ - mapBounds.minZ) * (mapCanvas.height - 36);
  mapContext.fillStyle = 'rgba(27,30,25,.35)';
  mapContext.fillRect(center.x - sizeX / 2 + 3, center.y - sizeY / 2 + 4, sizeX, sizeY);
  mapContext.fillStyle = roofColor;
  mapContext.fillRect(center.x - sizeX / 2, center.y - sizeY / 2, sizeX, sizeY);
  mapContext.strokeStyle = 'rgba(239,231,207,.7)';
  mapContext.lineWidth = 2;
  mapContext.strokeRect(center.x - sizeX / 2, center.y - sizeY / 2, sizeX, sizeY);
  mapContext.fillStyle = 'rgba(244,239,222,.95)';
  mapContext.font = 'bold 12px sans-serif';
  mapContext.textAlign = 'center';
  mapContext.textBaseline = 'top';
  mapContext.fillText(label, center.x, center.y + sizeY / 2 + 4);
}
function drawNeighborhoodMap() {
  const gradient = mapContext.createLinearGradient(0, 0, mapCanvas.width, mapCanvas.height);
  gradient.addColorStop(0, '#81906c');
  gradient.addColorStop(0.52, '#71805f');
  gradient.addColorStop(1, '#647655');
  mapContext.fillStyle = gradient;
  mapContext.fillRect(0, 0, mapCanvas.width, mapCanvas.height);

  for (let i = 0; i < 460; i++) {
    const x = (Math.sin(i * 127.1) * 43758.5 % 1 + 1) * mapCanvas.width / 2;
    const y = (Math.sin(i * 311.7) * 96321.9 % 1 + 1) * mapCanvas.height / 2;
    mapContext.fillStyle = i % 2 ? 'rgba(225,220,171,.08)' : 'rgba(30,48,31,.08)';
    mapContext.beginPath();
    mapContext.ellipse(x, y, 2 + i % 7, 1 + i % 3, i, 0, Math.PI * 2);
    mapContext.fill();
  }

  for (const [cx, cz, rx, rz] of [[-30,-20,11,14],[42,0,13,16],[-13,14,9,8],[42,-38,11,6]]) {
    const center = mapPoint(cx, cz);
    const scaleX = rx / (mapBounds.maxX - mapBounds.minX) * (mapCanvas.width - 36);
    const scaleY = rz / (mapBounds.maxZ - mapBounds.minZ) * (mapCanvas.height - 36);
    for (let ring = 0; ring < 4; ring++) {
      mapContext.beginPath();
      mapContext.ellipse(center.x, center.y, scaleX * (1 - ring * 0.16), scaleY * (1 - ring * 0.16), 0.18, 0, Math.PI * 2);
      mapContext.strokeStyle = 'rgba(205,211,162,.15)';
      mapContext.lineWidth = 1;
      mapContext.stroke();
    }
  }

  const forestAreas = [
    [[-41,-6],[-37,-31],[-24,-35],[-20,-19],[-26,-5]],
    [[35,8],[47,4],[46,-17],[38,-14],[33,-3]],
    [[-17,9],[-8,8],[-6,18],[-18,19]],
    [[-36,-34],[-28,-41],[-13,-41],[-9,-34],[-22,-31]],
  ];
  for (const area of forestAreas) {
    mapContext.beginPath();
    area.forEach(([x,z], index) => {
      const point = mapPoint(x,z);
      if (index === 0) mapContext.moveTo(point.x, point.y);
      else mapContext.lineTo(point.x, point.y);
    });
    mapContext.closePath();
    mapContext.fillStyle = 'rgba(39,66,43,.34)';
    mapContext.fill();
  }

  drawMapPath([[-42,-28],[48,-28]], '#b6ad91', 26);
  drawMapPath([[-42,-28],[48,-28]], '#535b55', 19);
  drawMapPath([[-42,-28],[48,-28]], 'rgba(226,219,192,.68)', 1.5, [9, 10]);
  drawMapPath([[-16,2],[-13,-5],[-8,-9],[-8,-19],[-5,-23],[0,-27],[0,-28]], '#a89570', 10);
  drawMapPath([[25,-28],[25,-24],[25,-20]], '#a89570', 10);
  drawMapPath([[25,-24],[32,-23]], '#b7a982', 7);

  const parking = mapPoint(25,-23.2);
  mapContext.fillStyle = '#9b8d6e';
  mapContext.fillRect(parking.x - 42, parking.y - 17, 84, 34);
  mapContext.strokeStyle = 'rgba(241,232,207,.5)';
  mapContext.lineWidth = 1;
  mapContext.strokeRect(parking.x - 42, parking.y - 17, 84, 34);
  for (const [x,z] of [[20,-23],[23,-23],[26,-23],[29,-23]]) {
    const spot = mapPoint(x,z);
    mapContext.strokeStyle = 'rgba(239,229,199,.54)';
    mapContext.strokeRect(spot.x - 6, spot.y - 8, 12, 16);
  }
  const parkedCar = mapPoint(32,-22.5);
  mapContext.fillStyle = '#28302e';
  mapContext.fillRect(parkedCar.x - 14, parkedCar.y - 6, 28, 12);
  mapContext.fillStyle = '#9db7b6';
  mapContext.fillRect(parkedCar.x - 5, parkedCar.y - 4, 10, 8);

  for (const [x,z,size] of treePositions) {
    const point = mapPoint(x,z);
    mapContext.fillStyle = 'rgba(30,50,33,.52)';
    mapContext.beginPath();
    mapContext.arc(point.x + 1, point.y + 2, 4 + size * 2, 0, Math.PI * 2);
    mapContext.fill();
    mapContext.fillStyle = '#425b3e';
    mapContext.beginPath();
    mapContext.arc(point.x, point.y, 3 + size * 1.5, 0, Math.PI * 2);
    mapContext.fill();
    mapContext.strokeStyle = 'rgba(182,195,139,.45)';
    mapContext.lineWidth = 1;
    mapContext.stroke();
  }

  drawMapBuilding(0, 0, 11, 9, '#8e634c', 'HOME');
  drawMapBuilding(-16, -3.8, 10.5, 10.5, '#586f77', 'GARAGE');
  drawMapBuilding(25, -15, 11, 10, '#a66f4d', 'MARKET');
  mapContext.fillStyle = 'rgba(226,219,192,.75)';
  mapContext.font = '9px monospace';
  mapContext.textAlign = 'right';
  mapContext.fillText('OLD COUNTRY ROAD', mapCanvas.width - 14, mapPoint(40,-28).y - 14);
}
drawNeighborhoodMap();

function updateLocation() {
  const p = camera.position;
  const dHouse = Math.hypot(p.x, p.z);
  const dGarage = Math.hypot(p.x + 16, p.z + 3.8);
  const dShop = Math.hypot(p.x - 25, p.z + 15);
  el.location.textContent = dHouse < 8 ? 'HOME' : dGarage < 10 ? 'THE GARAGE' : dShop < 12 ? 'K-MARKET' : 'COUNTRYSIDE';
  const mapPosition = mapPoint(p.x, p.z);
  el.mapPlayer.style.left = `${mapPosition.x / mapCanvas.width * 100}%`;
  el.mapPlayer.style.top = `${mapPosition.y / mapCanvas.height * 100}%`;
  const heading = driving ? car.rotation.y - Math.PI / 2 : yaw;
  el.mapPlayer.style.setProperty('--heading', `${-heading * 180 / Math.PI}deg`);
}

const colliders = [
  { minX: -5.5, maxX: -5.05, minZ: -4.5, maxZ: 4.5 },
  { minX: 5.05, maxX: 5.5, minZ: -4.5, maxZ: 4.5 },
  { minX: -5.5, maxX: 5.5, minZ: 4.15, maxZ: 4.6 },
  { minX: -21.2, maxX: -10.8, minZ: -9.1, maxZ: -8.65 },
  { minX: -21.2, maxX: -21, minZ: -9, maxZ: 1.3 },
  { minX: -11, maxX: -10.8, minZ: -9, maxZ: 1.3 },
  { minX: 19.5, maxX: 30.5, minZ: -20.1, maxZ: -19.6 },
  { minX: 19.5, maxX: 19.8, minZ: -20, maxZ: -10 },
  { minX: 30.2, maxX: 30.5, minZ: -20, maxZ: -10 },
];
function isBlocked(x, z) {
  return colliders.some(c => x > c.minX - 0.3 && x < c.maxX + 0.3 && z > c.minZ - 0.3 && z < c.maxZ + 0.3);
}

document.addEventListener('keydown', e => {
  keys.add(e.code);
  if (e.code === 'KeyE' && !e.repeat) interact();
  if (e.code === 'KeyQ' && !e.repeat) consume('food');
  if (e.code === 'KeyC' && !e.repeat) consume('drink');
  if (e.code === 'KeyF' && !e.repeat && target?.object.userData.action === 'shop') buySupplies('drink');
  if (e.code === 'KeyG' && !e.repeat && target?.object.userData.action === 'shop') buySupplies('fuel');
  if (e.code === 'KeyR' && !e.repeat && driving) {
    if (!engineRunning && fuelLitres <= 0) showToast('The tank is dry. You need to find fuel.');
    else {
      engineRunning = !engineRunning;
      showToast(engineRunning ? 'The old engine catches with a rough idle.' : 'Ignition off.');
    }
  }
  if (e.code === 'KeyH' && !e.repeat && driving) {
    headlightsOn = !headlightsOn;
    headlightLamps.forEach(lamp => { lamp.intensity = headlightsOn ? 18 : 0; });
  }
  if (e.code === 'Escape' && driving) {
    driving = false;
    engineRunning = false;
    speed = 0;
    camera.position.set(car.position.x - 3.2, 1.68, car.position.z + 3.2);
    yaw = Math.PI / 4;
    el.driveHud.classList.remove('visible');
  }
});
document.addEventListener('keyup', e => keys.delete(e.code));
renderer.domElement.addEventListener('click', () => {
  if (!driving && document.pointerLockElement !== renderer.domElement) renderer.domElement.requestPointerLock();
});
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  el.startHint.style.opacity = locked ? '0' : '1';
});
document.addEventListener('mousemove', e => {
  if (document.pointerLockElement !== renderer.domElement || driving) return;
  yaw -= e.movementX * 0.002;
  pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.0017, -1.2, 1.2);
});
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 0.04);
  simulationMinutes += dt * 0.6;
  hunger = Math.max(0, hunger - dt * 0.03);
  thirst = Math.max(0, thirst - dt * 0.05);
  energy = Math.max(0, energy - dt * 0.012);
  uiElapsed += dt;
  if (uiElapsed >= 0.25) {
    uiElapsed = 0;
    updateNeedsHud();
    updateClockAndLight();
    el.engineState.textContent = engineRunning ? 'ENGINE RUNNING' : 'ENGINE OFF';
    el.fuel.textContent = `FUEL · ${fuelLitres.toFixed(1)} L`;
    el.odometer.textContent = `ODO · ${distanceKm.toFixed(1).padStart(7, '0')} KM`;
  }
  camera.rotation.order = 'YXZ';
  hoodAssembly.rotation.z = THREE.MathUtils.damp(hoodAssembly.rotation.z, hoodClosedAngle + (hoodOpen ? 0.72 : 0), 7, dt);
  for (let i = activeWrenches.length - 1; i >= 0; i--) {
    const action = activeWrenches[i];
    action.elapsed += dt;
    action.object.rotation.y += dt * 13;
    action.object.position.y += Math.sin(action.elapsed * 16) * dt * 0.035;
    if (action.elapsed > 0.85) {
      car.remove(action.object);
      activeWrenches.splice(i, 1);
    }
  }
  if (driving) {
    const throttle = keys.has('KeyW') || keys.has('ArrowUp');
    const reverse = keys.has('KeyS') || keys.has('ArrowDown');
    const steering = (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
    steeringAssembly.rotation.x = THREE.MathUtils.damp(steeringAssembly.rotation.x, steering * 0.62, 8, dt);
    const braking = keys.has('Space');
    tailLightMaterials.forEach(lamp => { lamp.emissiveIntensity = braking ? 1.6 : headlightsOn ? 0.42 : 0.12; });
    if (engineRunning && throttle && fuelLitres > 0) speed = Math.min(20, speed + 7 * dt);
    else if (engineRunning && reverse && fuelLitres > 0) speed = Math.max(-7, speed - 5 * dt);
    else speed *= Math.max(0, 1 - dt * (engineRunning ? 0.8 : 3));
    if (braking) speed *= Math.max(0, 1 - dt * 4);
    if (engineRunning && Math.abs(speed) > 0.1) {
      const travelled = Math.abs(speed) * dt;
      distanceKm += travelled / 1000;
      fuelLitres = Math.max(0, fuelLitres - dt * (0.002 + Math.abs(speed) * 0.0007));
      if (fuelLitres === 0) {
        engineRunning = false;
        showToast('The engine coughs and dies. You are out of fuel.');
      }
    }
    car.rotation.y += steering * dt * Math.min(Math.abs(speed) / 5, 1.5) * Math.sign(speed || 1);
    const forward = new THREE.Vector3(1, 0, 0).applyQuaternion(car.quaternion);
    const next = car.position.clone().addScaledVector(forward, speed * dt);
    if (!isBlocked(next.x, next.z)) car.position.copy(next);
    camera.position.copy(car.userData.seat).applyQuaternion(car.quaternion).add(car.position);
    camera.rotation.set(-0.06, car.rotation.y - Math.PI / 2, 0);
    el.speed.textContent = `${Math.round(Math.abs(speed) * 3.6)} km/h`;
    if (Math.abs(speed) > 0.3) installedVisuals.forEach(wheel => { wheel.rotation.z += speed * dt / 0.48; });
  } else {
    steeringAssembly.rotation.x = THREE.MathUtils.damp(steeringAssembly.rotation.x, 0, 8, dt);
    tailLightMaterials.forEach(lamp => { lamp.emissiveIntensity = 0.12; });
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const direction = new THREE.Vector3();
    if (keys.has('KeyW') || keys.has('ArrowUp')) direction.add(forward);
    if (keys.has('KeyS') || keys.has('ArrowDown')) direction.sub(forward);
    if (keys.has('KeyD') || keys.has('ArrowRight')) direction.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) direction.sub(right);
    if (direction.lengthSq()) {
      const running = keys.has('ShiftLeft') || keys.has('ShiftRight');
      const tired = energy < 20 ? 0.65 : 1;
      direction.normalize().multiplyScalar((running ? 7 : 4.2) * tired * dt);
      if (running) energy = Math.max(0, energy - dt * 0.045);
      const nextX = THREE.MathUtils.clamp(camera.position.x + direction.x, -75, 75);
      const nextZ = THREE.MathUtils.clamp(camera.position.z + direction.z, -72, 55);
      if (!isBlocked(nextX, camera.position.z)) camera.position.x = nextX;
      if (!isBlocked(camera.position.x, nextZ)) camera.position.z = nextZ;
      walkBob += dt * 9;
    }
    camera.position.y = 1.68 + (direction.lengthSq() ? Math.sin(walkBob) * 0.025 : 0);
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
  }
  target = getTarget();
  if (target && !driving) {
    el.promptText.textContent = target.label;
    el.prompt.classList.add('visible');
  } else if (driving) {
    el.promptText.textContent = 'Get out';
    el.prompt.classList.add('visible');
  } else {
    el.prompt.classList.remove('visible');
  }
  updateLocation();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
tick();
