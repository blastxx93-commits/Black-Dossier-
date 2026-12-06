// Astronauta vs Tardígrado (ES): real 3-D orbit sets (three.js) + realistic painted characters (Nano Banana).
// Identity (new): mission-control look — Orbitron titles, monospace "terminal" captions typed letter by letter,
// signal orange on deep space black, telemetry panels, microscope view for the tardigrade, 3-D Earth/station/capsule.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { WORDS, VO_END } from './words.js';

const { THREE } = G;
const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { orange: '#FF6A13', white: '#F4F7FB', cyan: '#5FD3FF', red: '#FF3B3B', amber: '#F2B45A', ink: '#05070C', panel: 'rgba(8,14,26,0.82)' };
const T = { suit: 4.45, timer: 10.6, nasa: 13.6, tardi: 25.05, space07: 36.25, stats: 44.55, moon: 52.15, fin: 60.2 };

const HITS = [
  [0.2, 'open on Earth', 'swell', { len: 1.2 }], [3.62, 'question', 'blip', { pitch: 'A6' }], [4.45, 'cut', 'whoosh', { len: 0.3 }],
  [6.34, '+100 kg', 'tick'], [7.46, 'pressure', 'tick'], [8.12, 'oxygen', 'tick'], [8.66, 'heat', 'tick'], [9.5, 'shield', 'tick'],
  [10.6, 'alarm', 'blip', { pitch: 'E6' }], [11.38, '15 s', 'thud'], [13.6, 'cut', 'whoosh', { len: 0.3 }], [13.86, '1966', 'type', { len: 0.4 }],
  [17.78, 'vacuum', 'sub', { len: 1 }], [18.5, 'black out', 'swell', { len: 0.6 }], [20.9, 'boiling', 'type', { len: 0.8 }], [23.8, 'pressure back', 'riser', { len: 0.6 }],
  [25.05, 'microscope', 'whoosh', { len: 0.35 }], [26.02, '0.5 mm', 'tick'], [27.12, '8 legs', 'tick'], [28.14, 'water bear', 'pop', { pitch: 'D6' }],
  [30.78, 'dehydrate', 'swell', { len: 1.2 }], [32.8, 'tun', 'thud'], [36.25, 'to orbit', 'whoosh', { len: 0.5, from: 300, to: 1500 }],
  [36.82, '2007', 'type', { len: 0.4 }], [40.6, '10 days', 'bell', { pitch: 'A5' }], [41.64, 'wake', 'boing', { pitch: 'C5', to: 'C6' }], [43.7, 'babies', 'pop', { pitch: 'E6' }],
  [45.3, '-200', 'blip', { pitch: 'A5' }], [47.2, 'x6', 'blip', { pitch: 'C6' }], [49.46, 'radiation', 'blip', { pitch: 'E6' }],
  [52.15, 'to the Moon', 'whoosh', { len: 0.4 }], [52.72, '2019', 'type', { len: 0.4 }], [54.34, 'crash', 'impact'], [57.38, 'zoom in', 'swell', { len: 0.8 }],
];

