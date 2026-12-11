// chars.js: characters, world and overlays shared by the "human vs animal" shorts.
// Everything is a pure function of its arguments (no state between frames).
import * as M from './lib/motion.js';
export const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
export const C = {
  cream: '#FAEBD7', creamDark: '#EFD9BC', ink: '#2A1A12',
  track: '#D46A4C', trackDark: '#B9563B', line: '#FFF7EC',
  cyan: '#38E1F0', red: '#E8312F', gold: '#FFD23F',
  skin: '#7A4A2C', skinDark: '#5C3720', skinHi: '#9A6440', kit: '#F6C431', kitDark: '#D9A514', shorts: '#1F8F52', shortsDark: '#16703F',
  shoe: '#FFFFFF', shoeSole: '#E8312F',
  fur: '#E9B24C', furDark: '#C98E2E', furHi: '#F6CF7E', belly: '#F7E0A8', spot: '#3B2716', catLine: '#3A2410',
  sav: '#F4CB6B', savBlob: '#EDBB55', savGround: '#E2A94A',
  sky: '#FCEFDC', stand: '#6B7A99', standDark: '#566381',
};
export const DISPLAY = 'Display';
// per-video theme: each short picks its own caption / measure / accent colours
export const THEME = { caption: '#FFFFFF', measure: '#38E1F0', glow: 'rgba(56,225,240,0.3)' };
// ------------------------------------------------------------------ small helpers
export const P = (x, y) => ({ x, y });
export const add = (a, b) => P(a.x + b.x, a.y + b.y);
export const dir = (ang, len) => P(Math.sin(ang) * len, Math.cos(ang) * len);   // angle from straight down, + = forward (+x)
export const mid = (a, b, k = 0.5) => P(lerp(a.x, b.x, k), lerp(a.y, b.y, k));
export const smooth = (x) => x * x * (3 - 2 * x);
export const lerpPose = (a, b, k) => {
  const o = {};
  for (const key in a) o[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : typeof a[key] === 'number' ? lerp(a[key], b[key], k) : (k < 0.5 ? a[key] : b[key]);
  return o;
};

// outlined capsule limb: dark stroke under a coloured stroke
export function limb(ctx, pts, w, color, outline = C.ink, ow = 7, hi = null) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const path = () => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y); };
  path(); ctx.strokeStyle = outline; ctx.lineWidth = w + ow * 2; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
  if (hi) {   // soft highlight on the lit (upper-left) side: gives the limb volume
    ctx.save(); ctx.translate(-w * 0.14, -w * 0.12); path();
    ctx.globalAlpha *= 0.55; ctx.strokeStyle = hi; ctx.lineWidth = w * 0.3; ctx.stroke(); ctx.restore();
  }
}

// soft contact shadow on the ground (world coords)
export function shadow(ctx, x, y, w, a = 0.18) {
  ctx.save(); ctx.fillStyle = `rgba(60,25,10,${a})`;
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.16, 0, 0, TAU); ctx.fill(); ctx.restore();
}

