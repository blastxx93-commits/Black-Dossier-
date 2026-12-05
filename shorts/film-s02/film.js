// Bolt vs Guepardo (ES): 9:16 short, ~49 s, pure function of time. 1 grid unit = 1 second.
// Characters, world and overlays live in chars.js; this file is the edit: scenes, camera, labels, transitions.
import * as M from './lib/motion.js';
import {
  C, P, add, mid, smooth, lerpPose, limb, shadow, runPose, POSE_SET, POSE_STAND, POSE_HEAD,
  drawSprinter, catPose, drawCheetah, spineGlow, drawTrack, drawSavanna, M_PX, LANE_BACK, LANE_FRONT,
  withCam, toScreen, camMoves, outlined, popScale, arrowH, measure, captions,
} from './chars.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const DISPLAY = 'Display';

const WORDS = [["Si",0.0],["Usain",0.2],["Bolt",0.48],["y",0.74],["un",0.94],["guepardo",1.06],["corren",1.4],["cien",1.78],["metros,",2.02],["¿Quién",2.8],["gana?",3.02],["Bolt",3.6],["tiene",3.92],["el",4.26],["récord",4.46],["mundial",4.78],["nueve",5.6],["segundos",5.9],["y",6.24],["cincuenta",6.52],["y",6.96],["ocho",7.06],["centésimas",7.28],["en",8.28],["Berlín",8.46],["en",9.3],["dos",9.42],["mil",9.56],["nueve",9.76],["En",10.46],["su",10.6],["mejor",10.72],["tramo",10.98],["alcanzó",11.36],["casi",11.82],["cuarenta",12.1],["y",12.56],["cinco",12.62],["kilómetros",12.86],["por",13.42],["hora",13.68],["y",14.14],["cubrió",14.38],["toda",14.68],["la",14.94],["carrera",15.1],["en",15.48],["apenas",15.62],["cuarenta",15.9],["y",16.4],["un",16.48],["pasos",16.58],["Ningún",17.32],["ser",17.68],["humano",17.9],["ha",18.18],["corrido",18.36],["más",18.7],["rápido",18.9],["Pero",19.7],["un",19.86],["guepardo",20.02],["no",20.38],["necesita",20.6],["tacos",20.84],["de",21.42],["salida",21.54],["Sus",22.34],["garras",22.44],["no",22.84],["se",23.04],["esconden",23.18],["del",23.52],["todo",23.76],["y",24.38],["se",24.48],["clavan",24.6],["en",24.86],["el",25.04],["suelo",25.16],["como",25.44],["los",25.68],["clavos",25.84],["de",26.26],["una",26.36],["zapatilla",26.5],["Su",27.42],["columna",27.58],["se",28.02],["dobla",28.16],["como",28.44],["un",28.68],["resorte",28.82],["y",29.66],["cada",29.76],["zancada",29.96],["supera",30.44],["los",30.86],["siete",30.98],["metros",31.22],["Su",32.18],["cola",32.36],["funciona",32.56],["como",32.88],["un",33.32],["timón",33.48],["para",33.8],["no",34.02],["perder",34.18],["el",34.46],["equilibrio",34.66],["En",35.48],["dos",35.62],["mil",35.8],["doce",35.98],["una",36.74],["guepardo",36.88],["llamada",37.26],["Sarah",37.7],["corrió",37.96],["cien",38.38],["metros",38.68],["en",38.96],["cinco",39.22],["segundos",39.5],["y",39.94],["noventa",40.14],["y",40.5],["cinco",40.58],["centésimas",40.82],["Cuando",41.94],["ella",42.12],["cruzó",42.4],["la",42.78],["meta,",42.88],["Usain",43.58],["Bolt",43.88],["apenas",44.1],["pasaba",44.46],["la",44.94],["mitad",45.06],["de",45.26],["la",45.46],["pista,",45.56],["a",46.22],["más",46.34],["de",46.48],["cuarenta",46.64],["metros",47.08],["de",47.32],["distancia",47.5]];
const VO_END = 48.25;

// scene starts
const T = { rec: 3.55, top: 17.25, sav: 19.65, claw: 22.3, sav2: 27.35, wipe: 35.12, race: 35.42, go: 37.96, finish: 40.82, pan: 43.58, react: 47.5, end: 49 };

