import { ART, BITES, INK, lump } from '../ui/art';
import { crumbColor } from '../ui/kit';
import { PILLOW } from '../ui/Pillow';
import { C, F, SURFACES } from '../ui/theme';
import { APP } from './brand';
import type { Card } from './card';
import { artOf } from './kinds';

/** Paints the same card as the screen shows, at story size (3.6 times). Web only: phones take a picture of the view instead. */
export async function paintCard(c: Card): Promise<Blob> {
  const W = 1080; const H = 1920; const M = 86; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!; const p = SURFACES[c.place]; const dark = c.place === 'bed';
  await Promise.all([document.fonts.load(`40px ${F.loud}`), document.fonts.load(`40px ${F.text}`)]);
  const foot = 180; const sheet = H - foot; const bed = sheet - (c.things.length ? 216 : 540); g.textBaseline = 'alphabetic';
  g.fillStyle = p.bg; g.fillRect(0, 0, W, bed);
  const wrap = (text: string) => { const out: string[] = []; let l = ''; for (const w of text.split(' ')) { const t = l ? `${l} ${w}` : w; if (g.measureText(t).width > W - 2 * M && l) { out.push(l); l = w; } else l = t; } return [...out, l]; };
  let y = M; if (c.lead) { g.font = `54px ${F.text}`; g.fillStyle = p.ink; g.fillText(c.lead, M, y + 50); y += 90; }
  let px = c.line.length > 60 ? 97 : c.line.length > 40 ? 112 : 130; let lines: string[] = [];
  for (; px > 48; px -= 5) { g.font = `${px}px ${F.loud}`; lines = wrap(c.line); if (!lines.some((l) => g.measureText(l).width > W - 2 * M)) break; }
  g.fillStyle = p.ink; for (const l of lines) { y += px * 1.08; g.fillText(l, M, y); }
  const one = c.things.length === 1 && c.line.length <= 40; const size = one ? 756 : 331; const n = one ? 3 : 2;
  c.things.slice(0, 3).forEach((k, i) => {
    g.save(); g.translate(W - 36 - size * (c.things.length - i), bed + (one ? 47 : 18) - size); g.scale(size / 100, size / 100); g.beginPath(); g.rect(0, 0, 100, 94); g.clip();
    for (const [ink, d, w] of ART[artOf(k)].marks) { const col = INK[dark && ink === 'K' ? 'T' : ink]; const path = new Path2D(d); if (w) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(path); } else { g.fillStyle = col; g.fill(path, 'evenodd'); } }
    g.fillStyle = p.bg; for (const b of BITES.slice(0, n)) for (const [x, yy, r] of b) { g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill(); } g.restore();
  });
  g.fillStyle = C.crust; g.fillRect(0, bed, W, H - bed);
  const pw = c.things.length ? 194 : 720; const ph = (sheet - bed) * 0.72; g.save(); g.translate(W - pw, sheet - ph); g.scale(pw / 200, ph / 100); g.fillStyle = C.milk; g.fill(new Path2D(PILLOW)); g.restore();
  const drop = (at: number, r: number, k: number, color: string) => { g.save(); g.translate(at, sheet - 11 - r * 0.85); g.scale(r, r); g.fillStyle = color; g.fill(new Path2D(lump(k))); g.restore(); };
  c.things.forEach((k, i) => { const at = W * (0.14 + (i * 0.58) / c.things.length); drop(at, 30, i * 5 + 1, crumbColor(k)); if (k === 'coffee') for (let j = 0; j < 12; j++) drop(at + W * (0.05 + j * 0.024), 15 * (1 - j / 15), j + 3, crumbColor(k)); });
  g.fillStyle = C.milk; g.fillRect(0, sheet - 11, W, 11);
  g.font = `68px ${F.loud}`; g.fillStyle = C.butter; g.fillText(`${APP}.`, M, H - 72); g.font = `50px ${F.text}`; g.fillStyle = C.milk; g.textAlign = 'right'; g.fillText(c.sub, W - M, H - 76);
  return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('The card couldn’t be made. Try again.'))), 'image/png'));
}
