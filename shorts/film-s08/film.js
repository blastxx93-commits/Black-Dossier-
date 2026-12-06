// Goku vs el Sol (ES): 3-D sun (three.js shader) + silhouette fighter with aura (Nano Banana).
// Identity (new): cosmic black + gold, Bebas Neue, "power level" scouter readout, energy-bar comparisons,
// shockwave flash transitions, captions as glowing gold words with a power-up shake.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { WORDS, VO_END } from './words.js';

const { THREE } = G;
const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { gold: '#FFC83D', fire: '#FF7A1A', blue: '#6FD3FF', white: '#FFF8EA', ink: '#050307' };
const T = { calc: 9.3, sun: 24.0, but: 35.2, end: 43.3, fin: 49.8 };
const HITS = [
  [0.2, 'power up', 'riser', { len: 1.8 }], [2.0, 'sun', 'swell', { len: 1 }], [4.4, 'question', 'pop', { pitch: 'D6' }],
  [5.3, 'charge', 'riser', { len: 2.4 }], [7.9, 'beam', 'impact'], [9.3, 'flash', 'whoosh', { len: 0.3 }],
  [11.9, 'planet', 'sub', { len: 1.2 }], [17.8, 'number', 'impact'], [20.8, 'humanity bar', 'tick'],
  [24.0, 'flash', 'whoosh', { len: 0.3 }], [27.5, 'fusion', 'swell', { len: 1.2 }], [31.2, 'number', 'bell', { pitch: 'A5' }],
  [35.2, 'flash', 'whoosh', { len: 0.3 }], [39.8, '6 days', 'impact'], [41.6, '5 billion', 'bell', { pitch: 'E6' }],
  [43.3, 'flash', 'whoosh', { len: 0.3 }], [43.8, 'shout', 'riser', { len: 1.6 }], [46.5, 'tired', 'thud'],
];
const IMAGES = { K0: 'assets/sprites/K0_base.png', K1: 'assets/sprites/K1_guarda.png', K2: 'assets/sprites/K2_grita.png', K3: 'assets/sprites/K3_carga_cima.png', K4: 'assets/sprites/K4_carga_lado.png', K5: 'assets/sprites/K5_dispara.png', K6: 'assets/sprites/K6_voa.png', K7: 'assets/sprites/K7_cansado.png', K8: 'assets/sprites/K8_sorri.png',
  P1: 'assets/sprites/P1_planeta_explode.png', P2: 'assets/sprites/P2_nucleo_sol.png', P3: 'assets/sprites/P3_terra_espaco.png' };
let IMG = {};
const LF = (s) => font(s, 400, 'Label'), MF = (s) => font(s, 400, 'Mono');

function spr(ctx, key, x, y, h, { rot = 0, a = 1, sx = 1, sy = 1 } = {}) {
  const img = IMG[key]; if (!img) return;
  const w = img.width * h / img.height;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
}
function plate(ctx, key, ox = 0, oy = 0, z = 1.1) {
  const img = IMG[key]; if (!img) return;
  const s = Math.max(W / img.width, H / img.height) * z, w = img.width * s, h = img.height * s;
  ctx.drawImage(img, (W - w) / 2 + ox, (H - h) / 2 + oy, w, h);
}
const pop = (t, a, b) => (t < a || t > b + 0.25 ? 0 : E.outBack(prog(t, a, a + 0.22), 2) * (1 - E.inCubic(prog(t, b, b + 0.25))));
function title(ctx, str, x, y, size, col, k = 1, shake = 0) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x + Math.sin(performanceT * 60) * shake, y + Math.cos(performanceT * 53) * shake); ctx.scale(k, k);
  ctx.font = LF(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = col; ctx.shadowBlur = 40; ctx.fillStyle = col; ctx.fillText(str, 0, 0);
  ctx.shadowBlur = 0; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(str, 0, 0); ctx.fillStyle = PAL.white; ctx.globalAlpha = 0.35; ctx.fillText(str, 0, 0); ctx.restore();
}
let performanceT = 0;
// fighter with breathing + flickering aura particles
function fighter(ctx, t, key, x, y, h, power = 1) {
  let ts = -9; if (Array.isArray(key)) { const seq = key; key = seq[0][1]; for (const [a, k] of seq) if (t >= a) { key = k; ts = a; } }
  const sinceSwap = t - ts, over = 1 - 0.05 * Math.exp(-sinceSwap * 12) * Math.cos(sinceSwap * 28);
  const r = mulberry32(Math.floor(t * 20));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30 * power; i++) { const a = r() * TAU, d = h * (0.25 + r() * 0.3); ctx.fillStyle = `rgba(255,200,61,${0.25 * r()})`; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d * 0.5, y + Math.sin(a) * d * 0.8 - r() * 60, 6 + r() * 10, 30 + r() * 60, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  const br = 1 + 0.015 * Math.sin(t * 3), tr = power > 1.2 ? Math.sin(t * 70) * 3 * power : 0;
  spr(ctx, key, x + tr, y + Math.sin(t * 1.4) * 8 * power, h * br * over, { sx: 1 / br, rot: Math.sin(t * 0.9) * 0.015 });
}
// energy bar (log scale), label
function bar(ctx, y, frac, col, label, value, k) {
  if (k <= 0) return;
  const x0 = 90, w = W - 180;
  ctx.save(); ctx.globalAlpha = Math.min(1, k);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x0, y, w, 46);
  const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, col); g.addColorStop(1, PAL.white);
  ctx.fillStyle = g; ctx.shadowColor = col; ctx.shadowBlur = 25; ctx.fillRect(x0, y, w * frac * Math.min(1, k), 46);
  ctx.shadowBlur = 0; ctx.font = LF(54); ctx.fillStyle = PAL.white; ctx.textBaseline = 'bottom'; ctx.fillText(label, x0, y - 8);
  ctx.textAlign = 'right'; ctx.font = LF(48); ctx.fillText(value, x0 + w, y - 12); ctx.restore();
}
// scouter readout counting up
function scouter(ctx, t, t0, digits, x, y) {
  if (t < t0) return;
  const p = E.outExpo(prog(t, t0, t0 + 1.2)), n = Math.floor(p * digits);
  ctx.save(); ctx.font = MF(30); ctx.fillStyle = '#7CFF9A'; ctx.shadowColor = '#7CFF9A'; ctx.shadowBlur = 20; ctx.textAlign = 'center';
  ctx.fillText('2' + '0'.repeat(Math.max(0, n)) + ' J', x, y); ctx.restore();
}

