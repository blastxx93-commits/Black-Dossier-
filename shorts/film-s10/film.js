// Krakatoa 1883 (ES): Victorian engravings (Nano Banana) animated in code.
// Identity (new): 1880s newspaper — sepia paper, IM Fell type, ink-drawn globe with shockwave rings, decibel gauge,
// telegraph-style captions on paper tape, page-burn transitions, sound visualised as ink rings.
import * as M from './lib/motion.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { paper: '#EADBB8', paperDark: '#C9B48A', ink: '#2A1C10', red: '#A8231B', ember: '#E86A2A' };
const T = { boom: 7.9, ship: 11.8, rod: 17.5, db: 27.5, wave: 34.8, tsu: 42.1, sky: 47.2, fin: 55.6 };
const HITS = [
  [0.1, 'rumble', 'sub', { len: 1.5 }], [3.3, '4800 km', 'pop', { pitch: 'A5' }], [5.1, 'date', 'type', { len: 0.8 }],
  [10.8, 'EXPLOSION', 'impact'], [11.8, 'page', 'whoosh', { len: 0.3 }], [16.5, 'eardrums', 'swell', { len: 0.6 }],
  [17.5, 'page', 'whoosh', { len: 0.3 }], [22.1, 'cannon', 'thud'], [22.6, 'cannon', 'thud'], [23.9, 'volcano', 'pop', { pitch: 'D6' }],
  [24.7, 'Madrid-NY', 'whoosh', { len: 0.8, from: 300, to: 1500 }], [27.5, 'page', 'whoosh', { len: 0.3 }], [30.5, '172 dB', 'impact'], [33.6, '120 dB', 'tick'],
  [34.8, 'page', 'whoosh', { len: 0.3 }], [37.1, 'around', 'riser', { len: 1.2 }], [41.1, '5 days', 'bell', { pitch: 'A5' }],
  [42.1, 'page', 'whoosh', { len: 0.3 }], [43.1, 'tsunami', 'whoosh', { len: 1, from: 200, to: 900 }], [46.0, '36000', 'thud'],
  [47.2, 'page', 'whoosh', { len: 0.3 }], [53.1, 'The Scream', 'bell', { pitch: 'C6' }],
];
const IMAGES = { V: 'assets/sprites/P1_vulcao.png', N: 'assets/sprites/P2_navio.png', P: 'assets/sprites/P3_policial.png', TS: 'assets/sprites/P4_tsunami.png', SUN: 'assets/sprites/P5_por_sol.png', B: 'assets/sprites/P6_barometro.png' };
let IMG = {};
const LF = (s) => font(s, 400, 'Label');
const pop = (t, a, b) => (t < a || t > b + 0.3 ? 0 : E.outBack(prog(t, a, a + 0.25), 1.6) * (1 - E.inCubic(prog(t, b, b + 0.3))));
const smooth = (x) => x * x * (3 - 2 * x);

