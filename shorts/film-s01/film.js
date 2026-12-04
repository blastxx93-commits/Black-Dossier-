// Bolt vs Cheetah: 9:16 short, pure function of time. window.seek(t) paints frame t.
// Grid: 1 unit = 1 second (beats.json period 1), so u === t. Narration: audio/vo.wav.
// Style follows ../ANALISE-REFERENCIA-vs.md: cream flat world, outlined cartoon cut-outs,
// one word on screen at a time, pop-in measurement labels, camera always moving.
import * as M from './lib/motion.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;

const C = {
  cream: '#FAEBD7', creamDark: '#EFD9BC', ink: '#2A1A12',
  track: '#D46A4C', trackDark: '#B9563B', line: '#FFF7EC',
  cyan: '#38E1F0', red: '#E8312F', gold: '#FFD23F',
  skin: '#7A4A2C', skinDark: '#5C3720', kit: '#F6C431', kitDark: '#D9A514', shorts: '#1F8F52', shortsDark: '#16703F',
  shoe: '#FFFFFF', shoeSole: '#E8312F',
  fur: '#E9B24C', furDark: '#C98E2E', belly: '#F7E0A8', spot: '#3B2716', catLine: '#3A2410',
  sav: '#F4CB6B', savBlob: '#EDBB55', savGround: '#E2A94A',
};
const DISPLAY = 'Display';

// ------------------------------------------------------------------ narration words (vo.wav)
const WORDS = [["If",0.0],["Usain",0.16],["Bolt",0.52],["and",0.76],["a",1.04],["cheetah",1.14],["race",1.42],["100",1.6],["meters",2.1],["who",2.72],["wins?",2.84],["Bolt",3.66],["holds",3.72],["the",4.0],["world",4.18],["record",4.38],["9.58",4.74],["seconds",5.86],["hitting",6.66],["a",6.86],["top",7.02],["speed",7.2],["of",7.48],["nearly",7.64],["28",7.84],["miles",8.38],["per",8.6],["hour",8.88],["A",9.42],["cheetah",9.52],["doesn't",9.8],["need",10.04],["starting",10.22],["blocks",10.6],["Its",11.26],["spine",11.36],["bends",11.7],["like",11.98],["a",12.2],["spring",12.4],["stretching",12.84],["every",13.1],["stride",13.46],["to",13.78],["over",13.98],["7",14.16],["meters",14.46],["In",15.18],["2012",15.32],["a",16.18],["cheetah",16.26],["named",16.54],["Sarah",16.78],["ran",17.04],["100",17.36],["meters",17.88],["in",18.18],["5.95",18.4],["seconds",19.34],["leaving",20.18],["Usain",20.46],["Bolt",20.88],["more",21.12],["than",21.38],["40",21.58],["meters",21.84],["behind",22.12]];
const VO_END = 22.79;

// Scene boundaries (seconds)
const T = { s2: 3.66, s3: 9.42, wipe: 14.78, s4: 15.08, go: 17.04, finish: 18.72, pan: 20.18, end: 23 };

// Every accent with a sound: [t, label, sfx, opts]
const HITS = [
  [0.16, 'push to Bolt', 'whoosh', { len: 0.35, from: 500, to: 1800 }],
  [1.14, 'whip to cheetah', 'whoosh', { len: 0.3, from: 1800, to: 600, pan: 0.4 }],
  [1.6, 'pull out, arrow', 'whoosh', { len: 0.45, from: 400, to: 1500 }],
  [1.75, '100 m label', 'pop', { pitch: 'A5' }],
  [2.84, 'question mark', 'pop', { pitch: 'D6' }],
  [3.66, 'into Bolt', 'whoosh', { len: 0.3 }],
  [4.74, '9.58 label', 'pop', { pitch: 'A5' }],
  [6.66, 'speed lines', 'whoosh', { len: 0.5, from: 300, to: 2400 }],
  [7.84, '28 mph label', 'pop', { pitch: 'D6' }],
  [9.42, 'into cheetah', 'whoosh', { len: 0.3, from: 2000, to: 500 }],
  [10.22, 'blocks appear', 'pop', { pitch: 'E5' }],
  [10.6, 'blocks crossed', 'thud'],
  [11.36, 'zoom on spine', 'whoosh', { len: 0.4, from: 600, to: 2000 }],
  [12.4, 'spring', 'boing', { pitch: 'C5', to: 'C6' }],
  [13.46, 'freeze stride', 'whoosh', { len: 0.35, from: 2400, to: 500 }],
  [14.16, '7 m label', 'pop', { pitch: 'A5' }],
  [14.95, 'wipe down', 'whoosh', { len: 0.35 }],
  [15.32, '2012 label', 'pop', { pitch: 'D6' }],
  [16.78, 'Sarah tag', 'pop', { pitch: 'A5' }],
  [17.04, 'go', 'click'],
  [18.72, 'finish freeze', 'impact'],
  [20.18, 'pan back to Bolt', 'whoosh', { len: 0.45, from: 1800, to: 400, pan: -0.4 }],
  [21.58, '40 m label', 'pop', { pitch: 'D6' }],
  [22.12, 'dumbfounded', 'boing', { pitch: 'G5', to: 'C5' }],
  [22.3, 'interrobang', 'pop', { pitch: 'E6' }],
];

