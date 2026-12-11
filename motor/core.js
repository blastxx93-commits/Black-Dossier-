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
  const skin = o.skin || '#f1c79b', shirt = o.shirt || '#f4f1ea', pants = o.pants || '#3a4458', hair = o.hair || '#1d1a1c';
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
  if (o.skirt) shape('#b08a55', () => { ctx.moveTo(-46, -20); ctx.lineTo(46, -20); ctx.lineTo(58, 50); ctx.lineTo(-58, 50); ctx.closePath(); });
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
  else if (o.mood === 'happy') { ctx.stroke(); shape('#7a2e2a', () => { ctx.arc(0, hy + 18, 18, 0, Math.PI); ctx.closePath(); }, 4); }
  else { ctx.stroke(); ctx.beginPath(); ctx.arc(0, hy + 18, 12, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  if (o.hat) shape(o.hat === true ? '#e2c27a' : o.hat, () => { ctx.ellipse(0, hy - 40, 92, 18, 0, 0, Math.PI * 2); ctx.moveTo(-40, hy - 44); ctx.quadraticCurveTo(0, hy - 110, 40, hy - 44); });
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


// ---------- DESTAQUES (motion graphics para informações-chave) ----------
// Cada vídeo usa UM pacote (THEME) diferente: muda cores, forma e animação de entrada.
const THEMES = {
  maritimo:  { bg: '#f4ead2', fg: '#1d2c55', acc: '#c0392b', enter: 'spring',  font: '900' }, // etiqueta de bordo, entra com mola
  dossie:    { bg: '#e9dcc0', fg: '#2a1c14', acc: '#9e1b1b', enter: 'stamp',   font: '900' }, // carimbo batendo
  blueprint: { bg: '#1f4f86', fg: '#eaf4ff', acc: '#ffd34d', enter: 'draw',    font: '800' }, // linhas se desenhando
  pergaminho:{ bg: '#efd9a7', fg: '#4a2e14', acc: '#b8860b', enter: 'unroll',  font: '800' }, // pergaminho desenrolando
  gelo:      { bg: '#e8f4fb', fg: '#1d3f5e', acc: '#6fb7e0', enter: 'freeze',  font: '900' }, // cristaliza: surge borrado e "congela" com rachaduras
  tesouro:   { bg: '#f2dfae', fg: '#3a2210', acc: '#9e1b1b', enter: 'seal',    font: '900' }, // selo de cera carimbando + cartão de mapa antigo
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
  else if (th.enter === 'freeze') { s = lerp(1.15, 1, ease(pin)); ctx.globalAlpha = pin; if (pin < 1) ctx.filter = `blur(${(1 - pin) * 14}px)`; }
  else if (th.enter === 'seal') { s = spring(pin); r = 0.04; }
  s *= lerp(0.85, 1, pout); ctx.globalAlpha = Math.min(ctx.globalAlpha, pout);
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
  if (th.enter === 'freeze') { ctx.filter = 'none'; ctx.strokeStyle = 'rgba(111,183,224,.9)'; ctx.lineWidth = 3; for (const [x0, y0, d] of [[-w / 2, -h / 2, 1], [w / 2, h / 2, -1]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + d * 40, y0 + d * 18); ctx.lineTo(x0 + d * 62, y0 + d * 10); ctx.moveTo(x0 + d * 40, y0 + d * 18); ctx.lineTo(x0 + d * 52, y0 + d * 40); ctx.stroke(); } }
  if (th.enter === 'seal') { shape('#9e1b1b', () => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr2 = i % 2 ? 34 : 40; ctx.lineTo(w / 2 - 10 + Math.cos(a) * rr2, -h / 2 + 10 + Math.sin(a) * rr2); } ctx.closePath(); }, 4); shape('#b83030', () => circ(w / 2 - 10, -h / 2 + 10, 20), 3); }
}
const HL_TYPES = {
  // etiqueta simples (canto superior esquerdo)
  label: (h, age) => { ctx.font = `${THEME.font} ${h.sub ? 64 : 76}px "Inter Display", Inter, sans-serif`; const w = Math.max(560, ctx.measureText(h.text).width + 90); const x = Math.max(520, w / 2 + 70); hlEnter(age, h.dur, Math.min(x, 960), 170, () => card(560, h.sub ? 150 : 120, h.text, h.sub)); },
  // botão de inscrição: entra, cursor clica, vira "INSCRITO"
  subscribe: (h, age) => hlEnter(age, h.dur, 960, 690, (a) => {
    const done = a > 1.3, w = 560;
    shape(done ? '#6b6b6b' : '#d62d20', () => rr(-w / 2, -60, w, 120, 60));
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 58px "Inter Display", Inter, sans-serif'; ctx.fillText(done ? 'INSCRITO ✓' : 'INSCREVA-SE', 20, 4);
    // sino
    shape('#ffd34d', () => { ctx.arc(w / 2 + 70, -6, 34, Math.PI, 0); ctx.lineTo(w / 2 + 112, 34); ctx.lineTo(w / 2 + 28, 34); ctx.closePath(); });
    const k = clamp((a - 0.5) / 0.7, 0, 1), cx = lerp(420, 120, ease(k)), cy = lerp(200, 30, ease(k)), press = a > 1.2 && a < 1.4 ? 0.85 : 1;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(press, press);
    shape('#fff', () => { ctx.moveTo(0, 0); ctx.lineTo(0, 70); ctx.lineTo(18, 54); ctx.lineTo(32, 84); ctx.lineTo(44, 78); ctx.lineTo(30, 50); ctx.lineTo(54, 50); ctx.closePath(); }, 5);
    ctx.restore();
  }),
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

// ---------- linha do tempo por PLANOS ----------
// SHOTS: [{start, dur, scene, k (plano dentro da cena), sceneStart, sceneDur}]
let SHOTS = [];
window.setup = (shots, caps, hls, theme, ev) => { SHOTS = shots; CAPS = caps; HLS = hls || []; THEME = THEMES[theme] || THEMES.maritimo; EV = ev || EV; };
window.render = (T) => {
  const cv = document.getElementById('c'); ctx = cv.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  let i = SHOTS.findIndex(s => T >= s.start && T < s.start + s.dur); if (i < 0) i = SHOTS.length - 1;
  const sh = SHOTS[i], sc = window.SCENES[sh.scene];
  const st = { t: T - sh.sceneStart, p: clamp((T - sh.sceneStart) / sh.sceneDur, 0, 1),
               lt: T - sh.start, lp: clamp((T - sh.start) / sh.dur, 0, 1), k: sh.k, n: sh.n, T };
  // câmera: cada plano usa um enquadramento da cena e deriva suavemente (sem tremor)
  const fr = sc.shots || [[1, 960, 540]], f = fr[sh.k % fr.length];
  const dz = (sh.k % 2 ? -1 : 1) * 0.05, dx = ((sh.k * 37) % 3 - 1) * 40;
  ctx.save(); camera(st.lp, [f[0], f[1], f[2]], [f[0] * (1 + dz), f[1] + dx, f[2]]);
  sc.draw(st.t, st); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  highlights(T); caption(T);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};
