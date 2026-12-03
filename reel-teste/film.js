// Court Test: pure function of time. window.seek(t) paints frame t (see lib/motion.js).
// Camera-language test: dolly-with-subject, pull-back + crane reveal, swoop, zoom-through match cut,
// pull-back reveal with rack focus, push/tilt, whip pan, snap-back, crash zoom.
// Scene A (0-5 s) is a projected 3-D corridor (billboard sprites). Scene B (5-10 s) is a 2.5-D
// throne room: flat layers at depths, one camera, so every move gets real parallax.
import * as M from './lib/motion.js';

const { W, H, E, clamp, lerp, mulberry32, ring, font } = M;

const C = {
  ink: '#17121e', robe: '#e9586b', robeD: '#bf3b56', gold: '#f5c745', goldD: '#cf8f24',
  skin: '#f7bcaa', skinD: '#e3907e', lips: '#d63446', blush: '#f2857e', hair: '#141019',
  lav: '#8a8dd3', lavM: '#6466ad', lavD: '#43428a', lavDD: '#2b2a5e', navy: '#262850', navyL: '#3d4080',
  red: '#d9443a', redD: '#a62f2d', redL: '#f06a4f', coral: '#f47c5f', green: '#a3cea4', greenD: '#71a17c',
  white: '#f2eee6', beard: '#e9e4df', cap: '#f8d24a', blueA: '#5b63c9', blueAD: '#2c2f73',
};
const DISPLAY = 'Display';

// [beat, label, sfx, opts]  (120 bpm: beat = 2 * seconds)
const HITS = [
  [3.4, 'pull back + crane', 'whoosh', { len: 0.6, from: 2400, to: 500 }],
  [7.0, 'swoop down', 'whoosh', { len: 0.5, from: 500, to: 2200 }],
  [8.2, 'push accelerates', 'riser', { len: 1.2 }],
  [10, 'match cut to servant', 'impact'],
  [13.0, 'push up to emperor', 'whoosh', { len: 0.45, from: 700, to: 2600 }],
  [14.8, 'whip pan to general', 'whoosh', { len: 0.35, from: 2600, to: 900, pan: -0.4 }],
  [15.7, 'finger thrust', 'thud', { pitch: 'C2' }],
  [17.2, 'snap back', 'whoosh', { len: 0.3, from: 2000, to: 600 }],
  [17.8, 'crash zoom', 'impact'],
];

const CAPS = [
  [0.0, 'No army'], [0.8, 'could break him,'], [1.9, 'so they sent'], [2.9, 'a gift.'],
  [3.8, 'One wrong word'], [4.5, 'and she dies.'], [5.05, 'Her own king'], [5.8, 'now served'],
  [6.5, 'the Conqueror.'], [7.75, 'Kill him now!'], [8.95, "He didn't."], [10.5, ''],
];