// ------------------------------------------------------------------ small helpers
const P = (x, y) => ({ x, y });
const add = (a, b) => P(a.x + b.x, a.y + b.y);
const dir = (ang, len) => P(Math.sin(ang) * len, Math.cos(ang) * len);   // angle from straight down, + = forward (+x)
const mid = (a, b, k = 0.5) => P(lerp(a.x, b.x, k), lerp(a.y, b.y, k));
const smooth = (x) => x * x * (3 - 2 * x);
const lerpPose = (a, b, k) => {
  const o = {};
  for (const key in a) o[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : typeof a[key] === 'number' ? lerp(a[key], b[key], k) : (k < 0.5 ? a[key] : b[key]);
  return o;
};

// outlined capsule limb: dark stroke under a coloured stroke
function limb(ctx, pts, w, color, outline = C.ink, ow = 7) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = outline; ctx.lineWidth = w + ow * 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

// closed smooth curve through points (Catmull-Rom)
function blobPath(ctx, pts) {
  const n = pts.length;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    ctx.bezierCurveTo(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6, p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6, p2.x, p2.y);
  }
  ctx.closePath();
}

// ------------------------------------------------------------------ sprinter (generic cartoon athlete)
// pose: lean, armF/armB [shoulder, elbow], legF/legB [hip, knee], face, headTilt
const SPR = { thigh: 112, shin: 112, foot: 44, torso: 168, upper: 86, fore: 82, head: 42 };
function runPose(ph) {
  const leg = (q) => [0.2 + 0.78 * Math.sin(q), 0.3 + 1.35 * Math.max(0, Math.sin(q + 1.25)) ** 1.3];
  const arm = (q) => [-0.95 * Math.sin(q) + 0.1, 1.45 + 0.35 * Math.sin(q)];
  return { lean: 0.3, legF: leg(ph), legB: leg(ph + Math.PI), armF: arm(ph + Math.PI), armB: arm(ph), face: 'focus', headTilt: -0.15 };
}
const POSE_SET = { lean: 0.62, legF: [0.95, 1.55], legB: [-0.35, 0.7], armF: [-0.55, 1.2], armB: [0.75, 1.3], face: 'focus', headTilt: -0.45 };
const POSE_STAND = { lean: 0.06, legF: [0.08, 0.06], legB: [-0.06, 0.04], armF: [0.12, 0.35], armB: [-0.1, 0.3], face: 'focus', headTilt: 0 };
const POSE_HEAD = { lean: -0.04, legF: [0.1, 0.05], legB: [-0.08, 0.04], armF: [0.5, 1.75], armB: [-0.35, 2.05], face: 'shock', headTilt: -0.08 };

function sprinterFK(p) {
  const hip = P(0, 0);
  const legPts = ([th, k]) => {
    const knee = add(hip, dir(th, SPR.thigh));
    const shA = th - k;
    const ankle = add(knee, dir(shA, SPR.shin));
    const toe = add(ankle, dir(shA + Math.PI / 2 - 0.15, SPR.foot));
    return { hip, knee, ankle, toe, shA };
  };
  const LF = legPts(p.legF), LB = legPts(p.legB);
  const sh = add(hip, P(Math.sin(p.lean) * SPR.torso, -Math.cos(p.lean) * SPR.torso));
  const armPts = ([a, e]) => { const el = add(sh, dir(a, SPR.upper)); return { sh, el, hand: add(el, dir(a + e, SPR.fore)) }; };
  const low = Math.max(LF.ankle.y, LB.ankle.y, LF.toe.y, LB.toe.y) + 14;
  return { hip, sh, LF, LB, AF: armPts(p.armF), AB: armPts(p.armB), low };
}

function drawSprinter(ctx, x, y, s, pose, dark = 0) {
  const k = sprinterFK(pose);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, -k.low);
  const legDraw = (L, back) => {
    const sk = back ? C.skinDark : C.skin;
    limb(ctx, [L.hip, L.knee], 40, sk); limb(ctx, [L.knee, L.ankle], 31, sk);
    // shoe
    limb(ctx, [L.ankle, L.toe], 26, C.shoe);
    ctx.beginPath(); ctx.moveTo(L.ankle.x, L.ankle.y); ctx.lineTo(L.toe.x, L.toe.y);
    ctx.strokeStyle = C.shoeSole; ctx.lineWidth = 7; ctx.stroke();
    // shorts over the thigh
    limb(ctx, [L.hip, mid(L.hip, L.knee, 0.55)], 52, back ? C.shortsDark : C.shorts);
  };
  const armDraw = (A, back) => {
    const sk = back ? C.skinDark : C.skin;
    limb(ctx, [A.sh, A.el], 27, sk); limb(ctx, [A.el, A.hand], 24, sk);
    ctx.beginPath(); ctx.arc(A.hand.x, A.hand.y, 15, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(A.hand.x, A.hand.y, 11, 0, TAU); ctx.fillStyle = sk; ctx.fill();
  };
  armDraw(k.AB, true);
  legDraw(k.LB, true);
  // torso (tank top)
  const n = P(Math.cos(pose.lean), Math.sin(pose.lean));   // normal to torso axis
  const hipL = add(k.hip, P(-n.x * 30, -n.y * 30)), hipR = add(k.hip, P(n.x * 30, n.y * 30));
  const shL = add(k.sh, P(-n.x * 36, -n.y * 36)), shR = add(k.sh, P(n.x * 38, n.y * 38));
  const chest = add(mid(k.sh, k.hip, 0.35), P(n.x * 46, n.y * 46));
  const back = add(mid(k.sh, k.hip, 0.5), P(-n.x * 36, -n.y * 36));
  blobPath(ctx, [hipL, back, shL, add(k.sh, P(Math.sin(pose.lean) * 14, -Math.cos(pose.lean) * 14)), shR, chest, hipR]);
  ctx.fillStyle = C.kit; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  // side stripe
  ctx.save(); ctx.clip();
  limb(ctx, [add(k.hip, P(n.x * 4, n.y * 4)), add(k.sh, P(n.x * 4, n.y * 4))], 10, C.shorts, C.shorts, 0);
  ctx.restore();
  // waistband
  limb(ctx, [hipL, hipR], 22, C.shorts);
  legDraw(k.LF, false);
  // head
  const neck = add(k.sh, P(Math.sin(pose.lean) * 30, -Math.cos(pose.lean) * 30));
  const hc = add(neck, P(Math.sin(pose.lean + pose.headTilt) * 22 + 8, -Math.cos(pose.lean + pose.headTilt) * 30));
  limb(ctx, [k.sh, neck], 30, C.skin);
  drawHead(ctx, hc, pose.lean * 0.6 + pose.headTilt, pose.face);
  armDraw(k.AF, false);
  if (dark > 0) { /* reserved */ }
  ctx.restore();
}

