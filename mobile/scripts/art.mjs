// Draws the icons from the same numbers as the app's art. node scripts/art.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ring = (cx, cy, r, from, n, step, t) => Array.from({ length: n }, (_, i) => { const a = ((from + i * step) * Math.PI) / 180; return `<circle cx="${cx + Math.cos(a) * r}" cy="${cy + Math.sin(a) * r}" r="${t}"/>`; }).join('');
// A round biscuit with one big mouthful gone is a moon. The mouthful is the crumb.
const moon = (s, bg) => `<g transform="translate(${50 - 50 * s} ${50 - 50 * s}) scale(${s})"><circle cx="46" cy="52" r="37" fill="#FFD24A"/><g fill="${bg}"><circle cx="69" cy="35" r="31"/>${ring(69, 35, 31, 62, 6, 26, 7)}</g><path d="M72 22c5-3 11 0 12 5s-1 10-6 11-11-1-12-6 2-8 6-10Z" fill="#D98A2B"/></g>`;
const svg = (body, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${bg ? `<rect width="100" height="100" fill="${bg}"/>` : ''}${body}</svg>`;
const K = '#35160B';
// With a see-through background the bite has to be cut out for real.
const cut = (s) => `<defs><mask id="m"><rect width="100" height="100" fill="#fff"/><g transform="translate(${50 - 50 * s} ${50 - 50 * s}) scale(${s})"><circle cx="69" cy="35" r="31"/>${ring(69, 35, 31, 62, 6, 26, 7)}</g></mask></defs><g mask="url(#m)"><g transform="translate(${50 - 50 * s} ${50 - 50 * s}) scale(${s})"><circle cx="46" cy="52" r="37" fill="VAR"/></g></g><g transform="translate(${50 - 50 * s} ${50 - 50 * s}) scale(${s})"><path d="M72 22c5-3 11 0 12 5s-1 10-6 11-11-1-12-6 2-8 6-10Z" fill="#D98A2B"/></g>`;
const jobs = [
  ['assets/icon.png', 1024, svg(moon(0.86, K), K)], ['assets/favicon.png', 96, svg(cut(1.12).replace('VAR', '#D98A2B'))], ['assets/splash-icon.png', 512, svg(cut(1).replace('VAR', K))],
  ['assets/android-icon-foreground.png', 1024, svg(cut(0.6).replace('VAR', '#FFD24A'))], ['public/icon-192.png', 192, svg(moon(0.86, K), K)], ['public/icon-512.png', 512, svg(moon(0.86, K), K)],
  ['public/icon-maskable.png', 512, svg(moon(0.68, K), K)], ['public/apple-touch-icon.png', 180, svg(moon(0.86, K), K)],
];
const b = await chromium.launch(); const page = await b.newPage();
for (const [file, size, s] of jobs) { await page.setViewportSize({ width: size, height: size }); await page.setContent(`<body style="margin:0;height:100vh;background:transparent">${s}`); await page.screenshot({ path: file, omitBackground: true }); }
await b.close(); console.log(jobs.length, 'icons');
