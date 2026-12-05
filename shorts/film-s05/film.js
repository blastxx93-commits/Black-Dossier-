// Phelps vs Pez Vela (ES): retro 70s screen-print illustrations from Flow, animated in code.
// Identity (differs from S02–S04): retro sports-TV broadcast, vertical overhead pool, sunburst cards,
// orange/navy/cream palette, Bungee labels, captions in an orange pill, lane-rope wipes, halftone grain.
import * as M from './lib/motion.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { orange: '#FF6B2C', navy: '#14213D', cream: '#F6EAD2', pool: '#2EC4D6', poolDark: '#1A9DB0', gold: '#FFC93C', red: '#E63946', white: '#FFFFFF' };
const T = { medals: 3.6, shark: 7.35, body: 14.1, myth: 21.5, hunt: 31.38, race: 35.45, end: 42 };

const HITS = [
  [0.22, 'lower third', 'click'], [1.24, 'lower third 2', 'click'], [3.04, 'question', 'pop', { pitch: 'D6' }],
  [3.6, 'lane wipe', 'whoosh', { len: 0.3 }], [4.32, '23 golds', 'coins'], [6.06, 'record stamp', 'thud'],
  [7.35, 'lane wipe', 'whoosh', { len: 0.3 }], [9.4, 'shark', 'whoosh', { len: 0.5, from: 300, to: 1200 }], [11.2, '38.1', 'bell', { pitch: 'A5' }], [13.0, '36.1', 'bell', { pitch: 'E6' }],
  [14.1, 'lane wipe', 'whoosh', { len: 0.3 }], [16.7, 'torpedo', 'pop', { pitch: 'A5' }], [17.46, 'bill', 'pop', { pitch: 'D6' }], [19.48, 'sail folds', 'whoosh', { len: 0.3, from: 2400, to: 900 }],
  [21.5, 'lane wipe', 'whoosh', { len: 0.3 }], [23.02, 'needle to 110', 'riser', { len: 0.8 }], [25.0, 'myth stamp', 'impact'], [26.78, 'needle to 30', 'pop', { pitch: 'E5' }], [29.56, 'x4', 'bell', { pitch: 'D6' }],
  [31.38, 'lane wipe', 'whoosh', { len: 0.3 }], [32.14, 'sail opens', 'swell', { len: 0.5 }], [33.66, 'slash', 'whoosh', { len: 0.25, from: 2400, to: 500 }],
  [35.45, 'lane wipe', 'whoosh', { len: 0.3 }], [36.9, 'go', 'click'], [37.8, 'wall touch', 'impact'], [39.56, '25 m', 'pop', { pitch: 'A5' }], [40.3, 'shocked', 'boing', { pitch: 'G5', to: 'C5' }],
];

