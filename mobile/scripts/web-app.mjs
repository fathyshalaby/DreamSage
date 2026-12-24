// Builds the web app into ../web/app, where the site serves it. node scripts/web-app.mjs [base] [out]
import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
const base = process.argv[2] ?? '/app'; const out = path.resolve(process.argv[3] ?? '../web/app');
fs.rmSync(out, { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--clear', '--output-dir', out], { stdio: 'inherit', env: { ...process.env, WEB_BASE: base, CI: '1' } });
const all = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? all(path.join(d, f.name)) : path.join(d, f.name)));
// Hosts leave out any folder called node_modules, and Expo puts the fonts in one.
const vendor = path.join(out, 'assets/node_modules');
if (fs.existsSync(vendor)) { fs.renameSync(vendor, path.join(out, 'assets/vendor')); for (const f of all(out).filter((f) => /\.(js|html|css)$/.test(f))) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll('assets/node_modules/', 'assets/vendor/')); }
for (const f of ['index.html', 'manifest.json']) { const p = path.join(out, f); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replaceAll('%BASE%', base)); }
fs.rmSync(path.join(out, 'metadata.json'), { force: true });
const files = all(out).filter((f) => !f.endsWith('sw.js') && !f.endsWith('.map') && !f.endsWith('index.html')); const hash = createHash('sha256'); files.sort().concat(path.join(out, 'index.html')).forEach((f) => hash.update(f.slice(out.length)).update(fs.readFileSync(f)));
const sw = path.join(out, 'sw.js'); const list = files.map((f) => JSON.stringify(encodeURI(base + f.slice(out.length)))).join(',');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replaceAll('%BASE%', base).replace('%VERSION%', `nightcrumb-${hash.digest('hex').slice(0, 10)}`).replace('/*FILES*/', list));
console.log(`${files.length} files, ${(files.reduce((n, f) => n + fs.statSync(f).size, 0) / 1e6).toFixed(1)} MB in ${out}`);
