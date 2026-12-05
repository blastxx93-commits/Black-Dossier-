// Bolt vs Guepardo (ES), illustrated version: Flow illustrations (assets/sprites) animated in code.
// 9:16, 47 s, pure function of time; 1 grid unit = 1 second. Narration: audio/vo.wav (voice 4).
import * as M from './lib/motion.js';
import { C, P, smooth, shadow, drawTrack, drawSavanna, M_PX, LANE_BACK, LANE_FRONT, withCam, toScreen, camMoves, outlined, popScale, arrowH, measure, captions } from './chars.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;

const T = { rec: 3.0, top: 14.25, sav: 16.45, claw: 18.8, sav2: 23.15, race: 30.3, go: 32.72, finish: 35.12, pan: 41.88, react: 45.2, end: 47 };

const HITS = [
  [0.24, 'push to Bolt', 'whoosh', { len: 0.35, from: 500, to: 1800 }],
  [0.98, 'whip to cheetah', 'whoosh', { len: 0.3, from: 1800, to: 600, pan: 0.4 }],
  [1.3, 'pull out, arrow', 'whoosh', { len: 0.45, from: 400, to: 1500 }],
  [1.64, '100 m label', 'pop', { pitch: 'A5' }],
  [2.48, 'question mark', 'pop', { pitch: 'D6' }],
  [3.0, 'into Bolt', 'whoosh', { len: 0.3 }],
  [4.54, '9.58 label', 'pop', { pitch: 'A5' }],
  [6.78, 'Berlin', 'pop', { pitch: 'E6' }],
  [7.42, '2009', 'pop', { pitch: 'A5' }],
  [8.38, 'tight', 'whoosh', { len: 0.35, from: 2200, to: 600 }],
  [9.16, 'speed lines', 'whoosh', { len: 0.5, from: 300, to: 2400 }],
  [9.66, '45 km/h', 'pop', { pitch: 'D6' }],
  [11.56, 'step counter', 'tick'],
  [13.48, '41 steps', 'bell', { pitch: 'A5' }],
  [14.25, 'push to podium', 'whoosh', { len: 0.3, from: 600, to: 2200 }],
  [14.32, '#1', 'bell', { pitch: 'D6' }],
  [16.45, 'into savanna', 'whoosh', { len: 0.3, from: 2000, to: 500 }],
  [17.58, 'blocks appear', 'pop', { pitch: 'E5' }],
  [18.14, 'blocks crossed', 'thud'],
  [18.8, 'push to paw', 'whoosh', { len: 0.3, from: 600, to: 2200 }],
  [20.68, 'claws dig', 'thud'],
  [21.78, 'shoe slides in', 'whoosh', { len: 0.3, from: 2200, to: 700, pan: 0.4 }],
  [22.32, 'equals', 'pop', { pitch: 'A5' }],
  [23.15, 'back to cheetah', 'whoosh', { len: 0.3, from: 700, to: 2200 }],
  [24.38, 'spring', 'boing', { pitch: 'C5', to: 'C6' }],
  [25.26, 'freeze stride', 'whoosh', { len: 0.35, from: 2400, to: 500 }],
  [26.18, '7 m label', 'pop', { pitch: 'A5' }],
  [27.4, 'to the tail', 'whoosh', { len: 0.35, from: 600, to: 1600 }],
  [28.58, 'rudder', 'pop', { pitch: 'D6' }],
  [30.0, 'wipe down', 'whoosh', { len: 0.35 }],
  [30.46, '2012 label', 'pop', { pitch: 'D6' }],
  [32.28, 'Sarah tag', 'pop', { pitch: 'A5' }],
  [32.72, 'go', 'click'],
  [35.12, 'finish freeze', 'impact'],
  [37.84, 'Bolt ~10 s', 'pop', { pitch: 'A5' }],
  [39.5, 'Sarah ~6 s', 'pop', { pitch: 'D6' }],
  [41.88, 'pan back to Bolt', 'whoosh', { len: 0.45, from: 1800, to: 400, pan: -0.4 }],
  [43.12, 'halfway', 'pop', { pitch: 'E5' }],
  [44.44, '40 m label', 'pop', { pitch: 'D6' }],
  [45.2, 'dumbfounded', 'boing', { pitch: 'G5', to: 'C5' }],
  [45.45, 'interrobang', 'pop', { pitch: 'E6' }],
];

