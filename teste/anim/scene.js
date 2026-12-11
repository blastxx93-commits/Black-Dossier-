// Cartoon 2D desenhado 100% via código. render(t) é função pura do tempo.
const W = 1920, H = 1080;
const OL = '#2a1c14';          // contorno escuro (estilo referência)
const LW = 7;                  // espessura do contorno
let ctx;

// ---------- utilidades ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; // easeInOut
const lerp = (a, b, p) => a + (b - a) * p;
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

function shape(fill, path, lw = LW) {
  ctx.beginPath(); path(); ctx.fillStyle = fill; ctx.fill();
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function rr(x, y, w, h, r) { ctx.roundRect(x, y, w, h, r); }
function circ(x, y, r) { ctx.arc(x, y, r, 0, Math.PI * 2); }
// membro: traço grosso com contorno (braços/pernas)
function limb(pts, color, w = 22) {
  for (const [c, lw] of [[OL, w + LW * 2], [color, w]]) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
}

// ---------- cenário ----------
function sky(top, bot, horizon = H) {
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
}
function stars(t, n = 90) {
  for (let i = 0; i < n; i++) {
    const a = 0.45 + 0.55 * Math.sin(t * (0.8 + rnd(i) * 1.5) + i);
    ctx.globalAlpha = clamp(a, 0, 1) * 0.9; ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); circ(rnd(i) * (W + 400) - 200, rnd(i + 50) * 520 - 120, 1.5 + rnd(i + 9) * 2.5); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function moon(x, y, r) {
  ctx.save(); ctx.shadowColor = 'rgba(255,240,190,.55)'; ctx.shadowBlur = 80;
  shape('#f6e7b0', () => circ(x, y, r), 5); ctx.restore();
  ctx.fillStyle = '#e4d08f';
  for (const [dx, dy, rr2] of [[-.3, -.2, .18], [.25, .15, .14], [-.05, .4, .1]]) { ctx.beginPath(); circ(x + dx * r, y + dy * r, rr2 * r); ctx.fill(); }
}
function sun(x, y, r, col) {
  ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 120;
  ctx.fillStyle = col; ctx.beginPath(); circ(x, y, r); ctx.fill(); ctx.restore();
}
function cloud(x, y, s, col) {
  shape(col, () => { for (const [dx, dy, r] of [[0, 0, 60], [70, -25, 70], [150, 0, 55], [75, 20, 60]]) { ctx.moveTo(x + (dx + r) * s, y + dy * s); circ(x + dx * s, y + dy * s, r * s); } }, 0);
}
// faixas de mar com ondas que se movem
function sea(t, y0, cols, amp = 14, speed = 1) {
  cols.forEach((c, k) => {
    const y = y0 + k * 70, a = amp * (1 + k * 0.35), ph = t * speed * (0.6 + k * 0.35) * (k % 2 ? -1 : 1);
    shape(c, () => {
      ctx.moveTo(-400, H + 400); ctx.lineTo(-400, y);
      for (let x = -400; x <= W + 400; x += 20) ctx.lineTo(x, y + Math.sin(x / 140 + ph + k) * a + Math.sin(x / 57 - ph * 1.3) * a * 0.3);
      ctx.lineTo(W + 400, H + 400); ctx.closePath();
    }, k === 0 ? 5 : 0);
    // risquinhos de espuma
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const xx = ((rnd(i + k * 30) * (W + 800) + t * 30 * speed * (k % 2 ? -1 : 1)) % (W + 800)) - 400;
      const yy = y + 30 + rnd(i * 3 + k) * 40;
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 40 + rnd(i) * 40, yy); ctx.stroke();
    }
  });
}
// partículas suaves caindo/flutuando (equivalente à neve da referência)
function particles(t, col = 'rgba(255,255,255,.55)', n = 70, fall = 25) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = (rnd(i) * W + Math.sin(t * 0.6 + i) * 30) % W;
    const y = (rnd(i + 99) * H + t * fall * (0.5 + rnd(i + 7))) % H;
    ctx.beginPath(); circ(x, y, 1.5 + rnd(i + 3) * 3); ctx.fill();
  }
}

