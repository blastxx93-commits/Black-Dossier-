// Arquero vs Águila (ES): realistic digital-painting illustrations (Nano Banana), 2.5D parallax plates.
// Identity (new): painterly realism, scope / eagle-vision reticles, iris transitions, karaoke captions in serif,
// gold + deep-sky palette, eye-chart "myth" device, split-screen ending.
import * as M from './lib/motion.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { gold: '#E9B44C', sky: '#1E3A5F', ink: '#0E1A2B', white: '#FFFFFF', cyan: '#7FE7FF', red: '#E5484D' };
const T = { oly: 3.95, aim: 14.45, eagle: 22.2, myth: 30.45, hunt: 36.15, end: 41.45, fin: 47.5 };

const HITS = [
  [3.36, 'question', 'bell', { pitch: 'A5' }], [3.95, 'iris', 'whoosh', { len: 0.35 }], [5.2, 'pan 70 m', 'whoosh', { len: 1.2, from: 300, to: 1200 }],
  [6.12, '70 m', 'blip', { pitch: 'E6' }], [8.38, 'ten ring', 'bell', { pitch: 'E6' }], [11.24, 'CD', 'pop', { pitch: 'A5' }], [11.9, 'blur', 'swell', { len: 0.6 }],
  [14.45, 'iris', 'whoosh', { len: 0.35 }], [15.5, 'sight', 'tick'], [17.3, 'heartbeat', 'thud'], [18.1, 'heartbeat', 'thud'], [18.6, 'release', 'whoosh', { len: 0.25, from: 2400, to: 600 }],
  [20.74, '200 km/h', 'pop', { pitch: 'D6' }], [22.2, 'iris', 'whoosh', { len: 0.35 }], [24.16, 'eye', 'swell', { len: 0.5 }], [25.34, 'two foveae', 'blip', { pitch: 'A6' }],
  [29.0, 'binoculars', 'pop', { pitch: 'E6' }], [30.45, 'iris', 'whoosh', { len: 0.35 }], [31.06, 'x8', 'pop', { pitch: 'A5' }], [33.4, 'measured', 'tick'], [35.0, 'x2.5', 'bell', { pitch: 'D6' }],
  [36.15, 'iris', 'whoosh', { len: 0.35 }], [37.44, 'rabbit zoom', 'swell', { len: 0.5 }], [39.44, 'stoop', 'riser', { len: 0.9 }], [41.45, 'split', 'whoosh', { len: 0.35 }],
  [42.56, '70 m', 'blip', { pitch: 'E5' }], [45.22, '160 m', 'bell', { pitch: 'A5' }], [46.2, 'flyover', 'whoosh', { len: 0.7, from: 400, to: 1600 }],
];