function paperBg(ctx, t) {
  ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H);
  const r = mulberry32(3); ctx.fillStyle = 'rgba(120,90,50,0.07)'; for (let i = 0; i < 400; i++) { ctx.beginPath(); ctx.arc(r() * W, r() * H, 1 + r() * 5, 0, TAU); ctx.fill(); }
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(90,60,25,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// engraving plate with ken burns + rocking + frame
function engraving(ctx, key, x, y, w, h, { z = 1.1, ox = 0, oy = 0, rot = 0, shake = 0, t = 0 } = {}) {
  const img = IMG[key]; if (!img) return;
  const s = Math.max(w / img.width, h / img.height) * z, iw = img.width * s, ih = img.height * s;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.translate(x + w / 2 + ox + Math.sin(t * 47) * shake, y + h / 2 + oy + Math.cos(t * 39) * shake); ctx.rotate(rot);
  ctx.filter = 'sepia(0.35) contrast(1.05)'; ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih); ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = PAL.ink; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 2; ctx.strokeRect(x - 12, y - 12, w + 24, h + 24);
}
function headline(ctx, str, y, size, col = PAL.ink, k = 1) {
  if (k <= 0.001) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, k); ctx.translate(W / 2, y); ctx.scale(lerp(1.15, 1, Math.min(1, k)), lerp(1.15, 1, Math.min(1, k)));
  ctx.font = LF(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(str, 0, 0);
  const tw = ctx.measureText(str).width; ctx.fillRect(-tw / 2, size * 0.55, tw, 4); ctx.fillRect(-tw / 2, -size * 0.65, tw, 2); ctx.restore();
}
// sound as ink rings from a point
function rings(ctx, x, y, t, t0, max = 900, col = PAL.ink) {
  if (t < t0) return;
  for (let i = 0; i < 5; i++) { const p = ((t - t0) * 0.7 + i / 5) % 1; ctx.beginPath(); ctx.arc(x, y, 30 + p * max, 0, TAU); ctx.strokeStyle = col; ctx.globalAlpha = 0.8 * (1 - p); ctx.lineWidth = 5 + 6 * (1 - p); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function ash(ctx, t, n = 80, a = 0.6) { const r = mulberry32(9); ctx.save(); for (let i = 0; i < n; i++) { const x = (r() * W + Math.sin(t + i) * 30) % W, y = (r() * H + t * (40 + r() * 80)) % H; ctx.fillStyle = `rgba(60,45,30,${a * r()})`; ctx.beginPath(); ctx.arc(x, y, 2 + r() * 4, 0, TAU); ctx.fill(); } ctx.restore(); }

// ink globe (orthographic) with Krakatoa marker and a great-circle shockwave front
const KR = [-6.1 * Math.PI / 180, 105.4 * Math.PI / 180];
function globe(ctx, cx, cy, R, rotLon, t, front = -1, fronts = []) {
  const proj = (lat, lon) => { const l = lon - rotLon, x = Math.cos(lat) * Math.sin(l), y = -Math.sin(lat), z = Math.cos(lat) * Math.cos(l); return [cx + x * R, cy + y * R, z]; };
  ctx.fillStyle = '#E3D2AA'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(42,28,16,0.35)'; ctx.lineWidth = 2;
  for (let la = -60; la <= 60; la += 30) { ctx.beginPath(); let st = false; for (let lo = 0; lo <= 360; lo += 4) { const [x, y, z] = proj(la * Math.PI / 180, lo * Math.PI / 180); if (z < 0) { st = false; continue; } st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; } ctx.stroke(); }
  for (let lo = 0; lo < 360; lo += 30) { ctx.beginPath(); let st = false; for (let la = -90; la <= 90; la += 4) { const [x, y, z] = proj(la * Math.PI / 180, lo * Math.PI / 180); if (z < 0) { st = false; continue; } st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; } ctx.stroke(); }
  const LAND = [[50,10,22],[45,40,18],[60,90,30],[35,105,20],[25,80,12],[5,20,22],[-10,25,18],[-25,135,18],[40,-100,25],[55,-100,20],[-15,-60,22],[-35,-65,10],[0,115,8],[-5,105,6],[65,-40,10]];
  ctx.fillStyle = 'rgba(120,90,50,0.45)';
  for (const [la, lo, rr] of LAND) { ctx.beginPath(); let st = false; for (let b = 0; b <= 360; b += 15) { const d = rr * Math.PI / 180, br = b * Math.PI / 180, la0 = la * Math.PI / 180, lo0 = lo * Math.PI / 180; const la2 = Math.asin(Math.sin(la0) * Math.cos(d) + Math.cos(la0) * Math.sin(d) * Math.cos(br)), lo2 = lo0 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(la0), Math.cos(d) - Math.sin(la0) * Math.sin(la2)); const [x, y, z] = proj(la2, lo2); if (z < 0) continue; st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; } ctx.fill(); }
  // shockwave fronts: circles of angular radius d around Krakatoa
  const drawFront = (d, col, wdt) => {
    const [la0, lo0] = KR; ctx.beginPath(); let st = false;
    for (let b = 0; b <= 360; b += 3) { const br = b * Math.PI / 180, la = Math.asin(Math.sin(la0) * Math.cos(d) + Math.cos(la0) * Math.sin(d) * Math.cos(br)), lo = lo0 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(la0), Math.cos(d) - Math.sin(la0) * Math.sin(la)); const [x, y, z] = proj(la, lo); if (z < 0) { st = false; continue; } st ? ctx.lineTo(x, y) : ctx.moveTo(x, y); st = true; }
    ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.stroke();
  };
  for (const d of fronts) drawFront(d, 'rgba(168,35,27,0.35)', 4);
  if (front >= 0) drawFront(front, PAL.red, 9);
  const [kx, ky, kz] = proj(KR[0], KR[1]); if (kz > 0) { ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.arc(kx, ky, 14, 0, TAU); ctx.fill(); }
  ctx.lineWidth = 8; ctx.strokeStyle = PAL.ink; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
}