const NAMES = ['F0_base', 'F1_largada', 'F2_salto', 'F3_cima_a', 'F4_cima_b', 'F5_cima_c', 'F6_lado_crawl', 'F7_medalhas', 'F8_espantado', 'O1_tubarao', 'O2_sardinhas', 'O3_bloco', 'V0_base', 'V1_vela_fechada', 'V2_nado_a', 'V3_nado_b', 'V4_cima', 'V5_cima_b', 'V6_caca_vela'];
const IMAGES = Object.fromEntries(NAMES.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
function spr(ctx, key, x, y, w, { rot = 0, a = 1, sx = 1, sy = 1 } = {}) {   // centre-anchored, sized by WIDTH
  const img = IMG[key]; if (!img) return;
  const k = w / img.width, h = img.height * k;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
}
const LF = (s) => font(s, 400, 'Label');
function label(ctx, str, x, y, size, fill, bg, k = 1, rot = 0) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = LF(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (bg) { const w = ctx.measureText(str).width + size * 0.8, h = size * 1.35; ctx.fillStyle = PAL.navy; ctx.fillRect(-w / 2 + 10, -h / 2 + 10, w, h); ctx.fillStyle = bg; ctx.fillRect(-w / 2, -h / 2, w, h); }
  else { ctx.lineJoin = 'round'; ctx.strokeStyle = PAL.navy; ctx.lineWidth = size * 0.18; ctx.strokeText(str, 0, 0); }
  ctx.fillStyle = fill; ctx.fillText(str, 0, size * 0.04); ctx.restore();
}
const pop = (t, a, b) => { if (t < a || t > b + 0.2) return 0; return E.outBack(prog(t, a, a + 0.2), 2) * (1 - E.inBack(prog(t, b, b + 0.2), 1.5)); };

// --------------------------------------------------------------- retro look
function sunburst(ctx, t, c1, c2, cx = W / 2, cy = H * 0.45) {
  ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.15); ctx.fillStyle = c2;
  for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, (i / 18) * TAU, (i / 18 + 1 / 36) * TAU); ctx.fill(); }
  ctx.restore();
}
function grain(ctx, t) {   // halftone dots + film grain (post)
  const r = mulberry32(Math.floor(t * 24) + 1);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#000';
  for (let i = 0; i < 900; i++) ctx.fillRect(r() * W, r() * H, 2, 2);
  ctx.globalAlpha = 0.05; ctx.fillStyle = '#fff'; for (let i = 0; i < 500; i++) ctx.fillRect(r() * W, r() * H, 2, 2);
  ctx.restore();
  // vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,33,61,0.35)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function lowerThird(ctx, lane, name, y, k, col) {
  if (k <= 0) return;
  ctx.save(); ctx.translate((1 - k) * -W, 0);
  ctx.fillStyle = PAL.navy; ctx.fillRect(40, y, 860, 110); ctx.fillStyle = col; ctx.fillRect(40, y, 110, 110);
  ctx.fillStyle = PAL.cream; ctx.font = LF(64); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lane, 95, y + 58);
  ctx.textAlign = 'left'; ctx.fillText(name, 180, y + 58); ctx.restore();
}
// vertical olympic pool seen from above: lanes run up the screen; world y in metres*pxm
function pool(ctx, camY, pxm, lanes = 8, highlight = []) {
  ctx.fillStyle = PAL.pool; ctx.fillRect(0, 0, W, H);
  const lw = W / lanes;
  for (let i = 0; i < lanes; i++) {
    if (highlight.includes(i)) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(i * lw, 0, lw, H); }
    // black lane line on the floor
    ctx.fillStyle = PAL.poolDark; ctx.fillRect(i * lw + lw / 2 - 8, 0, 16, H);
  }
  // lane ropes: orange/white/navy segments scrolling with the camera
  for (let i = 1; i < lanes; i++) {
    const x = i * lw;
    for (let k = -2; k < H / 28 + 2; k++) { const y = k * 28 - ((camY * pxm) % 28); ctx.fillStyle = (Math.floor(k + camY * pxm / 28) % 3 === 0) ? PAL.orange : (Math.floor(k + camY * pxm / 28) % 3 === 1 ? PAL.cream : PAL.navy); ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill(); }
  }
  // distance marks every 5 m
  ctx.fillStyle = PAL.cream; ctx.font = LF(34); ctx.textAlign = 'left';
  for (let m = 0; m <= 100; m += 5) { const y = H * 0.7 - (m - camY) * pxm; if (y < -40 || y > H + 40) continue; ctx.globalAlpha = m % 25 ? 0.35 : 0.9; ctx.fillRect(0, y - 3, W, m % 25 ? 3 : 8); if (m % 25 === 0) ctx.fillText(`${m} M`, 14, y - 14); }
  ctx.globalAlpha = 1;
  // caustics shimmer
  ctx.save(); ctx.globalAlpha = 0.08; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = (i * 170 + Math.sin(x * 0.02 + i) * 20 + camY * pxm * 0.2) % (H + 100); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
}
function wake(ctx, x, y, t, len = 260, w = 70) {   // foamy wake behind an overhead swimmer moving up
  const r = mulberry32(31);
  for (let i = 0; i < 24; i++) { const p = r(), yy = y + p * len, xx = x + (r() - 0.5) * w * (0.5 + p) + Math.sin(t * 10 + i) * 6; ctx.beginPath(); ctx.arc(xx, yy, 8 + r() * 10 * (1 - p), 0, TAU); ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - p)})`; ctx.fill(); }
}

// ================================================================== Q: on the blocks, TV lower thirds
function sceneQ(ctx, t) {
  sunburst(ctx, t, PAL.cream, '#F0DDBB', W / 2, H * 0.5);
  const z = lerp(1, 1.1, prog(t, 0, 3.6));
  // water strip at the bottom
  ctx.fillStyle = PAL.pool; ctx.fillRect(0, H * 0.62, W, H); ctx.fillStyle = PAL.poolDark; ctx.fillRect(0, H * 0.62, W, 18);
  spr(ctx, 'F1', W * 0.32, H * 0.42, 620 * z);
  // the sailfish leaping out of the water on the right, looping
  const p = ((t - 0.6) / 2.4) % 1, jump = t > 0.6 ? Math.sin(Math.PI * p) : 0;
  spr(ctx, 'V0', W * 0.72, H * 0.6 - jump * 420, 520, { rot: lerp(-0.5, 0.5, p) * (t > 0.6 ? 1 : 0), a: t > 0.6 ? 1 : 0 });
  lowerThird(ctx, '4', 'PHELPS', H * 0.08, E.outCubic(prog(t, 0.22, 0.6)), PAL.orange);
  lowerThird(ctx, '5', 'PEZ VELA', H * 0.08 + 130, E.outCubic(prog(t, 1.24, 1.6)), PAL.pool);
  label(ctx, '?', W / 2, H * 0.36, 300, PAL.orange, null, pop(t, 3.04, 3.5), 0.1 * Math.sin(t * 9));
}

// ================================================================== MEDALS: 23 golds
function sceneMedals(ctx, t) {
  sunburst(ctx, t, PAL.orange, '#FF8A50');
  // medals raining
  const r = mulberry32(9);
  for (let i = 0; i < 30; i++) { const x = r() * W, sp = 500 + r() * 500, y = -200 + ((t - T.medals) * sp + r() * 800) % (H + 400); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill(); ctx.strokeStyle = '#C98F12'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
  const s = 1 + 0.03 * Math.sin(t * 6);
  spr(ctx, 'F7', W / 2, H * 0.56, 900 * s);
  const n = Math.round(23 * E.outCubic(prog(Math.floor(t * 30) / 30, 4.32, 5.3)));
  label(ctx, `${n} ORO`, W / 2, H * 0.15, 170, PAL.gold, null, pop(t, 4.32, 7.2));
  label(ctx, 'RÉCORD HISTÓRICO', W / 2, H * 0.25, 70, PAL.white, PAL.navy, pop(t, 6.06, 7.2), -0.05);
}

// ================================================================== SHARK: 2017 Shark Week (overhead open water)
function sceneShark(ctx, t) {
  const tt = t - T.shark, pxm = 30;
  const pD = 100 * clamp((t - 9.0) / 4.2), sD = 100 * clamp((t - 9.0) / 4.0);   // replay sped up: lands on the numbers
  const camY = Math.max(pD, sD) - 8;
  ctx.fillStyle = '#1F7FA8'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.15; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
  for (let i = 0; i < 14; i++) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = ((i * 150 + Math.sin(x * 0.015 + i + t) * 25 + camY * pxm) % (H + 100)); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
  // finish buoys line at 100 m
  const fy = H * 0.7 - (100 - camY) * pxm; ctx.fillStyle = PAL.orange; for (let x = 40; x < W; x += 120) { ctx.beginPath(); ctx.arc(x, fy, 22, 0, TAU); ctx.fill(); }
  const py = H * 0.7 - (pD - camY) * pxm, sy = H * 0.7 - (sD - camY) * pxm;
  wake(ctx, W * 0.33, py + 160, t);
  { const alt = Math.floor(t * 4) % 2; spr(ctx, 'F4', W * 0.33, py, 560, { rot: -Math.PI / 2, sy: alt ? -1 : 1 }); }   // F4 mirrored = the other arm forward (F3 had a bad arm)
  // the shark: semi-transparent overlay (the race was superimposed)
  ctx.save(); ctx.globalAlpha = 0.75; spr(ctx, 'O1', W * 0.7, sy, 620, { rot: -Math.PI / 2 + Math.sin(t * 5) * 0.06 }); ctx.restore();
  label(ctx, '2017', W / 2, H * 0.1, 150, PAL.cream, null, pop(t, 7.54, 9.2));
  label(ctx, 'VS TIBURÓN BLANCO', W / 2, H * 0.18, 64, PAL.white, PAL.orange, pop(t, 9.4, 13.8));
  label(ctx, 'PHELPS 38.1 s', W * 0.32, H * 0.88, 60, PAL.white, PAL.navy, pop(t, 11.2, 13.9));
  label(ctx, 'TIBURÓN 36.1 s', W * 0.68, H * 0.82, 60, PAL.navy, PAL.gold, pop(t, 13.0, 13.9));
  label(ctx, 'SIMULACIÓN', W * 0.75, H * 0.27, 40, PAL.cream, null, t > 9.4 ? 0.9 : 0);
}

// ================================================================== BODY: torpedo, bill, hidden sail (retro diagram)
function sceneBody(ctx, t) {
  sunburst(ctx, t, PAL.navy, '#1C2C50');
  const fold = E.inOutCubic(prog(t, 19.48, 19.9));
  const key = fold < 0.5 ? 'V0' : 'V1';
  const bx = W / 2 + Math.sin(t * 2) * 10, by = H * 0.48;
  spr(ctx, key, bx, by, 1000, { sy: 1 - 0.08 * Math.sin(Math.PI * fold) });
  // callouts
  const callout = (txt, x0, y0, x1, y1, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.strokeStyle = PAL.gold; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(x0, y0, 12, 0, TAU); ctx.fillStyle = PAL.gold; ctx.fill(); ctx.restore(); label(ctx, txt, x1, y1, 62, PAL.navy, PAL.gold, a); };
  callout('TORPEDO', bx - 60, by + 30, W * 0.3, H * 0.7, pop(t, 16.7, 21.3));
  callout('PICO', bx + 420, by + 10, W * 0.78, H * 0.32, pop(t, 17.46, 21.3));
  callout('VELA ESCONDIDA', bx - 40, by - 60, W * 0.42, H * 0.2, pop(t, 19.86, 21.3));
  // speed streaks once streamlined
  if (fold > 0.5) { ctx.save(); ctx.strokeStyle = 'rgba(246,234,210,0.6)'; ctx.lineWidth = 6; const r = mulberry32(4); for (let i = 0; i < 10; i++) { const y = by - 120 + r() * 240, x = W - (((t - 19.9) * 1800 + r() * 900) % 1400); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 200, y); ctx.stroke(); } ctx.restore(); }
}

// ================================================================== MYTH: 110 km/h? no, ~30 km/h
function sceneMyth(ctx, t) {
  sunburst(ctx, t, PAL.cream, '#EFDDBA');
  const cx = W / 2, cy = H * 0.5, R = 380;
  // retro speedometer 0..120
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = PAL.navy; ctx.beginPath(); ctx.arc(0, 0, R + 40, Math.PI, TAU); ctx.lineTo(R + 40, 60); ctx.lineTo(-R - 40, 60); ctx.fill();
  const ang = (v) => Math.PI + (v / 120) * Math.PI;
  ctx.lineWidth = 34; ctx.strokeStyle = PAL.orange; ctx.beginPath(); ctx.arc(0, 0, R, ang(90), ang(120)); ctx.stroke();
  for (let v = 0; v <= 120; v += 10) { const a = ang(v); ctx.strokeStyle = PAL.cream; ctx.lineWidth = v % 30 ? 4 : 9; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R - 40), Math.sin(a) * (R - 40)); ctx.lineTo(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5)); ctx.stroke();
    if (v % 30 === 0) { ctx.fillStyle = PAL.cream; ctx.font = LF(44); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(v), Math.cos(a) * (R - 90), Math.sin(a) * (R - 90)); } }
  // needles: fish (orange) and Phelps (cream, from 29 s)
  let v = 0;
  if (t < 23.0) v = 0; else if (t < 26.7) v = 110 * E.outBack(prog(t, 23.0, 23.6), 1.4) + Math.sin(t * 30) * 1.5; else v = lerp(110, 30, E.outBounce(prog(t, 26.7, 27.4)));
  const needle = (vv, col, w) => { const a = ang(vv); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (R - 60), Math.sin(a) * (R - 60)); ctx.stroke(); };
  if (t > 28.8) needle(8 * E.outCubic(prog(t, 28.8, 29.3)), PAL.cream, 14);
  needle(v, PAL.orange, 18);
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
  ctx.restore();
  spr(ctx, 'V1', cx, cy + 300, 820, { a: 1 });
  label(ctx, '110 KM/H?', W / 2, H * 0.14, 130, PAL.red, null, pop(t, 23.02, 25.3));
  // MITO stamp
  const sk = E.outBack(prog(t, 25.0, 25.2), 2.5) * (t < 26.6 ? 1 : 1 - prog(t, 26.6, 26.8));
  if (sk > 0) { ctx.save(); ctx.translate(W / 2, H * 0.3); ctx.rotate(-0.18); ctx.scale(sk * 1.2, sk * 1.2); ctx.strokeStyle = PAL.red; ctx.lineWidth = 14; ctx.strokeRect(-260, -90, 520, 180); ctx.fillStyle = PAL.red; ctx.font = LF(130); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MITO', 0, 8); ctx.restore(); }
  label(ctx, '~30 KM/H', W / 2, H * 0.14, 130, PAL.orange, null, pop(t, 26.78, 31.2));
  label(ctx, 'PHELPS ~8', W * 0.3, H * 0.62, 56, PAL.navy, PAL.cream, pop(t, 28.94, 31.2));
  label(ctx, 'x4', W * 0.72, H * 0.24, 200, PAL.gold, null, pop(t, 29.56, 31.2), 0.1);
}

// ================================================================== HUNT: sail up, stripes, slash
function sceneHunt(ctx, t) {
  ctx.fillStyle = '#145C9E'; ctx.fillRect(0, 0, W, H);
  sunburst(ctx, t, 'rgba(0,0,0,0)', 'rgba(255,255,255,0.05)', W / 2, -200);
  const slash = t > 33.66 ? Math.sin(Math.PI * prog(t, 33.66, 34.0)) : 0;
  // sardine ball, scatters on the slash
  const scat = E.outCubic(prog(t, 33.75, 34.6));
  if (scat < 0.05) spr(ctx, 'O2', W * 0.62, H * 0.42, 520 + 20 * Math.sin(t * 5));
  else { const r = mulberry32(12); for (let i = 0; i < 60; i++) { const a = r() * TAU, d = 120 + scat * (250 + r() * 400); ctx.save(); ctx.translate(W * 0.62 + Math.cos(a) * d, H * 0.42 + Math.sin(a) * d); ctx.rotate(a); ctx.fillStyle = '#D8E3EA'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 8, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
  const open = t > 32.14;
  const flash = open ? 0.5 + 0.5 * Math.sin((t - 32.14) * 14) : 0;
  ctx.save(); if (open) ctx.filter = `saturate(${1 + flash}) brightness(${1 + 0.25 * flash})`;
  spr(ctx, open ? 'V6' : 'V1', W * 0.38, H * 0.6, open ? 820 : 900, { rot: -0.2 + slash * 0.7 });
  ctx.restore();
  label(ctx, 'VELA ARRIBA', W / 2, H * 0.12, 100, PAL.cream, PAL.orange, pop(t, 32.14, 35.2));
  label(ctx, 'COLOR', W * 0.25, H * 0.86, 80, PAL.navy, PAL.pool, pop(t, 32.92, 35.2));
  label(ctx, '¡ZAS!', W * 0.72, H * 0.26, 150, PAL.gold, null, pop(t, 33.7, 35.2), -0.1);
}

// ================================================================== RACE: overhead pool, fish touches the wall at 25 m
function sceneRace(ctx, t) {
  const go = 36.0, finish = 37.8;                          // fish 100 m in the sped-up replay
  const fD = 100 * E.inOutSine(prog(t, go, finish)), pD = 25 * prog(t, go, 39.5) * (t < 39.5 ? 1 : 1) + (t > 39.5 ? 0.5 * (t - 39.5) : 0);
  const pxm = 13, camY = t < go ? 0 : Math.min(60, fD * 0.6);
  pool(ctx, camY, pxm, 8, [3, 4]);
  const lw = W / 8, y0 = H * 0.6;
  const py = y0 - (pD - camY) * pxm, fy = y0 - (fD - camY) * pxm;
  if (t > go) wake(ctx, 3.5 * lw, py + 130, t, 200, 60);
  spr(ctx, t < go ? 'F5' : 'F4', 3.5 * lw, py, 430, { rot: -Math.PI / 2, sy: t >= go && Math.floor(t * 4) % 2 ? -1 : 1 });
  if (t > go) wake(ctx, 4.5 * lw, fy + 150, t, 300, 40);
  spr(ctx, Math.floor(t * 8) % 2 ? 'V2' : 'V3', 4.5 * lw, fy, 500, { rot: -Math.PI / 2 });
  // wall flash when the fish finishes
  if (t > finish && t < finish + 0.4) { ctx.fillStyle = `rgba(255,201,60,${0.6 * (1 - prog(t, finish, finish + 0.4))})`; ctx.fillRect(0, 0, W, H); }
  // scoreboard
  ctx.fillStyle = PAL.navy; ctx.fillRect(0, 0, W, 150); ctx.fillStyle = PAL.orange; ctx.fillRect(0, 150, W, 10);
  const clock = Math.max(0, Math.min(t, finish) - go) * (12.0 / (finish - go));
  ctx.fillStyle = PAL.cream; ctx.font = LF(70); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t < go ? 'PREPARADOS' : `${clock.toFixed(1)} s`, W / 2, 78);
  label(ctx, 'PARED', W * 0.62, H * 0.24, 90, PAL.navy, PAL.gold, pop(t, finish, 39.4));
  label(ctx, '25 M', W * 0.72, Math.min(py, H * 0.6), 120, PAL.cream, PAL.orange, pop(t, 39.56, 40.4));
  // final: shocked at the wall
  if (t > 40.2) { const k = E.outBack(prog(t, 40.2, 40.55), 1.5); ctx.fillStyle = `rgba(20,33,61,${0.6 * k})`; ctx.fillRect(0, 0, W, H); spr(ctx, 'F8', W / 2, H * 0.55 + (1 - k) * 700, 980 * k + 1); label(ctx, '¿EN SERIO?', W / 2, H * 0.14, 120, PAL.gold, null, pop(t, 40.5, 42)); }
}

// ================================================================== edit
const SCENES = [[0, sceneQ], [T.medals, sceneMedals], [T.shark, sceneShark], [T.body, sceneBody], [T.myth, sceneMyth], [T.hunt, sceneHunt], [T.race, sceneRace]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
// lane-rope wipe: the new scene slides in behind a moving lane rope
function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), t0 = SCENES[i][0];
  if (i > 0 && t < t0 + 0.35) {
    const k = E.inOutCubic(prog(t, t0, t0 + 0.35)), x = W * (1 - k);
    SCENES[i - 1][1](ctx, t);
    ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W, H); ctx.clip(); SCENES[i][1](ctx, t); ctx.restore();
    for (let y = 0; y < H; y += 40) { ctx.fillStyle = [PAL.orange, PAL.cream, PAL.navy][Math.floor(y / 40) % 3]; ctx.beginPath(); ctx.arc(x, y + 20, 22, 0, TAU); ctx.fill(); }
  } else SCENES[i][1](ctx, t);
  captionPill(ctx, t);
}
function captionPill(ctx, t) {
  if (t > VO_END + 0.15) return;
  let i = -1; for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const w = WORDS[i][0].toUpperCase(), k = E.outBack(prog(t, WORDS[i][1] - 0.02, WORDS[i][1] + 0.1), 2.5);
  ctx.save(); ctx.translate(W / 2, H * 0.775); ctx.scale(lerp(0.8, 1, k), lerp(0.8, 1, k)); ctx.font = LF(84);
  const tw = ctx.measureText(w).width + 70;
  ctx.fillStyle = PAL.navy; ctx.beginPath(); ctx.roundRect(-tw / 2 + 8, -58 + 10, tw, 116, 58); ctx.fill();
  ctx.fillStyle = PAL.orange; ctx.beginPath(); ctx.roundRect(-tw / 2, -58, tw, 116, 58); ctx.fill();
  ctx.fillStyle = PAL.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(w, 0, 6); ctx.restore();
}

M.film({ fonts: [LF(100)], images: IMAGES, hits: HITS, samples: 6, draw, post: (ctx, u, t) => grain(ctx, t) });