const NAMES = ['A7_caminha_a', 'A8_caminha_b', 'A9_pega_flecha', 'A10_puxa_meio', 'A11_segura', 'A12_continua', 'A13_abaixa', 'A14_aponta', 'E8_pouso', 'E9_vira', 'A0_base', 'A1_encaixa', 'A2_levanta', 'A3_mira', 'A4_solta', 'A5_rosto', 'A6_espantado', 'E0_base', 'E1_asas_cima', 'E2_asas_meio', 'E3_asas_baixo', 'E4_planando', 'E5_picada', 'E6_garras', 'E7_olho', 'O1_diana', 'O2_flecha', 'O3_conejo', 'P1_ceu_montanhas', 'P2_campo', 'P3_vale'];
const IMAGES = Object.fromEntries(NAMES.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
const LF = (s) => font(s, 400, 'Label');

// sprite anchored at bottom-centre, sized by height
function spr(ctx, key, x, y, h, { rot = 0, a = 1, sx = 1, sy = 1, ax = 0.5, ay = 1 } = {}) {
  const img = IMG[key]; if (!img) return;
  const w = img.width * h / img.height;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(img, -w * ax, -h * ay, w, h); ctx.restore();
}
// full-frame plate with slow parallax (px offset) and zoom
function plate(ctx, key, ox = 0, oy = 0, z = 1.15, blur = 0) {
  const img = IMG[key]; if (!img) { ctx.fillStyle = PAL.sky; ctx.fillRect(0, 0, W, H); return; }
  const s = Math.max(W / img.width, H / img.height) * z, w = img.width * s, h = img.height * s;
  ctx.save(); if (blur) ctx.filter = `blur(${blur}px)`; ctx.drawImage(img, (W - w) / 2 + ox, (H - h) / 2 + oy, w, h); ctx.restore();
}
function grade(ctx, warm = 0.12) {   // soft cinematic grade + vignette
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(233,180,76,${warm})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.5, H * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,14,24,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function shadow(ctx, x, y, w, a = 0.28) { ctx.save(); ctx.fillStyle = `rgba(20,25,10,${a})`; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.12, 0, 0, TAU); ctx.fill(); ctx.restore(); }
function title(ctx, str, x, y, size, col, k = 1, rot = 0) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = LF(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 6;
  ctx.lineWidth = size * 0.12; ctx.strokeStyle = 'rgba(8,14,24,0.85)'; ctx.strokeText(str, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore();
}
const pop = (t, a, b) => (t < a || t > b + 0.3 ? 0 : E.outBack(prog(t, a, a + 0.25), 1.6) * (1 - E.inCubic(prog(t, b, b + 0.3))));
// thin gold reticle
function reticle(ctx, x, y, r, a, rot = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.stroke();
  for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.2, Math.sin(an) * r * 0.2); ctx.lineTo(Math.cos(an) * r * 1.15, Math.sin(an) * r * 1.15); ctx.stroke(); }
  ctx.restore();
}
// circular "scope" view: draw fn inside a circle
function scope(ctx, x, y, r, fn, a = 1) {
  if (r <= 1) return;
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); fn(); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 10; ctx.strokeStyle = PAL.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = PAL.gold; ctx.stroke(); ctx.restore();
}

// ---------------------------------------------------------------- living characters
// seq: [[tStart, key], ...]; adds breathing, weight-shift sway, a squash on every pose change, optional tremble
function archer(ctx, t, x, y, h, seq, { tremble = 0, recoil = 0 } = {}) {
  let key = seq[0][1], ts = seq[0][0];
  for (const [a, k] of seq) if (t >= a) { key = k; ts = a; }
  const since = t - ts, sq = 1 - 0.035 * Math.exp(-since * 12) * Math.cos(since * 30);   // overshoot on pose swap
  const breath = 1 + 0.012 * Math.sin(t * 2.4), sway = 0.012 * Math.sin(t * 0.9) + 0.006 * Math.sin(t * 2.3);
  const tr = tremble ? (Math.sin(t * 47) + Math.sin(t * 61)) * 2.2 * tremble : 0;
  const rc = recoil ? -recoil * 26 * Math.exp(-since * 6) * Math.cos(since * 18) : 0;
  shadow(ctx, x, y - 4, h * 0.13);
  spr(ctx, key, x + tr + rc, y, h * breath * sq, { rot: sway, sx: 1 / breath });
  return key;
}
function flap(ctx, t, x, y, h, rate = 7, { rot = 0 } = {}) {
  const ph = (t * rate) % 1, keys = ['E1', 'E2', 'E3', 'E2'], k = keys[Math.floor(ph * 4)];
  spr(ctx, k, x, y - Math.sin(ph * TAU) * h * 0.05, h, { ay: 0.5, rot: rot + Math.sin(t * 1.7) * 0.04 });
}