function drawHead(ctx, c, rot, face) {
  const r = SPR.head;
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(rot);
  // skull + jaw
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.08, 0, 0, TAU);
  ctx.moveTo(r * 0.95, 8); ctx.quadraticCurveTo(r * 1.12, r * 0.6, r * 0.5, r * 1.02); ctx.lineTo(-r * 0.2, r * 0.9);
  ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  // short hair cap
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.08, 0, 0, TAU); ctx.clip();
  ctx.beginPath(); ctx.ellipse(-6, -r * 0.62, r * 1.05, r * 0.62, -0.15, 0, TAU); ctx.fillStyle = '#1C120C'; ctx.fill();
  ctx.restore();
  // nose
  ctx.beginPath(); ctx.moveTo(r * 0.92, -2); ctx.quadraticCurveTo(r * 1.22, 10, r * 0.95, 16);
  ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
  // ear
  ctx.beginPath(); ctx.ellipse(-8, 6, 9, 13, 0, 0, TAU); ctx.fillStyle = C.skinDark; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
  const shock = face === 'shock';
  // eye
  ctx.beginPath(); ctx.ellipse(r * 0.55, -6, shock ? 9 : 7, shock ? 11 : 6, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(r * 0.6 + (shock ? 0 : 2), -6, shock ? 3.5 : 3.5, 0, TAU); ctx.fillStyle = C.ink; ctx.fill();
  // brow
  ctx.beginPath(); ctx.moveTo(r * 0.3, shock ? -24 : -15); ctx.lineTo(r * 0.85, shock ? -27 : -12);
  ctx.lineWidth = 6; ctx.strokeStyle = '#1C120C'; ctx.stroke();
  // mouth
  if (shock) { ctx.beginPath(); ctx.ellipse(r * 0.7, r * 0.62, 7, 10, 0, 0, TAU); ctx.fillStyle = '#3A0F0F'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.6); ctx.lineTo(r * 0.85, r * 0.56); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
}

// ------------------------------------------------------------------ cheetah
// gallop phase ph; mode 'run' | 'crouch' | 'stand'
const CAT_SPOTS = (() => { const r = mulberry32(7); return Array.from({ length: 70 }, () => [r(), r() * 2 - 1, 5 + r() * 6]); })();
function catPose(mode, ph) {
  if (mode === 'run') {
    const ext = (1 - Math.cos(ph)) / 2;            // 0 gathered .. 1 extended
    const sw = (q, amp, base) => base + amp * Math.cos(q);
    return {
      len: lerp(205, 300, ext), arch: lerp(1, -0.2, ext), headY: lerp(-6, -14, ext), pitch: 0.06 * Math.sin(ph),
      fl1: [sw(ph + Math.PI, 0.95, 0.05), 0.15 + 1.4 * Math.max(0, Math.sin(ph + 0.2)) ** 1.2],
      fl2: [sw(ph + Math.PI + 0.45, 0.95, 0.05), 0.15 + 1.4 * Math.max(0, Math.sin(ph + 0.65)) ** 1.2],
      hl1: [sw(ph, 0.95, 0), 0.5 + 0.9 * Math.max(0, Math.sin(ph + Math.PI + 0.3))],
      hl2: [sw(ph + 0.45, 0.95, 0), 0.5 + 0.9 * Math.max(0, Math.sin(ph + Math.PI + 0.75))],
      tail: 0.35 * Math.sin(ph - 1), ext,
    };
  }
  if (mode === 'crouch') return { len: 220, arch: 0.55, headY: 34, pitch: 0.1, fl1: [0.25, 1.1], fl2: [0.05, 0.95], hl1: [0.55, 1.6], hl2: [0.35, 1.5], tail: -0.2, ext: 0.3 };
  return { len: 240, arch: 0.35, headY: -18, pitch: 0, fl1: [0.08, 0.05], fl2: [-0.08, 0.05], hl1: [0.12, 0.45], hl2: [-0.05, 0.45], tail: 0.15, ext: 0.4 };
}