// ------------------------------------------------------------------ sprites
const S = (n) => `assets/sprites/${n}.png`;
const IMAGES = {
  bStand: S('A0_base'), bSet: S('A2_agachado'), bRun1: S('A3_correndo1'), bRun2: S('A4_correndo2'), bRun3: S('A5_correndo3'),
  bC1: S('A8_contato_a'), bP1: S('A9_impulso_a'), bF1: S('A10_voo_a'), bC2: S('A12_contato_perto'), bP2: S('A13_impulso_perto'),
  bWin: S('A6_comemorando'), bShock: S('A7_espantado'),
  cStand: S('B0_base'), cCrouch: S('B1_agachado'), cGather: S('B2_galope_encolhido'), cExt: S('B3_galope_esticado'), cMid: S('B4_galope_meio'), cTurn: S('B5_virando'),
  paw: S('C1_pata'), shoe: S('C2_sapatilha'), blocks: S('C3_tacos'), podium: S('C4_podio'),
};
let IMG = {};
const K_BOLT = 0.44, K_CAT = 0.6;    // world px per illustration px (same scale for every pose of a character)

// bottom-centre anchored sprite with optional squash (sy), rotation, alpha
function sprite(ctx, img, x, y, k, { sy = 1, rot = 0, a = 1, ax = 0.5 } = {}) {
  if (!img) return;
  const w = img.width * k, h = img.height * k;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(2 - sy, sy);
  ctx.drawImage(img, -w * ax, -h, w, h); ctx.restore();
}
// full stride: contact -> push -> flight on one side, then the other side (wristband swaps arms)
// side B: near leg on the ground (contact, push); side A: far leg on the ground (contact, push, flight)
const RUN_B = ['bC2', 'bP2', 'bC1', 'bP1', 'bF1'];
const RUN_B_LEAN = [0.14, 0.04, 0.14, 0.02, 0];
const RUN_B_BOB = [6, 0, 6, 0, -26];
const RUN_C = ['cGather', 'cMid', 'cExt', 'cMid'];
// pose name -> image + bob, from a running phase (cycles)
function boltRun(cyc) { const i = Math.floor(((cyc % 1) + 1) % 1 * RUN_B.length); return { img: IMG[RUN_B[i]], bob: RUN_B_BOB[i], rot: RUN_B_LEAN[i] }; }
function catRun(cyc) { const i = Math.floor(((cyc % 1) + 1) % 1 * 4); return { img: IMG[RUN_C[i]], bob: i === 2 ? -40 : i === 0 ? -18 : 0, key: RUN_C[i] }; }
// hop between two poses: a tiny squash so pose swaps read as motion, not a cut
const swapSquash = (t, ts) => 1 - 0.06 * Math.exp(-Math.max(0, t - ts) * 14) * (t >= ts ? 1 : 0);

