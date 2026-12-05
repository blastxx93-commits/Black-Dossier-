// Cristiano vs Canguro (ES): Flow illustrations animated in code. 9:16, 46.6 s, 1 unit = 1 s.
import * as M from './lib/motion.js';
import { C, THEME, P, smooth, shadow, drawStands, withCam, toScreen, camMoves, outlined, popScale, measure, captions } from './chars.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;

// S03 palette (different from S02): yellow captions, purple '?', blue arrows, pink measures, blue track
const PAL = { q: '#9B5CFF', arrow: '#2F80FF', label: '#FF4FA3', gold: '#FFE14D' };
Object.assign(THEME, { caption: '#FFE14D', measure: '#FF4FA3', glow: 'rgba(255,79,163,0.3)' });
const T = { rec: 3.9, sav: 15.15, tendon: 17.35, tail: 23.9, stats: 27.3, record: 34.15, end: 42.3, fin: 46.6 };

const HITS = [
  [0.14, 'push to Cristiano', 'whoosh', { len: 0.35, from: 500, to: 1800 }],
  [1.18, 'whip to kangaroo', 'whoosh', { len: 0.3, from: 1800, to: 600, pan: 0.4 }],
  [1.54, 'both crouch', 'pop', { pitch: 'E5' }],
  [2.02, 'arrow grows', 'whoosh', { len: 0.45, from: 400, to: 1800 }],
  [3.0, 'question mark', 'pop', { pitch: 'D6' }],
  [3.9, 'into the pitch', 'whoosh', { len: 0.3 }],
  [4.12, '2019', 'pop', { pitch: 'A5' }],
  [5.5, 'Sampdoria', 'pop', { pitch: 'E6' }],
  [7.25, 'take-off', 'whoosh', { len: 0.4, from: 400, to: 2200 }],
  [7.6, '71 cm', 'pop', { pitch: 'A5' }],
  [8.0, 'header', 'thud'],
  [9.38, '2.56 m', 'pop', { pitch: 'D6' }],
  [10.9, 'landing', 'thud'],
  [13.44, 'flashes', 'crash', { len: 0.8 }],
  [15.15, 'into savanna', 'whoosh', { len: 0.3, from: 2000, to: 500 }],
  [16.32, 'hop', 'boing', { pitch: 'C5', to: 'C6' }],
  [17.35, 'tendon close-up', 'whoosh', { len: 0.3, from: 600, to: 2200 }],
  [19.56, 'springs', 'boing', { pitch: 'D5', to: 'D6' }],
  [21.16, 'energy', 'riser', { len: 0.6 }],
  [23.9, 'tail', 'whoosh', { len: 0.3, from: 2200, to: 700 }],
  [25.66, 'fifth leg', 'pop', { pitch: 'A5' }],
  [27.3, 'into stats', 'whoosh', { len: 0.3 }],
  [29.16, '2 m', 'pop', { pitch: 'A5' }],
  [30.24, '9 m', 'pop', { pitch: 'D6' }],
  [31.88, 'sprint', 'whoosh', { len: 0.5, from: 300, to: 2400 }],
  [32.56, '50 km/h', 'pop', { pitch: 'E6' }],
  [34.15, 'into the record', 'whoosh', { len: 0.3 }],
  [36.52, 'record jump', 'whoosh', { len: 0.7, from: 300, to: 2000 }],
  [36.86, '12.8 m', 'impact'],
  [40.34, 'human record', 'pop', { pitch: 'E5' }],
  [39.22, '+4 m', 'pop', { pitch: 'D6' }],
  [42.3, 'celebration', 'whoosh', { len: 0.3 }],
  [43.52, 'celebration jump', 'pop', { pitch: 'A5' }],
  [44.18, 'kangaroo hops past', 'boing', { pitch: 'C5', to: 'G5' }],
  [44.84, 'shocked', 'boing', { pitch: 'G5', to: 'C5' }],
  [45.04, 'interrobang', 'pop', { pitch: 'E6' }],
];