function drawCheetah(ctx, x, y, s, pose) {
  const FU = 72, FL = 70, HU = 78, HL = 84;
  const S = P(pose.len / 2, 0), Hp = P(-pose.len / 2, 0);
  const legF = (base, [th, k]) => { const a = add(base, dir(th, FU)); const shA = th - k; return [base, a, add(a, dir(shA, FL)), shA]; };
  const legH = (base, [th, k]) => { const a = add(base, dir(th, HU)); const shA = th - k; const b = add(a, dir(shA, HL * 0.62)); return [base, a, add(b, dir(th + 0.2, HL * 0.42)), shA]; };
  const fb = add(S, P(4, 34)), hb = add(Hp, P(6, 26));
  const F1 = legF(fb, pose.fl1), F2 = legF(fb, pose.fl2), H1 = legH(hb, pose.hl1), H2 = legH(hb, pose.hl2);
  const low = Math.max(F1[2].y, F2[2].y, H1[2].y, H2[2].y) + 12;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, -low); ctx.rotate(pose.pitch);
  const paw = (L, col) => { ctx.beginPath(); ctx.ellipse(L[2].x + 6, L[2].y + 2, 15, 10, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.catLine; ctx.stroke(); };
  // far legs
  limb(ctx, H2.slice(0, 3), 32, C.furDark, C.catLine, 6); paw(H2, C.furDark);
  limb(ctx, F2.slice(0, 3), 28, C.furDark, C.catLine, 6); paw(F2, C.furDark);
  // tail
  const tb = add(Hp, P(-40, -24));
  const tp = []; for (let i = 0; i <= 10; i++) { const q = i / 10; tp.push(add(tb, P(-q * 190, -q * 40 + Math.sin(q * 3 + pose.tail * 3) * 26 * q + pose.tail * 120 * q * q))); }
  limb(ctx, tp, 18, C.fur, C.catLine, 6);
  for (let i = 7; i <= 9; i++) { ctx.beginPath(); ctx.arc(tp[i].x, tp[i].y, 10, 0, TAU); ctx.fillStyle = C.spot; ctx.fill(); }
  // body
  const m = mid(S, Hp), arch = pose.arch;
  const body = [
    add(S, P(56, -30)), add(S, P(6, -56)), add(m, P(0, -58 - 36 * arch)), add(Hp, P(-4, -54)), add(Hp, P(-58, -4)),
    add(Hp, P(-14, 52)), add(m, P(4, 34 - 18 * arch)), add(S, P(-4, 74)), add(S, P(52, 42)),
  ];
  blobPath(ctx, body); ctx.fillStyle = C.fur; ctx.fill();
  ctx.save(); ctx.clip();
  // belly
  ctx.beginPath(); ctx.ellipse(m.x + 20, m.y + 54 - 18 * arch, pose.len * 0.55, 34, 0, 0, TAU); ctx.fillStyle = C.belly; ctx.fill();
  for (const [u, v, r] of CAT_SPOTS) {
    const q = add(mid(add(S, P(40, 0)), add(Hp, P(-40, 0)), u), P(0, v * 44 - 18 * arch * (1 - Math.abs(u - 0.5) * 2)));
    ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, TAU); ctx.fillStyle = C.spot; ctx.fill();
  }
  ctx.restore();
  blobPath(ctx, body); ctx.lineWidth = 7; ctx.strokeStyle = C.catLine; ctx.stroke();
  // near legs
  limb(ctx, H1.slice(0, 3), 38, C.fur, C.catLine, 6); paw(H1, C.fur);
  limb(ctx, F1.slice(0, 3), 32, C.fur, C.catLine, 6); paw(F1, C.fur);
  // head
  const hc = add(S, P(88, pose.headY - 34));
  limb(ctx, [add(S, P(30, -10)), hc], 52, C.fur, C.catLine, 6);
  ctx.save(); ctx.translate(hc.x, hc.y);
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 33, 0.05, 0, TAU); ctx.moveTo(30, -6); ctx.quadraticCurveTo(62, 2, 54, 20); ctx.quadraticCurveTo(30, 34, 10, 28);
  ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.catLine; ctx.stroke();
  // ear
  ctx.beginPath(); ctx.ellipse(-18, -30, 11, 13, -0.4, 0, TAU); ctx.fillStyle = C.furDark; ctx.fill(); ctx.stroke();
  // muzzle light
  ctx.beginPath(); ctx.ellipse(36, 16, 18, 11, 0, 0, TAU); ctx.fillStyle = C.belly; ctx.fill();
  // nose
  ctx.beginPath(); ctx.ellipse(55, 4, 7, 6, 0, 0, TAU); ctx.fillStyle = C.spot; ctx.fill();
  // eye + tear line
  ctx.beginPath(); ctx.ellipse(20, -8, 8, 7, 0, 0, TAU); ctx.fillStyle = '#FFF4D6'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(23, -8, 4, 0, TAU); ctx.fillStyle = C.spot; ctx.fill();
  ctx.beginPath(); ctx.moveTo(24, -1); ctx.quadraticCurveTo(28, 14, 40, 22); ctx.lineWidth = 6; ctx.strokeStyle = C.spot; ctx.stroke();
  // head spots
  for (const [a, b] of [[-14, -6], [-4, -18], [-20, 10], [6, -24]]) { ctx.beginPath(); ctx.arc(a, b, 4, 0, TAU); ctx.fillStyle = C.spot; ctx.fill(); }
  ctx.restore();
  ctx.restore();
}

// spine highlight (world coords of the last drawn cheetah are not tracked; we redraw the curve in-place)
function spineGlow(ctx, x, y, s, pose, a) {
  if (a <= 0) return;
  const FU = 72, FL = 70, HU = 78, HL = 84;
  const S = P(pose.len / 2, 0), Hp = P(-pose.len / 2, 0);
  const legLow = (base, [th, k], U, L) => add(add(base, dir(th, U)), dir(th - k, L)).y;
  const low = Math.max(legLow(add(S, P(4, 34)), pose.fl1, FU, FL), legLow(add(S, P(4, 34)), pose.fl2, FU, FL), legLow(add(Hp, P(6, 26)), pose.hl1, HU, HL), legLow(add(Hp, P(6, 26)), pose.hl2, HU, HL)) + 12;
  const m = mid(S, Hp);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, -low); ctx.rotate(pose.pitch);
  ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(Hp.x - 30, Hp.y - 30);
  ctx.quadraticCurveTo(m.x, m.y - 56 - 72 * pose.arch, S.x + 30, S.y - 32);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(56,225,240,0.35)'; ctx.lineWidth = 34; ctx.stroke();
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 14; ctx.stroke();
  ctx.strokeStyle = '#E9FDFF'; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ world: running track
