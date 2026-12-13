// Isla Experimento — motor da simulação.
// A cena é uma função pura do tempo: window.renderAt(t) desenha o quadro do segundo t.
// O episódio (episode.json) define planos de câmera, contadores, painéis e legendas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const W = 1920, H = 1080;
const params = new URLSearchParams(location.search);
const EP_URL = params.get('ep');

// ---------- utilidades ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
function track(keys, t) {           // [[t, v], ...] interpolação suave entre chaves
  if (!keys || !keys.length) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      return lerp(v0, v1, smooth((t - t0) / Math.max(1e-6, t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}
function step(keys, t) { let v = keys[0][1]; for (const [k, val] of keys) if (t >= k) v = val; return v; }
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ---------- terreno da ilha ----------
function noise2(x, z) {
  return Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13 - 0.7) * 0.6
       + Math.sin(x * 0.27 - z * 0.21 + 2.1) * 0.3
       + Math.sin(x * 0.61 + z * 0.53) * 0.12;
}
const R = 120;
function heightAt(x, z) {
  const r = Math.hypot(x, z);
  const coast = R + noise2(x * 0.5, z * 0.5) * 14;
  let h = (1 - Math.pow(r / coast, 2)) * 7 + noise2(x, z) * 1.6;
  const v = Math.exp(-Math.pow(r / 26, 2));
  h += 32 * v - 14 * Math.exp(-Math.pow(r / 7, 2));        // vulcão com cratera
  return h;
}

// ---------- geometria da galinha (vertex colors, frente = +z) ----------
function colored(geo, hex) {
  const c = new THREE.Color(hex);
  const n = geo.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  if (geo.index) geo = geo.toNonIndexed();
  geo.deleteAttribute('uv');
  return geo;
}
function part(geo, hex, pos, rot = [0, 0, 0], scl = [1, 1, 1]) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scl));
  geo.applyMatrix4(m);
  return colored(geo, hex);
}
const HEAD_PIVOT = new THREE.Vector3(0, 0.44, 0.13);
function chickenGeos(plumage) {
  const P = plumage, D = new THREE.Color(plumage).multiplyScalar(0.86).getHex();
  const body = [
    part(new THREE.SphereGeometry(0.22, 20, 14), P, [0, 0.33, 0], [0, 0, 0], [1, 0.9, 1.25]),
    part(new THREE.SphereGeometry(0.13, 14, 10), D, [0.19, 0.34, -0.01], [0.15, 0, 0], [0.4, 0.75, 1.15]),
    part(new THREE.SphereGeometry(0.13, 14, 10), D, [-0.19, 0.34, -0.01], [0.15, 0, 0], [0.4, 0.75, 1.15]),
    part(new THREE.ConeGeometry(0.13, 0.28, 12), P, [0, 0.47, -0.25], [-0.75, 0, 0]),
    part(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 6), 0xf2a33a, [0.07, 0.09, 0.02]),
    part(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 6), 0xf2a33a, [-0.07, 0.09, 0.02]),
    part(new THREE.BoxGeometry(0.07, 0.015, 0.1), 0xf2a33a, [0.07, 0.008, 0.05]),
    part(new THREE.BoxGeometry(0.07, 0.015, 0.1), 0xf2a33a, [-0.07, 0.008, 0.05]),
  ];
  const head = [
    part(new THREE.SphereGeometry(0.1, 14, 10), P, [0, 0.5, 0.17], [0, 0, 0], [0.9, 1.3, 0.9]),
    part(new THREE.SphereGeometry(0.115, 16, 12), P, [0, 0.62, 0.22]),
    part(new THREE.SphereGeometry(0.042, 10, 8), 0xe0302a, [0, 0.745, 0.17]),
    part(new THREE.SphereGeometry(0.048, 10, 8), 0xe0302a, [0, 0.76, 0.22]),
    part(new THREE.SphereGeometry(0.04, 10, 8), 0xe0302a, [0, 0.745, 0.27]),
    part(new THREE.SphereGeometry(0.03, 10, 8), 0xe0302a, [0, 0.54, 0.31], [0, 0, 0], [0.8, 1.6, 0.8]),
    part(new THREE.ConeGeometry(0.035, 0.1, 10), 0xf5b82e, [0, 0.61, 0.36], [Math.PI / 2, 0, 0]),
    part(new THREE.SphereGeometry(0.022, 10, 8), 0x111111, [0.075, 0.645, 0.3]),
    part(new THREE.SphereGeometry(0.022, 10, 8), 0x111111, [-0.075, 0.645, 0.3]),
    part(new THREE.SphereGeometry(0.008, 6, 6), 0xffffff, [0.088, 0.655, 0.315]),
    part(new THREE.SphereGeometry(0.008, 6, 6), 0xffffff, [-0.088, 0.655, 0.315]),
  ];
  const b = mergeGeometries(body), h = mergeGeometries(head);
  h.translate(-HEAD_PIVOT.x, -HEAD_PIVOT.y, -HEAD_PIVOT.z);
  const whole = mergeGeometries([body.length ? b.clone() : b,
    h.clone().translate(HEAD_PIVOT.x, HEAD_PIVOT.y, HEAD_PIVOT.z)]);
  return { body: b, head: h, whole };
}
function chickGeo() {
  return mergeGeometries([
    part(new THREE.SphereGeometry(0.09, 14, 10), 0xffe066, [0, 0.09, 0]),
    part(new THREE.SphereGeometry(0.065, 14, 10), 0xffe066, [0, 0.19, 0.05]),
    part(new THREE.ConeGeometry(0.018, 0.04, 8), 0xf29a2e, [0, 0.185, 0.125], [Math.PI / 2, 0, 0]),
    part(new THREE.SphereGeometry(0.012, 8, 6), 0x111111, [0.035, 0.205, 0.1]),
    part(new THREE.SphereGeometry(0.012, 8, 6), 0x111111, [-0.035, 0.205, 0.1]),
  ]);
}

