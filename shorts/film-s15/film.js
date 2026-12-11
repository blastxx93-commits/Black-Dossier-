// Gojo vs Camarón Mantis (ES, ESTUDO): cartoon sprites animated in code, CR7 format. 9:16, 1 unit = 1 s.
// Identity S15: bright public-aquarium hall (big blue tank, white tiles, caustic light), magenta captions in
// Audiowide, orange measures, violet arrows, colour-receptor bar charts, venetian-blind transitions.
import * as M from './lib/motion.js';
import { C, THEME, P, shadow, withCam, toScreen, camMoves, outlined, popScale, measure, captions } from './chars.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { q: '#FF9F1C', arrow: '#8A5CFF', label: '#FF9F1C', blue: '#39C6FF', mag: '#FF4FD8' };
Object.assign(THEME, { caption: '#FF4FD8', measure: '#FF9F1C', glow: 'rgba(255,159,28,0.3)' });
const T = { col: 3.4, eyes: 7.9, gojo: 10.9, punch: 16.6, bub: 20.6, glass: 24.1, inf: 26.0, spam: 28.8, end: 32.3, fin: 35.8 };

const HITS = [
  [0.1, 'open', 'whoosh', { len: 0.35 }],
  [2.2, 'question', 'pop', { pitch: 'D6' }],
  [3.4, 'cut', 'whoosh', { len: 0.3 }],
  [4.9, '3', 'pop', { pitch: 'C5' }],
  [7.2, '16', 'pop', { pitch: 'C6' }],
  [7.9, 'cut', 'whoosh', { len: 0.3 }],
  [8.8, 'eye L', 'boing', { pitch: 'C5', to: 'G5' }],
  [9.3, 'eye R', 'boing', { pitch: 'G5', to: 'C5' }],
  [10.9, 'cut', 'whoosh', { len: 0.3 }],
  [12.2, 'six eyes', 'riser', { len: 0.6 }],
  [16.2, 'blindfold', 'pop', { pitch: 'E5' }],
  [16.6, 'cut', 'whoosh', { len: 0.3 }],
  [18.5, 'punch', 'impact'],
  [19.4, '80 km/h', 'pop', { pitch: 'E6' }],
  [20.6, 'cut', 'whoosh', { len: 0.3 }],
  [22.7, 'bubble pops', 'crash', { len: 0.5 }],
  [23.2, '4000', 'pop', { pitch: 'D6' }],
  [24.1, 'cut', 'whoosh', { len: 0.3 }],
  [24.5, 'glass cracks', 'crash', { len: 0.6 }],
  [26.0, 'cut', 'whoosh', { len: 0.3 }],
  [27.0, 'punch stopped', 'thud'],
  [27.9, 'infinito', 'riser', { len: 0.5 }],
  [28.8, 'cut', 'whoosh', { len: 0.3 }],
  [29.6, 'hit 1', 'thud'], [30.3, 'hit 2', 'thud'], [30.8, 'hit 3', 'thud'],
  [31.5, 'tired', 'boing', { pitch: 'E5', to: 'A4' }],
  [32.3, 'cut', 'whoosh', { len: 0.3 }],
  [32.6, 'peace', 'pop', { pitch: 'A5' }],
];

const NAMES = ['G0_base', 'G1_venda', 'G2_mano', 'G3_paz', 'G4_paso_a', 'G5_paso_b', 'G6_bostezo',
  'M0_base', 'M1_carga', 'M2_golpe', 'M3_ojos', 'M4_cansado', 'O1_vidrio', 'O2_ojo'];