const M_PX = 40;            // 1 metre on the track = 40 world px
const LANE_BACK = 0, LANE_FRONT = 150;
function drawTrack(ctx, cam, finish = true) {
  const x0 = cam.x - W / cam.z, x1 = cam.x + W / cam.z;
  // sky
  ctx.fillStyle = C.cream; ctx.fillRect(x0, -5000, x1 - x0, 5000 - 90);
  // infield wall / horizon band
  ctx.fillStyle = C.creamDark; ctx.fillRect(x0, -100, x1 - x0, 14);
  // track
  ctx.fillStyle = C.track; ctx.fillRect(x0, -86, x1 - x0, 330);
  ctx.fillStyle = C.trackDark; ctx.fillRect(x0, 236, x1 - x0, 16);
  ctx.fillStyle = C.creamDark; ctx.fillRect(x0, 252, x1 - x0, 5000);
  // lane lines
  ctx.fillStyle = C.line;
  for (const ly of [-80, 70, 228]) ctx.fillRect(x0, ly, x1 - x0, 7);
  // 10 m ticks + boards
  ctx.font = font(44, 400, DISPLAY); ctx.textAlign = 'center';
  for (let m = Math.floor(x0 / M_PX / 10) * 10; m * M_PX < x1; m += 10) {
    if (m <= 0 || m >= 100) continue;
    const x = m * M_PX;
    ctx.fillStyle = 'rgba(255,247,236,0.55)'; ctx.fillRect(x - 3, -80, 6, 308);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(x - 42, -190, 84, 62, 10); ctx.fill(); ctx.stroke();
    ctx.fillRect(x - 4, -128, 8, 34); ctx.strokeRect(x - 4, -128, 8, 34);
    ctx.fillStyle = C.ink; ctx.fillText(String(m), x, -142);
  }
  // start line
  if (x0 < 20) { ctx.fillStyle = '#fff'; ctx.fillRect(-6, -80, 12, 315); }
  // finish line (checkered)
  if (finish && x1 > 100 * M_PX - 60 && x0 < 100 * M_PX + 60) {
    const fx = 100 * M_PX;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? C.ink : '#fff'; ctx.fillRect(fx - 20 + j * 20, -80 + i * 19.7, 20, 19.7); }
    // posts
    for (const py of [-80, 236]) { ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(fx - 9, py - 330, 18, 330, 6); ctx.fill(); ctx.stroke(); }
  }
}

function withCam(ctx, cam, fn) {
  ctx.save(); ctx.translate(W / 2, H * 0.47); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); fn(); ctx.restore();
}
const toScreen = (cam, p) => P((p.x - cam.x) * cam.z + W / 2, (p.y - cam.y) * cam.z + H * 0.47);

// camera keys: [[t, x, y, z], ...] eased segment by segment, zoom in log space
function camKeys(t, keys, ease = E.inOutCubic) {
  if (t <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], z: keys[0][3] };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b[0]) {
      const k = ease(prog(t, a[0], b[0]));
      return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), z: a[3] * (b[3] / a[3]) ** k };
    }
  }
  const l = keys[keys.length - 1]; return { x: l[1], y: l[2], z: l[3] };
}
// keys may carry an explicit duration: [tStart, tEnd, x, y, z] -> hold then move
function camMoves(t, start, moves) {
  let c = { x: start[0], y: start[1], z: start[2] };
  for (const [a, b, x, y, z, ease] of moves) {
    if (t <= a) break;
    const k = (ease || E.inOutCubic)(prog(t, a, b));
    c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: c.z * (z / c.z) ** k };
  }
  return c;
}