// ------------------------------------------------------------------ drawing kit
let PX = 1, REF = 1;      // screen px per local unit, and the scale at which lines are "normal"
const ink = (ctx, w = 1) => { ctx.lineWidth = (w * 5.2 * Math.pow(Math.max(PX / REF, 0.05), 0.42)) / PX; };
function smooth(ctx, pts, closed = true) {
  const n = pts.length;
  if (!closed) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
    return;
  }
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = m(pts[n - 1], pts[0]);
  ctx.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
  ctx.closePath();
}
function poly(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function fs(ctx, color, w = 1) {
  if (color) { ctx.fillStyle = color; ctx.fill(); }
  if (w > 0) { ink(ctx, w); ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function shape(ctx, pts, color, w = 1, sm = true) { ctx.beginPath(); sm ? smooth(ctx, pts) : poly(ctx, pts); fs(ctx, color, w); }
function line(ctx, pts, w = 1, color = C.ink, sm = true) {
  ctx.beginPath(); sm ? smooth(ctx, pts, false) : poly(ctx, pts);
  ink(ctx, w); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
function ell(ctx, x, y, rx, ry, color, w = 1, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); fs(ctx, color, w); }
const mir = (pts) => pts.map(([x, y]) => [-x, y]);
const ease = (a, b, t, e = E.inOutCubic) => e(clamp((t - a) / (b - a)));

// ------------------------------------------------------------------ the consort (cm, feet at 0)
function drawWoman(ctx, ph) {
  const s = Math.sin(ph * Math.PI * 2), bob = Math.abs(Math.cos(ph * Math.PI * 2)) * 1.2;
  const hs = s * 3;
  ctx.save();
  ctx.translate(0, -bob);
  // train on the floor
  ell(ctx, -hs * 0.5, 4, 46, 11, C.robe, 1);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; line(ctx, [[-hs * 0.5 + Math.cos(a) * 30, 4 + Math.sin(a) * 6], [-hs * 0.5 + Math.cos(a) * 40, 6 + Math.sin(a) * 4]], 0.7, C.gold); }
  // hair behind
  shape(ctx, [[-14, -172], [14, -172], [23, -152], [26, -112], [25 + s, -70], [10, -66], [-10, -66], [-25 + s, -70], [-26, -112], [-23, -152]], C.hair, 1);
  // leg in the slit (front leg)
  const lg = 3 + s * 2.5;
  shape(ctx, [[2, -64], [8.5, -64], [9 + lg, -6], [4 + lg, -5]], C.skin, 0.9, false);
  ell(ctx, 6.5 + lg, -3, 4.5, 2.2, C.gold, 0.8);
  // robe
  const R = [[-8, -144], [8, -144], [20, -139], [17.5, -116], [14, -101], [17, -62], [8.5, -60], [10 + lg, -4], [27 + hs, -3], [0, 0], [-27 + hs, -3], [-18, -60], [-14, -101], [-17.5, -116], [-20, -139]];
  shape(ctx, R, C.robe, 1, false);
  // robe pattern (gold phoenix scrolls), seeded
  const rnd = mulberry32(11);
  ctx.save(); ctx.beginPath(); poly(ctx, R); ctx.clip();
  for (let i = 0; i < 26; i++) {
    const x = -22 + rnd() * 44, y = -135 + rnd() * 132, r = 2 + rnd() * 3.5, a = rnd() * 6;
    ctx.beginPath(); ctx.arc(x, y, r, a, a + 4.2); ink(ctx, 0.9); ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + r * 0.6, y, r * 0.45, a + 2, a + 6); ctx.stroke();
  }
  // fold shadows
  line(ctx, [[-6, -95], [-9, -50], [-12 + hs * 0.5, -6]], 0.6, C.robeD);
  line(ctx, [[12, -90], [15, -40]], 0.6, C.robeD);
  ctx.restore();
  // sleeves + hands
  for (const side of [-1, 1]) {
    const sw = -side * s * 3;
    const sl = [[19, -139], [27, -122], [31 + sw * 0.3, -88], [29 + sw, -73], [19 + sw, -74], [15, -100]].map(([x, y]) => [x * side, y]);
    shape(ctx, sl, C.robe, 1);
    line(ctx, [[side * (28 + sw), -80], [side * (20 + sw), -80]], 1.6, C.gold);
    ell(ctx, side * (24 + sw), -70, 3.2, 4.3, C.skin, 0.8);
    for (let i = 0; i < 3; i++) line(ctx, [[side * (22 + i * 2), -128 + i * 14], [side * (26 + i * 1.2), -118 + i * 14]], 0.7, C.gold);
  }
  // sash + bow
  shape(ctx, [[-14.5, -113], [14.5, -113], [14, -99], [-14, -99]], C.gold, 1, false);
  line(ctx, [[-14, -106], [14, -106]], 0.5, C.goldD, false);
  const ts = s * 2;
  shape(ctx, [[-2, -104], [-6 + ts, -80], [-3 + ts, -66], [0, -82], [2, -104]], C.gold, 0.9, false);
  shape(ctx, [[1, -104], [5 + ts, -84], [7 + ts, -72], [3, -86], [-1, -104]], C.gold, 0.9, false);
  shape(ctx, [[-7, -110], [-1, -106], [-7, -100], [-9, -105]], C.gold, 0.9);
  shape(ctx, [[7, -110], [1, -106], [7, -100], [9, -105]], C.gold, 0.9);
  ell(ctx, 0, -105.5, 2.6, 3, C.gold, 0.9);
  // neckline
  shape(ctx, [[-7, -144], [0, -117], [7, -144]], C.skin, 0, false);
  line(ctx, [[-8.5, -144], [-0.5, -114]], 1.8, C.gold, false);
  line(ctx, [[8.5, -144], [0.5, -114]], 1.8, C.gold, false);
  line(ctx, [[-6.5, -144], [0, -119], [6.5, -144]], 0.7, C.ink, false);
  // neck
  shape(ctx, [[-3.6, -152], [3.6, -152], [3.8, -143], [-3.8, -143]], C.skin, 0.8, false);
  line(ctx, [[-3, -146], [0, -144.5], [3, -146]], 0.4, C.skinD);
  drawWomanHead(ctx);
  // front locks over the shoulders
  for (const side of [-1, 1]) shape(ctx, [[side * 9, -163], [side * 11.5, -150], [side * 14, -125], [side * (12 + s), -96], [side * 9.5, -122], [side * 8.6, -148]], C.hair, 0.9);
  ctx.restore();
}
function drawWomanHead(ctx) {
  shape(ctx, [[-9.5, -161], [-9, -152], [-6, -146.5], [0, -144], [6, -146.5], [9, -152], [9.5, -161], [8, -167], [0, -169], [-8, -167]], C.skin, 1);
  // blush, mole
  ctx.save(); ctx.globalAlpha = 0.55;
  ell(ctx, -5.6, -153.2, 2.3, 1.5, C.blush, 0); ell(ctx, 5.6, -153.2, 2.3, 1.5, C.blush, 0);
  ctx.restore();
  ell(ctx, 6.6, -151.2, 0.28, 0.28, C.ink, 0);
  // eyes
  for (const sd of [-1, 1]) {
    const x = sd * 3.9, y = -158.3;
    ctx.beginPath(); ctx.moveTo(x - 2.6 * sd, y + 0.2); ctx.quadraticCurveTo(x, y - 1.9, x + 2.7 * sd, y - 0.5); ctx.quadraticCurveTo(x, y + 1.6, x - 2.6 * sd, y + 0.2);
    fs(ctx, C.white, 0);
    ell(ctx, x + 0.15 * sd, y - 0.15, 1.15, 1.25, C.ink, 0);
    ell(ctx, x + 0.5 * sd, y - 0.6, 0.32, 0.32, C.white, 0);
    line(ctx, [[x - 2.8 * sd, y + 0.1], [x, y - 2.0], [x + 3.0 * sd, y - 0.7], [x + 3.6 * sd, y - 1.3]], 1.5);
    line(ctx, [[x - 1.8 * sd, y + 1.5], [x + 1.6 * sd, y + 1.2]], 0.35);
    for (let i = 0; i < 3; i++) line(ctx, [[x + (-1 + i) * sd, y + 1.45], [x + (-1.1 + i) * sd, y + 2.1]], 0.3);
    line(ctx, [[x - 2.3 * sd, y - 3.4], [x + 0.2 * sd, y - 4.2], [x + 2.6 * sd, y - 3.8]], 0.55);
  }
  // nose, lips
  line(ctx, [[0.4, -156.4], [0.9, -153.2], [-0.4, -152.9]], 0.4);
  ctx.beginPath(); ctx.moveTo(-2.7, -149.9); ctx.quadraticCurveTo(-1.2, -151.6, 0, -150.7); ctx.quadraticCurveTo(1.2, -151.6, 2.7, -149.9);
  ctx.quadraticCurveTo(0, -147.4, -2.7, -149.9); fs(ctx, C.lips, 0.5);
  line(ctx, [[-2.6, -149.9], [0, -149.6], [2.6, -149.9]], 0.45);
  // hair: crown + straight fringe
  shape(ctx, [[-10.8, -154], [-11.2, -167], [-6, -174], [0, -175.6], [6, -174], [11.2, -167], [10.8, -154], [9.3, -159], [8.6, -163.3], [3, -163.6], [0, -163.2], [-3, -163.6], [-8.6, -163.3], [-9.3, -159]], C.hair, 1);
  line(ctx, [[-4, -172], [-6, -166]], 0.4, '#4d4a7a'); line(ctx, [[3, -173], [5, -166.5]], 0.4, '#4d4a7a');
  // earrings
  for (const sd of [-1, 1]) { line(ctx, [[sd * 9.6, -155], [sd * 9.7, -149]], 0.9, C.gold); ell(ctx, sd * 9.7, -148.6, 0.6, 1, C.gold, 0.4); }
}

// ------------------------------------------------------------------ guard (cm, feet at 0)
function drawSoldier(ctx, seed, glow) {
  const r = mulberry32(seed), lean = (r() - 0.5) * 3;
  ell(ctx, 0, 2, 26, 6, 'rgba(20,16,40,0.35)', 0);
  shape(ctx, [[-13, -62], [13, -62], [14, -4], [4, -4], [2, -40], [-2, -40], [-4, -4], [-14, -4]], C.navy, 1, false);
  ell(ctx, -9, -3, 7, 4, C.ink, 0); ell(ctx, 9, -3, 7, 4, C.ink, 0);
  const T = [[-24, -141], [24, -141], [23, -60], [-23, -60]];
  shape(ctx, T, C.navy, 1, false);
  ctx.save(); ctx.beginPath(); poly(ctx, T); ctx.clip();
  for (let y = -134; y < -60; y += 7) line(ctx, [[-24, y], [24, y]], 0.5, C.navyL, false);
  for (let x = -20; x < 24; x += 6) line(ctx, [[x, -141], [x, -60]], 0.35, '#1a1b3c', false);
  ctx.restore();
  ell(ctx, -24, -134, 11, 8, C.navyL, 1); ell(ctx, 24, -134, 11, 8, C.navyL, 1);
  ell(ctx, lean * 0.2, -152, 9, 10.5, '#d98f80', 1);
  line(ctx, [[-4, -152], [-1.5, -153]], 0.7); line(ctx, [[1.5, -153], [4, -152]], 0.7);
  shape(ctx, [[-13, -150], [-12, -167], [-6, -176], [0, -178], [6, -176], [12, -167], [13, -150], [8, -156], [-8, -156]], C.navy, 1);
  ell(ctx, 0, -181, 3.2, 3.6, C.red, 0.8);
  // spear (right hand)
  ctx.save(); ctx.translate(31, 0);
  line(ctx, [[0, 0], [0, -262]], 1.4, '#5a3a2a', false);
  shape(ctx, [[-5, -258], [5, -258], [3, -250], [-3, -250]], C.red, 0.7, false);
  if (glow) {
    const g = ctx.createRadialGradient(0, -282, 0, 0, -282, 40);
    g.addColorStop(0, 'rgba(255,214,110,0.75)'); g.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = g; ctx.fillRect(-40, -322, 80, 80);
  }
  shape(ctx, [[0, -305], [7, -286], [4, -266], [0, -262], [-4, -266], [-7, -286]], C.gold, 0.9, false);
  shape(ctx, [[-11, -272], [-4, -268], [-4, -264], [-10, -266]], C.gold, 0.6, false);
  shape(ctx, [[11, -272], [4, -268], [4, -264], [10, -266]], C.gold, 0.6, false);
  ctx.restore();
  ell(ctx, 28, -95, 5, 5.5, '#d98f80', 0.8);
  // shield
  shape(ctx, [[-21, -112], [21, -112], [21, -30], [-21, -30]], C.red, 1.1, false);
  shape(ctx, [[-15, -105], [15, -105], [15, -37], [-15, -37]], C.redD, 0.6, false);
  line(ctx, [[-15, -71], [15, -71]], 0.5, C.redL, false);
}

// ------------------------------------------------------------------ palace far wall (metres)
function drawPalace(ctx) {
  const L = C.lavM, D = C.lavD;
  shape(ctx, [[-22, 0], [22, 0], [20, -3], [-20, -3]], L, 1, false);
  shape(ctx, [[-17, -3], [17, -3], [17, -11], [-17, -11]], C.lav, 1, false);
  for (let x = -15; x <= 15; x += 3) shape(ctx, [[x - 0.5, -3], [x + 0.5, -3], [x + 0.5, -11], [x - 0.5, -11]], D, 0.7, false);
  for (let x = -13.5; x <= 13.5; x += 3) for (let y = -10; y < -4; y += 1.5) line(ctx, [[x - 0.9, y], [x + 0.9, y]], 0.4, L, false);
  shape(ctx, [[-23, -11], [23, -11], [19, -14.5], [-19, -14.5]], D, 1, false);
  shape(ctx, [[-24, -11], [-21, -12.2], [-23.5, -10.6]], D, 0.7, false); shape(ctx, [[24, -11], [21, -12.2], [23.5, -10.6]], D, 0.7, false);
  shape(ctx, [[-14, -14.5], [14, -14.5], [14, -16.5], [-14, -16.5]], C.lav, 1, false);
  shape(ctx, [[-17, -16.5], [17, -16.5], [11, -20.5], [-11, -20.5]], D, 1, false);
  shape(ctx, [[-11.5, -20.5], [11.5, -20.5], [11.5, -21.3], [-11.5, -21.3]], L, 0.7, false);
  for (let x = -16; x < 16; x += 1.2) line(ctx, [[x, -11.2], [x * 0.84, -14.3]], 0.35, C.lavDD, false);
}

// ------------------------------------------------------------------ scene A: corridor (3-D)
const zWoman = (t) => 17.5 - 1.15 * t;
// camera keys: [t, dist in front of her, cam height, look-at height, focal px, x]
const CAMA = [
  [0.0, 3.2, 1.32, 1.18, 4300, 0.0],
  [1.75, 3.2, 1.34, 1.2, 4300, 0.0],
  [2.35, 7.2, 6.2, 0.7, 1500, 1.1],
  [3.5, 6.6, 5.6, 0.75, 1550, -0.5],
  [4.0, 1.35, 1.5, 1.33, 2300, 0.0],
  [4.4, 1.0, 1.55, 1.42, 2300, 0.0],
  [5.0, 0.2, 1.585, 1.585, 2300, 0.0],
];
const SEG_EASE = [E.inOutSine, E.bezier(0.75, 0, 0.2, 1), E.inOutSine, E.bezier(0.6, 0, 0.15, 1), E.inOutSine, E.inCubic];
function camA(t) {
  let i = 0;
  while (i < CAMA.length - 2 && t > CAMA[i + 1][0]) i++;
  const a = CAMA[i], b = CAMA[i + 1];
  const p = SEG_EASE[i](clamp((t - a[0]) / (b[0] - a[0])));
  const lg = (x, y) => Math.exp(lerp(Math.log(x), Math.log(y), p));
  return { dist: lg(a[1], b[1]), y: lerp(a[2], b[2], p), ty: lerp(a[3], b[3], p), f: lg(a[4], b[4]), x: lerp(a[5], b[5], p) };
}
const SOLDIERS = (() => {
  const out = [];
  let k = 1;
  for (const X of [-1.6, 1.6, -2.6, 2.6]) for (let Z = 2; Z < 40; Z += 1.7) out.push({ X: X + (X > 0 ? 0 : 0), Z: Z + (Math.abs(X) > 2 ? 0.85 : 0), seed: k++ });
  for (let X = -4.2; X <= 4.2; X += 0.95) for (const Z of [41, 42.4]) out.push({ X, Z, seed: k++ });
  return out;
})();

function corridor(ctx, t) {
  const c = camA(t), zw = zWoman(t);
  const cz = zw - c.dist, cx = c.x, cy = c.y;
  const pitch = Math.atan2(cy - c.ty, c.dist);
  const cp = Math.cos(pitch), sp = Math.sin(pitch), f = c.f;
  const proj = (X, Y, Z) => {
    const dx = X - cx, dy = Y - cy, dz = Z - cz;
    const zc = dz * cp - dy * sp, yc = dy * cp + dz * sp;
    return [W / 2 + (f * dx) / zc, H / 2 - (f * yc) / zc, zc];
  };
  // sky / haze
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2d2b62'); g.addColorStop(1, '#5d5aa6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  const items = [];
  const NEAR = 0.15;
  // floor strips
  for (let z0 = Math.floor(cz); z0 < 60; z0 += 3) {
    items.push({ zc: proj(0, 0, z0 + 3)[2], draw: () => {
      const za = Math.max(z0, cz + 0.05), zb = z0 + 3;
      const q = [proj(-14, 0, za), proj(14, 0, za), proj(14, 0, zb), proj(-14, 0, zb)];
      if (q.some((p) => p[2] < NEAR)) return;
      ctx.beginPath(); poly(ctx, q); ctx.fillStyle = '#3c3a7b'; ctx.fill();
      ctx.save(); ctx.clip();
      // lit diagonal bands
      for (let b = -12; b < 60; b += 4.6) {
        const P = [proj(-14, 0, b), proj(14, 0, b + 9), proj(14, 0, b + 11.4), proj(-14, 0, b + 2.4)];
        if (P.some((p) => p[2] < NEAR)) continue;
        ctx.beginPath(); poly(ctx, P); ctx.fillStyle = C.coral; ctx.fill();
      }
      // tile joints
      ctx.strokeStyle = 'rgba(30,25,70,0.35)'; ctx.lineWidth = 1.5;
      for (let x = -14; x <= 14; x += 1.4) { const a = proj(x, 0, za), b2 = proj(x, 0, zb); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke(); }
      ctx.restore();
    } });
  }
  // sprite: feet at (X,0,Z), drawn in local units with `unit` metres per unit, height h units
  const sprite = (X, Z, h, unit, fn, extra = 0) => {
    const ft = proj(X, 0, Z), hd = proj(X, h * unit, Z);
    if (ft[2] < NEAR) return;
    items.push({ zc: ft[2] - extra, draw: () => {
      const k = (f / ft[2]) * unit;
      const sy = (ft[1] - hd[1]) / h;
      if (ft[0] < -400 * k * 0.01 - 600 || ft[0] > W + 600) return;
      ctx.save(); ctx.translate(ft[0], ft[1]); ctx.scale(k, sy);
      PX = Math.sqrt(k * Math.abs(sy)); fn(k, ft[2]); ctx.restore();
    } });
  };
  sprite(0, 50, 22, 1, () => { REF = 6; drawPalace(ctx); });
  for (const X of [-5.2, 5.2]) for (let Z = 2; Z < 48; Z += 5.5) {
    const ft = proj(X, 0, Z), tp = proj(X, 16, Z);
    if (ft[2] < NEAR) continue;
    items.push({ zc: ft[2], draw: () => {
      const w = (f * 0.42) / ft[2];
      ctx.beginPath(); poly(ctx, [[ft[0] - w, ft[1]], [ft[0] + w, ft[1]], [tp[0] + w, tp[1]], [tp[0] - w, tp[1]]]);
      ctx.fillStyle = C.red; ctx.fill();
      ctx.beginPath(); poly(ctx, [[ft[0] + w * 0.35, ft[1]], [ft[0] + w, ft[1]], [tp[0] + w, tp[1]], [tp[0] + w * 0.35, tp[1]]]);
      ctx.fillStyle = C.redD; ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, w * 0.06); ctx.strokeRect(0, 0, 0, 0);
      ctx.beginPath(); poly(ctx, [[ft[0] - w, ft[1]], [ft[0] + w, ft[1]], [tp[0] + w, tp[1]], [tp[0] - w, tp[1]]]); ctx.stroke();
    } });
  }
  const glow = t > 3.55;
  for (const s of SOLDIERS) sprite(s.X, s.Z, 180, 0.01, () => { REF = 3; drawSoldier(ctx, s.seed, glow); });
  sprite(0, zw, 176, 0.01, () => { REF = 7; drawWoman(ctx, t * 0.95); }, 0.01);

  // volumetric shafts from upper left (screen blend), sorted with everything else
  for (let b = -12; b < 48; b += 4.6) {
    const P = [proj(-9, 18, b - 6), proj(-9, 18, b - 4), proj(14, 0, b + 11.4), proj(-14, 0, b + 2.4)];
    if (P.some((p) => p[2] < NEAR)) continue;
    items.push({ zc: proj(0, 4, b + 2)[2], draw: () => {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const gg = ctx.createLinearGradient(P[0][0], P[0][1], P[2][0], P[2][1]);
      gg.addColorStop(0, 'rgba(255,120,95,0.26)'); gg.addColorStop(1, 'rgba(255,120,95,0.02)');
      ctx.beginPath(); poly(ctx, P); ctx.fillStyle = gg; ctx.fill(); ctx.restore();
    } });
  }
  items.sort((a, b) => b.zc - a.zc);
  const fogAt = [34, 26, 19, 13, 8];
  let fi = 0;
  for (const it of items) {
    while (fi < fogAt.length && it.zc < fogAt[fi]) { ctx.fillStyle = 'rgba(150,130,200,0.12)'; ctx.fillRect(0, 0, W, H); fi++; }
    it.draw();
  }
}

