// node render.js <width> <height> <out.mp4> [audio.wav]   Needs Playwright and ffmpeg.
const { chromium } = require('playwright'), { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const [w, h, out, audio] = process.argv.slice(2), FPS = 30, LEN = 24.5, N = Math.round(FPS * LEN), WORKERS = 4;
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')), b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  await Promise.all(Array.from({ length: WORKERS }, async (_, k) => {
    const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', (e) => { console.error(e.message); process.exit(1); });
    await p.goto(`file://${__dirname}/launch.html?render&w=${w}&h=${h}`); await p.evaluate(() => Promise.all([document.fonts.load("800 40px 'Schibsted Grotesk'"), document.fonts.load("400 40px 'Schibsted Grotesk'"), document.fonts.load("700 40px 'Averia Serif Libre'"), ...['today', 'dream', 'patterns'].map((n) => { const i = new Image(); i.src = `screens/${n}.jpg`; (window.keep ??= []).push(i); return i.decode(); })]));
    for (let i = k; i < N; i += WORKERS) { await p.evaluate(async (t) => { render(t); await Promise.all([...document.images].map((i) => i.decode())); }, i / FPS); await p.screenshot({ path: `${tmp}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95 }); }
  }));
  await b.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', FPS, '-i', `${tmp}/%05d.jpg`, ...(audio ? ['-i', audio, '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true });
})();