// ---------- cena ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);

const scene = new THREE.Scene();
const SKY_TOP = new THREE.Color(0x4f8fd8), SKY_HOR = new THREE.Color(0xcfe6f5);
scene.fog = new THREE.Fog(0xcfe6f5, 60, 420);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 2000);

// céu em gradiente
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: SKY_TOP }, hor: { value: SKY_HOR }, dim: { value: 0 } },
  vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform float dim; varying vec3 vp; void main(){ float k = pow(clamp(vp.y,0.,1.),0.55); vec3 c = mix(hor, top, k); c = mix(c, vec3(0.62,0.6,0.55), dim*0.5); gl_FragColor = vec4(c,1.); }',
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMat);
scene.add(sky);

// nuvens
{
  const r = rng(7), cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: false, fog: false });
  for (let i = 0; i < 26; i++) {
    const g = new THREE.Group(), a = r() * Math.PI * 2, d = 500 + r() * 500;
    for (let j = 0; j < 6; j++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(14 + r() * 16, 2), cloudMat);
      s.position.set((j - 2.5) * 18 + r() * 10, r() * 8, r() * 14);
      s.scale.y = 0.55;
      g.add(s);
    }
    g.position.set(Math.cos(a) * d, 120 + r() * 120, Math.sin(a) * d);
    g.lookAt(0, g.position.y, 0);
    scene.add(g);
  }
}

// luzes
const hemi = new THREE.HemisphereLight(0xdbeeff, 0x6d8a4a, 1.25);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
function aimSun(focus, span) {
  sun.position.copy(focus).add(new THREE.Vector3(span * 1.6, span * 2.4, span * 1.1));
  sun.target.position.copy(focus);
  const c = sun.shadow.camera;
  c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.near = 0.1; c.far = span * 8;
  c.updateProjectionMatrix();
}

// terreno
const GRASS = new THREE.Color(0x5aa83a), GRASS2 = new THREE.Color(0x4a9530), DRY = new THREE.Color(0xb39558),
      DRY2 = new THREE.Color(0x9d7f45), SAND = new THREE.Color(0xeedfb0), WETSAND = new THREE.Color(0x7fd3cf),
      ROCK = new THREE.Color(0x7a746c), ASH = new THREE.Color(0x55514c);