// ------------------------------------------------------------------ scene B: throne room (2.5-D)
// Base composition is the wide shot in 1080x1920 px. Layer at depth d, camera pushed in by c:
// scale s = d / (d - c); screen = centre + (p - cam) * s.
const D = { wall: 3.4, dais: 2.35, gen: 2.2, emp: 2.2, serv: 1.0 };
const FACE = { serv: [540, 1290], emp: [540, 548], gen: [176, 340] };
// camera keys: [t, c, cx, cy]
const ccFor = (d, s) => d - d / s;
const CAMB = [
  [5.0, ccFor(D.serv, 4.6), FACE.serv[0], FACE.serv[1] + 20, null],
  [6.45, 0.0, 540, 960, E.bezier(0.1, 0.7, 0.2, 1)],
  [6.85, ccFor(D.emp, 4.6), FACE.emp[0], FACE.emp[1] + 20, E.bezier(0.7, 0, 0.25, 1)],
  [7.4, ccFor(D.emp, 4.9), FACE.emp[0], FACE.emp[1] + 20, E.inOutSine],
  [7.72, ccFor(D.emp, 4.3), FACE.gen[0] + 40, FACE.gen[1] + 120, E.bezier(0.75, 0, 0.25, 1)],
  [8.6, ccFor(D.emp, 4.6), FACE.gen[0] + 40, FACE.gen[1] + 130, E.inOutSine],
  [8.88, 0.12, 540, 900, E.bezier(0.6, 0, 0.1, 1)],
  [9.26, ccFor(D.emp, 4.8), FACE.emp[0], FACE.emp[1] + 10, E.bezier(0.85, 0, 0.15, 1)],
  [10.5, ccFor(D.emp, 5.3), FACE.emp[0], FACE.emp[1] + 10, E.inOutSine],
];
function camB(t) {
  let i = 0;
  while (i < CAMB.length - 2 && t > CAMB[i + 1][0]) i++;
  const a = CAMB[i], b = CAMB[i + 1];
  const p = b[4](clamp((t - a[0]) / (b[0] - a[0])));
  // interpolate the emperor-plane scale in log space: a constant-rate dolly
  const sa = D.emp / (D.emp - a[1]), sb = D.emp / (D.emp - b[1]);
  const s = Math.exp(lerp(Math.log(sa), Math.log(sb), p));
  return { c: D.emp - D.emp / s, x: lerp(a[2], b[2], p), y: lerp(a[3], b[3], p) };
}