const NAMES = ['S0_base', 'S1_flutua', 'S2_caminhada', 'S3_capacete', 'S4_alarme', 'S5_espantado', 'T0_base', 'T1_anda_a', 'T2_anda_b', 'T3_tun', 'T4_desperta', 'T5_rosto', 'T6_bebe', 'O1_sonda', 'P1_lua', 'P2_camara'];
const IMAGES = Object.fromEntries(NAMES.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
const LF = (s, w = 800) => font(s, w, 'Label'), MF = (s) => font(s, 400, 'Mono');

function spr(ctx, key, x, y, h, { rot = 0, a = 1, sx = 1, sy = 1, ax = 0.5, ay = 0.5, filter = null } = {}) {
  const img = IMG[key]; if (!img) return;
  const w = img.width * h / img.height;
  ctx.save(); ctx.globalAlpha *= a; if (filter) ctx.filter = filter; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(img, -w * ax, -h * ay, w, h); ctx.restore();
}
function plate(ctx, key, ox = 0, oy = 0, z = 1.1, filter = null) {
  const img = IMG[key]; if (!img) return;
  const s = Math.max(W / img.width, H / img.height) * z, w = img.width * s, h = img.height * s;
  ctx.save(); if (filter) ctx.filter = filter; ctx.drawImage(img, (W - w) / 2 + ox, (H - h) / 2 + oy, w, h); ctx.restore();
}
const pop = (t, a, b) => (t < a || t > b + 0.25 ? 0 : E.outBack(prog(t, a, a + 0.22), 1.8) * (1 - E.inCubic(prog(t, b, b + 0.25))));
function title(ctx, str, x, y, size, col, k = 1) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = LF(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = col; ctx.shadowBlur = 30; ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.shadowBlur = 0; ctx.fillText(str, 0, 0); ctx.restore();
}
// telemetry panel with typed text
function panel(ctx, x, y, w, h, lines, t0, t, col = PAL.orange) {
  const k = E.outCubic(prog(t, t0, t0 + 0.25)); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = PAL.panel; ctx.fillRect(x, y, w * k, h);
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(x, y, w * k, h);
  ctx.fillStyle = col; ctx.fillRect(x, y, 14, h);
  ctx.font = MF(44); ctx.textBaseline = 'top'; ctx.fillStyle = PAL.white;
  let shown = Math.floor((t - t0) * 40);
  lines.forEach((ln, i) => { const s = ln.slice(0, Math.max(0, shown)); shown -= ln.length; ctx.fillText(s, x + 36, y + 24 + i * 58); });
  ctx.restore();
}
function scanlines(ctx, a = 0.06) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#000'; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2); ctx.restore(); }

// ================================================================== 3-D: Earth, stars, station, capsule
// value-noise fbm on a lon/lat grid (seeded, built once)
function fbmField(w, h, seed, oct = 6) {
  const r = mulberry32(seed), N = 256, perm = new Float32Array(N * N); for (let i = 0; i < N * N; i++) perm[i] = r();
  const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = (q) => q * q * (3 - 2 * q);
    const a = perm[((yi % N + N) % N) * N + ((xi % N + N) % N)], b = perm[((yi % N + N) % N) * N + (((xi + 1) % N + N) % N)], c = perm[(((yi + 1) % N + N) % N) * N + ((xi % N + N) % N)], d = perm[(((yi + 1) % N + N) % N) * N + (((xi + 1) % N + N) % N)];
    return lerp(lerp(a, b, s(xf)), lerp(c, d, s(xf)), s(yf)); };
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let f = 0, amp = 0.5, fr = 4 / w * 2; for (let o = 0; o < oct; o++) { f += amp * v(x * fr * 10, y * fr * 10); amp *= 0.5; fr *= 2; } out[y * w + x] = f; }
  return out;
}
function earthTexture() {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
  const f = fbmField(w, h, 42), m = fbmField(w, h, 7, 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, lat = Math.abs(y / h - 0.5) * 2, e = f[i] - 0.02 * lat, land = e > 0.53;
    let col;
    if (lat > 0.88) col = [235, 242, 248];
    else if (!land) { const d = clamp((0.53 - e) * 4); col = [lerp(28, 8, d), lerp(92, 38, d), lerp(150, 92, d)]; }
    else { const dry = m[i]; col = dry > 0.55 ? [176, 150, 100] : dry > 0.45 ? [120, 128, 72] : [58, 98, 52]; if (lat > 0.7) col = [200, 210, 205]; }
    im.data[i * 4] = col[0]; im.data[i * 4 + 1] = col[1]; im.data[i * 4 + 2] = col[2]; im.data[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function cloudTexture() {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
  const f = fbmField(w, h, 99, 6);
  for (let i = 0; i < w * h; i++) { const a = clamp((f[i] - 0.55) * 3.5) * 255; im.data[i * 4] = 255; im.data[i * 4 + 1] = 255; im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = a; }
  g.putImageData(im, 0, 0);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
function makeEarth(R0 = 10) {
  const grp = new THREE.Group();
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R0, 96, 64), new THREE.MeshStandardMaterial({ map: earthTexture(), roughness: 0.7, metalness: 0.05 }));
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(R0 * 1.012, 96, 64), new THREE.MeshStandardMaterial({ map: cloudTexture(), transparent: true, depthWrite: false }));
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R0 * 1.06, 64, 48), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.0); vP = p.xyz; gl_Position = projectionMatrix*p; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vP; void main(){ float f = pow(1.0 - abs(dot(normalize(-vP), vN)), 3.0); gl_FragColor = vec4(0.35,0.65,1.0,1.0)*f*0.9; }' }));
  grp.add(earth, clouds, atmo); return { grp, earth, clouds };
}
function makeStars(n = 3000) {
  const r = mulberry32(5), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, th = r() * TAU, s = Math.sqrt(1 - u * u), d = 180; pos[i * 3] = s * Math.cos(th) * d; pos[i * 3 + 1] = u * d; pos[i * 3 + 2] = s * Math.sin(th) * d; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, sizeAttenuation: true }));
}
function orbitSet() {
  const scene = new THREE.Scene(), cam = G.camera(38, 0.1, 500);
  scene.add(new THREE.AmbientLight(0x223344, 0.25));
  const sun = new THREE.DirectionalLight(0xfff2e0, 3.2); sun.position.set(-30, 10, 20); scene.add(sun);
  const { grp, earth, clouds } = makeEarth(10); grp.position.set(-3, -9, -38); grp.rotation.z = 0.35; scene.add(grp);
  scene.add(makeStars());
  // station: truss + two solar wings + modules
  const st = new THREE.Group(), metal = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.7, roughness: 0.35, envMap: G.ENV }), panelM = new THREE.MeshStandardMaterial({ color: 0x1c3f8a, metalness: 0.4, roughness: 0.3, emissive: 0x061230, envMap: G.ENV });
  st.add(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.08), metal));
  for (const x of [-1.4, -0.9, 0.9, 1.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.01, 1.4), panelM); p.position.set(x, 0, 0); st.add(p); }
  for (const z of [-0.25, 0.25]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.7, 24), metal); m.rotation.x = Math.PI / 2; m.position.set(0, -0.1, z); st.add(m); }
  st.position.set(2.2, 1.0, -4); scene.add(st);
  return { scene, camera: cam, update(t, u, o = {}) {
    earth.rotation.y = t * 0.03; clouds.rotation.y = t * 0.036;
    st.rotation.set(0.3 + Math.sin(t * 0.2) * 0.05, t * 0.08, 0.15);
    const [x, y, z] = o.cam || [0, 0.8, 9]; G.lookFrom(cam, [x, y, z], o.look || [0, -1.2, 0]);
  } };
}
function capsuleSet() {
  const scene = new THREE.Scene(), cam = G.camera(36, 0.05, 500);
  scene.add(new THREE.AmbientLight(0x223344, 0.3));
  const sun = new THREE.DirectionalLight(0xfff2e0, 2.0); sun.position.set(-10, 8, 6); scene.add(sun);
  const { grp, earth, clouds } = makeEarth(10); grp.position.set(2, -8, -40); grp.rotation.z = -0.3; scene.add(grp);
  scene.add(makeStars(2000));
  const cap = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4a640, metalness: 0.95, roughness: 0.28, envMap: G.ENV, envMapIntensity: 1.4 });
  const white = new THREE.MeshStandardMaterial({ color: 0x6f7782, metalness: 0.4, roughness: 0.5, envMap: G.ENV, envMapIntensity: 0.4 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.9, 48, 32), white); cap.add(ball);
  const svc = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 1.4, 40), gold); svc.position.y = -1.3; cap.add(svc);
  // the exposed tray with the tardigrade samples (glowing dots)
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 40), new THREE.MeshStandardMaterial({ color: 0x333a44, metalness: 0.6, roughness: 0.4 }));
  tray.position.set(0, 0.92, 0); cap.add(tray);
  const dots = new THREE.Group(), dm = new THREE.MeshBasicMaterial({ color: 0xf2b45a });
  const r = mulberry32(3); for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), dm); const a = r() * TAU, rr = Math.sqrt(r()) * 0.36; d.position.set(Math.cos(a) * rr, 0.97, Math.sin(a) * rr); dots.add(d); }
  cap.add(dots); scene.add(cap);
  return { scene, camera: cam, bloom: 0.12, bloomThreshold: 0.92, update(t, u, o = {}) {
    earth.rotation.y = t * 0.05; clouds.rotation.y = t * 0.06;
    cap.rotation.set(0.25, t * 0.25, 0.1 * Math.sin(t * 0.5));
    dots.children.forEach((d, i) => d.scale.setScalar(0.8 + 0.4 * Math.max(0, Math.sin(t * 3 + i))));
    const [x, y, z] = o.cam || [0, 1.2, 4.5]; G.lookFrom(cam, [x, y, z], o.look || [0, 0.4, 0]);
  } };
}
let ORBIT = null, CAPS = null;