const IMAGES = Object.fromEntries(NAMES.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
const HG = 640, HM = 300;   // Gojo 1.90 m ; the shrimp drawn big (≈ 3.5x life size) so it reads on screen

function sprite(ctx, img, x, y, h, { sy = 1, rot = 0, a = 1, flip = false } = {}) {
  if (!img) return;
  const k = h / img.height, w = img.width * k;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale((2 - sy) * (flip ? -1 : 1), sy);
  ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
}
const pop = (t, ts) => (t >= ts ? 1 - 0.08 * Math.exp(-(t - ts) * 14) * Math.cos((t - ts) * 30) : 1);
const breathe = (t, f = 1.2) => 1 + 0.012 * Math.sin(t * f * TAU);
function gojo(ctx, key, x, t, ts = -9, s = 1, lift = 0, o = {}) { shadow(ctx, x, 4, 120 * s, 0.22); sprite(ctx, IMG[key], x, lift, HG * s, { sy: pop(t, ts) * breathe(t), ...o }); }
function shrimp(ctx, key, x, t, ts = -9, s = 1, lift = 0, o = {}) { shadow(ctx, x, 4, 200 * s, 0.22); sprite(ctx, IMG[key], x, lift - 6 * Math.sin(t * 5), HM * s, { sy: pop(t, ts), ...o }); }
function seq(t, list) { let k = list[0][1], ts = list[0][0]; for (const [a, kk] of list) if (t >= a) { k = kk; ts = a; } return [k, ts]; }

// ------------------------------------------------------------------ world: aquarium hall
function drawWorld(ctx, cam) {
  const x0 = cam.x - W / cam.z - 50, x1 = cam.x + W / cam.z + 50;
  // tank water
  const g = ctx.createLinearGradient(0, -2000, 0, -80);
  g.addColorStop(0, '#0A3D7A'); g.addColorStop(1, '#2BA6D9');
  ctx.fillStyle = g; ctx.fillRect(x0, -4000, x1 - x0, 3930);
  // caustic light ripples (screen-locked-ish)
  ctx.save(); ctx.globalAlpha = 0.18; ctx.strokeStyle = '#E8FBFF'; ctx.lineWidth = 6;
  const tt = M.now ? 0 : 0;
  for (let i = 0; i < 16; i++) { const y = -1900 + i * 110; ctx.beginPath(); for (let x = x0; x < x1; x += 40) ctx.lineTo(x, y + 14 * Math.sin(x * 0.01 + i + (cam.t || 0) * 2)); ctx.stroke(); }
  ctx.restore();
  // seaweed + rocks inside the tank (parallax 0.6)
  const par = cam.x * 0.4;
  for (let i = -4; i < 8; i++) {
    const sx = par + i * 380 + 90 * M.hash01(i, 4);
    ctx.fillStyle = '#16365C'; ctx.beginPath(); ctx.ellipse(sx, -90, 150, 70, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#1EA672'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx + 40, -110); for (let k = 1; k < 7; k++) ctx.lineTo(sx + 40 + 22 * Math.sin(k + (cam.t || 0) * 1.5 + i), -110 - k * 70); ctx.stroke();
  }
  // tank frame
  ctx.fillStyle = '#1D2633'; for (let i = Math.floor(x0 / 900) - 1; i * 900 < x1; i++) ctx.fillRect(i * 900 - 18, -2100, 36, 2040);
  ctx.fillRect(x0, -80, x1 - x0, 40);
  // white tiled floor
  ctx.fillStyle = '#EEF3F7'; ctx.fillRect(x0, -40, x1 - x0, 3000);
  ctx.strokeStyle = '#C9D6E0'; ctx.lineWidth = 4;
  for (let x = Math.floor(x0 / 120) * 120; x < x1; x += 120) { ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x + (x - cam.x) * 0.6, 900); ctx.stroke(); }
  for (const y of [40, 150, 300, 520]) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
}
function bubbles(ctx, t, a = 1) {
  const r = mulberry32(17);
  for (let i = 0; i < 26; i++) {
    const x = r() * W + 20 * Math.sin(t * 2 + i), sp = 80 + r() * 160, y = H * 0.62 - ((t * sp + r() * H) % (H * 0.62)), s = 5 + r() * 10;
    ctx.strokeStyle = `rgba(230,250,255,${0.6 * a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.stroke();
  }
}
function arrow(ctx, x0, y0, x1, y1, k, col = PAL.arrow, w = 22) {
  if (k <= 0) return;
  const xe = lerp(x0, x1, k), ye = lerp(y0, y1, k), a = Math.atan2(ye - y0, xe - x0), L = Math.hypot(xe - x0, ye - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
  const hd = Math.min(60, L * 0.5);
  ctx.beginPath(); ctx.moveTo(0, -w / 2); ctx.lineTo(L - hd, -w / 2); ctx.lineTo(L - hd, -w * 1.5); ctx.lineTo(L, 0); ctx.lineTo(L - hd, w * 1.5); ctx.lineTo(L - hd, w / 2); ctx.lineTo(0, w / 2); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
}
function infinityRings(ctx, x, y, t, k) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 4; i++) {
    const r = (80 + i * 55 + ((t * 120) % 55)) * k;
    ctx.strokeStyle = `rgba(57,198,255,${0.7 - i * 0.15})`; ctx.lineWidth = 10 - i * 2;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.45, r, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function speedLines(ctx, t, a) {
  const r = mulberry32(5); ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const yy = H * 0.35 + r() * H * 0.3, len = 160 + r() * 260, sp = 1800 + r() * 1400, xx = W + 300 - (((t * sp) + r() * 2200) % 2200);
    ctx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; ctx.lineWidth = 8 + r() * 6; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
  }
  ctx.restore();
}

// ================================================================== Q
function sceneQ(ctx, t) {
  const cam = camMoves(t, [0, -420, 0.7], [[0, 0.5, -60, -380, 1.05], [0.5, 2.0, -80, -380, 1.1, E.linear], [2.0, 2.3, 40, -400, 0.95], [2.3, 3.4, 40, -400, 0.98, E.linear]]);
  cam.t = t;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const [gk, gts] = seq(t, [[0, 'G0'], [1.4, 'G1'], [2.6, 'G0']]);
    gojo(ctx, gk, -300, t, gts);
    const [mk, mts] = seq(t, [[0, 'M0'], [1.6, 'M3'], [2.6, 'M0']]);
    shrimp(ctx, mk, 380, t, mts);
  });
  bubbles(ctx, t);
  outlined(ctx, 'VS', W / 2, H * 0.4, 170, PAL.blue, popScale(t, 0.9, 3.2));
  outlined(ctx, '?', W / 2, H * 0.15, 300, PAL.q, popScale(t, 2.2, 3.2), 0.12 * Math.sin(t * 9));
}

// ================================================================== COLORS: 3 vs 16 receptors
const RAINBOW = ['#FF2D55', '#FF6B2D', '#FFB02D', '#FFE02D', '#C7F23A', '#5BE35B', '#2DE3A8', '#2DD6E3', '#2DA8FF', '#2D6BFF', '#5B4BFF', '#8F3BFF', '#C73BFF', '#FF3BE0', '#FF7FB3', '#E8E8FF'];
function bars(ctx, x, y, cols, k, t, bw = 34) {
  cols.forEach((c, i) => {
    const kk = E.outBack(clamp(k * cols.length - i), 2), h = (160 + 60 * Math.sin(i * 1.7 + t * 3)) * kk;
    if (h <= 0) return;
    ctx.fillStyle = c; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(x + i * (bw + 8), y - h, bw, h, 8); ctx.fill(); ctx.stroke();
  });
}
function sceneCol(ctx, t) {
  ctx.fillStyle = '#EAF6FF'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#D3ECFF'; for (let i = 0; i < 12; i++) ctx.fillRect(0, i * 170 + ((t * 40) % 170), W, 60);
  // human: eye + 3 bars ; mantis: shrimp + 16 bars
  const a = popScale(t, 3.5, 7.8), b = popScale(t, 6.3, 7.8);
  if (a > 0) { ctx.save(); ctx.translate(W * 0.5, H * 0.33); ctx.scale(a, a); sprite(ctx, IMG.O2, 0, 90, 220); ctx.restore(); bars(ctx, W * 0.5 - 62, H * 0.47, ['#FF3B3B', '#3BD65B', '#3B7BFF'], prog(t, 4.6, 5.1), t); }
  if (b > 0) { ctx.save(); ctx.translate(W * 0.5, H * 0.6); ctx.scale(b, b); sprite(ctx, IMG.M3, 0, 80, 220); ctx.restore(); bars(ctx, W * 0.5 - 16 * 21, H * 0.74, RAINBOW, prog(t, 6.9, 7.6), t, 34); }
  outlined(ctx, '3', W * 0.2, H * 0.4, 220, '#fff', popScale(t, 4.9, 7.8));
  outlined(ctx, '16', W * 0.82, H * 0.62, 220, PAL.q, popScale(t, 7.2, 7.8), 0.06 * Math.sin(t * 7));
}

// ================================================================== EYES move separately
function sceneEyes(ctx, t) {
  const cam = camMoves(t, [380, -160, 2.0], [[T.eyes, 10.9, 380, -170, 2.3, E.linear]]); cam.t = t;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const wob = 0.06 * Math.sin(t * 7);
    shrimp(ctx, 'M3', 380, t, 8.8, 1, 0, { rot: wob });
  });
  // two "camera" viewfinders looking different ways
  const k1 = popScale(t, 8.8, 10.8), k2 = popScale(t, 9.3, 10.8);
  for (const [k, x, y, ang] of [[k1, W * 0.28, H * 0.22, -0.4 + 0.3 * Math.sin(t * 3)], [k2, W * 0.72, H * 0.24, 0.5 + 0.3 * Math.cos(t * 2.4)]]) {
    if (k <= 0) continue;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(ang);
    ctx.fillStyle = '#1D2633'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-110, -60, 170, 120, 16); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, -30); ctx.lineTo(120, -55); ctx.lineTo(120, 55); ctx.lineTo(60, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF3B3B'; ctx.beginPath(); ctx.arc(-80, -32, 12 * (0.6 + 0.4 * Math.sin(t * 8)), 0, TAU); ctx.fill();
    ctx.restore();
  }
  outlined(ctx, '2 CÁMARAS', W / 2, H * 0.38, 120, '#fff', popScale(t, 9.9, 10.8));
}

// ================================================================== GOJO: six eyes
function sceneGojo(ctx, t) {
  const x = lerp(-700, 0, E.outCubic(clamp((t - T.gojo) / 1.0)));
  const cam = camMoves(t, [0, -380, 0.95], [[T.gojo, 12.0, 0, -360, 1.2, E.linear], [12.0, 12.4, 0, -560, 1.7], [12.4, 15.2, 0, -570, 1.78, E.linear], [15.2, 15.6, 0, -380, 1.0]]);
  cam.t = t;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    let key, ts;
    if (t < T.gojo + 1.0) { key = Math.floor(t * 3) % 2 ? 'G4' : 'G5'; ts = Math.floor(t * 3) / 3; }
    else [key, ts] = seq(t, [[T.gojo + 1.0, 'G0'], [12.1, 'G1'], [16.1, 'G0']]);
    gojo(ctx, key, x, t, ts, 1, t < T.gojo + 1.0 ? -Math.abs(Math.sin(t * 3 * Math.PI)) * 8 : 0);
    // energy particles he can "see"
    if (t > 12.9 && t < 15.6) {
      const r = mulberry32(9);
      for (let i = 0; i < 40; i++) { const a = r() * TAU + t * (0.3 + r()), rr = 120 + r() * 380; ctx.fillStyle = `rgba(57,198,255,${0.8 * popScale(t, 12.9, 15.3)})`; ctx.beginPath(); ctx.arc(Math.cos(a) * rr, -560 + Math.sin(a) * rr * 0.7, 6 + r() * 6, 0, TAU); ctx.fill(); }
    }
  });
  outlined(ctx, 'SEIS OJOS', W / 2, H * 0.14, 150, PAL.blue, popScale(t, 12.2, 15.4));
  outlined(ctx, 'VENDA', W / 2, H * 0.14, 170, '#fff', popScale(t, 16.1, 16.6));
}

// ================================================================== PUNCH: 80 km/h
function scenePunch(ctx, t) {
  const cam = camMoves(t, [100, -180, 1.6], [[T.punch, 18.3, 80, -180, 1.75, E.linear], [18.3, 18.5, 40, -180, 2.0], [18.5, 20.6, 40, -180, 2.05, E.linear]]);
  const sh = t > 18.5 && t < 19.0 ? 14 * Math.sin(t * 95) * (1 - prog(t, 18.5, 19.0)) : 0;
  cam.x += sh; cam.t = t;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const cyc = t > 18.5 ? Math.floor((t - 18.5) * 2.5) % 2 : -1;
    const [k, ts] = t < 18.5 ? seq(t, [[T.punch, 'M0'], [17.4, 'M1']]) : [cyc ? 'M1' : 'M2', 18.5 + Math.floor((t - 18.5) * 2.5) / 2.5];
    shrimp(ctx, k, 100, t, ts, 1.2);
  });
  speedLines(ctx, t, t > 18.5 ? 1 : 0);
  outlined(ctx, '80 KM/H', W / 2, H * 0.15, 180, PAL.q, popScale(t, 19.4, 20.4), -0.04);
  outlined(ctx, '¡PUM!', W * 0.3, H * 0.42, 140, PAL.mag, popScale(t, 18.5, 19.2), -0.2);
}

// ================================================================== BUBBLE: cavitation, 4000 °C
function sceneBub(ctx, t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 50, W / 2, H * 0.45, H * 0.7);
  g.addColorStop(0, '#2BA6D9'); g.addColorStop(1, '#062A55'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  bubbles(ctx, t, 0.6);
  // the club hits from the right, a bubble grows and collapses with a flash
  const hit = 21.4, col = 22.7;
  const cx = W * 0.42, cy = H * 0.45;
  const club = t < hit ? lerp(W + 200, cx + 230, E.inCubic(prog(t, 20.8, hit))) : cx + 230 + 30 * Math.exp(-(t - hit) * 6);
  sprite(ctx, IMG.M2, club + 180, cy + 230, 460, {});
  if (t > hit && t < col + 0.4) {
    const r = t < col ? 40 + 260 * E.outCubic(prog(t, hit, col - 0.3)) : 300 * (1 - prog(t, col, col + 0.15));
    if (r > 0) {
      ctx.save(); ctx.strokeStyle = '#E9FBFF'; ctx.lineWidth = 10; ctx.fillStyle = 'rgba(233,251,255,0.18)';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.15, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
  if (t > col && t < col + 0.6) {
    const k = 1 - prog(t, col, col + 0.6);
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 700 * (1 - k * 0.5));
    rg.addColorStop(0, `rgba(255,255,220,${k})`); rg.addColorStop(0.3, `rgba(255,170,60,${0.8 * k})`); rg.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }
  outlined(ctx, 'BURBUJA', W / 2, H * 0.17, 140, '#fff', popScale(t, 22.0, 24.0));
  outlined(ctx, '4.000 °C', W / 2, H * 0.68, 190, PAL.q, popScale(t, 23.2, 24.0), 0.05 * Math.sin(t * 6));
}

// ================================================================== GLASS cracks
function sceneGlass(ctx, t) {
  const cam = { x: 0, y: -600, z: 1.0, t };
  withCam(ctx, cam, () => drawWorld(ctx, cam));
  const k = popScale(t, 24.45, 26.2);
  if (k > 0) { ctx.save(); ctx.translate(W / 2, H * 0.47); ctx.scale(1.1 * k, 1.1 * k); sprite(ctx, IMG.O1, 0, 500, 1000, {}); ctx.restore(); }
  if (t > 24.45 && t < 24.65) { ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - prog(t, 24.45, 24.65))})`; ctx.fillRect(0, 0, W, H); }
  outlined(ctx, '¡CRACK!', W / 2, H * 0.15, 190, PAL.mag, popScale(t, 24.5, 25.9), -0.06);
}

// ================================================================== INF: punch stops on the Infinity
function sceneInf(ctx, t) {
  const cam = camMoves(t, [0, -380, 0.85], [[T.inf, 26.8, 0, -380, 0.9, E.linear], [26.8, 27.1, 60, -420, 1.25], [27.1, 28.8, 60, -420, 1.3, E.linear]]);
  cam.t = t;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const [gk, gts] = seq(t, [[T.inf, 'G0'], [26.6, 'G2']]);
    gojo(ctx, gk, -250, t, gts);
    const mx = t < 27.0 ? lerp(700, 200, E.inCubic(prog(t, 26.2, 27.0))) : 200 + 6 * Math.sin(t * 60) * Math.exp(-(t - 27) * 3);
    shrimp(ctx, t < 26.7 ? 'M1' : 'M2', mx, t, t < 26.7 ? 26.0 : 26.7, 1, -220);
    infinityRings(ctx, 40, -430, t, popScale(t, 26.95, 28.7));
  });
  outlined(ctx, 'INFINITO', W / 2, H * 0.14, 170, PAL.blue, popScale(t, 27.9, 28.7));
  outlined(ctx, '0 CM', W / 2, H * 0.23, 120, '#fff', popScale(t, 27.2, 28.7));
}