// ================================================================== scenes
function sceneOpen(ctx, t) {
  paperBg(ctx, t);
  globe(ctx, W / 2, H * 0.47, 400, KR[1] - 0.6 + t * 0.05, t, t > 0.6 ? Math.min(Math.PI * 0.75, (t - 0.6) * 0.5) : -1);
  headline(ctx, 'EL SONIDO MÁS FUERTE', H * 0.12, 82, PAL.ink, pop(t, 0.2, 7.7));
  headline(ctx, '4.800 KM', H * 0.8, 120, PAL.red, pop(t, 3.3, 7.7));
  headline(ctx, '27 · VIII · 1883', H * 0.2, 60, PAL.ink, pop(t, 5.1, 7.7));
}
function sceneBoom(ctx, t) {
  paperBg(ctx, t);
  const sh = t > 10.8 ? 14 * Math.exp(-(t - 10.8) * 2) : 0;
  engraving(ctx, 'V', 60, 140, W - 120, H - 420, { z: lerp(1.1, 1.35, prog(t, T.boom, T.ship)), shake: sh, t });
  if (t > 10.8) { ctx.save(); ctx.beginPath(); ctx.rect(60, 140, W - 120, H - 420); ctx.clip(); rings(ctx, W / 2, H * 0.32, t, 10.8, 900, PAL.red); ash(ctx, t, 120, 0.8); ctx.restore(); const f = 1 - prog(t, 10.8, 11.2); if (f > 0) { ctx.fillStyle = `rgba(255,240,210,${f})`; ctx.fillRect(0, 0, W, H); } }
  headline(ctx, 'JAVA · SUMATRA', 80, 60, PAL.ink, pop(t, 8.2, 11.6));
  headline(ctx, '¡KRAKATOA!', H - 200, 140, PAL.red, pop(t, 10.3, 11.7));
}
function sceneShip(ctx, t) {
  paperBg(ctx, t);
  const rock = Math.sin(t * 1.3) * 0.03;
  engraving(ctx, 'N', 60, 140, W - 120, H - 420, { z: 1.25, rot: rock, oy: Math.sin(t * 1.3) * 20, t });
  rings(ctx, W * 0.75, 240, t, 12.2, 500);
  headline(ctx, '64 KM', 80, 90, PAL.ink, pop(t, 12.9, 17.3));
  headline(ctx, 'TÍMPANOS ROTOS', H - 200, 90, PAL.red, pop(t, 16.5, 17.3));
}
function sceneRod(ctx, t) {
  paperBg(ctx, t);
  if (t < 24.6) {
    engraving(ctx, 'P', 60, 140, W - 120, H - 420, { z: lerp(1.15, 1.35, prog(t, T.rod, 24.6)), ox: -prog(t, T.rod, 24.6) * 40, t });
    for (const c of [22.1, 22.6]) if (t > c && t < c + 1.4) rings(ctx, W * 0.75, 600, t, c, 300);
    headline(ctx, 'ISLA RODRIGUES', 80, 70, PAL.ink, pop(t, 17.9, 24.5));
    headline(ctx, '"¡CAÑONAZOS!"', H - 200, 100, PAL.red, pop(t, 22.1, 23.8));
    headline(ctx, 'ERA EL VOLCÁN', H - 200, 100, PAL.ink, pop(t, 23.9, 24.6));
  } else {
    // Madrid -> New York arc on the globe
    globe(ctx, W / 2, H * 0.48, 420, -0.9, t);
    const p = E.inOutCubic(prog(t, 24.8, 27.0)), ax = W / 2 + 90, ay = H * 0.4, bx = W / 2 - 280, by = H * 0.38;
    ctx.save(); ctx.strokeStyle = PAL.red; ctx.lineWidth = 8; ctx.setLineDash([20, 12]); ctx.beginPath(); ctx.moveTo(ax, ay); const mx = (ax + bx) / 2, my = ay - 220; for (let k = 0; k <= p; k += 0.02) { const x = (1 - k) * (1 - k) * ax + 2 * (1 - k) * k * mx + k * k * bx, y = (1 - k) * (1 - k) * ay + 2 * (1 - k) * k * my + k * k * by; ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
    headline(ctx, 'MADRID', ay + 70 > 0 ? ay + 70 : 0, 50, PAL.ink, pop(t, 25.2, 27.4));
    headline(ctx, 'A NUEVA YORK', H * 0.75, 80, PAL.red, pop(t, 26.6, 27.4));
  }
}
function sceneDb(ctx, t) {
  paperBg(ctx, t);
  engraving(ctx, 'B', 60, 140, W - 120, 700, { z: 1.2, t });
  // decibel gauge (half dial)
  const cx = W / 2, cy = H * 0.78, R = 330;
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = '#E3D2AA'; ctx.beginPath(); ctx.arc(0, 0, R, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = PAL.ink; ctx.stroke();
  const ang = (db) => Math.PI + (db / 200) * Math.PI;
  for (let d = 0; d <= 200; d += 20) { const a = ang(d); ctx.lineWidth = d % 40 ? 3 : 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R - 20), Math.sin(a) * (R - 20)); ctx.lineTo(Math.cos(a) * (R - 55), Math.sin(a) * (R - 55)); ctx.stroke(); if (d % 40 === 0) { ctx.font = LF(38); ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.fillText(String(d), Math.cos(a) * (R - 95), Math.sin(a) * (R - 95) + 12); } }
  const rock = t > 33.6 ? 120 : 0, krak = t > 30.5 ? 172 * E.outBack(prog(t, 30.5, 31.2), 1.3) + Math.sin(t * 40) * 1.5 : 0;
  const needle = (db, col, wd) => { const a = ang(db); ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (R - 70), Math.sin(a) * (R - 70)); ctx.stroke(); };
  if (rock) needle(rock * E.outCubic(prog(t, 33.6, 34.0)), '#6b5a40', 10);
  needle(krak, PAL.red, 14); ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill(); ctx.restore();
  headline(ctx, '172 dB', 80, 120, PAL.red, pop(t, 30.5, 34.7));
  headline(ctx, 'ROCK: 120 dB', H * 0.56, 60, PAL.ink, pop(t, 33.6, 34.7));
}
function sceneWave(ctx, t) {
  paperBg(ctx, t);
  const d = (t - T.wave) * 0.85, laps = Math.floor(d / Math.PI), cur = d % Math.PI;
  const done = []; for (let i = 0; i < Math.min(laps, 6); i++) done.push(Math.PI * 0.5);
  globe(ctx, W / 2, H * 0.47, 430, KR[1] - 0.3 + (t - T.wave) * 0.35, t, cur, done.length ? [Math.PI / 2] : []);
  headline(ctx, `VUELTAS: ${Math.min(3, Math.floor(d / (2 * Math.PI)) + (d > 0.1 ? 1 : 0))}`, 90, 80, PAL.red, pop(t, 36.8, 42.0));
  headline(ctx, '5 DÍAS EN LOS BARÓMETROS', H * 0.86, 60, PAL.ink, pop(t, 39.0, 42.0));
}
function sceneTsu(ctx, t) {
  paperBg(ctx, t);
  const k = prog(t, T.tsu, T.sky);
  engraving(ctx, 'TS', 60, 140, W - 120, H - 420, { z: lerp(1.15, 1.6, k), ox: -k * 140, shake: 5, t });
  headline(ctx, '+30 M', 80, 110, PAL.ink, pop(t, 43.1, 47.0));
  const n = Math.round(36417 * E.outExpo(prog(t, 46.0, 46.9)));
  if (t > 45.8) headline(ctx, `${n.toLocaleString('es-ES')} VÍCTIMAS`, H - 200, 90, PAL.red, 1);
}
function sceneSky(ctx, t) {
  paperBg(ctx, t);
  const k = prog(t, T.sky, T.fin);
  engraving(ctx, 'SUN', 60, 140, W - 120, H - 420, { z: lerp(1.1, 1.3, k), oy: k * 40, t });
  ash(ctx, t, 60, 0.4);
  // swirling "Scream" sky strokes over the top part
  if (t > 52.8) { ctx.save(); ctx.globalAlpha = smooth(prog(t, 52.8, 53.6)) * 0.55; ctx.lineWidth = 14; for (let i = 0; i < 9; i++) { ctx.strokeStyle = ['#E86A2A', '#C8341C', '#F2B65A'][i % 3]; ctx.beginPath(); for (let x = 60; x < W - 60; x += 12) { const y = 220 + i * 46 + Math.sin(x * 0.012 + t * 1.6 + i) * 26; x === 60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); } ctx.restore(); }
  headline(ctx, 'ATARDECERES ROJOS', 80, 78, PAL.red, pop(t, 48.6, 52.7));
  headline(ctx, '¿"EL GRITO"?', H - 200, 110, PAL.red, pop(t, 53.1, 55.6));
}