function drawBolt(ctx, x, y, s, state, t, cyc = 0) {
  let img = IMG.bStand, bob = 0, sy = 1, ts = 0, rot = 0;
  if (state === 'set') { img = IMG.bSet; ts = 2.38; }
  else if (state === 'run') { const r = boltRun(cyc); img = r.img; bob = r.bob; rot = r.rot; }
  else if (state === 'win') { img = IMG.bWin; bob = -Math.abs(Math.sin(t * 4.5)) * 24; ts = T.top; }
  else if (state === 'shock') { img = IMG.bShock; ts = T.react; }
  sy = swapSquash(t, ts) + (state === 'stand' ? 0.008 * Math.sin(t * 3) : 0);
  shadow(ctx, x, y + 2, 110 * s, 0.2);
  sprite(ctx, img, x, y + bob, K_BOLT * s, { sy, rot });
}
function drawCat(ctx, x, y, s, state, t, cyc = 0) {
  let img = IMG.cStand, bob = 0, sy = 1, key = 'cStand';
  if (state === 'crouch') { img = IMG.cCrouch; key = 'cCrouch'; sy = 1 + 0.01 * Math.sin(t * 4); }
  else if (state === 'run') { const r = catRun(cyc); img = r.img; bob = r.bob; key = r.key; }
  else if (state === 'turn') { img = IMG.cTurn; key = 'cTurn'; }
  else if (typeof state === 'string' && IMG[state]) { img = IMG[state]; key = state; }
  shadow(ctx, x, y + 2, 230 * s * (bob < -20 ? 0.7 : 1), 0.2);
  sprite(ctx, img, x, y + bob, K_CAT * s, { sy });
  return { img, key, w: img ? img.width * K_CAT * s : 0, h: img ? img.height * K_CAT * s : 0, y: y + bob };
}


// footstep FX: a dust puff at each foot strike (world x from posAt), plus a camera bump amount
function stepFx(ctx, t, t0, rate, posAt, y, tEnd = 1e9) {
  const steps = (Math.min(t, tEnd) - t0) * rate * 2;      // 2 steps per cycle
  let bump = 0;
  for (let k = Math.max(1, Math.floor(steps) - 3); k <= Math.floor(steps); k++) {
    const ts = t0 + k / (rate * 2), age = t - ts;
    if (age < 0 || age > 0.45) continue;
    bump += Math.exp(-age * 22);
    const x = posAt(ts) - 30, r = mulberry32(k * 7 + 3);
    for (let i = 0; i < 5; i++) {
      const vx = -60 - r() * 160, vy = -30 - r() * 70, p = age / 0.45;
      ctx.beginPath(); ctx.arc(x + vx * p, y + vy * p * (1 - p * 0.5), (10 + r() * 12) * (0.6 + p), 0, TAU);
      ctx.fillStyle = `rgba(250,235,215,${0.75 * (1 - p)})`; ctx.fill();
    }
  }
  return bump;
}

// ================================================================== Q
function sceneQ(ctx, t) {
  const cam = camMoves(t, [380, -200, 0.85], [
    [0.0, 0.24, 350, -220, 0.9, E.linear], [0.24, 0.6, -20, -290, 1.35], [0.6, 0.95, -30, -280, 1.42, E.linear],
    [0.95, 1.25, 330, -150, 1.45], [1.25, 1.35, 350, -150, 1.5, E.linear],
    [1.35, 1.85, 900, -280, 0.6], [1.85, 2.3, 960, -290, 0.58, E.linear],
    [2.3, 2.65, 160, -220, 1.05], [2.65, 3.1, 160, -230, 1.15, E.linear],
  ]);
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam);
    drawBolt(ctx, -60, LANE_BACK - 15, 1, t > 2.38 ? 'set' : 'stand', t);
    drawCat(ctx, 380, LANE_FRONT + 80, 1, t > 2.38 ? 'crouch' : 'cStand', t);
    arrowH(ctx, 200, lerp(200, 2000, E.outCubic(prog(t, 1.3, 1.8))), -360, 40, C.red);
  });
  const lab = toScreen(cam, P(1250, -500));
  outlined(ctx, '100 M', lab.x, lab.y, 150, '#fff', popScale(t, 1.64, 2.3));
  outlined(ctx, '?', W / 2, H * 0.2, 300, C.gold, popScale(t, 2.48, 2.95), 0.12 * Math.sin(t * 9));
}