// ------------------------------------------------------------------ overlays: labels, arrows, captions
function outlined(ctx, str, x, y, size, fillCol = '#fff', scale = 1, rot = 0) {
  if (scale <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.font = font(size, 400, DISPLAY); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText(str, size * 0.05, size * 0.07);
  ctx.strokeStyle = C.ink; ctx.lineWidth = size * 0.16; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = fillCol; ctx.fillText(str, 0, 0);
  ctx.restore();
}
// pop in at t0 (overshoot), shrink out at t1
function popScale(t, t0, t1) {
  if (t < t0 || t > t1 + 0.25) return 0;
  const a = E.outBack(prog(t, t0, t0 + 0.22), 2.2);
  const b = 1 - E.inBack(prog(t, t1, t1 + 0.22), 1.6);
  return Math.max(0, a * b);
}

function arrowH(ctx, x0, x1, y, w, col) {
  if (x1 - x0 < 4) return;
  const head = Math.min(70, (x1 - x0) * 0.6);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y - w / 2); ctx.lineTo(x1 - head, y - w / 2); ctx.lineTo(x1 - head, y - w * 1.6); ctx.lineTo(x1, y);
  ctx.lineTo(x1 - head, y + w * 1.6); ctx.lineTo(x1 - head, y + w / 2); ctx.lineTo(x0, y + w / 2); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

function measure(ctx, x0, x1, y, k) {
  // cyan glowing measuring bar with end ticks, grows left->right with k
  if (k <= 0) return;
  const xe = lerp(x0, x1, k);
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(56,225,240,0.3)'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xe, y); ctx.stroke();
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 14; ctx.stroke();
  ctx.strokeStyle = '#E9FDFF'; ctx.lineWidth = 4; ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = C.cyan;
  for (const xx of [x0, xe]) { ctx.beginPath(); ctx.moveTo(xx, y - 30); ctx.lineTo(xx, y + 30); ctx.stroke(); }
  ctx.restore();
}

function captions(ctx, t) {
  if (t > VO_END + 0.15) return;
  let i = -1;
  for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const w = WORDS[i][0];
  const k = E.outBack(prog(t, WORDS[i][1] - 0.02, WORDS[i][1] + 0.1), 2.5);
  outlined(ctx, w, W / 2, H * 0.775, 118, '#fff', lerp(0.75, 1, k));
}

// ------------------------------------------------------------------ scenes
// S1: both at the start line. Bolt back lane, cheetah front lane.
function scene1(ctx, t) {
  const cam = camMoves(t, [380, -180, 0.85], [
    [0.0, 0.16, 350, -200, 0.9, E.linear],
    [0.16, 0.6, 20, -260, 1.35],
    [0.6, 1.1, 0, -250, 1.42, E.linear],
    [1.1, 1.38, 330, -130, 1.45],
    [1.38, 1.6, 350, -130, 1.5, E.linear],
    [1.6, 2.15, 900, -220, 0.6],
    [2.15, 2.7, 960, -230, 0.58, E.linear],
    [2.7, 3.05, 160, -200, 1.05],
    [3.05, 3.7, 160, -210, 1.15, E.linear],
  ]);
  const crouch = smooth(prog(t, 2.7, 3.1));
  const breathe = Math.sin(t * 5) * 0.03;
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam);
    const sp = lerpPose(POSE_STAND, POSE_SET, 0.35 + 0.65 * crouch); sp.lean += breathe;
    drawSprinter(ctx, -70, LANE_BACK - 15, 0.95, sp);
    const cp = lerpPose(catPose('stand'), catPose('crouch'), 0.2 + 0.8 * crouch);
    drawCheetah(ctx, 250, LANE_FRONT + 80, 1.0, cp);
    // race arrow along the track
    const ak = E.outCubic(prog(t, 1.45, 1.95));
    arrowH(ctx, 200, lerp(200, 2000, ak), -330, 40, C.red);
  });
  // labels in screen space
  const lab = toScreen(cam, P(1250, -470));
  outlined(ctx, '100 M', lab.x, lab.y, 150, '#fff', popScale(t, 1.75, 2.6));
  const q = popScale(t, 2.84, 3.5);
  outlined(ctx, '?', W / 2, H * 0.2, 300, C.gold, q, 0.12 * Math.sin(t * 9));
}

// S2: Bolt sprinting down the track
function boltX2(t) { return (t - T.s2) * 9.6 * M_PX; }
function scene2(ctx, t) {
  const tt = t - T.s2;
  const bx = boltX2(t);
  const cam = camMoves(tt, [bx + 40, -230, 1.45], [[0, 3.0, bx + 120, -250, 1.15, E.inOutSine], [3.0, 3.4, bx + 260, -230, 0.8], [3.4, 5.8, bx + 200, -240, 0.92, E.linear]]);
  cam.x = bx + (cam.x - (bx));    // follow runner
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, false);
    // speed lines
    const sl = prog(t, 6.6, 6.9);
    if (sl > 0) {
      const r = mulberry32(5);
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const yy = -520 + r() * 520, len = 160 + r() * 260, sp = 1600 + r() * 1400;
        const xx = bx + 700 - (((t * sp) + r() * 2000) % 2000);
        ctx.strokeStyle = `rgba(255,255,255,${0.75 * sl})`; ctx.lineWidth = 8 + r() * 6;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
      }
      ctx.restore();
    }
    drawSprinter(ctx, bx, LANE_BACK - 15, 1.0, runPose(tt * TAU * 2.1));
  });
  outlined(ctx, '9.58s', W / 2, H * 0.24, 200, '#fff', popScale(t, 4.74, 6.4));
  outlined(ctx, '28 MPH', W / 2, H * 0.24, 190, C.gold, popScale(t, 7.84, 9.15));
}