// closed smooth curve through points (Catmull-Rom)
export function blobPath(ctx, pts) {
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
export const SPR = { thigh: 112, shin: 112, foot: 44, torso: 168, upper: 86, fore: 82, head: 42 };
export function runPose(ph) {
  const leg = (q) => [0.2 + 0.78 * Math.sin(q), 0.3 + 1.35 * Math.max(0, Math.sin(q + 1.25)) ** 1.3];
  const arm = (q) => [-0.95 * Math.sin(q) + 0.1, 1.45 + 0.35 * Math.sin(q)];
  return { lean: 0.3, legF: leg(ph), legB: leg(ph + Math.PI), armF: arm(ph + Math.PI), armB: arm(ph), face: 'focus', headTilt: -0.15 };
}
export const POSE_SET = { lean: 0.62, legF: [0.95, 1.55], legB: [-0.35, 0.7], armF: [-0.55, 1.2], armB: [0.75, 1.3], face: 'focus', headTilt: -0.45 };
export const POSE_STAND = { lean: 0.06, legF: [0.08, 0.06], legB: [-0.06, 0.04], armF: [0.12, 0.35], armB: [-0.1, 0.3], face: 'focus', headTilt: 0 };
export const POSE_HEAD = { lean: -0.04, legF: [0.1, 0.05], legB: [-0.08, 0.04], armF: [0.5, 1.75], armB: [-0.35, 2.05], face: 'shock', headTilt: -0.08 };

export function sprinterFK(p) {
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

export function drawSprinter(ctx, x, y, s, pose, dark = 0) {
  const k = sprinterFK(pose);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(0, -k.low);
  const legDraw = (L, back) => {
    const sk = back ? C.skinDark : C.skin;
    limb(ctx, [L.hip, L.knee], 40, sk, C.ink, 7, back ? null : C.skinHi); limb(ctx, [L.knee, L.ankle], 31, sk, C.ink, 7, back ? null : C.skinHi);
    // shoe
    // spikes under the sole
    { const dx = L.toe.x - L.ankle.x, dy = L.toe.y - L.ankle.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
      ctx.fillStyle = '#9AA3AD'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      for (const q of [0.45, 0.75, 1.0]) { const bx = L.ankle.x + dx * q, by = L.ankle.y + dy * q;
        ctx.beginPath(); ctx.moveTo(bx - dx / len * 6 - nx * 15, by - dy / len * 6 - ny * 15); ctx.lineTo(bx - nx * 26, by - ny * 26); ctx.lineTo(bx + dx / len * 6 - nx * 15, by + dy / len * 6 - ny * 15); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    limb(ctx, [L.ankle, L.toe], 26, C.shoe, C.ink, 7, '#FFFFFF');
    ctx.beginPath(); ctx.moveTo(L.ankle.x, L.ankle.y); ctx.lineTo(L.toe.x, L.toe.y);
    ctx.strokeStyle = C.shoeSole; ctx.lineWidth = 7; ctx.stroke();
    // shorts over the thigh
    limb(ctx, [L.hip, mid(L.hip, L.knee, 0.55)], 52, back ? C.shortsDark : C.shorts);
  };
  const armDraw = (A, back) => {
    const sk = back ? C.skinDark : C.skin;
    limb(ctx, [A.sh, A.el], 27, sk, C.ink, 7, back ? null : C.skinHi); limb(ctx, [A.el, A.hand], 24, sk, C.ink, 7, back ? null : C.skinHi);
    { const w = mid(A.el, A.hand, 0.78), w2 = mid(A.el, A.hand, 0.9); limb(ctx, [w, w2], 26, back ? '#B9C2CC' : '#FFFFFF', C.ink, 4); }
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
  // race bib
  { const bc = add(mid(k.sh, k.hip, 0.45), P(n.x * 14, n.y * 14));
    ctx.save(); ctx.translate(bc.x, bc.y); ctx.rotate(pose.lean);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-24, -20, 48, 40, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = font(30, 400, DISPLAY); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 0, 2);
    ctx.restore(); }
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

export function drawHead(ctx, c, rot, face) {
  const r = SPR.head;
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(rot);
  // skull + jaw
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.08, 0, 0, TAU);
  ctx.moveTo(r * 0.95, 8); ctx.quadraticCurveTo(r * 1.12, r * 0.6, r * 0.5, r * 1.02); ctx.lineTo(-r * 0.2, r * 0.9);
  ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(r * 0.25, r * 0.15, r * 0.35, r * 0.5, -0.3, 0, TAU); ctx.fillStyle = 'rgba(255,220,180,0.18)'; ctx.fill();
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
  else if (face === 'happy') { ctx.beginPath(); ctx.moveTo(r * 0.35, r * 0.5); ctx.quadraticCurveTo(r * 0.7, r * 0.95, r * 0.98, r * 0.45); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.6); ctx.lineTo(r * 0.85, r * 0.56); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
}

// ------------------------------------------------------------------ cheetah
// gallop phase ph; mode 'run' | 'crouch' | 'stand'
export const CAT_SPOTS = (() => { const r = mulberry32(7); return Array.from({ length: 70 }, () => [r(), r() * 2 - 1, 5 + r() * 6]); })();
export function catPose(mode, ph) {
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

export function drawCheetah(ctx, x, y, s, pose) {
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
  for (let i = 6; i <= 9; i++) { ctx.beginPath(); ctx.arc(tp[i].x, tp[i].y, 10.5, 0, TAU); ctx.fillStyle = C.spot; ctx.fill(); }
  ctx.beginPath(); ctx.arc(tp[10].x, tp[10].y, 10, 0, TAU); ctx.fillStyle = '#FFF6E2'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.catLine; ctx.stroke();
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
  // haunch: big thigh muscle over the hip
  { const th = pose.hl1[0]; ctx.save(); ctx.translate(hb.x, hb.y); ctx.rotate(-th);
    ctx.beginPath(); ctx.ellipse(0, 18, 40, 58, 0, 0, TAU); ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.catLine; ctx.stroke();
    for (const [a, b] of [[-12, 0], [10, 20], [-6, 34], [14, -8]]) { ctx.beginPath(); ctx.arc(a, b, 5, 0, TAU); ctx.fillStyle = C.spot; ctx.fill(); }
    ctx.restore(); }
  limb(ctx, H1.slice(1, 3), 30, C.fur, C.catLine, 6, C.furHi); paw(H1, C.fur);
  { const th = pose.fl1[0]; ctx.save(); ctx.translate(fb.x, fb.y - 4); ctx.rotate(-th);
    ctx.beginPath(); ctx.ellipse(0, 14, 30, 48, 0, 0, TAU); ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.catLine; ctx.stroke(); ctx.restore(); }
  limb(ctx, F1.slice(1, 3), 26, C.fur, C.catLine, 6, C.furHi); paw(F1, C.fur);
  for (const L of [F1, H1]) { const q = mid(L[1], L[2], 0.4); ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, TAU); ctx.fillStyle = C.spot; ctx.fill(); }
  // head
  const hc = add(S, P(88, pose.headY - 34));
  limb(ctx, [add(S, P(30, -10)), hc], 52, C.fur, C.catLine, 6);
  ctx.save(); ctx.translate(hc.x, hc.y);
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 33, 0.05, 0, TAU); ctx.moveTo(30, -6); ctx.quadraticCurveTo(62, 2, 54, 20); ctx.quadraticCurveTo(30, 34, 10, 28);
  ctx.fillStyle = C.fur; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.catLine; ctx.stroke();
  // ear
  ctx.beginPath(); ctx.ellipse(-18, -30, 11, 13, -0.4, 0, TAU); ctx.fillStyle = C.furDark; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-17, -29, 5, 7, -0.4, 0, TAU); ctx.fillStyle = '#E9A98A'; ctx.fill();
  // muzzle light
  ctx.beginPath(); ctx.ellipse(36, 16, 18, 11, 0, 0, TAU); ctx.fillStyle = C.belly; ctx.fill();
  // chin + whisker dots
  ctx.beginPath(); ctx.ellipse(30, 27, 14, 7, 0.2, 0, TAU); ctx.fillStyle = '#FFF6E2'; ctx.fill();
  for (const [a, b] of [[38, 12], [44, 16], [40, 19]]) { ctx.beginPath(); ctx.arc(a, b, 2, 0, TAU); ctx.fillStyle = C.spot; ctx.fill(); }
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
export function spineGlow(ctx, x, y, s, pose, a) {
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
export const M_PX = 40;            // 1 metre on the track = 40 world px
export const LANE_BACK = 0, LANE_FRONT = 150;
export function drawTrack(ctx, cam, finish = true) {
  const x0 = cam.x - W / cam.z, x1 = cam.x + W / cam.z;
  // sky
  ctx.fillStyle = C.cream; ctx.fillRect(x0, -5000, x1 - x0, 5000 - 90);
  drawStands(ctx, cam, x0, x1);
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

export function withCam(ctx, cam, fn) {
  ctx.save(); ctx.translate(W / 2, H * 0.47); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); fn(); ctx.restore();
}
export const toScreen = (cam, p) => P((p.x - cam.x) * cam.z + W / 2, (p.y - cam.y) * cam.z + H * 0.47);

// camera keys: [[t, x, y, z], ...] eased segment by segment, zoom in log space
export function camKeys(t, keys, ease = E.inOutCubic) {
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
export function camMoves(t, start, moves) {
  let c = { x: start[0], y: start[1], z: start[2] };
  for (const [a, b, x, y, z, ease] of moves) {
    if (t <= a) break;
    const k = (ease || E.inOutCubic)(prog(t, a, b));
    c = { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: c.z * (z / c.z) ** k };
  }
  return c;
}

// ------------------------------------------------------------------ overlays: labels, arrows, captions
export function outlined(ctx, str, x, y, size, fillCol = '#fff', scale = 1, rot = 0) {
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
export function popScale(t, t0, t1) {
  if (t < t0 || t > t1 + 0.25) return 0;
  const a = E.outBack(prog(t, t0, t0 + 0.22), 2.2);
  const b = 1 - E.inBack(prog(t, t1, t1 + 0.22), 1.6);
  return Math.max(0, a * b);
}

export function arrowH(ctx, x0, x1, y, w, col) {
  if (x1 - x0 < 4) return;
  const head = Math.min(70, (x1 - x0) * 0.6);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y - w / 2); ctx.lineTo(x1 - head, y - w / 2); ctx.lineTo(x1 - head, y - w * 1.6); ctx.lineTo(x1, y);
  ctx.lineTo(x1 - head, y + w * 1.6); ctx.lineTo(x1 - head, y + w / 2); ctx.lineTo(x0, y + w / 2); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

export function measure(ctx, x0, x1, y, k) {
  // cyan glowing measuring bar with end ticks, grows left->right with k
  if (k <= 0) return;
  const xe = lerp(x0, x1, k);
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = THEME.glow; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(xe, y); ctx.stroke();
  ctx.strokeStyle = THEME.measure; ctx.lineWidth = 14; ctx.stroke();
  ctx.strokeStyle = '#E9FDFF'; ctx.lineWidth = 4; ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = THEME.measure;
  for (const xx of [x0, xe]) { ctx.beginPath(); ctx.moveTo(xx, y - 30); ctx.lineTo(xx, y + 30); ctx.stroke(); }
  ctx.restore();
}

export function captions(ctx, t, WORDS, VO_END) {
  if (t > VO_END + 0.15) return;
  let i = -1;
  for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const w = WORDS[i][0];
  const k = E.outBack(prog(t, WORDS[i][1] - 0.02, WORDS[i][1] + 0.1), 2.5);
  outlined(ctx, w, W / 2, H * 0.775, 118, THEME.caption, lerp(0.75, 1, k));
}

// grandstand + crowd behind the track, parallax 0.55 (drawn in world coords)
const CROWD = ['#E8312F', '#2E6FD8', '#FFD23F', '#FFFFFF', '#1F8F52', '#F28C38', '#7A4A2C', '#E9A98A', '#9B59B6'];
export function drawStands(ctx, cam, x0, x1) {
  const par = cam.x * 0.55;
  const top = -760, bot = -100;
  ctx.fillStyle = C.stand; ctx.fillRect(x0, top, x1 - x0, bot - top);
  // roof
  ctx.fillStyle = C.standDark; ctx.fillRect(x0, top - 60, x1 - x0, 60);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x0, top - 6, x1 - x0, 6);
  // crowd: rows of heads with bodies, seeded per column
  const step = 46;
  for (let row = 0; row < 11; row++) {
    const y = top + 50 + row * 56;
    ctx.fillStyle = row % 2 ? C.standDark : '#61708F'; ctx.fillRect(x0, y + 22, x1 - x0, 12);
    const i0 = Math.floor((x0 - par) / step) - 1, i1 = Math.ceil((x1 - par) / step) + 1;
    for (let i = i0; i <= i1; i++) {
      const h = M.hash01(i * 31 + row * 977, 3);
      if (h < 0.12) continue;
      const x = par + i * step + (row % 2) * 23 + (h - 0.5) * 10;
      ctx.fillStyle = CROWD[Math.floor(h * 997) % CROWD.length];
      ctx.beginPath(); ctx.roundRect(x - 15, y - 4, 30, 28, 8); ctx.fill();
      ctx.fillStyle = h > 0.55 ? '#7A4A2C' : '#E9B48E';
      ctx.beginPath(); ctx.arc(x, y - 12, 10, 0, TAU); ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(120,134,165,0.5)'; ctx.fillRect(x0, top, x1 - x0, bot - top - 38);
  // advertising board band
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x0, bot - 38, x1 - x0, 38);
  ctx.fillStyle = C.red; ctx.fillRect(x0, bot - 38, x1 - x0, 8);
}

// savanna backdrop in screen space: sky, sun, hills and acacias with parallax on scroll (px)
export function drawSavanna(ctx, scroll, horizonY) {
  ctx.fillStyle = C.sav; ctx.fillRect(0, 0, W, H);
  ctx.beginPath(); ctx.arc(W * 0.78, horizonY - 520, 120, 0, TAU); ctx.fillStyle = '#FFE59A'; ctx.fill();
  ctx.beginPath(); ctx.arc(W * 0.78, horizonY - 520, 160, 0, TAU); ctx.fillStyle = 'rgba(255,229,154,0.35)'; ctx.fill();
  // far hills
  const hill = (amp, base, col, par, freq) => {
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin((x + scroll * par) * freq) * Math.sin((x + scroll * par) * freq * 0.37 + 1)));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  hill(90, horizonY - 30, '#EDBB55', 0.08, 0.006);
  hill(60, horizonY, '#E5AE4A', 0.18, 0.009);
  // acacias
  const span = 900, off = (scroll * 0.3) % span;
  for (let i = -1; i < 3; i++) {
    const x = i * span - off + 200 + (i % 2) * 260, y = horizonY + 4, s = i % 2 ? 0.8 : 1.05;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#6E4A22'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -150); ctx.moveTo(0, -110); ctx.lineTo(-60, -190); ctx.moveTo(0, -130); ctx.lineTo(70, -200); ctx.stroke();
    ctx.fillStyle = '#7C8A35';
    for (const [a, b, rx] of [[-80, -205, 90], [20, -225, 110], [100, -205, 80]]) { ctx.beginPath(); ctx.ellipse(a, b, rx, 34, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#8E9C40';
    for (const [a, b, rx] of [[-70, -215, 60], [30, -237, 80], [100, -214, 50]]) { ctx.beginPath(); ctx.ellipse(a, b, rx, 18, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}