const terrGeo = new THREE.PlaneGeometry(320, 320, 280, 280);
terrGeo.rotateX(-Math.PI / 2);
const tp = terrGeo.attributes.position, tN = tp.count;
const wetBase = new Float32Array(tN * 3), dryBase = new Float32Array(tN * 3), isGrass = new Float32Array(tN);
for (let i = 0; i < tN; i++) {
  const x = tp.getX(i), z = tp.getZ(i), h = heightAt(x, z);
  tp.setY(i, h);
  const r = Math.hypot(x, z), mix = 0.5 + 0.5 * Math.sin(x * 0.9 + z * 0.7) * Math.cos(z * 1.3);
  let w, d, g = 0;
  if (h < -0.2) { w = d = WETSAND.clone().lerp(new THREE.Color(0x2f86b8), clamp(-h / 6)); }
  else if (h < 1.3) { w = d = SAND.clone(); }
  else if (r < 30 && h > 14) { w = d = ROCK.clone().lerp(ASH, clamp((h - 14) / 14)); }
  else {
    g = 1;
    w = GRASS.clone().lerp(GRASS2, mix);
    d = DRY.clone().lerp(DRY2, mix);
    if (h < 2.0) { const k = (h - 1.3) / 0.7; w.lerp(SAND, 1 - k); d.lerp(SAND, 1 - k); }
  }
  wetBase.set([w.r, w.g, w.b], i * 3); dryBase.set([d.r, d.g, d.b], i * 3); isGrass[i] = g;
}
terrGeo.setAttribute('color', new THREE.BufferAttribute(wetBase.slice(), 3));
terrGeo.computeVertexNormals();
const terrain = new THREE.Mesh(terrGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
terrain.receiveShadow = true;
scene.add(terrain);
let lastDry = -1;
function setDryness(k) {
  if (Math.abs(k - lastDry) < 0.004) return;
  lastDry = k;
  const c = terrGeo.attributes.color.array;
  for (let i = 0; i < tN * 3; i++) c[i] = lerp(wetBase[i], dryBase[i], k);
  terrGeo.attributes.color.needsUpdate = true;
  grassMat.color.copy(new THREE.Color(0x62b23c).lerp(new THREE.Color(0xb89a5a), k));
  canopyMat.color.copy(new THREE.Color(0x3f8f35).lerp(new THREE.Color(0x8a8a45), k * 0.8));
  hemi.groundColor.copy(new THREE.Color(0x6d8a4a).lerp(new THREE.Color(0x9a8358), k));
}

// mar
const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000, 1, 1).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0x1f8fd0, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.82 }));
sea.position.y = 0;
scene.add(sea);

// pontos-chave (escolhidos em áreas planas de grama)
function groundPt(x, z) { return new THREE.Vector3(x, heightAt(x, z), z); }
const MEADOW = groundPt(58, 44);      // campo das galinhas
const FOREST = groundPt(-50, 40);     // trilha na selva
const NEST = groundPt(-62, 52);       // ninho entre raízes

// árvores (instanciadas)
const canopyMat = new THREE.MeshStandardMaterial({ color: 0x3f8f35, roughness: 0.9 });
{
  const r = rng(11), spots = [];
  for (let i = 0; i < 4000 && spots.length < 900; i++) {
    const x = (r() - 0.5) * 230, z = (r() - 0.5) * 230, h = heightAt(x, z), d = Math.hypot(x, z);
    if (h < 2.2 || h > 16 || d < 30) continue;
    if (Math.hypot(x - MEADOW.x, z - MEADOW.z) < 30) continue;            // o campo fica aberto
    if (Math.abs(x - FOREST.x) < 2.2 && z > FOREST.z - 6 && z < FOREST.z + 30) continue;  // trilha
    spots.push([x, h, z, 0.7 + r() * 0.8, r()]);
  }
  const trunkG = new THREE.CylinderGeometry(0.25, 0.4, 5, 7).translate(0, 2.5, 0);
  const canG = new THREE.IcosahedronGeometry(2.6, 1).translate(0, 6, 0);
  const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1 }), spots.length);
  const cans = new THREE.InstancedMesh(canG, canopyMat, spots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  spots.forEach(([x, h, z, s, rr], i) => {
    m.compose(new THREE.Vector3(x, h - 0.2, z), q.setFromEuler(new THREE.Euler(0, rr * 6, 0)), new THREE.Vector3(s, s, s));
    trunks.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, h - 0.2, z), q, new THREE.Vector3(s * (0.9 + rr * 0.3), s * (0.8 + rr * 0.4), s));
    cans.setMatrixAt(i, m);
    cans.setColorAt(i, new THREE.Color().setHSL(0.27 + rr * 0.06, 0.45, 0.7 + rr * 0.3));
  });
  for (const o of [trunks, cans]) { o.castShadow = true; o.receiveShadow = true; scene.add(o); }
}