// ------------------------------------------------------------------ sprites
const S = (n) => `assets/sprites/${n}.png`;
const NAMES = ['R0_base', 'R1_parado', 'R2_corrida_a', 'R3_corrida_b', 'R4_carga', 'R5_impulso', 'R6_subindo', 'R7_cabeceio', 'R8_descendo', 'R9_pouso', 'R10_comemora_a', 'R11_comemora_b', 'R12_espantado',
  'K0_base', 'K1_parado', 'K2_carga', 'K3_decolagem', 'K4_subida', 'K5_pico', 'K6_descida', 'K7_pouso', 'K8_cola_apoio', 'K9_rapido', 'O1_balon', 'O2_tendon', 'O3_arco'];
const IMAGES = Object.fromEntries(NAMES.map((n) => [n.split('_')[0], S(n)]));
let IMG = {};
const K_R = 0.47, K_K = 0.42;

function sprite(ctx, img, x, y, k, { sy = 1, rot = 0, a = 1, ax = 0.5, flip = false } = {}) {
  if (!img) return;
  const w = img.width * k, h = img.height * k;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale((2 - sy) * (flip ? -1 : 1), sy);
  ctx.drawImage(img, -w * ax, -h, w, h); ctx.restore();
}
const pop = (t, ts) => (t >= ts ? 1 - 0.07 * Math.exp(-(t - ts) * 14) : 1);   // tiny squash on each pose swap
function cris(ctx, key, x, y, t, ts = -9, s = 1, lift = 0) { shadow(ctx, x, y + 2, 105 * s * (1 - clamp(-lift / 600) * 0.5), 0.2); sprite(ctx, IMG[key], x, y + lift, K_R * s, { sy: pop(t, ts) }); }
function roo(ctx, key, x, y, t, ts = -9, s = 1, lift = 0) { shadow(ctx, x, y + 2, 130 * s * (1 - clamp(-lift / 600) * 0.5), 0.2); sprite(ctx, IMG[key], x, y + lift, K_K * s, { sy: pop(t, ts) }); }

// one kangaroo hop: p in [0,1) -> frame + height (arc) ; frames K2..K7
const HOP = ['K2', 'K3', 'K4', 'K5', 'K6', 'K7'];
function hop(p, height) {
  const i = Math.min(5, Math.floor(p * 6));
  const air = clamp((p - 1 / 6) / (4 / 6));                  // airborne from K3 to K6
  return { key: HOP[i], lift: -Math.sin(Math.PI * air) * height, i };
}

