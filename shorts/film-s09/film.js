// Saitama vs el asteroide (ES): anime-style hero (inspired, original design) + painted plates turned into manga panels.
// Identity (new): manga page layout with panel gutters, screentone halftone, black & white with one red accent,
// Bangers lettering, SFX onomatopoeia, captions in white speech-box, panel-slide transitions.
import * as M from './lib/motion.js';
import { WORDS, VO_END } from './words.js';

const { W, H, E, prog, lerp, clamp, font, mulberry32, TAU } = M;
const PAL = { ink: '#0B0B0B', paper: '#F7F4EC', red: '#E3262E', gray: '#9A9A9A', yellow: '#FFD400' };
const T = { opm: 5.6, ast: 14.6, boom: 23.2, after: 28.4, punch: 36.9, end: 44.3, fin: 49.4 };
const HITS = [
  [0.2, 'bored', 'tick'], [1.6, 'asteroid', 'whoosh', { len: 1.2, from: 300, to: 1200 }], [5.0, 'question', 'pop', { pitch: 'D6' }],
  [5.6, 'page', 'whoosh', { len: 0.3 }], [8.6, 'one punch', 'impact'], [11.1, 'clouds', 'whoosh', { len: 0.8, from: 2000, to: 300 }],
  [14.6, 'page', 'whoosh', { len: 0.3 }], [16.2, '66 Myr', 'type', { len: 0.5 }], [19.3, 'entry', 'riser', { len: 1.2 }], [21.9, '70000 km/h', 'pop', { pitch: 'A5' }],
  [23.2, 'BOOM', 'impact'], [24.3, '100 Tt', 'bell', { pitch: 'C6' }], [26.4, '4.5B', 'type', { len: 0.8 }],
  [28.4, 'page', 'whoosh', { len: 0.3 }], [29.0, 'crater', 'sub', { len: 1 }], [31.4, 'tsunami', 'whoosh', { len: 1, from: 200, to: 900 }], [35.1, 'extinct', 'thud'],
  [36.9, 'page', 'whoosh', { len: 0.3 }], [38.0, 'serious', 'swell', { len: 1 }], [40.0, 'PUNCH', 'impact'], [43.2, 'x millions', 'bell', { pitch: 'E6' }],
  [44.3, 'page', 'whoosh', { len: 0.3 }], [47.2, 'bored', 'boing', { pitch: 'G5', to: 'C5' }],
];
const KEYS = ['S0_base', 'S1_tedio', 'S2_coca', 'S3_prepara', 'S4_soco', 'S5_pos_soco', 'S6_pula', 'S7_compras', 'S8_choque', 'P1_asteroide', 'P2_impacto', 'P3_dinos', 'P4_cratera', 'P5_tsunami'];
const IMAGES = Object.fromEntries(KEYS.map((n) => [n.split('_')[0], `assets/sprites/${n}.png`]));
let IMG = {};
const LF = (s) => font(s, 400, 'Label');
const pop = (t, a, b) => (t < a || t > b + 0.25 ? 0 : E.outBack(prog(t, a, a + 0.2), 2.2) * (1 - E.inCubic(prog(t, b, b + 0.25))));
const smooth = (x) => x * x * (3 - 2 * x);