// ================================================================== 3-D sun
function sunSet() {
  const scene = new THREE.Scene(), cam = G.camera(36, 0.1, 500);
  const uni = { uT: { value: 0 } };
  const NOISE = `float h(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float s=0.0,a=0.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=0.5;}return s;}`;
  const sun = new THREE.Mesh(new THREE.SphereGeometry(3, 128, 96), new THREE.ShaderMaterial({ uniforms: uni, toneMapped: false,
    vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: NOISE + `
uniform float uT; varying vec3 vP; varying vec3 vN;
void main(){ float g = fbm(vP*2.2 + vec3(0.0, uT*0.15, uT*0.08)); float c = fbm(vP*6.0 - vec3(uT*0.3));
  vec3 col = mix(vec3(0.85,0.12,0.0), vec3(1.0,0.55,0.05), g); col += vec3(1.0,0.7,0.2)*pow(c,3.0)*1.2;
  float rim = pow(1.0-abs(dot(vN, vec3(0,0,1))), 2.0); col = mix(col, vec3(1.0,0.5,0.1), rim*0.6);
  gl_FragColor = vec4(col*1.05, 1.0); }` }));
  scene.add(sun);
  const corona = new THREE.Mesh(new THREE.SphereGeometry(3.6, 64, 48), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: uni,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.0); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
    fragmentShader: 'uniform float uT; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.5); gl_FragColor = vec4(1.0,0.5,0.12,1.0)*f*(0.55+0.08*sin(uT*2.0)); }' }));
  scene.add(corona);
  // stars
  const r = mulberry32(8), n = 2500, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, th = r() * TAU, s = Math.sqrt(1 - u * u); pos.set([s * Math.cos(th) * 150, u * 150, s * Math.sin(th) * 150], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 })));
  return { scene, camera: cam, bloom: 0.45, bloomThreshold: 0.82, bloomRadius: 0.5, update(t, u, o = {}) {
    uni.uT.value = t; sun.rotation.y = t * 0.04;
    G.lookFrom(cam, o.cam || [0, 0, 11], o.look || [0, 0, 0]);
  } };
}
let SUN = null;