let WALL = null;
function buildWall() {
  const S = 2, X0 = -500, Y0 = -500, WW = 2100, HH = 1700;
  const cv = document.createElement('canvas'); cv.width = WW * S; cv.height = HH * S;
  const ctx = cv.getContext('2d');
  ctx.scale(S, S); ctx.translate(-X0, -Y0);
  PX = S; REF = 1;
  ctx.fillStyle = C.redD; ctx.fillRect(X0, Y0, WW, HH);
  // fret panels
  for (let y = -500; y < 420; y += 110) for (let x = -500; x < 1600; x += 110) {
    shape(ctx, [[x, y], [x + 110, y], [x + 110, y + 110], [x, y + 110]], C.blueA, 1.2, false);
    shape(ctx, [[x + 12, y + 12], [x + 98, y + 12], [x + 98, y + 98], [x + 12, y + 98]], C.red, 0.8, false);
    const sp = [[x + 30, y + 80], [x + 30, y + 30], [x + 80, y + 30], [x + 80, y + 80], [x + 48, y + 80], [x + 48, y + 48], [x + 62, y + 48], [x + 62, y + 62]];
    line(ctx, sp, 3.2, C.gold, false);
  }
  shape(ctx, [[-500, 420], [1600, 420], [1600, 455], [-500, 455]], C.gold, 1, false);
  // pillars
  for (const x of [-280, 60, 1020, 1360]) {
    shape(ctx, [[x - 45, 455], [x + 45, 455], [x + 45, 1200], [x - 45, 1200]], C.red, 1.2, false);
    shape(ctx, [[x + 15, 455], [x + 45, 455], [x + 45, 1200], [x + 15, 1200]], C.redD, 0, false);
  }
  // screen behind the throne
  shape(ctx, [[230, 330], [850, 330], [850, 1100], [230, 1100]], '#3a2c46', 1.4, false);
  shape(ctx, [[250, 350], [830, 350], [830, 1080], [250, 1080]], '#45344f', 0.8, false);
  for (let i = 0; i < 7; i++) {
    const y = 400 + i * 95;
    line(ctx, [[270, y], [330, y - 30], [400, y + 10], [470, y - 25], [540, y + 5], [610, y - 25], [680, y + 10], [750, y - 30], [810, y]], 1.1, '#7b5d6e');
  }
  return { cv, S, X0, Y0 };
}

