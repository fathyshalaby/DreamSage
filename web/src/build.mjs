// Writes the public pages from pages.mjs. sh sync-art.sh first if the app's drawings changed, then: node web/src/build.mjs
import fs from 'node:fs'; import { dreams, privacy, sharp, TABLE, YESTERDAY, NOCRUMB } from './pages.mjs';
const SITE = process.env.SITE || 'https://dreamsage-six.vercel.app'; const web = new URL('..', import.meta.url).pathname;
const about = { sharp: 'Say or tap what you have during the day, say how you slept in the morning, and see which one is costing you.', dreams: 'Say or write down a dream and see which bits of yesterday got into it. It asks questions. It won’t tell you what things mean.', privacy: 'What Nightcrumb keeps about you, why, and how to have it deleted.' };
const data = { sharp: { lens: 'sharp', state: [1, 0, 0, 0, 0], kinds: TABLE.map((x) => x[0]), say: TABLE.map((x) => x[4]) }, dreams: { lens: 'dreams', state: [], kinds: [], say: [...YESTERDAY.map((x) => x[4]), NOCRUMB] } };
for (const [name, page] of Object.entries({ sharp: sharp(true), dreams: dreams(true), privacy: privacy() })) {
  const color = name === 'dreams' ? '#35160B' : '#C6DDF4'; const d = data[name];
  const card = d ? `\n<meta property="og:title" content="${page.title}"><meta property="og:description" content="${about[name]}"><meta property="og:image" content="${SITE}/assets/share-${name}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">` : '';
  fs.writeFileSync(`${web}${name}.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${page.title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${about[name]}"><meta name="robots" content="noindex"><meta name="theme-color" content="${color}">${card}
<link rel="icon" href="/assets/favicon.png"><link rel="apple-touch-icon" href="/app/apple-touch-icon.png">
<link rel="preload" href="/assets/loud.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/text-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body data-page="${name}" style="background: ${color}">
${page.body}
${d ? `<script type="application/json" id="data">${JSON.stringify(d).replaceAll('<', '\\u003c')}</script>\n<script type="module" src="/assets/site.js"></script>\n` : ''}</body>
</html>
`);
}
fs.copyFileSync(new URL('site.js', import.meta.url), `${web}assets/site.js`); console.log('3 pages for', SITE);
