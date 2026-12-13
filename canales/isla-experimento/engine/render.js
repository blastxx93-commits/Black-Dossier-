// Renderiza um episódio: node engine/render.js <pasta-do-episodio> [--preview] [--from s --to s] [--still t]
// Gera os quadros com o Chromium (sim.html) e junta com a narração no ffmpeg.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');

const args = process.argv.slice(2);
const epDir = path.resolve(args[0]);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const preview = args.includes('--preview');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const ep = JSON.parse(fs.readFileSync(path.join(epDir, 'episode.json')));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error') console.error('[page]', m.text()); });
  page.on('pageerror', (e) => console.error('[page]', e.message));
  const rel = path.relative(ROOT, epDir).split(path.sep).join('/');
  await page.goto(`http://localhost:${port}/engine/sim.html?ep=../${rel}/episode.json`);
  await page.evaluate(() => window.ready);

  const still = opt('--still');
  if (still !== undefined) {
    for (const t of still.split(',')) {
      await page.evaluate((t) => window.renderAt(t), +t);
      await page.screenshot({ path: path.join(epDir, `still_${t}.jpg`), type: 'jpeg', quality: 85 });
    }
    await browser.close(); server.close(); return;
  }

  const fps = preview ? 12 : ep.fps;
  const t0 = +opt('--from', 0), t1 = +opt('--to', ep.duration);
  const frames = Math.round((t1 - t0) * fps);
  const out = path.join(epDir, preview ? 'preview.mp4' : 'video.mp4');
  const scale = preview ? ['-vf', 'scale=960:540'] : [];
  const audio = path.join(epDir, ep.audio);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-ss', String(t0), '-itsoffset', String(ep.audio_offset || 0), '-i', audio,
    '-f', 'lavfi', '-i', `anoisesrc=color=pink:amplitude=0.5:seed=3,lowpass=f=500,volume=0.05,tremolo=f=0.12:d=0.7`,
    '-filter_complex', `[1:a]volume=1.0[v];[2:a]atrim=0:${t1 - t0}[n];[v][n]amix=inputs=2:duration=longest:normalize=0,afade=t=out:st=${t1 - t0 - 0.6}:d=0.6,loudnorm=I=-14:TP=-1.5:LRA=11[a]`,
    '-map', '0:v', '-map', '[a]', ...scale, '-c:v', 'libx264', '-preset', preview ? 'veryfast' : 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(t1 - t0), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const start = Date.now();
  for (let i = 0; i < frames; i++) {
    const t = t0 + i / fps;
    await page.evaluate((t) => window.renderAt(t), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 24 === 0) console.log(`quadro ${i}/${frames}  ${((Date.now() - start) / 1000 / (i + 1)).toFixed(2)} s/quadro`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close(); server.close();
  console.log('pronto:', out);
})();