const HITS = [
  [0.2, 'push to Bolt', 'whoosh', { len: 0.35, from: 500, to: 1800 }],
  [1.06, 'whip to cheetah', 'whoosh', { len: 0.3, from: 1800, to: 600, pan: 0.4 }],
  [1.45, 'pull out, arrow', 'whoosh', { len: 0.45, from: 400, to: 1500 }],
  [1.78, '100 m label', 'pop', { pitch: 'A5' }],
  [3.02, 'question mark', 'pop', { pitch: 'D6' }],
  [3.55, 'into Bolt', 'whoosh', { len: 0.3 }],
  [5.6, '9.58 label', 'pop', { pitch: 'A5' }],
  [8.46, 'Berlin 2009', 'pop', { pitch: 'E6' }],
  [10.46, 'tight on legs', 'whoosh', { len: 0.35, from: 2200, to: 600 }],
  [11.36, 'speed lines', 'whoosh', { len: 0.5, from: 300, to: 2400 }],
  [12.1, '45 km/h', 'pop', { pitch: 'D6' }],
  [14.38, 'step counter', 'tick'],
  [16.58, '41 steps', 'bell', { pitch: 'A5' }],
  [17.25, 'push to podium', 'whoosh', { len: 0.3, from: 600, to: 2200 }],
  [17.32, '#1', 'bell', { pitch: 'D6' }],
  [19.65, 'into savanna', 'whoosh', { len: 0.3, from: 2000, to: 500 }],
  [20.84, 'blocks appear', 'pop', { pitch: 'E5' }],
  [21.54, 'blocks crossed', 'thud'],
  [22.3, 'push to paw', 'whoosh', { len: 0.3, from: 600, to: 2200 }],
  [24.6, 'claws dig', 'thud'],
  [25.84, 'shoe slides in', 'whoosh', { len: 0.3, from: 2200, to: 700, pan: 0.4 }],
  [26.5, 'equals', 'pop', { pitch: 'A5' }],
  [27.35, 'back to cheetah', 'whoosh', { len: 0.3, from: 700, to: 2200 }],
  [28.82, 'spring', 'boing', { pitch: 'C5', to: 'C6' }],
  [29.96, 'freeze stride', 'whoosh', { len: 0.35, from: 2400, to: 500 }],
  [30.98, '7 m label', 'pop', { pitch: 'A5' }],
  [32.36, 'to the tail', 'whoosh', { len: 0.35, from: 600, to: 1600 }],
  [33.48, 'rudder', 'pop', { pitch: 'D6' }],
  [35.2, 'wipe down', 'whoosh', { len: 0.35 }],
  [35.62, '2012 label', 'pop', { pitch: 'D6' }],
  [37.7, 'Sarah tag', 'pop', { pitch: 'A5' }],
  [37.96, 'go', 'click'],
  [40.82, 'finish freeze', 'impact'],
  [43.58, 'pan back to Bolt', 'whoosh', { len: 0.45, from: 1800, to: 400, pan: -0.4 }],
  [45.06, 'halfway', 'pop', { pitch: 'E5' }],
  [46.64, '40 m label', 'pop', { pitch: 'D6' }],
  [47.5, 'dumbfounded', 'boing', { pitch: 'G5', to: 'C5' }],
  [47.75, 'interrobang', 'pop', { pitch: 'E6' }],
];