// ================================================================== SPAM: hits again and again, never touches
function sceneSpam(ctx, t) {
  const cam = camMoves(t, [0, -380, 0.9], [[T.spam, 31.4, 0, -380, 1.0, E.linear], [31.4, 31.7, 200, -300, 1.4], [31.7, 32.3, 200, -300, 1.45, E.linear]]);
  cam.t = t;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    const [gk, gts] = seq(t, [[T.spam, 'G2'], [30.7, 'G6']]);
    gojo(ctx, gk, -250, t, gts);
    const hits = [29.6, 30.3, 30.8];
    let k = 'M1', ts = T.spam, dx = 0;
    for (const h of hits) if (t >= h - 0.25) { k = t < h ? 'M1' : 'M2'; ts = t < h ? h - 0.25 : h; dx = t < h ? 60 : -20 * Math.exp(-(t - h) * 8); }
    if (t > 31.4) { k = 'M4'; ts = 31.4; dx = 120; }
    shrimp(ctx, k, 200 + dx, t, ts, 1, -220);
    for (const h of hits) infinityRings(ctx, 40, -430, t, popScale(t, h, h + 0.3) * 0.8);
  });
  outlined(ctx, 'x3', W * 0.75, H * 0.2, 160, PAL.q, popScale(t, 30.8, 32.2), 0.1);
  outlined(ctx, 'NUNCA LO TOCA', W / 2, H * 0.13, 110, '#fff', popScale(t, 31.5, 32.2));
}

