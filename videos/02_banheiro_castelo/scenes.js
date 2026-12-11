// Cenas do vídeo 02 — Como era ir ao banheiro num castelo medieval
const STONE = '#b3aa98', STONE2 = '#9a907d', TUNIC = { shirt: '#8a6a45', pants: '#5a4a3a', hair: '#3a2a1e' };
const NOBLE = { shirt: '#7a2e3a', pants: '#3a2a3a', hair: '#4a3020' }, KING = { shirt: '#5a2a7a', pants: '#3a2a4a', hair: '#8a6a3a' };
const SERVANT = { shirt: '#3f6f5a', pants: '#3a3a3a', hair: '#2a1e18' }, ROMAN = { shirt: '#c9b48a', pants: '#8a5a3a', hair: '#2a1e18' };

function txt(s, x, y, size = 60, col = '#fff', align = 'center', stroke = true, font = '900') {
  ctx.font = `${font} ${size}px "Inter Display",sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (stroke) { ctx.lineWidth = size / 6; ctx.strokeStyle = OL; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function crown(x, y, s) { shape('#e8b93a', () => { ctx.moveTo(x - 45 * s, y); ctx.lineTo(x - 50 * s, y - 50 * s); ctx.lineTo(x - 22 * s, y - 25 * s); ctx.lineTo(x, y - 60 * s); ctx.lineTo(x + 22 * s, y - 25 * s); ctx.lineTo(x + 50 * s, y - 50 * s); ctx.lineTo(x + 45 * s, y); ctx.closePath(); }, 5); }
function bricks(x, y, w, h, col = STONE) {
  shape(col, () => ctx.rect(x, y, w, h)); ctx.strokeStyle = 'rgba(60,50,40,.35)'; ctx.lineWidth = 3;
  for (let r = 0; r < h / 40; r++) { ctx.beginPath(); ctx.moveTo(x, y + r * 40); ctx.lineTo(x + w, y + r * 40); ctx.stroke(); for (let c = 0; c < w / 80; c++) { const xx = x + c * 80 + (r % 2) * 40; if (xx < x + w) { ctx.beginPath(); ctx.moveTo(xx, y + r * 40); ctx.lineTo(xx, y + r * 40 + 40); ctx.stroke(); } } }
  ctx.strokeStyle = OL; ctx.lineWidth = LW; ctx.strokeRect(x, y, w, h);
}
function crenel(x, y, w, col = STONE) { for (let i = 0; i < w / 60; i++) if (i % 2 === 0) shape(col, () => ctx.rect(x + i * 60, y - 40, 60, 40)); }
function flag(t, x, y, col = '#b8352b') { ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 120); ctx.stroke(); shape(col, () => { ctx.moveTo(x, y - 120); for (let i = 0; i <= 10; i++) ctx.lineTo(x + i * 9, y - 120 + Math.sin(t * 4 + i * .6) * 6 + i * 1.5); ctx.lineTo(x + 90, y - 80); for (let i = 10; i >= 0; i--) ctx.lineTo(x + i * 9, y - 80 + Math.sin(t * 4 + i * .6) * 6 + i * 0.5); ctx.closePath(); }, 5); }
function castle(t, x, y, s, gards = 0, col = STONE) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  bricks(-400, -360, 800, 360, col); crenel(-400, -360, 800, col);
  for (const tx of [-470, 330]) { bricks(tx, -520, 140, 520, STONE2); crenel(tx, -520, 140, STONE2); shape('#3a3530', () => rr(tx + 50, -420, 40, 60, 20), 4); }
  bricks(-110, -620, 220, 620, col); crenel(-110, -620, 220, col); flag(t, 0, -660);
  shape('#4a3a2a', () => { ctx.moveTo(-70, 0); ctx.lineTo(-70, -120); ctx.arc(0, -120, 70, Math.PI, 0); ctx.lineTo(70, 0); ctx.closePath(); });
  for (let i = 0; i < gards; i++) { const gx = -330 + i * 230; shape(STONE2, () => ctx.rect(gx, -300, 90, 80)); for (let k = 0; k < 3; k++) shape(STONE, () => { ctx.moveTo(gx + 10 + k * 30, -220); ctx.lineTo(gx + 25 + k * 30, -190); ctx.lineTo(gx + 40 + k * 30, -220); ctx.closePath(); }, 4); }
  ctx.restore();
}
function hill(col = '#7fae6a', y = 760) { shape(col, () => { ctx.moveTo(-400, H + 400); ctx.lineTo(-400, y + 80); ctx.quadraticCurveTo(960, y - 160, 2320, y + 80); ctx.lineTo(2320, H + 400); ctx.closePath(); }); }
function moat(t, y, col = '#5b6e4a') { shape(col, () => { ctx.moveTo(-400, H + 400); ctx.lineTo(-400, y); for (let x = -400; x <= 2320; x += 20) ctx.lineTo(x, y + Math.sin(x / 90 + t) * 6); ctx.lineTo(2320, H + 400); ctx.closePath(); }); }
function skyDay(t) { L(0.25); sky('#9fd0ea', '#efe9d6', 700); cloud(300 + t * 6, 180, 1.1, '#fff'); cloud(1450 + t * 4, 140, 0.9, '#fff'); L(1); }
function skyDusk(t) { L(0.25); sky('#4a3a6b', '#f2a062', 700); sun(1500, 520, 110, '#ffc46b'); L(1); }
function skyNight(t) { L(0.25); sky('#101a33', '#2c3a5e', 700); stars(t, 80); moon(1550, 170, 60); L(1); }
function parchment(x, y, w, h, p = 1) { // pergaminho que desenrola na vertical
  const hh = h * ease(clamp(p, 0, 1));
  shape('#efd9a7', () => rr(x - w / 2, y - hh / 2, w, hh, 10)); ctx.strokeStyle = 'rgba(140,100,50,.25)'; ctx.lineWidth = 3;
  for (const yy of [y - hh / 2, y + hh / 2]) shape('#d9bd83', () => rr(x - w / 2 - 30, yy - 22, w + 60, 44, 22));
  return hh;
}
function scrollList(t, items, p, struck = 0, title = '') {
  L(0.3); sky('#3a2a1e', '#5a4330', 1080); L(1);
  const hh = parchment(960, 540, 1100, 860, p * 3);
  if (hh < 800) return;
  if (title) txt(title, 960, 200, 64, THEME.fg, 'center', false);
  items.forEach((it, i) => { const a = clamp(p * (items.length + 2) - i - 1, 0, 1); if (a <= 0) return; ctx.globalAlpha = a;
    const y = 290 + i * (560 / items.length) + 30; txt(it, 960, y, items.length > 6 ? 46 : 56, '#4a2e14', 'center', false, '800');
    if (i < struck) { ctx.strokeStyle = '#b8352b'; ctx.lineWidth = 10; ctx.lineCap = 'round'; const w = ctx.measureText(it).width; ctx.beginPath(); ctx.moveTo(960 - w / 2 - 20, y); ctx.lineTo(960 - w / 2 - 20 + (w + 40) * clamp(a * 1.5, 0, 1), y); ctx.stroke(); }
    ctx.globalAlpha = 1; });
}
function stink(t, x, y, n = 5, col = 'rgba(120,170,60,.8)') { ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const p = (t * 0.4 + i / n) % 1; ctx.globalAlpha = 1 - p; ctx.beginPath(); for (let k = 0; k <= 10; k++) ctx.lineTo(x + (i - n / 2) * 40 + Math.sin(k + t * 3 + i) * 14, y - p * 200 - k * 12); ctx.stroke(); } ctx.globalAlpha = 1; }
function barrel(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape('#8a5a33', () => { ctx.moveTo(-50, -70); ctx.quadraticCurveTo(-65, 0, -50, 70); ctx.lineTo(50, 70); ctx.quadraticCurveTo(65, 0, 50, -70); ctx.closePath(); }); ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 7; for (const yy of [-40, 40]) { ctx.beginPath(); ctx.moveTo(-58, yy); ctx.lineTo(58, yy); ctx.stroke(); } ctx.restore(); }
function horse(t, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = Math.sin(t * 4) * 8;
  for (const lx of [-70, -40, 50, 80]) limb([[lx, 0], [lx + w * (lx > 0 ? 1 : -1), 110]], '#8a5a3a', 18);
  shape('#9a6a42', () => ctx.ellipse(0, -20, 120, 55, 0, 0, Math.PI * 2)); shape('#9a6a42', () => { ctx.moveTo(90, -50); ctx.lineTo(150, -150); ctx.lineTo(200, -130); ctx.lineTo(130, -30); ctx.closePath(); });
  shape('#9a6a42', () => ctx.ellipse(185, -140, 45, 26, 0.4, 0, Math.PI * 2)); ctx.fillStyle = OL; ctx.beginPath(); circ(190, -150, 5); ctx.fill(); ctx.restore(); }
function cart(t, x, y, s = 1, n = 3) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < n; i++) barrel(-120 + i * 120, -110, 0.9); shape('#7a5030', () => ctx.rect(-220, -40, 440, 40)); for (const wx of [-140, 140]) { ctx.save(); ctx.translate(wx, 20); ctx.rotate(t); shape('#6a4428', () => circ(0, 0, 50)); ctx.strokeStyle = OL; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 1.57) * 48, Math.sin(k * 1.57) * 48); ctx.stroke(); } ctx.restore(); } ctx.restore(); }
function townhouse(x, y, w, h, lit = false) {
  shape('#e2d3b0', () => ctx.rect(x, y - h, w, h)); ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 12; ctx.strokeRect(x, y - h, w, h); ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w, y - h / 2); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y - h / 2); ctx.stroke();
  shape('#7a3e2a', () => { ctx.moveTo(x - 20, y - h); ctx.lineTo(x + w / 2, y - h - 120); ctx.lineTo(x + w + 20, y - h); ctx.closePath(); });
  shape(lit ? '#ffd56a' : '#4a5a70', () => rr(x + w / 2 - 30, y - h + 40, 60, 70, 4), 5); shape('#5a3a22', () => rr(x + w / 2 - 35, y - 120, 70, 120, 4), 5);
}
function chamberPot(x, y, s = 1, col = '#e9e2d0') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(col, () => { ctx.moveTo(-60, -50); ctx.quadraticCurveTo(-70, 40, 0, 45); ctx.quadraticCurveTo(70, 40, 60, -50); ctx.closePath(); }); shape(col, () => ctx.ellipse(0, -50, 66, 14, 0, 0, Math.PI * 2)); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(72, -10, 22, -1.2, 1.2); ctx.stroke(); ctx.restore(); }
function closeStool(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape('#a8262e', () => rr(-110, -150, 220, 150, 10)); shape('#c23a42', () => rr(-120, -175, 240, 32, 8)); for (let i = 0; i < 9; i++) shape('#e8b93a', () => ctx.rect(-105 + i * 24, -143, 10, 22), 2); ctx.restore(); }
function column(x, y, h, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape('#e9e2d0', () => ctx.rect(-40, -h, 80, h)); ctx.strokeStyle = 'rgba(120,110,90,.5)'; ctx.lineWidth = 4; for (let i = -25; i <= 25; i += 16) { ctx.beginPath(); ctx.moveTo(i, -h + 20); ctx.lineTo(i, -10); ctx.stroke(); } shape('#d9d0bb', () => ctx.rect(-60, -h - 24, 120, 24)); shape('#d9d0bb', () => ctx.rect(-55, -16, 110, 16)); ctx.restore(); }
function latrineBench(t, x, y, n, people = 0, opt = ROMAN, water = false) {
  if (water) { shape('#5b8aa8', () => ctx.rect(x - 60, y + 60, n * 180 + 120, 50), 5); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const xx = x + ((t * 120 + i * 140) % (n * 180 + 60)); ctx.beginPath(); ctx.moveTo(xx, y + 85); ctx.lineTo(xx + 40, y + 85); ctx.stroke(); } }
  for (let i = 0; i < people; i++) person(t, x + 90 + i * 180, y - 10, 0.75, 'sit', Object.assign({ seed: 20 + i, mood: i % 2 ? 'happy' : null }, opt));
  shape('#d9d0bb', () => ctx.rect(x - 60, y, n * 180 + 120, 60));
  for (let i = 0; i < n; i++) shape('#3a3530', () => { ctx.arc(x + 90 + i * 180, y + 16, 18, Math.PI, 0); ctx.lineTo(x + 100 + i * 180, y + 60); ctx.lineTo(x + 80 + i * 180, y + 60); ctx.closePath(); }, 0);
}
function coin(x, y, s = 1) { shape('#e8b93a', () => circ(x, y, 26 * s), 5); ctx.strokeStyle = '#b8862b'; ctx.lineWidth = 4; ctx.beginPath(); circ(x, y, 16 * s); ctx.stroke(); }
function hand(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape('#f1c79b', () => { ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-140, -60, -80, -70); ctx.lineTo(100, -70); ctx.quadraticCurveTo(150, -40, 120, 0); ctx.closePath(); }); limb([[-40, 0], [-80, 200]], '#8a6a45', 80); ctx.restore(); }
function goose(t, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape('#f4f4f4', () => ctx.ellipse(0, 0, 90, 55, 0, 0, Math.PI * 2)); limb([[60, -20], [90, -90], [80, -150]], '#f4f4f4', 30); shape('#f4f4f4', () => circ(85, -160, 28)); shape('#f2a134', () => { ctx.moveTo(108, -165); ctx.lineTo(150, -158); ctx.lineTo(108, -150); ctx.closePath(); }, 4); ctx.fillStyle = OL; ctx.beginPath(); circ(92, -168, 5); ctx.fill(); ctx.restore(); }
function room(wall = '#c9a97a', floor = '#8a6440') { L(0.3); ctx.fillStyle = wall; ctx.fillRect(-1000, -1000, W + 2000, 3000); L(1); shape(floor, () => ctx.rect(-400, 800, W + 800, 600)); }
function candle(t, x, y) { shape('#efe6cf', () => rr(x - 14, y - 70, 28, 70, 4), 4); ctx.save(); ctx.shadowColor = '#ffcf6a'; ctx.shadowBlur = 50; shape('#ffcf6a', () => ctx.ellipse(x, y - 90 + Math.sin(t * 9) * 2, 10, 20, 0, 0, Math.PI * 2), 3); ctx.restore(); }
function wardrobe(x, y, open = 1) { shape('#7a5030', () => rr(x - 260, y - 520, 520, 520, 10)); shape('#3a2a1e', () => ctx.rect(x - 230, y - 490, 460, 460), 0);
  const cols = ['#7a2e3a', '#3f6f8f', '#c9a13b', '#4f7a4a', '#8a3a6a']; cols.forEach((c, i) => shape(c, () => { ctx.moveTo(x - 200 + i * 90, y - 460); ctx.lineTo(x - 230 + i * 90, y - 220); ctx.lineTo(x - 150 + i * 90, y - 220); ctx.closePath(); }, 4));
  for (let i = 0; i < 6; i++) coin(x - 160 + i * 60, y - 90, 0.8); shape('#c94a4a', () => circ(x + 150, y - 140, 20), 4); shape('#4a9ac9', () => circ(x + 100, y - 150, 16), 4); }

window.SCENES = [
  // 0 viela à noite: o homem e a fossa
  { shots: [[1, 960, 540], [1.5, 900, 640], [1.35, 1150, 600]], draw(t, s) {
    skyNight(t); L(0.5); for (let i = 0; i < 6; i++) townhouse(-200 + i * 380, 760, 300, 380 + (i % 2) * 80, i === 2); L(1);
    shape('#5a5248', () => ctx.rect(-400, 760, W + 800, 600)); shape('#2a2420', () => ctx.ellipse(1150, 860, 170, 50, 0, 0, Math.PI * 2));
    shape('#6a4a2e', () => { ctx.moveTo(1000, 830); ctx.lineTo(1080 + (s.p > .5 ? 40 : 0), 850 + (s.p > .5 ? 40 : 0)); ctx.lineTo(1080, 870); ctx.lineTo(990, 850); ctx.closePath(); });
    person(t, 820, 860, 0.9, 'hands', Object.assign({ mood: 'focus', seed: 1 }, TUNIC)); barrel(700, 870, 0.5);
    ctx.save(); ctx.shadowColor = '#ffcf6a'; ctx.shadowBlur = 60; shape('#ffcf6a', () => rr(930, 700, 30, 40, 6), 4); ctx.restore(); stink(t, 1150, 820, 4);
  } },
  // 1 pergaminho com o título
  { shots: [[1, 960, 540]], draw(t, s) { L(0.3); sky('#3a2a1e', '#5a4330', 1080); L(1); const hh = parchment(960, 540, 1100, 600, s.p * 4); if (hh > 500) { txt('O BANHEIRO', 960, 470, 110, '#4a2e14', 'center', false); txt('MEDIEVAL', 960, 600, 110, '#b8352b', 'center', false); } } },
  // 2 castelo na colina
  { shots: [[1, 960, 540], [1.4, 960, 450], [1.25, 700, 500]], draw(t, s) { skyDay(t); L(0.6); hill('#8fbf6a', 700); L(1); castle(t, 960, 760, 0.85); hill('#7fae6a', 860); } },
  // 3 corte: a garderobe saliente na parede
  { shots: [[1, 960, 540], [1.4, 1150, 500]], draw(t, s) {
    skyDay(t); bricks(300, 100, 700, 1000); shape('#d9cdb4', () => ctx.rect(360, 300, 560, 400)); // interior
    bricks(1000, 330, 280, 220, STONE2); for (let k = 0; k < 4; k++) shape(STONE, () => { ctx.moveTo(1010 + k * 65, 550); ctx.lineTo(1040 + k * 65, 610); ctx.lineTo(1070 + k * 65, 550); ctx.closePath(); });
    shape('#d9cdb4', () => ctx.rect(1020, 350, 240, 170)); shape(STONE2, () => ctx.rect(1020, 460, 240, 60)); shape('#2a2420', () => ctx.ellipse(1140, 470, 50, 12, 0, 0, Math.PI * 2), 3);
    person(t, 1130, 470, 0.6, 'sit', Object.assign({ seed: 3 }, NOBLE));
    ctx.setLineDash([12, 10]); ctx.strokeStyle = '#b8352b'; ctx.lineWidth = 5; ctx.strokeRect(995, 325, 290, 290); ctx.setLineDash([]);
  } },
  // 4 o duto até o fosso
  { shots: [[1, 960, 540], [1.5, 960, 760]], draw(t, s) {
    skyDay(t); bricks(500, -100, 900, 900); bricks(860, 150, 220, 160, STONE2); shape('#2a2420', () => ctx.rect(940, 310, 60, 490)); moat(t, 800);
    for (let i = 0; i < 4; i++) { const p = (t * 0.6 + i / 4) % 1; shape('#6a4a2e', () => circ(970, 330 + p * 480, 10), 3); }
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 4; const r = (t * 60) % 120; ctx.beginPath(); ctx.ellipse(970, 830, 40 + r, 10 + r / 6, 0, 0, Math.PI * 2); ctx.stroke();
  } },
  // 5 o "dansker": torre sobre o rio
  { shots: [[1, 960, 540], [1.4, 1300, 560]], draw(t, s) {
    skyDay(t); castle(t, 500, 760, 0.7); shape('#7fae6a', () => ctx.rect(-400, 760, 1300, 600)); moat(t, 800, '#4f8aa8');
    shape(STONE2, () => ctx.rect(800, 420, 480, 50)); for (let i = 0; i < 3; i++) shape(STONE, () => { ctx.moveTo(840 + i * 150, 470); ctx.lineTo(840 + i * 150, 620); ctx.lineTo(900 + i * 150, 620); ctx.lineTo(900 + i * 150, 470); ctx.closePath(); });
    bricks(1250, 300, 200, 560, STONE2); crenel(1250, 300, 200, STONE2);
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 5; for (let i = 0; i < 10; i++) { const x = ((t * 150 + i * 220) % 2400) - 200; ctx.beginPath(); ctx.moveTo(x, 900 + (i % 3) * 50); ctx.lineTo(x + 60, 900 + (i % 3) * 50); ctx.stroke(); }
  } },
  // 6 castelo com 3 garderobes visíveis
  { shots: [[1, 960, 540], [1.6, 960, 480]], draw(t, s) { skyDay(t); L(0.6); hill('#8fbf6a', 720); L(1); castle(t, 960, 820, 0.95, 3); hill('#7fae6a', 900); } },
  // 7 pergaminho com os apelidos
  { shots: [[1, 960, 540]], draw(t, s) { scrollList(t, ['CÂMARA PRIVADA', 'GONG', 'CASA DE CERCO', 'NECESSARIUM', 'TORRE DOURADA'], s.p, 0, 'OS APELIDOS'); } },
  // 8 CTA: castelo ao entardecer
  { shots: [[1, 960, 540], [1.25, 960, 480]], draw(t, s) { skyDusk(t); L(0.6); hill('#5a5a7a', 720); L(1); castle(t, 960, 820, 0.9, 0, '#a89a8a'); hill('#4a4a6a', 900); } },
  // 9 o armário de valores
  { shots: [[1, 960, 540], [1.5, 960, 500]], draw(t, s) { room(); wardrobe(960, 820); } },
  // 10 roupas no duto, pulgas fugindo
  { shots: [[1, 960, 540], [1.5, 960, 480]], draw(t, s) {
    room('#b3aa98', '#8a8377'); bricks(700, -100, 520, 1000, STONE2); shape('#2a2420', () => ctx.rect(820, -100, 280, 1000), 0);
    ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(800, 150); ctx.lineTo(1120, 150); ctx.stroke();
    ['#7a2e3a', '#3f6f8f', '#c9a13b'].forEach((c, i) => { ctx.save(); ctx.translate(880 + i * 90, 150); ctx.rotate(Math.sin(t * 1.5 + i) * 0.05); shape(c, () => { ctx.moveTo(-40, 0); ctx.lineTo(40, 0); ctx.lineTo(55, 260); ctx.lineTo(-55, 260); ctx.closePath(); }); ctx.restore(); });
    stink(t, 960, 900, 5, 'rgba(255,255,255,.5)');
    ctx.fillStyle = OL; for (let i = 0; i < 14; i++) { const p = (t * 0.5 + rnd(i)) % 1, x = 960 + (rnd(i + 3) - 0.5) * 300 + (rnd(i) > .5 ? 1 : -1) * p * 700, y = 300 + rnd(i + 7) * 200 - Math.abs(Math.sin(p * 12)) * 80; ctx.globalAlpha = 1 - p; ctx.beginPath(); circ(x, y, 7); ctx.fill(); } ctx.globalAlpha = 1;
    if (s.p > 0.4) txt('AMÔNIA', 960, 820, 80, '#c9e86a');
  } },
  // 11 cabideiro moderno: "GARDEROBE"
  { shots: [[1, 960, 540], [1.4, 960, 420]], draw(t, s) {
    room('#e9e2d0', '#a89a8a'); shape('#3a3a3a', () => rr(560, 200, 800, 120, 10)); txt('GARDEROBE', 960, 262, 80, '#fff', 'center', false);
    ctx.strokeStyle = OL; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(500, 420); ctx.lineTo(1420, 420); ctx.stroke();
    ['#3f4f6f', '#7a2e3a', '#4f7a4a', '#c9a13b', '#5a5a5a', '#8a5a3a'].forEach((c, i) => shape(c, () => { ctx.moveTo(560 + i * 150, 420); ctx.lineTo(530 + i * 150, 760); ctx.lineTo(640 + i * 150, 760); ctx.lineTo(610 + i * 150, 420); ctx.closePath(); }));
  } },
  // 12 corte de uma casa com a fossa embaixo
  { shots: [[1, 960, 540], [1.5, 960, 800]], draw(t, s) {
    skyDay(t); shape('#6a5038', () => ctx.rect(-400, 700, W + 800, 600)); townhouse(660, 700, 600, 520);
    shape('#3a2a1e', () => rr(780, 760, 360, 220, 10)); shape('#5a4a2e', () => rr(800, 860, 320, 110, 8), 0); stink(t, 960, 860, 3);
    txt('FOSSA', 960, 1020, 56);
  } },
  // 13 fossa sob o porão com duto de madeira e chuva
  { shots: [[1, 960, 540], [1.4, 900, 700]], draw(t, s) {
    L(0.25); sky('#6f7f8f', '#b9c2c9', 700); L(1); shape('#6a5038', () => ctx.rect(-400, 700, W + 800, 600)); townhouse(660, 700, 600, 520);
    shape('#8a6440', () => ctx.rect(1260, 180, 40, 700)); shape('#3a2a1e', () => rr(980, 760, 360, 220, 10)); shape('#5a4a2e', () => rr(1000, 860, 320, 110, 8), 0);
    rain(t, 120); for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; shape('#7fb3d5', () => circ(1280, 200 + p * 650, 9), 3); }
  } },
  // 14 fossa cheia, cheiro
  { shots: [[1.3, 960, 640], [1, 960, 540]], draw(t, s) { L(0.3); ctx.fillStyle = '#6a5038'; ctx.fillRect(-400, -400, W + 800, H + 800); L(1); shape('#3a2a1e', () => rr(560, 400, 800, 500, 20)); shape('#5a4a2e', () => rr(590, 520, 740, 360, 14), 0); stink(t, 960, 520, 8); } },
  // 15 noite: o gong farmer, dois meninos, carroça com barris
  { shots: [[1, 960, 540], [1.5, 700, 640], [1.4, 1350, 640]], draw(t, s) {
    skyNight(t); L(0.5); for (let i = 0; i < 6; i++) townhouse(-200 + i * 380, 780, 300, 360, false); L(1); shape('#5a5248', () => ctx.rect(-400, 780, W + 800, 600));
    person(t, 600, 880, 0.95, 'hands', Object.assign({ mood: 'focus', seed: 4 }, TUNIC)); person(t, 780, 900, 0.6, 'stand', Object.assign({ seed: 5 }, TUNIC)); person(t, 880, 900, 0.6, 'hands', Object.assign({ seed: 6 }, TUNIC));
    barrel(760, 880, 0.35); cart(t * 0.2, 1350, 880, 0.9); horse(t, 1700, 880, 0.8);
    ctx.save(); ctx.shadowColor = '#ffcf6a'; ctx.shadowBlur = 60; shape('#ffcf6a', () => rr(520, 700, 30, 40, 6), 4); ctx.restore();
  } },
  // 16 dentro da fossa até a cintura
  { shots: [[1.3, 960, 560], [1, 960, 540]], draw(t, s) {
    L(0.3); ctx.fillStyle = '#3a2a1e'; ctx.fillRect(-400, -400, W + 800, H + 800); L(1); ctx.save(); ctx.shadowColor = '#ffcf6a'; ctx.shadowBlur = 80; shape('#ffcf6a', () => rr(1200, 300, 30, 40, 6), 4); ctx.restore();
    person(t, 960, 900, 1.2, 'hands', Object.assign({ mood: 'sad', seed: 4 }, TUNIC)); shape('#5a4a2e', () => { ctx.moveTo(-400, H + 400); ctx.lineTo(-400, 760); for (let x = -400; x <= 2320; x += 30) ctx.lineTo(x, 760 + Math.sin(x / 60 + t) * 6); ctx.lineTo(2320, H + 400); ctx.closePath(); });
    stink(t, 960, 760, 6);
  } },
  // 17 moedas caindo na mão
  { shots: [[1, 960, 540]], draw(t, s) { L(0.3); sky('#3a2a1e', '#5a4330', 1080); L(1); hand(960, 760, 1.4); for (let i = 0; i < 6; i++) { const k = clamp(s.p * 8 - i, 0, 1); coin(860 + (i % 3) * 90, lerp(-60, 640 - Math.floor(i / 3) * 30, ease(k)), 1.2); } } },
  // 18 carroça até a margem do rio; barcaça
  { shots: [[1, 960, 540], [1.4, 1100, 600]], draw(t, s) {
    skyDay(t); shape('#8fbf6a', () => ctx.rect(-400, 640, W + 800, 600)); moat(t, 820, '#4f8aa8');
    const cx = lerp(300, 900, ease(s.p)); cart(t * 0.5, cx, 760, 0.8); horse(t, cx + 320, 760, 0.7);
    shape('#6a4428', () => { ctx.moveTo(1200, 880); ctx.lineTo(1800, 880); ctx.lineTo(1750, 950); ctx.lineTo(1250, 950); ctx.closePath(); }); for (let i = 0; i < 4; i++) barrel(1300 + i * 120, 840, 0.5);
  } },
  // 19 o enorme monte com casinhas
  { shots: [[1, 960, 540], [1.4, 960, 560]], draw(t, s) {
    skyDay(t); shape('#6a5a3a', () => { ctx.moveTo(300, 820); ctx.quadraticCurveTo(960, 120, 1620, 820); ctx.closePath(); }); stink(t, 960, 400, 6);
    for (let i = 0; i < 8; i++) house(-100 + i * 300 + (i > 3 ? 600 : 0), 900, 180, 120, '#e2d3b0', '#7a3e2a'); shape('#8fbf6a', () => ctx.rect(-400, 900, W + 800, 500));
  } },
  // 20 o homem no barril até o pescoço, com placa
  { shots: [[1, 960, 540], [1.5, 960, 520]], draw(t, s) {
    skyDay(t); L(0.5); for (let i = 0; i < 6; i++) townhouse(-200 + i * 380, 780, 300, 360); L(1); shape('#8a8377', () => ctx.rect(-400, 780, W + 800, 600));
    person(t, 960, 820, 1, 'stand', Object.assign({ mood: 'sad', seed: 7 }, TUNIC)); barrel(960, 780, 1.6);
    shape('#efd9a7', () => rr(1180, 520, 340, 160, 8)); txt('CULPADO', 1350, 600, 54, '#b8352b', 'center', false);
    for (let i = 0; i < 3; i++) person(t, 300 + i * 180, 880, 0.7, i === 1 ? 'wave' : 'stand', Object.assign({ mood: 'happy', seed: 30 + i }, NOBLE));
  } },
  // 21 quarto à noite, penico embaixo da cama
  { shots: [[1, 960, 540], [1.6, 1000, 760]], draw(t, s) {
    room('#3a3550', '#5a4a3a'); shape('#7a5030', () => rr(500, 600, 900, 160, 10)); shape('#c9c2e0', () => rr(520, 560, 860, 60, 20)); shape('#5a3a6a', () => rr(700, 540, 680, 80, 20));
    shape('#f1c79b', () => circ(620, 560, 50)); chamberPot(1000, 830, 0.8); candle(t, 1500, 600); shape('#7a5030', () => rr(1440, 600, 120, 200, 6));
  } },
  // 22 o mercador e o penico de ouro gigante
  { shots: [[1, 960, 540], [1.5, 900, 500]], draw(t, s) {
    room('#c9443a', '#6a3a2a'); chamberPot(960, 760, 4.5, '#e8b93a'); shape('#8a5a33', () => { ctx.save(); ctx.translate(560, 800); ctx.rotate(-0.25); ctx.rect(0, -620, 30, 620); ctx.rect(120, -620, 30, 620); ctx.restore(); });
    ctx.save(); ctx.translate(560, 800); ctx.rotate(-0.25); ctx.strokeStyle = OL; ctx.lineWidth = 10; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, -60 - i * 100); ctx.lineTo(150, -60 - i * 100); ctx.stroke(); } ctx.restore();
    const k = ease(s.p); person(t, lerp(620, 760, k), lerp(760, 380, k), 0.75, 'hands', { shirt: '#3f6f8f', pants: '#2a3a4a', hair: '#1d1a1c', mood: 'focus', seed: 8 });
  } },
  // 23 penico esvaziado da janela na rua
  { shots: [[1, 960, 540], [1.4, 900, 500]], draw(t, s) {
    skyDay(t); shape('#8a8377', () => ctx.rect(-400, 860, W + 800, 500)); townhouse(500, 860, 700, 700);
    shape('#3a2a1e', () => rr(780, 300, 140, 140, 6)); person(t, 850, 480, 0.6, 'hands', Object.assign({ seed: 9 }, TUNIC)); chamberPot(930, 330, 0.5);
    if (s.p > 0.3) { const k = clamp((s.p - 0.3) * 3, 0, 1); ctx.strokeStyle = '#8a7a3a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(960, 330); ctx.quadraticCurveTo(1100, 360, lerp(960, 1150, k), lerp(330, 860, k)); ctx.stroke(); }
    person(t, 1500, 960, 0.9, 'stand', Object.assign({ mood: s.p > 0.6 ? 'scared' : null, seed: 10 }, NOBLE));
  } },
  // 24 varredores limpando a rua
  { shots: [[1, 960, 540], [1.4, 960, 640]], draw(t, s) {
    skyDay(t); L(0.5); for (let i = 0; i < 6; i++) townhouse(-200 + i * 380, 780, 300, 380); L(1); shape('#8a8377', () => ctx.rect(-400, 780, W + 800, 600));
    for (let i = 0; i < 3; i++) { const x = 500 + i * 400 + Math.sin(t * 2 + i) * 20; person(t, x, 900, 0.85, 'hands', Object.assign({ seed: 11 + i }, TUNIC)); ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + 40, 800); ctx.lineTo(x + 140, 960); ctx.stroke(); }
    cart(0, 1700, 940, 0.6, 2);
  } },
  // 25 pergaminho: mitos 1 a 4 riscados
  { shots: [[1, 960, 540]], draw(t, s) { scrollList(t, ['1. CASTELOS NÃO TINHAM BANHEIRO', '2. ERA SÓ UM BANHEIRO', '3. OS DEJETOS SUMIAM', '4. O PENICO', '5. ?', '6. ?', '7. ?'], s.p, 4, 'OS 7 MITOS'); } },
  // 26 materiais para se limpar
  { shots: [[1, 960, 540]], draw(t, s) {
    room('#c9a97a', '#8a6440'); shape('#7a5030', () => rr(160, 700, 1600, 60, 10));
    const IT = [['LÃ', '#efe6cf'], ['RENDA', '#ffffff'], ['CÂNHAMO', '#c9b48a'], ['TRAPOS', '#8a7a6a'], ['FOLHAS', '#5a9a4a'], ['FENO', '#e2c27a'], ['MUSGO', '#4f7a3a'], ['PEDRAS', '#9a9a9a'], ['CONCHAS', '#f2d0c0'], ['SABUGO', '#e8c14a']];
    IT.forEach(([n, c], i) => { const a = clamp(s.p * 12 - i, 0, 1); if (a <= 0) return; const x = 260 + (i % 5) * 350, y = i < 5 ? 400 : 640; ctx.save(); ctx.translate(x, y); ctx.scale(spring(a), spring(a)); shape(c, () => ctx.ellipse(0, 0, 80, 55, 0, 0, Math.PI * 2)); ctx.restore(); txt(n, x, y + 95, 40); });
  } },
  // 27 latrina romana: esponja no palito e balde de vinagre
  { shots: [[1, 960, 540], [1.6, 1400, 640]], draw(t, s) {
    room('#e2c99a', '#b39a72'); for (let i = 0; i < 4; i++) column(200 + i * 500, 520, 420); latrineBench(t, 300, 640, 5);
    shape('#8a6a45', () => rr(1360, 760, 160, 140, 10)); shape('#b8a06a', () => ctx.ellipse(1440, 765, 78, 16, 0, 0, Math.PI * 2), 4);
    ctx.save(); ctx.translate(1450, 760); ctx.rotate(-0.35 + Math.sin(t) * 0.05); shape('#8a5a33', () => ctx.rect(-6, -300, 12, 300), 4); shape('#e8c14a', () => ctx.ellipse(0, -310, 34, 26, 0, 0, Math.PI * 2)); ctx.restore(); txt('VINAGRE', 1440, 950, 40);
  } },
  // 28 China: folhas de papel e um estudioso
  { shots: [[1, 960, 540], [1.4, 1150, 600]], draw(t, s) {
    room('#e9d7b0', '#8a5a3a'); for (let i = 0; i < 8; i++) shape('#fbf6ea', () => rr(1100 + (i % 2) * 8, 760 - i * 22, 360, 20, 3), 3);
    shape('#6a3a2a', () => rr(300, 700, 600, 40, 6)); person(t, 600, 700, 0.9, 'sit', { shirt: '#3f6f8f', pants: '#2a3a4a', hair: '#1d1a1c', mood: 'focus', seed: 12 });
    shape('#fbf6ea', () => rr(640, 640, 140, 70, 3), 3); ctx.strokeStyle = OL; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(660, 655 + i * 14); ctx.lineTo(660 + 100 * clamp(s.p * 4 - i, 0, 1), 655 + i * 14); ctx.stroke(); }
  } },
  // 29 o escritor e o ganso
  { shots: [[1, 960, 540], [1.5, 1150, 600]], draw(t, s) { room('#c9a97a', '#8a6440'); shape('#6a3a2a', () => rr(300, 700, 600, 40, 6)); person(t, 600, 700, 0.9, 'sit', Object.assign({ mood: 'happy', seed: 13 }, NOBLE)); goose(t, 1250, 780, 1.4); } },
  // 30 a cadeira fechada de veludo vermelho
  { shots: [[1, 960, 540], [1.6, 960, 640]], draw(t, s) { room('#5a3a6a', '#7a5030'); shape('#b8862b', () => rr(560, 120, 800, 40, 8)); for (let i = 0; i < 2; i++) shape('#7a2e3a', () => { ctx.moveTo(560 + i * 800, 160); ctx.lineTo(560 + i * 800 + (i ? -200 : 200), 160); ctx.lineTo(560 + i * 800, 700); ctx.closePath(); }); closeStool(960, 820, 1.6); } },
  // 31 o artesão costurando veludo
  { shots: [[1, 960, 540], [1.5, 1050, 640]], draw(t, s) { room('#c9a97a', '#8a6440'); closeStool(1150, 820, 1.4); person(t, 800, 840, 0.95, 'hands', Object.assign({ mood: 'focus', seed: 14 }, TUNIC)); ctx.strokeStyle = '#e8b93a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(860, 720); ctx.quadraticCurveTo(950, 680 + Math.sin(t * 5) * 20, 1000, 700); ctx.stroke(); } },
  // 32 o criado com bacia, jarra e toalha ao lado do rei
  { shots: [[1, 960, 540], [1.5, 1150, 560], [1.5, 800, 600]], draw(t, s) {
    room('#5a3a6a', '#7a5030'); closeStool(800, 820, 1.4); person(t, 800, 700, 0.95, 'sit', Object.assign({ mood: 'focus', seed: 15 }, KING)); crown(800, 700 - 175 * 0.95 - 50, 0.9);
    person(t, 1200, 840, 0.95, 'hands', Object.assign({ seed: 16 }, SERVANT)); shape('#d9d0bb', () => ctx.ellipse(1205, 765, 70, 18, 0, 0, Math.PI * 2)); shape('#efe6cf', () => rr(1235, 640, 70, 26, 6), 4); shape('#c9c2b0', () => { ctx.moveTo(1340, 700); ctx.lineTo(1380, 700); ctx.lineTo(1400, 840); ctx.lineTo(1320, 840); ctx.closePath(); }, 4);
  } },
  // 33 o criado rico, com moedas e documentos
  { shots: [[1, 960, 540], [1.4, 960, 560]], draw(t, s) {
    room('#7a2e3a', '#5a3a2a'); person(t, 960, 840, 1.05, 'stand', Object.assign({ mood: 'happy', seed: 16 }, { shirt: '#c9a13b', pants: '#3a2a4a', hair: '#2a1e18' }));
    for (let i = 0; i < 10; i++) coin(600 + (i % 5) * 50, 860 - Math.floor(i / 5) * 30); for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(1300 + i * 40, 760 - i * 20); ctx.rotate(0.1 * i); shape('#efd9a7', () => rr(-80, -100, 160, 200, 6)); ctx.restore(); }
  } },
  // 34 latrina romana com água correndo; pessoas conversando
  { shots: [[1, 960, 540], [1.5, 800, 620]], draw(t, s) { room('#e2c99a', '#b39a72'); for (let i = 0; i < 4; i++) column(200 + i * 500, 520, 420); latrineBench(t, 260, 640, 6, 5, ROMAN, true); } },
  // 35 soldados romanos no forte da Muralha de Adriano
  { shots: [[1, 960, 540], [1.5, 900, 600]], draw(t, s) { skyDay(t); bricks(-200, 300, 2320, 340, STONE2); crenel(-200, 300, 2320, STONE2); shape('#8fbf6a', () => ctx.rect(-400, 640, W + 800, 600)); latrineBench(t, 260, 700, 6, 6, { shirt: '#b8352b', pants: '#8a6a45', hair: '#2a1e18' }, true); } },
  // 36 colunas caindo
  { shots: [[1, 960, 540]], draw(t, s) { skyDusk(t); shape('#b39a72', () => ctx.rect(-400, 840, W + 800, 500)); for (let i = 0; i < 5; i++) { const k = ease(clamp(s.p * 2 - i * 0.2, 0, 1)); column(300 + i * 330, 840, 460, (i % 2 ? 1 : -1) * k * 1.45); } } },
  // 37 a mansão e Harington com a privada de descarga
  { shots: [[1, 960, 540], [1.5, 1100, 600]], draw(t, s) {
    room('#d9cdb4', '#8a6440'); shape('#7a5030', () => rr(1050, 380, 260, 150, 8)); ctx.strokeStyle = OL; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(1180, 530); ctx.lineTo(1180, 640); ctx.stroke();
    shape('#8a5a33', () => rr(1060, 640, 240, 180, 10)); shape('#6a4428', () => rr(1040, 620, 280, 40, 10));
    if (s.p > 0.5) { for (let i = 0; i < 6; i++) { const p = (t * 1.2 + i / 6) % 1; shape('#7fb3d5', () => circ(1180, 540 + p * 100, 8), 3); } }
    person(t, 760, 840, 1, 'wave', Object.assign({ mood: 'happy', seed: 17 }, { shirt: '#2f3a52', pants: '#2a2a2a', hair: '#6a4a2a' }));
  } },
  // 38 a rainha franzindo o nariz
  { shots: [[1.3, 960, 500], [1, 960, 540]], draw(t, s) { room('#5a3a6a', '#7a5030'); person(t, 960, 860, 1.2, 'stand', { shirt: '#c9a13b', pants: '#7a2e3a', hair: '#c96a3a', mood: 'sad', seed: 18, skirt: true }); crown(960, 860 - 175 * 1.2 - 60, 1); stink(t, 960, 760, 4); } },
  // 39 o Palácio de Cristal e a fila pagando um centavo
  { shots: [[1, 960, 540], [1.5, 1300, 700]], draw(t, s) {
    skyDay(t); shape('#cfe6f5', () => { ctx.moveTo(200, 700); ctx.lineTo(200, 400); ctx.quadraticCurveTo(960, 120, 1720, 400); ctx.lineTo(1720, 700); ctx.closePath(); });
    ctx.strokeStyle = 'rgba(42,28,20,.4)'; ctx.lineWidth = 4; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(260 + i * 82, 700); ctx.lineTo(260 + i * 82, 330); ctx.stroke(); } shape('#8fbf6a', () => ctx.rect(-400, 700, W + 800, 600));
    for (let i = 0; i < 6; i++) person(t, 500 + i * 160, 880, 0.75, 'stand', Object.assign({ seed: 40 + i }, i % 2 ? NOBLE : SERVANT));
    coin(1500, lerp(600, 800, (t % 1.5) / 1.5)); shape('#7a5030', () => rr(1420, 800, 200, 120, 8)); txt('1 PENNY', 1520, 980, 44);
  } },
  // 40 Thomas Crapper e a placa
  { shots: [[1, 960, 540], [1.4, 960, 520]], draw(t, s) { room('#d9cdb4', '#8a6440'); shape('#2a3a52', () => rr(560, 160, 800, 140, 10)); txt('T. CRAPPER & CO.', 960, 232, 70, '#e8b93a', 'center', false); person(t, 960, 860, 1.1, 'stand', Object.assign({ mood: 'happy', seed: 19 }, { shirt: '#2f3a52', pants: '#2a2a2a', hair: '#3a2a1e' })); shape('#3a2a1e', () => { ctx.ellipse(940, 860 - 175 * 1.1 + 34, 26, 8, 0.2, 0, Math.PI * 2); ctx.moveTo(1006, 860 - 175 * 1.1 + 34); ctx.ellipse(980, 860 - 175 * 1.1 + 34, 26, 8, -0.2, 0, Math.PI * 2); }, 3); } },
  // 41 conclusão: castelo ao pôr do sol e os 7 mitos riscados
  { shots: [[1, 960, 540], [1, 960, 540]], draw(t, s) { if (s.k % 2 === 0) { skyDusk(t); L(0.6); hill('#5a5a7a', 720); L(1); castle(t, 960, 820, 0.9, 1, '#a89a8a'); hill('#4a4a6a', 900); } else scrollList(t, ['1. CASTELOS NÃO TINHAM BANHEIRO', '2. ERA SÓ UM BANHEIRO', '3. OS DEJETOS SUMIAM', '4. O PENICO', '5. NADA PARA SE LIMPAR', '6. O REI IA SOZINHO', '7. A DESCARGA É MODERNA'], Math.max(s.lp, .99), 7, 'OS 7 MITOS'); } },
  // 42 castelo à noite (CTA final)
  { shots: [[1, 960, 540], [1.2, 960, 500]], draw(t, s) { skyNight(t); L(0.6); hill('#2a3a4a', 720); L(1); castle(t, 960, 820, 0.9, 0, '#6a6a7a'); hill('#1f2a3a', 900); } },
];