// ================================================================== Q: both on the start line
function sceneQ(ctx, t) {
  const cam = camMoves(t, [380, -180, 0.85], [
    [0.0, 0.2, 350, -200, 0.9, E.linear],
    [0.2, 0.6, 20, -260, 1.35],
    [0.6, 1.0, 0, -250, 1.42, E.linear],
    [1.0, 1.28, 330, -130, 1.45],
    [1.28, 1.45, 350, -130, 1.5, E.linear],
    [1.45, 2.0, 900, -260, 0.6],
    [2.0, 2.7, 960, -270, 0.58, E.linear],
    [2.7, 3.05, 160, -200, 1.05],
    [3.05, 3.6, 160, -210, 1.15, E.linear],
  ]);
  const crouch = smooth(prog(t, 2.7, 3.1));
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam);
    shadow(ctx, -40, LANE_BACK - 12, 90);
    const sp = lerpPose(POSE_STAND, POSE_SET, 0.35 + 0.65 * crouch); sp.lean += Math.sin(t * 5) * 0.03;
    drawSprinter(ctx, -70, LANE_BACK - 15, 0.95, sp);
    shadow(ctx, 260, LANE_FRONT + 78, 150);
    drawCheetah(ctx, 250, LANE_FRONT + 80, 1.0, lerpPose(catPose('stand'), catPose('crouch'), 0.2 + 0.8 * crouch));
    arrowH(ctx, 200, lerp(200, 2000, E.outCubic(prog(t, 1.45, 1.95))), -330, 40, C.red);
  });
  const lab = toScreen(cam, P(1250, -470));
  outlined(ctx, '100 M', lab.x, lab.y, 150, '#fff', popScale(t, 1.78, 2.6));
  outlined(ctx, '?', W / 2, H * 0.2, 300, C.gold, popScale(t, 3.02, 3.5), 0.12 * Math.sin(t * 9));
}

// ================================================================== REC: Bolt's record run
const BOLT_V = 10.4 * M_PX;                    // px/s
const boltRunX = (t) => (t - T.rec) * BOLT_V;
const STRIDE = (100 / 41) * M_PX;              // 41 steps per 100 m
function sceneRec(ctx, t) {
  const tt = t - T.rec, bx = boltRunX(t);
  const c = camMoves(t, [40, -260, 1.35], [
    [T.rec, 5.3, 80, -250, 1.2, E.inOutSine],
    [5.3, 5.8, 160, -260, 1.0],
    [8.1, 8.6, 120, -360, 0.62],
    [8.6, 10.3, 140, -360, 0.66, E.linear],
    [10.3, 10.75, 70, -110, 1.7],
    [10.75, 11.3, 90, -110, 1.78, E.linear],
    [11.3, 11.8, 220, -250, 0.95],
    [14.05, 14.55, -380, -240, 0.7],
    [14.55, 17.3, -300, -250, 0.74, E.linear],
  ]);
  const cam = { x: bx + c.x, y: c.y, z: c.z };
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, false);
    // footprints laid by each step from 14.3 s
    if (t > 14.2) {
      const xs = boltRunX(14.2);
      ctx.fillStyle = 'rgba(90,30,15,0.35)';
      for (let k = 0; xs + k * STRIDE < bx - 40; k++) {
        const fx = xs + k * STRIDE, fy = LANE_BACK - 18 + (k % 2) * 10;
        ctx.beginPath(); ctx.ellipse(fx, fy, 26, 9, 0, 0, TAU); ctx.fill();
      }
    }
    // speed lines
    const sl = prog(t, 11.3, 11.6) * (1 - prog(t, 13.9, 14.2));
    if (sl > 0) speedLines(ctx, t, bx, sl);
    shadow(ctx, bx + 10, LANE_BACK - 12, 95);
    drawSprinter(ctx, bx, LANE_BACK - 15, 1.0, runPose(tt * TAU * 2.14));
  });
  outlined(ctx, '9.58s', W / 2, H * 0.22, 200, '#fff', popScale(t, 5.6, 8.0));
  outlined(ctx, 'BERLÍN', W / 2, H * 0.17, 150, '#fff', popScale(t, 8.46, 10.25));
  outlined(ctx, '2009', W / 2, H * 0.25, 170, C.gold, popScale(t, 9.42, 10.25));
  outlined(ctx, '45 KM/H', W / 2, H * 0.22, 180, C.gold, popScale(t, 12.1, 13.95));
  if (t >= 14.38) {
    const n = Math.round(41 * E.outQuad(prog(Math.floor(t * 30) / 30, 14.38, 16.58)));
    const done = t >= 16.58;
    const sc = popScale(t, 14.38, 17.0) * (done ? 1 + 0.2 * Math.exp(-(t - 16.58) * 8) : 1);
    outlined(ctx, `${n} PASOS`, W / 2, H * 0.22, 170, done ? C.gold : '#fff', sc);
  }
}
function speedLines(ctx, t, cx, a) {
  const r = mulberry32(5);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const yy = -560 + r() * 560, len = 160 + r() * 260, sp = 1600 + r() * 1400;
    const xx = cx + 800 - (((t * sp) + r() * 2200) % 2200);
    ctx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; ctx.lineWidth = 8 + r() * 6;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
  }
  ctx.restore();
}

