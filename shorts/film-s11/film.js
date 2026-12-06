// Luffy vs el pulpo (ES): anime-style pirate (inspired, original design) + realistic painted octopus.
// Identity (new): underwater reef with caustics + bubbles, rubbery "stretch" graphics (squash/stretch labels and bars),
// Fredoka rounded type, captions as wobbly bubble words, jelly-wobble transitions, bright tropical palette.
import * as M from './lib/motion.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { red: '#E8423F', yellow: '#FFD23F', sea: '#0C5A8A', deep: '#06304D', white: '#FFFFFF', coral: '#FF7A59', mint: '#53E3C6' };
const T = { luffy: 8.9, rubber: 13.6, octo: 19.3, hole: 23.8, arms: 31.1, mimic: 36.4, hearts: 42.9, end: 44.7, fin: 51.5 };
const HITS = [
  [0.0, 'boing', 'boing', { pitch: 'C5', to: 'C6' }], [1.5, 'stretch', 'boing', { pitch: 'E5', to: 'E6' }], [3.6, 'dive', 'whoosh', { len: 0.5 }],
  [7.3, 'octopus', 'pop', { pitch: 'A5' }], [8.3, 'question', 'pop', { pitch: 'D6' }], [8.9, 'wobble', 'whoosh', { len: 0.3 }],
  [9.5, 'long arm', 'boing', { pitch: 'C5', to: 'G6' }], [11.3, 'balloon', 'boing', { pitch: 'G5', to: 'C5' }], [12.5, 'bounce', 'thud'],
  [13.6, 'wobble', 'whoosh', { len: 0.3 }], [17.3, 'x8', 'boing', { pitch: 'C5', to: 'C6' }], [18.8, 'SNAP', 'impact'],
  [19.3, 'wobble', 'whoosh', { len: 0.3 }], [20.7, 'no bones', 'pop', { pitch: 'E6' }], [23.1, 'beak', 'tick'],
  [23.8, 'wobble', 'whoosh', { len: 0.3 }], [27.0, 'coin', 'bell', { pitch: 'A6' }], [29.1, 'squeeze', 'boing', { pitch: 'G5', to: 'C5' }],
  [31.1, 'wobble', 'whoosh', { len: 0.3 }], [35.1, 'stiff', 'thud'], [36.4, 'wobble', 'whoosh', { len: 0.3 }],
  [38.8, 'lionfish', 'pop', { pitch: 'A5' }], [39.6, 'snake', 'pop', { pitch: 'C6' }], [40.8, 'flounder', 'pop', { pitch: 'E6' }],
  [42.9, 'wobble', 'whoosh', { len: 0.3 }], [43.2, 'hearts', 'thud'], [44.7, 'wobble', 'whoosh', { len: 0.3 }], [49.1, 'invisible', 'swell', { len: 0.8 }],
];
const KEYS = ['L0_base', 'L1_estica', 'L2_infla', 'L3_torce', 'L4_ri', 'L5_surpreso', 'O0_base', 'O1_estica', 'O2_espreme', 'O3_bola', 'O4_peixe_leao', 'O5_cobra', 'O6_coracoes', 'P1_recife'];
const IMAGES = Object.fromEntries(KEYS.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
const LF = (s, w = 700) => font(s, w, 'Label');
const pop = (t, a, b) => (t < a || t > b + 0.25 ? 0 : E.outBack(prog(t, a, a + 0.3), 2.6) * (1 - E.inBack(prog(t, b, b + 0.25), 1.4)));
const smooth = (x) => x * x * (3 - 2 * x);
const jelly = (t, t0, amp = 0.12) => (t < t0 ? 1 : 1 + amp * Math.exp(-(t - t0) * 5) * Math.sin((t - t0) * 22));

function spr(ctx, key, x, y, h, { rot = 0, a = 1, sx = 1, sy = 1, ay = 0.5 } = {}) {
  const img = IMG[key]; if (!img) return;
  const w = img.width * h / img.height;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(img, -w / 2, -h * ay, w, h); ctx.restore();
}
function reef(ctx, t, ox = 0, z = 1.15, dark = 0) {
  const img = IMG.P1; if (img) { const s = Math.max(W / img.width, H / img.height) * z, w = img.width * s, h = img.height * s; ctx.drawImage(img, (W - w) / 2 + ox, (H - h) / 2, w, h); }
  // caustics
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.25; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
  for (let i = 0; i < 10; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = (i * 200 + Math.sin(x * 0.012 + t * 1.3 + i) * 30) % H; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
  if (dark) { ctx.fillStyle = `rgba(6,48,77,${dark})`; ctx.fillRect(0, 0, W, H); }
  bubbles(ctx, t);
}
function bubbles(ctx, t, n = 26) { const r = mulberry32(4); for (let i = 0; i < n; i++) { const x = r() * W + Math.sin(t * 2 + i) * 12, y = (r() * H - t * (60 + r() * 90)) % H + H, rr = 4 + r() * 12; ctx.beginPath(); ctx.arc(x, y % H, rr, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke(); } }
// pirate with pose sequence, bounce, rubbery squash on each swap
function pirate(ctx, t, x, y, h, seq) {
  let key = seq[0][1], ts = seq[0][0];
  for (const [a, k] of seq) if (t >= a) { key = k; ts = a; }
  const j = jelly(t, ts, 0.18), b = Math.abs(Math.sin(t * 3)) * 18;
  spr(ctx, key, x, y - b, h * j, { sx: 1 / j, rot: Math.sin(t * 1.2) * 0.04 });
}
// octopus with breathing pulse + arm sway (rotation wobble) + drift
function octo(ctx, t, key, x, y, h, { drift = 1, ts = -9 } = {}) {
  const pulse = 1 + 0.04 * Math.sin(t * 2.4), j = jelly(t, ts, 0.14);
  spr(ctx, key, x + Math.sin(t * 0.7) * 30 * drift, y + Math.sin(t * 1.1) * 24 * drift, h * pulse * j, { sx: 1 / pulse / j, rot: Math.sin(t * 1.3) * 0.06 });
}
// rubber label: text that stretches like elastic
function rubber(ctx, str, x, y, size, col, k = 1, stretch = 1) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * stretch, k / Math.sqrt(stretch)); ctx.font = LF(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.22; ctx.strokeStyle = PAL.deep; ctx.strokeText(str, 0, 0); ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore();
}
// stretchy bar like a rubber band
function band(ctx, x0, y, len, frac, col, label, snap = false, t = 0) {
  const x1 = x0 + len * frac, mid = (x0 + x1) / 2, thick = lerp(60, 12, clamp((frac - 0.15) / 0.85));
  ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y - 40); ctx.quadraticCurveTo(mid, y - thick / 2, x1, y - 20); ctx.lineTo(x1, y + 20); ctx.quadraticCurveTo(mid, y + thick / 2, x0, y + 40); ctx.closePath();
  if (!snap) ctx.fill(); else { ctx.globalAlpha = 1 - prog(t, 18.8, 19.2); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.font = LF(44); ctx.fillStyle = PAL.white; ctx.fillText(label, x0, y - 60); ctx.restore();
}

// ================================================================== scenes
function sceneQ(ctx, t) {
  // beach -> dive: sky + water split, pirate jumps in, octopus below
  const dive = E.inOutCubic(prog(t, 3.6, 5.4)), cam = dive * H * 0.55;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.45); sky.addColorStop(0, '#7FD6FF'); sky.addColorStop(1, '#D9F4FF');
  ctx.save(); ctx.translate(0, -cam);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.45);
  ctx.save(); ctx.translate(0, H * 0.45); reef(ctx, t, 0, 1.2); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(0, H * 0.45 - 6, W, 12);
  if (t < 3.6) pirate(ctx, t, W * 0.5, H * 0.24, 620, [[0, 'L0'], [1.5, 'L1'], [2.6, 'L3']]);
  else pirate(ctx, t, W * 0.5, lerp(H * 0.24, H * 0.75, dive), 560, [[3.6, 'L2']]);
  ctx.restore();
  if (t > 5.0) octo(ctx, t, 'O0', W * 0.55, lerp(H * 1.1, H * 0.6, E.outBack(prog(t, 5.2, 7.4), 1.2)), 640, { ts: 7.3 });
  rubber(ctx, 'VS', W / 2, H * 0.16, 180, PAL.yellow, pop(t, 7.3, 8.8), 1 + 0.3 * Math.sin(t * 6));
  rubber(ctx, '¿?', W * 0.8, H * 0.3, 160, PAL.coral, pop(t, 8.3, 8.8));
}
function sceneLuffy(ctx, t) {
  reef(ctx, t, -prog(t, T.luffy, T.rubber) * 60, 1.2, 0.2);
  pirate(ctx, t, W * 0.45, H * 0.5, 980, [[T.luffy, 'L0'], [9.5, 'L1'], [11.3, 'L2'], [12.5, 'L3']]);
  rubber(ctx, 'DECENAS DE METROS', W / 2, H * 0.14, 90, PAL.yellow, pop(t, 10.3, 11.2), 1 + 0.6 * smooth(prog(t, 10.3, 11.0)));
  rubber(ctx, '¡GLOBO!', W / 2, H * 0.14, 130, PAL.coral, pop(t, 11.3, 12.4));
  if (t > 12.5) { const r = mulberry32(2); for (let i = 0; i < 6; i++) { const p = prog(t, 12.5 + i * 0.1, 13.1 + i * 0.1); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(lerp(W * 0.9, W * 0.5, p < 0.5 ? p * 2 : 2 - p * 2) , H * 0.35 + i * 60, 10, 0, TAU); ctx.fill(); } rubber(ctx, '¡REBOTAN!', W / 2, H * 0.14, 120, PAL.mint, pop(t, 12.5, 13.5)); }
}
function sceneRubber(ctx, t) {
  ctx.fillStyle = PAL.deep; ctx.fillRect(0, 0, W, H); bubbles(ctx, t, 40);
  rubber(ctx, 'GOMA REAL', W / 2, H * 0.14, 130, PAL.yellow, pop(t, 13.8, 19.1));
  const f = t < 18.8 ? E.outCubic(prog(t, 16.2, 18.6)) : 1;
  band(ctx, 90, H * 0.42, W - 180, 0.12 + 0.88 * f, '#C9A26B', 'CAUCHO', t >= 18.8, t);
  rubber(ctx, `x${Math.max(1, Math.round(8 * f))}`, W / 2, H * 0.56, 160, PAL.coral, pop(t, 17.3, 19.1), 1 + 0.4 * f);
  if (t > 18.8) rubber(ctx, '¡SNAP!', W / 2, H * 0.4, 200, PAL.red, pop(t, 18.8, 19.2), 1.2);
  pirate(ctx, t, W * 0.78, H * 0.82, 460, [[13.6, 'L5']]);
}
function sceneOcto(ctx, t) {
  reef(ctx, t, 0, 1.25);
  octo(ctx, t, t < 21.4 ? 'O0' : 'O1', W * 0.5, H * 0.5, 900, { ts: 21.4 });
  rubber(ctx, '0 HUESOS', W / 2, H * 0.14, 140, PAL.yellow, pop(t, 20.7, 23.0));
  if (t > 23.1) { rubber(ctx, 'SOLO EL PICO', W / 2, H * 0.14, 110, PAL.coral, pop(t, 23.1, 23.7)); ctx.strokeStyle = PAL.coral; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.53, 60 + Math.sin(t * 10) * 6, 0, TAU); ctx.stroke(); }
}
function sceneHole(ctx, t) {
  reef(ctx, t, 0, 1.6, 0.25);
  const k = smooth(prog(t, 27.6, 30.6));
  octo(ctx, t, 'O2', W * 0.5, H * 0.5, 620 * (1 + k * 0.08), { drift: 0.3, ts: 27.6 });
  // coin size comparison
  const ck = pop(t, 27.0, 30.9); if (ck > 0) { ctx.save(); ctx.translate(W * 0.78, H * 0.28); ctx.scale(ck, ck); ctx.fillStyle = '#D9A93A'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#8a6a1d'; ctx.stroke(); ctx.font = LF(40); ctx.fillStyle = '#8a6a1d'; ctx.textAlign = 'center'; ctx.fillText('2,5 cm', 0, 14); ctx.restore(); }
  rubber(ctx, 'UNA MONEDA', W / 2, H * 0.14, 120, PAL.yellow, pop(t, 26.0, 28.9));
  rubber(ctx, '1. BRAZOS', W * 0.35, H * 0.8, 90, PAL.mint, pop(t, 27.6, 30.9));
  rubber(ctx, '2. CABEZA', W * 0.65, H * 0.86, 90, PAL.coral, pop(t, 29.1, 30.9));
}
function sceneArms(ctx, t) {
  reef(ctx, t, 30, 1.25);
  const key = t < 35.1 ? 'O1' : 'O3';
  octo(ctx, t, key, W * 0.5, H * 0.5, 880, { ts: 35.1 });
  rubber(ctx, 'CUALQUIER PUNTO', W / 2, H * 0.14, 90, PAL.yellow, pop(t, 32.7, 34.4), 1 + 0.2 * Math.sin(t * 5));
  rubber(ctx, '¡RÍGIDO!', W / 2, H * 0.14, 130, PAL.coral, pop(t, 35.1, 36.2));
}
function sceneMimic(ctx, t) {
  reef(ctx, t, -prog(t, T.mimic, T.hearts) * 80, 1.3);
  const forms = [[36.4, 'O0', 'PULPO MIMO'], [38.8, 'O4', 'PEZ LEÓN'], [39.6, 'O5', 'SERPIENTE'], [40.8, 'O3', 'LENGUADO']];
  let cur = forms[0]; for (const f of forms) if (t >= f[0]) cur = f;
  octo(ctx, t, cur[1], W * 0.5, H * 0.52, 820, { ts: cur[0] });
  rubber(ctx, cur[2], W / 2, H * 0.14, 110, PAL.yellow, pop(t, cur[0], cur[0] + 1.2 > 42.7 ? 42.7 : cur[0] + 1.6));
}
function sceneHearts(ctx, t) {
  ctx.fillStyle = PAL.deep; ctx.fillRect(0, 0, W, H); bubbles(ctx, t, 40);
  const beat = 1 + 0.06 * Math.max(0, Math.sin(t * 8));
  octo(ctx, t, 'O6', W * 0.5, H * 0.5, 900 * beat, { drift: 0.3 });
  rubber(ctx, '3 CORAZONES', W / 2, H * 0.14, 110, PAL.red, pop(t, 43.2, 44.6));
  rubber(ctx, 'SANGRE AZUL', W / 2, H * 0.86, 100, '#6FB8FF', pop(t, 44.0, 44.6));
}
function sceneEnd(ctx, t) {
  reef(ctx, t, 0, 1.2);
  // split: pirate left, octopus right; the octopus fades to invisible (camouflage) at the end
  pirate(ctx, t, W * 0.3, H * 0.55, 760, [[T.end, 'L1'], [46.6, 'L4'], [49.1, 'L5']]);
  const inv = smooth(prog(t, 49.1, 50.6));
  ctx.save(); ctx.globalAlpha = 1 - 0.92 * inv; octo(ctx, t, 'O0', W * 0.72, H * 0.55, 620, { ts: 47.1 }); ctx.restore();
  if (inv > 0) { ctx.save(); ctx.globalAlpha = inv * 0.6; ctx.strokeStyle = PAL.white; ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(W * 0.72, H * 0.55, 260, 230, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
  rubber(ctx, 'FRUTA DEL DIABLO', W * 0.3, H * 0.16, 70, PAL.yellow, pop(t, 45.7, 48.6));
  rubber(ctx, 'SIN PODERES', W * 0.72, H * 0.16, 70, PAL.mint, pop(t, 47.6, 49.0));
  rubber(ctx, '¡INVISIBLE!', W / 2, H * 0.84, 140, PAL.coral, pop(t, 49.1, 51.5));
}

const SCENES = [[0, sceneQ], [T.luffy, sceneLuffy], [T.rubber, sceneRubber], [T.octo, sceneOcto], [T.hole, sceneHole], [T.arms, sceneArms], [T.mimic, sceneMimic], [T.hearts, sceneHearts], [T.end, sceneEnd]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), t0 = SCENES[i][0];
  // jelly-wobble transition: the new scene enters with a squash-stretch of the whole frame
  const j = i > 0 ? jelly(t, t0, 0.06) : 1;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 / j, j); ctx.translate(-W / 2, -H / 2);
  SCENES[i][1](ctx, t);
  if (i > 0 && t < t0 + 0.2) { ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - prog(t, t0, t0 + 0.2))})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
  caption(ctx, t);
}
// wobbly bubble word caption
function caption(ctx, t) {
  if (t > VO_END + 0.2) return;
  let i = -1; for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const w = WORDS[i][0], j = jelly(t, WORDS[i][1], 0.25);
  ctx.save(); ctx.translate(W / 2, H * 0.92); ctx.scale(j, 1 / j); ctx.font = LF(86);
  const tw = ctx.measureText(w).width + 70;
  ctx.fillStyle = PAL.white; ctx.beginPath(); ctx.roundRect(-tw / 2, -58, tw, 116, 58); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = PAL.sea; ctx.stroke();
  ctx.fillStyle = PAL.sea; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(w, 0, 4); ctx.restore();
}

M.film({ fonts: [LF(100)], images: IMAGES, hits: HITS, samples: 6, draw });
