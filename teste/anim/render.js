const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const FPS = 30, PAD = 0.45;
const segs = JSON.parse(fs.readFileSync('segs.json'));
const WORDS = JSON.parse(fs.readFileSync('words.json'));
// tempo absoluto em que a palavra-chave começa a ser dita no segmento i
const norm = x => x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const wordAt = (i, key) => { const w = WORDS[i].find(w => norm(w.w).startsWith(norm(key))); if (!w) throw new Error('palavra não achada: ' + key); return times[i].start + w.s; };
const LEAD = 0.12; // destaque surge um instante ANTES da palavra
let t0 = 0; const times = [], caps = [];
segs.forEach((s, i) => {
  const d = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 a${i}.mp3`));
  times.push({ start: t0, dur: d + PAD });
  // legendas pelo tempo REAL de cada palavra (words.json, gerado por align.py)
  const ws = WORDS[i]; let cur = [];
  const flush = () => { if (!cur.length) return; caps.push({ start: t0 + cur[0].s - 0.04, text: cur.map(x => x.w).join(' ').replace(/[.,…!?]+$/, '').replace(/[.,…]/g, '').toUpperCase() }); cur = []; };
  for (const w of ws) { cur.push(w); if (cur.map(x => x.w).join(' ').length >= 11 || /[.,…]$/.test(w.w)) flush(); }
  flush();
  t0 += d + PAD;
});
caps.forEach((c, k) => c.end = k + 1 < caps.length ? caps[k + 1].start : t0);
const TH = process.env.THEME || 'maritimo';
const until = (i) => times[i].start + times[i].dur; // até o fim do segmento
const hl = (o, i, key) => { const st = wordAt(i, key) - LEAD; return { ...o, start: st, dur: until(i) - st }; };
const hls = [
  hl({ type: 'date', text: 'NOVEMBRO · 1942', sub: 'OCEANO ATLÂNTICO' }, 0, 'novembro'),
  hl({ type: 'timer', text: '2 MINUTOS' }, 2, 'dois'),
  hl({ type: 'name', text: 'POON LIM', sub: '24 ANOS · MARINHEIRO', x: 1450, y: 300, tx: 1010, ty: 420 }, 3, 'poon'),
  hl({ type: 'counter', value: 133, text: 'DIAS À DERIVA' }, 7, 'cento'),
];
const ev = { boom: wordAt(1, 'atinge') - times[1].start };
const total = t0, N = Math.round(total * FPS);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await pg.setContent(`<html><body style="margin:0"><canvas id=c width=1920 height=1080></canvas><script>${fs.readFileSync('scene.js')}</script></body></html>`);
  await pg.evaluate(() => document.fonts.load('900 92px "Inter Display"'));
  await pg.evaluate(([a, c, h, th, e]) => setup(a, c, h, th, e), [times, caps, hls, TH, ev]);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', 'video.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
  for (let f = 0; f < N; f++) {
    const T = f / FPS;
    if (only && !only.some(x => Math.abs(x - T) < 0.5 / FPS)) continue;
    const url = await pg.evaluate(T => { render(T); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, T);
    const buf = Buffer.from(url.split(',')[1], 'base64');
    if (only) fs.writeFileSync(`chk_${T.toFixed(1)}.jpg`, buf); else if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  fs.writeFileSync('times.json', JSON.stringify({ times, total, hls, ev }));
})();