// ================================================================== TOP: nobody ran faster
const POSE_WIN = { lean: -0.05, legF: [0.12, 0.05], legB: [-0.1, 0.05], armF: [2.75, 0.25], armB: [2.45, 0.35], face: 'happy', headTilt: -0.3 };
function sceneTop(ctx, t) {
  const tt = t - T.top;
  const cam = camMoves(t, [0, -330, 0.95], [[T.top, 19.7, 0, -300, 1.18, E.inOutSine]]);
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, false);
    // podium block
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.roundRect(-170, -150, 340, 180, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.roundRect(-170, -150, 340, 36, [14, 14, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = font(110, 400, DISPLAY); ctx.textAlign = 'center'; ctx.fillText('1', 0, 10);
    const jump = Math.abs(Math.sin(tt * 4.5)) * 26 * (1 - prog(t, 18.9, 19.4));
    shadow(ctx, 0, -150, 80, 0.15);
    const p = lerpPose(POSE_STAND, POSE_WIN, smooth(prog(t, T.top, T.top + 0.3)));
    drawSprinter(ctx, -10, -150 - jump, 1.05, p);
    // gold medal on the chest
    const my = -150 - jump - 300 * 1.05;
    ctx.strokeStyle = '#2E6FD8'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-6, my - 50); ctx.lineTo(16, my + 28); ctx.lineTo(40, my - 48); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, my + 44, 22, 0, TAU); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // confetti from the stands (seeded, falls with time)
    const r = mulberry32(21);
    for (let i = 0; i < 40; i++) {
      const x0 = -520 + r() * 1040, sp = 250 + r() * 260, ph = r() * 6, col = ['#E8312F', '#2E6FD8', '#FFD23F', '#1F8F52', '#FFFFFF'][i % 5];
      const y = -1150 + ((tt * sp + r() * 900) % 1300);
      ctx.save(); ctx.translate(x0 + Math.sin(tt * 3 + ph) * 30, y); ctx.rotate(tt * 4 + ph);
      ctx.fillStyle = col; ctx.fillRect(-9, -5, 18, 10); ctx.restore();
    }
  });
  outlined(ctx, '#1', W / 2, H * 0.17, 230, C.gold, popScale(t, 17.32, 19.4), 0.08 * Math.sin(t * 6));
}