// ================================================================== REC
const BOLT_V = 10.4 * M_PX;
const boltRunX = (t) => (t - T.rec) * BOLT_V;
const STRIDE = (100 / 41) * M_PX;
function sceneRec(ctx, t) {
  const bx = boltRunX(t);
  const c = camMoves(t, [40, -260, 1.3], [
    [T.rec, 4.3, 80, -250, 1.15, E.inOutSine], [4.3, 4.7, 160, -260, 1.0],
    [6.5, 6.95, 120, -380, 0.62], [6.95, 8.3, 140, -380, 0.66, E.linear],
    [8.3, 8.7, 60, -140, 1.65], [8.7, 9.1, 80, -140, 1.72, E.linear],
    [9.1, 9.5, 220, -260, 0.95],
    [11.3, 11.75, -380, -260, 0.7], [11.75, 14.3, -300, -270, 0.74, E.linear],
  ]);
  const stepPh = ((t - T.rec) * 2.15 * 2) % 1;
  const cam = { x: bx + c.x, y: c.y + 5 * Math.exp(-stepPh * 6) / c.z, z: c.z * (1 + 0.004 * Math.exp(-stepPh * 6)) };
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, false);
    if (t > 11.4) {
      const xs = boltRunX(11.4);
      ctx.fillStyle = 'rgba(90,30,15,0.35)';
      for (let k = 0; xs + k * STRIDE < bx - 60; k++) { const fx = xs + k * STRIDE; ctx.beginPath(); ctx.ellipse(fx, LANE_BACK - 18 + (k % 2) * 10, 26, 9, 0, 0, TAU); ctx.fill(); }
    }
    const sl = prog(t, 9.16, 9.45) * (1 - prog(t, 11.2, 11.5));
    if (sl > 0) speedLines(ctx, t, bx, sl);
    const bump = stepFx(ctx, t, T.rec, 2.15, boltRunX, LANE_BACK - 15);
    ctx.save(); ctx.translate(0, bump * 6);
    drawBolt(ctx, bx, LANE_BACK - 15, 1, 'run', t, (t - T.rec) * 2.15);
    ctx.restore();
  });
  outlined(ctx, '9.58s', W / 2, H * 0.22, 200, '#fff', popScale(t, 4.54, 6.5));
  outlined(ctx, 'BERLÍN', W / 2, H * 0.17, 150, '#fff', popScale(t, 6.78, 8.2));
  outlined(ctx, '2009', W / 2, H * 0.25, 170, C.gold, popScale(t, 7.42, 8.2));
  outlined(ctx, '45 KM/H', W / 2, H * 0.22, 180, C.gold, popScale(t, 9.66, 11.3));
  if (t >= 11.56) {
    const n = Math.round(41 * E.outQuad(prog(Math.floor(t * 30) / 30, 11.56, 13.48)));
    const done = t >= 13.48;
    outlined(ctx, `${n} PASOS`, W / 2, H * 0.22, 170, done ? C.gold : '#fff', popScale(t, 11.56, 14.0) * (done ? 1 + 0.2 * Math.exp(-(t - 13.48) * 8) : 1));
  }
}
function speedLines(ctx, t, cx, a) {
  const r = mulberry32(5);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const yy = -620 + r() * 600, len = 160 + r() * 260, sp = 1600 + r() * 1400;
    const xx = cx + 800 - (((t * sp) + r() * 2200) % 2200);
    ctx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; ctx.lineWidth = 8 + r() * 6;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
  }
  ctx.restore();
}

// ================================================================== TOP
function sceneTop(ctx, t) {
  const tt = t - T.top;
  const cam = camMoves(t, [0, -380, 0.9], [[T.top, 16.6, 0, -350, 1.1, E.inOutSine]]);
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, false);
    sprite(ctx, IMG.podium, 0, 40, 0.75);
    const top = 40 - IMG.podium.height * 0.75 + 0.06 * IMG.podium.height * 0.75;
    drawBolt(ctx, 0, top, 1, 'win', t);
    const r = mulberry32(21);
    for (let i = 0; i < 40; i++) {
      const x0 = -520 + r() * 1040, sp = 250 + r() * 260, ph = r() * 6, col = ['#E8312F', '#2E6FD8', '#FFD23F', '#1F8F52', '#FFFFFF'][i % 5];
      const y = -1250 + ((tt * sp + r() * 900) % 1400);
      ctx.save(); ctx.translate(x0 + Math.sin(tt * 3 + ph) * 30, y); ctx.rotate(tt * 4 + ph); ctx.fillStyle = col; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
    }
  });
  outlined(ctx, '#1', W / 2, H * 0.15, 230, C.gold, popScale(t, 14.32, 16.3), 0.08 * Math.sin(t * 6));
}