function spr(ctx, key, x, y, h, { rot = 0, a = 1, sx = 1, sy = 1, ay = 1 } = {}) {
  const img = IMG[key]; if (!img) return;
  const w = img.width * h / img.height;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(img, -w / 2, -h * ay, w, h); ctx.restore();
}
// manga-ize a painted plate: grayscale + contrast + halftone dots, optional red accent kept
function mangaPlate(ctx, key, x, y, w, h, { z = 1.1, ox = 0, oy = 0, red = false, t = 0 } = {}) {
  const img = IMG[key]; if (!img) return;
  const s = Math.max(w / img.width, h / img.height) * z, iw = img.width * s, ih = img.height * s;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.filter = red ? 'contrast(1.4) saturate(1.6)' : 'grayscale(1) contrast(1.6) brightness(1.05)';
  ctx.drawImage(img, x + (w - iw) / 2 + ox, y + (h - ih) / 2 + oy, iw, ih); ctx.filter = 'none';
  // screentone
  ctx.globalAlpha = 0.18; ctx.fillStyle = PAL.ink;
  for (let yy = y; yy < y + h; yy += 12) for (let xx = x + ((yy / 12) % 2) * 6; xx < x + w; xx += 12) { ctx.beginPath(); ctx.arc(xx, yy, 2.2, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = PAL.ink; ctx.strokeRect(x, y, w, h);
}
function speedLines(ctx, cx, cy, t, n = 60, col = PAL.ink, a = 1) {
  const r = mulberry32(Math.floor(t * 12));
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const an = r() * TAU, r0 = 260 + r() * 260, r1 = 1600, wd = 0.004 + r() * 0.01; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an - wd) * r0, cy + Math.sin(an - wd) * r0); ctx.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); ctx.lineTo(cx + Math.cos(an + wd) * r0, cy + Math.sin(an + wd) * r0); ctx.fill(); }
  ctx.restore();
}
function sfx(ctx, str, x, y, size, col, k = 1, rot = -0.12) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = LF(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.2; ctx.strokeStyle = PAL.ink; ctx.strokeText(str, 0, 0);
  ctx.lineWidth = size * 0.08; ctx.strokeStyle = PAL.paper; ctx.strokeText(str, 0, 0); ctx.fillStyle = col; ctx.fillText(str, 0, 0); ctx.restore();
}
// living hero: pose sequence + breathing + swap overshoot + optional shake/recoil
function hero(ctx, t, x, y, h, seq, { shake = 0, recoil = 0, float = 0 } = {}) {
  let key = seq[0][1], ts = seq[0][0];
  for (const [a, k] of seq) if (t >= a) { key = k; ts = a; }
  const since = t - ts, sq = 1 - 0.05 * Math.exp(-since * 12) * Math.cos(since * 28);
  const br = 1 + 0.012 * Math.sin(t * 2.2), sway = 0.015 * Math.sin(t * 0.8);
  const sh = shake ? (Math.sin(t * 61) + Math.sin(t * 47)) * 3 * shake : 0;
  const rc = recoil ? -recoil * 40 * Math.exp(-since * 6) * Math.cos(since * 16) : 0;
  const fl = float ? Math.sin(t * 1.6) * 20 * float : 0;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, h * 0.16, h * 0.02, 0, 0, TAU); ctx.fill(); ctx.restore();
  spr(ctx, key, x + sh + rc, y + fl, h * br * sq, { rot: sway, sx: 1 / br });
}
function paper(ctx) { ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, H); }