// ================================================================== END
function sceneEnd(ctx, t) {
  const cam = camMoves(t, [0, -400, 0.85], [[T.end, 33.5, 20, -380, 1.15, E.inOutSine], [33.5, 35.8, 20, -380, 1.2, E.linear]]);
  cam.t = t;
  withCam(ctx, cam, () => {
    drawWorld(ctx, cam);
    gojo(ctx, 'G3', -250, t, 32.6);
    shrimp(ctx, 'M4', 330, t, -9);
  });
  bubbles(ctx, t, 0.6);
  outlined(ctx, '¿QUIÉN', W / 2, H * 0.12, 160, '#fff', popScale(t, 32.4, 35.6), -0.04);
  outlined(ctx, 'GANA?', W / 2, H * 0.21, 190, PAL.mag, popScale(t, 32.6, 35.6), 0.05 * Math.sin(t * 4));
}

// ================================================================== edit: venetian-blind transition
const SCENES = [[0, sceneQ], [T.col, sceneCol], [T.eyes, sceneEyes], [T.gojo, sceneGojo], [T.punch, scenePunch], [T.bub, sceneBub], [T.glass, sceneGlass], [T.inf, sceneInf], [T.spam, sceneSpam], [T.end, sceneEnd]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
const TR = 0.35, SL = 10;

function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), [t0, fn] = SCENES[i];
  if (i > 0 && t < t0 + TR) {
    SCENES[i - 1][1](ctx, t);
    ctx.save(); ctx.beginPath();
    for (let s = 0; s < SL; s++) { const k = E.inOutCubic(clamp((t - t0) / TR * 1.6 - s * 0.06)); const sh = H / SL; ctx.rect(0, s * sh, W, sh * k); }
    ctx.clip(); fn(ctx, t); ctx.restore();
  } else fn(ctx, t);
  captions(ctx, t, WORDS, VO_END);
}

M.film({ fonts: [font(100, 400, 'Display')], images: IMAGES, hits: HITS, samples: 6, draw });