// ================================================================== SAV (cheetah)
function catCycles(t) {
  // stride cycles: 3/s normally; slow in the spine beat, held on the extended frame for the stride measure
  const seg = [[T.sav, 3], [23.3, 3], [23.45, 0.6], [24.9, 0.6], [25.1, 3], [99, 3]];
  let c = 0;
  for (let i = 0; i < seg.length - 1; i++) { const [a, ra] = seg[i], [b, rb] = seg[i + 1]; if (t <= a) break; const e = Math.min(t, b); c += (e - a) * (ra + lerp(ra, rb, (e - a) / (b - a))) / 2; }
  return c;
}
function sceneSav(ctx, t) {
  const cyc = catCycles(t);
  const freeze = t >= 25.26 && t < 27.3;          // stride held fully extended
  const spine = t >= 23.3 && t < 25.05;           // spine beat: held on the gathered (arched) frame, pulsing
  const tail = t >= 27.3;
  const scroll = freeze ? catCycles(25.26) * 520 : cyc * 520;
  const cam = camMoves(t, [0, -170, 1.2], [
    [T.sav, 17.4, 0, -180, 1.3, E.outCubic], [17.4, 17.8, -160, -170, 1.05],
    [23.15, 23.6, 40, -230, 1.75], [24.95, 25.35, 20, -180, 0.86], [25.35, 27.3, 10, -180, 0.8, E.linear],
    [27.3, 27.75, -200, -260, 1.4], [27.75, 29.4, -190, -260, 1.45, E.linear], [29.4, 29.8, 0, -200, 1.1], [29.8, 30.6, 0, -200, 1.05, E.linear],
  ]);
  const horizon = (0 - cam.y) * cam.z + H * 0.47 - 40;
  drawSavanna(ctx, scroll, horizon);
  withCam(ctx, cam, () => {
    const x0 = cam.x - W / cam.z, x1 = cam.x + W / cam.z;
    ctx.fillStyle = C.savGround; ctx.fillRect(x0, 0, x1 - x0, 3000);
    ctx.fillStyle = '#D79A3D'; ctx.fillRect(x0, 0, x1 - x0, 12);
    for (let i = -14; i < 30; i++) {
      const gx = i * 260 - (scroll % 260);
      if (gx < x0 - 100 || gx > x1 + 100) continue;
      ctx.strokeStyle = '#C98A2E'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx - 14, 6); ctx.moveTo(gx + 10, 40); ctx.lineTo(gx + 12, 0); ctx.moveTo(gx + 20, 40); ctx.lineTo(gx + 34, 10); ctx.stroke();
    }
    // starting blocks + red X
    const bk = popScale(t, 17.58, 18.75);
    if (bk > 0) {
      ctx.save(); ctx.translate(-520, 10); ctx.scale(bk, bk); sprite(ctx, IMG.blocks, 0, 0, 0.42);
      const xk = E.outBack(prog(t, 18.14, 18.34), 2);
      if (xk > 0) { ctx.save(); ctx.translate(0, -50); ctx.scale(xk, xk); ctx.lineCap = 'round'; for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(-90, -90 * s); ctx.lineTo(90, 90 * s); ctx.strokeStyle = C.ink; ctx.lineWidth = 42; ctx.stroke(); ctx.strokeStyle = C.red; ctx.lineWidth = 28; ctx.stroke(); } ctx.restore(); }
      ctx.restore();
    }
    // stride measure
    const mk = prog(t, 25.4, 26.0);
    if (mk > 0 && t < 27.4) {
      const fa = -620, fb = 640, fade = 1 - prog(t, 27.1, 27.35);
      for (const fx of [fa, fb]) {
        ctx.globalAlpha = clamp((t - 25.35) / 0.15) * (fx === fb ? clamp((t - 25.9) / 0.15) : 1) * fade;
        ctx.fillStyle = '#A86F24'; ctx.beginPath(); ctx.ellipse(fx, 22, 22, 10, 0, 0, TAU); ctx.fill();
        for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(fx - 24 + j * 16, 6, 6, 4, 0, 0, TAU); ctx.fill(); }
      }
      ctx.globalAlpha = fade; measure(ctx, fa, fb, 90, E.inOutCubic(mk)); ctx.globalAlpha = 1;
    }
    let st = 'run';
    if (freeze) st = 'cExt'; else if (spine) st = 'cGather'; else if (tail) st = 'turn';
    const lift = freeze ? -60 : 0;
    const tilt = tail ? 0.1 * Math.sin((t - 27.3) * 5) + (t > 29.62 ? 0.1 * Math.sin((t - 29.62) * 10) * Math.exp(-(t - 29.62) * 3) : 0) : 0;
    ctx.save(); ctx.rotate(tilt * 0.5);
    const d = drawCat(ctx, 0, lift, freeze ? 1.3 : 1.05, st, t, cyc);
    ctx.restore();
    // spine highlight: glowing arc along the arched back, pulsing like a spring
    const sg = smooth(prog(t, 23.4, 23.7)) * (1 - smooth(prog(t, 24.85, 25.1)));
    if (sg > 0 && d.img) {
      const w = d.w, h = d.h, y = d.y, pulse = 1 + 0.06 * Math.sin((t - 23.4) * 10);
      ctx.save(); ctx.globalAlpha = sg; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-w * 0.27, y - h * 0.62); ctx.quadraticCurveTo(-w * 0.02, y - h * 1.1 * pulse, w * 0.27, y - h * 0.86);
      ctx.strokeStyle = 'rgba(56,225,240,0.35)'; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = '#E9FDFF'; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
    }
    // rudder arrows around the tail
    const ra = smooth(prog(t, 27.7, 28.0)) * (1 - smooth(prog(t, 29.8, 30.1)));
    if (ra > 0) {
      ctx.save(); ctx.globalAlpha = ra; ctx.translate(-250, -330); ctx.rotate(0.25 * Math.sin(t * 5)); ctx.lineCap = 'round'; ctx.strokeStyle = C.cyan; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(0, 0, 150, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
      for (const a of [Math.PI * 0.7, Math.PI * 1.3]) { const px = Math.cos(a) * 150, py = Math.sin(a) * 150, tg = a > Math.PI ? 1 : -1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 30 * tg, py - 10); ctx.moveTo(px, py); ctx.lineTo(px + 4, py + 32 * -tg); ctx.stroke(); }
      ctx.restore();
    }
  });
  const lp = toScreen(cam, P(10, 220));
  outlined(ctx, '7+ M', lp.x, lp.y, 170, '#fff', popScale(t, 26.18, 27.2));
  const wk = popScale(t, 28.58, 29.9);
  if (wk > 0) { const p = toScreen(cam, P(-250, -620)); shipWheel(ctx, p.x, p.y, 110 * wk, t * 1.5); }
}
function shipWheel(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.stroke(); ctx.strokeStyle = '#A0632C'; ctx.lineWidth = r * 0.13; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.3; ctx.stroke(); ctx.strokeStyle = '#C07A38'; ctx.lineWidth = r * 0.18; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, TAU); ctx.fillStyle = '#C07A38'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