const SCENES = [[0, sceneOpen], [T.boom, sceneBoom], [T.ship, sceneShip], [T.rod, sceneRod], [T.db, sceneDb], [T.wave, sceneWave], [T.tsu, sceneTsu], [T.sky, sceneSky]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), t0 = SCENES[i][0];
  // handheld drift + page-burn transition
  ctx.save(); ctx.translate(Math.sin(t * 0.9) * 6, Math.cos(t * 0.7) * 5);
  if (i > 0 && t < t0 + 0.45) {
    const k = prog(t, t0, t0 + 0.45);
    SCENES[i][1](ctx, t);
    ctx.save(); ctx.beginPath(); const r = mulberry32(7); ctx.moveTo(0, 0); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H * (1 - k) + Math.sin(x * 0.05) * 30 + r() * 20); ctx.lineTo(W, 0); ctx.closePath(); ctx.clip(); SCENES[i - 1][1](ctx, t); ctx.restore();
    ctx.strokeStyle = PAL.ember; ctx.lineWidth = 10; ctx.beginPath(); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H * (1 - k) + Math.sin(x * 0.05) * 30); ctx.stroke();
  } else SCENES[i][1](ctx, t);
  ctx.restore();
  tape(ctx, t);
}
// telegraph paper tape caption
function tape(ctx, t) {
  if (t > VO_END + 0.2) return;
  let i = -1; for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const start = Math.max(0, i - 2), words = WORDS.slice(start, i + 1).map((w) => w[0].toUpperCase()).join(' ');
  ctx.save(); ctx.font = LF(64); const tw = Math.min(W - 80, ctx.measureText(words).width + 80), y = H - 110;
  ctx.fillStyle = '#F4E9CF'; ctx.fillRect(W / 2 - tw / 2, y - 48, tw, 96); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - tw / 2, y - 48, tw, 96);
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(words, W / 2, y + 4, W - 120); ctx.restore();
}

M.film({ fonts: [LF(100)], images: IMAGES, hits: HITS, samples: 4, draw });
