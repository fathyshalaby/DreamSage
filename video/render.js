// node render.js <width> <height> <out.mp4> [audio.wav]     makes the film
// node render.js <width> <height> <out.jpg> at <seconds>     one frame
// node render.js <width> <height> <out.jpg> sheet            a contact sheet
// Needs Playwright and ffmpeg. The page loads modules, so this serves the repository for as long as it runs.
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const [w, h, out, audio, when] = process.argv.slice(2), FPS = 30, WORKERS = 2, root = path.join(__dirname, '..'), TYPE = { '.html': 'text/html', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, path.normalize(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1'); await new Promise((ok) => srv.once('listening', ok));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')), b = await chromium.launch();
  const open = async () => { const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', (e) => { console.error(e.message); process.exit(1); }); await p.goto(`http://127.0.0.1:${srv.address().port}/video/film.html?render&w=${w}&h=${h}`); await p.waitForFunction('window.ready'); await p.evaluate(() => Promise.all(["40px 'Bowlby One'", ...[300, 400, 700].map((x) => `${x} 40px 'Atkinson Hyperlegible Next'`)].map((x) => document.fonts.load(x)))); return p; };
  const shot = async (p, t, file) => { await p.evaluate((x) => render(x), t); await p.screenshot({ path: file, type: 'jpeg', quality: 94 }); };
  if (audio === 'at') await shot(await open(), +when, out);
  else if (audio === 'sheet') { const p = await open(); const ts = [.2, 1.1, 2.6, 3.6, 4.5, 5.6, 6.7, 7.4, 8.8, 10, 10.6, 11.6, 13.2, 13.95, 14.6, 15.1, 15.9, 17.4, 18.4, 19.8, 20.4, 20.8, 22.2, 23.6]; for (const [i, t] of ts.entries()) await shot(p, t, `${tmp}/${String(i).padStart(2, '0')}.jpg`); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', `${tmp}/%02d.jpg`, '-vf', `scale=${+w > +h ? 480 : 250}:-1,tile=${+w > +h ? '4x6' : '8x3'}:padding=6:color=gray`, '-frames:v', '1', '-update', '1', out]); }
  else {
    const N = await (await open()).evaluate(() => LEN * 30);
    await Promise.all(Array.from({ length: WORKERS }, async (_, k) => { const p = await open(); for (let i = k; i < N; i += WORKERS) await shot(p, i / FPS, `${tmp}/${String(i).padStart(5, '0')}.jpg`); }));
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', FPS, '-i', `${tmp}/%05d.jpg`, ...(audio ? ['-i', audio, '-c:a', 'aac', '-b:a', '160k', '-shortest'] : []), '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', out], { stdio: 'inherit' });
  }
  await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true });
})();