function drawDais(ctx) {
  shape(ctx, [[-600, 1010], [1700, 1010], [1700, 1060], [-600, 1060]], '#7c2426', 1.2, false);
  shape(ctx, [[-600, 1060], [1700, 1060], [1700, 1130], [-600, 1130]], C.red, 1.2, false);
  shape(ctx, [[-600, 1130], [1700, 1130], [1700, 2600], [-600, 2600]], '#d23f34', 1.2, false);
  for (let y = 1180; y < 2600; y += 120) line(ctx, [[-600, y], [1700, y]], 0.6, '#e45a45', false);
  shape(ctx, [[150, 1130], [930, 1130], [990, 2600], [90, 2600]], '#c0302f', 0.8, false);
}

function drawEmperor(ctx, t) {
  // throne
  shape(ctx, [[170, 1010], [190, 520], [300, 420], [540, 390], [780, 420], [890, 520], [910, 1010]], '#2a2233', 1.4);
  line(ctx, [[215, 990], [232, 540], [320, 452], [540, 425], [760, 452], [848, 540], [865, 990]], 1.4, C.goldD);
  ell(ctx, 880, 470, 40, 40, '#2a2233', 1.2); ell(ctx, 880, 470, 18, 18, C.goldD, 0.8);
  // robe body
  const B = [[540, 590], [700, 610], [820, 700], [860, 860], [880, 1000], [540, 1015], [200, 1000], [220, 860], [260, 700], [380, 610]];
  shape(ctx, B, C.gold, 1.4);
  ctx.save(); ctx.beginPath(); smooth(ctx, B); ctx.clip();
  const r = mulberry32(5);
  for (let i = 0; i < 34; i++) {
    const x = 220 + r() * 640, y = 610 + r() * 400;
    ell(ctx, x, y, 30 + r() * 40, 18 + r() * 24, i % 3 ? '#ee5aa3' : '#f2713f', 0, r() * 3);
  }
  for (let i = 0; i < 30; i++) { const x = 220 + r() * 640, y = 620 + r() * 380; ctx.beginPath(); ctx.arc(x, y, 14 + r() * 16, r() * 6, r() * 6 + 4); ink(ctx, 1); ctx.strokeStyle = C.goldD; ctx.stroke(); }
  ctx.restore();
  // belt with jade
  shape(ctx, [[262, 770], [818, 770], [822, 800], [258, 800]], '#2f6f73', 1, false);
  for (let x = 300; x < 800; x += 70) shape(ctx, [[x, 772], [x + 34, 772], [x + 34, 798], [x, 798]], '#9fe0d0', 0.7, false);
  // hands on knees
  for (const sd of [-1, 1]) ell(ctx, 540 + sd * 220, 880, 58, 38, C.skin, 1);
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) line(ctx, [[540 + sd * (190 + i * 22), 860], [540 + sd * (192 + i * 22), 900]], 0.6);
  // collar
  shape(ctx, [[400, 610], [540, 700], [680, 610], [640, 600], [540, 660], [440, 600]], C.gold, 1.1);
  // head
  ctx.save();
  ctx.translate(540, 548);
  const H0 = [[-78, -40], [-80, 20], [-60, 70], [0, 92], [60, 70], [80, 20], [78, -40], [0, -60]];
  shape(ctx, H0, C.skin, 1.2);
  for (const sd of [-1, 1]) {
    ell(ctx, sd * 84, -6, 12, 22, C.skin, 1);
    shape(ctx, [[sd * 80, -50], [sd * 92, -20], [sd * 96, 18], [sd * 84, 22], [sd * 76, -10]], C.hair, 1);
  }
  // eyes: heavy-lidded, smug
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sd * 52, -6); ctx.quadraticCurveTo(sd * 32, -18, sd * 12, -6); ctx.quadraticCurveTo(sd * 32, 4, sd * 52, -6);
    fs(ctx, C.white, 0.9);
    ctx.save(); ctx.clip(); ell(ctx, sd * 26, -4, 7, 8, C.ink, 0); ctx.restore();
    line(ctx, [[sd * 56, -8], [sd * 32, -14], [sd * 10, -6]], 2.2);
    line(ctx, [[sd * 58, -26], [sd * 34, -34], [sd * 12, -26]], 1.4);
  }
  line(ctx, [[0, -4], [6, 26], [-4, 30]], 0.8);
  // mustache
  ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-30, 30, -60, 40, -100, 62); ctx.bezierCurveTo(-60, 48, -28, 46, 0, 48);
  ctx.bezierCurveTo(28, 46, 60, 48, 100, 62); ctx.bezierCurveTo(60, 40, 30, 30, 0, 40); fs(ctx, C.ink, 0.6);
  line(ctx, [[-10, 66], [0, 69], [10, 66]], 0.6);
  ell(ctx, 0, 80, 4, 3, C.ink, 0);
  ctx.save(); ctx.globalAlpha = 0.25; for (const sd of [-1, 1]) ell(ctx, sd * 46, 30, 16, 10, C.blush, 0); ctx.restore();
  // crown: cap + mortarboard + bead strings that swing
  shape(ctx, [[-48, -46], [48, -46], [44, -120], [-44, -120]], C.ink, 1, false);
  line(ctx, [[-44, -60], [44, -60]], 0.5, '#6b6fb8', false);
  const sw = 10 * ring(t - 9.26, 1.6, 2.2) + 4 * ring(t - 6.85, 1.6, 2.5) + 1.5 * Math.sin(t * 2.3);
  shape(ctx, [[-70, -136], [70, -136], [70, -122], [-70, -122]], C.ink, 1, false);
  for (let i = 0; i < 9; i++) {
    const x = -62 + i * 15.5;
    ctx.save(); ctx.translate(x, -122); ctx.rotate(sw * 0.01 * (1 + (i % 3) * 0.15));
    line(ctx, [[0, 0], [0, 64]], 0.35, '#9cc9b9', false);
    for (let j = 0; j < 7; j++) ell(ctx, 0, 6 + j * 9.5, 3.2, 3.2, '#bfe6d6', 0.4);
    ctx.restore();
  }
  ctx.restore();
}