// ------------------------------------------------------------------ worlds
// Australian outback: blue sky, red earth, a big red rock on the horizon, eucalyptus trees (parallax)
function drawOutback(ctx, scroll, horizonY) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonY);
  g.addColorStop(0, '#5DB7F0'); g.addColorStop(1, '#BFE6FA');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // clouds
  for (let i = 0; i < 4; i++) { const cx = ((i * 420 - scroll * 0.05) % (W + 600) + W + 600) % (W + 600) - 300, cy = horizonY - 620 + (i % 2) * 120;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, r] of [[0, 60], [60, 80], [130, 55]]) { ctx.beginPath(); ctx.arc(cx + dx, cy, r, 0, TAU); ctx.fill(); } }
  // the big rock
  const rx = W * 0.62 - (scroll * 0.04) % 2000;
  ctx.fillStyle = '#C4552F'; ctx.beginPath(); ctx.moveTo(rx - 360, horizonY); ctx.quadraticCurveTo(rx - 320, horizonY - 170, rx - 120, horizonY - 190); ctx.lineTo(rx + 180, horizonY - 180); ctx.quadraticCurveTo(rx + 330, horizonY - 150, rx + 380, horizonY); ctx.fill();
  ctx.fillStyle = '#A8452A'; for (let k = 0; k < 5; k++) ctx.fillRect(rx - 200 + k * 90, horizonY - 170, 10, 160);
  // eucalyptus
  const span = 820, off = (scroll * 0.35) % span;
  for (let i = -1; i < 3; i++) {
    const x = i * span - off + 120 + (i % 2) * 300, y = horizonY + 6, s = i % 2 ? 0.75 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#EDE3D1'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -120, 10, -230); ctx.moveTo(4, -150); ctx.lineTo(-60, -230); ctx.stroke();
    ctx.fillStyle = '#6E9A55'; for (const [a, b, r] of [[10, -260, 70], [-60, -240, 55], [60, -230, 50]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}
function drawPitch(ctx, cam, { goal = false } = {}) {
  const x0 = cam.x - W / cam.z, x1 = cam.x + W / cam.z;
  ctx.fillStyle = C.cream; ctx.fillRect(x0, -5000, x1 - x0, 5000);
  drawStands(ctx, cam, x0, x1);
  // grass with mowing stripes
  for (let i = Math.floor(x0 / 220) - 1; i * 220 < x1; i++) { ctx.fillStyle = i % 2 ? '#5DAA4A' : '#6BBA55'; ctx.fillRect(i * 220, -100, 220, 3000); }
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x0, 120, x1 - x0, 8);
  if (goal) sprite(ctx, IMG.O3, 1350, 60, 0.95);
}
function measureV(ctx, x, y0, y1, k) {
  if (k <= 0) return;
  const ye = lerp(y0, y1, k);
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = THEME.glow; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, ye); ctx.stroke();
  ctx.strokeStyle = PAL.label; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = '#E9FDFF'; ctx.lineWidth = 4; ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = PAL.label;
  for (const yy of [y0, ye]) { ctx.beginPath(); ctx.moveTo(x - 30, yy); ctx.lineTo(x + 30, yy); ctx.stroke(); }
  ctx.restore();
}
function arrowUp(ctx, x, y0, y1, w, col) {
  if (y0 - y1 < 4) return;
  const head = Math.min(70, (y0 - y1) * 0.5);
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - w / 2, y0); ctx.lineTo(x - w / 2, y1 + head); ctx.lineTo(x - w * 1.6, y1 + head); ctx.lineTo(x, y1);
  ctx.lineTo(x + w * 1.6, y1 + head); ctx.lineTo(x + w / 2, y1 + head); ctx.lineTo(x + w / 2, y0); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
}
function savGround(ctx, cam, scroll) {
  const x0 = cam.x - W / cam.z, x1 = cam.x + W / cam.z;
  ctx.fillStyle = '#D9763E'; ctx.fillRect(x0, 0, x1 - x0, 3000);
  ctx.fillStyle = '#B85A2C'; ctx.fillRect(x0, 0, x1 - x0, 12);
  for (let i = -20; i < 40; i++) {
    const gx = i * 260 - (scroll % 260);
    if (gx < x0 - 100 || gx > x1 + 100) continue;
    ctx.strokeStyle = '#8E9B4A'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx - 14, 6); ctx.moveTo(gx + 10, 40); ctx.lineTo(gx + 12, 0); ctx.moveTo(gx + 20, 40); ctx.lineTo(gx + 34, 10); ctx.stroke();
  }
}
function speedLines(ctx, t, cx, cy, a) {
  const r = mulberry32(5); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const yy = cy - 400 + r() * 420, len = 160 + r() * 260, sp = 1600 + r() * 1400, xx = cx + 800 - (((t * sp) + r() * 2200) % 2200);
    ctx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; ctx.lineWidth = 8 + r() * 6; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
  }
  ctx.restore();
}

// ================================================================== Q: same time, who goes higher?
function sceneQ(ctx, t) {
  const cam = camMoves(t, [120, -260, 0.9], [
    [0, 0.14, 110, -270, 0.95, E.linear], [0.14, 0.55, -130, -300, 1.4], [0.55, 1.1, -140, -290, 1.46, E.linear],
    [1.1, 1.4, 300, -230, 1.4], [1.4, 1.9, 320, -230, 1.45, E.linear], [1.9, 2.35, 100, -440, 0.85], [2.35, 3.9, 100, -460, 0.92, E.linear],
  ]);
  const crouch = t > 1.54, jump = clamp((t - 2.4) / 0.9);
  withCam(ctx, cam, () => {
    drawPitch(ctx, cam);
    let ck = crouch ? 'R4' : 'R1', kk = crouch ? 'K2' : 'K1', lift = 0;
    if (t > 2.4) { ck = jump < 0.5 ? 'R6' : 'R7'; kk = hop(0.17 + jump * 0.66, 0).key; lift = -Math.sin(Math.PI * jump) * 160; }
    cris(ctx, ck, -170, 110, t, crouch ? 1.54 : -9, 1, lift);
    roo(ctx, kk, 360, 130, t, crouch ? 1.54 : -9, 1, lift * 1.6);
    arrowUp(ctx, 100, 60, lerp(60, -760, E.outCubic(prog(t, 2.02, 2.5))), 30, PAL.arrow);
  });
  outlined(ctx, '?', W / 2, H * 0.17, 300, PAL.q, popScale(t, 3.0, 3.75), 0.12 * Math.sin(t * 9));
}

