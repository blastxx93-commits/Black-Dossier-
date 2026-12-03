// Mafia Stills: the approved one-shot scene rebuilt from the six still keyframes only (no AI video).
// Camera moves on stills (log-space zooms, push-throughs, whip pans, crane-up), plus procedural rain,
// smoke, dust in the lamp light and lamp flicker. Audio: the mix of reel-mafia2 (narration + dialogue).
import * as M from './lib/motion.js';

const { W, H, E, clamp, lerp, mulberry32, hash01, noise1, font } = M;
const DISPLAY = 'Display';

// time in seconds everywhere (t), not beats
const ease = (a, b, t, f = E.inOutCubic) => f(clamp((t - a) / (b - a)));
const logz = (a, b, p) => a * Math.pow(b / a, p);

// draw a still filling the frame at zoom s, centred on focal point (fx, fy) in 0..1, rotation rot
function still(ctx, img, s, fx, fy, { rot = 0, alpha = 1, dx = 0 } = {}) {
  if (!img || alpha <= 0) return;
  const k = (W / img.width) * s;                     // image px -> screen px
  const halfW = W / 2 / k / img.width, halfH = H / 2 / k / img.height;
  const pad = 1 + Math.abs(rot) * 1.2;
  const cx = clamp(fx, Math.min(0.5, halfW * pad), Math.max(0.5, 1 - halfW * pad));
  const cy = clamp(fy, Math.min(0.5, halfH * pad), Math.max(0.5, 1 - halfH * pad));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(W / 2 + dx, H / 2);
  ctx.rotate(rot);
  ctx.scale(k, k);
  ctx.drawImage(img, -cx * img.width, -cy * img.height);
  ctx.restore();
}

