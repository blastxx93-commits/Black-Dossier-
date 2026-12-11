// Uso: node thumb.js <pasta-do-video>  -> thumb_A.png, thumb_B.png, ... (1280x720)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const DIR = path.resolve(process.argv[2]);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const code = ['core.js', 'props.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n') + '\n' + fs.readFileSync(path.join(DIR, 'scenes.js'), 'utf8') + '\n' + fs.readFileSync(path.join(DIR, 'thumb.js'), 'utf8');
  await pg.setContent(`<html><body style="margin:0"><canvas id=c width=1920 height=1080></canvas><script>${code}</script></body></html>`);
  await pg.evaluate(() => document.fonts.load('900 92px "Inter Display"'));
  const n = await pg.evaluate(() => THUMBS.length);
  for (let i = 0; i < n; i++) {
    const u = await pg.evaluate(i => { const cv = document.getElementById('c'); ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); THUMBS[i](); ctx.restore();
      const o = document.createElement('canvas'); o.width = 1280; o.height = 720; o.getContext('2d').drawImage(cv, 0, 0, 1280, 720); return o.toDataURL('image/png'); }, i);
    fs.writeFileSync(path.join(DIR, `thumb_${'ABC'[i]}.png`), Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close(); console.log(n, 'miniaturas');
})();