// ================================================================== Q
function sceneQ(ctx, t) {
  const z = lerp(1.2, 1.32, prog(t, 0, 4));
  plate(ctx, 'P2', -t * 8, 0, z);
  // the archer walks in to the shooting line (alternating steps), then settles
  const walk = clamp(t / 1.7), ax = lerp(-W * 0.1, W * 0.3, E.outSine ? E.outCubic(walk) : walk);
  const step = Math.floor(t * 3.2) % 2 ? 'A7' : 'A8';
  archer(ctx, t, ax, H * 0.83 - (t < 1.7 ? Math.abs(Math.sin(t * Math.PI * 3.2)) * 10 : 0), 980 * (z / 1.2), [[0, step], [1.7, 'A0']]);
  // eagle flaps in, brakes, lands and turns its head
  const p = E.outCubic(prog(t, 0.6, 2.3));
  if (t < 2.0) flap(ctx, t, lerp(W + 300, W * 0.74, p), lerp(H * 0.15, H * 0.42, p), 520, 6);
  else spr(ctx, t < 2.4 ? 'E8' : t < 3.0 ? 'E0' : 'E9', W * 0.74, H * 0.6 + (t < 2.4 ? -40 * (1 - prog(t, 2.0, 2.4)) : 0), 560 * (t < 2.4 ? 1.05 : 1));
  grade(ctx);
  title(ctx, '¿?', W / 2, H * 0.17, 230, PAL.gold, pop(t, 3.36, 3.9));
}