// ------------------------------------------------------------------ shots
// S1 0.00-3.55  alley: crane down + push toward the lit door, push-through into the room
// S2 3.35-9.10  over the shoulder -> push in to the Don (dissolve-on-move into his medium close-up)
// S3 9.10       whip pan to Enzo, slow push during his line
// S4 14.30      whip pan back to the Don smiling, slow push
// S5 19.60      crane up: zoom-out + rotate into the top-down view, men step in from the dark
function shots(ctx, t, I) {
  // S1
  if (t < 3.75) {
    const p = ease(0, 3.55, t, E.bezier(0.45, 0, 0.85, 0.6));
    const s = logz(1.08, 3.6, p);
    const fx = lerp(0.5, 0.66, p), fy = lerp(0.62, 0.36, p);
    still(ctx, I.k1, s, fx, fy, { rot: lerp(-0.03, 0, p) });
    rain(ctx, t, 1 - ease(2.6, 3.4, t));
  }
  // S2: k2 then k3 (dissolve while pushing)
  if (t >= 3.3 && t < 9.4) {
    const a = ease(3.3, 3.65, t, E.outCubic);                   // push-through fade-in
    const p = ease(3.3, 6.4, t, E.bezier(0.2, 0.6, 0.35, 1));
    still(ctx, I.k2, logz(1.9, 1.0, ease(3.3, 3.9, t, E.outCubic)) * logz(1, 1.55, p), lerp(0.5, 0.64, p), lerp(0.45, 0.42, p), { alpha: a });
    const b = ease(5.6, 6.5, t, E.inOutSine);
    if (b > 0) {
      const q = ease(5.6, 9.4, t, E.outCubic);
      still(ctx, I.k3, logz(1.18, 1.34, q), lerp(0.52, 0.56, q), lerp(0.48, 0.34, q), { alpha: b });
    }
  }
  // whip pans: shot A slides out, shot B slides in, both on screen
  const whip = (t0, dur, dir, drawA, drawB) => {
    const p = ease(t0, t0 + dur, t, E.bezier(0.7, 0, 0.3, 1));
    drawA(-dir * p * W * 1.05);
    drawB(dir * (1 - p) * W * 1.05);
  };
  const S2end = (dx) => still(ctx, I.k3, logz(1.18, 1.34, 1) * 1.0 + 0.001, 0.56, 0.34, { dx });
  const S3 = (dx) => {
    const q = ease(9.1, 14.3, t, E.outSine);
    still(ctx, I.k4, logz(1.06, 1.3, q), lerp(0.46, 0.44, q), lerp(0.36, 0.3, q), { dx, rot: lerp(0.012, 0, q) });
  };
  const S4 = (dx) => {
    const q = ease(14.3, 19.6, t, E.outSine);
    still(ctx, I.k5, logz(1.04, 1.28, q), lerp(0.5, 0.56, q), lerp(0.36, 0.3, q), { dx });
  };
  if (t >= 9.4 && t < 9.75) whip(9.4, 0.35, 1, S2end, S3);
  else if (t >= 9.75 && t < 14.3) S3(0);
  else if (t >= 14.3 && t < 14.65) whip(14.3, 0.35, -1, S3, S4);
  else if (t >= 14.65 && t < 20.4) S4(0);
  // S5: pull up and away, rotate into the top-down
  if (t >= 19.6) {
    const b = ease(19.6, 20.4, t, E.inOutSine);
    if (b < 1) {
      const q = ease(19.6, 20.4, t, E.inCubic);
      still(ctx, I.k5, logz(1.28, 0.92, q), 0.56, lerp(0.3, 0.2, q), { rot: lerp(0, -0.12, q) });
    }
    const q = ease(19.6, 22.6, t, E.bezier(0.3, 0.4, 0.2, 1));
    const sway = 0.006 * Math.sin(t * 2.1) * (1 - ease(22, 24.4, t));
    still(ctx, I.k6, logz(2.3, 1.06, q), lerp(0.5, 0.5, q), lerp(0.35, 0.5, q), { alpha: b, rot: lerp(0.22, 0, q) + sway });
    // the two men drift in from the dark corners
    const m = ease(21.2, 24.4, t, E.outCubic);
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    const g = ctx.createRadialGradient(W / 2, H * 0.42, H * lerp(0.22, 0.32, m), W / 2, H * 0.45, H * 0.75);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, `rgba(20,12,6,${lerp(0.2, 0.7, m)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
}

// ------------------------------------------------------------------ atmosphere
function rain(ctx, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 360; i++) {
    const z = 0.4 + hash01(i, 3) * 0.9;                       // depth: near drops are long and fast
    const x0 = hash01(i, 1) * (W + 300) - 150;
    const sp = 2600 * z;
    const y = ((hash01(i, 2) * (H + 400) + t * sp) % (H + 400)) - 200;
    const len = 60 * z;
    ctx.strokeStyle = `rgba(${i % 5 ? '170,200,210' : '255,210,150'},${0.16 * z * a})`;
    ctx.lineWidth = 1.2 + 1.8 * z;
    ctx.beginPath(); ctx.moveTo(x0 + y * 0.08, y); ctx.lineTo(x0 + (y + len) * 0.08, y + len); ctx.stroke();
  }
  ctx.restore();
}
function smoke(ctx, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 7; i++) {
    const x = W * (0.15 + 0.7 * hash01(i, 7)) + 120 * noise1(t * 0.15 + i * 3, 4);
    const y = H * (0.75 - ((t * 0.018 + hash01(i, 8)) % 1) * 0.8);
    const r = 260 + 200 * hash01(i, 9);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(150,125,105,${0.07 * a})`); g.addColorStop(1, 'rgba(150,125,105,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
}
function dust(ctx, t, a) {
  if (a <= 0) return;
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const x = W * hash01(i, 11) + 40 * Math.sin(t * 0.4 + i);
    const y = (H * hash01(i, 12) - t * 18 * (0.5 + hash01(i, 13))) % H;
    const yy = y < 0 ? y + H : y;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
    ctx.fillStyle = `rgba(255,214,150,${0.35 * tw * a})`;
    ctx.beginPath(); ctx.arc(x, yy, 1.4 + 1.6 * hash01(i, 14), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ captions (same timings as reel-mafia2)
const CAPS = [
  [0.30, 'Palermo, 1957.'], [2.84, 'When Don Calogero'], [3.82, 'called you at midnight,'],
  [4.82, "you didn't ask why."], [6.80, ''],
  [7.16, 'You came alone, Enzo?'], [8.90, ''],
  [12.18, 'Like you asked, Don Calogero.'], [14.03, ''],
  [16.72, 'Good.'], [17.68, 'Nobody will miss you.'], [19.51, ''],
  [21.68, 'Enzo never left that room.'], [99, ''],
];
function caption(ctx, t) {
  let cur = '', t0 = 0;
  for (let i = 0; i < CAPS.length - 1; i++) if (t >= CAPS[i][0] && t < CAPS[i + 1][0]) { cur = CAPS[i][1]; t0 = CAPS[i][0]; }
  if (!cur) return;
  const a = clamp((t - t0) / 0.1);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = font(66, 900, DISPLAY); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.lineWidth = 12; ctx.strokeStyle = '#120A04'; ctx.strokeText(cur, W / 2, H * 0.80 + 24);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#F8D24A'; ctx.fillText(cur, W / 2, H * 0.80 + 24);
  ctx.restore();
}

// ------------------------------------------------------------------ grain
const GRAIN = [];
function buildGrain() {
  for (let n = 0; n < 4; n++) {
    const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960;
    const c = cv.getContext('2d'); const id = c.createImageData(540, 960); const r = mulberry32(50 + n);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    c.putImageData(id, 0, 0); GRAIN.push(cv);
  }
}

const FAST = [[3.1, 3.9], [9.35, 9.8], [14.25, 14.7], [19.5, 20.6]];
M.film({
  fonts: [font(66, 900, DISPLAY)],
  images: {
    k1: 'assets/k1_beco.jpg', k2: 'assets/k2_ombro.jpg', k3: 'assets/k3_don.jpg',
    k4: 'assets/k4_enzo.jpg', k5: 'assets/k5_don_sorriso.jpg', k6: 'assets/k6_topo.jpg',
  },
  samples: (t) => (FAST.some(([a, b]) => t >= a && t <= b) ? 10 : 2),
  shutter: 0.8,
  init() { buildGrain(); },
  draw(ctx, u, t, I) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    shots(ctx, t, I);
    const inside = ease(3.2, 3.8, t);
    smoke(ctx, t, inside);
    dust(ctx, t, inside);
    // lamp flicker inside the room
    const fl = inside * (0.05 + 0.05 * noise1(t * 9, 21)) * (noise1(t * 1.3, 5) > 0.75 ? 2.2 : 1);
    if (fl > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(fl)})`; ctx.fillRect(0, 0, W, H); }
    caption(ctx, t);
  },
  post(ctx, u, t) {
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.1;
    ctx.drawImage(GRAIN[Math.floor(t * 30) % 4], 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.78);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  },
});