// ================================================================== REC: the Sampdoria header
function sceneRec(ctx, t) {
  // approach run then the jump: R2/R3 alternate, then R4..R9
  const runX = (tt) => Math.min(tt, 6.2) * 0 + clamp((tt - T.rec) / (7.0 - T.rec)) * 520;
  const x = runX(t);
  let key = 'R2', lift = 0, ts = -9;
  if (t < 7.0) { key = Math.floor((t - T.rec) * 6) % 2 ? 'R3' : 'R2'; lift = -Math.abs(Math.sin((t - T.rec) * Math.PI * 6)) * 10; }
  else {
    // jump timeline (seconds): load 6.2, push 6.45, rise 6.7, peak 7.1-10.4 (hang, slow-mo), descend 10.45, land 10.9
    const J = [[7.0, 'R4'], [7.25, 'R5'], [7.5, 'R6'], [7.9, 'R7'], [10.45, 'R8'], [10.9, 'R9'], [11.6, 'R1']];
    for (const [a, k] of J) if (t >= a) { key = k; ts = a; }
    const up = E.outCubic(prog(t, 7.25, 7.9)), down = E.inCubic(prog(t, 10.4, 10.9));
    lift = -260 * up * (1 - down) - 18 * Math.sin((t - 7.9) * 2) * (t > 7.9 && t < 10.4 ? 1 : 0);
  }
  if (t > 13.3) { key = t < 13.9 ? 'R10' : 'R11'; ts = t < 13.9 ? 13.3 : 13.9; lift = t < 13.9 ? -120 * Math.sin(Math.PI * prog(t, 13.3, 13.9)) : 0; }
  const cam = camMoves(t, [80, -300, 1.2], [
    [T.rec, 5.9, 400, -330, 1.15, E.inOutSine], [5.9, 6.4, 520, -360, 1.3], [6.4, 7.1, 540, -520, 1.1],
    [7.1, 8.3, 560, -540, 1.22, E.linear], [8.3, 8.6, 580, -580, 1.5], [8.6, 9.2, 580, -580, 1.55, E.linear],
    [9.2, 9.6, 560, -420, 0.85], [9.6, 11.0, 560, -420, 0.88, E.linear], [11.1, 11.6, 900, -360, 0.62], [11.6, 13.2, 900, -360, 0.66, E.linear],
    [13.2, 13.6, 520, -360, 1.15], [13.6, 15.3, 520, -360, 1.22, E.linear],
  ]);
  withCam(ctx, cam, () => {
    drawPitch(ctx, cam, { goal: true });
    // ball: arrives on a cross, meets the head at 8.36, then flies to goal
    // header contact point = forehead of R7 (image px 540,95), in world coords
    const kR = K_R, hx = x + (540 - IMG.R7.width / 2) * kR, hy = 110 + lift - (IMG.R7.height - 95) * kR;
    const HIT = 8.0;   // ball meets the forehead right as the heading pose starts
    if (t > 7.0 && t < 9.5) {
      let bx, by;
      if (t < HIT) { const p = E.inQuad(prog(t, 7.0, HIT)); bx = lerp(hx + 950, hx + 34, p); by = lerp(hy - 520, hy, p) - Math.sin(Math.PI * p) * 180; }
      else { const p = E.outQuad(prog(t, HIT, 9.1)); bx = lerp(hx + 34, 1350, p); by = lerp(hy, -10, p); }
      const squash = Math.exp(-Math.max(0, t - HIT) * 25) * (t >= HIT ? 1 : 0);
      sprite(ctx, IMG.O1, bx, by + 40, 0.15, { rot: t * 9, sy: 1 - 0.25 * squash });
    }
    cris(ctx, key, x, 110, t, ts, 1, lift);
    // 71 cm: feet off the ground ; 2.56 m: ground to head height
    measureV(ctx, x - 190, 110, 110 - 260, E.inOutCubic(prog(t, 7.6, 7.95)) * (1 - prog(t, 9.2, 9.4)));
    measureV(ctx, x + 230, 110, -640, E.inOutCubic(prog(t, 9.38, 9.9)) * (1 - prog(t, 11.0, 11.2)));
  });
  // camera flashes around the stadium for "dio la vuelta al mundo"
  if (t > 13.44 && t < 15.1) {
    const r = mulberry32(4);
    for (let i = 0; i < 14; i++) { const ts2 = 13.44 + r() * 1.5, fx = r() * W, fy = H * (0.1 + r() * 0.3), a = Math.exp(-Math.max(0, t - ts2) * 10) * (t > ts2 ? 1 : 0); if (a > 0.02) { ctx.beginPath(); ctx.arc(fx, fy, 50, 0, TAU); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fill(); } }
  }
  const ps = (k) => (k.x ? k : k);
  outlined(ctx, '2019', W / 2, H * 0.14, 200, PAL.gold, popScale(t, 4.12, 6.1));
  outlined(ctx, 'VS SAMPDORIA', W / 2, H * 0.22, 110, '#fff', popScale(t, 5.5, 6.1));
  outlined(ctx, '71 CM', W * 0.3, H * 0.2, 170, '#fff', popScale(t, 7.6, 9.2));
  outlined(ctx, '2.56 M', W / 2, H * 0.14, 200, PAL.gold, popScale(t, 9.38, 11.0));
  outlined(ctx, '¡A VOLAR!', W / 2, H * 0.15, 160, '#fff', popScale(t, 12.42, 13.3), 0.06 * Math.sin(t * 7));
}