// ---------- objetos ----------
function smoke(t, x, y, s = 1, dir = -1) {
  for (let i = 0; i < 7; i++) {
    const p = ((t * 0.35 + i / 7) % 1);
    ctx.globalAlpha = (1 - p) * 0.75;
    shape('#8d8f9c', () => circ(x + dir * p * 160 * s + Math.sin(p * 6 + i) * 10, y - p * 220 * s, (18 + p * 50) * s), 4);
  }
  ctx.globalAlpha = 1;
}
function ship(t, x, y, s, tilt = 0, lights = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  // mastros
  ctx.strokeStyle = OL; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-260, -40); ctx.lineTo(-260, -260); ctx.moveTo(250, -40); ctx.lineTo(250, -240); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-260, -255); ctx.lineTo(-40, -150); ctx.lineTo(250, -235); ctx.stroke();
  // chaminé
  shape('#1f1f26', () => rr(-30, -230, 70, 140, 8));
  shape('#b8352b', () => ctx.rect(-30, -205, 70, 26), 0);
  // superestrutura
  shape('#efe3c4', () => rr(-140, -110, 280, 80, 8));
  shape('#e3d3ad', () => rr(-90, -150, 170, 44, 6));
  for (let i = 0; i < 7; i++) shape(lights ? '#ffd56a' : '#56607a', () => rr(-120 + i * 37, -88, 20, 20, 4), 3);
  // casco
  shape('#2d3442', () => { ctx.moveTo(-380, -40); ctx.lineTo(400, -40); ctx.lineTo(330, 70); ctx.lineTo(-330, 70); ctx.closePath(); });
  shape('#a8372c', () => { ctx.moveTo(-350, 30); ctx.lineTo(357, 30); ctx.lineTo(330, 70); ctx.lineTo(-330, 70); ctx.closePath(); }, 5);
  for (let i = 0; i < 9; i++) shape('#c9cfd8', () => circ(-280 + i * 70, -5, 9), 3);
  ctx.restore();
}
function explosion(t, x, y, p) { // p: 0..1 progresso
  const k = ease(clamp(p * 1.6, 0, 1));
  const fade = clamp(1.6 - p * 1.2, 0, 1);
  ctx.globalAlpha = fade;
  const blobs = [[0, 0, 140, '#f2a43a'], [-90, -60, 100, '#f7c95a'], [80, -80, 110, '#f08a2c'], [10, -150, 90, '#f7c95a'], [-40, -40, 70, '#fff0b0']];
  for (const [dx, dy, r, c] of blobs) shape(c, () => circ(x + dx * k, y + dy * k - p * 60, r * k * (1 + 0.05 * Math.sin(t * 20))), 6);
  // fagulhas
  ctx.fillStyle = '#ffd56a';
  for (let i = 0; i < 18; i++) {
    const a = rnd(i) * Math.PI - Math.PI, d = k * (200 + rnd(i + 4) * 260);
    ctx.beginPath(); circ(x + Math.cos(a) * d, y + Math.sin(a) * d + p * p * 200, 7 * (1 - p)); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function raft(t, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let i = 0; i < 6; i++) shape(i % 2 ? '#b97a45' : '#a96c3b', () => rr(-210 + i * 70, -22, 70, 44, 6), 6);
  shape('#7d4f2a', () => rr(-220, 14, 440, 18, 6), 6);
  ctx.restore();
}
function bob(t, f = 1.4, a = 8) { return Math.sin(t * f) * a; }

// personagem: cabeça redonda, olhos de ponto, contorno grosso
// pose: 'stand' | 'sit' | 'wave' | 'climb' ; opts: arm angles etc.
function person(t, x, y, s, pose, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const skin = '#f1c79b', shirt = '#f4f1ea', pants = '#3a4458', hair = '#1d1a1c';
  const breathe = Math.sin(t * 2.2) * 3;
  const thin = o.thin || 0;
  // pernas
  if (pose === 'sit') {
    limb([[-18, 0], [-10, 30], [55, 34]], pants, 26); limb([[18, 0], [25, 26], [80, 30]], pants, 26);
    shape('#5a3b26', () => rr(48, 20, 36, 22, 8), 5); shape('#5a3b26', () => rr(74, 16, 36, 22, 8), 5);
  } else if (pose === 'climb') {
    limb([[-15, 0], [-40, 50], [-30, 95]], pants, 26); limb([[15, 0], [50, 30], [70, 60]], pants, 26);
  } else {
    limb([[-16, 0], [-20, 95]], pants, 26); limb([[16, 0], [20, 95]], pants, 26);
  }
  // tronco
  shape(shirt, () => rr(-44 + thin, -120 + breathe, 88 - thin * 2, 128 - breathe, 26));
  ctx.strokeStyle = '#cfc8b8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -110 + breathe); ctx.lineTo(0, -10); ctx.stroke();
  // braços
  const sy = -100 + breathe;
  if (pose === 'wave') {
    const a = Math.sin(t * 7) * 0.45;
    limb([[38, sy], [80 + Math.sin(a) * 30, sy - 70], [70 + Math.sin(a) * 90, sy - 150 + Math.cos(a) * 10]], shirt, 24);
    shape(skin, () => circ(70 + Math.sin(a) * 90, sy - 160 + Math.cos(a) * 10, 17), 5);
    limb([[-38, sy], [-60, sy + 50], [-48, sy + 100]], shirt, 24); shape(skin, () => circ(-48, sy + 108, 15), 5);
  } else if (pose === 'climb') {
    limb([[38, sy], [90, sy + 30], [130, sy + 80]], shirt, 24); shape(skin, () => circ(132, sy + 90, 16), 5);
    limb([[-38, sy], [-20, sy + 60], [40, sy + 100]], shirt, 24); shape(skin, () => circ(46, sy + 104, 16), 5);
  } else if (o.hands) { // mãos à frente segurando algo
    limb([[38, sy], [70, sy + 50], [40, sy + 70]], shirt, 24); limb([[-38, sy], [-50, sy + 55], [-10, sy + 72]], shirt, 24);
    shape(skin, () => circ(40, sy + 74, 16), 5); shape(skin, () => circ(-12, sy + 76, 16), 5);
  } else {
    limb([[38, sy], [58, sy + 50], [50, sy + 100]], shirt, 24); shape(skin, () => circ(50, sy + 108, 15), 5);
    limb([[-38, sy], [-58, sy + 50], [-50, sy + 100]], shirt, 24); shape(skin, () => circ(-50, sy + 108, 15), 5);
  }
  // cabeça
  const hy = -175 + breathe;
  shape(skin, () => circ(0, hy, 58));
  shape(hair, () => { ctx.arc(0, hy - 4, 60, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(30, hy - 30, -10, hy - 22); ctx.quadraticCurveTo(-40, hy - 30, -58, hy - 10); ctx.closePath(); }, 5);
  // olhos (piscar)
  const blink = ((t + (o.seed || 0)) % 3.7) < 0.12;
  ctx.fillStyle = OL;
  if (blink) { ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(-26, hy + 2); ctx.lineTo(-12, hy + 2); ctx.moveTo(12, hy + 2); ctx.lineTo(26, hy + 2); ctx.stroke(); }
  else { ctx.beginPath(); circ(-19, hy, 7); circ(19, hy, 7); ctx.fill(); }
  // sobrancelhas / boca conforme emoção
  ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.beginPath();
  if (o.mood === 'scared') { ctx.moveTo(-30, hy - 22); ctx.lineTo(-10, hy - 28); ctx.moveTo(30, hy - 22); ctx.lineTo(10, hy - 28); ctx.stroke(); shape('#7a2e2a', () => ctx.ellipse(0, hy + 28, 10, 13, 0, 0, Math.PI * 2), 4); }
  else if (o.mood === 'sad') { ctx.moveTo(-30, hy - 20); ctx.lineTo(-12, hy - 25); ctx.moveTo(30, hy - 20); ctx.lineTo(12, hy - 25); ctx.stroke(); ctx.beginPath(); ctx.arc(0, hy + 36, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  else if (o.mood === 'focus') { ctx.moveTo(-30, hy - 18); ctx.lineTo(-10, hy - 14); ctx.moveTo(30, hy - 18); ctx.lineTo(10, hy - 14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8, hy + 28); ctx.lineTo(8, hy + 28); ctx.stroke(); }
  else { ctx.stroke(); ctx.beginPath(); ctx.arc(0, hy + 18, 12, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  // bochechas
  ctx.fillStyle = 'rgba(230,120,110,.35)'; ctx.beginPath(); circ(-34, hy + 18, 9); circ(34, hy + 18, 9); ctx.fill();
  ctx.restore();
}
function tin(x, y) { shape('#b8c1c9', () => rr(x, y, 60, 50, 6)); shape('#d84b3b', () => ctx.rect(x, y + 14, 60, 18), 0); ctx.strokeStyle = OL; ctx.lineWidth = 5; ctx.strokeRect(x, y, 60, 50); }
function canister(x, y) { shape('#4b7a96', () => rr(x, y, 46, 70, 10)); shape('#3a5f75', () => rr(x + 12, y - 14, 22, 16, 4), 5); }
function bubbles(t, x, y, n = 16) {
  for (let i = 0; i < n; i++) {
    const p = (t * 0.5 + rnd(i)) % 1;
    ctx.globalAlpha = 1 - p;
    shape('rgba(220,240,255,.5)', () => circ(x + (rnd(i + 3) - .5) * 300 + Math.sin(p * 8 + i) * 12, y - p * 260, 6 + rnd(i) * 10), 3);
  }
  ctx.globalAlpha = 1;
}
function debris(t, x, y, n = 7) {
  for (let i = 0; i < n; i++) {
    ctx.save(); ctx.translate(x + (rnd(i) - .5) * 900, y + rnd(i + 5) * 50 + Math.sin(t * 1.3 + i) * 7); ctx.rotate(rnd(i + 2) + Math.sin(t + i) * .1);
    shape('#8a5a33', () => rr(-50, -9, 100 * (0.5 + rnd(i + 8)), 18, 4), 5); ctx.restore();
  }
}
function bird(t, x, y, s) {
  const f = Math.sin(t * 6) * 0.5;
  ctx.strokeStyle = OL; ctx.lineWidth = 4 * s; ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 10 * s * f); ctx.quadraticCurveTo(x - 10 * s, y - 14 * s, x, y); ctx.quadraticCurveTo(x + 10 * s, y - 14 * s, x + 24 * s, y - 10 * s * f); ctx.stroke();
}

// ---------- câmera suave (sem tremor: transform contínuo, sub-pixel) ----------
function camera(p, from, to) { // from/to: [zoom, cx, cy]
  const e = ease(p);
  const z = lerp(from[0], to[0], e), cx = lerp(from[1], to[1], e), cy = lerp(from[2], to[2], e);
  CAM = { z, cx, cy }; L(1);
}
let CAM = { z: 1, cx: 960, cy: 540 };
// L(d): camada com profundidade d (0 = infinito/parado, 1 = primeiro plano)
function L(d) {
  const z = 1 + (CAM.z - 1) * d, cx = 960 + (CAM.cx - 960) * d, cy = 540 + (CAM.cy - 540) * d;
  ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
}

// ---------- cenas ----------
const SCENES = [
  // 0 navio à noite
  (t, p) => {
    camera(p, [1.0, 960, 540], [1.12, 1000, 520]);
    L(0.25); sky('#0d1630', '#2a3a66', 640); stars(t); moon(1500, 200, 80);
    cloud(300, 220, 1.2, 'rgba(70,85,130,.6)'); cloud(1100 - t * 8, 150, 0.9, 'rgba(70,85,130,.5)');
    L(0.6); sea(t, 640, ['#1d2c55', '#18254a', '#121c3a'], 10);
    L(1);
    const sx = 760 + t * 22;
    smoke(t, sx + 5, 680 + bob(t, 1, 4) - 230 * 0.9, 0.9);
    ship(t, sx, 690 + bob(t, 1, 4), 0.9, Math.sin(t * 1) * 0.012);
    sea(t, 760, ['#18254a'], 10);
  },
  // 1 torpedo / explosão
  (t, p) => {
    camera(p, [1.15, 960, 560], [1.05, 960, 540]);
    L(0.25); sky('#0d1630', '#33355a', 640); stars(t, 60);
    const tb = t - EV.boom, flash = tb < 0 ? 0 : clamp(1 - tb * 2.2, 0, 1);
    L(0.6); sea(t, 640, ['#1d2c55', '#18254a', '#121c3a'], 12);
    L(1);
    smoke(t, 965, 450, 1.0);
    ship(t, 960, 700, 1.0, 0.02 + p * 0.03, true);
    if (tb > 0) { explosion(t, 1150, 690, clamp(tb / 2.2, 0, 1)); ctx.globalAlpha = clamp(tb * 3, 0, 1); smoke(t * 1.4, 1150, 620, 1.4, 1); ctx.globalAlpha = 1; }
    sea(t, 770, ['#18254a'], 12);
    if (flash > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,220,160,${flash * 0.6})`; ctx.fillRect(0, 0, W, H); }
  },
  // 2 navio afundando
  (t, p) => {
    camera(p, [1.0, 960, 540], [1.1, 960, 600]);
    L(0.25); sky('#0b1228', '#232d52', 640); stars(t, 50); moon(380, 180, 60);
    L(0.6); sea(t, 640, ['#1d2c55', '#18254a'], 14);
    L(1);
    const k = ease(p);
    ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, W + 800, 1100 + 400 - 20); ctx.clip();
    ship(t, 980, 700 + k * 420, 1.0, 0.25 + k * 0.35, false);
    ctx.restore();
    bubbles(t, 1000, 760);
    sea(t, 720, ['#18254a', '#121c3a'], 14);
    debris(t, 980, 760);
  },
  // 3 Poon Lim sobe na jangada (noite)
  (t, p) => {
    camera(p, [1.15, 900, 600], [1.3, 940, 560]);
    L(0.25); sky('#0b1228', '#2b3966', 600); stars(t, 70); moon(1550, 170, 60);
    L(0.6); sea(t, 600, ['#1d2c55', '#18254a'], 12);
    L(1);
    const b = bob(t), r = Math.sin(t * 1.4) * 0.03;
    debris(t + 3, 900, 640, 4);
    ctx.save(); ctx.translate(0, b);
    raft(t, 960, 760, 1.1, r);
    const climb = ease(clamp(p * 1.3, 0, 1));
    person(t, lerp(860, 940, climb), lerp(800, 690, climb), 1.0, climb < 0.85 ? 'climb' : 'stand', { mood: 'scared' });
    ctx.restore();
    sea(t, 790, ['#18254a', '#121c3a'], 12);
    particles(t, 'rgba(200,220,255,.35)', 40, 15);
  },
  // 4 amanhecer, água e biscoitos
  (t, p) => {
    camera(p, [1.2, 960, 560], [1.05, 960, 540]);
    L(0.25); sky('#f2a65a', '#fbe0a6', 620); sun(1350, 610 - p * 60, 110, '#ffd66b');
    cloud(200 + t * 10, 200, 1, 'rgba(255,236,200,.8)'); cloud(1500 - t * 6, 150, .8, 'rgba(255,236,200,.7)');
    L(0.6); sea(t, 620, ['#3e6f96', '#2f5c82', '#244b6c'], 8, 0.7);
    L(1);
    const b = bob(t, 1.1, 6), r = Math.sin(t * 1.1) * 0.02;
    ctx.save(); ctx.translate(0, b); ctx.translate(960, 790); ctx.rotate(r); ctx.translate(-960, -790);
    raft(t, 960, 790, 1.2, 0);
    tin(1080, 717); canister(1170, 698);
    person(t, 860, 745, 0.95, 'sit', { mood: 'sad', seed: 1 });
    ctx.restore();
    sea(t, 830, ['#244b6c'], 8, 0.7);
    particles(t, 'rgba(255,255,255,.35)', 30, 10);
  },
  // 5 close: prego vira anzol
  (t, p) => {
    camera(p, [1.0, 960, 540], [1.08, 960, 520]);
    L(0.25); sky('#7ec3e6', '#d4eef7', 700);
    cloud(200 + t * 12, 220, 1.2, '#ffffff'); cloud(1400 + t * 8, 160, 1, '#ffffff');
    L(0.6); sea(t, 700, ['#3f8fbf', '#2f78a8'], 8, 0.6);
    L(1);
    ctx.save(); ctx.translate(0, bob(t, 1.2, 5));
    raft(t, 960, 1060, 2.4, 0);
    person(t, 960, 820, 2.3, 'stand', { mood: 'focus', hands: true, seed: 2 });
    // prego dobrando
    const k = ease(clamp((p - 0.15) / 0.6, 0, 1));
    const hx = 960 + 30, hy = 820 + (-100 + 74) * 2.3 - 10;
    ctx.lineCap = 'round';
    for (const [c, w] of [[OL, 18], ['#c4ccd4', 9]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(hx - 150, hy);
      ctx.lineTo(hx + 20, hy);
      ctx.quadraticCurveTo(hx + 20 + 90 * (1 - k) + 70 * k, hy - 0 - 60 * k, hx + 20 + 120 * (1 - k) + 10 * k, hy - 70 * k);
      ctx.stroke();
    }
    shape('#9aa3ab', () => rr(hx - 166, hy - 14, 18, 28, 4), 5);
    ctx.restore();
    // brilho ao terminar
    if (k > 0.98) { const g = clamp((p - 0.75) * 6, 0, 1); ctx.globalAlpha = g * (0.6 + 0.4 * Math.sin(t * 8)); ctx.fillStyle = '#fff'; ctx.beginPath(); circ(1060, 680, 16); ctx.fill(); ctx.globalAlpha = 1; }
  },
  // 6 navio passa e não para
  (t, p) => {
    camera(p, [1.05, 900, 540], [1.15, 1050, 520]);
    L(0.25); sky('#7ec3e6', '#d4eef7', 600);
    cloud(300, 200, 1, '#fff'); cloud(1300, 140, 1.1, '#fff');
    L(0.6); sea(t, 600, ['#3f8fbf', '#2f78a8', '#256a98'], 8, 0.6);
    L(1);
    const sx = 1200 + p * 420;
    smoke(t, sx + 2, 580 - 200 * 0.25, 0.25, 1); ship(t, sx, 590, 0.25, 0, false);
    ctx.save(); ctx.translate(0, bob(t, 1.3, 6));
    raft(t, 620, 830, 0.9, Math.sin(t * 1.3) * 0.03);
    person(t, 620, 790, 0.85, 'wave', { mood: 'scared', thin: 6, seed: 3 });
    ctx.restore();
    sea(t, 860, ['#256a98'], 8, 0.6);
  },
  // 7 pôr do sol, 133 dias
  (t, p) => {
    camera(p, [1.25, 960, 640], [1.0, 960, 540]);
    L(0.25); sky('#4a2f6b', '#f3955a', 640); sun(960, 600 + p * 40, 150, '#ffb25a');
    cloud(250, 260, 1.3, 'rgba(255,170,140,.55)'); cloud(1450, 220, 1.1, 'rgba(255,170,140,.5)');
    bird(t, 700 + t * 30, 330, 1); bird(t + 1, 760 + t * 30, 360, .8);
    L(0.6); sea(t, 640, ['#7a4a78', '#5a3a68', '#3e2a55'], 6, 0.5);
    L(1);
    ctx.save(); ctx.translate(0, bob(t, 1, 4));
    raft(t, 960, 700, 0.35, Math.sin(t) * 0.03);
    person(t, 960, 688, 0.3, 'sit', { seed: 4 });
    ctx.restore();
    sea(t, 760, ['#3e2a55'], 6, 0.5);
  },
];


// ---------- DESTAQUES (motion graphics para informações-chave) ----------
// Cada vídeo usa UM pacote (THEME) diferente: muda cores, forma e animação de entrada.
const THEMES = {
  maritimo:  { bg: '#f4ead2', fg: '#1d2c55', acc: '#c0392b', enter: 'spring',  font: '900' }, // etiqueta de bordo, entra com mola
  dossie:    { bg: '#e9dcc0', fg: '#2a1c14', acc: '#9e1b1b', enter: 'stamp',   font: '900' }, // carimbo batendo
  blueprint: { bg: '#1f4f86', fg: '#eaf4ff', acc: '#ffd34d', enter: 'draw',    font: '800' }, // linhas se desenhando
  pergaminho:{ bg: '#efd9a7', fg: '#4a2e14', acc: '#b8860b', enter: 'unroll',  font: '800' }, // pergaminho desenrolando
};
let THEME = THEMES.maritimo, HLS = [], EV = { boom: 0 };
const spring = x => 1 - Math.cos(x * Math.PI * 2.5) * Math.exp(-6 * x);
function hlEnter(age, dur, x, y, drawFn) {
  const th = THEME, pin = clamp(age / 0.45, 0, 1), pout = clamp((dur - age) / 0.25, 0, 1);
  ctx.save(); ctx.translate(x, y);
  let s = 1, r = 0, clipW = 1;
  if (th.enter === 'spring') { s = spring(pin); r = (1 - spring(pin)) * -0.15; }
  else if (th.enter === 'stamp') { const k = clamp(age / 0.18, 0, 1); s = lerp(2.4, 1, ease(k)); r = -0.07;
    if (k >= 1) { const q = clamp((age - 0.18) / 0.4, 0, 1); ctx.globalAlpha = (1 - q) * 0.6; ctx.strokeStyle = th.acc; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 260 + q * 120, 90 + q * 60, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; } }
  else if (th.enter === 'draw' || th.enter === 'unroll') clipW = ease(pin);
  s *= lerp(0.85, 1, pout); ctx.globalAlpha = pout;
  ctx.rotate(r); ctx.scale(s, s);
  if (clipW < 1) { ctx.beginPath(); ctx.rect(-700 * clipW, -400, 1400 * clipW, 800); ctx.clip(); }
  // flutuação sutil enquanto está na tela (sem tremor)
  ctx.translate(0, Math.sin(age * 2) * 4);
  drawFn(age); ctx.restore();
}
function card(w, h, title, sub) {
  const th = THEME;
  ctx.font = `${th.font} ${sub ? 64 : 76}px "Inter Display", Inter, sans-serif`;
  w = Math.max(w, ctx.measureText(title).width + 90);
  shape(th.acc, () => rr(-w / 2 + 10, -h / 2 + 12, w, h, 18), 0);          // sombra deslocada
  shape(th.bg, () => rr(-w / 2, -h / 2, w, h, 18));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = th.fg;
  ctx.font = `${th.font} ${sub ? 64 : 76}px "Inter Display", Inter, sans-serif`;
  ctx.fillText(title, 0, sub ? -18 : 4);
  if (sub) { ctx.font = `700 34px "Inter Display", Inter, sans-serif`; ctx.fillStyle = th.acc; ctx.fillText(sub, 0, 40); }
}
const HL_TYPES = {
  // data/local: cartão no topo
  date: (h, age) => hlEnter(age, h.dur, 960, 150, () => card(760, 150, h.text, h.sub)),
  // cronômetro: relógio que se preenche + texto
  timer: (h, age) => hlEnter(age, h.dur, 1500, 230, (a) => {
    const k = clamp(a / (h.dur - 0.3), 0, 1);
    shape(THEME.bg, () => circ(0, 0, 110));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 92, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.fillStyle = THEME.acc; ctx.fill();
    ctx.strokeStyle = OL; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); const ang = -Math.PI / 2 + k * Math.PI * 2; ctx.lineTo(Math.cos(ang) * 80, Math.sin(ang) * 80); ctx.stroke();
    shape(OL, () => circ(0, 0, 9), 0);
    ctx.translate(0, 175); card(400, 90, h.text);
  }),
  // nome: etiqueta com linha apontando para o personagem (tx,ty em tela)
  name: (h, age) => {
    const k = ease(clamp(age / 0.5, 0, 1)), out = clamp((h.dur - age) / 0.25, 0, 1);
    ctx.globalAlpha = out; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(h.tx, h.ty); ctx.lineTo(lerp(h.tx, h.x - 260, k), lerp(h.ty, h.y + 40, k)); ctx.stroke(); ctx.setLineDash([]);
    shape('#fff', () => circ(h.tx, h.ty, 10 * k), 5); ctx.globalAlpha = 1;
    if (age > 0.3) hlEnter(age - 0.3, h.dur - 0.3, h.x, h.y, () => card(520, 150, h.text, h.sub));
  },
  // contador grande que rola até o número
  counter: (h, age) => hlEnter(age, h.dur, 960, 330, () => {
    const k = 1 - Math.pow(1 - clamp(age / 1.6, 0, 1), 3), n = Math.round(k * h.value);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 230px "Inter Display", Inter, sans-serif`;
    ctx.lineJoin = 'round'; ctx.lineWidth = 24; ctx.strokeStyle = OL; ctx.strokeText(n, 0, 0);
    ctx.fillStyle = THEME.bg; ctx.fillText(n, 0, 0);
    ctx.translate(0, 150); card(420, 80, h.text);
  }),
};
function highlights(T) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const h of HLS) if (T >= h.start && T < h.start + h.dur) HL_TYPES[h.type](h, T - h.start);
}

// ---------- legendas (estilo referência: CAIXA ALTA, branco, contorno escuro, pop-in) ----------
let CAPS = []; // [{start,end,text}]
function caption(T) {
  const c = CAPS.find(c => T >= c.start && T < c.end); if (!c) return;
  const age = T - c.start, s = 0.85 + 0.15 * ease(clamp(age / 0.12, 0, 1));
  ctx.setTransform(s, 0, 0, s, W / 2 * (1 - s), (H - 150) * (1 - s));
  ctx.font = '900 92px "Inter Display", Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#141019'; ctx.strokeText(c.text, W / 2, H - 150);
  ctx.fillStyle = '#ffffff'; ctx.fillText(c.text, W / 2, H - 150);
}

let TIMES = []; // [{start,dur}]
window.setup = (times, caps, hls, theme, ev) => { EV = ev || EV; TIMES = times; CAPS = caps; HLS = hls || []; THEME = THEMES[theme] || THEMES.maritimo; };
window.render = (T) => {
  const cv = document.getElementById('c'); ctx = cv.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  let i = TIMES.findIndex(s => T >= s.start && T < s.start + s.dur); if (i < 0) i = TIMES.length - 1;
  const lt = T - TIMES[i].start, p = clamp(lt / TIMES[i].dur, 0, 1);
  ctx.save(); SCENES[i](lt, p); ctx.restore();
  // vinheta leve
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  highlights(T);
  caption(T);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};