// ================================================================== SAV: the cheetah (blocks, spine, stride, tail)
function catPhase(t) {
  const seg = [[T.sav, 3.2], [27.5, 3.2], [27.75, 0.9], [29.55, 0.9], [29.8, 2.6], [29.98, 0.06], [31.9, 0.06], [32.15, 3.0], [99, 3.0]];
  let ph = 0;
  for (let i = 0; i < seg.length - 1; i++) {
    const [a, ra] = seg[i], [b, rb] = seg[i + 1];
    if (t <= a) break;
    const e = Math.min(t, b);
    ph += (e - a) * (ra + lerp(ra, rb, (e - a) / (b - a))) / 2;
  }
  return ph * TAU + 0.6;
}
function sceneSav(ctx, t) {
  const ph = catPhase(t);
  const scroll = (ph / TAU) * 330;
  const pose = catPose('run', ph);
  if (t > 32.2) pose.tail = 0.9 * Math.sin(t * 6.5);                  // rudder swings
  const tilt = 0.12 * Math.sin((t - 34.66) * 9) * Math.exp(-Math.max(0, t - 34.66) * 3) * (t > 34.66 ? 1 : 0);
  pose.pitch += tilt;
  const cam = camMoves(t, [0, -160, 1.15], [
    [T.sav, 20.7, 0, -170, 1.25, E.outCubic],
    [20.7, 21.1, -160, -170, 1.05],
    [27.35, 27.8, 70, -250, 1.85],
    [29.6, 30.0, 20, -170, 0.86],
    [30.0, 31.9, 10, -170, 0.8, E.linear],
    [32.2, 32.65, -230, -230, 1.45],
    [32.65, 34.4, -210, -230, 1.52, E.linear],
    [34.4, 34.8, 0, -190, 1.1],
    [34.8, 35.5, 0, -190, 1.05, E.linear],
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
    const bk = popScale(t, 20.84, 22.2);
    if (bk > 0) {
      ctx.save(); ctx.translate(-470, 0); ctx.scale(bk, bk);
      ctx.fillStyle = '#9AA3AD'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.rect(-90, -16, 180, 16); ctx.fill(); ctx.stroke();
      for (const bx of [-50, 40]) { ctx.beginPath(); ctx.moveTo(bx, -16); ctx.lineTo(bx + 46, -16); ctx.lineTo(bx + 6, -86); ctx.closePath(); ctx.fillStyle = '#C5CCD3'; ctx.fill(); ctx.stroke(); }
      const xk = E.outBack(prog(t, 21.54, 21.74), 2);
      if (xk > 0) {
        ctx.save(); ctx.translate(0, -50); ctx.scale(xk, xk); ctx.lineCap = 'round';
        for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(-90, -90 * s); ctx.lineTo(90, 90 * s); ctx.strokeStyle = C.ink; ctx.lineWidth = 42; ctx.stroke(); ctx.strokeStyle = C.red; ctx.lineWidth = 28; ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
    }
    // stride measure
    const mk = prog(t, 30.1, 30.7);
    if (mk > 0 && t < 32.2) {
      const fa = -620, fb = 640;
      for (const fx of [fa, fb]) {
        ctx.globalAlpha = clamp((t - 30.05) / 0.15) * (fx === fb ? clamp((t - 30.6) / 0.15) : 1) * (1 - prog(t, 31.95, 32.2));
        ctx.fillStyle = '#A86F24';
        ctx.beginPath(); ctx.ellipse(fx, 22, 22, 10, 0, 0, TAU); ctx.fill();
        for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(fx - 24 + j * 16, 6, 6, 4, 0, 0, TAU); ctx.fill(); }
      }
      ctx.globalAlpha = 1 - prog(t, 31.95, 32.2);
      measure(ctx, fa, fb, 90, E.inOutCubic(mk));
      ctx.globalAlpha = 1;
    }
    shadow(ctx, 10, 8, 170 * (1 - 0.25 * pose.ext));
    drawCheetah(ctx, 0, 0, 1.05, pose);
    spineGlow(ctx, 0, 0, 1.05, pose, smooth(prog(t, 27.6, 27.9)) * (1 - smooth(prog(t, 29.4, 29.7))));
    // rudder arrow around the tail
    const ra = smooth(prog(t, 32.55, 32.85)) * (1 - smooth(prog(t, 34.9, 35.15)));
    if (ra > 0) {
      ctx.save(); ctx.globalAlpha = ra; ctx.translate(-330, -150);
      ctx.lineCap = 'round'; ctx.strokeStyle = C.cyan; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(0, 0, 150, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
      for (const a of [Math.PI * 0.7, Math.PI * 1.3]) {
        const px = Math.cos(a) * 150, py = Math.sin(a) * 150, tg = a > Math.PI ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 30 * tg, py - 10); ctx.moveTo(px, py); ctx.lineTo(px + 4, py + 32 * -tg); ctx.stroke();
      }
      ctx.restore();
    }
  });
  outlined(ctx, '7+ M', toScreen(cam, P(10, 220)).x, toScreen(cam, P(10, 220)).y, 170, '#fff', popScale(t, 30.98, 31.9));
  // ship's wheel = rudder
  const wk = popScale(t, 33.48, 34.95);
  if (wk > 0) { const p = toScreen(cam, P(-330, -470)); shipWheel(ctx, p.x, p.y, 110 * wk, t * 1.5); }
}
function shipWheel(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.22; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.stroke();
    ctx.strokeStyle = '#A0632C'; ctx.lineWidth = r * 0.13; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.3; ctx.stroke(); ctx.strokeStyle = '#C07A38'; ctx.lineWidth = r * 0.18; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, TAU); ctx.fillStyle = '#C07A38'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