// S3: cheetah galloping on the savanna. Phase slows into a held stride.
function catPhase3(t) {
  // phase integrates a time-varying rate: normal 3.2 Hz, slow-mo in the spine and stride beats
  const seg = [[T.s3, 3.2], [11.3, 3.2], [11.6, 0.9], [12.75, 0.9], [13.05, 2.6], [13.38, 0.08], [14.7, 0.08], [14.9, 3.2], [99, 3.2]];
  let ph = 0;
  for (let i = 0; i < seg.length - 1; i++) {
    const [a, ra] = seg[i], [b, rb] = seg[i + 1];
    if (t <= a) break;
    const e = Math.min(t, b), d = e - a;
    // linear rate ramp across the segment
    const rateAt = (x) => lerp(ra, rb, (x - a) / (b - a));
    ph += d * (ra + rateAt(e)) / 2;
  }
  return ph * TAU + 0.6;
}
function scene3(ctx, t) {
  const tt = t - T.s3;
  ctx.fillStyle = C.sav; ctx.fillRect(0, 0, W, H);
  // slow rotating blobs
  ctx.save(); ctx.translate(W / 2, H * 0.45);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + tt * 0.25 * (i % 2 ? -1 : 1);
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * 520, Math.sin(a) * 760, 420 + i * 60, 300, a, 0, TAU);
    ctx.fillStyle = C.savBlob; ctx.fill();
  }
  ctx.restore();
  const ph = catPhase3(t);
  const pose = catPose('run', ph);
  const cam = camMoves(t, [0, -150, 1.15], [
    [T.s3, 10.2, 0, -160, 1.3, E.outCubic],
    [11.3, 11.75, 70, -250, 1.85],
    [12.75, 13.3, 20, -170, 0.86],
    [13.3, 14.8, 10, -170, 0.8, E.linear],
  ]);
  const scroll = (tt * 1300);
  withCam(ctx, cam, () => {
    // ground
    const x0 = cam.x - W / cam.z, x1 = cam.x + W / cam.z;
    ctx.fillStyle = C.savGround; ctx.fillRect(x0, 0, x1 - x0, 3000);
    ctx.fillStyle = '#D79A3D'; ctx.fillRect(x0, 0, x1 - x0, 12);
    // grass tufts scroll by (they freeze with the slow-mo)
    const sc = slowScroll(t);
    for (let i = -10; i < 30; i++) {
      const gx = i * 260 - (sc % 260);
      if (gx < x0 - 100 || gx > x1 + 100) continue;
      ctx.strokeStyle = '#C98A2E'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gx, 40); ctx.lineTo(gx - 14, 6); ctx.moveTo(gx + 10, 40); ctx.lineTo(gx + 12, 0); ctx.moveTo(gx + 20, 40); ctx.lineTo(gx + 34, 10); ctx.stroke();
    }
    // starting blocks (pop + red X)
    const bk = popScale(t, 10.22, 11.2);
    if (bk > 0) {
      ctx.save(); ctx.translate(-420, 0); ctx.scale(bk, bk);
      ctx.fillStyle = '#9AA3AD'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(90, 0); ctx.lineTo(90, -16); ctx.lineTo(-90, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const bx of [-50, 40]) { ctx.beginPath(); ctx.moveTo(bx, -16); ctx.lineTo(bx + 46, -16); ctx.lineTo(bx + 6, -86); ctx.closePath(); ctx.fillStyle = '#C5CCD3'; ctx.fill(); ctx.stroke(); }
      const xk = E.outBack(prog(t, 10.6, 10.8), 2);
      if (xk > 0) {
        ctx.save(); ctx.translate(0, -50); ctx.scale(xk, xk); ctx.lineCap = 'round';
        for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(-90, -90 * s); ctx.lineTo(90, 90 * s); ctx.strokeStyle = C.ink; ctx.lineWidth = 42; ctx.stroke(); ctx.strokeStyle = C.red; ctx.lineWidth = 28; ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
    }
    // footprints + stride measure during the held stride
    const mk = prog(t, 13.6, 14.1);
    if (mk > 0) {
      const fa = -620, fb = 640;
      for (const fx of [fa, fb]) {
        const a = clamp((t - 13.55) / 0.15) * (fx === fb ? clamp((t - 14.0) / 0.15) : 1);
        ctx.globalAlpha = a; ctx.fillStyle = '#A86F24';
        ctx.beginPath(); ctx.ellipse(fx, 22, 22, 10, 0, 0, TAU); ctx.fill();
        for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(fx - 24 + j * 16, 6, 6, 4, 0, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
      }
      measure(ctx, fa, fb, 90, E.inOutCubic(mk));
    }
    drawCheetah(ctx, 0, 0 - 0, 1.05, pose);
    // flight: lift the cat off the ground while extended
    const sg = smooth(prog(t, 11.45, 11.75)) * (1 - smooth(prog(t, 12.7, 12.95)));
    spineGlow(ctx, 0, 0, 1.05, pose, sg);
  });
  const lab = toScreen(cam, P(10, 220));
  outlined(ctx, '7+ M', lab.x, lab.y, 170, '#fff', popScale(t, 14.16, 14.75));
}
function slowScroll(t) {
  // ground scroll that follows the phase rate (stops in the held stride)
  return (catPhase3(t) / TAU) * 330;
}

// S4/S5: the race on the shared track. Sarah = cheetah front lane, Bolt back lane.
const RACE_DUR = T.finish - T.go;
const raceP = (t) => clamp((t - T.go) / RACE_DUR);
const runEase = (p) => p ** 1.35;
function catX(t) {
  if (t <= T.go) return 230;
  return 230 + (100 * M_PX - 230) * runEase(raceP(t));
}
function boltX(t) {
  // 56 m when the cheetah finishes; frozen after (photo finish), then he slows to a stop when time resumes
  if (t <= T.go) return 0;
  const base = 56 * M_PX * runEase(raceP(t));
  if (t < 22.12) return base;
  return base + 60 * E.outCubic(prog(t, 22.12, 22.6));
}
const frozen = (t) => t >= T.finish && t < 22.12;