function drawGeneral(ctx, t) {
  ctx.save(); ctx.translate(176, 330); ctx.scale(1.3, 1.3);
  const lean = ease(7.72, 7.95, t, E.outCubic) * 16;
  ctx.translate(lean * 1.2, lean * 0.6);
  // armoured body
  const B = [[-70, 70], [100, 64], [170, 160], [180, 700], [-140, 700], [-130, 150]];
  shape(ctx, B, C.blueAD, 1.3, false);
  ctx.save(); ctx.beginPath(); poly(ctx, B); ctx.clip();
  for (let y = 70; y < 700; y += 26) for (let x = -150; x < 190; x += 24) {
    shape(ctx, [[x + 3, y + 3], [x + 21, y + 3], [x + 21, y + 23], [x + 3, y + 23]], C.blueA, 0.6, false);
  }
  ctx.restore();
  shape(ctx, [[-40, 62], [60, 62], [30, 120], [-20, 120]], C.blueA, 1, false);
  // head
  const Hh = [[-54, -40], [-56, 20], [-40, 60], [0, 80], [40, 60], [56, 20], [54, -40], [0, -64]];
  shape(ctx, Hh, '#f19f88', 1.2);
  for (const sd of [-1, 1]) ell(ctx, sd * 58, 0, 9, 16, '#f19f88', 1);
  // wrinkles + angry brows
  for (let i = 0; i < 3; i++) line(ctx, [[-30, -36 + i * 9], [0, -40 + i * 9], [30, -36 + i * 9]], 0.5, '#b6614f');
  const yell = ease(7.82, 7.95, t, E.outCubic);
  for (const sd of [-1, 1]) {
    shape(ctx, [[sd * 44, -20], [sd * 8, -6], [sd * 10, 0], [sd * 44, -12]], C.beard, 0.8, false);
    ell(ctx, sd * 22, 4, 8, 5, C.white, 0.8); ell(ctx, sd * 20, 4, 3.5, 3.5, C.ink, 0);
  }
  line(ctx, [[0, 2], [7, 28], [-3, 32]], 0.8);
  // beard + mouth
  shape(ctx, [[-50, 20], [-40, 70], [-18, 110], [0, 130], [18, 110], [40, 70], [50, 20], [24, 48], [-24, 48]], C.beard, 1);
  for (let i = -3; i <= 3; i++) line(ctx, [[i * 10, 60], [i * 11, 100]], 0.4, '#b9b2ad');
  ctx.beginPath(); ctx.ellipse(0, 54, 14, 4 + yell * 14, 0, 0, Math.PI * 2); fs(ctx, '#4a1622', 0.9);
  if (yell > 0.2) { shape(ctx, [[-11, 50 - yell * 6], [11, 50 - yell * 6], [10, 46 - yell * 6], [-10, 46 - yell * 6]], C.white, 0.4, false); }
  // topknot
  shape(ctx, [[-50, -42], [-30, -62], [0, -68], [30, -62], [50, -42], [30, -54], [-30, -54]], C.beard, 1);
  ell(ctx, 0, -78, 16, 14, C.beard, 1);
  // sweat drops
  ctx.save(); ctx.globalAlpha = yell; ell(ctx, 46, -30, 4, 7, '#cfe7ff', 0.5); ell(ctx, -48, -10, 3.5, 6, '#cfe7ff', 0.5); ctx.restore();
  ctx.restore();
}

