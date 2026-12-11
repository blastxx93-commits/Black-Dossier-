// Cenas do vídeo 01 — Poon Lim. Cada cena: { shots: [[zoom, cx, cy], ...], draw(t, s) }
// t = tempo desde o início da cena; s.p = progresso da cena (0..1); s.k = índice do plano
const POON = { shirt: '#f4f1ea', pants: '#3a4458' };
const VEST = { shirt: '#f08a2c', pants: '#3a4458' };
const THIN = { shirt: '#ece6d6', pants: '#3a4458', thin: 8 };
const SKIRT = { shirt: '#ece6d6', pants: '#3a4458', thin: 10, skirt: true };

// ---------- ambientes ----------
function envNight(t, moonX = 1500) { L(0.25); sky('#0d1630', '#2a3a66', 600); stars(t); moon(moonX, 190, 70); L(0.6); sea(t, 600, ['#1d2c55', '#18254a'], 12); L(1); }
function envDay(t) { L(0.25); sky('#7ec3e6', '#d4eef7', 620); cloud(250 + t * 8, 200, 1.1, '#fff'); cloud(1350 + t * 5, 150, 1, '#fff'); L(0.6); sea(t, 620, ['#3f8fbf', '#2f78a8'], 8, 0.6); L(1); }
function envHot(t) { L(0.2); sky('#8ccbea', '#fff1cf', 620); sun(1500, 170, 110, '#fff2a8'); L(0.6); sea(t, 620, ['#3f8fbf', '#2f78a8'], 6, 0.5); L(1); }
function envDawn(t) { L(0.25); sky('#f2a65a', '#fbe0a6', 620); sun(1350, 600, 110, '#ffd66b'); cloud(200 + t * 10, 200, 1, 'rgba(255,236,200,.8)'); L(0.6); sea(t, 620, ['#3e6f96', '#2f5c82'], 8, 0.7); L(1); }
function envSunset(t, sunY = 620) { L(0.25); sky('#4a2f6b', '#f3955a', 640); sun(960, sunY, 150, '#ffb25a'); cloud(250, 260, 1.3, 'rgba(255,170,140,.55)'); cloud(1450, 220, 1.1, 'rgba(255,170,140,.5)'); L(0.6); sea(t, 640, ['#7a4a78', '#5a3a68'], 6, 0.5); L(1); }
function front(t, kind) {
  const c = { night: ['#121c3a', 12, 1], day: ['#256a98', 8, .6], hot: ['#256a98', 6, .5], dawn: ['#244b6c', 8, .7], sunset: ['#3e2a55', 6, .5], storm: ['#2f3a48', 34, 1.6] }[kind];
  sea(t, 860, [c[0]], c[1], c[2]);
}
function envStorm(t) {
  L(0.25); sky('#232a36', '#46505f', 600);
  for (let i = 0; i < 5; i++) cloud(i * 420 - 100 + Math.sin(t * .3 + i) * 40, 140 + (i % 2) * 60, 1.6, '#333b48');
  L(0.6); sea(t, 600, ['#3b4756', '#323d4b'], 34, 1.6); L(1);
}
// Poon na jangada (com balanço)
function poonRaft(t, x, y, s, pose, o = {}, canopy = false, items = false) {
  const b = bob(t, 1.3, 7 * s), r = Math.sin(t * 1.3) * 0.03;
  ctx.save(); ctx.translate(x, y + b); ctx.rotate(r); ctx.translate(-x, -y);
  if (canopy || items) raftCanopy(t, x, y, s, canopy, items); else raft(t, x, y, s, 0);
  if (pose) person(t, x - 30 * s, y - (pose === 'sit' ? 45 : 22) * s, 0.95 * s, pose, Object.assign({ seed: 1 }, POON, o));
  ctx.restore();
}
function mix(c1, c2, p) { const a = c1.match(/\w\w/g).map(h => parseInt(h, 16)), b = c2.match(/\w\w/g).map(h => parseInt(h, 16)); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], p)).toString(16).padStart(2, '0')).join(''); }
function swimmer(t, x, y, s, o = VEST, mood = 'scared', water = '#18254a') { // homem na água: só cabeça e ombros
  ctx.save(); ctx.translate(0, bob(t, 1.6, 6));
  person(t, x, y + 160 * s, s, 'hands', Object.assign({ mood, seed: 2 }, o));
  shape('#8a5a33', () => rr(x - 160 * s, y + 20 * s, 320 * s, 34 * s, 8), 5);
  ctx.restore();
  shape(water, () => { ctx.moveTo(x - 400 * s, H + 400); ctx.lineTo(x - 400 * s, y + 45 * s);
    for (let i = 0; i <= 40; i++) { const xx = x - 400 * s + i * 20 * s; ctx.lineTo(xx, y + 45 * s + Math.sin(xx / 40 + t * 2) * 6 * s); }
    ctx.lineTo(x + 400 * s, H + 400); ctx.closePath(); }, 0);
}

