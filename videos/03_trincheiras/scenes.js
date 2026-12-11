// Cenas do vídeo 03 — A vida nas trincheiras da Primeira Guerra
const UNI = { br: ['#8a7d55', '#6e6444'], de: ['#6f7768', '#565c50'], fr: ['#7f95b5', '#5f7595'], pt: ['#7a7a5a', '#5e5e44'], au: ['#8a7a50', '#6e6040'] };
const EARTH = '#6b5236', EARTH2 = '#5a432b', MUD = '#5e4a32';
function txt(s, x, y, size = 60, col = '#fff', align = 'center', stroke = true, font = '900') {
  ctx.font = `${font} ${size}px "Inter Display",sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (stroke) { ctx.lineWidth = size / 6; ctx.strokeStyle = OL; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function helmet(x, y, s, side) {
  if (side === 'de') shape('#5d6457', () => { ctx.moveTo(x - 66 * s, y + 4 * s); ctx.quadraticCurveTo(x - 70 * s, y - 70 * s, x, y - 72 * s); ctx.quadraticCurveTo(x + 70 * s, y - 70 * s, x + 66 * s, y + 4 * s); ctx.lineTo(x + 76 * s, y + 18 * s); ctx.lineTo(x - 76 * s, y + 18 * s); ctx.closePath(); });
  else if (side === 'fr') { shape('#7189ab', () => { ctx.ellipse(x, y - 8 * s, 80 * s, 16 * s, 0, 0, Math.PI * 2); }); shape('#7f95b5', () => { ctx.arc(x, y - 10 * s, 58 * s, Math.PI, 0); ctx.closePath(); }); shape('#7189ab', () => rr(x - 8 * s, y - 84 * s, 16 * s, 30 * s, 6)); }
  else { shape('#7a7050', () => ctx.ellipse(x, y - 14 * s, 92 * s, 20 * s, 0, 0, Math.PI * 2)); shape('#857a58', () => { ctx.arc(x, y - 18 * s, 50 * s, Math.PI, 0); ctx.closePath(); }); }
}
function soldier(t, x, y, s, pose, side = 'br', o = {}) {
  const u = UNI[side] || UNI.br; person(t, x, y, s, pose, Object.assign({ shirt: u[0], pants: u[1], hair: '#3a2a1e', seed: Math.round(x) % 7 }, o));
  if (!o.noHelmet) helmet(x * 1 + (o.flip ? 0 : 0), y + (-175 - 30) * s + (pose === 'sit' ? 0 : 0) + Math.sin(t * 2.2) * 3 * s, s, side);
}
function wire(t, x0, x1, y, col = '#4a4a4a') {
  ctx.strokeStyle = col; ctx.lineWidth = 4;
  for (let x = x0; x < x1; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y - 70); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 40, y); ctx.lineTo(x + 20, y - 70); ctx.stroke(); }
  for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = x0; x <= x1; x += 15) ctx.lineTo(x, y - 20 - k * 18 + Math.sin(x / 25 + k) * 10); ctx.stroke(); }
  ctx.fillStyle = col; for (let x = x0; x < x1; x += 30) { ctx.beginPath(); circ(x, y - 30 + Math.sin(x) * 10, 3); ctx.fill(); }
}
function sandbags(x, y, w, rows = 3, col = '#b8a77a') { for (let r = 0; r < rows; r++) for (let i = 0; i < w / 90; i++) shape(col, () => rr(x + i * 90 + (r % 2) * 45, y - (r + 1) * 40, 90, 40, 14), 4); }
// trincheira em corte lateral: chão em gy, fundo em gy+300
function trench(t, gy = 560, opt = {}) {
  const sk = opt.sky || ['#9fb3c4', '#d9d6c8']; L(0.25); sky(sk[0], sk[1], gy); if (opt.stars) stars(t, 70); if (opt.moon) moon(1500, 160, 55); L(0.6);
  shape(EARTH2, () => { ctx.moveTo(-400, gy); for (let x = -400; x <= 2320; x += 60) ctx.lineTo(x, gy - 10 - Math.sin(x / 200) * 14); ctx.lineTo(2320, H + 400); ctx.lineTo(-400, H + 400); ctx.closePath(); }); if (!opt.noWire) wire(t, -300, 2300, gy - 6); L(1);
  shape(EARTH, () => ctx.rect(-400, gy + 40, W + 800, H + 400));
  shape('#3e2f20', () => rr(-400, gy + 60, W + 800, 330, 0), 0); // interior escuro da trincheira
  sandbags(-400, gy + 60, 2800, 3);
  shape('#8a6a3a', () => ctx.rect(-400, gy + 300, W + 800, 30)); for (let x = -400; x < 2320; x += 70) shape('#7a5a30', () => ctx.rect(x, gy + 300, 50, 30), 3); // estrado
  shape(EARTH, () => ctx.rect(-400, gy + 330, W + 800, 600));
  if (opt.water) { ctx.globalAlpha = 0.85; shape('#6a6a5a', () => { ctx.moveTo(-400, H + 400); ctx.lineTo(-400, gy + 330 - opt.water); for (let x = -400; x <= 2320; x += 20) ctx.lineTo(x, gy + 330 - opt.water + Math.sin(x / 50 + t * 2) * 4); ctx.lineTo(2320, H + 400); ctx.closePath(); }, 4); ctx.globalAlpha = 1; }
  return gy + 300; // altura do piso
}
function rat(t, x, y, s = 1, flip = false) { ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.strokeStyle = '#7a6a6a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-90, -10 + Math.sin(t * 8) * 8, -110, 10); ctx.stroke(); shape('#6a5a5a', () => ctx.ellipse(0, -10, 45, 24, 0, 0, Math.PI * 2)); shape('#6a5a5a', () => { ctx.moveTo(30, -25); ctx.lineTo(75, -5); ctx.lineTo(30, 5); ctx.closePath(); }); shape('#d9a0a0', () => circ(28, -32, 10), 3); ctx.fillStyle = OL; ctx.beginPath(); circ(55, -12, 4); ctx.fill(); ctx.restore(); }
function balloon(t, x, y, s = 1) { ctx.save(); ctx.translate(x, y + Math.sin(t) * 10); ctx.scale(s, s); shape('#c9b88a', () => ctx.ellipse(0, 0, 140, 60, 0, 0, Math.PI * 2)); shape('#b8a77a', () => { ctx.moveTo(-140, 0); ctx.lineTo(-190, -40); ctx.lineTo(-190, 40); ctx.closePath(); }); ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, 120); ctx.moveTo(0, 150); ctx.lineTo(0, 900); ctx.stroke(); shape('#8a6a40', () => rr(-25, 110, 50, 40, 4), 4); ctx.restore(); }
function flare(t, x, y) { ctx.save(); ctx.shadowColor = '#fff3b0'; ctx.shadowBlur = 80; shape('#fff3b0', () => circ(x, y + Math.sin(t) * 6, 14), 3); ctx.restore(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff3b0'; ctx.beginPath(); circ(x, y, 400); ctx.fill(); ctx.globalAlpha = 1; }
function mg(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape('#3a3a3a', () => rr(-120, -40, 240, 50, 8)); shape('#2a2a2a', () => rr(100, -26, 160, 20, 6)); shape('#4a4a4a', () => rr(-60, -90, 90, 50, 8)); ctx.strokeStyle = OL; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-60, 10); ctx.lineTo(-110, 110); ctx.moveTo(40, 10); ctx.lineTo(90, 110); ctx.stroke(); ctx.restore(); }
function shellCrater(x, y, w, water = true) { shape(EARTH2, () => ctx.ellipse(x, y, w, w * 0.28, 0, 0, Math.PI * 2)); if (water) shape('#6f7f7a', () => ctx.ellipse(x, y + 4, w * 0.75, w * 0.18, 0, 0, Math.PI * 2), 4); }
function deadTree(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape('#3a2e24', () => { ctx.moveTo(-14, 0); ctx.lineTo(-8, -260); ctx.lineTo(-40, -330); ctx.lineTo(-4, -290); ctx.lineTo(4, -380); ctx.lineTo(12, -260); ctx.lineTo(40, -300); ctx.lineTo(16, -220); ctx.lineTo(14, 0); ctx.closePath(); }, 5); ctx.restore(); }
function skyGrey(t) { L(0.25); sky('#6f7782', '#a9aeb2', 640); L(1); }
// mapa da Frente Ocidental (lon -6..12, lat 55..42)
const EM = { x: lo => (lo + 6) / 18 * 1920, y: la => (55 - la) / 13 * 1080 };
const EU = { cont: [[-4.7, 48.4], [-1.6, 48.6], [-1.2, 49.7], [0.2, 49.5], [1.6, 50.2], [1.6, 50.9], [2.5, 51.1], [3.4, 51.4], [4.2, 51.9], [4.7, 52.9], [6.8, 53.4], [8.6, 53.9], [8.9, 55.5], [13, 55.5], [13, 41], [-7, 41], [-7, 43.5], [-1.8, 43.4], [-1.2, 46], [-2.4, 47.2], [-4.7, 48.4]],
  gb: [[1.4, 51.2], [0.9, 50.95], [-1.5, 50.6], [-5.7, 50.0], [-5, 51.6], [-3, 51.5], [-4.5, 53.3], [-3, 54.3], [-1.5, 55.5], [0.5, 55.5], [0.1, 53.2], [1.7, 52.7], [1.4, 51.2]] };
const FRONT = [[2.75, 51.13], [2.88, 50.85], [2.77, 50.29], [2.65, 50.0], [3.0, 49.58], [3.32, 49.38], [4.03, 49.25], [5.38, 49.16], [5.54, 48.9], [6.4, 48.7], [7.0, 48.0], [7.2, 47.5]];
function euroMap() {
  ctx.fillStyle = '#4a6f8f'; ctx.fillRect(-400, -400, W + 800, H + 800);
  for (const k in EU) shape('#d9c9a0', () => { EU[k].forEach(([lo, la], i) => i ? ctx.lineTo(EM.x(lo), EM.y(la)) : ctx.moveTo(EM.x(lo), EM.y(la))); ctx.closePath(); }, 6);
  txt('MAR DO NORTE', EM.x(3.6), EM.y(53.6), 40, '#e9f2f8'); txt('FRANÇA', EM.x(1.5), EM.y(47.2), 46, '#7a6a4a', 'center', false); txt('ALEMANHA', EM.x(9.5), EM.y(51.2), 46, '#7a6a4a', 'center', false); txt('SUÍÇA', EM.x(8.3), EM.y(46.8), 34, '#7a6a4a', 'center', false);
}
function frontLine(p, col = '#b8352b') {
  const P = FRONT.map(([lo, la]) => [EM.x(lo), EM.y(la)]); let len = 0; const sg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); sg.push(d); len += d; }
  for (const [c, w] of [[OL, 20], [col, 11]]) { let left = len * p; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length && left > 0; i++) { const f = Math.min(1, left / sg[i - 1]); ctx.lineTo(lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)); left -= sg[i - 1]; } ctx.stroke(); }
}
function arrow(x0, y0, x1, y1, col, p = 1, w = 30) { const x = lerp(x0, x1, p), y = lerp(y0, y1, p), a = Math.atan2(y1 - y0, x1 - x0); ctx.lineCap = 'round'; for (const [c, ww] of [[OL, w + 12], [col, w]]) { ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x - Math.cos(a) * 30, y - Math.sin(a) * 30); ctx.stroke(); } shape(col, () => { ctx.moveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); ctx.lineTo(x - Math.cos(a - 0.6) * 60, y - Math.sin(a - 0.6) * 60); ctx.lineTo(x - Math.cos(a + 0.6) * 60, y - Math.sin(a + 0.6) * 60); ctx.closePath(); }, 6); }
function nml(t, opt = {}) { // vista de cima: duas trincheiras e a terra de ninguém
  ctx.fillStyle = opt.night ? '#3a3226' : '#7a6a48'; ctx.fillRect(-400, -400, W + 800, H + 800);
  for (let i = 0; i < 14; i++) shellCrater(rnd(i) * 1800 + 60, 420 + rnd(i + 3) * 260, 40 + rnd(i + 5) * 50, true);
  for (const [y, c] of [[250, '#3e2f20'], [870, '#3e2f20']]) { ctx.strokeStyle = OL; ctx.lineWidth = 60; ctx.lineJoin = 'miter'; ctx.beginPath(); for (let x = -400; x <= 2320; x += 120) ctx.lineTo(x, y + ((x / 120) % 2 ? 40 : -40)); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 44; ctx.stroke(); }
  if (!opt.noLabels) { txt('TERRA DE NINGUÉM', 960, 560, 64); }
}

window.SCENES = [
  // 0 trincheira vazia ao amanhecer, névoa
  { shots: [[1, 960, 540], [1.35, 960, 640], [1.2, 700, 600]], draw(t, s) { trench(t, 560, { sky: ['#c9b49a', '#eadfcf'] }); particles(t, 'rgba(255,255,255,.25)', 50, 6); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(240,235,225,.25)'; ctx.fillRect(0, 0, W, H); } },
  // 1 mapa: a linha do Mar do Norte à Suíça
  { shots: [[1.3, 900, 500], [1.6, 820, 420]], draw(t, s) { euroMap(); frontLine(ease(clamp(s.p * 1.3, 0, 1))); } },
  // 2 setas contornando rumo ao norte (Corrida para o Mar)
  { shots: [[1.5, 820, 440]], draw(t, s) { euroMap(); frontLine(1); for (let i = 0; i < 4; i++) { const k = clamp(s.p * 5 - i, 0, 1); if (k > 0) { const y0 = EM.y(49.4 + i * 0.4), y1 = EM.y(49.9 + i * 0.4); arrow(EM.x(3.6 - (i % 2) * 1.2), y0, EM.x(3.0 - (i % 2) * 0.2), y1, i % 2 ? '#6f7768' : '#7f95b5', k, 18); } } } },
  // 3 dois soldados frente a frente, campo vazio entre eles
  { shots: [[1, 960, 540], [1.6, 480, 560], [1.6, 1440, 560]], draw(t, s) {
    skyGrey(t); shape(EARTH2, () => ctx.rect(-400, 600, W + 800, 700)); wire(t, 650, 1270, 640);
    for (let i = 0; i < 5; i++) shellCrater(700 + i * 130, 760 + (i % 2) * 60, 50);
    shape('#3e2f20', () => rr(220, 620, 360, 120, 20)); shape('#3e2f20', () => rr(1340, 620, 360, 120, 20));
    soldier(t, 400, 760, 0.8, 'stand', 'br', { mood: 'focus' }); soldier(t, 1520, 760, 0.8, 'stand', 'de', { mood: 'focus' }); sandbags(220, 680, 360, 1); sandbags(1340, 680, 360, 1);
  } },
  // 4 metralhadora pesada atrás do arame
  { shots: [[1, 960, 540], [1.5, 880, 600]], draw(t, s) { const fl = trench(t, 560); mg(880, 560, 1.1); for (let i = 0; i < 4; i++) soldier(t, 620 + i * 160 + (i > 1 ? 220 : 0), fl, 0.8, i === 1 ? 'hands' : 'stand', 'de', { mood: 'focus' }); } },
  // 5 Somme: bombardeio, arame intacto
  { shots: [[1, 960, 540], [1.4, 960, 600]], draw(t, s) {
    skyGrey(t); shape(EARTH2, () => ctx.rect(-400, 600, W + 800, 700)); for (let i = 0; i < 10; i++) shellCrater(rnd(i) * 1800 + 60, 680 + rnd(i + 2) * 300, 60 + rnd(i) * 50, false);
    for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; if (p < 0.5) explosion(t, 300 + i * 600, 680, p * 2); } wire(t, -300, 2300, 760, '#3a3a3a');
  } },
  // 6 pergaminho grego e fortaleza com valas em zigue-zague
  { shots: [[1, 960, 540], [1, 960, 540]], draw(t, s) {
    if (s.k % 2 === 0) { L(0.3); sky('#3a2a1e', '#5a4330', 1080); L(1); shape('#efd9a7', () => rr(560, 240, 800, 600, 12)); ctx.strokeStyle = 'rgba(90,60,30,.6)'; ctx.lineWidth = 6; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(640, 320 + i * 55); ctx.lineTo(640 + 640 * clamp(s.lp * 3 - i * 0.2, 0, 1), 320 + i * 55); ctx.stroke(); } txt('TUCÍDIDES · SÉC. V a.C.', 960, 900, 50); }
    else { ctx.fillStyle = '#9fbf7a'; ctx.fillRect(-400, -400, W + 800, H + 800); shape('#b3aa98', () => { ctx.moveTo(1500, 200); ctx.lineTo(1800, 380); ctx.lineTo(1800, 700); ctx.lineTo(1500, 880); ctx.lineTo(1200, 700); ctx.lineTo(1200, 380); ctx.closePath(); }); ctx.strokeStyle = '#6b5236'; ctx.lineWidth = 26; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(1500, 540, 420 + k * 180, 2.4, 3.9); ctx.stroke(); } ctx.beginPath(); for (let i = 0; i < 9; i++) ctx.lineTo(200 + i * 110, 540 + (i % 2 ? 60 : -60) * (1 - s.lp * 0)); ctx.stroke(); txt('VAUBAN · SÉC. XVII', 600, 900, 50); }
  } },
  // 7 corte transversal com as partes nomeadas
  { shots: [[1, 960, 540], [1.3, 960, 640]], draw(t, s) {
    const fl = trench(t, 480); soldier(t, 900, fl, 0.8, 'stand', 'br', { mood: 'focus' });
    const lab = [['ARAME FARPADO', 560, 380], ['SACOS DE AREIA', 1400, 660], ['ESTRADO', 500, 815], ['2,5 m', 1650, 640]];
    lab.forEach(([n, x, y], i) => { const a = clamp(s.p * 5 - i, 0, 1); if (a > 0) { ctx.globalAlpha = a; txt(n, x, y, 44); ctx.globalAlpha = 1; } });
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(1800, 540); ctx.lineTo(1800, 780); ctx.stroke(); ctx.setLineDash([]);
  } },
  // 8 vista de cima: zigue-zague
  { shots: [[1, 960, 540], [1.4, 960, 540]], draw(t, s) {
    ctx.fillStyle = '#7a6a48'; ctx.fillRect(-400, -400, W + 800, H + 800); const p = ease(clamp(s.p * 1.4, 0, 1));
    ctx.strokeStyle = OL; ctx.lineWidth = 90; ctx.lineJoin = 'miter'; ctx.beginPath(); for (let i = 0; i <= 18 * p; i++) ctx.lineTo(-100 + i * 120, 540 + (i % 2 ? 90 : -90)); ctx.stroke(); ctx.strokeStyle = '#3e2f20'; ctx.lineWidth = 70; ctx.stroke();
    if (s.p > 0.6) { const k = clamp((s.p - 0.6) * 4, 0, 1); explosion(t, 740, 450, k); ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 8; ctx.setLineDash([16, 12]); ctx.strokeRect(620, 380, 240, 220); ctx.setLineDash([]); }
  } },
  // 9 detalhes: degrau de tiro, sacos de areia, estrado, periscópio
  { shots: [[1.5, 960, 640], [1.8, 1150, 560]], draw(t, s) { const fl = trench(t, 480); shape('#7a5a30', () => rr(700, fl - 70, 600, 70, 4)); soldier(t, 950, fl - 70, 0.9, 'hands', 'br', { mood: 'focus' }); ctx.strokeStyle = OL; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(1010, fl - 220); ctx.lineTo(1010, 380); ctx.stroke(); shape('#6a6a6a', () => rr(990, 360, 60, 30, 4)); } },
  // 10 abrigo britânico de madeira x abrigo alemão de concreto
  { shots: [[1, 960, 540], [1.5, 500, 640], [1.5, 1420, 640]], draw(t, s) {
    ctx.fillStyle = EARTH; ctx.fillRect(-400, -400, W + 800, H + 800); L(0.3); sky('#9fb3c4', '#d9d6c8', 260); L(1); shape(EARTH, () => ctx.rect(-400, 260, W + 800, 1200));
    shape('#3e2f20', () => rr(240, 480, 520, 300, 10)); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 16; for (let x = 260; x < 760; x += 100) { ctx.beginPath(); ctx.moveTo(x, 480); ctx.lineTo(x, 780); ctx.stroke(); } soldier(t, 500, 760, 0.6, 'sit', 'br');
    for (let f = 0; f < 3; f++) { shape('#9a9a94', () => rr(1160, 360 + f * 220, 520, 190, 6)); shape('#3e3a36', () => rr(1190, 380 + f * 220, 460, 150, 6), 0); } soldier(t, 1420, 950, 0.55, 'sit', 'de');
    txt('BRITÂNICO · 2,5–5 m', 500, 880, 40); txt('ALEMÃO · CONCRETO', 1420, 300, 40);
  } },
  // 11 CTA: trincheira ao entardecer
  { shots: [[1, 960, 540], [1.25, 960, 600]], draw(t, s) { trench(t, 560, { sky: ['#4a3a6b', '#f2a062'] }); } },
  // 12 de dia: soldados sentados lendo
  { shots: [[1, 960, 540], [1.5, 760, 640], [1.5, 1200, 640]], draw(t, s) { const fl = trench(t, 480); soldier(t, 600, fl, 0.8, 'sit', 'br', { mood: 'focus' }); shape('#f4ead2', () => rr(640, fl - 150, 90, 60, 4)); soldier(t, 1000, fl, 0.8, 'sit', 'br'); soldier(t, 1380, fl, 0.8, 'stand', 'br', { mood: 'focus' }); } },
  // 13 balão de observação e atirador de elite
  { shots: [[1, 960, 540], [1.5, 1350, 420], [1.6, 500, 560]], draw(t, s) { L(0.25); sky('#9fb3c4', '#d9d6c8', 560); balloon(t, 1350, 260, 0.9); L(0.6); shape(EARTH2, () => ctx.rect(-400, 560, W + 800, 700)); wire(t, -300, 2300, 600); L(1); shape('#5e4a32', () => rr(300, 600, 400, 80, 30)); soldier(t, 520, 740, 0.7, 'hands', 'de', { mood: 'focus' }); ctx.strokeStyle = OL; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(560, 610); ctx.lineTo(760, 590); ctx.stroke(); } },
  // 14 manutenção, limpeza de armas, jornalzinho
  { shots: [[1.2, 960, 600], [1.6, 800, 640]], draw(t, s) { const fl = trench(t, 480); soldier(t, 700, fl, 0.85, 'hands', 'br', { mood: 'focus' }); soldier(t, 1050, fl, 0.85, 'sit', 'br'); shape('#f4ead2', () => rr(1090, fl - 160, 110, 80, 4)); txt('JORNAL', 1145, fl - 120, 22, OL, 'center', false); soldier(t, 1400, fl, 0.85, 'hands', 'br'); } },
  // 15 calendário com poucos X
  { shots: [[1, 960, 540]], draw(t, s) { L(0.3); sky('#3a3a3a', '#5a5a5a', 1080); L(1); shape('#f4ead2', () => rr(460, 160, 1000, 760, 14)); shape('#b8352b', () => rr(460, 160, 1000, 120, 14)); txt('1916', 960, 220, 64); for (let i = 0; i < 35; i++) { const x = 520 + (i % 7) * 130, y = 330 + Math.floor(i / 7) * 115; shape('#fff', () => rr(x, y, 110, 95, 6), 3); if ([4, 19, 31].includes(i) && s.p > 0.3) txt('X', x + 55, y + 50, 70, '#b8352b', 'center', false); } } },
  // 16 ratos na borda da trincheira
  { shots: [[1.2, 960, 620], [1.6, 1000, 600]], draw(t, s) { const fl = trench(t, 480); soldier(t, 500, fl, 0.8, 'sit', 'br', { mood: 'sad' }); for (let i = 0; i < 6; i++) rat(t + i, ((t * 180 + i * 330) % 2400) - 200, 560 + (i % 2) * 6, 0.9, i % 2); for (let i = 0; i < 3; i++) rat(t + i, ((t * 140 + i * 500) % 2400) - 200, fl - 10, 0.8); } },
  // 17 piolhos nas costuras
  { shots: [[1, 960, 540]], draw(t, s) { ctx.fillStyle = '#8a7d55'; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.strokeStyle = '#6e6444'; ctx.lineWidth = 10; ctx.setLineDash([24, 14]); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-100, 200 + i * 230); ctx.lineTo(2100, 240 + i * 230); ctx.stroke(); } ctx.setLineDash([]); for (let i = 0; i < 40; i++) { const x = (rnd(i) * 2000 + t * (20 + rnd(i + 1) * 40)) % 2000, y = 200 + Math.floor(rnd(i + 2) * 4) * 230 + Math.sin(t * 3 + i) * 8; ctx.fillStyle = '#e9dfc6'; ctx.beginPath(); ctx.ellipse(x, y, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = OL; ctx.beginPath(); circ(x + 8, y, 3); ctx.fill(); } } },
  // 18 soldado na maca, febre
  { shots: [[1.2, 960, 600], [1.6, 860, 560]], draw(t, s) { ctx.fillStyle = '#d9cdb4'; ctx.fillRect(-400, -400, W + 800, H + 800); shape('#8a8a7a', () => rr(500, 700, 900, 60, 10)); ctx.save(); ctx.translate(960, 690 + Math.sin(t * 20) * 2); ctx.rotate(-Math.PI / 2); person(t, 0, 0, 0.85, 'stand', { shirt: '#e9e2cf', pants: '#6e6444', mood: 'sad', seed: 3 }); ctx.restore(); shape('#efe6cf', () => rr(1200, 560, 120, 60, 10)); txt('40°', 1260, 500, 64, '#b8352b'); } },
  // 19 posto médico: ferimento tratado
  { shots: [[1.2, 960, 600], [1.5, 960, 640]], draw(t, s) { ctx.fillStyle = '#e9e2d0'; ctx.fillRect(-400, -400, W + 800, H + 800); shape('#fff', () => rr(800, 160, 320, 120, 10)); ctx.fillStyle = '#d62d20'; ctx.fillRect(940, 175, 40, 90); ctx.fillRect(915, 200, 90, 40); soldier(t, 760, 860, 0.9, 'sit', 'br', { mood: 'sad', noHelmet: true }); person(t, 1150, 880, 0.9, 'hands', { shirt: '#ffffff', pants: '#3a3a3a', seed: 8 }); shape('#fff', () => rr(820, 820, 120, 30, 8)); } },
  // 20 chuva na trincheira, água subindo
  { shots: [[1, 960, 540], [1.4, 960, 700]], draw(t, s) { const fl = trench(t, 480, { sky: ['#5f6874', '#8a9198'], water: 40 + s.p * 90 }); soldier(t, 800, fl, 0.85, 'stand', 'br', { mood: 'sad' }); soldier(t, 1200, fl, 0.85, 'stand', 'br', { mood: 'sad' }); rain(t, 220); } },
  // 21 botas na água
  { shots: [[1, 960, 540]], draw(t, s) { ctx.fillStyle = '#3e2f20'; ctx.fillRect(-400, -400, W + 800, H + 800); for (const x of [700, 1200]) { limb([[x, -100], [x, 700]], '#6e6444', 150); shape('#3a2a1e', () => rr(x - 110, 660, 260, 140, 30)); } ctx.globalAlpha = .85; shape('#6a6a5a', () => { ctx.moveTo(-400, H + 400); ctx.lineTo(-400, 640); for (let x = -400; x <= 2320; x += 20) ctx.lineTo(x, 640 + Math.sin(x / 50 + t * 2) * 6); ctx.lineTo(2320, H + 400); ctx.closePath(); }, 5); ctx.globalAlpha = 1; rain(t, 120); } },
  // 22 o pé mudando de cor
  { shots: [[1, 960, 540]], draw(t, s) { L(0.3); sky('#2a2a2a', '#444', 1080); L(1); const cols = ['#f1c79b', '#e08a7a', '#8a8ab8']; const k = Math.min(2, Math.floor(s.p * 3)); const c = cols[k]; shape(c, () => { ctx.moveTo(700, 300); ctx.lineTo(900, 300); ctx.lineTo(920, 640); ctx.quadraticCurveTo(1300, 640, 1320, 760); ctx.lineTo(680, 780); ctx.closePath(); }); for (let i = 0; i < 5; i++) shape(c, () => circ(1250 - i * 60, 720 - i * 6, 34 - i * 2), 5); txt(['FORMIGAMENTO', 'VERMELHO', 'AZULADO'][k], 960, 900, 64); } },
  // 23 inspeção dos pés; meias secando
  { shots: [[1, 960, 540], [1.5, 1300, 600]], draw(t, s) { const fl = trench(t, 480); ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(300, 600); ctx.lineTo(1600, 600); ctx.stroke(); for (let i = 0; i < 6; i++) shape('#d9cdb4', () => { ctx.moveTo(360 + i * 200, 600); ctx.lineTo(400 + i * 200, 600); ctx.lineTo(400 + i * 200, 680); ctx.lineTo(440 + i * 200, 700); ctx.lineTo(360 + i * 200, 700); ctx.closePath(); }, 4); for (let i = 0; i < 3; i++) soldier(t, 500 + i * 250, fl, 0.8, 'stand', 'br', { mood: 'focus' }); soldier(t, 1400, fl, 0.85, 'hands', 'br', { shirt: '#6e6444', mood: 'focus' }); } },
  // 24 Passchendaele: campo de lama
  { shots: [[1, 960, 540], [1.4, 800, 640], [1.3, 1200, 600]], draw(t, s) { skyGrey(t); shape(MUD, () => ctx.rect(-400, 560, W + 800, 800)); for (let i = 0; i < 12; i++) shellCrater(rnd(i + 9) * 2000 - 40, 620 + rnd(i + 4) * 380, 60 + rnd(i) * 90); for (let i = 0; i < 5; i++) deadTree(150 + i * 420, 600 + (i % 2) * 40, 0.8 + rnd(i) * 0.3); rain(t, 90, 'rgba(200,210,220,.4)'); } },
  // 25 projéteis afundando sem explodir
  { shots: [[1.2, 960, 600]], draw(t, s) { skyGrey(t); shape(MUD, () => ctx.rect(-400, 620, W + 800, 800)); for (let i = 0; i < 3; i++) { const p = (t * 0.45 + i / 3) % 1, x = 400 + i * 560; if (p < 0.6) { shape('#4a4a4a', () => { ctx.save(); ctx.translate(x, lerp(-100, 640, p / 0.6)); ctx.rotate(Math.PI / 2); ctx.ellipse(0, 0, 50, 20, 0, 0, Math.PI * 2); ctx.restore(); }); } else { shape(MUD, () => ctx.ellipse(x, 640, 80 * (p - 0.6) * 3, 18, 0, 0, Math.PI * 2)); } } } },
  // 26 a lama sob céu cinzento, silêncio
  { shots: [[1, 960, 540], [1.3, 960, 620]], draw(t, s) { skyGrey(t); shape(MUD, () => ctx.rect(-400, 600, W + 800, 800)); for (let i = 0; i < 7; i++) shellCrater(rnd(i + 30) * 2000 - 40, 680 + rnd(i + 14) * 300, 90 + rnd(i) * 80); for (let i = 0; i < 4; i++) deadTree(260 + i * 480, 620, 0.9); } },
  // 27 trincheira à noite, sinalizadores
  { shots: [[1, 960, 540], [1.4, 960, 640]], draw(t, s) { const fl = trench(t, 480, { sky: ['#0d1630', '#2a3a66'], stars: true }); flare(t, 1200 + Math.sin(t * 0.3) * 200, 160 + (t * 20) % 200); soldier(t, 800, fl, 0.85, 'stand', 'br', { mood: 'focus' }); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(5,10,30,.25)'; ctx.fillRect(0, 0, W, H); } },
  // 28 rastejando para consertar o arame
  { shots: [[1, 960, 540], [1.5, 900, 620]], draw(t, s) { L(0.25); sky('#0d1630', '#2a3a66', 560); stars(t); L(1); shape(EARTH2, () => ctx.rect(-400, 600, W + 800, 700)); wire(t, -300, 2300, 640, '#5a5a5a'); for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(700 + i * 500 + Math.sin(t * 0.8 + i) * 20, 700); ctx.rotate(-Math.PI / 2 + 0.1); soldier(t, 0, 0, 0.7, 'hands', 'br'); ctx.restore(); } flare(t, 1600, 150); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(5,10,30,.3)'; ctx.fillRect(0, 0, W, H); } },
  // 29 vista de cima: terra de ninguém
  { shots: [[1, 960, 540], [1.4, 960, 560]], draw(t, s) { nml(t); } },
  // 30 incursão noturna
  { shots: [[1, 960, 540], [1.5, 1200, 640]], draw(t, s) { const fl = trench(t, 480, { sky: ['#0d1630', '#2a3a66'], stars: true }); soldier(t, 1500, fl, 0.85, 'stand', 'de', { mood: 'scared' }); const k = ease(s.p); for (let i = 0; i < 3; i++) soldier(t, lerp(-100, 900 + i * 140, k), fl, 0.85, 'hands', 'br', { mood: 'focus', seed: 20 + i }); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(5,10,30,.3)'; ctx.fillRect(0, 0, W, H); } },
  // 31 túnel sob a terra de ninguém
  { shots: [[1, 960, 540], [1.5, 1300, 700]], draw(t, s) { L(0.25); sky('#6f7782', '#a9aeb2', 300); L(1); shape(EARTH, () => ctx.rect(-400, 300, W + 800, 1000)); shape('#3e2f20', () => { ctx.moveTo(200, 320); ctx.lineTo(320, 320); ctx.lineTo(400, 720); ctx.lineTo(lerp(400, 1700, s.p), 720); ctx.lineTo(lerp(400, 1700, s.p), 820); ctx.lineTo(300, 820); ctx.closePath(); }); ctx.save(); ctx.shadowColor = '#ffcf6a'; ctx.shadowBlur = 60; shape('#ffcf6a', () => rr(lerp(400, 1700, s.p) - 120, 730, 24, 30, 6), 3); ctx.restore(); person(t, lerp(400, 1700, s.p) - 60, 820, 0.5, 'hands', { shirt: '#6e6444', pants: '#4a4030', mood: 'focus', seed: 4 }); shape('#3e2f20', () => rr(1500, 300, 300, 40, 6)); txt('TRINCHEIRA INIMIGA', 1650, 260, 36); } },
  // 32 relógio de areia e rodízio
  { shots: [[1, 960, 540]], draw(t, s) { const fl = trench(t, 480); const k = (t * 0.25) % 1; for (let i = 0; i < 5; i++) soldier(t, ((i * 380 + t * 120) % 2400) - 200, fl, 0.8, 'stand', 'br', { seed: 30 + i }); ctx.save(); ctx.translate(1700, 240); shape('#c9b48a', () => { ctx.moveTo(-60, -100); ctx.lineTo(60, -100); ctx.lineTo(0, 0); ctx.lineTo(60, 100); ctx.lineTo(-60, 100); ctx.lineTo(0, 0); ctx.closePath(); }); shape('#e8c14a', () => { ctx.moveTo(-60 * (1 - k), -100 * (1 - k)); ctx.lineTo(60 * (1 - k), -100 * (1 - k)); ctx.lineTo(0, 0); ctx.closePath(); }, 0); ctx.restore(); } },
  // 33 soldado australiano exausto
  { shots: [[1.4, 960, 600], [1.1, 960, 560]], draw(t, s) { const fl = trench(t, 480); soldier(t, 960, fl, 1, 'sit', 'au', { mood: 'sad', thin: 6, noHelmet: true, hat: '#8a7a50' }); } },
  // 34 soldados portugueses, sem substitutos
  { shots: [[1, 960, 540], [1.5, 960, 640]], draw(t, s) { const fl = trench(t, 480, { sky: ['#6f7782', '#a9aeb2'] }); for (let i = 0; i < 4; i++) soldier(t, 520 + i * 300, fl, 0.85, i % 2 ? 'sit' : 'stand', 'pt', { mood: 'sad', thin: 8, seed: 40 + i }); } },
  // 35 árvore de Natal na borda da trincheira, neve
  { shots: [[1, 960, 540], [1.5, 1100, 520]], draw(t, s) { const fl = trench(t, 560, { sky: ['#1a2440', '#3a4a70'], stars: true }); shape('#2f6f3a', () => { ctx.moveTo(1100, 360); ctx.lineTo(1180, 520); ctx.lineTo(1020, 520); ctx.closePath(); }); shape('#2f6f3a', () => { ctx.moveTo(1100, 300); ctx.lineTo(1160, 420); ctx.lineTo(1040, 420); ctx.closePath(); }); for (let i = 0; i < 6; i++) { ctx.save(); ctx.shadowColor = '#ffcf6a'; ctx.shadowBlur = 30; shape('#ffcf6a', () => circ(1060 + (i % 3) * 40, 400 + Math.floor(i / 3) * 70, 7), 2); ctx.restore(); } particles(t, 'rgba(255,255,255,.8)', 90, 40); } },
  // 36 carta assinada por várias mulheres
  { shots: [[1, 960, 540]], draw(t, s) { ctx.fillStyle = '#c9a97a'; ctx.fillRect(-400, -400, W + 800, H + 800); shape('#f4ead2', () => rr(560, 140, 800, 800, 10)); txt('ÀS MULHERES DA', 960, 230, 44, OL, 'center', false); txt('ALEMANHA E DA ÁUSTRIA', 960, 290, 44, OL, 'center', false); const n = Math.floor(s.p * 40); ctx.strokeStyle = '#2a3a6a'; ctx.lineWidth = 4; for (let i = 0; i < n; i++) { const x = 620 + (i % 5) * 150, y = 420 + Math.floor(i / 5) * 60; ctx.beginPath(); for (let k = 0; k < 8; k++) ctx.lineTo(x + k * 14, y + Math.sin(k * 2 + i) * 10); ctx.stroke(); } txt('101 ASSINATURAS', 960, 1000, 50); } },
  // 37 soldados saindo das trincheiras com as mãos para o alto
  { shots: [[1, 960, 540], [1.5, 960, 600]], draw(t, s) { L(0.25); sky('#9fb3c4', '#e9eef2', 560); L(1); shape('#e9eef2', () => ctx.rect(-400, 600, W + 800, 700)); const k = ease(s.p); soldier(t, lerp(300, 780, k), 800, 0.85, 'wave', 'br', { mood: 'happy' }); soldier(t, lerp(1620, 1140, k), 800, 0.85, 'wave', 'de', { mood: 'happy', flip: true }); particles(t, 'rgba(255,255,255,.8)', 60, 30); } },
  // 38 trocando cigarros, chocolate e garrafas
  { shots: [[1.3, 960, 600], [1.6, 960, 560]], draw(t, s) { L(0.25); sky('#9fb3c4', '#e9eef2', 560); L(1); shape('#e9eef2', () => ctx.rect(-400, 600, W + 800, 700)); soldier(t, 800, 820, 0.95, 'hands', 'br', { mood: 'happy' }); soldier(t, 1120, 820, 0.95, 'hands', 'de', { mood: 'happy' }); shape('#6b3e26', () => rr(930, 660, 60, 36, 4)); shape('#5a8a5a', () => rr(1000, 620, 24, 70, 6)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(900, 640); ctx.lineTo(950, 640); ctx.stroke(); smoke(t, 960, 600, 0.3); } },
  // 39 enterros conjuntos e cantos
  { shots: [[1, 960, 540], [1.4, 960, 560]], draw(t, s) { L(0.25); sky('#7f8a99', '#d9dde2', 560); L(1); shape('#e9eef2', () => ctx.rect(-400, 600, W + 800, 700)); for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(760 + i * 200, 820); ctx.lineTo(760 + i * 200, 680); ctx.moveTo(720 + i * 200, 720); ctx.lineTo(800 + i * 200, 720); ctx.stroke(); } for (let i = 0; i < 4; i++) soldier(t, 400 + i * 120 + (i > 1 ? 900 : 0), 900, 0.75, 'stand', i % 2 ? 'de' : 'br', { mood: s.p > 0.5 ? 'happy' : 'sad', seed: 50 + i }); if (s.p > 0.5) for (let i = 0; i < 4; i++) txt('♪', 500 + i * 300 + Math.sin(t * 2 + i) * 20, 400 - ((t * 40 + i * 30) % 120), 60, '#fff'); } },
  // 40 lata de carne chutada como bola
  { shots: [[1.2, 960, 600], [1.5, 1000, 640]], draw(t, s) { L(0.25); sky('#9fb3c4', '#e9eef2', 560); L(1); shape('#e9eef2', () => ctx.rect(-400, 600, W + 800, 700)); for (let i = 0; i < 4; i++) shellCrater(300 + i * 450, 780, 70, false); const bx = 960 + Math.sin(t * 1.6) * 300, by = 760 - Math.abs(Math.sin(t * 3.2)) * 160; soldier(t, 700, 860, 0.85, 'wave', 'br', { mood: 'happy' }); soldier(t, 1240, 860, 0.85, 'wave', 'de', { mood: 'happy' }); ctx.save(); ctx.translate(bx, by); ctx.rotate(t * 5); shape('#b8c1c9', () => rr(-30, -22, 60, 44, 6)); shape('#c0392b', () => ctx.rect(-30, -8, 60, 16), 0); ctx.restore(); } },
  // 41 a terra de ninguém vazia de novo
  { shots: [[1, 960, 540], [1.3, 960, 560]], draw(t, s) { nml(t, { noLabels: true }); } },
  // 42 tropas de assalto alemãs avançando de cobertura em cobertura
  { shots: [[1, 960, 540], [1.4, 900, 620]], draw(t, s) { skyGrey(t); shape(EARTH2, () => ctx.rect(-400, 620, W + 800, 700)); for (let i = 0; i < 6; i++) shellCrater(200 + i * 320, 800 + (i % 2) * 60, 80, false); for (let i = 0; i < 4; i++) { const ph = (t * 0.4 + i * 0.25) % 1, x = -100 + ((s.p * 1400 + i * 200) % 2000); soldier(t, x, 840 + (i % 2) * 40, 0.7, ph < 0.5 ? 'hands' : 'stand', 'de', { mood: 'focus', seed: 60 + i }); } } },
  // 43 mapa: ofensiva alemã avança e para; contraofensiva
  { shots: [[1.9, 560, 470]], draw(t, s) { euroMap(); frontLine(1); const a = ease(clamp(s.p * 2.5, 0, 1)); arrow(EM.x(3.4), EM.y(49.9), EM.x(2.3), EM.y(49.85), '#6f7768', a, 26); if (s.p > 0.55) { const b = ease(clamp((s.p - 0.55) * 3, 0, 1)); for (let i = 0; i < 3; i++) arrow(EM.x(2.0), EM.y(50.3 - i * 0.5), EM.x(3.6), EM.y(50.3 - i * 0.5), '#7f95b5', b, 18); } } },
  // 44 trincheira ao pôr do sol, flores na borda
  { shots: [[1, 960, 540], [1.3, 960, 560]], draw(t, s) { trench(t, 560, { sky: ['#4a3a6b', '#f2a062'], noWire: true }); for (let i = 0; i < 18; i++) { const x = 80 + i * 105, y = 548 - (i % 3) * 6; ctx.strokeStyle = '#3f6f3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x, y - 20); ctx.stroke(); shape('#d62d20', () => circ(x, y - 26, 12 + Math.sin(t + i) * 1.5), 3); } } },
  // 45 trincheira à noite, um sinalizador (CTA final)
  { shots: [[1, 960, 540], [1.2, 960, 600]], draw(t, s) { trench(t, 560, { sky: ['#0d1630', '#2a3a66'], stars: true }); flare(t, 960, 200); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(5,10,30,.25)'; ctx.fillRect(0, 0, W, H); } },
];

// CTA 1 movido para antes do capítulo 2 (≈3 min): a cena do CTA (antes índice 11) passa a ser a 6
(() => { const S0 = window.SCENES; const cta = S0.splice(11, 1)[0]; S0.splice(6, 0, cta); })();

// HOOK dinâmico: a cena única do começo vira 8 cenas rápidas (uma por frase)
(() => {
  const S0 = window.SCENES;
  const crowd = { shots: [[1.3, 500, 640], [1.3, 1400, 640]], draw(t, s) { const fl = trench(t, 480); for (let i = 0; i < 9; i++) soldier(t, -80 + i * 260 + Math.sin(t + i) * 6, fl, 0.8, ['stand', 'sit', 'hands'][i % 3], i % 4 === 3 ? 'fr' : 'br', { mood: ['focus', 'sad', null][i % 3], seed: 70 + i }); } };
  const dayNight = { shots: [[1, 960, 540], [1.25, 960, 600]], draw(t, s) {
    const k = ease(s.p); const sk = [mix('c9b49a', '0d1630', k), mix('eadfcf', '2a3a66', k)];
    const fl = trench(t, 480, { sky: sk, stars: k > 0.6 }); if (k < 0.6) sun(1500, 120 + k * 500, 90, '#ffd66b'); else flare(t, 1200, 180);
    soldier(t, 960, fl, 0.9, 'stand', 'br', { mood: k > 0.6 ? 'scared' : 'focus' });
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(5,10,30,${0.3 * k})`; ctx.fillRect(0, 0, W, H);
  } };
  function mix(c1, c2, p) { const a = c1.match(/\w\w/g).map(h => parseInt(h, 16)), b = c2.match(/\w\w/g).map(h => parseInt(h, 16)); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], p)).toString(16).padStart(2, '0')).join(''); }
  // índices atuais: 1 mapa, 5 Somme, 8 corte, 9 zigue-zague, 16 ratos, 38 cigarros
  const hook = [S0[1], S0[9], S0[8], crowd, S0[5], S0[16], S0[38], dayNight];
  S0.splice(0, 1, ...hook);
})();