// grama em lâminas perto dos pontos de câmera baixa
const grassMat = new THREE.MeshStandardMaterial({ color: 0x6fc041, roughness: 0.9, side: THREE.DoubleSide });
function addGrass(center, size, count, seed) {
  const r = rng(seed);
  const blade = new THREE.ConeGeometry(0.02, 0.17, 3).translate(0, 0.085, 0);
  const mesh = new THREE.InstancedMesh(blade, grassMat, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, d = Math.pow(r(), 0.75) * size / 2;
    const x = center.x + Math.cos(a) * d, z = center.z + Math.sin(a) * d;
    const s = (0.6 + r() * 0.8) * (1 - 0.6 * Math.pow(d / (size / 2), 3));
    m.compose(new THREE.Vector3(x, heightAt(x, z) - 0.02, z),
      q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5)), new THREE.Vector3(s, s * (0.7 + r() * 0.8), s));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, new THREE.Color().setHSL(0.0, 0.0, 0.62 + r() * 0.38));
  }
  mesh.receiveShadow = true; mesh.frustumCulled = false;
  scene.add(mesh);
}
addGrass(MEADOW, 34, 110000, 3);
addGrass(FOREST.clone().add(new THREE.Vector3(0, 0, 8)), 12, 22000, 4);
addGrass(NEST, 8, 12000, 5);

// raízes + ninho + ovos + pintinhos
const nestGroup = new THREE.Group();
{
  const bark = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 9, 12).translate(0, 4.5, 0), bark);
  trunk.position.set(0.3, -0.2, -2.2);
  nestGroup.add(trunk);
  for (let i = 0; i < 7; i++) {
    const a = -1.4 + i * 0.47, root = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 2.6, 8), bark);
    root.position.set(0.3 + Math.sin(a) * 1.3, 0.1, -2.2 + Math.cos(a) * 1.3);
    root.rotation.set(Math.cos(a) * 1.25, 0, -Math.sin(a) * 1.25);
    nestGroup.add(root);
  }
  const straw = new THREE.MeshStandardMaterial({ color: 0xc9a25a, roughness: 1 });
  const r = rng(21);
  for (let i = 0; i < 70; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 4), straw);
    const a = r() * Math.PI * 2, d = 0.25 + r() * 0.15;
    s.position.set(Math.cos(a) * d, 0.05 + r() * 0.06, Math.sin(a) * d);
    s.rotation.set(Math.PI / 2, 0, a + 1.4 + (r() - 0.5) * 0.6);
    nestGroup.add(s);
  }
  nestGroup.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  nestGroup.position.copy(NEST);
  scene.add(nestGroup);
}
const eggMat = new THREE.MeshStandardMaterial({ color: 0xf3e6cf, roughness: 0.6 });
const eggs = [], chicks = [];
{
  const cg = chickGeo(), cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const r = rng(31);
  for (let i = 0; i < 12; i++) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10).scale(1, 1.3, 1), eggMat);
    const a = i / 12 * Math.PI * 2;
    e.position.set(Math.cos(a) * 0.12 * (1 + (i % 2) * 0.6), 0.09, Math.sin(a) * 0.12 * (1 + (i % 2) * 0.6) + 0.05);
    e.castShadow = true;
    nestGroup.add(e); eggs.push(e);
    const c = new THREE.Mesh(cg, cm);
    const ca = -0.9 + r() * 1.8, cd = 0.55 + r() * 0.6;
    c.position.set(Math.sin(ca) * cd, 0, 0.3 + Math.cos(ca) * cd);
    c.rotation.y = (r() - 0.5) * 1.2;
    c.castShadow = true;
    nestGroup.add(c); chicks.push(c);
  }
}

