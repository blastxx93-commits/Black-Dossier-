// Objetos reaproveitáveis (mesmo traço do core.js: cor chapada + contorno grosso)

function submarine(t, x, y, s, crew = 0, laugh = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape('#4a5560', () => { ctx.moveTo(-420, 0); ctx.quadraticCurveTo(-430, -70, -300, -70); ctx.lineTo(320, -70); ctx.quadraticCurveTo(440, -60, 450, 0); ctx.closePath(); });
  shape('#5d6a76', () => rr(-120, -170, 200, 110, 14));                // torre
  shape('#3b444d', () => rr(-60, -230, 18, 70, 4), 5);                 // periscópio
  ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-300, -70); ctx.lineTo(-200, -130); ctx.lineTo(-120, -130); ctx.stroke();
  ctx.fillStyle = '#e8e8e8'; ctx.font = '900 44px "Inter Display",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('U-172', -20, -100);
  for (let i = 0; i < crew; i++) {
    const cx = -330 + i * 90 + (i > 1 ? 330 : 0), by = laugh ? Math.abs(Math.sin(t * 9 + i)) * -8 : 0;
    person(t, cx, -72 + by, 0.55, i === 1 && laugh ? 'wave' : 'stand', { shirt: '#5b6470', pants: '#3a3f47', hair: '#2b2b2b', mood: laugh ? 'happy' : 'focus', seed: i });
  }
  ctx.restore();
}
function plane(t, x, y, s, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  shape('#8fa3b5', () => { ctx.ellipse(0, 0, 230, 42, 0, 0, Math.PI * 2); });
  shape('#7b8fa1', () => { ctx.moveTo(-30, 0); ctx.lineTo(60, -170); ctx.lineTo(110, -170); ctx.lineTo(60, 0); ctx.closePath(); });
  shape('#7b8fa1', () => { ctx.moveTo(-190, -10); ctx.lineTo(-230, -90); ctx.lineTo(-200, -90); ctx.lineTo(-150, -10); ctx.closePath(); });
  shape('#ffffff', () => circ(20, -4, 22), 4); shape('#2a4f8f', () => circ(20, -4, 12), 0);
  for (let i = 0; i < 4; i++) shape('#cfe6f5', () => rr(120 + i * 28 - 60, -22, 20, 16, 4), 3);
  ctx.save(); ctx.translate(235, 0); ctx.rotate(t * 40); ctx.fillStyle = 'rgba(60,60,60,.5)'; ctx.fillRect(-4, -60, 8, 120); ctx.restore();
  ctx.restore();
}
function gull(t, x, y, s, perched = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (perched) {
    shape('#f4f4f4', () => ctx.ellipse(0, 0, 46, 28, 0, 0, Math.PI * 2));
    shape('#b9c0c7', () => ctx.ellipse(-8, -4, 34, 16, -0.2, 0, Math.PI * 2), 4);
    shape('#f4f4f4', () => circ(40, -28, 18));
    shape('#f2b134', () => { ctx.moveTo(56, -30); ctx.lineTo(80, -24); ctx.lineTo(56, -22); ctx.closePath(); }, 3);
    ctx.fillStyle = OL; ctx.beginPath(); circ(46, -32, 4); ctx.fill();
    ctx.strokeStyle = '#f2b134'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-6, 26); ctx.lineTo(-6, 44); ctx.moveTo(10, 26); ctx.lineTo(10, 44); ctx.stroke();
  } else {
    const f = Math.sin(t * 7);
    shape('#f4f4f4', () => ctx.ellipse(0, 0, 30, 14, 0, 0, Math.PI * 2), 4);
    shape('#b9c0c7', () => { ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-40, -40 * f, -80, -20 * f - 10); ctx.lineTo(-10, 4); ctx.closePath(); }, 4);
    shape('#b9c0c7', () => { ctx.moveTo(6, -4); ctx.quadraticCurveTo(40, -40 * f, 80, -20 * f - 10); ctx.lineTo(10, 4); ctx.closePath(); }, 4);
  }
  ctx.restore();
}
function sharkFin(t, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape('#5f6f7c', () => { ctx.moveTo(-50, 0); ctx.quadraticCurveTo(-10, -40, 30, -110); ctx.quadraticCurveTo(30, -40, 60, 0); ctx.closePath(); });
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90, 6); ctx.quadraticCurveTo(0, -6, 100, 6); ctx.stroke();
  ctx.restore();
}
function shark(t, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const w = Math.sin(t * 6) * 0.15;
  shape('#6d7d8a', () => { ctx.moveTo(-260, 0); ctx.lineTo(-330, -70 + w * 60); ctx.lineTo(-310, 0); ctx.lineTo(-330, 60 + w * 60); ctx.closePath(); });
  shape('#6d7d8a', () => { ctx.moveTo(-280, 0); ctx.quadraticCurveTo(-100, -90, 150, -40); ctx.quadraticCurveTo(250, -20, 260, 10); ctx.quadraticCurveTo(150, 60, -100, 50); ctx.closePath(); });
  shape('#e9eef2', () => { ctx.moveTo(-100, 40); ctx.quadraticCurveTo(100, 60, 240, 18); ctx.quadraticCurveTo(150, 50, -100, 50); ctx.closePath(); }, 0);
  shape('#5f6f7c', () => { ctx.moveTo(-40, -70); ctx.lineTo(10, -160); ctx.lineTo(50, -55); ctx.closePath(); });
  ctx.fillStyle = OL; ctx.beginPath(); circ(170, -10, 8); ctx.fill();
  ctx.strokeStyle = OL; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(90 - i * 16, -20); ctx.lineTo(84 - i * 16, 10); ctx.stroke(); }
  ctx.restore();
}
function fish(t, x, y, s, col = '#e0a43a', flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  const w = Math.sin(t * 10) * 10;
  shape(col, () => { ctx.moveTo(-60, 0); ctx.lineTo(-95, -28 + w); ctx.lineTo(-95, 28 + w); ctx.closePath(); });
  shape(col, () => ctx.ellipse(0, 0, 70, 34, 0, 0, Math.PI * 2));
  ctx.fillStyle = OL; ctx.beginPath(); circ(40, -8, 6); ctx.fill();
  ctx.restore();
}
// jangada com toldo opcional e itens
function raftCanopy(t, x, y, s, canopy = true, items = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (canopy) {
    ctx.strokeStyle = OL; ctx.lineWidth = 8;
    for (const px of [-190, -60, 60, 190]) { ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, -250); ctx.stroke(); }
    const sag = Math.sin(t * 1.6) * 6;
    shape('#c9b48a', () => { ctx.moveTo(-205, -250); ctx.quadraticCurveTo(0, -215 + sag, 205, -250); ctx.lineTo(205, -232); ctx.quadraticCurveTo(0, -195 + sag, -205, -232); ctx.closePath(); });
  }
  if (items) { tin(70, -50); canister(150, -70); }
  ctx.restore();
  raft(t, x, y, s, 0);
}
function fishingBoat(t, x, y, s, crew = 3) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -360); ctx.stroke();
  shape('#efe6cf', () => { ctx.moveTo(8, -350); ctx.quadraticCurveTo(170, -220, 10, -70); ctx.closePath(); });
  for (let i = 0; i < crew; i++) person(t, -150 + i * 110, -40, 0.6, i === 1 ? 'wave' : 'stand', { shirt: ['#3f7fbf', '#d9d1b8', '#b8553b'][i % 3], pants: '#4a3b2c', hair: '#2a1d16', skin: '#c98f62', seed: i + 5, hat: true });
  shape('#2f6f8f', () => { ctx.moveTo(-280, -40); ctx.lineTo(280, -40); ctx.lineTo(220, 50); ctx.lineTo(-230, 50); ctx.closePath(); });
  shape('#f2c14e', () => ctx.rect(-262, -14, 520, 16), 0);
  ctx.restore();
}
function house(x, y, w, h, wall = '#e9d9b8', roof = '#9c4b32') {
  shape(wall, () => ctx.rect(x - w / 2, y - h, w, h));
  shape(roof, () => { ctx.moveTo(x - w / 2 - 30, y - h); ctx.lineTo(x, y - h - h * 0.6); ctx.lineTo(x + w / 2 + 30, y - h); ctx.closePath(); });
  shape('#6a4a30', () => rr(x - 22, y - 80, 44, 80, 4), 5);
}
function building(x, y, w, h, col = '#c7c2b6', win = '#ffd56a', lit = 0.5, seed = 0) {
  shape(col, () => ctx.rect(x, y - h, w, h));
  const cols = Math.floor(w / 40), rows = Math.floor(h / 50);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    ctx.fillStyle = rnd(seed + r * 13 + c) < lit ? win : 'rgba(40,50,70,.55)';
    ctx.fillRect(x + 12 + c * 40, y - h + 14 + r * 50, 18, 26);
  }
}
function crane(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = OL; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -380); ctx.lineTo(260, -380); ctx.moveTo(0, -330); ctx.lineTo(-80, -380); ctx.lineTo(0, -380); ctx.stroke();
  ctx.strokeStyle = '#d9a13b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(220, -380); ctx.lineTo(220, -200); ctx.stroke();
  ctx.restore();
}
// corda com nós (n nós visíveis)
function knotRope(x, y, w, n, t = 0) {
  ctx.strokeStyle = OL; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const xx = x + w * i / 40; ctx.lineTo(xx, y + Math.sin(i / 3 + t) * 10); } ctx.stroke();
  ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 12; ctx.stroke();
  for (let i = 0; i < n; i++) { const xx = x + w * (i + 0.5) / n; shape('#b88d52', () => circ(xx, y + Math.sin((i + 0.5) / n * 40 / 3 + t) * 10, 17), 5); }
}
function lantern(x, y, s, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape('#9aa5ad', () => rr(-40, -150, 80, 200, 12));
  shape('#cbd3d8', () => rr(-56, -200, 112, 60, 10));
  shape('#fff3b0', () => ctx.ellipse(0, -200, 46, 12, 0, 0, Math.PI * 2), 4);
  if (open > 0) { // mola saindo
    ctx.strokeStyle = '#c4ccd4'; ctx.lineWidth = 7; ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const yy = 50 + i * 3 * open; ctx.lineTo(Math.sin(i * 0.8) * 22, yy); } ctx.stroke();
  }
  ctx.restore();
}
function hook(x, y, s, col = '#c4ccd4') {
  ctx.lineCap = 'round';
  for (const [c, w] of [[OL, 16 * s], [col, 8 * s]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y - 120 * s); ctx.lineTo(x, y); ctx.arc(x + 30 * s, y, 30 * s, Math.PI, 0, true); ctx.lineTo(x + 60 * s, y - 30 * s); ctx.stroke(); }
}
// ícone de item com rótulo
function itemIcon(kind, x, y, s, label) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const K = {
    agua: () => { shape('#4b7a96', () => rr(-50, -70, 100, 140, 14)); shape('#3a5f75', () => rr(-20, -90, 40, 24, 5), 5); },
    bolacha: () => { shape('#d9a95b', () => rr(-60, -40, 120, 80, 10)); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#a8773a'; ctx.beginPath(); circ(-35 + (i % 3) * 35, -15 + Math.floor(i / 3) * 30, 5); ctx.fill(); } },
    chocolate: () => { shape('#6b3e26', () => rr(-60, -40, 120, 80, 8)); ctx.strokeStyle = '#4e2b1a'; ctx.lineWidth = 4; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 40, -40); ctx.lineTo(-60 + i * 40, 40); ctx.stroke(); } },
    lata: () => { shape('#b8c1c9', () => rr(-45, -55, 90, 110, 10)); shape('#c0392b', () => ctx.rect(-45, -20, 90, 40), 0); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.strokeRect(-45, -55, 90, 110); },
    leite: () => { shape('#e9eef2', () => rr(-45, -55, 90, 110, 10)); shape('#3f7fbf', () => ctx.rect(-45, -20, 90, 40), 0); ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.strokeRect(-45, -55, 90, 110); },
    limao: () => { shape('#8fbf5a', () => rr(-28, -40, 56, 110, 14)); shape('#6a8f3f', () => rr(-14, -70, 28, 34, 4), 5); },
    oleo: () => { shape('#e3c26a', () => rr(-40, -50, 80, 100, 12)); },
    sinal: () => { shape('#d84b3b', () => rr(-20, -70, 40, 140, 8)); shape('#ffd34d', () => circ(0, -86, 18), 4); },
    fumaca: () => { shape('#f08a2c', () => rr(-40, -40, 80, 80, 10)); smoke(0, 0, -50, 0.4); },
    lanterna: () => { shape('#9aa5ad', () => rr(-25, -30, 50, 100, 8)); shape('#fff3b0', () => rr(-35, -60, 70, 34, 8)); },
  };
  shape('#f4ead2', () => circ(0, 0, 110)); K[kind] && K[kind]();
  ctx.restore();
  if (label) {
    ctx.font = '800 34px "Inter Display",sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 10; ctx.strokeStyle = OL; ctx.strokeText(label, x, y + 145 * s); ctx.fillStyle = '#fff'; ctx.fillText(label, x, y + 145 * s);
  }
}
// mapa estilizado do Atlântico (coordenadas em tela: lon -100..30, lat 60..-45)
const MAP = { x: lon => (lon + 100) / 130 * 1920, y: lat => (60 - lat) / 105 * 1080 };
const LAND = {
  america: [[-80, 25], [-97, 26], [-87, 15], [-79, 9], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-44, -2], [-35, -6], [-39, -15], [-48, -26], [-58, -35], [-65, -45], [-75, -45], [-73, -20], [-81, -5], [-80, 2], [-78, 8], [-83, 9], [-90, 15], [-105, 20], [-100, 60], [-60, 60], [-55, 47], [-70, 42], [-76, 35], [-80, 25]],
  africa: [[-17, 15], [-17, 21], [-10, 30], [-6, 36], [10, 37], [30, 31], [32, 30], [44, 12], [51, 11], [40, -15], [33, -26], [20, -35], [17, -29], [12, -17], [13, -5], [9, 4], [-3, 5], [-12, 7], [-17, 15]],
  europa: [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [3, 51], [8, 54], [5, 60], [30, 60], [30, 40], [20, 38], [10, 44], [3, 42], [-6, 36], [-10, 36]],
};
function atlanticMap(bg = '#2c5f8a', land = '#e8d9a8') {
  ctx.fillStyle = bg; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
  for (let lo = -90; lo <= 30; lo += 15) { ctx.beginPath(); ctx.moveTo(MAP.x(lo), 0); ctx.lineTo(MAP.x(lo), H); ctx.stroke(); }
  for (let la = 60; la >= -45; la -= 15) { ctx.beginPath(); ctx.moveTo(0, MAP.y(la)); ctx.lineTo(W, MAP.y(la)); ctx.stroke(); }
  ctx.setLineDash([16, 12]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(0, MAP.y(0)); ctx.lineTo(W, MAP.y(0)); ctx.stroke(); ctx.setLineDash([]);
  for (const k in LAND) shape(land, () => { LAND[k].forEach(([lo, la], i) => i ? ctx.lineTo(MAP.x(lo), MAP.y(la)) : ctx.moveTo(MAP.x(lo), MAP.y(la))); ctx.closePath(); }, 6);
}
function mapPin(lon, lat, label, col = '#c0392b', k = 1) {
  const x = MAP.x(lon), y = MAP.y(lat);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(col, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(-28, -40, -20, -58); ctx.arc(0, -58, 20, Math.PI, 0); ctx.quadraticCurveTo(28, -40, 0, 0); }, 5);
  shape('#fff', () => circ(0, -58, 8), 0); ctx.restore();
  if (label && k > 0.5) { ctx.font = '800 34px "Inter Display",sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.strokeText(label, x, y + 44); ctx.fillStyle = '#fff'; ctx.fillText(label, x, y + 44); }
}
// rota que se desenha (p: 0..1)
function mapRoute(pts, p, col = '#ffd34d', dash = false) {
  const P = pts.map(([lo, la]) => [MAP.x(lo), MAP.y(la)]);
  let len = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); len += d; }
  let left = len * p; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [c, w] of [[OL, 16], [col, 8]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(dash ? [18, 14] : []); ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); left = len * p;
    for (let i = 1; i < P.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); ctx.lineTo(lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)); left -= seg[i - 1]; }
    ctx.stroke();
  }
  ctx.setLineDash([]);
}
function rain(t, n = 160, col = 'rgba(200,220,255,.6)') {
  ctx.strokeStyle = col; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) { const x = (rnd(i) * (W + 400) - 200 + t * 200) % (W + 400) - 200, y = (rnd(i + 40) * H + t * 1400 * (0.8 + rnd(i) * 0.4)) % (H + 100) - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y + 40); ctx.stroke(); }
}
function lightning(t, period = 4.3) {
  const ph = t % period; if (ph < 0.12 || (ph > 0.2 && ph < 0.26)) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(230,240,255,.45)'; ctx.fillRect(0, 0, W, H); }
}
