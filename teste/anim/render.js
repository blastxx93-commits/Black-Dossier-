const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const FPS = 30, PAD = 0.45;
const segs = JSON.parse(fs.readFileSync('segs.json'));
let t0 = 0; const times = [], caps = [];
segs.forEach((s, i) => {
  const d = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 a${i}.mp3`));
  times.push({ start: t0, dur: d + PAD });
  const words = s[0].replace(/…/g, '').split(/\s+/).filter(Boolean);
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.join(' ').length >= 11 || /[.,]$/.test(w)) { chunks.push(cur.join(' ')); cur = []; } }
  if (cur.length) chunks.push(cur.join(' '));
  const tot = chunks.reduce((a, c) => a + c.length, 0); let ct = t0 + 0.05;
  chunks.forEach((c, k) => { const dd = (d - 0.1) * c.length / tot; caps.push({ start: ct, end: k === chunks.length - 1 ? t0 + d + PAD : ct + dd, text: c.replace(/[.,]$/, '').toUpperCase() }); ct += dd; });
  t0 += d + PAD;
});
const TH = process.env.THEME || 'maritimo';
const at = (i, o) => times[i].start + o;
const hls = [
  { type: 'date', start: at(0, 0.2), dur: times[0].dur - 0.3, text: 'NOVEMBRO · 1942', sub: 'OCEANO ATLÂNTICO' },
  { type: 'timer', start: at(2, 0.2), dur: times[2].dur - 0.2, text: '2 MINUTOS' },
  { type: 'name', start: at(3, 0.9), dur: times[3].dur - 0.9, text: 'POON LIM', sub: '24 ANOS · MARINHEIRO', x: 1450, y: 300, tx: 1010, ty: 420 },
  { type: 'counter', start: at(7, 1.2), dur: times[7].dur - 1.2, value: 133, text: 'DIAS À DERIVA' },
];
const total = t0, N = Math.round(total * FPS);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await pg.setContent(`<html><body style="margin:0"><canvas id=c width=1920 height=1080></canvas><script>${fs.readFileSync('scene.js')}</script></body></html>`);
  await pg.evaluate(() => document.fonts.load('900 92px "Inter Display"'));
  await pg.evaluate(([a, c, h, th]) => setup(a, c, h, th), [times, caps, hls, TH]);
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
  fs.writeFileSync('times.json', JSON.stringify({ times, total, hls }));
})();