// galinhas "atrizes" (com cabeça articulada)
const chickMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
const WHITE = chickenGeos(0xf6f1e7), BROWN = chickenGeos(0xb8692e), GOLD = chickenGeos(0xd9a24a);
function makeHen(geos) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(geos.body, chickMat), head = new THREE.Mesh(geos.head, chickMat);
  const pivot = new THREE.Group(); pivot.position.copy(HEAD_PIVOT); pivot.add(head);
  g.add(body, pivot);
  body.castShadow = head.castShadow = true;
  g.userData.pivot = pivot;
  scene.add(g);
  return g;
}
function poseHen(h, pos, yaw, t, phase, mode) {
  h.visible = true;
  h.position.copy(pos);
  h.rotation.y = yaw;
  const pv = h.userData.pivot;
  if (mode === 'peck') {
    const c = (t * 0.9 + phase) % 1;
    const down = c < 0.18 ? Math.sin(c / 0.18 * Math.PI) : 0;
    pv.rotation.x = 1.0 * down;
    h.position.y += 0.004 * Math.sin(t * 6 + phase * 9);
  } else if (mode === 'sit') {
    pv.rotation.x = 0.1 * Math.sin(t * 1.3 + phase);
    pv.rotation.y = 0.35 * Math.sin(t * 0.7 + phase * 3);
    h.position.y -= 0.17;
  } else {       // alerta: olha em volta
    pv.rotation.x = -0.05 + 0.06 * Math.sin(t * 2 + phase);
    pv.rotation.y = 0.5 * Math.sin(t * 0.9 + phase * 5);
    h.position.y += 0.006 * Math.sin(t * 5 + phase);
  }
}
const heroA = makeHen(WHITE), heroB = makeHen(BROWN), sitter = makeHen(GOLD);
const extras = [makeHen(WHITE), makeHen(BROWN), makeHen(GOLD), makeHen(WHITE)];

// multidão instanciada (cresce com o contador)
const CROWD_MAX = 1400;
const crowdSpots = [];
{
  const r = rng(41);
  while (crowdSpots.length < CROWD_MAX) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 26;
    const x = MEADOW.x + Math.cos(a) * d, z = MEADOW.z + Math.sin(a) * d;
    if (heightAt(x, z) < 1.6) continue;
    crowdSpots.push({ x, z, d, yaw: r() * 6.28, ph: r(), v: Math.floor(r() * 3), s: 0.85 + r() * 0.3 });
  }
  crowdSpots.sort((p, q) => p.d - q.d);
}
const crowd = [WHITE, BROWN, GOLD].map((g) => {
  const m = new THREE.InstancedMesh(g.whole, chickMat, CROWD_MAX);
  m.castShadow = true; m.count = 0; m.frustumCulled = false; scene.add(m); return m;
});
function setCrowd(n, t, skip = 0, avoid = null) {
  const counts = [0, 0, 0], mat = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = skip; i < Math.min(CROWD_MAX, n + skip); i++) {
    const p = crowdSpots[i];
    if (avoid && Math.hypot(p.x - avoid.x, p.z - avoid.z) < avoid.r) continue;
    const k = counts[p.v]++;
    const y = heightAt(p.x, p.z) + 0.01 * Math.max(0, Math.sin(t * 7 + p.ph * 40));
    mat.compose(new THREE.Vector3(p.x, y, p.z), q.setFromEuler(new THREE.Euler(0, p.yaw + 0.25 * Math.sin(t * 0.8 + p.ph * 20), 0)),
      new THREE.Vector3(p.s, p.s, p.s));
    crowd[p.v].setMatrixAt(k, mat);
  }
  crowd.forEach((m, i) => { m.count = counts[i]; m.instanceMatrix.needsUpdate = true; });
}

