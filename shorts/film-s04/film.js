// Apneísta vs Cachalote (ES): paper cut-out illustrations from Flow, animated in code.
// Identity (differs from S02/S03): vertical descent, depth gauge, SONAR graphics, coral captions, mint accents, Luckiest Guy.
import * as M from './lib/motion.js';
import { THEME, P, smooth, outlined, popScale, captions } from './chars.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { mint: '#5CFFB0', coral: '#FF8A5B', warn: '#FF3B5C', hud: 'rgba(92,255,176,0.85)', white: '#F4FBFF' };
Object.assign(THEME, { caption: PAL.coral, measure: PAL.mint, glow: 'rgba(92,255,176,0.3)' });

const T = { mol: 5.4, nitsch: 10.3, press: 16.4, whale: 19.4, deep: 30.5, end: 36.55, fin: 41.6 };

const HITS = [
  [3.14, 'big breath', 'swell', { len: 0.8 }],
  [4.26, 'both dive', 'whoosh', { len: 0.4, from: 2000, to: 400 }],
  [4.8, 'question', 'pop', { pitch: 'D6' }],
  [5.4, 'bubble wipe', 'whoosh', { len: 0.35 }],
  [5.7, '2023', 'blip', { pitch: 'A6' }],
  [8.48, '136 m ping', 'bell', { pitch: 'E6' }],
  [9.66, 'fin', 'blip', { pitch: 'E6' }],
  [10.3, 'bubble wipe', 'whoosh', { len: 0.35 }],
  [10.6, 'Nitsch', 'blip', { pitch: 'A6' }],
  [14.04, '253 m ping', 'bell', { pitch: 'C6' }],
  [14.74, 'danger', 'sub', { len: 0.8 }],
  [16.4, 'bubble wipe', 'whoosh', { len: 0.35 }],
  [17.58, 'can crushed', 'thud'],
  [19.4, 'whale dives', 'whoosh', { len: 0.5, from: 300, to: 1600 }],
  [22.2, 'lungs collapse', 'thud'],
  [23.78, 'oxygen', 'coins'],
  [26.04, 'dark muscles', 'blip', { pitch: 'D5' }],
  [27.86, 'heartbeat', 'thud'],
  [28.62, 'heartbeat', 'thud'],
  [29.56, 'heartbeat', 'thud'],
  [30.5, 'into the deep', 'whoosh', { len: 0.5, from: 1200, to: 200 }],
  [31.52, '2000 m ping', 'bell', { pitch: 'A5' }],
  [33.38, 'squid strike', 'impact'],
  [35.32, '+1 hora', 'pop', { pitch: 'D6' }],
  [36.55, 'to the chart', 'whoosh', { len: 0.35 }],
  [38.66, 'stack x15', 'type', { len: 1.2 }],
  [40.4, 'shocked', 'boing', { pitch: 'G5', to: 'C5' }],
];