// ================================================================== scenes
function sceneQ(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  const k = E.inOutSine(prog(t, 0, 4.4));
  G.renderSet(ctx, ORBIT, t, 0, { cam: [lerp(-2, 1, k), lerp(3, 0.9, k), lerp(16, 9.5, k)] });
  spr(ctx, Math.floor(t / 1.6) % 2 ? 'S1' : 'S0', W * 0.33 + Math.sin(t * 0.8) * 60, H * 0.42 + Math.sin(t * 0.6) * 60, 640, { rot: t * 0.18 + Math.sin(t * 0.4) * 0.2 });
  // magnifier on a tiny tardigrade
  const mk = E.outBack(prog(t, 0.96, 1.4), 1.4);
  if (mk > 0) { const cx = W * 0.72, cy = H * 0.52, R = 150 * mk; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.fillStyle = '#0d1a14'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); spr(ctx, Math.floor(t * 4) % 2 ? 'T1' : 'T2', cx, cy, 120 * mk); ctx.restore(); ctx.strokeStyle = PAL.orange; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx + R * 0.7, cy + R * 0.7); ctx.lineTo(cx + R * 1.3, cy + R * 1.3); ctx.stroke(); }
  title(ctx, '?', W / 2, H * 0.17, 260, PAL.orange, pop(t, 3.62, 4.4));
}
function sceneSuit(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  G.renderSet(ctx, ORBIT, t, 0, { cam: [lerp(0.5, 1.8, prog(t, T.suit, T.timer)), 0.6, 7.2], look: [0.6, -0.8, -2] });
  spr(ctx, Math.floor((t - 4.45) / 2) % 2 ? 'S2' : 'S0', W * 0.3 + Math.sin(t * 0.7) * 40, H * 0.5 + Math.sin(t * 1.1) * 40, 1100, { rot: -0.05 + Math.sin(t * 0.5) * 0.14, sx: 1 + 0.01 * Math.sin(t * 2.4) });
  const items = [[6.34, '+100 KG'], [7.46, 'PRESIÓN'], [8.12, 'OXÍGENO'], [8.66, 'CALEFACCIÓN'], [9.5, 'ESCUDO SOLAR']];
  items.forEach(([ts, s], i) => { const k = E.outCubic(prog(t, ts, ts + 0.25)); if (k <= 0) return; const y = H * 0.26 + i * 110; ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = PAL.panel; ctx.fillRect(W * 0.58, y - 45, 420 * k, 90); ctx.fillStyle = PAL.orange; ctx.fillRect(W * 0.58, y - 45, 12, 90); ctx.font = MF(42); ctx.fillStyle = PAL.white; ctx.textBaseline = 'middle'; ctx.fillText((i ? '+ ' : '') + s, W * 0.58 + 34, y); ctx.restore(); ctx.strokeStyle = `rgba(255,106,19,${0.7 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(W * 0.58, y); ctx.lineTo(W * 0.38, H * 0.45 + i * 30); ctx.stroke(); });
  title(ctx, 'TRAJE', W / 2, H * 0.13, 130, PAL.white, pop(t, 5.7, 10.4));
}
function sceneTimer(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  G.renderSet(ctx, ORBIT, t, 0, { cam: [1.2, 0.4, 6 + Math.sin(t * 30) * 0.02], look: [0.4, -0.6, -2] });
  const pulse = 0.5 + 0.5 * Math.sin(t * 10);
  ctx.fillStyle = `rgba(255,59,59,${0.15 + 0.15 * pulse})`; ctx.fillRect(0, 0, W, H);
  spr(ctx, 'S4', W * 0.5 + Math.sin(t * 23) * 6 * prog(t, 11.38, 13.0), H * 0.52 + Math.sin(t * 1.7) * 30, 1100, { rot: Math.sin(t * 2) * 0.08 + Math.sin(t * 19) * 0.015 });
  const left = Math.max(0, 15 - (t - 11.38) * 7);
  if (t > 11.2) title(ctx, `00:${String(Math.ceil(left)).padStart(2, '0')}`, W / 2, H * 0.16, 170, PAL.red, 1);
  title(ctx, 'SIN TRAJE', W / 2, H * 0.25, 80, PAL.white, pop(t, 10.64, 13.5));
}
function sceneNasa(ctx, t) {
  const p = clamp((t - 17.3) / 0.5), back = clamp((t - 23.6) / 0.6), dark = smooth(prog(t, 18.3, 19.0)) * (1 - smooth(prog(t, 23.6, 24.4)));
  plate(ctx, 'P2', Math.sin(t * 0.4) * 10, 0, 1.12, `grayscale(${0.5 + 0.5 * (1 - back)}) sepia(0.3)`);
  // pressure gauge
  const cx = W * 0.72, cy = H * 0.34, R = 170, v = t < 17.3 ? 1 : t < 23.6 ? 1 - E.outCubic(p) : E.outBack(back, 1.3);
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#e8e2d2'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = '#3a3a3a'; ctx.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R - 18), Math.sin(a) * (R - 18)); ctx.lineTo(Math.cos(a) * (R - 40), Math.sin(a) * (R - 40)); ctx.stroke(); }
  const a = Math.PI * 0.75 + v * Math.PI * 1.5 + Math.sin(t * 40) * 0.01; ctx.strokeStyle = PAL.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (R - 50), Math.sin(a) * (R - 50)); ctx.stroke();
  ctx.font = MF(30); ctx.fillStyle = '#333'; ctx.textAlign = 'center'; ctx.fillText('PSI', 0, 80); ctx.restore();
  spr(ctx, 'S0', W * 0.32, H * 0.6, 1000, { filter: `brightness(${1 - 0.6 * dark}) grayscale(0.4)`, rot: dark * 0.25 });
  // boiling saliva bubbles
  if (t > 20.7 && t < 22.4) { const r = mulberry32(Math.floor(t * 12)); for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(W * 0.38 + (r() - 0.5) * 160, H * 0.33 - r() * 160, 6 + r() * 14, 0, TAU); ctx.strokeStyle = 'rgba(200,240,255,0.9)'; ctx.lineWidth = 3; ctx.stroke(); } }
  ctx.fillStyle = `rgba(0,0,0,${0.85 * dark})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.5 * dark; ctx.filter = 'blur(20px)'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
  panel(ctx, 60, H * 0.07, 560, 140, ['NASA 1966', 'CÁMARA DE VACÍO'], 13.86, t, PAL.amber);
  title(ctx, 'VACÍO', W / 2, H * 0.6, 150, PAL.red, pop(t, 17.78, 18.6));
  title(ctx, 'SALIVA HIRVIENDO', W / 2, H * 0.62, 70, PAL.cyan, pop(t, 20.82, 22.3));
  title(ctx, 'PRESIÓN OK', W / 2, H * 0.62, 100, '#7CFF9A', pop(t, 23.8, 24.9));
  scanlines(ctx, 0.08);
}
function micro(ctx, t, draw) {   // microscope: dark field, bokeh algae, round eyepiece
  ctx.fillStyle = '#040806'; ctx.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 0.47, R = W * 0.47;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, R); g.addColorStop(0, '#2c4a36'); g.addColorStop(1, '#0f1d16'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = mulberry32(21); for (let i = 0; i < 40; i++) { const x = r() * W, y = (r() * H + t * 12 * (r() - 0.5)) % H, rr = 10 + r() * 60; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fillStyle = `rgba(${120 + r() * 80},${200},${120},${0.05 + r() * 0.1})`; ctx.fill(); }
  draw(cx, cy, R);
  ctx.restore();
  ctx.lineWidth = 24; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = PAL.orange; ctx.stroke();
  // crosshair ticks
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
}
function sceneTardi(ctx, t) {
  micro(ctx, t, (cx, cy) => {
    const dry = smooth(prog(t, 30.8, 33.2));
    if (t < 30.8 || dry < 0.5) {
      const key = t > 27.0 && t < 29.0 ? 'T5' : Math.floor(t * 4) % 2 ? 'T1' : 'T2';
      const h = key === 'T5' ? 560 : 330;
      spr(ctx, key, cx + (key === 'T5' ? 0 : lerp(-200, 200, ((t - 25) * 0.12) % 1)), cy + Math.sin(t * 8) * 4, h * (1 - 0.3 * dry), { sy: (1 - 0.2 * dry) * (1 + 0.03 * Math.sin(t * 8)), rot: key === 'T5' ? Math.sin(t * 2) * 0.06 : Math.sin(t * 4) * 0.03 });
      if (dry > 0) { const r = mulberry32(7); for (let i = 0; i < 20; i++) { const a = r() * TAU, d = 120 + dry * 400 * r(); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 10 + r() * 10, 0, TAU); ctx.fillStyle = `rgba(150,220,255,${0.6 * (1 - dry)})`; ctx.fill(); } }
    } else {
      spr(ctx, 'T3', cx, cy, 300 * lerp(0.8, 0.6, dry), { filter: `sepia(0.4) saturate(${1 - 0.5 * dry}) brightness(0.9)`, rot: 0.1 });
    }
    // scale bar
    const sk = E.outCubic(prog(t, 26.02, 26.4)); if (sk > 0 && t < 30.8) { ctx.fillStyle = PAL.white; ctx.fillRect(cx - 170, cy + 260, 340 * sk, 10); ctx.font = MF(40); ctx.textAlign = 'center'; ctx.fillText('0,5 mm', cx, cy + 320); }
  });
  title(ctx, '8 PATAS', W / 2, H * 0.1, 110, PAL.orange, pop(t, 27.12, 28.1));
  title(ctx, 'OSO DE AGUA', W / 2, H * 0.1, 100, PAL.white, pop(t, 28.14, 30.7));
  title(ctx, 'SE SECA', W / 2, H * 0.1, 110, PAL.cyan, pop(t, 30.78, 32.7));
  title(ctx, 'MODO "TUN"', W / 2, H * 0.1, 110, PAL.amber, pop(t, 32.8, 36.1));
  if (t > 34.66) panel(ctx, 80, H * 0.8, W - 160, 110, ['METABOLISMO: < 0,01 %'], 34.66, t, PAL.amber);
}
function sceneSpace07(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  if (t < 41.5) {
    const k = E.inOutSine(prog(t, T.space07, 41.5));
    G.renderSet(ctx, CAPS, t, 0, { cam: [lerp(-3, 1.6, k), lerp(2.2, 1.9, k), lerp(8, 3.4, k)], look: [0, lerp(-0.3, 0.6, k), 0] });
    panel(ctx, 60, H * 0.07, 520, 140, ['MISIÓN 2007', 'EXPUESTOS AL VACÍO'], 36.82, t, PAL.orange);
    const days = Math.min(10, Math.floor(prog(t, 38.6, 40.6) * 10));
    if (t > 38.6) title(ctx, `DÍA ${days}/10`, W / 2, H * 0.82, 110, PAL.amber, 1);
  } else {
    micro(ctx, t, (cx, cy) => {
      const w = smooth(prog(t, 41.64, 42.6));
      if (t < 43.5) spr(ctx, w < 0.5 ? 'T3' : 'T4', cx, cy, 320, { filter: w < 0.5 ? 'sepia(0.4)' : null, sy: 1 + 0.06 * Math.sin(t * 6) });
      else spr(ctx, 'T6', cx, cy, 300);
    });
    title(ctx, '¡VIVOS!', W / 2, H * 0.1, 140, '#7CFF9A', pop(t, 42.14, 43.6));
    title(ctx, '+ CRÍAS', W / 2, H * 0.1, 140, PAL.amber, pop(t, 43.7, 44.5));
  }
}
function sceneStats(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  G.renderSet(ctx, ORBIT, t, 0, { cam: [Math.sin(t * 0.2) * 3, 4, 13], look: [0, -2, 0] });
  spr(ctx, 'T0', W / 2, H * 0.26 + Math.sin(t) * 10, 260, { rot: Math.sin(t * 0.7) * 0.1 });
  const card = (ts, big, small, col, i) => { const k = E.outBack(prog(t, ts, ts + 0.3), 1.4); if (k <= 0) return; const y = H * 0.42 + i * 210; ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.fillStyle = PAL.panel; ctx.fillRect(-440, -85, 880, 170); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.strokeRect(-440, -85, 880, 170); ctx.font = LF(86); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(big, -400, -8); ctx.font = MF(34); ctx.fillStyle = PAL.white; ctx.textAlign = 'right'; ctx.fillText(small, 410, 0); ctx.restore(); };
  card(45.3, '-200 °C', 'FRÍO', PAL.cyan, 0);
  card(47.2, 'x6', 'PRESIÓN DEL OCÉANO', PAL.amber, 1);
  card(49.46, 'x100s', 'RADIACIÓN LETAL', PAL.red, 2);
}
function sceneMoon(ctx, t) {
  const shake = t > 54.34 && t < 55.2 ? Math.sin(t * 70) * 18 * (1 - prog(t, 54.34, 55.2)) : 0;
  const zoom = lerp(1.15, 1.9, smooth(prog(t, 56.4, 59.0)));
  plate(ctx, 'P1', shake, shake * 0.5 + (zoom - 1.15) * 120, zoom);
  // lander falls and crashes into the crater
  if (t < 54.4) { const p = E.inQuad(prog(t, 52.4, 54.34)); spr(ctx, 'O1', lerp(W * 0.1, W * 0.5, p), lerp(-200, H * 0.52, p), 300, { rot: lerp(-0.6, 0.4, p) }); }
  else if (t < 56.0) { const k = prog(t, 54.34, 55.6), r = mulberry32(4); for (let i = 0; i < 40; i++) { const a = -Math.PI * r(), d = k * (200 + r() * 400); ctx.beginPath(); ctx.arc(W * 0.5 + Math.cos(a) * d, H * 0.52 + Math.sin(a) * d * 0.6 + k * k * 300, 6 + r() * 14, 0, TAU); ctx.fillStyle = `rgba(190,190,190,${1 - k})`; ctx.fill(); } }
  // a lone tun in the dust, revealed through the magnifier
  const mk = smooth(prog(t, 57.38, 57.9));
  if (mk > 0) { const cx = W / 2, cy = H * 0.55, R = 260 * mk; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); plate(ctx, 'P1', 0, -300, 4.2, 'brightness(0.9)'); spr(ctx, 'T3', cx, cy, 200, { filter: 'sepia(0.5) brightness(0.8)', sy: 1 + 0.03 * Math.sin(t * 3) }); ctx.restore(); ctx.strokeStyle = PAL.orange; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); }
  panel(ctx, 60, H * 0.07, 520, 140, ['LUNA, 2019', 'SONDA ESTRELLADA'], 52.72, t, PAL.orange);
  title(ctx, '¿SIGUEN AHÍ?', W / 2, H * 0.22, 110, PAL.white, pop(t, 57.6, 60.2));
}
const smooth = (x) => x * x * (3 - 2 * x);