// ---------- planos de câmera ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function hideActors() {
  for (const h of [heroA, heroB, sitter, ...extras]) h.visible = false;
  crowd.forEach((m) => (m.count = 0));
  nestGroup.visible = false;
}
const SHOTS = {
  // close baixo nas duas galinhas, leve aproximação
  close2(u, t) {
    const P = MEADOW;
    poseHen(heroA, P.clone().add(V(-0.32, 0, 0)), 0.35, t, 0.1, 'alert');
    poseHen(heroB, P.clone().add(V(0.34, 0, 0.12)), -0.3, t, 0.6, 'alert');
    camera.position.copy(P).add(V(0.15, 0.42, lerp(2.5, 2.05, u)));
    camera.lookAt(P.clone().add(V(0, 0.36, 0)));
    camera.fov = 34; aimSun(P, 6);
  },
  // vista aérea orbitando a ilha
  aerial(u, t) {
    const a = lerp(0.55, 0.95, u), d = lerp(250, 215, u);
    camera.position.set(Math.cos(a) * d, lerp(120, 100, u), Math.sin(a) * d);
    camera.lookAt(0, 4, 0);
    camera.fov = 42; aimSun(V(0, 0, 0), 140); scene.fog.near = 250; scene.fog.far = 900;
  },
  // câmera baixa acompanhando galinhas ciscando
  track(u, t) {
    const P = MEADOW.clone().add(V(-3, 0, -5));
    const hens = [heroA, heroB, ...extras.slice(0, 2)];
    hens.forEach((h, i) => {
      const p = P.clone().add(V(-1.2 + i * 0.85 + 0.25 * u, 0, (i % 2) * 0.6));
      p.y = heightAt(p.x, p.z);
      poseHen(h, p, 1.2 + i * 0.4, t, i * 0.27, 'peck');
    });
    camera.position.copy(P).add(V(lerp(-1.6, 0.6, u), 0.38, 2.4));
    camera.position.y = heightAt(camera.position.x, camera.position.z) + 0.4;
    camera.lookAt(P.clone().add(V(lerp(-0.9, 0.8, u), 0.25, 0)));
    camera.fov = 36; aimSun(P, 8);
  },
  // trilha vazia na selva, câmera avançando
  forest(u, t) {
    const P = FOREST;
    const z = lerp(P.z + 1, P.z + 6, u);
    camera.position.set(P.x, heightAt(P.x, z) + 1.0, z);
    camera.lookAt(P.x + 0.4, heightAt(P.x, z + 12) + 1.3, z + 12);
    camera.fov = 48; aimSun(V(P.x, P.y, z + 6), 14);
  },
  // ninho entre raízes: ovos viram pintinhos conforme o contador
  nest(u, t, ctx) {
    nestGroup.visible = true;
    poseHen(sitter, NEST.clone().add(V(0, 0, -0.05)), 0, t, 0.3, 'sit');
    const born = clamp(Math.floor(ctx.count) - 2, 0, 12);
    eggs.forEach((e, i) => (e.visible = i >= born && u < 0.97));
    chicks.forEach((c, i) => {
      c.visible = i < born;
      c.scale.setScalar(1);
      c.position.y = Math.max(0, 0.03 * Math.sin(t * 9 + i));
    });
    if (born > 0) sitter.visible = u < 0.35;  // a mãe se levanta e sai de quadro
    if (!sitter.visible) eggs.forEach((e) => (e.visible = false));
    camera.position.copy(NEST).add(V(lerp(0.6, 0.25, u), 0.55, lerp(2.3, 1.9, u)));
    camera.lookAt(NEST.clone().add(V(0, 0.22, 0.1)));
    camera.fov = 40; aimSun(NEST, 6);
  },
  // plano geral do campo: a multidão cresce
  wide(u, t, ctx) {
    const P = MEADOW;
    setCrowd(ctx.count, t);
    camera.position.copy(P).add(V(lerp(-2, 3, u), lerp(3.2, 4.6, u), lerp(17, 20, u)));
    camera.lookAt(P.clone().add(V(0, 0.2, -2)));
    camera.fov = 44; aimSun(P, 30);
  },
  // close no chão: tudo seca, muitas galinhas ciscando
  dry(u, t, ctx) {
    const P = MEADOW.clone().add(V(4, 0, 6));
    setCrowd(ctx.count, t, 0, { x: P.x, z: P.z - 0.5, r: 3.2 });
    const hens = [heroA, heroB, ...extras];
    hens.forEach((h, i) => {
      const p = P.clone().add(V(-1.9 + i * 0.75, 0, -1.3 - (i % 3) * 0.7));
      p.y = heightAt(p.x, p.z);
      poseHen(h, p, 0.4 + i * 0.9, t, i * 0.31, 'peck');
    });
    camera.position.copy(P).add(V(lerp(0.4, -0.2, u), 0.45, lerp(2.2, 1.6, u)));
    camera.position.y = heightAt(camera.position.x, camera.position.z) + 0.42;
    camera.lookAt(P.clone().add(V(0, 0.3, -2.2)));
    camera.fov = 38; aimSun(P, 10);
  },
};

