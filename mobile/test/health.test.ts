import { expect, it } from 'vitest';
import { mapHealth, mapSleep } from '../src/lib/health/map';
const d = (day: number, h: number, m = 0) => new Date(2026, 2, day, h, m);
it('joins sleep stages into one night', () => {
  const r = mapSleep([{ start: d(1, 23), end: d(2, 2) }, { start: d(2, 2, 10), end: d(2, 6, 50) }]);
  expect(r.nights).toHaveLength(1); expect(r.nights[0].key).toBe('2026-03-01'); expect(new Date(r.nights[0].wokeAt!)).toEqual(d(2, 6, 50));
});
it('files a 5 am bedtime under the evening before', () => expect(mapSleep([{ start: d(2, 5), end: d(2, 12) }]).nights[0].key).toBe('2026-03-01'));
it('treats a short afternoon sleep as a nap', () => {
  const r = mapSleep([{ start: d(1, 14), end: d(1, 14, 40) }]); expect(r.nights).toHaveLength(0); expect(r.events[0].kind).toBe('nap');
});
it('ignores trace caffeine and sugar', () => {
  const r = mapHealth({ sleep: [], workouts: [], drinks: [], caffeineMg: [{ at: d(1, 9), mg: 5 }, { at: d(1, 10), mg: 95 }], sugarG: [{ at: d(1, 11), g: 4 }] });
  expect(r.events.map((e) => e.kind)).toEqual(['coffee']);
});