// ================================================================== scenes
function sceneQ(ctx, t) {
  paper(ctx);
  // top panel: hero bored ; bottom panel: asteroid incoming
  const g = 24, ph = (H - 3 * g) / 2;
  mangaPlate(ctx, 'P3', g, g, W - 2 * g, ph, { z: 1.2, oy: -t * 10 });
  ctx.save(); ctx.beginPath(); ctx.rect(g, g, W - 2 * g, ph); ctx.clip();
  hero(ctx, t, W * 0.55, g + ph - 10, ph * 0.92, [[0, 'S1'], [2.3, 'S2'], [4.4, 'S0']]);
  ctx.restore(); ctx.lineWidth = 10; ctx.strokeStyle = PAL.ink; ctx.strokeRect(g, g, W - 2 * g, ph);
  const by = g * 2 + ph;
  mangaPlate(ctx, 'P1', g, by, W - 2 * g, ph, { z: lerp(1.1, 1.5, prog(t, 1.4, 5.6)), red: true, ox: Math.sin(t * 25) * 4 });
  sfx(ctx, 'VS', W / 2, by - g / 2, 170, PAL.red, pop(t, 1.5, 5.5), 0.08);
  sfx(ctx, '¿?', W * 0.8, by + ph * 0.25, 170, PAL.yellow, pop(t, 5.0, 5.6));
}
function sceneOPM(ctx, t) {
  paper(ctx);
  speedLines(ctx, W / 2, H * 0.45, t, 70, PAL.ink, 0.9);
  if (t < 8.6) hero(ctx, t, W / 2, H * 0.9, H * 0.72, [[T.opm, 'S0'], [7.4, 'S3']], { shake: smooth(prog(t, 7.6, 8.6)) });
  else if (t < 11.0) {
    hero(ctx, t, W / 2, H * 0.9, H * 0.72, [[8.6, 'S4'], [9.8, 'S5']], { recoil: 1 });
    sfx(ctx, '¡UN GOLPE!', W / 2, H * 0.14, 150, PAL.red, pop(t, 8.6, 10.9));
  } else {
    // the serious punch clears the sky: clouds blasted outward (shapes flying out)
    const k = E.outCubic(prog(t, 11.0, 12.4)), r = mulberry32(5);
    ctx.fillStyle = '#d9d6cc'; for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 120 + k * (700 + r() * 600); ctx.beginPath(); ctx.ellipse(W / 2 + Math.cos(a) * d, H * 0.4 + Math.sin(a) * d * 0.7, 120 + r() * 80, 50 + r() * 30, a, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = PAL.ink; ctx.stroke(); }
    hero(ctx, t, W / 2, H * 0.9, H * 0.6, [[11.0, 'S5']], { float: 0.3 });
    sfx(ctx, 'GOLPE SERIO', W / 2, H * 0.14, 120, PAL.red, pop(t, 11.2, 14.5));
    sfx(ctx, '¡FWOOOM!', W * 0.7, H * 0.3, 110, PAL.paper, pop(t, 11.1, 12.6), 0.2);
  }
}
function sceneAst(ctx, t) {
  paper(ctx);
  const g = 24, h1 = H * 0.42;
  mangaPlate(ctx, 'P3', g, g, W - 2 * g, h1, { z: 1.25, ox: -prog(t, T.ast, T.boom) * 60 });
  const fall = E.inCubic(prog(t, 19.3, 23.2));
  mangaPlate(ctx, 'P1', g, h1 + 2 * g, W - 2 * g, H - h1 - 3 * g, { z: lerp(1.15, 2.4, fall), red: true, oy: fall * 200, ox: Math.sin(t * 40) * 6 * fall });
  sfx(ctx, '66 MILLONES DE AÑOS', W / 2, g + h1 - 50, 80, PAL.paper, pop(t, 16.2, 19.0), 0);
  sfx(ctx, '10 KM', W * 0.3, H * 0.62, 120, PAL.yellow, pop(t, 18.6, 21.6));
  sfx(ctx, '70.000 KM/H', W * 0.6, H * 0.86, 110, PAL.red, pop(t, 21.9, 23.1));
}
function sceneBoom(ctx, t) {
  const fl = 1 - prog(t, T.boom, T.boom + 0.5);
  mangaPlate(ctx, 'P2', 0, 0, W, H, { z: lerp(1.6, 1.2, E.outCubic(prog(t, T.boom, 25))), red: true, ox: Math.sin(t * 50) * 18 * fl, oy: Math.cos(t * 43) * 14 * fl });
  if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  sfx(ctx, '¡¡BOOOM!!', W / 2, H * 0.2, 210, PAL.red, pop(t, T.boom, 24.2), -0.1);
  sfx(ctx, '100 TERATONES', W / 2, H * 0.2, 120, PAL.yellow, pop(t, 24.3, 28.2), 0);
  // Hiroshima counter
  if (t > 26.4) { const n = Math.round(4500 * E.outExpo(prog(t, 26.4, 27.6))); sfx(ctx, `${n.toLocaleString('es-ES')} MILLONES`, W / 2, H * 0.78, 100, PAL.paper, 1, 0); sfx(ctx, 'DE BOMBAS DE HIROSHIMA', W / 2, H * 0.85, 60, PAL.paper, 1, 0); }
}
function sceneAfter(ctx, t) {
  paper(ctx);
  const g = 24, ph = (H - 3 * g) / 2;
  mangaPlate(ctx, 'P4', g, g, W - 2 * g, ph, { z: 1.2 + prog(t, T.after, T.punch) * 0.2, red: t < 31.3 });
  mangaPlate(ctx, 'P5', g, 2 * g + ph, W - 2 * g, ph, { z: 1.2, ox: -prog(t, 30.8, 34) * 120, red: t > 31.3 && t < 34 });
  sfx(ctx, '180 KM', W * 0.35, g + ph * 0.25, 120, PAL.yellow, pop(t, 29.4, 31.3));
  sfx(ctx, '¡SPLAAASH!', W * 0.62, 2 * g + ph * 0.3, 130, PAL.paper, pop(t, 31.4, 33.3));
  if (t > 34.8) { ctx.fillStyle = `rgba(11,11,11,${0.7 * smooth(prog(t, 34.8, 35.8))})`; ctx.fillRect(0, 0, W, H); sfx(ctx, 'FIN DE LOS DINOSAURIOS', W / 2, H / 2, 90, PAL.red, pop(t, 35.1, 36.8), 0); }
}
function scenePunch(ctx, t) {
  paper(ctx);
  speedLines(ctx, W / 2, H * 0.4, t, 90, t > 40 ? PAL.red : PAL.ink, 1);
  if (t < 40) hero(ctx, t, W / 2, H * 0.92, H * 0.78, [[T.punch, 'S1'], [38.0, 'S3']], { shake: smooth(prog(t, 38.4, 40)) * 1.5 });
  else {
    hero(ctx, t, W / 2, H * 0.92, H * 0.78, [[40, 'S4'], [41.4, 'S5']], { recoil: t < 41.4 ? 1.4 : 0 });
    const k = prog(t, 40, 40.6); ctx.save(); ctx.strokeStyle = `rgba(227,38,46,${1 - k})`; ctx.lineWidth = 40 * (1 - k); ctx.beginPath(); ctx.arc(W * 0.7, H * 0.25, k * H, 0, TAU); ctx.stroke(); ctx.restore();
  }
  sfx(ctx, 'MODO SERIO', W / 2, H * 0.12, 120, PAL.ink, pop(t, 38.0, 39.9));
  sfx(ctx, '¡¡PUÑETAZO!!', W / 2, H * 0.12, 160, PAL.red, pop(t, 40.0, 42.5));
  sfx(ctx, '× MILLONES', W / 2, H * 0.12, 140, PAL.yellow, pop(t, 43.2, 44.2));
}
function sceneEnd(ctx, t) {
  paper(ctx);
  const g = 24, ph = (H - 3 * g) / 2;
  mangaPlate(ctx, 'P3', g, g, W - 2 * g, ph, { z: 1.2 });
  sfx(ctx, 'EXTINTOS', W / 2, g + ph / 2, 120, PAL.red, pop(t, 44.5, 49.4));
  ctx.save(); ctx.beginPath(); ctx.rect(g, 2 * g + ph, W - 2 * g, ph); ctx.clip(); ctx.fillStyle = '#e9e5da'; ctx.fillRect(g, 2 * g + ph, W - 2 * g, ph);
  speedLines(ctx, W / 2, 2 * g + ph * 0.5, t, 40, PAL.gray, 0.6);
  hero(ctx, t, lerp(W * 0.2, W * 0.6, prog(t, 46.2, 48.2)), H - g + 20, ph * 1.05, [[44.3, 'S7'], [47.2, 'S1']]);
  ctx.restore(); ctx.lineWidth = 10; ctx.strokeStyle = PAL.ink; ctx.strokeRect(g, 2 * g + ph, W - 2 * g, ph);
  sfx(ctx, '...ABURRIDO', W * 0.6, 2 * g + ph * 0.22, 100, PAL.ink, pop(t, 47.2, 49.4), 0.05);
}

