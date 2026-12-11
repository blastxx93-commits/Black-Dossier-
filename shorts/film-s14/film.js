// Sukuna vs T-Rex (ES, ESTUDO): cartoon sprites animated in code, CR7 format. 9:16, 1 unit = 1 s.
// Identity S14: cursed dusk over a prehistoric plain (violet sky, volcano, ferns, torii), crimson captions in
// Permanent Marker, lime measures, red slash transitions, "cursed seal" stamps.
import * as M from './lib/motion.js';
import { C, THEME, P, shadow, withCam, toScreen, camMoves, outlined, popScale, measure, captions } from './chars.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { q: '#B6FF3B', arrow: '#FF3355', label: '#B6FF3B', gold: '#FFD34D', violet: '#7B3FE4' };
Object.assign(THEME, { caption: '#FF3355', measure: '#B6FF3B', glow: 'rgba(182,255,59,0.3)' });
const T = { rex: 3.5, bite: 7.2, suk: 12.8, arms: 18.0, run: 23.3, slash: 27.5, end: 31.9, fin: 36.0 };

const HITS = [
  [0.1, 'open', 'whoosh', { len: 0.35, from: 400, to: 1600 }],
  [1.4, 'vs', 'pop', { pitch: 'E5' }],
  [2.6, 'question', 'pop', { pitch: 'D6' }],
  [3.5, 'cut', 'whoosh', { len: 0.3 }],
  [4.5, '12 m', 'pop', { pitch: 'A5' }],
  [6.0, '8 t', 'thud'],
  [7.2, 'cut', 'whoosh', { len: 0.3 }],
  [7.6, 'roar', 'riser', { len: 0.6 }],
  [9.5, 'bite', 'impact'],
  [9.7, '35000', 'pop', { pitch: 'D6' }],
  [11.4, 'bone', 'crash', { len: 0.4 }],
  [12.8, 'cut', 'whoosh', { len: 0.3 }],
  [13.9, '1.80', 'pop', { pitch: 'A5' }],
  [15.5, 'arms', 'pop', { pitch: 'E6' }],
  [16.4, 'mouth', 'boing', { pitch: 'C5', to: 'G5' }],
  [18.0, 'cut', 'whoosh', { len: 0.3 }],
  [19.5, 'tiny arms', 'boing', { pitch: 'G5', to: 'C5' }],
  [21.2, '1 m', 'pop', { pitch: 'A5' }],
  [22.4, 'no llega', 'pop', { pitch: 'C6' }],
  [23.3, 'cut', 'whoosh', { len: 0.3 }],
  [24.6, '27 km/h', 'pop', { pitch: 'E6' }],
  [26.4, 'yawn', 'boing', { pitch: 'E5', to: 'C5' }],
  [27.5, 'cut', 'whoosh', { len: 0.3 }],
  [28.6, 'charge', 'riser', { len: 0.5 }],
  [29.1, 'slash', 'whoosh', { len: 0.25, from: 3000, to: 400 }],
  [29.3, 'slash 2', 'whoosh', { len: 0.2, from: 3000, to: 400 }],
  [29.5, 'slash 3', 'impact'],
  [30.3, 'ko', 'thud'],
  [31.9, 'cut', 'whoosh', { len: 0.3 }],
  [32.1, 'laugh', 'pop', { pitch: 'A5' }],
];

// ------------------------------------------------------------------ sprites
const NAMES = ['U0_base', 'U1_risa', 'U2_paso_a', 'U3_paso_b', 'U4_carga', 'U5_corte', 'U6_boca', 'U7_aburrido',
  'T0_base', 'T1_paso_a', 'T2_paso_b', 'T3_rugido', 'T4_mordida', 'T5_bracitos', 'T6_mareado', 'O1_hueso'];