// ================================================================== CLAW: paw vs spike shoe
function sceneClaw(ctx, t) {
  const tt = t - T.claw;
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  const z = 1 + 0.06 * tt;
  ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.5);
  const gy = H * 0.6;
  // ground
  const groundDraw = (a) => { ctx.fillStyle = a < 1 ? `rgba(226,169,74,${a})` : C.savGround; ctx.fillRect(-200, gy, W + 400, H); };
  groundDraw(1);
  ctx.fillStyle = '#D79A3D'; ctx.fillRect(-200, gy, W + 400, 12);
  const dig = E.outBack(prog(t, 24.6, 24.8), 1.6);
  // shoe slides in from the right
  const sk = E.outCubic(prog(t, 25.84, 26.2));
  const shoeX = lerp(W + 400, W * 0.73, sk);
  const pawX = lerp(W * 0.5, W * 0.3, E.inOutCubic(prog(t, 25.7, 26.1)));
  const parts = [];
  // --- paw (leg comes from the top)
  const drawPaw = () => {
    ctx.save(); ctx.translate(pawX, gy);
    // claws (behind ground overlay)
    for (let i = 0; i < 4; i++) {
      const cx = -70 + i * 50, depth = lerp(10, 70, dig);
      ctx.beginPath(); ctx.moveTo(cx - 6, -22); ctx.quadraticCurveTo(cx + 22, -10 + depth * 0.3, cx + 14, depth);
      ctx.quadraticCurveTo(cx + 4, depth * 0.45, cx - 14, -16); ctx.closePath();
      ctx.fillStyle = '#3B3B42'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    ctx.restore();
  };
  const drawPawTop = () => {
    ctx.save(); ctx.translate(pawX, gy);
    // leg
    ctx.beginPath(); ctx.moveTo(-70, -700); ctx.lineTo(-60, -150); ctx.quadraticCurveTo(-120, -60, -100, -24); ctx.lineTo(110, -24); ctx.quadraticCurveTo(120, -90, 60, -150); ctx.lineTo(70, -700); ctx.closePath();
    ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.catLine; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.ellipse(-30, -400, 30, 300, 0, 0, TAU); ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fill();
    const r = mulberry32(9);
    for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(-60 + r() * 130, -700 + r() * 560, 8 + r() * 8, 0, TAU); ctx.fillStyle = C.spot; ctx.fill(); }
    ctx.restore();
    // toes
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-68 + i * 50, -34, 30, 26, 0, 0, TAU); ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.catLine; ctx.stroke(); }
    ctx.restore();
  };
  // --- spike shoe
  const drawShoeSpikes = () => {
    if (sk <= 0) return;
    ctx.save(); ctx.translate(shoeX, gy);
    for (let i = 0; i < 5; i++) { const x = -40 + i * 42; ctx.beginPath(); ctx.moveTo(x - 12, -18); ctx.lineTo(x, 46); ctx.lineTo(x + 12, -18); ctx.closePath(); ctx.fillStyle = '#9AA3AD'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.restore();
  };
  const drawShoe = () => {
    if (sk <= 0) return;
    ctx.save(); ctx.translate(shoeX, gy);
    ctx.beginPath(); ctx.moveTo(-170, -24); ctx.lineTo(190, -24); ctx.quadraticCurveTo(250, -40, 200, -90); ctx.quadraticCurveTo(80, -130, 0, -200);
    ctx.quadraticCurveTo(-60, -240, -120, -220); ctx.quadraticCurveTo(-190, -160, -170, -24); ctx.closePath();
    ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = C.red; ctx.fillRect(-200, -48, 460, 26);
    ctx.beginPath(); ctx.moveTo(-130, -70); ctx.quadraticCurveTo(10, -60, 150, -150); ctx.lineWidth = 22; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 26, -190 + i * 18); ctx.lineTo(-20 + i * 26, -175 + i * 18); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); }
    ctx.restore();
  };
  drawPaw(); drawShoeSpikes();
  // ground in front of the buried tips
  ctx.fillStyle = 'rgba(226,169,74,0.85)'; ctx.fillRect(-200, gy + 14, W + 400, H);
  // dust chunks when the claws dig in
  if (t > 24.6) {
    const dk = prog(t, 24.6, 25.3), r = mulberry32(13);
    for (let i = 0; i < 10; i++) {
      const vx = (r() - 0.5) * 380, vy = -260 - r() * 220;
      const x = pawX + vx * dk, y = gy + vy * dk + 900 * dk * dk;
      if (y > gy + 10) continue;
      ctx.beginPath(); ctx.arc(x, y, 10 + r() * 8, 0, TAU); ctx.fillStyle = '#C98A2E'; ctx.fill();
    }
  }
  drawPawTop(); drawShoe();
  ctx.restore();
  outlined(ctx, 'GARRAS', W / 2, H * 0.17, 170, '#fff', popScale(t, 22.44, 25.6));
  const ek = popScale(t, 26.5, 27.5);
  if (ek > 0) outlined(ctx, '=', W / 2 + 10, H * 0.47, 220, C.cyan, ek);
}