// pointing arm: shoulder on the general's plane, fist on a plane that comes toward the lens
function generalArm(ctx, t, toScreen, cam) {
  const k = ease(7.75, 7.95, t, E.bezier(0.3, 1.4, 0.5, 1));
  if (k <= 0) return;
  const dHand = lerp(D.gen, D.gen - 0.36, k);
  if (dHand - cam.c < 0.12) return;
  const sh = toScreen(D.gen, 176 + 130 * 1.3, 330 + 110 * 1.3), hd = toScreen(dHand, lerp(330, 240, k), lerp(540, 520, k));
  const s = hd[2];
  ctx.save();
  PX = s; REF = 1;
  // sleeve from shoulder to wrist (screen space)
  const ang = Math.atan2(hd[1] - sh[1], hd[0] - sh[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  const w0 = 70 * sh[2], w1 = 44 * s;
  ctx.beginPath(); poly(ctx, [[sh[0] + nx * w0, sh[1] + ny * w0], [hd[0] + nx * w1, hd[1] + ny * w1], [hd[0] - nx * w1, hd[1] - ny * w1], [sh[0] - nx * w0, sh[1] - ny * w0]]);
  ctx.fillStyle = C.blueAD; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  // fist + index finger pointing at us (foreshortened)
  ctx.translate(hd[0], hd[1]); ctx.scale(s, s);
  shape(ctx, [[-46, -30], [40, -36], [56, 10], [30, 48], [-40, 44], [-58, 6]], '#f19f88', 1.2);
  for (let i = 0; i < 3; i++) line(ctx, [[-30 + i * 22, 22], [-26 + i * 22, 44]], 0.8);
  ell(ctx, 6, -6, 22, 24, '#f6b39d', 1.2);
  ell(ctx, 6, -10, 12, 10, '#fde0d4', 0.7);
  ctx.restore();
}

function throne(ctx, t) {
  const cam = camB(t);
  const toScreen = (d, x, y) => { const s = d / (d - cam.c); return [W / 2 + (x - cam.x) * s, H / 2 + (y - cam.y) * s, s]; };
  // rack focus: from the servant (d 1) to the room, depth of field shrinks as we pull out
  const focus = lerp(D.serv, D.emp, ease(5.2, 6.3, t, E.inOutSine));
  const dofAmt = t < 6.45 ? clamp(cam.c / 0.8) : 1;
  const blurFor = (d) => Math.min(26, Math.abs(d - focus) * 11 * dofAmt * (t > 6.45 ? 1.6 : 1));
  const layer = (d, fn, blur) => {
    if (d - cam.c < 0.12) return;
    const s = d / (d - cam.c);
    const b = blur === undefined ? blurFor(d) : blur;
    ctx.save();
    if (b > 0.6) ctx.filter = `blur(${b.toFixed(1)}px)`;
    // the layer fades as it rushes past the lens
    ctx.globalAlpha = clamp((d - cam.c - 0.12) / 0.15);
    ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-cam.x, -cam.y);
    PX = s; REF = 1;
    fn(s);
    ctx.restore();
  };
  ctx.fillStyle = C.redD; ctx.fillRect(0, 0, W, H);
  layer(D.wall, () => { ctx.drawImage(WALL.cv, WALL.X0, WALL.Y0, WALL.cv.width / WALL.S, WALL.cv.height / WALL.S); });
  layer(D.dais, () => drawDais(ctx));
  const inFocusCU = t > 6.6;
  layer(D.emp, () => drawEmperor(ctx, t), inFocusCU ? (t > 7.6 && t < 8.6 ? 7 : 0) : undefined);
  layer(D.gen - 0.001, () => drawGeneral(ctx, t), inFocusCU ? (t > 7.6 && t < 8.6 ? 0 : 6) : undefined);
  generalArm(ctx, t, toScreen, cam);
  layer(D.serv, () => drawServant(ctx, t));
}

function drawServant(ctx, t) {
  ctx.save(); ctx.translate(540, 1290);
  // robe, shoulders
  const R = [[-80, 120], [80, 120], [330, 260], [380, 700], [-380, 700], [-330, 260]];
  shape(ctx, R, C.green, 1.3, false);
  ctx.save(); ctx.beginPath(); poly(ctx, R); ctx.clip();
  for (let i = 0; i < 8; i++) line(ctx, [[-300 + i * 80, 320], [-290 + i * 82, 700]], 0.5, C.greenD);
  ctx.restore();
  shape(ctx, [[-70, 110], [0, 300], [70, 110], [130, 150], [20, 420], [-20, 420], [-130, 150]], C.ink, 0.8, false);
  shape(ctx, [[-36, 110], [0, 220], [36, 110]], '#f1b3a3', 0.9, false);
  // long face
  const F = [[-62, -110], [-66, -10], [-50, 60], [-18, 112], [0, 124], [18, 112], [50, 60], [66, -10], [62, -110], [0, -128]];
  shape(ctx, F, '#f6b6a6', 1.3);
  for (const sd of [-1, 1]) ell(ctx, sd * 70, -20, 10, 24, '#f6b6a6', 1);
  // cheek + forehead lines
  line(ctx, [[-44, 10], [-36, 60]], 0.6); line(ctx, [[44, 10], [36, 60]], 0.6);
  for (let i = 0; i < 2; i++) line(ctx, [[-22, -84 + i * 10], [0, -88 + i * 10], [22, -84 + i * 10]], 0.45, '#b97b70');
  ctx.save(); ctx.globalAlpha = 0.6; for (const sd of [-1, 1]) ell(ctx, sd * 38, 14, 13, 9, '#f28a6a', 0); ctx.restore();
  // eyes: tired, looking down
  const blink = Math.max(0, 1 - Math.abs(t - 6.1) / 0.06);
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sd * 50, -30); ctx.quadraticCurveTo(sd * 30, -40 + blink * 10, sd * 10, -28); ctx.quadraticCurveTo(sd * 30, -22, sd * 50, -30);
    fs(ctx, '#d9e6f2', 0);
    ctx.save(); ctx.clip(); ell(ctx, sd * 28, -26, 8, 7, '#5a77b5', 0); ell(ctx, sd * 28, -26, 3.5, 3.5, C.ink, 0); ctx.restore();
    line(ctx, [[sd * 54, -32], [sd * 30, -40 + blink * 10], [sd * 8, -28]], 1.7);
    line(ctx, [[sd * 56, -50], [sd * 32, -56], [sd * 10, -50]], 1.5);
  }
  line(ctx, [[0, -40], [4, 30], [10, 40], [-2, 44]], 0.8);
  // thin mustache + goatee
  line(ctx, [[-4, 58], [-18, 64], [-26, 76]], 0.9); line(ctx, [[4, 58], [18, 64], [26, 76]], 0.9);
  line(ctx, [[-10, 80], [0, 78], [10, 80]], 0.7);
  shape(ctx, [[-4, 98], [4, 98], [0, 128]], C.ink, 0.4, false);
  // hair + topknot + gold pin
  shape(ctx, [[-66, -40], [-64, -110], [-30, -136], [0, -140], [30, -136], [64, -110], [66, -40], [56, -96], [30, -114], [0, -118], [-30, -114], [-56, -96]], C.hair, 1.1);
  line(ctx, [[-30, -128], [-12, -136]], 0.4, '#5a5a9a'); line(ctx, [[20, -132], [38, -124]], 0.4, '#5a5a9a');
  shape(ctx, [[-22, -136], [-20, -170], [0, -178], [20, -170], [22, -136]], C.hair, 1.1);
  shape(ctx, [[-90, -166], [120, -170], [120, -162], [-90, -158]], C.gold, 0.8, false);
  ctx.restore();
}

