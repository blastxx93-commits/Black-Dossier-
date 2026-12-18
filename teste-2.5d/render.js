// Renderiza scene.html quadro a quadro (tempo determinístico) e envia ao ffmpeg.
const {chromium} = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), {spawn} = require('child_process');
const FPS = 30, DUR = +(process.env.DUR || 14), ONLY = process.argv.slice(2).map(Number);
const srv = http.createServer((q, r) => {
  const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html'}); r.end(d); });
}).listen(8765);
(async () => {
  const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const p = await b.newPage({viewport: {width: 1920, height: 1080}});
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(`window.DUR=${DUR}`);
  await p.goto('http://localhost:8765/scene.html'); await p.waitForFunction('window.ready', null, {timeout: 60000});
  await p.waitForTimeout(500);
  if (ONLY.length) {
    for (const f of ONLY) { await p.evaluate(([t, f]) => renderAt(t, f), [f / FPS, f]); await p.screenshot({path: `prev_${f}.png`}); }
  } else {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '22', '-preset', 'medium', '-pix_fmt', 'yuv420p', 'video_mudo.mp4']);
    const N = Math.round(DUR * FPS);
    for (let f = 0; f < N; f++) {
      await p.evaluate(([t, f]) => renderAt(t, f), [f / FPS, f]);
      ff.stdin.write(await p.screenshot({type: 'jpeg', quality: 92}));
      if (f % 60 === 0) console.log(f, '/', N);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('ok');
  }
  await b.close(); srv.close();
})();