const IMAGES = Object.fromEntries(NAMES.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
const HS = 600, HT = 900;   // world heights: Sukuna 1.80 m, T-Rex ~ 2.7x taller at the hip line

function sprite(ctx, img, x, y, h, { sy = 1, rot = 0, a = 1, flip = false } = {}) {
  if (!img) return;
  const k = h / img.height, w = img.width * k;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale((2 - sy) * (flip ? -1 : 1), sy);
  ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
}
const pop = (t, ts) => (t >= ts ? 1 - 0.08 * Math.exp(-(t - ts) * 14) * Math.cos((t - ts) * 30) : 1);
const breathe = (t, f = 1.3) => 1 + 0.012 * Math.sin(t * f * TAU);
function suk(ctx, key, x, t, ts = -9, s = 1, lift = 0, o = {}) { shadow(ctx, x, 4, 120 * s, 0.25); sprite(ctx, IMG[key], x, lift, HS * s * (key === 'U6' ? 1.02 : 1), { sy: pop(t, ts) * breathe(t), ...o }); }
function rex(ctx, key, x, t, ts = -9, s = 1, lift = 0, o = {}) { shadow(ctx, x, 4, 330 * s, 0.25); sprite(ctx, IMG[key], x, lift, (key === 'T6' ? HT * 0.55 : HT) * s, { sy: pop(t, ts) * breathe(t, 0.9), ...o }); }
function seq(t, list) { let k = list[0][1], ts = list[0][0]; for (const [a, kk] of list) if (t >= a) { k = kk; ts = a; } return [k, ts]; }
const walkKey = (t, a, b, rate = 3) => (Math.floor(t * rate) % 2 ? b : a);

// ------------------------------------------------------------------ world: cursed prehistoric dusk
function drawWorld(ctx, cam, scroll = 0) {
  const x0 = cam.x - W / cam.z - 50, x1 = cam.x + W / cam.z + 50;
  const g = ctx.createLinearGradient(0, -2200, 0, 0);
  g.addColorStop(0, '#1B0B33'); g.addColorStop(0.55, '#5B2A86'); g.addColorStop(0.85, '#E0577A'); g.addColorStop(1, '#FFB36B');
  ctx.fillStyle = g; ctx.fillRect(x0, -4000, x1 - x0, 4000);
  // red moon
  const mx = cam.x * 0.85 + 260; ctx.fillStyle = 'rgba(255,90,90,0.25)'; ctx.beginPath(); ctx.arc(mx, -1350, 230, 0, TAU); ctx.fill();
  ctx.fillStyle = '#FF6B6B'; ctx.beginPath(); ctx.arc(mx, -1350, 170, 0, TAU); ctx.fill();
  // volcano (parallax 0.7)
  const vx = cam.x * 0.7 - 300 - scroll * 0.1;
  ctx.fillStyle = '#3A1C4F'; ctx.beginPath(); ctx.moveTo(vx - 900, -40); ctx.lineTo(vx - 160, -900); ctx.lineTo(vx + 160, -900); ctx.lineTo(vx + 900, -40); ctx.fill();
  ctx.fillStyle = '#FF6A2A'; ctx.beginPath(); ctx.moveTo(vx - 160, -900); ctx.lineTo(vx - 60, -760); ctx.lineTo(vx + 30, -860); ctx.lineTo(vx + 160, -900); ctx.fill();
  // smoke puffs
  for (let i = 0; i < 5; i++) { const sy = -980 - i * 120, sx = vx + Math.sin(i * 1.7) * 60 + i * 30; ctx.fillStyle = `rgba(60,30,80,${0.5 - i * 0.07})`; ctx.beginPath(); ctx.arc(sx, sy, 90 + i * 25, 0, TAU); ctx.fill(); }
  // far hills (parallax 0.45)
  ctx.fillStyle = '#2B1440';
  const hp = cam.x * 0.45 - scroll * 0.3;
  ctx.beginPath(); ctx.moveTo(x0, -20);
  for (let x = Math.floor((x0 - hp) / 200) * 200; x < x1 - hp + 200; x += 200) ctx.lineTo(x + hp, -120 - 70 * Math.sin(x * 0.004) - 40 * Math.sin(x * 0.011));
  ctx.lineTo(x1, -20); ctx.fill();
  // torii gate (parallax 0.3)
  const tx = cam.x * 0.3 + 700 - scroll * 0.5;
  ctx.fillStyle = '#C3263E';
  ctx.fillRect(tx - 170, -520, 34, 500); ctx.fillRect(tx + 136, -520, 34, 500);
  ctx.fillRect(tx - 230, -560, 460, 40); ctx.fillRect(tx - 190, -470, 380, 26);
  // ground
  ctx.fillStyle = '#3E2A2E'; ctx.fillRect(x0, 0, x1 - x0, 3000);
  ctx.fillStyle = '#5A3A3A'; ctx.fillRect(x0, 0, x1 - x0, 14);
  // ferns (foreground, scroll 1)
  for (let i = Math.floor((x0 + scroll) / 340) - 1; i * 340 - scroll < x1 + 100; i++) {
    const fx = i * 340 - scroll + 80 * M.hash01(i, 2), s = 0.6 + 0.6 * M.hash01(i, 5);
    ctx.save(); ctx.translate(fx, 10); ctx.scale(s, s); ctx.strokeStyle = '#2E5A3A'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.sin(a) * 60, -80, Math.sin(a) * 120, -120 + Math.abs(a) * 40); ctx.stroke(); }
    ctx.restore();
  }
}
// cursed embers drifting up, in screen space
function embers(ctx, t, a = 1) {
  const r = mulberry32(21);
  for (let i = 0; i < 40; i++) {
    const x = r() * W + 40 * Math.sin(t * (0.5 + r()) + i), sp = 60 + r() * 140, y = H - ((t * sp + r() * H) % H), s = 3 + r() * 5;
    ctx.fillStyle = `rgba(255,${80 + r() * 80 | 0},60,${0.6 * a})`; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
  }
}
function measureV(ctx, x, y0, y1, k) {
  if (k <= 0) return;
  const ye = lerp(y0, y1, k);
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = THEME.glow; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, ye); ctx.stroke();
  ctx.strokeStyle = THEME.measure; ctx.lineWidth = 14; ctx.stroke();
  ctx.lineWidth = 12; for (const yy of [y0, ye]) { ctx.beginPath(); ctx.moveTo(x - 30, yy); ctx.lineTo(x + 30, yy); ctx.stroke(); }
  ctx.restore();
}
function arrow(ctx, x0, y0, x1, y1, k, col = PAL.arrow, w = 22) {
  if (k <= 0) return;
  const xe = lerp(x0, x1, k), ye = lerp(y0, y1, k), a = Math.atan2(ye - y0, xe - x0), L = Math.hypot(xe - x0, ye - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
  const hd = Math.min(60, L * 0.5);
  ctx.beginPath(); ctx.moveTo(0, -w / 2); ctx.lineTo(L - hd, -w / 2); ctx.lineTo(L - hd, -w * 1.5); ctx.lineTo(L, 0); ctx.lineTo(L - hd, w * 1.5); ctx.lineTo(L - hd, w / 2); ctx.lineTo(0, w / 2); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
}
// "cursed seal" stamp behind big numbers: a rotating ring of tick marks
function seal(ctx, x, y, r, t, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(t * 0.8);
  ctx.strokeStyle = 'rgba(255,51,85,0.55)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.fillStyle = 'rgba(255,51,85,0.55)'; ctx.fillRect(r - 6, -6, 34, 12); }
  ctx.restore();
}
function slashLines(ctx, t, t0, n = 3) {
  for (let i = 0; i < n; i++) {
    const u = (t - t0 - i * 0.2) / 0.16;
    if (u <= 0 || u > 4) continue;
    const k = Math.min(1, u), fade = 1 - Math.max(0, u - 1) / 3;
    const y0 = H * (0.3 + 0.13 * i), y1 = y0 + (i % 2 ? -260 : 300);
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,40,70,${fade})`; ctx.lineWidth = 36; ctx.beginPath(); ctx.moveTo(-60, y0); ctx.lineTo(lerp(-60, W + 60, k), lerp(y0, y1, k)); ctx.stroke();
    ctx.strokeStyle = `rgba(255,240,240,${fade})`; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
  }
}

// ================================================================== Q: face-off
function sceneQ(ctx, t) {
  const cam = camMoves(t, [0, -560, 0.7], [[0, 0.4, -120, -520, 1.0], [0.4, 1.3, -140, -520, 1.05, E.linear], [1.3, 1.6, 120, -560, 0.86], [1.6, 3.5, 140, -560, 0.9, E.linear]]);
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const [tk, tts] = seq(t, [[0, 'T0'], [1.0, 'T3'], [2.4, 'T0']]);
    rex(ctx, tk, 520, t, tts);
    const [sk, sts] = seq(t, [[0, 'U0'], [1.6, 'U1'], [2.6, 'U0']]);
    suk(ctx, sk, -380, t, sts);
  });
  embers(ctx, t);
  outlined(ctx, 'VS', W / 2, H * 0.36, 200, PAL.gold, popScale(t, 1.4, 3.3), 0.08 * Math.sin(t * 6));
  outlined(ctx, '?', W / 2, H * 0.15, 300, PAL.q, popScale(t, 2.6, 3.3), 0.12 * Math.sin(t * 9));
}

// ================================================================== REX: 12 m, 8 t
function sceneRex(ctx, t) {
  const walk = clamp((t - T.rex) / 3.7);
  const x = lerp(900, 0, E.outCubic(walk));
  const cam = camMoves(t, [200, -560, 0.6], [[T.rex, 5.8, 0, -560, 0.66, E.inOutSine], [5.8, 6.2, -100, -540, 0.68], [6.2, 7.2, -100, -540, 0.7, E.linear]]);
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam, (t - T.rex) * 60);
    const moving = t < 5.9;
    const key = moving ? walkKey(t, 'T1', 'T2', 2.6) : (t < 6.0 ? 'T0' : 'T0');
    rex(ctx, key, x, t, moving ? Math.floor(t * 2.6) / 2.6 : 5.9, 1, moving ? -Math.abs(Math.sin(t * 2.6 * Math.PI)) * 14 : 0);
    measure(ctx, x - 760, x + 760, 120, E.inOutCubic(prog(t, 4.4, 4.9)));
    // 8 t weight falls beside him
    if (t > 5.75) {
      const d = E.outBounce ? E.outBounce(prog(t, 5.75, 6.15)) : E.outCubic(prog(t, 5.75, 6.15));
      const wy = lerp(-1400, 0, d);
      ctx.save(); ctx.translate(-560, wy);
      ctx.fillStyle = '#2A2A33'; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-120, -260); ctx.lineTo(120, -260); ctx.lineTo(170, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -290, 60, Math.PI, 0); ctx.lineWidth = 22; ctx.stroke();
      ctx.fillStyle = PAL.gold; ctx.font = font(110, 400, 'Display'); ctx.textAlign = 'center'; ctx.fillText('8 T', 0, -80);
      ctx.restore();
    }
  });
  embers(ctx, t, 0.6);
  const l = toScreen(cam, P(x, 220));
  outlined(ctx, '12 M', l.x, Math.min(l.y, H * 0.68), 170, PAL.label, popScale(t, 4.5, 7.0));
  outlined(ctx, '8 TONELADAS', W / 2, H * 0.14, 130, PAL.gold, popScale(t, 6.0, 7.0), -0.05);
}

// ================================================================== BITE: 35,000 N, bone
function sceneBite(ctx, t) {
  const cam = camMoves(t, [-150, -700, 0.9], [[T.bite, 9.3, -250, -720, 1.05, E.linear], [9.3, 9.55, -330, -700, 1.35], [9.55, 11.2, -330, -700, 1.4, E.linear], [11.2, 11.5, -330, -560, 1.0]]);
  const sh = t > 9.5 && t < 10.0 ? 16 * Math.sin(t * 90) * (1 - prog(t, 9.5, 10.0)) : 0;
  cam.x += sh; cam.y += sh * 0.6;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const [k, ts] = seq(t, [[T.bite, 'T0'], [7.6, 'T3'], [9.2, 'T4'], [10.4, 'T3'], [11.2, 'T0']]);
    rex(ctx, k, 200, t, ts, 1, 0, { rot: k === 'T4' ? -0.04 : 0 });
    // bone: whole, then snaps at 11.4
    if (t > 10.8) {
      const s = prog(t, 11.4, 11.9), a = popScale(t, 10.8, 12.6);
      ctx.save(); ctx.globalAlpha = Math.min(1, a);
      sprite(ctx, IMG.O1, -620 - s * 80, -380 + s * 60, 260, { rot: -0.3 - s * 0.5 });
      ctx.restore();
    }
  });
  const sp = toScreen(cam, P(-330, -900));
  seal(ctx, W / 2, H * 0.2, 260, t, popScale(t, 9.7, 12.6));
  outlined(ctx, '35.000 N', W / 2, H * 0.2, 170, '#fff', popScale(t, 9.7, 12.6), -0.04);
  outlined(ctx, 'MORDIDA', W / 2, H * 0.29, 100, PAL.label, popScale(t, 8.0, 12.6));
  outlined(ctx, '¡CRAC!', W * 0.28, H * 0.5, 140, PAL.arrow, popScale(t, 11.4, 12.6), -0.2);
}

// ================================================================== SUK: 1.80 m, 4 arms, 2nd mouth
function sceneSuk(ctx, t) {
  const x = lerp(-700, 0, E.outCubic(clamp((t - T.suk) / 1.0)));
  const cam = camMoves(t, [0, -360, 1.0], [[T.suk, 14.6, 0, -340, 1.08, E.linear], [15.3, 15.6, 0, -380, 1.3], [16.2, 16.5, 0, -300, 1.6], [16.5, 18.0, 0, -300, 1.68, E.linear]]);
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    let key, ts;
    if (t < T.suk + 1.0) { key = walkKey(t, 'U2', 'U3', 3); ts = Math.floor(t * 3) / 3; }
    else [key, ts] = seq(t, [[T.suk + 1.0, 'U0'], [16.4, 'U6']]);
    suk(ctx, key, x, t, ts, 1, t < T.suk + 1.0 ? -Math.abs(Math.sin(t * 3 * Math.PI)) * 8 : 0);
    measureV(ctx, x - 240, 0, -HS, E.inOutCubic(prog(t, 13.8, 14.3)) * (1 - prog(t, 15.2, 15.4)));
    if (t > 15.5 && t < 16.4) {
      const k = E.outBack(prog(t, 15.5, 15.8), 2);
      for (const [ax, ay, bx, by] of [[-380, -520, -130, -420], [380, -520, 110, -420], [-380, -300, -120, -330], [380, -300, 120, -330]]) arrow(ctx, ax, ay, lerp(ax, bx, 1), by, k, PAL.arrow, 18);
    }
  });
  embers(ctx, t, 0.5);
  outlined(ctx, '1,80 M', W / 2, H * 0.14, 180, PAL.label, popScale(t, 13.9, 15.3));
  outlined(ctx, '4 BRAZOS', W / 2, H * 0.14, 170, '#fff', popScale(t, 15.5, 16.3));
  outlined(ctx, '2ª BOCA', W / 2, H * 0.14, 190, PAL.arrow, popScale(t, 16.8, 17.9), 0.06 * Math.sin(t * 8));
}

// ================================================================== ARMS: the tiny-arms gag
function sceneArms(ctx, t) {
  const cam = camMoves(t, [-120, -620, 0.85], [[T.arms, 19.3, -160, -640, 0.9, E.linear], [19.3, 19.7, -200, -560, 1.25], [19.7, 22.3, -210, -560, 1.32, E.linear], [22.3, 22.6, -250, -560, 0.82]]);
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const [k, ts] = seq(t, [[T.arms, 'T0'], [19.5, 'T5']]);
    rex(ctx, k, 200, t, ts, 1, 0, { rot: k === 'T5' ? 0.025 * Math.sin(t * 9) : 0 });
    // the 1 m ruler under the tiny arms
    measure(ctx, -330, -90, -470, E.inOutCubic(prog(t, 21.1, 21.5)) * (1 - prog(t, 23.0, 23.3)));
    if (t > 22.3) { const [sk, sts] = seq(t, [[22.3, 'U1']]); suk(ctx, sk, -720, t, sts, 1); }
  });
  const hp = toScreen(cam, P(-210, -700));
  outlined(ctx, '1 M', W / 2, H * 0.16, 200, PAL.label, popScale(t, 21.2, 23.2));
  outlined(ctx, '?', hp.x - 90, hp.y - 120, 220, PAL.q, popScale(t, 19.8, 22.2), 0.15 * Math.sin(t * 11));
  outlined(ctx, 'NO LLEGA', W / 2, H * 0.25, 130, '#fff', popScale(t, 22.4, 23.2), -0.05);
}

// ================================================================== RUN: 27 km/h vs a yawn
function sceneRun(ctx, t) {
  const p = clamp((t - T.run) / 3.8);
  const x = lerp(1500, 420, E.inOutSine(p));
  const cam = camMoves(t, [450, -560, 0.72], [[T.run, 26.0, 250, -540, 0.85, E.linear], [26.0, 26.4, -200, -480, 1.0], [26.4, 27.5, -220, -480, 1.05, E.linear]]);
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam, (t - T.run) * 30);
    const [sk, sts] = seq(t, [[T.run, 'U0'], [26.4, 'U7']]);
    suk(ctx, sk, -300, t, sts);
    const b = Math.floor(t * 6) % 2;
    rex(ctx, b ? 'T1' : 'T2', x, t, Math.floor(t * 6) / 6, 1, -Math.abs(Math.sin(t * 6 * Math.PI)) * 30);
    // dust puffs behind
    const r = mulberry32(3);
    for (let i = 0; i < 8; i++) { const u = (t * 2 + r()) % 1; ctx.fillStyle = `rgba(200,170,160,${0.5 * (1 - u)})`; ctx.beginPath(); ctx.arc(x + 400 + u * 300 + r() * 80, -40 - u * 120, 40 + u * 60, 0, TAU); ctx.fill(); }
  });
  outlined(ctx, '27 KM/H', W / 2, H * 0.15, 180, PAL.gold, popScale(t, 24.6, 27.3), -0.04);
  outlined(ctx, 'ZZZ', W * 0.25, H * 0.3, 110, '#fff', popScale(t, 26.6, 27.3), 0.1 * Math.sin(t * 5));
}

// ================================================================== SLASH: Desmantelar
function sceneSlash(ctx, t) {
  const lunge = clamp((t - 28.0) / 0.9);
  const rx = lerp(700, 320, E.inCubic(lunge));
  const cam = camMoves(t, [0, -540, 0.85], [[T.slash, 28.5, 50, -540, 0.9, E.linear], [28.5, 28.8, -150, -470, 1.15], [28.8, 29.6, -150, -470, 1.2, E.linear], [29.6, 30.0, 120, -480, 0.88], [30.0, 31.9, 120, -480, 0.92, E.linear]]);
  const sh = t > 29.1 && t < 30.0 ? 18 * Math.sin(t * 95) * (1 - prog(t, 29.1, 30.0)) : 0;
  cam.x += sh;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const [sk, sts] = seq(t, [[T.slash, 'U0'], [28.6, 'U4'], [29.1, 'U5'], [30.6, 'U0']]);
    suk(ctx, sk, -280, t, sts);
    if (t < 30.0) { const [k, ts] = seq(t, [[T.slash, 'T3'], [28.0, 'T4']]); rex(ctx, k, rx, t, ts); }
    else rex(ctx, 'T6', 520, t, 30.0, 1, 0);
  });
  if (t > 29.05 && t < 29.25) { ctx.fillStyle = `rgba(255,60,90,${0.7 * (1 - prog(t, 29.05, 29.25))})`; ctx.fillRect(0, 0, W, H); }
  slashLines(ctx, t, 29.1, 3);
  embers(ctx, t);
  outlined(ctx, 'DESMANTELAR', W / 2, H * 0.14, 130, PAL.arrow, popScale(t, 29.1, 30.2), -0.05);
  outlined(ctx, '8 T', W / 2, H * 0.14, 200, PAL.gold, popScale(t, 30.3, 31.7));
  outlined(ctx, 'EN RODAJAS', W / 2, H * 0.23, 120, '#fff', popScale(t, 30.9, 31.7), 0.04);
}

// ================================================================== END
function sceneEnd(ctx, t) {
  const cam = camMoves(t, [0, -520, 0.9], [[T.end, 33.0, 0, -520, 1.0, E.inOutSine], [33.0, 36.0, 0, -520, 1.05, E.linear]]);
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    rex(ctx, 'T6', 520, t, -9);
    const [sk, sts] = seq(t, [[T.end, 'U1'], [33.2, 'U0']]);
    suk(ctx, sk, -260, t, sts, 1, sk === 'U1' ? -40 * Math.abs(Math.sin((t - T.end) * 5)) : 0);
  });
  embers(ctx, t);
  outlined(ctx, '¿CON QUIÉN', W / 2, H * 0.13, 140, '#fff', popScale(t, 32.0, 35.8), -0.03);
  outlined(ctx, 'VAS?', W / 2, H * 0.21, 180, PAL.arrow, popScale(t, 32.6, 35.8), 0.05 * Math.sin(t * 4));
}

// ================================================================== edit: red diagonal slash wipe between scenes
const SCENES = [[0, sceneQ], [T.rex, sceneRex], [T.bite, sceneBite], [T.suk, sceneSuk], [T.arms, sceneArms], [T.run, sceneRun], [T.slash, sceneSlash], [T.end, sceneEnd]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
const TR = 0.32;

function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), [t0, fn] = SCENES[i];
  if (i > 0 && t < t0 + TR) {
    const k = E.inOutCubic(prog(t, t0, t0 + TR));
    SCENES[i - 1][1](ctx, t);
    // diagonal cut sweeping from top-left to bottom-right
    const d = (W + H) * k;
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(d, 0); ctx.lineTo(d - H, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); fn(ctx, t); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#FF3355'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d - H, H); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
  } else fn(ctx, t);
  captions(ctx, t, WORDS, VO_END);
}

M.film({ fonts: [font(100, 400, 'Display')], images: IMAGES, hits: HITS, samples: 6, draw });