// ------------------------------------------------------------------ sprites
const NAMES = ['C0_base', 'C2_cauda_alta', 'C3_desce_a', 'C4_desce_b', 'C5_desce_c', 'C6_caca', 'C7_sobe', 'D0_base', 'D2_mergulho', 'D3_desce_a', 'D4_desce_b', 'D5_queda_livre', 'D6_vira', 'D7_sobe_a', 'D8_sobe_b', 'D9_ok', 'D10_espantado', 'O1_lula_gigante', 'O2_treno'];
const IMAGES = Object.fromEntries(NAMES.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
// centre-anchored sprite (underwater: no ground)
function spr(ctx, key, x, y, h, { rot = 0, a = 1, sx = 1, sy = 1 } = {}) {
  const img = IMG[key]; if (!img) return;
  const k = h / img.height, w = img.width * k;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
}

// ------------------------------------------------------------------ ocean
// water colour by depth (m): turquoise -> navy -> black
function waterCol(d) {
  const stops = [[0, [43, 166, 201]], [60, [20, 104, 160]], [250, [10, 40, 90]], [800, [4, 14, 36]], [2000, [1, 3, 10]]];
  for (let i = 0; i < stops.length - 1; i++) { const [a, ca] = stops[i], [b, cb] = stops[i + 1]; if (d <= b) { const k = clamp((d - a) / (b - a)); return ca.map((v, j) => Math.round(lerp(v, cb[j], k))); } }
  return stops[stops.length - 1][1];
}
function ocean(ctx, t, depth, speed) {
  const [r, g, b] = waterCol(depth), [r2, g2, b2] = waterCol(depth + 120);
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgb(${r},${g},${b})`); gr.addColorStop(1, `rgb(${r2},${g2},${b2})`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  // light rays near the surface
  const ray = clamp(1 - depth / 90);
  if (ray > 0) { ctx.save(); ctx.globalAlpha = 0.18 * ray; ctx.fillStyle = '#E8FBFF';
    for (let i = 0; i < 5; i++) { const x = (i * 260 + Math.sin(t * 0.6 + i) * 60); ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x + 120, -50); ctx.lineTo(x + 420, H); ctx.lineTo(x + 250, H); ctx.fill(); } ctx.restore(); }
  // marine snow drifting UP as we descend (speed in px/s)
  const rr = mulberry32(3);
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const x = rr() * W, y0 = rr() * H, s = 2 + rr() * 5, sp = speed * (0.6 + rr() * 0.8);
    const y = ((y0 - t * sp) % H + H) % H;
    ctx.globalAlpha = 0.25 + 0.35 * rr(); ctx.fillStyle = '#DFF6FF';
    if (speed > 400) { ctx.fillRect(x, y, s * 0.6, s * 4); } else { ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
// depth gauge on the right: tape with ticks, value box
function gauge(ctx, depth, a = 1, marks = []) {
  if (a <= 0) return;
  const x = W - 120, cy = H * 0.5, ppm = depth > 400 ? 0.35 : depth > 150 ? 2.2 : 5;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,20,30,0.45)'; ctx.fillRect(x - 10, 0, 130, H);
  ctx.strokeStyle = PAL.hud; ctx.fillStyle = PAL.hud; ctx.lineWidth = 3; ctx.font = font(30, 400, 'Label'); ctx.textAlign = 'left';
  const step = depth > 400 ? 250 : depth > 150 ? 25 : 10;
  for (let m = Math.floor((depth - cy / ppm) / step) * step; m < depth + cy / ppm; m += step) {
    if (m < 0) continue; const y = cy + (m - depth) * ppm;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y); ctx.stroke(); ctx.fillText(String(m), x + 38, y + 10);
  }
  for (const [m, label, col] of marks) {
    const y = cy + (m - depth) * ppm; if (y < -40 || y > H + 40) continue;
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = col; ctx.font = font(38, 400, 'Label'); ctx.textAlign = 'left'; ctx.fillText(label, 40, y - 14);
  }
  // current depth box
  ctx.fillStyle = 'rgba(0,30,40,0.85)'; ctx.strokeStyle = PAL.mint; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x - 150, cy - 40, 150, 80, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAL.mint; ctx.font = font(46, 400, 'Label'); ctx.textAlign = 'center'; ctx.fillText(`${Math.round(depth)} m`, x - 75, cy + 16);
  ctx.restore();
}
// sonar ping rings + sweep around a point
function sonar(ctx, x, y, t, t0, a = 1) {
  if (t < t0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 3; i++) { const p = ((t - t0) * 0.9 + i / 3) % 1; ctx.beginPath(); ctx.arc(x, y, 40 + p * 420, 0, TAU); ctx.strokeStyle = `rgba(92,255,176,${0.6 * (1 - p)})`; ctx.lineWidth = 6; ctx.stroke(); }
  const ang = (t - t0) * 3; const g = ctx.createConicGradient ? ctx.createConicGradient(ang, x, y) : null;
  if (g) { g.addColorStop(0, 'rgba(92,255,176,0.35)'); g.addColorStop(0.12, 'rgba(92,255,176,0)'); g.addColorStop(1, 'rgba(92,255,176,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 460, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function bubbles(ctx, t, t0, dur = 0.5) {   // bubble-curtain transition overlay
  const p = (t - t0) / dur; if (p < -0.6 || p > 1) return;
  const r = mulberry32(17);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, rad = 20 + r() * 60, d = r() * 0.6, y = H + 200 - (p + d) * (H + 600);
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fillStyle = 'rgba(230,250,255,0.85)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.25, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  }
}
const bob = (t, a = 12, f = 1.3) => Math.sin(t * f * TAU) * a;

// ================================================================== Q: surface
function sceneQ(ctx, t) {
  const sink = E.inCubic(prog(t, 4.26, 5.4));            // camera follows them under
  const surfY = H * 0.42 - sink * H * 0.9;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, surfY); sky.addColorStop(0, '#FFB88A'); sky.addColorStop(1, '#FFE3C4');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, surfY);
  ctx.beginPath(); ctx.arc(W * 0.75, surfY - 260, 90, 0, TAU); ctx.fillStyle = '#FFF4DA'; ctx.fill();
  ctx.save(); ctx.translate(0, surfY); ocean(ctx, t, 0, 0); ctx.restore();
  // wavy surface band
  ctx.fillStyle = '#7FD6EC'; ctx.beginPath(); ctx.moveTo(0, surfY);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, surfY + Math.sin(x * 0.02 + t * 3) * 10);
  ctx.lineTo(W, surfY + 30); ctx.lineTo(0, surfY + 30); ctx.fill();
  const z = lerp(1, 1.12, smooth(prog(t, 0, 4)));
  // diver (left) and whale (right)
  const diving = t > 4.26;
  const dy = surfY + 120 + (diving ? E.inCubic(prog(t, 4.26, 5.4)) * 900 : 0);
  const breathe = 1 + 0.06 * Math.sin(Math.PI * prog(t, 3.0, 4.0));
  spr(ctx, diving ? 'D2' : 'D0', W * 0.27, dy + bob(t, 8), 520 * z, { sx: breathe, rot: diving ? 0 : 0 });
  const wy = surfY + 40 + (diving ? E.inCubic(prog(t, 4.3, 5.4)) * 700 : 0);
  spr(ctx, diving ? 'C2' : 'C0', W * 0.68, diving ? wy + 200 : wy + bob(t + 1, 6), diving ? 900 : 230, {});
  // the spout from the whale
  if (!diving) {
    const p = (t * 0.7) % 1, ph = Math.sin(Math.PI * clamp(p * 2));
    const r = mulberry32(2);
    for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 - 0.4 + r() * 0.8, d = r() * 220 * ph; ctx.beginPath(); ctx.arc(W * 0.6 + Math.cos(a) * d * 0.5, wy - 30 + Math.sin(a) * d, 8 + r() * 10, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); }
  }
  // the big breath: mint rings around the diver
  if (t > 3.14 && t < 4.3) { const p = prog(t, 3.14, 4.2); ctx.beginPath(); ctx.arc(W * 0.27, dy - 120, 80 + p * 120, 0, TAU); ctx.strokeStyle = `rgba(92,255,176,${1 - p})`; ctx.lineWidth = 8; ctx.stroke(); }
  outlined(ctx, '?', W / 2, H * 0.17, 300, PAL.mint, popScale(t, 4.8, 5.3), 0.1 * Math.sin(t * 9));
}

// ================================================================== MOL: Molchanov 136 m
function depthMol(t) { return 136 * E.inOutSine(prog(t, T.mol, 9.6)); }
function sceneMol(ctx, t) {
  const d = depthMol(t), sp = t < 9.6 ? 260 : 20;
  ocean(ctx, t, d, sp);
  // kick cycle then free-fall from 60 m
  let key = 'D5';
  if (d < 60) key = Math.floor(t * 3) % 2 ? 'D4' : 'D3';
  if (t > 9.6) key = 'D6';
  const sway = Math.sin(t * 2.2) * 0.04;
  spr(ctx, key, W * 0.42, H * 0.5 + bob(t, 10, 0.8), key === 'D6' ? 520 : 820, { rot: sway });
  if (t > 9.66) sonar(ctx, W * 0.42, H * 0.62, t, 9.66, 1 - prog(t, 10.1, 10.3));
  gauge(ctx, d, 1, []);
  outlined(ctx, '2023', W * 0.4, H * 0.12, 170, PAL.white, popScale(t, 5.7, 7.4));
  outlined(ctx, 'MOLCHANOV', W * 0.4, H * 0.2, 110, PAL.coral, popScale(t, 6.76, 8.3));
  outlined(ctx, '136 M', W * 0.4, H * 0.16, 210, PAL.mint, popScale(t, 8.48, 10.2));
  if (t > 8.48 && t < 8.9) { const p = prog(t, 8.48, 8.9); ctx.fillStyle = `rgba(92,255,176,${0.35 * (1 - p)})`; ctx.fillRect(0, 0, W, H); }
}

// ================================================================== NITSCH: the sled to 253 m
function depthNit(t) { return lerp(136, 253, E.inOutSine(prog(t, 11.7, 14.04))); }
function sceneNitsch(ctx, t) {
  const d = t < 11.7 ? 136 * prog(t, T.nitsch, 11.7) * 0 + lerp(0, 136, E.inQuad(prog(t, T.nitsch, 11.7))) : depthNit(t);
  const sp = t < 14.04 ? 900 : 30;
  ocean(ctx, t, d, sp);
  // cable
  ctx.strokeStyle = 'rgba(220,235,240,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(W * 0.42, 0); ctx.lineTo(W * 0.42, H); ctx.stroke();
  const shake = t < 14.04 ? Math.sin(t * 40) * 4 : 0;
  spr(ctx, 'O2', W * 0.42 + shake, H * 0.47, 760, {});
  // the diver silhouette holding the sled (dark, anonymous)
  ctx.save(); ctx.globalAlpha = 0.85; ctx.filter = 'brightness(0.15)'; spr(ctx, 'D5', W * 0.42 + 70 + shake, H * 0.47 - 40, 640, { a: 1 }); ctx.restore();
  gauge(ctx, d, 1, [[136, '136 MOLCHANOV', PAL.mint]]);
  outlined(ctx, 'NITSCH', W * 0.4, H * 0.12, 160, PAL.white, popScale(t, 10.6, 12.4));
  outlined(ctx, 'TRINEO', W * 0.4, H * 0.2, 110, PAL.coral, popScale(t, 12.02, 13.5));
  outlined(ctx, '253 M', W * 0.4, H * 0.16, 210, PAL.mint, popScale(t, 14.04, 16.2));
  // danger: red pulse + flat-lining HUD heartbeat
  if (t > 14.74) {
    const p = 0.5 + 0.5 * Math.sin((t - 14.74) * 10);
    ctx.fillStyle = `rgba(255,59,92,${0.18 * p})`; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = PAL.warn; ctx.lineWidth = 8; ctx.strokeRect(20, 20, W - 40, H - 40);
    outlined(ctx, 'PELIGRO', W * 0.4, H * 0.28, 130, PAL.warn, popScale(t, 14.74, 16.3), 0.04 * Math.sin(t * 20));
  }
}

// ================================================================== PRESSURE: a can crushed
function scenePress(ctx, t) {
  ocean(ctx, t, 253, 40);
  const k = E.outBack(prog(t, 17.58, 17.9), 1.3);           // crush amount 0..1
  const cx = W / 2, cy = H * 0.5, cw = 300 * (1 - 0.35 * k), ch = 560 * (1 - 0.12 * k);
  // inward pressure arrows
  const ar = 1 - 0.15 * Math.sin(t * 8);
  ctx.save(); ctx.strokeStyle = PAL.mint; ctx.fillStyle = PAL.mint; ctx.lineWidth = 16; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, r0 = 520 * ar, r1 = 360 * ar;
    const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0 * 1.2, x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1 * 1.2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1 - Math.cos(a) * 0 , y1); ctx.lineTo(x1 + Math.cos(a + 2.6) * 40, y1 + Math.sin(a + 2.6) * 48); ctx.lineTo(x1 + Math.cos(a - 2.6) * 40, y1 + Math.sin(a - 2.6) * 48); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // the can: body with crumple zig-zags once crushed
  ctx.save(); ctx.translate(cx, cy);
  const zig = (x) => { const pts = []; for (let i = 0; i <= 10; i++) { const y = -ch / 2 + 50 + (ch - 100) * (i / 10); pts.push([x + (i % 2 ? 1 : -1) * 28 * k, y]); } return pts; };
  ctx.beginPath(); ctx.moveTo(-cw / 2, -ch / 2 + 40);
  for (const [x, y] of zig(-cw / 2)) ctx.lineTo(x, y);
  ctx.lineTo(-cw / 2, ch / 2 - 40); ctx.quadraticCurveTo(0, ch / 2, cw / 2, ch / 2 - 40);
  for (const [x, y] of zig(cw / 2).reverse()) ctx.lineTo(x, y);
  ctx.lineTo(cw / 2, -ch / 2 + 40); ctx.quadraticCurveTo(0, -ch / 2, -cw / 2, -ch / 2 + 40); ctx.closePath();
  const g = ctx.createLinearGradient(-cw / 2, 0, cw / 2, 0); g.addColorStop(0, '#8F9AA3'); g.addColorStop(0.35, '#E9EEF2'); g.addColorStop(0.6, '#B7C1C8'); g.addColorStop(1, '#6E7880');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#3A444C'; ctx.stroke();
  ctx.fillStyle = '#D3DADF'; ctx.beginPath(); ctx.ellipse(0, -ch / 2 + 40, cw / 2, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  gauge(ctx, 253, 0.7, []);
  outlined(ctx, 'PRESIÓN', W * 0.42, H * 0.12, 170, PAL.white, popScale(t, 17.24, 19.3));
  outlined(ctx, 'x26', W * 0.42, H * 0.66, 150, PAL.mint, popScale(t, 17.9, 19.3));
}

// ================================================================== WHALE: built for it (lungs, oxygen, muscles, heart)
function depthWhale(t) { return lerp(0, 900, E.inQuad(prog(t, T.whale, T.deep))); }
function sceneWhale(ctx, t) {
  const d = depthWhale(t);
  ocean(ctx, t, d, 300);
  const cyc = ['C3', 'C5', 'C4', 'C5'], key = t < 20.3 ? 'C2' : cyc[Math.floor(t * 3) % 4];
  const zIn = t > 21.4 && t < 30 ? 1.25 : 1;
  const wx = W * 0.42, wy = H * 0.5 + bob(t, 14, 0.7);
  const h = 1150 * lerp(1, zIn, smooth(prog(t, 21.2, 21.7)));
  const dark = t > 26.04 ? smooth(prog(t, 26.04, 26.6)) * (1 - smooth(prog(t, 27.6, 27.9))) : 0;
  ctx.save(); if (dark > 0) ctx.filter = `brightness(${1 - 0.6 * dark})`; spr(ctx, key, wx, wy, h); ctx.restore();
  // SONAR x-ray of the lungs collapsing (21.6-23.6)
  const la = smooth(prog(t, 21.5, 21.8)) * (1 - smooth(prog(t, 23.5, 23.8)));
  if (la > 0) {
    const c = 1 - 0.7 * E.inOutCubic(prog(t, 22.1, 22.7));
    ctx.save(); ctx.globalAlpha = la; ctx.strokeStyle = PAL.mint; ctx.lineWidth = 6; ctx.fillStyle = 'rgba(92,255,176,0.18)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(wx + s * 55, wy - 120, 60 * c, 140 * c, s * 0.15, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.strokeRect(wx - 210, wy - 330, 420, 420); ctx.restore();
    outlined(ctx, 'PULMONES', W * 0.4, H * 0.12, 150, PAL.mint, la);
  }
  // oxygen into blood + muscles (23.78-26.0): glowing dots flowing along the body
  const oa = smooth(prog(t, 23.7, 24.0)) * (1 - smooth(prog(t, 25.8, 26.1)));
  if (oa > 0) {
    const r = mulberry32(6); ctx.save(); ctx.globalAlpha = oa;
    for (let i = 0; i < 60; i++) { const lx = (r() - 0.5) * 220, p = (r() + t * 0.6) % 1, y = wy - h * 0.45 + p * h * 0.9; ctx.beginPath(); ctx.arc(wx + lx, y, 9, 0, TAU); ctx.fillStyle = i % 2 ? '#FF5A6E' : '#9CF7FF'; ctx.fill(); }
    ctx.restore();
    outlined(ctx, 'OXÍGENO', W * 0.4, H * 0.12, 160, PAL.coral, oa);
  }
  if (dark > 0) outlined(ctx, 'MIOGLOBINA', W * 0.4, H * 0.12, 130, PAL.white, dark);
  // heartbeat HUD slowing down (27.8-30.4)
  const ha = smooth(prog(t, 27.7, 28.0)) * (1 - smooth(prog(t, 30.2, 30.5)));
  if (ha > 0) {
    ctx.save(); ctx.globalAlpha = ha; ctx.fillStyle = 'rgba(0,25,30,0.75)'; ctx.fillRect(40, H * 0.68, W - 200, 220);
    ctx.strokeStyle = PAL.mint; ctx.lineWidth = 6; ctx.beginPath();
    const period = lerp(0.5, 1.4, prog(t, 27.8, 30.2));
    for (let x = 0; x <= W - 240; x += 4) {
      const tt = t - (W - 240 - x) / 500, ph = (tt % period) / period;
      const y = H * 0.68 + 110 - (ph < 0.06 ? Math.sin(ph / 0.06 * Math.PI) * 90 : ph < 0.1 ? -Math.sin((ph - 0.06) / 0.04 * Math.PI) * 30 : 0);
      x === 0 ? ctx.moveTo(60 + x, y) : ctx.lineTo(60 + x, y);
    }
    ctx.stroke();
    const bpm = Math.round(lerp(30, 4, prog(t, 27.8, 30.2)));
    ctx.fillStyle = PAL.mint; ctx.font = font(54, 400, 'Label'); ctx.textAlign = 'right'; ctx.fillText(`${bpm} BPM`, W - 190, H * 0.68 + 70);
    ctx.restore();
    outlined(ctx, 'CORAZÓN LENTO', W * 0.4, H * 0.12, 120, PAL.coral, ha);
  }
  gauge(ctx, d, 1, [[136, '136 MOLCHANOV', PAL.mint], [253, '253 NITSCH', PAL.coral]]);
}

// ================================================================== DEEP: 2000 m, squid, 1 hour
function sceneDeep(ctx, t) {
  const d = lerp(900, 2000, E.outCubic(prog(t, T.deep, 31.6)));
  ocean(ctx, t, d, t < 31.6 ? 600 : 40);
  // only the sonar sees: whale + squid as glowing echoes
  sonar(ctx, W * 0.42, H * 0.5, t, 31.52, 0.9);
  const strike = E.inOutCubic(prog(t, 32.9, 33.38));
  const sqx = W * 0.75 - strike * 120, sqy = H * 0.55;
  const vis = 0.35 + 0.65 * Math.max(0, Math.sin((t - 31.52) * 0.9 * TAU));    // lit by each ping
  ctx.save(); ctx.globalAlpha = t > 31.0 ? vis : 0; spr(ctx, 'O1', sqx, sqy, 220, { rot: 0.1 * Math.sin(t * 3) }); ctx.restore();
  const wk = t < 32.9 ? 'C5' : 'C6';
  ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * vis; spr(ctx, wk, lerp(W * 0.3, W * 0.38, strike), H * 0.5, wk === 'C6' ? 330 : 1300, { rot: wk === 'C6' ? 0 : -0.15 }); ctx.restore();
  if (t > 33.38 && t < 33.7) { ctx.fillStyle = `rgba(92,255,176,${0.4 * (1 - prog(t, 33.38, 33.7))})`; ctx.fillRect(0, 0, W, H); }
  gauge(ctx, d, 1, [[253, '253 NITSCH', PAL.coral]]);
  outlined(ctx, '2000 M', W * 0.42, H * 0.14, 210, PAL.mint, popScale(t, 31.52, 34.4));
  outlined(ctx, 'A OSCURAS', W * 0.42, H * 0.22, 110, PAL.white, popScale(t, 32.5, 34.4));
  // one-hour clock ring
  const ck = popScale(t, 35.32, 36.5);
  if (ck > 0) {
    const cx = W * 0.62, cy = H * 0.62, R = 120 * ck;
    ctx.save(); ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(92,255,176,0.25)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = PAL.mint; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * E.outCubic(prog(t, 35.32, 36.2))); ctx.stroke(); ctx.restore();
    outlined(ctx, '+1 HORA', cx, cy, 70 * ck + 0.001, PAL.white, 1);
  }
}

// ================================================================== END: 15 stacked records + the diver's face
function sceneEnd(ctx, t) {
  ocean(ctx, t, 60, 30);
  // left: 15 blocks of 136 m stacking up next to the whale's 2000 m bar
  const top = H * 0.14, bottom = H * 0.86, hgt = bottom - top, unit = hgt * 136 / 2000;
  const n = Math.floor(15 * prog(t, 37.9, 39.3) + 0.0001);
  const bx = 120, bw = 220;
  ctx.fillStyle = 'rgba(0,20,30,0.5)'; ctx.fillRect(bx - 20, top - 20, bw + 40, hgt + 40);
  for (let i = 0; i < Math.min(15, n + (t > 37.9 ? 1 : 0)); i++) {
    const land = i < n ? 1 : E.outBack(clamp((15 * prog(t, 37.9, 39.3)) % 1), 2);
    const y = bottom - (i + 1) * unit;
    ctx.fillStyle = i % 2 ? PAL.coral : '#FFB08F'; ctx.globalAlpha = Math.min(1, land);
    ctx.fillRect(bx, y + (1 - land) * -200, bw, unit - 4); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = PAL.white; ctx.font = font(44, 400, 'Label'); ctx.textAlign = 'center'; ctx.fillText('136 M', bx + bw / 2, bottom + 70);
  // right: the whale's 2000 m bar
  const wx = W - 340; ctx.fillStyle = PAL.mint; const wk = E.outCubic(prog(t, T.end, 37.4));
  ctx.fillRect(wx, bottom - hgt * wk, bw, hgt * wk);
  ctx.fillStyle = PAL.white; ctx.fillText('2000 M', wx + bw / 2, bottom + 70);
  spr(ctx, 'C7', wx + bw / 2, bottom - hgt * wk * 0.5, Math.max(10, hgt * wk * 0.9), { a: 0.9 });
  outlined(ctx, `x${Math.max(1, Math.min(15, n))}`, bx + bw / 2, top + 120, 150, PAL.coral, t > 37.9 ? 1 : 0);
  // the diver reacts
  if (t > 40.0) {
    const k = E.outBack(prog(t, 40.0, 40.35), 1.6);
    ctx.fillStyle = `rgba(0,10,20,${0.55 * k})`; ctx.fillRect(0, 0, W, H);
    spr(ctx, 'D10', W * 0.5, H * 0.5 + (1 - k) * 600, 1100 * k + 1);
    outlined(ctx, '¿QUINCE VECES?', W * 0.5, H * 0.13, 120, PAL.coral, popScale(t, 40.4, 41.6));
  }
}

// ================================================================== edit
const SCENES = [[0, sceneQ], [T.mol, sceneMol], [T.nitsch, sceneNitsch], [T.press, scenePress], [T.whale, sceneWhale], [T.deep, sceneDeep], [T.end, sceneEnd]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };

function draw(ctx, u, t, images) {
  IMG = images;
  SCENES[sceneAt(t)][1](ctx, t);
  for (const tb of [T.mol, T.nitsch, T.press, T.end]) bubbles(ctx, t, tb - 0.25, 0.55);
  captions(ctx, t, WORDS, VO_END);
}

M.film({ fonts: [font(100, 400, 'Label')], images: IMAGES, hits: HITS, samples: 6, draw });