// ================================================================== CLAW: paw vs spike shoe
function sceneClaw(ctx, t) {
  const tt = t - T.claw;
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  const z = 1 + 0.05 * tt;
  ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.5);
  const gy = H * 0.66;
  const pawX = lerp(W * 0.5, W * 0.3, E.inOutCubic(prog(t, 21.6, 22.0)));
  const pawS = lerp(1.05, 0.8, E.inOutCubic(prog(t, 21.6, 22.0)));
  const hit = t >= 20.68 ? Math.exp(-(t - 20.68) * 9) : 0;
  const drop = t < 20.68 ? -40 * (1 - E.inCubic(prog(t, 20.2, 20.68))) : 0;
  sprite(ctx, IMG.paw, pawX, gy + drop + hit * 6 * Math.sin((t - 20.68) * 60), pawS, { sy: 1 - 0.04 * hit });
  if (t > 20.68) {   // extra dirt kicked up by the claws
    const dk = prog(t, 20.68, 21.3), r = mulberry32(13);
    for (let i = 0; i < 12; i++) {
      const vx = (r() - 0.5) * 520, vy = -300 - r() * 260;
      const x = pawX - 60 + vx * dk, y = gy - 40 + vy * dk + 1200 * dk * dk;
      if (y > gy) continue;
      ctx.beginPath(); ctx.arc(x, y, 8 + r() * 8, 0, TAU); ctx.fillStyle = '#5C3A1E'; ctx.fill();
    }
  }
  const sk = E.outCubic(prog(t, 21.78, 22.15));
  if (sk > 0) sprite(ctx, IMG.shoe, lerp(W + 400, W * 0.73, sk), gy - 40, 0.62);
  ctx.restore();
  outlined(ctx, 'GARRAS', W / 2, H * 0.12, 170, '#fff', popScale(t, 18.96, 21.5));
  const ek = popScale(t, 22.32, 23.1);
  if (ek > 0) outlined(ctx, '=', W * 0.53, H * 0.5, 220, C.cyan, ek);
}