// ================================================================== edit
const SCENES = [[0, sceneQ], [T.suit, sceneSuit], [T.timer, sceneTimer], [T.nasa, sceneNasa], [T.tardi, sceneTardi], [T.space07, sceneSpace07], [T.stats, sceneStats], [T.moon, sceneMoon]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), t0 = SCENES[i][0];
  if (i > 0 && t < t0 + 0.25) {   // glitch cut: horizontal slices of the new scene sliding in
    SCENES[i][1](ctx, t);
    const k = prog(t, t0, t0 + 0.25), r = mulberry32(Math.floor(t * 60));
    ctx.save(); ctx.globalCompositeOperation = 'difference'; for (let s = 0; s < 8; s++) { ctx.fillStyle = `rgba(255,106,19,${0.5 * (1 - k)})`; ctx.fillRect(0, r() * H, W, 10 + r() * 40); } ctx.restore();
  } else SCENES[i][1](ctx, t);
  terminal(ctx, t);
}
// terminal caption: current word typed letter by letter, mono, with a block cursor
function terminal(ctx, t) {
  if (t > VO_END + 0.2) return;
  let i = -1; for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const w = WORDS[i][0].toUpperCase(), n = Math.min(w.length, Math.floor((t - WORDS[i][1] + 0.02) * 60) + 1), s = w.slice(0, n);
  ctx.save(); ctx.font = MF(76); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const tw = ctx.measureText(w).width, x = W / 2 - tw / 2, y = H * 0.85;
  ctx.fillStyle = 'rgba(5,7,12,0.8)'; ctx.fillRect(x - 40, y - 60, tw + 110, 120); ctx.fillStyle = PAL.orange; ctx.fillRect(x - 40, y - 60, 8, 120);
  ctx.fillStyle = PAL.white; ctx.fillText('> ' + s, x - 20, y + 4);
  if (Math.floor(t * 4) % 2) { const cw = ctx.measureText('> ' + s).width; ctx.fillStyle = PAL.orange; ctx.fillRect(x - 20 + cw + 6, y - 32, 30, 64); }
  ctx.restore();
}

M.film({
  fonts: [LF(100), MF(60)], images: IMAGES, hits: HITS, samples: 2,
  async init() { await G.initGL(); ORBIT = orbitSet(); CAPS = capsuleSet(); },
  draw,
});