// ================================================================== SAV: no run-up, tendon springs, tail
function sceneSav(ctx, t) {
  const cyc = (t - T.sav) * 1.6;
  const p = ((cyc % 1) + 1) % 1;
  const still = t < 16.3;
  const h = still ? { key: 'K1', lift: 0 } : hop(((t - 16.3) * 1.6) % 1, 230);
  const scroll = still ? 0 : (t - 16.3) * 900;
  const cam = camMoves(t, [0, -260, 1.0], [[T.sav, 16.2, 0, -280, 1.15, E.inOutSine], [16.2, 16.6, 60, -330, 0.85]]);
  drawOutback(ctx, scroll, (0 - cam.y) * cam.z + H * 0.47 - 40);
  withCam(ctx, cam, () => {
    savGround(ctx, cam, scroll);
    roo(ctx, h.key, 0, 6, t, -9, 1.1, h.lift);
  });
  const no = popScale(t, 16.16, 17.2);
  if (no > 0) outlined(ctx, 'SIN IMPULSO', W / 2, H * 0.16, 140, PAL.gold, no);
}
function sceneTendon(ctx, t) {
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  // the leg compresses/extends like a spring on a hop rhythm
  const ph = (t - T.tendon) * 1.8, k = 0.5 - 0.5 * Math.cos(ph * TAU);
  const z = 1 + 0.04 * (t - T.tendon);
  ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.5);
  sprite(ctx, IMG.O2, W * 0.5, H * 0.78, 1.15, { sy: 1 - 0.08 * k });
  // energy: cyan arcs going in (compress) and out (release)
  if (t > 20.78) {
    const r = mulberry32(8);
    for (let i = 0; i < 10; i++) {
      const a = r() * TAU, rr = 160 + r() * 140, pp = ((t * 1.8 + r()) % 1), inward = k > 0.5;
      const d = inward ? rr * (1 - pp) : rr * pp, cx = W * 0.5 + 40, cy = H * 0.6;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6, 10, 0, TAU); ctx.fillStyle = `rgba(255,79,163,${0.9 * (1 - Math.abs(pp - 0.5))})`; ctx.fill();
    }
  }
  ctx.restore();
  outlined(ctx, 'RESORTES', W / 2, H * 0.12, 170, '#fff', popScale(t, 19.56, 23.6));
  outlined(ctx, '+ ENERGÍA', W / 2, H * 0.2, 130, PAL.label, popScale(t, 21.16, 23.6));
}
function sceneTail(ctx, t) {
  const cam = camMoves(t, [-60, -300, 1.2], [[T.tail, 25.5, -100, -260, 1.35, E.inOutSine], [25.5, 26.0, -40, -320, 1.0]]);
  drawOutback(ctx, 0, (0 - cam.y) * cam.z + H * 0.47 - 40);
  withCam(ctx, cam, () => {
    savGround(ctx, cam, 0);
    const k = t < 24.9 ? 'K1' : 'K8';
    const wob = t > 24.9 ? 0.05 * Math.sin((t - 24.9) * 6) * Math.exp(-(t - 24.9) * 0.6) : 0;
    shadow(ctx, 0, 8, 140, 0.2);
    sprite(ctx, IMG[k], 0, 6, K_K * 1.2, { rot: wob, sy: pop(t, 24.9) });
    // highlight the tail
    const ha = smooth(prog(t, 24.1, 24.4));
    if (ha > 0) { ctx.save(); ctx.globalAlpha = ha; ctx.beginPath(); ctx.ellipse(-170, -110, 130, 120, -0.3, 0, TAU); ctx.lineWidth = 12; ctx.strokeStyle = PAL.label; ctx.setLineDash([30, 20]); ctx.lineDashOffset = -t * 120; ctx.stroke(); ctx.restore(); }
  });
  outlined(ctx, 'QUINTA PATA', W / 2, H * 0.15, 150, PAL.gold, popScale(t, 25.66, 27.2));
}