// ================================================================== OLY: 70 m, the ten ring, a CD, human eye
function sceneOly(ctx, t) {
  // camera travels 70 m along the range (parallax) then lands on the target
  const pan = E.inOutCubic(prog(t, 5.2, 6.9));
  plate(ctx, 'P2', -pan * 520, 0, 1.45);
  if (t < 7.0) { const ax = W * 0.28 - pan * 1500; archer(ctx, t, ax, H * 0.85, 1000, [[0, 'A9'], [4.5, 'A1'], [5.6, 'A2']]); }
  // 70 m measure line racing across
  if (t > 5.2 && t < 7.4) {
    const k = E.outCubic(prog(t, 5.2, 6.4));
    ctx.save(); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 6; ctx.setLineDash([24, 14]); ctx.lineDashOffset = -t * 300;
    ctx.beginPath(); ctx.moveTo(40, H * 0.62); ctx.lineTo(lerp(40, W - 40, k), H * 0.62); ctx.stroke(); ctx.restore();
    title(ctx, '70 m', W / 2, H * 0.55, 150, PAL.white, pop(t, 6.12, 7.2));
  }
  // target close-up (7.1 - 11.8): rings, the ten highlighted, a CD laid next to it
  const tk = E.outCubic(prog(t, 7.0, 7.5));
  if (tk > 0) {
    ctx.save(); ctx.globalAlpha = tk; plate(ctx, 'P2', -520, 0, 1.9, 10); ctx.restore();
    const blurK = smooth(prog(t, 11.8, 12.6));
    const tz = lerp(1, 0.18, blurK);                                   // shrinks to 70 m size
    ctx.save(); if (blurK > 0) ctx.filter = `blur(${blurK * 6}px)`;
    spr(ctx, 'O1', W / 2, H * 0.47, 900 * tz * tk, { ay: 0.5 });
    ctx.restore();
    const ring = pop(t, 8.38, 11.6);
    if (ring > 0) { ctx.save(); ctx.strokeStyle = PAL.cyan; ctx.lineWidth = 8; ctx.globalAlpha = Math.min(1, ring); ctx.beginPath(); ctx.arc(W / 2, H * 0.47, 70 * (1 + 0.05 * Math.sin(t * 8)), 0, TAU); ctx.stroke(); ctx.restore(); title(ctx, '10 = 12 cm', W / 2, H * 0.2, 120, PAL.white, ring); }
    const cd = pop(t, 11.24, 11.75);
    if (cd > 0) { ctx.save(); ctx.translate(W * 0.78, H * 0.47); ctx.scale(cd, cd); const g = ctx.createConicGradient(t, 0, 0); ['#ffd6f5', '#c8f7ff', '#fff3b0', '#e0d0ff', '#ffd6f5'].forEach((c, i) => g.addColorStop(i / 4, c)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill(); ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(0, 0, 10, 0, TAU); ctx.fill(); ctx.restore(); title(ctx, 'CD', W * 0.78, H * 0.38, 90, PAL.gold, cd); }
    if (blurK > 0.3) title(ctx, 'OJO HUMANO', W / 2, H * 0.2, 110, PAL.white, pop(t, 12.3, 14.3));
  }
  grade(ctx);
}
const smooth = (x) => x * x * (3 - 2 * x);

// ================================================================== AIM: sight, breath, heartbeat, release, 200+ km/h
function sceneAim(ctx, t) {
  plate(ctx, 'P2', -t * 6, 0, 1.3, 3);
  let key = 'A2';
  if (t > 15.0) key = 'A3';
  if (t > 18.6) key = 'A4';
  if (t >= 15.9 && t < 18.6) {
    // face close-up with breathing scale + heartbeat line
    const br = 1 + 0.015 * Math.sin((t - 15.9) * 2.2);
    spr(ctx, 'A5', W * 0.45, H * 0.92, 1500 * br);
    reticle(ctx, W * 0.8, H * 0.3, 90, smooth(prog(t, 16.0, 16.3)), t * 0.2);
    // ECG
    ctx.save(); ctx.strokeStyle = PAL.red; ctx.lineWidth = 6; ctx.beginPath();
    for (let x = 0; x <= W; x += 6) { const tt = t - (W - x) / 600, ph = ((tt - 17.3) / 0.8) % 1, beat = tt > 17.0 && ph < 0.08 ? Math.sin(ph / 0.08 * Math.PI) * 70 : 0; const y = H * 0.12 - beat; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
    title(ctx, 'ENTRE LATIDOS', W / 2, H * 0.2, 90, PAL.white, pop(t, 17.96, 18.55));
  } else {
    const trem = t > 17.9 && t < 18.6 ? smooth(prog(t, 17.9, 18.5)) : 0;
    archer(ctx, t, W * 0.3, H * 0.85, 1000, [[0, 'A2'], [14.8, 'A10'], [15.2, 'A3'], [17.0, 'A11'], [18.6, 'A4'], [19.05, 'A12'], [20.3, 'A13']], { tremble: trem, recoil: t >= 18.6 && t < 19.05 ? 1 : 0 });
    // string vibration right after the release
    if (t > 18.6 && t < 19.3) { const v = Math.exp(-(t - 18.6) * 8); ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.8 * v})`; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(W * 0.43 + i * 6 * v * Math.sin(t * 90), H * 0.25); ctx.lineTo(W * 0.43 - i * 6 * v * Math.sin(t * 90), H * 0.6); ctx.stroke(); } ctx.restore(); }
  }
  // arrow flight with motion streaks after release
  if (t > 18.6) {
    const p = prog(t, 18.6, 22.2), ax = lerp(W * 0.55, W * 3.2, p), ay = H * 0.47 - Math.sin(p * Math.PI) * 30;
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(ax - 120 - i * 60, ay - 18 + i * 7); ctx.lineTo(ax - 600 - i * 60, ay - 18 + i * 7); ctx.stroke(); } ctx.restore();
    spr(ctx, 'O2', ax, ay, 90, { ay: 0.5, ax: 0.8 });
  }
  grade(ctx);
  title(ctx, 'MIRA', W * 0.8, H * 0.42, 80, PAL.gold, t < 15.9 ? pop(t, 15.5, 15.85) : 0);
  title(ctx, '+200 km/h', W / 2, H * 0.2, 150, PAL.gold, pop(t, 20.74, 22.1));
}

// ================================================================== EAGLE: no sight, two foveae, binoculars
function sceneEagle(ctx, t) {
  plate(ctx, 'P1', -(t - T.eagle) * 30, 0, 1.25);
  if (t < 24.1) {
    flap(ctx, t, lerp(-200, W * 0.55, E.outCubic(prog(t, T.eagle, 23.6))), H * 0.55 + Math.sin(t * 1.3) * 30, 700, 5.5);
    title(ctx, 'SIN MIRA', W / 2, H * 0.18, 130, PAL.white, pop(t, 22.96, 24.0));
  } else {
    // eye close-up with the two foveae: forward and sideways cones
    const z = lerp(1, 1.08, prog(t, 24.1, 30.4));
    spr(ctx, 'E7', W * 0.5, H * 0.95, 1700 * z);
    const ex = W * 0.6, ey = H * 0.46;
    const c1 = smooth(prog(t, 25.34, 25.8)), c2 = smooth(prog(t, 27.48, 27.9));
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    if (c1 > 0) { const g = ctx.createLinearGradient(ex, ey, W, ey); g.addColorStop(0, 'rgba(127,231,255,0.7)'); g.addColorStop(1, 'rgba(127,231,255,0)'); ctx.fillStyle = g; ctx.globalAlpha = c1; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(W + 50, ey - 220); ctx.lineTo(W + 50, ey + 220); ctx.fill(); }
    if (c2 > 0) { const g = ctx.createLinearGradient(ex, ey, ex, H); g.addColorStop(0, 'rgba(233,180,76,0.7)'); g.addColorStop(1, 'rgba(233,180,76,0)'); ctx.fillStyle = g; ctx.globalAlpha = c2; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - 260, H + 50); ctx.lineTo(ex + 260, H + 50); ctx.fill(); }
    ctx.restore();
    for (const [c, dx, dy, col] of [[c1, 0, 0, PAL.cyan], [c2, -18, 22, PAL.gold]]) if (c > 0) { ctx.beginPath(); ctx.arc(ex + dx, ey + dy, 14, 0, TAU); ctx.fillStyle = col; ctx.globalAlpha = c; ctx.fill(); ctx.globalAlpha = 1; }
    title(ctx, '2 FÓVEAS', W / 2, H * 0.16, 130, PAL.white, pop(t, 25.34, 28.9));
    title(ctx, 'FRENTE', W * 0.8, H * 0.37, 70, PAL.cyan, pop(t, 26.9, 28.9));
    title(ctx, 'LADO', W * 0.42, H * 0.72, 70, PAL.gold, pop(t, 28.22, 28.9));
    // binoculars icon
    const bk = pop(t, 29.0, 30.4);
    if (bk > 0) { ctx.save(); ctx.translate(W / 2, H * 0.22); ctx.scale(bk, bk); ctx.fillStyle = PAL.ink; ctx.strokeStyle = PAL.gold; ctx.lineWidth = 8; for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s * 95 - 60, -50, 120, 150, 30); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 95, 85, 52, 0, TAU); ctx.fillStyle = '#3a6ea5'; ctx.fill(); ctx.stroke(); ctx.fillStyle = PAL.ink; } ctx.fillRect(-40, -10, 80, 50); ctx.restore(); }
  }
  grade(ctx, 0.08);
}

// ================================================================== MYTH: eye chart, x8 claimed vs ~x2.5 measured
function sceneMyth(ctx, t) {
  ctx.fillStyle = '#F4EFE4'; ctx.fillRect(0, 0, W, H);
  // eye chart rows: human reads down to row 7; eagle's measured acuity ~2.3x reads ~2.3x smaller
  const rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D', 'D E F P O T E C', 'L E F O D P C T'];
  let y = H * 0.12;
  rows.forEach((r, i) => { const s = 170 * Math.pow(0.78, i); ctx.font = font(s, 700, 'UI'); ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(r, W / 2, y); y += s * 1.25; });
  // human line marker and eagle line marker
  const hy = H * 0.12, rowY = (i) => { let yy = H * 0.12; for (let k = 0; k < i; k++) yy += 170 * Math.pow(0.78, k) * 1.25; return yy; };
  const mark = (i, col, label, a) => { if (a <= 0) return; const yy = rowY(i) + 170 * Math.pow(0.78, i) * 0.5; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(40, yy - 4, 60, 8); ctx.fillRect(W - 100, yy - 4, 60, 8); ctx.restore(); title(ctx, label, W - 210, yy - 50, 50, col, a); };
  mark(5, '#3a6ea5', 'TÚ', pop(t, 30.9, 36.0));
  // the claimed x8: an arrow that shoots off the chart, then crossed out
  const c8 = pop(t, 31.06, 33.3);
  title(ctx, '¿x8?', W / 2, H * 0.66, 190, PAL.red, c8, -0.06);
  if (t > 32.6 && t < 33.6) { const k = prog(t, 32.6, 32.9); ctx.save(); ctx.strokeStyle = PAL.red; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(W * 0.25, H * 0.66); ctx.lineTo(lerp(W * 0.25, W * 0.75, k), H * 0.66); ctx.stroke(); ctx.restore(); }
  // measured: ~x2.5 -> eagle reads the last line
  mark(8, PAL.gold, 'ÁGUILA', pop(t, 34.6, 36.0));
  title(ctx, '≈ x2,5', W / 2, H * 0.66, 190, PAL.gold, pop(t, 35.0, 36.0));
  title(ctx, 'MEDIDO', W / 2, H * 0.73, 80, PAL.ink, pop(t, 33.4, 36.0));
}

// ================================================================== HUNT: rabbit at 1+ km, stoop as fast as the arrow
function sceneHunt(ctx, t) {
  const dive = smooth(prog(t, 39.4, 41.4));
  plate(ctx, 'P3', 0, -dive * 260, lerp(1.2, 1.9, dive));
  if (t < 39.4) {
    spr(ctx, 'E4', W * 0.5 + Math.sin(t * 0.9) * 120, H * 0.36 + Math.sin(t * 1.4) * 30, 820, { ay: 0.5, rot: Math.cos(t * 0.9) * 0.18 });
    // eagle-vision scope onto the rabbit
    const sk = smooth(prog(t, 37.3, 37.8));
    scope(ctx, W * 0.5, H * 0.74, 260 * sk, () => { ctx.fillStyle = '#6f8f4e'; ctx.fillRect(0, 0, W, H); plate(ctx, 'P3', 0, -380, 4.5); spr(ctx, 'O3', W * 0.5, H * 0.79, 300); }, sk);
    title(ctx, '+1 km', W * 0.5, H * 0.56, 110, PAL.gold, pop(t, 38.22, 39.3));
  } else {
    // stoop: eagle head-down, arrow racing beside it
    const y = lerp(H * 0.2, H * 0.62, smooth(prog(t, 39.4, 41.3)));
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 6; const r = mulberry32(3); for (let i = 0; i < 14; i++) { const x = r() * W, yy = (r() * H - t * 2600) % H + H; ctx.beginPath(); ctx.moveTo(x, yy % H); ctx.lineTo(x, (yy % H) - 220); ctx.stroke(); } ctx.restore();
    spr(ctx, 'E5', W * 0.42, y, 900, { ay: 0.5 });
    spr(ctx, 'O2', W * 0.78, y + 60, 110, { ay: 0.5, rot: Math.PI / 2 });
    title(ctx, '≈ FLECHA', W / 2, H * 0.14, 130, PAL.white, pop(t, 40.0, 41.35));
  }
  grade(ctx, 0.1);
}

// ================================================================== END: split view 70 m vs 160 m, amazed archer, flyover
function sceneEnd(ctx, t) {
  if (t < 46.0) {
    const k = smooth(prog(t, T.end, 41.9));
    // left: human at 70 m (small, blurred) ; right: eagle at 160 m (same size, sharp)
    const half = (x0, label, sub, blurPx, col, a) => {
      ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W / 2, H); ctx.clip();
      plate(ctx, 'P2', x0 - W / 4, 0, 1.3, 2);
      ctx.save(); if (blurPx) ctx.filter = `blur(${blurPx}px)`; spr(ctx, 'O1', x0 + W / 4, H * 0.5, 260, { ay: 0.5 }); ctx.restore();
      scope(ctx, x0 + W / 4, H * 0.5, 190, () => {}, 0.0001);
      ctx.restore();
      title(ctx, label, x0 + W / 4, H * 0.22, 120, col, a); title(ctx, sub, x0 + W / 4, H * 0.3, 60, PAL.white, a);
    };
    half(0, '70 m', 'TÚ', 7, '#9cc7ff', pop(t, 42.56, 45.95));
    half(W / 2, '160 m', 'ÁGUILA', 0, PAL.gold, pop(t, 45.22, 45.95));
    ctx.fillStyle = PAL.ink; ctx.fillRect(W / 2 - 4, 0, 8, H * k);
    for (const x of [W / 4, W * 0.75]) reticle(ctx, x, H * 0.5, 170, k * 0.9);
  } else {
    plate(ctx, 'P2', 0, 0, 1.25);
    archer(ctx, t, W * 0.35, H * 0.85, 1000, [[46.0, 'A14'], [46.8, 'A6']]);
    const p = prog(t, 46.0, 47.4);
    flap(ctx, t, lerp(-300, W + 300, p), lerp(H * 0.32, H * 0.16, p), 600, 6.5);
    grade(ctx);
  }
}

// ================================================================== edit: iris transitions
const SCENES = [[0, sceneQ], [T.oly, sceneOly], [T.aim, sceneAim], [T.eagle, sceneEagle], [T.myth, sceneMyth], [T.hunt, sceneHunt], [T.end, sceneEnd]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), t0 = SCENES[i][0];
  const hand = 1 + 2.5 * (t > 15.2 && t < 18.6 ? 1 : 0);
  ctx.save(); ctx.translate(Math.sin(t * 1.3) * 4 * hand + Math.sin(t * 3.1) * 2 * hand, Math.cos(t * 1.1) * 3 * hand); ctx.rotate(Math.sin(t * 0.7) * 0.002 * hand);
  ctx.scale(1.012, 1.012); ctx.translate(-W * 0.006, -H * 0.006);
  if (i > 0 && t < t0 + 0.4) {
    const k = E.inOutCubic(prog(t, t0, t0 + 0.4)), R = k * Math.hypot(W, H) * 0.6;
    SCENES[i - 1][1](ctx, t);
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 0.45, R, 0, TAU); ctx.clip(); SCENES[i][1](ctx, t); ctx.restore();
    ctx.save(); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, H * 0.45, R, 0, TAU); ctx.stroke(); ctx.restore();
  } else SCENES[i][1](ctx, t);
  ctx.restore();
  karaoke(ctx, t);
}
// karaoke caption: the current phrase (up to 4 words) with the spoken word in gold
function karaoke(ctx, t) {
  if (t > VO_END + 0.2) return;
  let i = -1; for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const start = Math.floor(i / 4) * 4, words = WORDS.slice(start, start + 4).map((w) => w[0]);
  ctx.save(); ctx.font = LF(78); ctx.textBaseline = 'middle';
  const widths = words.map((w) => ctx.measureText(w + ' ').width), total = widths.reduce((a, b) => a + b, 0);
  let x = W / 2 - total / 2; const y = H * 0.83;
  ctx.fillStyle = 'rgba(8,14,24,0.55)'; ctx.beginPath(); ctx.roundRect(W / 2 - total / 2 - 30, y - 62, total + 50, 124, 24); ctx.fill();
  words.forEach((w, k) => {
    const on = start + k === i, past = start + k < i;
    ctx.fillStyle = on ? PAL.gold : past ? PAL.white : 'rgba(255,255,255,0.45)';
    const s = on ? 1 + 0.08 * (1 - prog(t, WORDS[start + k][1], WORDS[start + k][1] + 0.15)) : 1;
    ctx.save(); ctx.translate(x + widths[k] / 2, y); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.fillText(w, 0, 4); ctx.restore();
    x += widths[k];
  });
  ctx.restore();
}

M.film({ fonts: [LF(100), font(100, 700, 'UI')], images: IMAGES, hits: HITS, samples: 6, draw });