// ---------- HUD ----------
const $ = (id) => document.getElementById(id);
let EP = null, WORDS = [], GROUPS = [];
function buildGroups(words, keyw) {
  const groups = []; let cur = [];
  const kw = new Set(keyw.map((k) => k.toLowerCase()));
  words.forEach((w, i) => {
    const clean = w.w.replace(/[.,:;!?¿¡]/g, '');
    cur.push({ ...w, t: clean, k: kw.has(clean.toLowerCase()) });
    const end = /[.,:;!?]$/.test(w.w) || cur.length >= 3;
    const gap = words[i + 1] ? words[i + 1].s - w.e : 9;
    if (end || gap > 0.35) { groups.push(cur); cur = []; }
  });
  if (cur.length) groups.push(cur);
  groups.forEach((g, i) => { g.from = g[0].s - 0.05; g.to = groups[i + 1] ? groups[i + 1][0].s - 0.05 : g[g.length - 1].e + 0.6; });
  return groups;
}
function hud(t, counts) {
  $('pills').innerHTML = EP.species.map((s) =>
    `<div class="pill"><span class="ico">${s.icon}</span><div class="col"><span class="num">${fmt(counts[s.id])}</span>
     <span class="lbl">${s.label}</span></div></div>`).join('');
  $('year').textContent = step(EP.year, t);
  const b = (EP.badge || []).find((x) => t >= x.from && t < x.to);
  $('badge').style.display = b ? 'block' : 'none';
  if (b) { $('badge').textContent = b.text; $('badge').style.transform = `scale(${0.6 + 0.4 * smooth((t - b.from) / 0.25)})`; }
  const p = (EP.panels || []).find((x) => t >= x.from && t < x.to);
  $('panel').style.display = p ? 'block' : 'none';
  if (p) {
    $('panel').style.opacity = smooth((t - p.from) / 0.3) * smooth((p.to - t) / 0.3);
    $('panel').innerHTML = `<div class="t">${p.title}</div>` + p.rows.map((r) => {
      const v = track(r.v, t);
      return `<div class="r"><span class="e">${r.icon}</span><div class="bar ${r.red ? 'red' : ''}" style="width:${Math.max(4, 230 * v / r.max)}px"></div>${fmt(v)} <small>${r.label}</small></div>`;
    }).join('');
  }
  const n = (EP.nope || []).find((x) => t >= x.from && t < x.to);
  $('nope').innerHTML = n ? n.icons.filter((i) => t >= i.at).map((i) => {
    const k = smooth((t - i.at) / 0.18);
    return `<div class="no" style="transform:scale(${0.5 + 0.5 * k});opacity:${k}"><span>${i.e}</span></div>`;
  }).join('') : '';
  const g = GROUPS.find((x) => t >= x.from && t < x.to);
  $('cap').innerHTML = g ? g.filter((w) => t >= w.s - 0.04).map((w) => `<span class="${w.k ? 'k' : ''}">${w.t}</span>`).join(' ') : '';
}

// ---------- quadro ----------
window.renderAt = function (t) {
  const counts = {};
  for (const s of EP.species) counts[s.id] = track(EP.counts[s.id], t);
  setDryness(clamp(track(EP.dryness || [[0, 0]], t)));
  const shot = EP.shots.find((s) => t >= s.from && t < s.to) || EP.shots[EP.shots.length - 1];
  hideActors(); scene.fog.near = 60; scene.fog.far = 420;
  const u = clamp((t - shot.from) / (shot.to - shot.from));
  SHOTS[shot.type](u, t, { count: counts[EP.species[0].id], shot });
  camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  renderer.render(scene, camera);
  hud(t, counts);
};

window.ready = (async () => {
  EP = await (await fetch(EP_URL)).json();
  const base = EP_URL.replace(/[^/]*$/, '');
  WORDS = await (await fetch(base + EP.words)).json();
  GROUPS = buildGroups(WORDS, EP.keywords || []);
  await document.fonts.load('900 40px "Inter Display"');
  await document.fonts.load('40px "Noto Color Emoji"');
  return { duration: EP.duration, fps: EP.fps };
})();