window.SCENES = [
  // 0 noite: homem na tábua, submarino emerge
  { shots: [[1, 960, 540], [1.5, 700, 650], [1.4, 1250, 600]], draw(t, s) {
    envNight(t); const rise = ease(clamp(s.p * 1.6, 0, 1));
    submarine(t, 1300, lerp(900, 690, rise), 0.8, rise > 0.95 ? 3 : 0, s.p > 0.7);
    sea(t, 700, ['#18254a'], 12); swimmer(t, 640, 640, 0.8); front(t, 'night');
  } },
  // 1 homem sozinho, câmera se afasta
  { shots: [[1.6, 960, 640], [1.1, 960, 560], [0.9, 960, 540]], draw(t, s) {
    envNight(t, 400); sea(t, 700, ['#18254a'], 12); swimmer(t, 960, 640, 0.7); front(t, 'night'); particles(t, 'rgba(200,220,255,.25)', 40, 8);
  } },
  // 2 vila em Hainan
  { shots: [[1, 960, 540], [1.35, 700, 620], [1.3, 1250, 600]], draw(t, s) {
    L(0.25); sky('#9fd6ef', '#f6f0d8', 600); sun(1600, 160, 80, '#fff2a8'); cloud(300 + t * 6, 180, 1, '#fff');
    L(0.5); shape('#7fae6a', () => { ctx.moveTo(-400, 560); ctx.quadraticCurveTo(400, 420, 900, 540); ctx.quadraticCurveTo(1500, 440, 2400, 560); ctx.lineTo(2400, 1500); ctx.lineTo(-400, 1500); ctx.closePath(); });
    L(1); shape('#93c46b', () => ctx.rect(-400, 700, 2800, 800));
    ctx.strokeStyle = '#6f9f4f'; ctx.lineWidth = 6; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-400, 730 + i * 45); ctx.lineTo(2400, 730 + i * 45); ctx.stroke(); }
    for (let i = 0; i < 40; i++) { const x = (i % 10) * 220 - 100, y = 750 + Math.floor(i / 10) * 90; ctx.strokeStyle = '#4f8a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10 + Math.sin(t * 2 + i) * 5, y - 40); ctx.moveTo(x, y); ctx.lineTo(x + 12 + Math.sin(t * 2 + i) * 5, y - 38); ctx.stroke(); }
    house(420, 700, 260, 170); house(760, 700, 200, 140, '#e2cfa8', '#7d3b28'); house(1500, 700, 240, 160);
    person(t, 1080, 760, 0.85, 'wave', { shirt: '#5a6e8a', pants: '#2f3a4a', mood: 'focus', seed: 3 });   // pai, professor de artes marciais
    person(t, 1220, 780, 0.6, 'stand', { shirt: '#e9e2cf', pants: '#4a5a6e', seed: 4 });
  } },
  // 3 porto de Hong Kong
  { shots: [[1, 960, 540], [1.4, 700, 600], [1.35, 1300, 560]], draw(t, s) {
    L(0.25); sky('#9cc9e6', '#eef3f0', 560);
    L(0.45); for (let i = 0; i < 9; i++) building(i * 230 - 150, 600, 180, 150 + rnd(i) * 220, ['#c9c2b2', '#b7b9bf', '#d7cdb6'][i % 3], '#ffe39a', 0.15, i);
    L(0.7); sea(t, 600, ['#4a86a8', '#3c7597'], 6, 0.5); ship(t, 1400 + Math.sin(t * .2) * 10, 640, 0.55, 0, false); ship(t, 400, 650, 0.4, 0, false);
    L(1); crane(250, 820, 0.9); crane(1650, 820, 0.8);
    shape('#8a7d6b', () => ctx.rect(-400, 800, 2800, 400)); shape('#a39580', () => ctx.rect(-400, 790, 2800, 24), 5);
    shape('#b07a45', () => rr(1100, 730, 90, 70, 8)); shape('#b07a45', () => rr(1180, 700, 90, 100, 8));
    person(t, 900, 790, 0.85, 'stand', Object.assign({ seed: 5 }, POON));
    shape('#7a5a3a', () => rr(950, 700, 50, 60, 10), 5);
  } },
  // 4 mapa: rotas e submarinos
  { shots: [[1, 960, 540], [1.35, 700, 450], [1.3, 1100, 600]], draw(t, s) {
    atlanticMap();
    const routes = [[[-74, 40], [-40, 45], [-6, 50]], [[-74, 40], [-55, 20], [-35, -5], [-20, -25], [18, -34]], [[-60, 10], [-30, 0], [-10, 5], [5, 4]], [[-5, 48], [-20, 20], [-17, 14]]];
    routes.forEach((r, i) => mapRoute(r, clamp(s.p * 2.2 - i * 0.25, 0, 1), '#ffd34d', true));
    for (let i = 0; i < 6; i++) { const k = clamp(s.p * 3 - 1 - i * 0.2, 0, 1); if (k > 0) { ctx.save(); ctx.globalAlpha = k; submarine(t, MAP.x([-45, -30, -25, -15, -38, -50][i]), MAP.y([42, 30, 12, 0, -5, 15][i]) + Math.sin(t + i) * 6, 0.12); ctx.restore(); } }
  } },
  // 5 o Benlomond navegando (dia)
  { shots: [[1, 960, 540], [1.5, 1000, 560], [1.25, 700, 560]], draw(t, s) {
    envDay(t); const x = 900 + t * 6;
    smoke(t, x + 5, 690 - 230 * 0.95, 0.95); ship(t, x, 700 + bob(t, 1, 4), 0.95, Math.sin(t) * 0.01, false);
    sea(t, 780, ['#2f78a8'], 8, .6); front(t, 'day');
  } },
  // 6 mapa: rota Suez → Cidade do Cabo → Paramaribo → Nova York
  { shots: [[1, 960, 540], [1.25, 1150, 640], [1.25, 700, 420]], draw(t, s) {
    atlanticMap();
    const R = [[32.5, 30], [37, 21], [43, 12], [51, 10], [45, -5], [41, -20], [35, -30], [18.4, -36], [8, -25], [-20, -10], [-42, 0], [-55.2, 5.8], [-65, 20], [-74, 40.7]];
    const p = ease(clamp(s.p * 1.15, 0, 1)); mapRoute(R, p);
    const pins = [[32.5, 30, 'SUEZ', 0], [18.4, -33.9, 'CIDADE DO CABO', .5], [-55.2, 5.8, 'PARAMARIBO', .8], [-74, 40.7, 'NOVA YORK', .98]];
    for (const [lo, la, n, at] of pins) mapPin(lo, la, n, '#c0392b', spring(clamp((p - at) * 6 + (at === 0 ? 1 : 0), 0, 1)));
  } },
  // 7 CTA: navio ao pôr do sol
  { shots: [[1, 960, 540], [1.3, 960, 600]], draw(t, s) {
    envSunset(t, 600); const x = 760 + t * 10; smoke(t, x + 5, 650 - 200 * .85, .85); ship(t, x, 680 + bob(t, 1, 3), .85, 0, true); front(t, 'sunset');
  } },
  // 8 noite: Benlomond e a silhueta do submarino; torpedos
  { shots: [[1, 960, 540], [1.3, 900, 650], [1.3, 1200, 600]], draw(t, s) {
    envNight(t); const x = 1100 + t * 4;
    smoke(t, x + 5, 690 - 230 * 0.9, 0.9); ship(t, x, 690 + bob(t, 1, 4), 0.9, 0, true);
    sea(t, 760, ['#18254a'], 10);
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#05080f'; ctx.beginPath(); ctx.ellipse(380, 900, 330, 45, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(340, 830, 90, 60); ctx.globalAlpha = 1;
    if (s.p > 0.55) { const k = clamp((s.p - 0.55) / 0.45, 0, 1); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; ctx.setLineDash([24, 18]);
      for (const dy of [0, 40]) { ctx.beginPath(); ctx.moveTo(700, 860 + dy); ctx.lineTo(lerp(700, x - 40, k), lerp(860 + dy, 770, k)); ctx.stroke(); } ctx.setLineDash([]); }
    front(t, 'night');
  } },
  // 9 explosão, o navio inclina (explosão no início da cena = "dois torpedos atingem")
  { shots: [[1.05, 960, 560], [1.45, 1100, 560], [1.3, 800, 560]], draw(t, s) {
    L(0.25); sky('#0d1630', '#3a2f4a', 600); stars(t, 50); L(0.6); sea(t, 600, ['#1d2c55', '#18254a'], 12); L(1);
    smoke(t, 965, 450, 1); smoke(t * 1.3, 1150, 600, 1.4, 1); smoke(t * 1.2, 800, 610, 1.1, 1);
    ship(t, 960, 700, 1, 0.03 + s.p * 0.08, true);
    explosion(t, 1150, 690, clamp(t / 2.2, 0, 1)); if (t > 0.6) explosion(t, 820, 700, clamp((t - 0.6) / 2.2, 0, 1));
    person(t, 700 + s.p * 80, 610, 0.32, 'stand', Object.assign({ mood: 'scared', seed: 6 }, VEST));
    sea(t, 770, ['#18254a'], 12); front(t, 'night');
    const fl = clamp(1 - t * 2.2, 0, 1); if (fl > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,220,160,${fl * .6})`; ctx.fillRect(0, 0, W, H); }
  } },
  // 10 navio afundando rápido
  { shots: [[1, 960, 540], [1.25, 980, 640]], draw(t, s) {
    L(0.25); sky('#0b1228', '#232d52', 640); stars(t, 50); moon(380, 180, 60); L(0.6); sea(t, 640, ['#1d2c55', '#18254a'], 14); L(1);
    const k = ease(s.p); ctx.save(); ctx.beginPath(); ctx.rect(-400, -400, W + 800, 1100 + 400 - 20); ctx.clip();
    ship(t, 980, 700 + k * 420, 1.0, 0.25 + k * 0.35, false); ctx.restore();
    bubbles(t, 1000, 760); sea(t, 720, ['#18254a', '#121c3a'], 14); debris(t, 980, 760);
  } },
  // 11 debaixo d'água: ele sobe
  { shots: [[1, 960, 540], [1.4, 960, 520]], draw(t, s) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f6f9f'); g.addColorStop(1, '#071226'); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#cfe9ff'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(200 + i * 300 + Math.sin(t + i) * 30, -50); ctx.lineTo(300 + i * 300, -50); ctx.lineTo(120 + i * 300, H + 50); ctx.lineTo(40 + i * 300, H + 50); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1;
    bubbles(t * 1.5, 960, lerp(1100, 500, s.p), 26);
    ctx.save(); ctx.translate(960, lerp(1250, 420, ease(s.p))); ctx.rotate(Math.sin(t * 2) * 0.1); person(t, 0, 0, 1.1, 'wave', Object.assign({ mood: 'scared', seed: 7 }, VEST)); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-400, 40, W + 800, 6);
  } },
  // 12 o submarino ao lado; tripulação ri
  { shots: [[1, 960, 540], [1.55, 1250, 520], [1.5, 600, 640]], draw(t, s) {
    envNight(t); submarine(t, 1250, 690, 0.85, 3, true); sea(t, 720, ['#18254a'], 12); swimmer(t, 560, 650, 0.75); front(t, 'night');
  } },
  // 13 boiando, o céu muda da noite para o amanhecer
  { shots: [[1.2, 960, 600], [1, 960, 540]], draw(t, s) {
    const k = ease(s.p); L(0.25); sky(mix('0d1630', 'f2a65a', k), mix('2a3a66', 'fbe0a6', k), 620); stars(t, Math.round(90 * (1 - k))); if (k > 0.3) sun(1400, lerp(760, 600, k), 100, '#ffd66b');
    L(0.6); sea(t, 620, [mix('1d2c55', '3e6f96', k), mix('18254a', '2f5c82', k)], 10); L(1);
    swimmer(t, 900, 660, 0.75, VEST, 'scared', mix('18254a', '2f5c82', k)); sea(t, 860, [mix('121c3a', '244b6c', k)], 10);
  } },
  // 14 a jangada e a outra jangada com homens acenando, se afastando
  { shots: [[1, 960, 540], [1.4, 1350, 560], [1.3, 650, 640]], draw(t, s) {
    envDawn(t); const d = ease(s.p);
    ctx.save(); const ox = lerp(1350, 1750, d), sc = lerp(0.45, 0.25, d); raft(t, ox, 650 + bob(t + 1, 1.2, 4), sc, 0);
    for (let i = 0; i < 5; i++) person(t, ox - 140 * sc + i * 70 * sc, 640 - 10 * sc + bob(t + 1, 1.2, 4), 0.5 * sc / 0.45 * 0.45, i % 2 ? 'wave' : 'stand', { shirt: '#d9d1b8', pants: '#4a4f5a', seed: 10 + i });
    ctx.restore(); poonRaft(t, 640, 800, 0.95, 'stand', Object.assign({ mood: 'sad' }, VEST)); front(t, 'dawn');
  } },
  // 15 amanhecer: a jangada pequena no mar imenso
  { shots: [[1, 960, 540], [1.6, 960, 700]], draw(t, s) { envDawn(t); poonRaft(t, 960, 720, 0.35, 'sit', VEST); front(t, 'dawn'); } },
  // 16 os itens, um a um
  { shots: [[1, 960, 540]], draw(t, s) {
    envDay(t); poonRaft(t, 960, 640, 0.7, 'sit', VEST, false, true); front(t, 'day');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(10,20,40,.35)'; ctx.fillRect(0, 0, W, H);
    const IT = [['agua', '45 L DE ÁGUA'], ['bolacha', 'BOLACHA'], ['chocolate', 'CHOCOLATE'], ['lata', 'PEMMICAN'], ['leite', 'LEITE'], ['limao', 'SUCO DE LIMÃO'], ['oleo', 'ÓLEO'], ['sinal', 'SINALIZADORES'], ['fumaca', 'FUMAÇA'], ['lanterna', 'LANTERNA']];
    IT.forEach(([k, lb], i) => { const a = clamp(s.p * 12 - i, 0, 1); if (a <= 0) return; const col = i % 5, row = Math.floor(i / 5);
      ctx.save(); const x = 260 + col * 350, y = 260 + row * 420; ctx.translate(x, y); ctx.scale(spring(a), spring(a)); ctx.translate(-x, -y); itemIcon(k, x, y, 0.9, lb); ctx.restore(); });
  } },
  // 17 organizando, comendo pouco
  { shots: [[1.4, 960, 600], [1.1, 960, 560]], draw(t, s) { envDay(t); poonRaft(t, 960, 760, 1.05, 'sit', Object.assign({ mood: 'focus' }, VEST), false, true); front(t, 'day'); } },
  // 18 sol forte; o toldo é montado
  { shots: [[1.2, 960, 560], [1.5, 960, 600], [1, 960, 540]], draw(t, s) {
    envHot(t); poonRaft(t, 960, 770, 1.0, s.p > 0.45 ? 'sit' : 'hands', Object.assign({ mood: 'sad' }, POON), s.p > 0.45); front(t, 'hot');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(255,230,150,.12)'; ctx.fillRect(0, 0, W, H);
  } },
  // 19 corda amarrada ao pulso
  { shots: [[1.5, 960, 560], [1.8, 1010, 520]], draw(t, s) {
    envDay(t); poonRaft(t, 960, 820, 1.2, 'hands', Object.assign({ mood: 'focus' }, POON), true);
    ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(1000, 640); ctx.quadraticCurveTo(1100, 720, 1188, 560); ctx.stroke(); front(t, 'day');
  } },
  // 20 close na corda com nós
  { shots: [[1, 960, 540], [1.3, 700, 540]], draw(t, s) { L(0.3); sky('#d8c39a', '#b99a6a', 1080); L(1); knotRope(160, 540, 1600, Math.max(1, Math.round(s.p * 14)), t * 0.3); } },
  // 21 cargueiro no horizonte; ele acena e grita
  { shots: [[1, 960, 540], [1.5, 700, 600], [1.5, 1350, 560]], draw(t, s) {
    envDay(t); const sx = 1250 + t * 14; smoke(t, sx + 2, 600 - 50, .25, 1); ship(t, sx, 610, 0.25, 0, false);
    poonRaft(t, 620, 820, 0.95, 'wave', Object.assign({ mood: 'scared' }, POON), true); front(t, 'day');
  } },
  // 22 o navio se afasta; ele sentado
  { shots: [[1, 960, 540], [1.4, 650, 640]], draw(t, s) {
    envDay(t); const sx = 1600 + t * 20; ship(t, sx, 612, 0.18, 0, false); poonRaft(t, 640, 820, 0.95, 'sit', Object.assign({ mood: 'sad' }, POON), true); front(t, 'day');
  } },
  // 23 diagrama: a "isca" — submarino escondido embaixo do sobrevivente
  { shots: [[1, 960, 540]], draw(t, s) {
    L(0.3); sky('#7ec3e6', '#d4eef7', 480); L(1);
    shape('#2f78a8', () => ctx.rect(-400, 480, 2800, 1000), 5); const g = ctx.createLinearGradient(0, 480, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,10,30,.6)'); ctx.fillStyle = g; ctx.fillRect(-400, 480, 2800, 1000);
    raft(t, 560, 490 + bob(t, 1.2, 4), 0.55, 0); person(t, 545, 470 + bob(t, 1.2, 4), 0.5, 'wave', Object.assign({ seed: 9 }, POON));
    ctx.save(); ctx.globalAlpha = 0.85; submarine(t, 560, 800, 0.5); ctx.restore();
    ctx.setLineDash([12, 10]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(330, 690, 470, 140); ctx.setLineDash([]);
    const sx = lerp(1700, 1250, ease(clamp(s.p * 2, 0, 1))); ship(t, sx, 500, 0.45, 0, false);
    if (s.p > 0.6) { const k = clamp((s.p - 0.6) / 0.3, 0, 1); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(780, 790); ctx.lineTo(lerp(780, sx - 60, k), lerp(790, 540, k)); ctx.stroke(); ctx.setLineDash([]); if (k >= 1) explosion(t, sx - 40, 520, clamp((s.p - 0.9) / 0.15, 0, 1)); }
  } },
  // 24 avião de patrulha; a boia cai
  { shots: [[1, 960, 540], [1.35, 960, 600]], draw(t, s) {
    envDay(t); const px = lerp(-300, 2300, s.p); plane(t, px, 260 + Math.sin(t) * 10, 0.7);
    if (s.p > 0.35) { const k = clamp((s.p - 0.35) / 0.2, 0, 1); shape('#f08a2c', () => circ(1150, lerp(300, 700, ease(k)), 22), 5); }
    poonRaft(t, 760, 820, 0.95, 'wave', Object.assign({ mood: 'happy' }, POON), true); front(t, 'day');
  } },
  // 25 tempestade
  { shots: [[1.05, 960, 540], [1.4, 960, 620], [1.2, 800, 560]], draw(t, s) {
    envStorm(t); const b = Math.sin(t * 2.2) * 40, r = Math.sin(t * 1.7) * 0.12;
    ctx.save(); ctx.translate(960, 760 + b); ctx.rotate(r); ctx.translate(-960, -760); raftCanopy(t, 960, 760, 0.9, true); person(t, 930, 740, 0.85, 'sit', Object.assign({ mood: 'scared', seed: 1 }, POON)); ctx.restore();
    front(t, 'storm'); rain(t, 220); lightning(t);
  } },
  // 26 a última lata, vazia
  { shots: [[1.5, 960, 600], [1.9, 1060, 640]], draw(t, s) {
    envHot(t); poonRaft(t, 960, 800, 1.1, 'hands', Object.assign({ mood: 'sad' }, THIN), true);
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(1120 + i * 50, 770); ctx.rotate(1.3); itemIcon('lata', 0, 0, 0.35); ctx.restore(); } front(t, 'hot');
  } },
  // 27 examinando a lanterna
  { shots: [[1.6, 960, 560], [2, 1020, 560]], draw(t, s) { envDay(t); poonRaft(t, 960, 860, 1.3, 'hands', Object.assign({ mood: 'focus' }, THIN), true); lantern(1010, 700, 0.6); front(t, 'day'); } },
  // 28 close: a mola da lanterna vira anzol
  { shots: [[1, 960, 540], [1.3, 900, 560]], draw(t, s) {
    L(0.3); sky('#c9b48a', '#a8916a', 1080); L(1);
    lantern(700, 560, 1.6, ease(clamp(s.p * 2, 0, 1)));
    if (s.p > 0.5) { const k = spring(clamp((s.p - 0.5) * 4, 0, 1)); ctx.save(); ctx.translate(1300, 560); ctx.scale(k, k); hook(0, 0, 2.2); ctx.restore(); }
    if (s.p > 0.45) { ctx.fillStyle = '#fff'; ctx.font = '900 120px "Inter Display",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('→', 1000, 560); }
  } },
  // 29 arrancando um prego das tábuas
  { shots: [[1.2, 960, 560], [1.6, 960, 620]], draw(t, s) {
    L(0.3); sky('#7ec3e6', '#d4eef7', 400); L(1);
    for (let i = 0; i < 5; i++) shape(i % 2 ? '#b97a45' : '#a96c3b', () => rr(-100, 380 + i * 150, 2120, 150, 8), 7);
    const up = ease(clamp(s.p * 1.6, 0, 1)); ctx.strokeStyle = OL; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(960, 640 - up * 200); ctx.lineTo(960, 800 - up * 200); ctx.stroke(); ctx.strokeStyle = '#9aa3ab'; ctx.lineWidth = 14; ctx.stroke();
    shape('#9aa3ab', () => rr(925, 620 - up * 200, 70, 24, 6), 5);
    limb([[1300, 1200], [1150, 900], [990, 640 - up * 200]], '#f1c79b', 60); limb([[600, 1200], [760, 900], [935, 650 - up * 200]], '#f1c79b', 60);
    if (s.p > 0.7) { const k = spring(clamp((s.p - 0.7) * 4, 0, 1)); ctx.save(); ctx.translate(1500, 450); ctx.scale(k, k); hook(0, 0, 1.6); ctx.restore(); }
  } },
  // 30 peixe pequeno, depois peixe maior (corte embaixo d'água)
  { shots: [[1, 960, 540], [1.3, 1000, 640]], draw(t, s) {
    L(0.3); sky('#7ec3e6', '#d4eef7', 360); L(1); shape('#2f78a8', () => ctx.rect(-400, 360, 2800, 1200), 5);
    raft(t, 900, 370 + bob(t, 1.2, 4), 0.6); person(t, 880, 350 + bob(t, 1.2, 4), 0.5, 'hands', Object.assign({ mood: 'focus', seed: 1 }, THIN));
    const hy = 760 + Math.sin(t * 2) * 10; ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(940, 330); ctx.lineTo(1000, hy); ctx.stroke(); hook(985, hy, 0.4);
    if (s.p < 0.5) fish(t, 1020, hy + 40, 0.5, '#e0a43a'); else { fish(t, 1020, hy + 40, 0.5, '#e0a43a'); const k = ease(clamp((s.p - 0.5) * 3, 0, 1)); fish(t, lerp(1700, 1130, k), hy + 70, 1.5, '#5d8fb0', true); }
  } },
  // 31 o tanque de água vazio; sol forte
  { shots: [[1.4, 960, 600], [1.8, 1100, 650]], draw(t, s) {
    envHot(t); poonRaft(t, 960, 800, 1.1, 'sit', Object.assign({ mood: 'sad' }, THIN), true); ctx.save(); ctx.translate(1180, 760); ctx.rotate(1.4); canister(-23, -35); ctx.restore(); front(t, 'hot');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(255,220,140,.15)'; ctx.fillRect(0, 0, W, H);
  } },
  // 32 deitado sob o toldo
  { shots: [[1.5, 960, 640], [1.2, 960, 580]], draw(t, s) {
    envHot(t); const b = bob(t, 1, 5); raftCanopy(t, 960, 800 + b, 1.1, true);
    ctx.save(); ctx.translate(960, 760 + b); ctx.rotate(-Math.PI / 2); person(t, 0, 0, 0.9, 'stand', Object.assign({ mood: 'sad', seed: 1 }, THIN)); ctx.restore(); front(t, 'hot');
  } },
  // 33 nuvens escuras, a chuva; a lona recolhe água
  { shots: [[1.1, 960, 560], [1.5, 960, 600]], draw(t, s) {
    const k = ease(clamp(s.p * 2, 0, 1)); L(0.25); sky(mix('8ccbea', '4f5f73', k), mix('fff1cf', '8b97a6', k), 620);
    for (let i = 0; i < 4; i++) cloud(lerp(-600, i * 500 - 100, k), 160 + (i % 2) * 50, 1.5, '#5b6676');
    L(0.6); sea(t, 620, ['#3f7aa0', '#336a8e'], 10); L(1);
    poonRaft(t, 960, 790, 1.05, s.p > 0.45 ? 'wave' : 'sit', Object.assign({ mood: s.p > 0.45 ? 'happy' : 'sad' }, THIN), true); front(t, 'day');
    if (s.p > 0.3) rain(t, Math.round(200 * clamp((s.p - 0.3) * 3, 0, 1)));
  } },
  // 34 gaivotas pousando
  { shots: [[1, 960, 540], [1.5, 1150, 700]], draw(t, s) {
    envDay(t); for (let i = 0; i < 3; i++) gull(t + i, 300 + i * 500 + Math.sin(t + i) * 60, 200 + i * 60, 0.8);
    poonRaft(t, 900, 800, 1.0, 'sit', Object.assign({ mood: 'focus' }, THIN), true);
    const k = ease(clamp(s.p * 2, 0, 1)); gull(t, lerp(1600, 1120, k), lerp(300, 760, k), 0.8, k > 0.95); front(t, 'day');
  } },
  // 35 barbatanas circulando
  { shots: [[1, 960, 540], [1.4, 960, 700]], draw(t, s) {
    envDay(t); for (let i = 0; i < 3; i++) { const a = t * 0.5 + i * 2.1; sharkFin(t, 960 + Math.cos(a) * 600, 700 + Math.sin(a) * 90, 0.8 + 0.2 * Math.sin(a)); }
    poonRaft(t, 960, 800, 0.9, 'stand', Object.assign({ mood: 'scared' }, THIN), true); front(t, 'day');
  } },
  // 36 trançando a linha, mãos enroladas em lona
  { shots: [[1.7, 960, 560], [2, 960, 600]], draw(t, s) {
    envDay(t); poonRaft(t, 960, 860, 1.3, 'hands', Object.assign({ mood: 'focus', skin: s.p > 0.5 ? '#c9b48a' : '#f1c79b' }, THIN), true);
    ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i < 20; i++) ctx.lineTo(880 + i * 12, 700 + Math.sin(i + t * 4) * 8); ctx.stroke(); front(t, 'day');
  } },
  // 37 o puxão: o tubarão sobe na jangada
  { shots: [[1.1, 960, 560], [1.45, 1050, 640]], draw(t, s) {
    envDay(t); const k = ease(clamp(s.p * 1.4, 0, 1));
    poonRaft(t, 820, 800, 1.0, 'hands', Object.assign({ mood: 'scared' }, SKIRT), true);
    ctx.strokeStyle = '#e9e2cf'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(860, 690); ctx.lineTo(lerp(1500, 1120, k), lerp(900, 740, k)); ctx.stroke();
    shark(t, lerp(1600, 1180, k), lerp(930, 760, k), 0.75, lerp(-0.6, 0.15, k));
    if (s.p < 0.4) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); circ(1500 + Math.cos(i) * 80 * (s.p * 4), 860 - Math.abs(Math.sin(i * 3)) * 120 * s.p * 3, 8); ctx.fill(); } }
    front(t, 'day');
  } },
  // 38 a luta, em silhueta (sem violência gráfica)
  { shots: [[1.2, 960, 600], [1.5, 960, 640]], draw(t, s) {
    L(0.25); sky('#6b2f3a', '#f08a4a', 640); sun(960, 560, 170, '#ffcf7a'); L(0.6); sea(t, 640, ['#5a2f3e', '#4a2534'], 10); L(1);
    ctx.filter = 'brightness(0)';
    const sh = Math.sin(t * 9) * 0.06; raft(t, 960, 800, 1.1); shark(t, 1140, 740, 0.7, 0.1 + sh);
    person(t, 820, 770, 1.0, 'wave', Object.assign({ seed: 1 }, SKIRT));
    ctx.filter = 'none'; front(t, 'sunset');
  } },
  // 39 céu limpo, sem nuvens; barbatanas secando ao sol
  { shots: [[1.2, 960, 560], [1.6, 1100, 700]], draw(t, s) {
    envHot(t); poonRaft(t, 900, 800, 1.0, 'sit', Object.assign({ mood: 'focus' }, SKIRT), true);
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(1120 + i * 70, 770); ctx.rotate(-0.3 + i * 0.2); shape('#5f6f7c', () => { ctx.moveTo(-30, 0); ctx.lineTo(0, -60); ctx.lineTo(30, 0); ctx.closePath(); }, 5); ctx.restore(); } front(t, 'hot');
  } },
  // 40 a saia de saco de juta
  { shots: [[1.5, 960, 600], [1.2, 960, 560]], draw(t, s) { envDay(t); poonRaft(t, 960, 820, 1.15, 'stand', Object.assign({ mood: 'focus' }, SKIRT), true); front(t, 'day'); } },
  // 41 a corda cheia de nós
  { shots: [[1, 960, 540], [1.4, 1300, 540]], draw(t, s) { L(0.3); sky('#d8c39a', '#b99a6a', 1080); L(1); knotRope(60, 380, 1800, 30, t * 0.3); knotRope(60, 700, 1800, 30, t * 0.3 + 1); } },
  // 42 lua cheia nascendo; contagem de luas
  { shots: [[1, 960, 540], [1.3, 960, 500]], draw(t, s) {
    L(0.25); sky('#0b1430', '#26355f', 640); stars(t); moon(960, lerp(700, 300, ease(s.p)), 110); L(0.6); sea(t, 640, ['#1d2c55', '#18254a'], 8); L(1);
    poonRaft(t, 960, 820, 0.5, 'sit', SKIRT, true); front(t, 'night');
    const n = Math.min(4, Math.floor(s.p * 5)); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < n; i++) { shape('#f6e7b0', () => circ(760 + i * 130, 120, 42), 5); }
  } },
  // 43 mapa: a deriva para oeste até o Pará
  { shots: [[2.2, 845, 600], [2.7, 830, 605]], draw(t, s) {
    atlanticMap(); const p = ease(clamp(s.p * 1.2, 0, 1));
    mapPin(-38.75, 0.5, 'NAUFRÁGIO', '#c0392b', 1); mapRoute([[-38.75, 0.5], [-41, 1.2], [-44, 0.6], [-47.1, -0.4]], p, '#ffd34d', true);
    if (p > 0.95) mapPin(-47.1, -0.6, 'PARÁ', '#2e8b57', spring(clamp((s.p - 0.8) * 5, 0, 1)));
    raft(t, MAP.x(lerp(-38.75, -47.1, p)), MAP.y(lerp(0.5, -0.4, p)) - 10, 0.12);
  } },
  // 44 o mar muda de azul profundo para verde
  { shots: [[1, 960, 540], [1.4, 960, 640]], draw(t, s) {
    const k = ease(s.p); L(0.25); sky('#7ec3e6', '#d4eef7', 620); cloud(300 + t * 8, 200, 1.1, '#fff');
    L(0.6); sea(t, 620, [mix('1f4f86', '3fa28a', k), mix('19437a', '358f78', k)], 8, .6); L(1);
    poonRaft(t, 960, 800, 0.95, 'stand', Object.assign({ mood: k > 0.6 ? 'happy' : 'focus' }, SKIRT), true); sea(t, 860, [mix('153a6b', '2c7d68', k)], 8, .6);
  } },
  // 45 o barco de pesca se aproxima
  { shots: [[1, 960, 540], [1.4, 1250, 600]], draw(t, s) {
    envDay(t); fishingBoat(t, lerp(1900, 1350, ease(s.p)), 700 + bob(t + 2, 1.1, 5), 0.7); poonRaft(t, 600, 820, 0.9, 'sit', Object.assign({ mood: 'happy' }, SKIRT), true); front(t, 'day');
  } },
  // 46 os pescadores levantam Poon
  { shots: [[1.2, 960, 600], [1.5, 1000, 640]], draw(t, s) {
    envDay(t); raftCanopy(t, 650, 820 + bob(t, 1.2, 5), 0.85, true); fishingBoat(t, 1200, 740 + bob(t + 2, 1.1, 5), 0.9);
    const k = ease(clamp(s.p * 1.4, 0, 1)); ctx.save(); ctx.translate(lerp(700, 1100, k), lerp(770, 660, k)); ctx.rotate(-Math.PI / 2 * (1 - k * 0.6)); person(t, 0, 0, 0.75, 'sit', Object.assign({ mood: 'sad', seed: 1 }, SKIRT)); ctx.restore();
    front(t, 'day');
  } },
  // 47 hospital em Belém
  { shots: [[1, 960, 540], [1.5, 1100, 640]], draw(t, s) {
    L(0.25); sky('#8fd0ea', '#f3f1dc', 700); sun(300, 160, 80, '#fff2a8'); L(1);
    shape('#9cc77a', () => ctx.rect(-400, 760, 2800, 600)); shape('#f2ead8', () => ctx.rect(560, 300, 800, 460));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) shape('#7fb3d5', () => rr(610 + c * 125, 340 + r * 120, 80, 80, 6), 4);
    shape('#fff', () => rr(910, 210, 100, 100, 10)); ctx.fillStyle = '#d62d20'; ctx.fillRect(945, 225, 30, 70); ctx.fillRect(925, 245, 70, 30);
    for (const px of [300, 1600]) { ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(px, 770); ctx.quadraticCurveTo(px + 20, 550, px - 10, 420); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(px - 10, 420); ctx.rotate(i * 1.05 + Math.sin(t + i) * .05); shape('#4f9a4a', () => ctx.ellipse(70, 0, 80, 18, 0, 0, Math.PI * 2), 5); ctx.restore(); } }
    person(t, 1150, 840, 0.7, 'stand', Object.assign({ mood: 'happy', seed: 1 }, POON));
  } },
  // 48 Nova York, 1943
  { shots: [[1, 960, 540], [1.5, 960, 640]], draw(t, s) {
    L(0.2); sky('#a9c7e0', '#efe6d2', 700); L(0.5);
    for (let i = 0; i < 12; i++) building(i * 170 - 120, 800, 150, 220 + rnd(i + 3) * 380, ['#b7b0a3', '#a8a9ae', '#c9bfae'][i % 3], '#ffe39a', 0.25, i * 7);
    L(1); shape('#8a8f96', () => ctx.rect(-400, 800, 2800, 400));
    person(t, 960, 900, 0.9, 'stand', { shirt: '#2f3a52', pants: '#2f3a52', mood: 'happy', seed: 1 });
    if (s.p > 0.5) { const k = spring(clamp((s.p - 0.5) * 4, 0, 1)); ctx.save(); ctx.translate(975, 835); ctx.scale(k, k); shape('#d4a73a', () => circ(0, 0, 18), 4); ctx.restore(); }
  } },
  // 49 placar dos recordes
  { shots: [[1, 960, 540]], draw(t, s) {
    L(0.3); sky('#1c2b4a', '#2c3f66', 1080); L(1);
    const rows = [['ZAANDAM (3 HOMENS)', 83, '#8fa3b5'], ['POON LIM', 133, '#f2b134']];
    rows.forEach(([n, v, c], i) => { const k = ease(clamp(s.p * 2 - i * 0.5, 0, 1)), y = 380 + i * 260, w = 1200 * v / 133 * k;
      ctx.font = '900 56px "Inter Display",sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(n, 300, y - 30);
      shape(c, () => rr(300, y, Math.max(w, 1), 110, 18)); ctx.fillStyle = OL; ctx.font = '900 70px "Inter Display",sans-serif'; if (w > 200) ctx.fillText(Math.round(v * k) + ' DIAS', 330, y + 78); });
  } },
  // 50 contador final: a jangada ao pôr do sol
  { shots: [[1.2, 960, 640], [1, 960, 540]], draw(t, s) { envSunset(t, 610 + s.p * 40); poonRaft(t, 960, 720, 0.35, 'sit', SKIRT, true); front(t, 'sunset'); } },
  // 51 o U-172 no mar; depois aviões e navios cercando
  { shots: [[1, 960, 540], [1.4, 960, 600], [1.2, 1100, 480]], draw(t, s) {
    L(0.25); sky('#6f8aa3', '#c9d6df', 600); L(0.6); sea(t, 600, ['#3e5f7a', '#34536c'], 12); L(1);
    submarine(t, 960, 700, 0.7);
    if (s.p > 0.35) { const k = ease(clamp((s.p - 0.35) * 2, 0, 1)); plane(t, lerp(-200, 500, k), 250, 0.4); plane(t, lerp(2100, 1450, k), 200, 0.4, true); ship(t, lerp(2200, 1600, k), 620, 0.35, 0, false); ship(t, lerp(-300, 300, k), 630, 0.35, 0, false); }
    front(t, 'day');
  } },
  // 52 fábrica; depois navios
  { shots: [[1, 960, 540], [1.3, 960, 600]], draw(t, s) {
    if (s.p < 0.5) { L(0.25); sky('#b9c6cf', '#e9e2cf', 700); L(1); shape('#8a8f96', () => ctx.rect(-400, 800, 2800, 400));
      shape('#a8574a', () => ctx.rect(400, 450, 1100, 350)); for (let i = 0; i < 5; i++) shape('#7a3e34', () => { ctx.moveTo(400 + i * 220, 450); ctx.lineTo(510 + i * 220, 370); ctx.lineTo(620 + i * 220, 450); ctx.closePath(); });
      shape('#6b6b6b', () => ctx.rect(1350, 200, 70, 250)); smoke(t, 1385, 190, 1.3, 1);
      for (let c = 0; c < 8; c++) shape('#ffe39a', () => rr(450 + c * 130, 560, 70, 90, 6), 4);
    } else { envDay(t); smoke(t, 965, 450, 1); ship(t, 960 + t * 6, 700, 1, 0, false); front(t, 'day'); }
  } },
  // 53 espaço: homem à deriva, a nave passa sem parar
  { shots: [[1, 960, 540], [1.4, 900, 560]], draw(t, s) {
    L(0.2); ctx.fillStyle = '#050816'; ctx.fillRect(-400, -400, W + 800, H + 800); stars(t, 180); shape('#3f6fa0', () => circ(1600, 900, 300)); L(1);
    ctx.save(); ctx.translate(820, 560); ctx.rotate(t * 0.15); person(t, 0, 0, 0.8, 'wave', { shirt: '#e9eef2', pants: '#cfd6dc', mood: 'scared', seed: 1 }); ctx.restore();
    const k = s.p; ctx.save(); ctx.translate(lerp(-300, 2300, k), 300); shape('#b9c3cc', () => { ctx.moveTo(-160, 0); ctx.lineTo(120, -40); ctx.lineTo(200, 0); ctx.lineTo(120, 40); ctx.closePath(); }); shape('#ffb25a', () => { ctx.moveTo(-160, -16); ctx.lineTo(-240 - Math.sin(t * 20) * 20, 0); ctx.lineTo(-160, 16); ctx.closePath(); }, 4); ctx.restore();
  } },
  // 54 lua cheia sobre o mar calmo
  { shots: [[1, 960, 540], [1.25, 960, 480]], draw(t, s) { L(0.25); sky('#0b1430', '#26355f', 640); stars(t); moon(960, 300, 100); L(0.6); sea(t, 640, ['#1d2c55', '#18254a'], 5, .4); L(1); ctx.strokeStyle = 'rgba(246,231,176,.45)'; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = 680 + i * 38, w = 140 - i * 8 + Math.sin(t * 2 + i) * 20; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(960 - w / 2, y); ctx.lineTo(960 + w / 2, y); ctx.stroke(); } front(t, 'night'); } },
  // 55 a jangada vazia ao pôr do sol
  { shots: [[1, 960, 540], [1.3, 960, 640]], draw(t, s) { envSunset(t, 640); poonRaft(t, 960, 740, 0.5, null, {}, true); front(t, 'sunset'); } },
];

// cenas acrescentadas ao roteiro (reaproveitam desenhos existentes)
(() => {
  const S0 = window.SCENES;
  S0.splice(5, 0, S0[4]);                                   // contexto da Batalha do Atlântico (mapa)
  S0.splice(32, 0, { shots: [[1, 960, 540], [1.5, 960, 700]], draw(t, s) { envHot(t); poonRaft(t, 960, 720, 0.35, 'sit', THIN, true); front(t, 'hot'); } }); // recapitulação
  S0.splice(45, 0, S0[44]);                                 // escala do tempo (lua)
})();