// ================================================================== RACE
const RACE_DUR = T.finish - T.go;
const raceP = (t) => clamp((t - T.go) / RACE_DUR);
const runEase = (p) => p ** 1.35;
const catX = (t) => (t <= T.go ? 230 : 230 + (100 * M_PX - 230) * runEase(raceP(t)));
const boltX = (t) => (t <= T.go ? 0 : 56 * M_PX * runEase(raceP(t)) + (t >= T.react ? 60 * E.outCubic(prog(t, T.react, T.react + 0.5)) : 0));
const frozen = (t) => t >= T.finish && t < T.react;

function sceneRace(ctx, t) {
  const cx = catX(t), bx = boltX(t);
  let cam;
  if (t < T.go) cam = camMoves(t, [120, -260, 1.2], [[T.race, 32.2, 160, -220, 1.0, E.inOutSine], [32.2, 32.65, 220, -250, 0.9]]);
  else if (t < T.pan) {
    const lead = lerp(-10, 260, E.inOutCubic(prog(t, T.go, T.go + 0.7)));
    cam = { x: cx + lead, y: -250, z: lerp(0.9, 0.7, E.inOutCubic(prog(t, T.go, T.go + 0.8))) };
    if (t >= T.finish) { const k = E.outCubic(prog(t, T.finish, 36.0)); cam = { x: lerp(4060, 4040, k), y: lerp(-250, -280, k), z: 0.7 * (1.0 / 0.7) ** k }; }
  } else {
    const midX = (bx - 190 + 4060) / 2;
    cam = camMoves(t, [4040, -280, 1.0], [[T.pan, 42.4, 2400, -280, 0.75], [42.4, 43.6, 2300, -280, 0.78, E.linear], [43.6, 44.0, midX, -260, 0.5], [44.0, 45.1, midX - 20, -260, 0.52, E.linear], [45.1, 45.6, bx + 20, -330, 1.2], [45.6, 47, bx + 20, -335, 1.28, E.linear]]);
  }
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, true);
    const hk = popScale(t, 43.12, 44.0);
    if (hk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, hk); ctx.fillStyle = C.gold; ctx.fillRect(50 * M_PX - 8, -80, 16, 316); ctx.restore(); }
    const bState = t < T.go ? (t > 32.2 ? 'set' : 'stand') : t < T.react ? 'run' : 'shock';
    const bCyc = (frozen(t) ? RACE_DUR : t - T.go) * 2.2;
    if (t >= T.go && t < T.finish) stepFx(ctx, t, T.go, 2.2, (ts) => boltX(ts) - 40, LANE_BACK - 15, T.finish);
    drawBolt(ctx, bx - 40, LANE_BACK - 15, 1.1, bState, t, bCyc);
    const cState = t < T.go ? (t > 32.2 ? 'crouch' : 'cStand') : 'run';
    const cCyc = (frozen(t) ? RACE_DUR : Math.min(t, T.finish) - T.go) * 3.4 + 0.5;
    drawCat(ctx, cx + 60, LANE_FRONT + 80, 1.1, cState, t, cCyc);
    ctx.globalAlpha = 1 - prog(t, 45.1, 45.35);
    measure(ctx, bx - 30, 100 * M_PX, -520, E.inOutCubic(prog(t, 43.7, 44.3)));
    ctx.globalAlpha = 1;
  });
  if (frozen(t)) { const f = 1 - prog(t, T.finish, T.finish + 0.25); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${0.7 * f})`; ctx.fillRect(0, 0, W, H); } }
  outlined(ctx, '2012', W / 2, H * 0.22, 230, C.gold, popScale(t, 30.46, 31.9));
  const tag = toScreen(cam, P(cx + 80, LANE_FRONT - 300));
  outlined(ctx, 'SARAH', tag.x, tag.y, 120, '#fff', popScale(t, 32.28, 32.7));
  if (t >= T.go - 0.1 && t < 37.5) {
    const shown = 5.95 * clamp((Math.floor(t * 30) / 30 - T.go) / RACE_DUR);
    const done = t >= T.finish;
    const sc = (t < T.go ? E.outBack(prog(t, T.go - 0.1, T.go + 0.1), 2) : 1) * (done ? 1 + 0.25 * E.outBack(prog(t, T.finish, T.finish + 0.25), 3) : 1) * (1 - E.inBack(prog(t, 37.4, 37.65), 1.5));
    outlined(ctx, shown.toFixed(2) + 's', W / 2, H * 0.21, 200, done ? C.gold : '#fff', Math.max(0, sc));
  }
  // the comparison card: Bolt ~10 s vs Sarah ~6 s
  const c1 = popScale(t, 37.84, 41.6), c2 = popScale(t, 39.5, 41.6);
  if (c1 > 0) outlined(ctx, 'BOLT ~10s', W / 2, H * 0.16, 150, '#fff', c1);
  if (c2 > 0) outlined(ctx, 'SARAH ~6s', W / 2, H * 0.25, 150, C.gold, c2);
  const hl = toScreen(cam, P(50 * M_PX, -600)); hl.x = clamp(hl.x, W * 0.22, W * 0.78);
  outlined(ctx, 'MITAD', hl.x, hl.y, 130, C.gold, popScale(t, 43.12, 43.95));
  const lab = toScreen(cam, P((bx + 100 * M_PX) / 2, -680));
  outlined(ctx, '40+ M', lab.x, lab.y, 170, '#fff', popScale(t, 44.44, 45.15));
  if (t > 45.45) { const hp = toScreen(cam, P(bx + 200, -560)); outlined(ctx, '?!', hp.x, hp.y, 200, C.gold, E.outBack(prog(t, 45.45, 45.65), 2.5), 0.15 + 0.05 * Math.sin(t * 14)); }
}

// ================================================================== edit
const SCENES = [[0, sceneQ], [T.rec, sceneRec], [T.top, sceneTop], [T.sav, sceneSav], [T.claw, sceneClaw], [T.sav2, sceneSav], [T.race, sceneRace]];
const TRANS = { [T.rec]: ['flash'], [T.top]: ['push', 0.32], [T.sav]: ['flash'], [T.claw]: ['push', 0.32], [T.sav2]: ['push', 0.32], [T.race]: ['wipe', 0.3] };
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
