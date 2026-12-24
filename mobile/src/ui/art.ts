/**
 * Everything in Nightcrumb has a bite taken out of it, and the missing piece turns up as a crumb in the night.
 * Drawings are plain paths on a 100 by 100 board standing on y=94, shared by the app, the site and the film.
 */
export const INK = { K: '#35160B', T: '#D98A2B', B: '#FFD24A', M: '#FFFFFF', J: '#B8143A', P: '#C6DDF4' } as const;
export type Ink = keyof typeof INK;
/** Colour, path, and a line width when the path is a stroke instead of a fill. */
export type Mark = [Ink, string, number?];
const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

export const ART: Record<string, { crumb: Ink; marks: Mark[] }> = {
  coffee: { crumb: 'K', marks: [
    ['M', 'M70 40h8a13 13 0 0 1 0 28h-8', 10], ['M', 'M12 26h62v50a18 18 0 0 1-18 18H30a18 18 0 0 1-18-18Z'], ['K', 'M12 26a31 10 0 1 0 62 0a31 10 0 1 0-62 0Z'],
  ] },
  sweet: { crumb: 'J', marks: [
    ['T', 'M6 52a44 42 0 1 0 88 0a44 42 0 1 0-88 0ZM35 52a15 14 0 1 0 30 0a15 14 0 1 0-30 0Z'],
    ['J', 'M50 15c22 0 38 14 38 32 0 9-7 8-10 16-3 7-9 3-15 9-6 7-12 1-19 3-8 2-9-5-16-7-8-2-6-9-11-15-9-20 9-38 33-38ZM35 50a15 14 0 1 0 30 0a15 14 0 1 0-30 0Z'],
    ['B', 'M28 36l7-5M46 24l8 2M70 32l4 7M24 54l3 7M68 62l6-5M42 70l8 0', 4.5],
  ] },
  fastfood: { crumb: 'T', marks: [
    ['T', 'M8 76h84v3a15 15 0 0 1-15 15H23A15 15 0 0 1 8 79Z'], ['K', 'M12 58h76a8 8 0 0 1 0 16H12a8 8 0 0 1 0-16Z'],
    ['B', 'M6 51h88v7L78 70 66 58H50L36 72 24 58H6Z'], ['T', 'M7 48C7 22 26 11 50 11s43 11 43 37Z'], ['M', 'M30 30l5-3M48 22l6 0M66 30l5 3M42 37l5-1M58 38l5 1', 4.5],
  ] },
  latemeal: { crumb: 'B', marks: [
    ['B', 'M12 26h76L54 91q-4 6-8 0Z'], ['J', dot(38, 42, 8) + dot(62, 45, 8) + dot(50, 67, 7)], ['T', 'M15 12h70a9 9 0 0 1 0 19H15a9 9 0 0 1 0-19Z'],
  ] },
  alcohol: { crumb: 'J', marks: [
    ['M', 'M50 56v34M30 91h40', 7], ['M', 'M25 6h50c5 33-5 55-25 55S20 39 25 6Z'], ['J', 'M23.500 27h53C76 46 67 56 50 56S24 46 23.500 27Z'],
  ] },
  dairy: { crumb: 'B', marks: [
    ['T', 'M5 54 58 18c22 1 37 14 37 36Z'], ['B', 'M5 52h90v36a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6Z'], ['T', dot(28, 72, 8) + dot(57, 82, 6) + dot(74, 66, 9)],
  ] },
  workout: { crumb: 'K', marks: [
    ['K', 'M20 53h60', 9], ['K', 'M22 26a6 6 0 0 1 12 0v54a6 6 0 0 1-12 0ZM66 26a6 6 0 0 1 12 0v54a6 6 0 0 1-12 0Z'], ['T', 'M8 38a5 5 0 0 1 10 0v30a5 5 0 0 1-10 0ZM82 38a5 5 0 0 1 10 0v30a5 5 0 0 1-10 0Z'],
  ] },
  stress: { crumb: 'K', marks: [
    ['K', 'M14 60C4 30 40 6 64 20s28 50 0 60-50-14-36-36 44-8 42 12-30 22-34 8 14-22 22-12M80 78c4 6 8 8 14 8', 6.5],
  ] },
  nap: { crumb: 'M', marks: [
    ['M', 'M12 30c26 8 50 8 76 0 8-2 10 5 8 11-4 12-4 22 0 35 2 8-2 14-10 12-24-6-48-6-72 0-8 2-12-4-10-12 4-13 4-23 0-35-2-6 0-13 8-11Z'], ['P', 'M24 46c6 4 12 5 18 4M78 70c-6-3-11-4-17-3', 4.5],
  ] },
  screens: { crumb: 'K', marks: [['K', 'M34 6h34a9 9 0 0 1 9 9v70a9 9 0 0 1-9 9H34a9 9 0 0 1-9-9V15a9 9 0 0 1 9-9Z'], ['B', 'M32 17h38v58H32Z'], ['M', dot(51, 84, 4)]] },
  calm: { crumb: 'M', marks: [
    ['T', 'M14 80h72a4 4 0 0 1 4 4c0 6-6 10-12 10H22c-6 0-12-4-12-10a4 4 0 0 1 4-4Z'], ['M', 'M34 46q16 9 32 0v34H34Z'], ['K', 'M50 48v-9', 4], ['B', 'M50 6c9 11 12 17 12 23a12 12 0 0 1-24 0c0-6 3-12 12-23Z'], ['T', dot(50, 30, 5)],
  ] },
  mind: { crumb: 'M', marks: [['M', 'M16 8h52l18 18v68H16Z'], ['P', 'M68 8v18h18Z'], ['K', 'M29 40h42M29 55h36M29 70h24', 5]] },
  did: { crumb: 'T', marks: [
    ['M', 'M6 80h88v6a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8Z'], ['J', 'M8 26c10 7 22 6 32-2l10 18c10 12 40 8 44 30v8H6V34Z'], ['M', 'M50 42l-9 7M58 50l-9 8M68 55l-7 9', 4.5], ['B', 'M6 62c12-1 22 6 26 18H6Z'],
  ] },
  own: { crumb: 'T', marks: [['M', 'M18 30h64v52a12 12 0 0 1-12 12H30a12 12 0 0 1-12-12Z'], ['T', 'M20 10h60a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H20a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5Z'], ['B', 'M18 46h64v32H18Z']] },
};