// ================================================================== STATS: 2 m, 9 m, 50 km/h
function sceneStats(ctx, t) {
  // A) hop over a 2 m bar (27.3-29.9)  B) a 9 m bound (29.9-31.85)  C) sprint (31.85-34.2)
  let cam, scroll = 0, body;
  if (t < 29.9) {
    const p = clamp((t - 28.4) / 1.2), hh = hop(p < 1 && t > 28.4 ? 0.1 + p * 0.8 : 0, 470);
    const x = t < 28.4 ? -500 + (t - 27.3) * 300 : lerp(-170, 330, p);
    cam = camMoves(t, [0, -330, 0.95], [[27.3, 29.9, 40, -350, 1.02, E.linear]]);
    drawOutback(ctx, 0, (0 - cam.y) * cam.z + H * 0.47 - 40);
    withCam(ctx, cam, () => {
      savGround(ctx, cam, 0);
      // 2 m bar (kangaroo-scale: ~ its standing height)
      ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
      for (const bx of [60, 140]) { ctx.beginPath(); ctx.roundRect(bx - 8, -440, 16, 446, 6); ctx.fill(); ctx.stroke(); }
      ctx.beginPath(); ctx.roundRect(40, -440, 120, 18, 6); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
      measureV(ctx, 230, 6, -440, E.inOutCubic(prog(t, 29.0, 29.4)));
      roo(ctx, t < 28.4 ? hop(((t - 27.3) * 1.8) % 1, 60).key : hh.key, x, 6, t, -9, 1, t < 28.4 ? hop(((t - 27.3) * 1.8) % 1, 60).lift : hh.lift);
    });
    outlined(ctx, '2 M', W / 2, H * 0.16, 200, '#fff', popScale(t, 29.16, 29.85));
  } else if (t < 31.85) {
    const p = clamp((t - 29.95) / 1.0);
    const hh = hop(0.1 + p * 0.85, 300);
    const x = lerp(-460, 460, E.inOutSine(p));
    cam = camMoves(t, [0, -280, 0.6], [[29.9, 31.85, 0, -290, 0.62, E.linear]]);
    drawOutback(ctx, 0, (0 - cam.y) * cam.z + H * 0.47 - 40);
    withCam(ctx, cam, () => {
      savGround(ctx, cam, 0);
      ctx.fillStyle = '#A86F24';
      for (const fx of [-460, 460]) if (fx < x + 1) { ctx.beginPath(); ctx.ellipse(fx, 20, 40, 10, 0, 0, TAU); ctx.fill(); }
      measure(ctx, -460, 460, 90, E.inOutCubic(prog(t, 30.3, 30.9)));
      roo(ctx, hh.key, x, 6, t, -9, 1, hh.lift);
    });
    outlined(ctx, '9 M', W / 2, H * 0.16, 220, PAL.gold, popScale(t, 30.24, 31.8));
  } else {
    scroll = (t - 31.85) * 1800;
    cam = camMoves(t, [0, -200, 1.1], [[31.85, 34.2, 40, -200, 1.2, E.linear]]);
    drawOutback(ctx, scroll, (0 - cam.y) * cam.z + H * 0.47 - 40);
    withCam(ctx, cam, () => {
      savGround(ctx, cam, scroll);
      speedLines(ctx, t, 0, -150, prog(t, 31.9, 32.2));
      const b = Math.floor(t * 8) % 2;
      roo(ctx, b ? 'K9' : 'K4', 0, 6, t, -9, 1.05, -40 - b * 30);
    });
    outlined(ctx, '50+ KM/H', W / 2, H * 0.16, 180, PAL.gold, popScale(t, 32.56, 34.1));
  }
}