// ------------------------------------------------------------------ captions
function caption(ctx, t) {
  let cur = null, t0 = 0;
  for (let i = 0; i < CAPS.length - 1; i++) if (t >= CAPS[i][0] && t < CAPS[i + 1][0]) { cur = CAPS[i][1]; t0 = CAPS[i][0]; }
  if (!cur) return;
  const k = E.outBack(clamp((t - t0) / 0.1), 2.2), a = clamp((t - t0) / 0.06);
  const size = 74, y = H * 0.79;
  ctx.save();
  ctx.translate(W / 2, y); ctx.scale(0.86 + 0.14 * k, 0.86 + 0.14 * k);
  ctx.globalAlpha = a;
  ctx.font = font(size, 900, DISPLAY); ctx.textAlign = 'center'; ctx.letterSpacing = '-1px';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.lineWidth = 12; ctx.strokeStyle = '#1c1208'; ctx.strokeText(cur, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = C.cap; ctx.fillText(cur, 0, 0);
  ctx.letterSpacing = '0px';
  ctx.restore();
}

// ------------------------------------------------------------------ grain + vignette (after blur)
let GRAIN = [];
function buildGrain() {
  for (let n = 0; n < 4; n++) {
    const cv = document.createElement('canvas'); cv.width = 540; cv.height = 960;
    const c = cv.getContext('2d'); const id = c.createImageData(540, 960); const r = mulberry32(100 + n);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    c.putImageData(id, 0, 0); GRAIN.push(cv);
  }
}

M.film({
  fonts: [font(74, 900, DISPLAY)],
  hits: HITS,
  samples: (t) => {
    const fast = [[1.7, 2.4], [3.45, 4.05], [4.5, 5.05], [5.0, 5.5], [6.4, 6.9], [7.35, 7.8], [8.55, 9.3]];
    return fast.some(([a, b]) => t >= a && t <= b) ? 14 : 5;
  },
  shutter: 0.9,
  init() { WALL = buildWall(); buildGrain(); },
  draw(ctx, u, t) {
    if (t < 5.0) corridor(ctx, t); else throne(ctx, t);
    caption(ctx, t);
  },
  post(ctx, u, t) {
    const n = Math.floor(t * 30) % 4;
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.09;
    ctx.drawImage(GRAIN[n], 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, 'rgba(10,6,30,0)'); v.addColorStop(1, 'rgba(10,6,30,0.35)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  },
});