function scene45(ctx, t) {
  const cx = catX(t), bx = boltX(t);
  // camera
  let cam;
  if (t < T.go) {
    cam = camMoves(t, [120, -240, 1.25], [[T.s4, 16.6, 160, -200, 1.05, E.inOutSine], [16.6, 17.0, 220, -230, 0.9]]);
  } else if (t < T.pan) {
    const lead = lerp(-10, 260, E.inOutCubic(prog(t, T.go, T.go + 0.7)));
    cam = { x: cx + lead, y: -230, z: lerp(0.9, 0.7, E.inOutCubic(prog(t, T.go, T.go + 0.8))) };
    if (t >= T.finish) { const k = E.outCubic(prog(t, T.finish, T.pan)); cam = { x: lerp(4000 + 60, 4000 + 10, k), y: -230, z: 0.7 * (1.15 / 0.7) ** k }; }
  } else {
    const midX = (bx - 190 + 100 * M_PX + 60) / 2;
    cam = camMoves(t, [4010, -230, 1.15], [[T.pan, 20.65, midX, -230, 0.5], [20.65, 22.05, midX - 20, -230, 0.52, E.linear], [22.05, 22.5, bx + 20, -230, 1.1], [22.5, 23.0, bx + 20, -235, 1.17, E.linear]]);
  }
  const catRunning = t >= T.go;
  const catPh = catRunning ? (frozen(t) ? (T.finish - T.go) : Math.min(t, T.finish) - T.go) * TAU * 3.4 + 1 : 0;
  const boltPh = (frozen(t) ? T.finish - T.go : t - T.go) * TAU * 2.3;
  withCam(ctx, cam, () => {
    drawTrack(ctx, cam, true);
    // Bolt
    let bp;
    if (t < T.go) bp = lerpPose(POSE_STAND, POSE_SET, smooth(prog(t, 16.2, 16.8)));
    else if (t < 22.12) bp = lerpPose(POSE_SET, runPose(boltPh), smooth(prog(t, T.go, T.go + 0.25)));
    else bp = lerpPose(runPose(boltPh), POSE_HEAD, smooth(prog(t, 22.12, 22.45)));
    drawSprinter(ctx, bx - 70, LANE_BACK - 15, 1.1, bp);
    // Sarah
    let cp;
    if (t < T.go) cp = lerpPose(catPose('stand'), catPose('crouch'), smooth(prog(t, 16.2, 16.8)));
    else if (t < T.finish || frozen(t)) cp = lerpPose(catPose('crouch'), catPose('run', catPh), smooth(prog(t, T.go, T.go + 0.2)));
    else cp = catPose('stand');
    drawCheetah(ctx, cx + 40, LANE_FRONT + 80, 1.1, cp);
    // distance measure: Bolt -> finish line
    const mk = E.inOutCubic(prog(t, 20.7, 21.5));
    ctx.globalAlpha = 1 - prog(t, 22.0, 22.25);
    measure(ctx, bx - 30, 100 * M_PX, -470, mk); ctx.globalAlpha = 1;
  });
  // freeze-frame flash tint
  if (frozen(t)) {
    const f = 1 - prog(t, T.finish, T.finish + 0.25);
    if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${0.7 * f})`; ctx.fillRect(0, 0, W, H); }
  }
  // labels
  outlined(ctx, '2012', W / 2, H * 0.22, 230, C.gold, popScale(t, 15.32, 16.55));
  const tag = toScreen(cam, P(cx + 70, LANE_FRONT - 210));
  const tk = popScale(t, 16.78, 17.0);
  if (tk > 0) outlined(ctx, 'SARAH', tag.x, tag.y, 120, '#fff', tk);
  // race clock
  if (t >= T.go - 0.1 && t < T.pan + 0.3) {
    const shown = 5.95 * clamp((Math.floor(t * 30) / 30 - T.go) / RACE_DUR);
    const done = t >= T.finish;
    const sc = (t < T.go ? E.outBack(prog(t, T.go - 0.1, T.go + 0.1), 2) : 1) * (done ? 1 + 0.25 * E.outBack(prog(t, T.finish, T.finish + 0.25), 3) - 0.0 : 1) * (1 - E.inBack(prog(t, T.pan, T.pan + 0.25), 1.5));
    outlined(ctx, shown.toFixed(2) + 's', W / 2, H * 0.21, 200, done ? C.gold : '#fff', Math.max(0, sc));
  }
  const lab = toScreen(cam, P((bx + 100 * M_PX) / 2, -620));
  outlined(ctx, '40+ M', lab.x, lab.y, 170, '#fff', popScale(t, 21.58, 22.1));
  if (t > 22.3) { const hp = toScreen(cam, P(bx + 190, -600)); outlined(ctx, '?!', hp.x, hp.y, 200, C.gold, E.outBack(prog(t, 22.3, 22.5), 2.5), 0.15 + 0.05 * Math.sin(t * 14)); }
}

// ------------------------------------------------------------------ transitions + film
function whiteFlash(ctx, t, a, b, c) {
  // fade to white a->b, hold, fade out b->c
  const k = t < b ? prog(t, a, b) : 1 - prog(t, b, c);
  if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.fillRect(0, 0, W, H); }
}

function draw(ctx, u, t) {
  if (t < T.s2) scene1(ctx, t);
  else if (t < T.s3) scene2(ctx, t);
  else if (t < T.wipe) scene3(ctx, t);
  else if (t < T.s4) {
    // wipe: the race world slides down over the savanna
    scene3(ctx, t);
    const k = E.inOutCubic(prog(t, T.wipe, T.s4));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H * k); ctx.clip();
    ctx.translate(0, -H * (1 - k) * 0.3); scene45(ctx, T.s4); ctx.restore();
    ctx.fillStyle = C.ink; ctx.fillRect(0, H * k - 6, W, 12);
  } else scene45(ctx, t);
  // structural flashes (2, like the reference)
  if (t > 3.35 && t < 3.95) whiteFlash(ctx, t, 3.38, T.s2, 3.9);
  if (t > 9.1 && t < 9.7) whiteFlash(ctx, t, 9.14, T.s3, 9.62);
  captions(ctx, t);
}

M.film({
  fonts: [font(100, 400, DISPLAY)],
  hits: HITS,
  samples: 8,
  draw,
});