// ================================================================== RECORD: 12.8 m vs 8.95 m
const MP = 90;   // px per metre in the long-jump pit
function sceneRecord(ctx, t) {
  const jp = clamp((t - 36.4) / 1.4);
  const x = t < 36.4 ? -300 + (t - T.record) * 130 : lerp(0, 12.8 * MP, E.inOutSine(jp));
  const hh = t < 36.4 ? hop(((t - T.record) * 1.6) % 1, 60) : jp < 1 ? hop(0.1 + jp * 0.85, 420) : { key: 'K7', lift: 0 };
  const cam = t < 36.4 ? camMoves(t, [-200, -300, 1.0], [[T.record, 36.4, 0, -320, 0.9, E.linear]])
    : camMoves(t, [x, -320, 0.9], [[36.4, 37.8, 720, -330, 0.74], [37.8, 42.3, 700, -330, 0.77, E.linear]]);
  if (t < 37.8 && t >= 36.4) cam.x = lerp(x, 720, E.inOutCubic(prog(t, 37.2, 37.8)));
  const x0 = cam.x - W / cam.z, x1 = cam.x + W / cam.z;
  withCam(ctx, cam, () => {
    ctx.fillStyle = C.cream; ctx.fillRect(x0, -5000, x1 - x0, 5000);
    drawStands(ctx, cam, x0, x1);
    ctx.fillStyle = '#3E6FB8'; ctx.fillRect(x0, -90, x1 - x0, 3000);
    ctx.fillStyle = '#F2D79B'; ctx.fillRect(-40, -20, 15 * MP, 90);   // sand pit
    ctx.fillStyle = '#fff'; ctx.fillRect(-46, -90, 12, 160);          // take-off board
    // distance ticks every metre
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let m = 1; m <= 14; m++) ctx.fillRect(m * MP - 2, 70, 4, m % 5 ? 14 : 28);
    // human world record flag at 8.95 m
    const fk = popScale(t, 40.34, 42.25);
    if (fk > 0) { ctx.save(); ctx.translate(8.95 * MP, -20); ctx.scale(1, fk); ctx.fillStyle = '#fff'; ctx.fillRect(-5, -260, 10, 260); ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.moveTo(5, -260); ctx.lineTo(90, -230); ctx.lineTo(5, -200); ctx.fill(); ctx.restore(); }
    measure(ctx, 0, 12.8 * MP, -440, E.inOutCubic(prog(t, 37.0, 37.6)));
    if (t > 39.22) { ctx.globalAlpha = Math.min(1, popScale(t, 39.22, 42.25)); measure(ctx, 8.95 * MP, 12.8 * MP, -330, E.inOutCubic(prog(t, 39.22, 39.6))); ctx.globalAlpha = 1; }
    roo(ctx, hh.key, x, 40, t, -9, 1, hh.lift);
  });
  const l1 = toScreen(cam, P(6.4 * MP, -560)), l2 = toScreen(cam, P(8.95 * MP, -380)), l3 = toScreen(cam, P(10.9 * MP, -230));
  outlined(ctx, 'RÉCORD', W / 2, H * 0.13, 150, '#fff', popScale(t, 34.48, 36.3));
  outlined(ctx, '12.8 M', l1.x, l1.y, 190, PAL.gold, popScale(t, 36.86, 42.25));
  outlined(ctx, 'HUMANO 8.95', clamp(l2.x, W * 0.3, W * 0.7), H * 0.24, 100, '#fff', popScale(t, 40.34, 42.25));
  outlined(ctx, '+4 M', l3.x, l3.y, 140, PAL.label, popScale(t, 39.22, 42.25));
}