// ================================================================== RACE: Sarah vs Bolt
const RACE_DUR = T.finish - T.go;
const raceP = (t) => clamp((t - T.go) / RACE_DUR);
const runEase = (p) => p ** 1.35;
const catX = (t) => (t <= T.go ? 230 : 230 + (100 * M_PX - 230) * runEase(raceP(t)));
function boltX(t) {
  if (t <= T.go) return 0;
  const base = 56 * M_PX * runEase(raceP(t));
  return t < T.react ? base : base + 60 * E.outCubic(prog(t, T.react, T.react + 0.5));
}
const frozen = (t) => t >= T.finish && t < T.react;

function sceneRace(ctx, t) {
  const cx = catX(t), bx = boltX(t);
  let cam;
  if (t < T.go) cam = camMoves(t, [120, -240, 1.25], [[T.race, 37.4, 160, -200, 1.05, E.inOutSine], [37.4, 37.9, 220, -230, 0.9]]);
  else if (t < T.pan) {
    const lead = lerp(-10, 260, E.inOutCubic(prog(t, T.go, T.go + 0.7)));
    cam = { x: cx + lead, y: -230, z: lerp(0.9, 0.7, E.inOutCubic(prog(t, T.go, T.go + 0.8))) };
    if (t >= T.finish) { const k = E.outCubic(prog(t, T.finish, T.pan)); cam = { x: lerp(4060, 4010, k), y: -230, z: 0.7 * (1.15 / 0.7) ** k }; }
  } else {
    const midX = (bx - 190 + 4060) / 2;
    cam = camMoves(t, [4010, -230, 1.15], [[T.pan, 44.1, 2400, -260, 0.75], [44.1, 45.9, 2300, -260, 0.78, E.linear], [45.9, 46.3, midX, -230, 0.5], [46.3, 47.4, midX - 20, -230, 0.52, E.linear], [47.4, 47.9, bx + 20, -230, 1.1], [47.9, 49, bx + 20, -235, 1.2, E.linear]]);
  }
  const catPh = t >= T.go ? (frozen(t) ? RACE_DUR : Math.min(t, T.finish) - T.go) * TAU * 3.4 + 1 : 0;
  const boltPh = (frozen(t) ? RACE_DUR : t - T.go) * TAU * 2.3;
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, true);
    // halfway marker highlight
    const hk = popScale(t, 45.06, 46.2);
    if (hk > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, hk); ctx.fillStyle = C.gold; ctx.fillRect(50 * M_PX - 8, -80, 16, 316); ctx.restore(); }
    let bp;
    if (t < T.go) bp = lerpPose(POSE_STAND, POSE_SET, smooth(prog(t, 37.1, 37.7)));
    else if (t < T.react) bp = lerpPose(POSE_SET, runPose(boltPh), smooth(prog(t, T.go, T.go + 0.25)));
    else bp = lerpPose(runPose(boltPh), POSE_HEAD, smooth(prog(t, T.react, T.react + 0.33)));
    shadow(ctx, bx - 50, LANE_BACK - 12, 100);
    drawSprinter(ctx, bx - 70, LANE_BACK - 15, 1.1, bp);
    let cp;
    if (t < T.go) cp = lerpPose(catPose('stand'), catPose('crouch'), smooth(prog(t, 37.1, 37.7)));
    else cp = lerpPose(catPose('crouch'), catPose('run', catPh), smooth(prog(t, T.go, T.go + 0.2)));
    shadow(ctx, cx + 50, LANE_FRONT + 78, 160);
    drawCheetah(ctx, cx + 40, LANE_FRONT + 80, 1.1, cp);
    ctx.globalAlpha = 1 - prog(t, 47.4, 47.65);
    measure(ctx, bx - 30, 100 * M_PX, -470, E.inOutCubic(prog(t, 46.0, 46.6)));
    ctx.globalAlpha = 1;
  });
  if (frozen(t)) { const f = 1 - prog(t, T.finish, T.finish + 0.25); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${0.7 * f})`; ctx.fillRect(0, 0, W, H); } }
  outlined(ctx, '2012', W / 2, H * 0.22, 230, C.gold, popScale(t, 35.62, 37.0));
  const tag = toScreen(cam, P(cx + 70, LANE_FRONT - 230));
  outlined(ctx, 'SARAH', tag.x, tag.y, 120, '#fff', popScale(t, 37.7, 37.95));
  if (t >= T.go - 0.1 && t < T.pan + 0.3) {
    const shown = 5.95 * clamp((Math.floor(t * 30) / 30 - T.go) / RACE_DUR);
    const done = t >= T.finish;
    const sc = (t < T.go ? E.outBack(prog(t, T.go - 0.1, T.go + 0.1), 2) : 1) * (done ? 1 + 0.25 * E.outBack(prog(t, T.finish, T.finish + 0.25), 3) : 1) * (1 - E.inBack(prog(t, T.pan, T.pan + 0.25), 1.5));
    outlined(ctx, shown.toFixed(2) + 's', W / 2, H * 0.21, 200, done ? C.gold : '#fff', Math.max(0, sc));
  }
  const hl = toScreen(cam, P(50 * M_PX, -560));
  outlined(ctx, 'MITAD', hl.x, hl.y, 130, C.gold, popScale(t, 45.06, 45.95));
  const lab = toScreen(cam, P((bx + 100 * M_PX) / 2, -620));
  outlined(ctx, '40+ M', lab.x, lab.y, 170, '#fff', popScale(t, 46.64, 47.45));
  if (t > 47.75) { const hp = toScreen(cam, P(bx + 190, -600)); outlined(ctx, '?!', hp.x, hp.y, 200, C.gold, E.outBack(prog(t, 47.75, 47.95), 2.5), 0.15 + 0.05 * Math.sin(t * 14)); }
}

// ================================================================== edit: scenes + transitions
const SCENES = [
  [0, sceneQ], [T.rec, sceneRec], [T.top, sceneTop], [T.sav, sceneSav], [T.claw, sceneClaw], [T.sav2, sceneSav], [T.race, sceneRace],
];
// transition into scene i: 'flash' | 'push' | 'wipe', duration
const TRANS = { [T.rec]: ['flash'], [T.top]: ['push', 0.32], [T.sav]: ['flash'], [T.claw]: ['push', 0.32], [T.sav2]: ['push', 0.32], [T.race]: ['wipe', 0.3] };

function sceneAt(t) { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; }

function draw(ctx, u, t) {
  const i = sceneAt(t);
  const [t0, fn] = SCENES[i];
  const tr = TRANS[t0];
  if (tr && tr[0] === 'push' && t < t0 + tr[1] && i > 0) {
    const k = E.inOutCubic(prog(t, t0, t0 + tr[1]));
    ctx.save(); ctx.translate(-W * k, 0); SCENES[i - 1][1](ctx, t); ctx.restore();
    ctx.save(); ctx.translate(W * (1 - k), 0); fn(ctx, t); ctx.restore();
    ctx.fillStyle = C.ink; ctx.fillRect(W * (1 - k) - 6, 0, 12, H);
  } else if (tr && tr[0] === 'wipe' && t < t0 + tr[1] && i > 0) {
    SCENES[i - 1][1](ctx, t);
    const k = E.inOutCubic(prog(t, t0, t0 + tr[1]));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * k); ctx.clip(); fn(ctx, t); ctx.restore();
    ctx.fillStyle = C.ink; ctx.fillRect(0, H * k - 6, W, 12);
  } else fn(ctx, t);
  // the two structural flashes
  for (const tf of [T.rec, T.sav]) {
    if (t > tf - 0.28 && t < tf + 0.3) {
      const k = t < tf ? prog(t, tf - 0.25, tf) : 1 - prog(t, tf, tf + 0.28);
      if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fillRect(0, 0, W, H); }
    }
  }
  captions(ctx, t, WORDS, VO_END);
}

M.film({ fonts: [font(100, 400, DISPLAY)], hits: HITS, samples: 8, draw });