// ================================================================== scenes
function sceneQ(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  // split: sun (3-D) on top, fighter powering up below
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * 0.5); ctx.clip();
  G.renderSet(ctx, SUN, t, 0, { cam: [0, 0, lerp(14, 10, prog(t, 0, 5))] });
  ctx.restore();
  ctx.fillStyle = PAL.gold; ctx.fillRect(0, H * 0.5 - 3, W, 6);
  ctx.save(); ctx.beginPath(); ctx.rect(0, H * 0.5, W, H * 0.5); ctx.clip();
  const g = ctx.createRadialGradient(W / 2, H * 0.78, 50, W / 2, H * 0.78, 700); g.addColorStop(0, '#3a2408'); g.addColorStop(1, PAL.ink); ctx.fillStyle = g; ctx.fillRect(0, H / 2, W, H / 2);
  fighter(ctx, t, [[0, 'K0'], [1.2, 'K1'], [3.0, 'K2']], W / 2, H * 0.76, 820, 1 + prog(t, 0, 4));
  ctx.restore();
  title(ctx, 'VS', W / 2, H * 0.5, 150, PAL.gold, pop(t, 1.9, 4.6));
  title(ctx, '¿?', W / 2, H * 0.16, 200, PAL.gold, pop(t, 4.4, 5.0));
  // charge + beam (5.3 - 9.3)
  if (t > 5.1) {
    ctx.fillStyle = PAL.ink; ctx.globalAlpha = smooth(prog(t, 5.1, 5.4)); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    if (t < 7.9) { fighter(ctx, t, [[5.1, 'K3'], [6.6, 'K4']], W / 2, H * 0.55, 1250, 1.5 + prog(t, 5.3, 7.9) * 2); }
    else { fighter(ctx, t, [[7.9, 'K5']], W * 0.3 - 40 * Math.exp(-(t - 7.9) * 6) * Math.cos((t - 7.9) * 16), H * 0.55, 1150, 2.5); const k = prog(t, 7.9, 8.4); const g2 = ctx.createLinearGradient(W * 0.45, 0, W, 0); g2.addColorStop(0, '#fff'); g2.addColorStop(1, 'rgba(111,211,255,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g2; ctx.fillRect(W * 0.45, H * 0.43 - 90 * k, W * k, 180 * k); ctx.restore(); }
    title(ctx, 'DESTRUYE PLANETAS', W / 2, H * 0.14, 110, PAL.gold, pop(t, 7.9, 9.2), 3);
  }
}
const smooth = (x) => x * x * (3 - 2 * x);
function sceneCalc(ctx, t) {
  // planet blowing apart, gravity rings, the number
  const z = lerp(1.05, 1.3, prog(t, T.calc, T.sun));
  plate(ctx, 'P1', Math.sin(t * 30) * 4 * prog(t, 11.9, 13), 0, z);
  ctx.fillStyle = 'rgba(5,3,7,0.35)'; ctx.fillRect(0, 0, W, H);
  if (t < 11.9) fighter(ctx, t, [[0, 'K6']], lerp(-300, W + 300, prog(t, T.calc, 11.8)), H * 0.3 + Math.sin(t * 3) * 30, 520, 1.5);
  // gravity rings pulling inward (to beat)
  if (t > 15.9 && t < 17.8) { for (let i = 0; i < 4; i++) { const p = ((t - 15.9) * 0.8 + i / 4) % 1; ctx.beginPath(); ctx.arc(W / 2, H * 0.47, 600 * (1 - p), 0, TAU); ctx.strokeStyle = `rgba(111,211,255,${p})`; ctx.lineWidth = 6; ctx.stroke(); } title(ctx, 'GRAVEDAD', W / 2, H * 0.16, 120, PAL.blue, pop(t, 16.2, 17.7)); }
  title(ctx, 'LA CUENTA REAL', W / 2, H * 0.16, 110, PAL.gold, pop(t, 10.2, 11.6));
  scouter(ctx, t, 17.8, 32, W / 2, H * 0.3);
  title(ctx, '2 × 10³² J', W / 2, H * 0.4, 150, PAL.gold, pop(t, 18.6, 23.8), 2);
  bar(ctx, H * 0.6, 1, PAL.gold, 'DESTRUIR LA TIERRA', '2×10³² J', E.outCubic(prog(t, 20.0, 20.6)));
  bar(ctx, H * 0.7, 0.04, '#9CA3AF', 'HUMANIDAD · 1 AÑO', '6×10²⁰ J', E.outCubic(prog(t, 20.8, 21.4)));
}
function sceneSun(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  const k = E.inOutSine(prog(t, T.sun, T.but));
  G.renderSet(ctx, SUN, t, 0, { cam: [lerp(-2, 2, k), lerp(1, -0.5, k), lerp(18, 11, k)] });
  if (t > 25.5 && t < 29.4) { ctx.save(); ctx.globalAlpha = smooth(prog(t, 25.5, 26)) * (1 - smooth(prog(t, 29, 29.4))); plate(ctx, 'P2', 0, 0, 1.05); ctx.restore(); title(ctx, 'NÚCLEO', W / 2, H * 0.14, 120, PAL.fire, pop(t, 25.7, 29.2)); title(ctx, '600 MILLONES DE T/S', W / 2, H * 0.86, 70, PAL.white, pop(t, 27.5, 29.2)); }
  title(ctx, '1 SEGUNDO', W / 2, H * 0.14, 130, PAL.gold, pop(t, 29.9, 35.0));
  title(ctx, '3,8 × 10²⁶ J', W / 2, H * 0.24, 140, PAL.fire, pop(t, 31.2, 35.0), 2);
  if (t > 33.2) { bar(ctx, H * 0.78, 1, PAL.gold, 'ATAQUE DE GOKU', '2×10³² J', 1); bar(ctx, H * 0.86, 0.06, PAL.fire, 'SOL · 1 SEGUNDO', '3,8×10²⁶ J', E.outCubic(prog(t, 33.4, 34))); }
}
function sceneBut(ctx, t) {
  // the sun keeps going: day counter fills the bar to 6 days, then 5 billion years
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  G.renderSet(ctx, SUN, t, 0, { cam: [0, 0, 13 + Math.sin(t * 0.5)] });
  ctx.fillStyle = 'rgba(5,3,7,0.45)'; ctx.fillRect(0, 0, W, H);
  title(ctx, 'NO SE CANSA', W / 2, H * 0.14, 130, PAL.gold, pop(t, 35.4, 36.6));
  fighter(ctx, t, [[0, 'K7']], W * 0.78, H * 0.9, 420, 0.2);
  const fill = clamp(prog(t, 37.0, 39.8)), days = (fill * 6).toFixed(1);
  bar(ctx, H * 0.5, 1, PAL.gold, 'ATAQUE DE GOKU', '2×10³² J', 1);
  bar(ctx, H * 0.6, fill, PAL.fire, 'EL SOL', `${days} DÍAS`, 1);
  title(ctx, '≈ 6 DÍAS', W / 2, H * 0.32, 170, PAL.fire, pop(t, 39.8, 43.2), 2);
  title(ctx, '5.000 MILLONES DE AÑOS', W / 2, H * 0.78, 80, PAL.gold, pop(t, 41.6, 43.2));
}
function sceneEnd(ctx, t) {
  ctx.fillStyle = PAL.ink; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.7; plate(ctx, 'P3', 0, 0, lerp(1.1, 1.25, prog(t, T.end, T.fin))); ctx.restore();
  if (t < 46.4) { fighter(ctx, t, [[43.3, 'K2'], [44.6, 'K3']], W * 0.36, H * 0.6, 1050, 2.5); title(ctx, '¡AAAAH!', W * 0.36, H * 0.15, 140, PAL.gold, pop(t, 43.8, 46.3), 5); }
  else { fighter(ctx, t, [[46.4, 'K7'], [48.2, 'K8']], W * 0.36, H * 0.62, 980, 0.3); }
  title(ctx, 'CADA SEGUNDO', W / 2, H * 0.83, 110, PAL.fire, pop(t, 47.2, 49.8));
}

const SCENES = [[0, sceneQ], [T.calc, sceneCalc], [T.sun, sceneSun], [T.but, sceneBut], [T.end, sceneEnd]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
function draw(ctx, u, t, images) {
  IMG = images; performanceT = t;
  const i = sceneAt(t);
  SCENES[i][1](ctx, t);
  // shockwave flash on each cut
  const t0 = SCENES[i][0];
  if (i > 0 && t < t0 + 0.35) { const k = prog(t, t0, t0 + 0.35); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,220,140,${0.9 * (1 - k)})`; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 30 * (1 - k); ctx.beginPath(); ctx.arc(W / 2, H / 2, k * H, 0, TAU); ctx.stroke(); ctx.restore(); }
  caption(ctx, t);
}
// glowing gold word, with a tiny power-up shake on numbers
function caption(ctx, t) {
  if (t > VO_END + 0.2) return;
  let i = -1; for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const w = WORDS[i][0].toUpperCase(), k = E.outBack(prog(t, WORDS[i][1] - 0.02, WORDS[i][1] + 0.12), 2.5), num = /[0-9]/.test(w) || /LLONES|SEIS|CIENTOS/.test(w);
  ctx.save(); ctx.translate(W / 2 + (num ? Math.sin(t * 80) * 4 : 0), H * 0.9); ctx.scale(lerp(0.7, 1, k), lerp(0.7, 1, k));
  ctx.font = LF(110); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 14; ctx.strokeStyle = PAL.ink; ctx.strokeText(w, 0, 0);
  ctx.shadowColor = PAL.fire; ctx.shadowBlur = 30; ctx.fillStyle = PAL.gold; ctx.fillText(w, 0, 0); ctx.restore();
}

M.film({ fonts: [LF(100), MF(50)], images: IMAGES, hits: HITS, samples: 2,
  async init() { await G.initGL(); SUN = sunSet(); }, draw });