export const SLICE: Mark[] = [
  ['T', 'M16 45C2 39 4 14 26 10c16-3 32-3 48 0 22 4 24 29 10 35v41a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8Z'],
  ['B', 'M25 41C13 36 14 21 30 18c13-2 27-2 40 0 16 3 17 18 5 23v44H25Z'],
];

/** Circles that together look like one mouthful. Painted in the background colour over whatever was bitten. */
export type Bite = [number, number, number][];
const mouth = (x: number, y: number, r: number, from: number, teeth = 5): Bite => [[x, y, r], ...Array.from({ length: teeth }, (_, i): [number, number, number] => {
  const a = ((from + i * 27) * Math.PI) / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.27];
})];
export const BITES: Bite[] = [mouth(94, 12, 25, 80), mouth(4, 40, 22, -50), mouth(84, 88, 24, 170)];
/** How much of the slice is left, from 1 (crumbs) to 5 (whole). */
export const SLICE_BITES: Bite[][] = [
  [[[50, 50, 80]]], [mouth(74, 26, 46, 80, 6), mouth(94, 74, 34, 130, 4)], [mouth(84, 22, 36, 85, 5), mouth(98, 62, 22, 100, 5)], [mouth(94, 14, 26, 80)], [],
];
/** A loose crumb: an uneven rounded lump around 0,0 with a radius of about 1. The same n always gives the same crumb. */
export function lump(n: number): string {
  let s = (n + 3) * 7919; const r = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const k = 7; const p = Array.from({ length: k }, (_, i) => { const a = (i + r() * 0.5) * (6.283 / k); const d = 0.72 + r() * 0.42; return [Math.cos(a) * d, Math.sin(a) * d * 0.9]; });
  const mid = (i: number) => { const a = p[i % k]; const b = p[(i + 1) % k]; return `${((a[0] + b[0]) / 2).toFixed(2)} ${((a[1] + b[1]) / 2).toFixed(2)}`; };
  return `M${mid(0)}${p.map((_, i) => { const c = p[(i + 1) % k]; return `Q${c[0].toFixed(2)} ${c[1].toFixed(2)} ${mid(i + 1)}`; }).join('')}Z`;
}