const SCENES = [[0, sceneQ], [T.opm, sceneOPM], [T.ast, sceneAst], [T.boom, sceneBoom], [T.after, sceneAfter], [T.punch, scenePunch], [T.end, sceneEnd]];
const sceneAt = (t) => { let i = 0; for (let j = 0; j < SCENES.length; j++) if (t >= SCENES[j][0]) i = j; return i; };
function draw(ctx, u, t, images) {
  IMG = images;
  const i = sceneAt(t), t0 = SCENES[i][0];
  if (i > 0 && t < t0 + 0.35 && i !== 3) {   // page slide (except the BOOM cut)
    const k = E.inOutCubic(prog(t, t0, t0 + 0.35));
    ctx.save(); ctx.translate(0, -H * k); SCENES[i - 1][1](ctx, t); ctx.restore();
    ctx.save(); ctx.translate(0, H * (1 - k)); SCENES[i][1](ctx, t); ctx.restore();
  } else SCENES[i][1](ctx, t);
  caption(ctx, t);
}
// caption: white narration box with black border (manga narrator box)
function caption(ctx, t) {
  if (t > VO_END + 0.2) return;
  let i = -1; for (let j = 0; j < WORDS.length; j++) if (t >= WORDS[j][1] - 0.02) i = j;
  if (i < 0) return;
  const w = WORDS[i][0].toUpperCase(), k = E.outBack(prog(t, WORDS[i][1] - 0.02, WORDS[i][1] + 0.1), 2);
  ctx.save(); ctx.translate(W / 2, H * 0.94); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.font = LF(80);
  const tw = ctx.measureText(w).width + 60;
  ctx.fillStyle = PAL.paper; ctx.fillRect(-tw / 2, -55, tw, 110); ctx.lineWidth = 8; ctx.strokeStyle = PAL.ink; ctx.strokeRect(-tw / 2, -55, tw, 110);
  ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(w, 0, 4); ctx.restore();
}

M.film({ fonts: [LF(100)], images: IMAGES, hits: HITS, samples: 6, draw });
