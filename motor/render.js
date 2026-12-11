// Uso: node render.js <pasta-do-video> [tempos,de,checagem]
//   sem 2º argumento: renderiza o vídeo inteiro em PARTES paralelas (parts/) e junta em video.mp4
const { chromium } = require('playwright');
const { spawn, execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const DIR = path.resolve(process.argv[2] || '.'), CHECK = process.argv[3];
const PART = process.env.PART ? process.env.PART.split('/').map(Number) : null; // "i/n"
const FPS = 24, PAD = 0.5;
const segs = JSON.parse(fs.readFileSync(path.join(DIR, 'segs.json')));
const WORDS = JSON.parse(fs.readFileSync(path.join(DIR, 'words.json')));
const cfg = fs.existsSync(path.join(DIR, 'video.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'video.json'))) : {};
const THEME = process.env.THEME || cfg.theme || 'maritimo';

// ---------- linha do tempo ----------
let t0 = 0.6; const times = [], caps = [];
segs.forEach((s, i) => {
  t0 += s.pause || 0;
  const d = parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${DIR}/audio/a${i}.mp3"`));
  times.push({ start: t0, dur: d + PAD, scene: s.scene });
  let cur = [];
  const flush = () => { if (!cur.length) return; caps.push({ start: t0 + cur[0].s - 0.04, text: cur.map(x => x.w).join(' ').replace(/[.,…!?:;"“”]+$/, '').replace(/[.,…;:"“”]/g, '').toUpperCase() }); cur = []; };
  for (const w of WORDS[i]) { cur.push(w); if (cur.map(x => x.w).join(' ').length >= 13 || /[.,…!?:;]$/.test(w.w)) flush(); }
  flush(); t0 += d + PAD;
});
const total = t0 + 1.0;
caps.forEach((c, k) => c.end = k + 1 < caps.length ? Math.min(caps[k + 1].start, c.start + 3) : total - 1);
// planos: uma frase = um plano; cenas agrupam frases seguidas
const shots = []; const sceneStart = {}, sceneEnd = {}, kIn = {};
times.forEach((tm, i) => { const sc = tm.scene; if (!(sc in sceneStart)) sceneStart[sc] = i ? tm.start - (segs[i].pause || 0) : 0; sceneEnd[sc] = i + 1 < times.length ? times[i + 1].start - (segs[i + 1].pause || 0) : total; });
times.forEach((tm, i) => {
  const sc = tm.scene, k = kIn[sc] = (kIn[sc] ?? -1) + 1;
  const st = k === 0 ? sceneStart[sc] : tm.start - (segs[i].pause || 0);
  const en = i + 1 < times.length ? times[i + 1].start - (segs[i + 1].pause || 0) : total;
  shots.push({ start: st, dur: en - st, scene: sc, k, sceneStart: sceneStart[sc], sceneDur: sceneEnd[sc] - sceneStart[sc] });
});
// planos longos viram vários cortes (~5 s), cada um com outro enquadramento
{ const out = [], kc = {}; for (const sh of shots) { const n = sh.dur > 6.5 ? Math.ceil(sh.dur / 5) : 1;
    for (let j = 0; j < n; j++) { kc[sh.scene] = (kc[sh.scene] ?? -1) + 1; out.push(Object.assign({}, sh, { start: sh.start + sh.dur * j / n, dur: sh.dur / n, k: kc[sh.scene] })); } }
  shots.length = 0; shots.push(...out); }
// ---------- destaques a partir do roteiro ----------
const LEAD = 0.12, hls = [];
const lineEnd = i => times[i].start + times[i].dur;
segs.forEach((s, i) => {
  const st = times[i].start + (WORDS[i][0] ? WORDS[i][0].s : 0) - LEAD;
  const mk = o => hls.push(Object.assign({ start: st, dur: Math.max(lineEnd(i) - st, 3.2) }, o));
  if (/^CTA/.test(s.chap) && /inscreve/i.test(s.text)) { hls.push({ type: 'subscribe', start: st, dur: Math.max(lineEnd(i) - st, 3.5) }); }
  if (!s.hl) return;
  const m = s.hl.match(/^([^·]+?)\s*·\s*(.*)$/); if (!m) return;
  const kind = m[1].trim(), q = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  if (/contador/.test(kind)) {
    const all = (s.hl.match(/\d+/g) || []).map(Number), val = all.length ? all[all.length - 1] : 0;
    const label = (q[0] || '').replace(/\b\d+\b/g, '').replace(/\s+/g, ' ').replace(/^\s*·\s*|\s*·\s*$/g, '').trim() || (q[1] || '');
    mk({ type: 'counter', value: /DIA \d+/.test(q[0] || '') ? Number((q[0].match(/\d+/) || [val])[0]) : val, text: [label, q[1]].filter(Boolean).join(' · ') || 'DIAS' });
  } else if (/cronômetro/.test(kind)) mk({ type: 'timer', text: q[0] });
  else if (/data/.test(kind)) { const [a, b] = q[0].split(' · '); mk({ type: 'date', text: a, sub: b }); }
  else if (/etiqueta/.test(kind)) { const [a, b] = q[0].split(' · '); mk({ type: 'label', text: a, sub: b }); }
});
// evita sobreposição: um destaque termina quando o próximo começa
hls.sort((a, b) => a.start - b.start).forEach((h, k) => { if (hls[k + 1] && h.type !== 'subscribe') h.dur = Math.min(h.dur, hls[k + 1].start - h.start); });
fs.writeFileSync(path.join(DIR, 'times.json'), JSON.stringify({ times, shots, total, hls, caps, ev: {} }));

// ---------- render ----------
const N = Math.round(total * FPS);
async function run(f0, f1, out) {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const code = ['core.js', 'props.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + '\n' + fs.readFileSync(path.join(DIR, 'scenes.js'), 'utf8');
  await pg.setContent(`<html><body style="margin:0"><canvas id=c width=1920 height=1080></canvas><script>${code}</script></body></html>`);
  await pg.evaluate(() => document.fonts.load('900 92px "Inter Display"'));
  await pg.evaluate(([a, c, h, th]) => setup(a, c, h, th), [shots, caps, hls, THEME]);
  if (CHECK) {
    for (const T of CHECK.split(',').map(Number)) { const u = await pg.evaluate(T => { render(T); return document.getElementById('c').toDataURL('image/jpeg', .85); }, T); fs.writeFileSync(path.join(DIR, `chk_${T.toFixed(1)}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
    await b.close(); return;
  }
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) {
    const u = await pg.evaluate(T => { render(T); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, f / FPS);
    const buf = Buffer.from(u.split(',')[1], 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 1200 === 0) console.log(`quadro ${f}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
}
(async () => {
  if (CHECK) return run(0, 0);
  if (PART) { const [i, n] = PART, sz = Math.ceil(N / n); return run(i * sz, Math.min(N, (i + 1) * sz), path.join(DIR, 'parts', `p${i}.mp4`)); }
  const n = Number(process.env.WORKERS || 4); fs.mkdirSync(path.join(DIR, 'parts'), { recursive: true });
  console.log(`total ${total.toFixed(1)}s, ${N} quadros, ${n} processos`);
  await Promise.all([...Array(n)].map((_, i) => new Promise((res, rej) => spawn(process.execPath, [__filename, DIR], { env: Object.assign({}, process.env, { PART: `${i}/${n}` }), stdio: 'inherit' }).on('close', c => c ? rej(c) : res()))));
  fs.writeFileSync(path.join(DIR, 'parts', 'list.txt'), [...Array(n)].map((_, i) => `file 'p${i}.mp4'`).join('\n'));
  execSync(`ffmpeg -v error -y -f concat -safe 0 -i "${DIR}/parts/list.txt" -c copy "${DIR}/video.mp4"`);
  console.log('video.mp4 pronto');
})();