// ================================================================== END: he celebrates, it just hops
function sceneEnd(ctx, t) {
  const cam = camMoves(t, [0, -330, 1.0], [[T.end, 43.9, 0, -360, 1.25, E.inOutSine], [43.9, 44.3, 120, -380, 0.85], [44.6, 45.1, -60, -380, 1.35], [45.1, 46.6, -60, -385, 1.42, E.linear]]);
  withCam(ctx, cam, () => {
    drawPitch(ctx, cam);
    let key = 'R1', lift = 0, ts = -9;
    if (t > 42.86 && t < 44.0) { key = t < 43.45 ? 'R10' : 'R11'; ts = t < 43.45 ? 42.86 : 43.45; lift = t < 43.45 ? -110 * Math.sin(Math.PI * prog(t, 42.86, 43.45)) : 0; }
    if (t >= 44.0) { key = t < 44.84 ? 'R11' : 'R12'; ts = t < 44.84 ? -9 : 44.84; }
    cris(ctx, key, -60, 110, t, ts);
    if (t > 44.08) { const p = (t - 44.08) * 1.6; const hh = hop(p % 1, 280); roo(ctx, hh.key, lerp(-900, 900, clamp((t - 44.08) / 2.2)), 140, t, -9, 1, hh.lift); }
  });
  if (t > 45.04) { const hp = toScreen(cam, P(120, -560)); outlined(ctx, '?!', hp.x, hp.y, 200, PAL.gold, E.outBack(prog(t, 45.04, 45.25), 2.5), 0.15 + 0.05 * Math.sin(t * 14)); }
  outlined(ctx, 'SIN CALENTAR', W / 2, H * 0.14, 140, PAL.gold, popScale(t, 44.84, 46.5));
}

// ================================================================== edit
const SCENES = [[0, sceneQ], [T.rec, sceneRec], [T.sav, sceneSav], [T.tendon, sceneTendon], [T.tail, sceneTail], [T.stats, sceneStats], [T.record, sceneRecord], [T.end, sceneEnd]];
const TRANS = { [T.rec]: ['flash'], [T.sav]: ['flash'], [T.tendon]: ['push', 0.3], [T.tail]: ['push', 0.3], [T.stats]: ['push', 0.3], [T.record]: ['wipe', 0.3], [T.end]: ['push', 0.3] };
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };

function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), [t0, fn] = SCENES[i], tr = TRANS[t0];
  if (tr && tr[0] === 'push' && t < t0 + tr[1]) {
    const k = E.inOutCubic(prog(t, t0, t0 + tr[1]));
    ctx.save(); ctx.translate(-W * k, 0); SCENES[i - 1][1](ctx, t); ctx.restore();
    ctx.save(); ctx.translate(W * (1 - k), 0); fn(ctx, t); ctx.restore();
    ctx.fillStyle = C.ink; ctx.fillRect(W * (1 - k) - 6, 0, 12, H);
  } else if (tr && tr[0] === 'wipe' && t < t0 + tr[1]) {
    SCENES[i - 1][1](ctx, t);
    const k = E.inOutCubic(prog(t, t0, t0 + tr[1]));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * k); ctx.clip(); fn(ctx, t); ctx.restore();
    ctx.fillStyle = C.ink; ctx.fillRect(0, H * k - 6, W, 12);
  } else fn(ctx, t);
  for (const tf of [T.rec, T.sav]) {
    if (t > tf - 0.28 && t < tf + 0.3) { const k = t < tf ? prog(t, tf - 0.25, tf) : 1 - prog(t, tf, tf + 0.28); if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fillRect(0, 0, W, H); } }
  }
  captions(ctx, t, WORDS, VO_END);
}

M.film({ fonts: [font(100, 400, 'Display')], images: IMAGES, hits: HITS, samples: 6, draw });
