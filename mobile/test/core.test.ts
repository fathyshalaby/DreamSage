import { describe as group, expect, it } from 'vitest';
import { adjust, experimentResult, findPatterns, MIN_NIGHTS, permutationP, planExperiment } from '../src/lib/patterns';
import { findSymbols, needsSupport, readDream, whatGetsIn } from '../src/lib/dreams';
import { addDays, atTime, dayKeyOf, nightOf } from '../src/lib/time';
import { exampleState } from '../src/lib/example';
import type { DayEvent, Night } from '../src/lib/types';

const ev = (key: string, kind: DayEvent['kind'], t: string): DayEvent => ({ id: key + kind + t, kind, at: atTime(key, t).toISOString(), source: 'app' });
const night = (key: string, p: Partial<Night>): Night => ({ key, source: 'app', ...p });
const start = '2026-03-01';

group('days', () => {
  it('counts a 1 am snack towards the evening before', () => {
    expect(dayKeyOf(new Date(2026, 2, 2, 1, 0))).toBe('2026-03-01');
    expect(dayKeyOf(new Date(2026, 2, 2, 4, 0))).toBe('2026-03-02');
  });
  it('files a dream written at 3 am under the night it belongs to', () => {
    expect(nightOf(new Date(2026, 2, 2, 3, 30))).toBe('2026-03-01');
    expect(nightOf(new Date(2026, 2, 2, 7, 0))).toBe('2026-03-01');
  });
  it('steps over month ends and clock changes', () => {
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
  });
});

group('patterns', () => {
  const build = (n: number, gap: number) => {
    const events: DayEvent[] = []; const nights: Night[] = [];
    for (let i = 0; i < n; i++) {
      const k = addDays(start, i); const late = i % 2 === 0;
      events.push(ev(k, 'coffee', late ? '17:00' : '08:00'));
      nights.push(night(k, { sharp: (late ? 4 - gap : 4) + (i % 3 === 0 ? 1 : 0) }));
    }
    return { events, nights, closedDays: [] };
  };
  it('says nothing until both sides have enough nights', () => {
    const p = findPatterns(build(MIN_NIGHTS * 2 - 2, 3), ['sharp']);
    expect(p.every((x) => x.level === 'gathering')).toBe(true);
  });
  it('finds a strong link and gets the direction right', () => {
    const p = findPatterns(build(28, 2), ['sharp']).find((x) => x.exposure.id === 'coffee-late')!;
    expect(p.level).toBe('lead'); expect(p.diff).toBeLessThan(0); expect(p.helps).toBe(false);
  });
  it('morning coffee is not counted as late coffee', () => {
    const p = findPatterns(build(28, 2), ['sharp']).find((x) => x.exposure.id === 'coffee-late')!;
    expect(p.nWith).toBe(14);
  });
  it('ignores days that were never logged', () => {
    const s = build(20, 2);
    s.nights.push(...Array.from({ length: 20 }, (_, i) => night(addDays(start, 40 + i), { sharp: 5 })));
    expect(findPatterns(s, ['sharp']).find((x) => x.exposure.id === 'coffee-late')!.nWithout).toBe(10);
  });
  it('rarely raises a false alarm on pure noise', { timeout: 20000 }, () => {
    let seed = 5; const r = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
    let alarms = 0; const runs = 60;
    for (let t = 0; t < runs; t++) {
      const events: DayEvent[] = []; const nights: Night[] = [];
      for (let i = 0; i < 30; i++) {
        const k = addDays(start, i);
        for (const kind of ['coffee', 'sweet', 'alcohol', 'workout', 'stress', 'fastfood'] as const) if (r() < 0.5) events.push(ev(k, kind, '20:00'));
        nights.push(night(k, { quality: 1 + Math.floor(r() * 5), sharp: 1 + Math.floor(r() * 5) }));
      }
      if (findPatterns({ events, nights, closedDays: nights.map((n) => n.key) }, ['quality', 'sharp']).some((p) => p.level === 'lead')) alarms++;
    }
    expect(alarms / runs).toBeLessThan(0.2);
  });
  it('handles identical values', () => expect(permutationP([3, 3, 3], [3, 3, 3])).toBe(1));
  it('adjusts for many comparisons', () => {
    const q = adjust([0.01, 0.04, 0.5]);
    expect(q[0]).toBeCloseTo(0.03); expect(q[1]).toBeCloseTo(0.06); expect(q[2]).toBeCloseTo(0.5);
  });
  it('plans fourteen nights on and fourteen off, one of each per pair', () => {
    const x = planExperiment('coffee-late', start);
    expect(x.plan).toHaveLength(28);
    for (let i = 0; i < 28; i += 2) expect(x.plan[i].avoid).not.toBe(x.plan[i + 1].avoid);
  });
  it('scores a test only on nights where the plan was followed', () => {
    const x = planExperiment('coffee-late', start, () => 0.1);
    const events = x.plan.filter((d) => !d.avoid).map((d) => ev(d.key, 'coffee', '17:00'));
    const nights = x.plan.map((d) => night(d.key, { sharp: d.avoid ? 4 : 2 }));
    events.push(ev(x.plan[0].key, 'coffee', '17:00')); // broke the plan on a skip night
    const r = experimentResult(x, { events, nights, closedDays: x.plan.map((d) => d.key) }, 'sharp');
    expect(r).toMatchObject({ have: 14, skip: 13, ready: true, diff: -2 }); expect(r.p).toBeLessThan(0.01);
  });
  it('a test of late coffee allows the morning cup', () => {
    const x = planExperiment('coffee-late', start, () => 0.1);
    const events = x.plan.flatMap((d) => [ev(d.key, 'coffee', '08:00'), ...(d.avoid ? [] : [ev(d.key, 'coffee', '17:00')])]);
    const r = experimentResult(x, { events, nights: x.plan.map((d) => night(d.key, { sharp: 3 })), closedDays: [] }, 'sharp');
    expect(r).toMatchObject({ have: 14, skip: 14 });
  });
  it('compares things people added themselves', () => {
    const s = build(28, 2); const events = s.events.map((e) => ({ ...e, kind: e.at > atTime(dayKeyOf(e.at), '12:00').toISOString() ? 'own:Gluten' as const : e.kind }));
    expect(findPatterns({ ...s, events }, ['sharp']).find((p) => p.exposure.label === 'Gluten')!.level).toBe('lead');
  });
  it('the example data shows its two built-in links', () => {
    const s = exampleState(new Date(2026, 5, 15, 21));
    const p = findPatterns(s, ['sharp', 'nightmare']);
    expect(p.find((x) => x.id === 'coffee-late.sharp')!.level).toBe('lead');
    expect(p.find((x) => x.id === 'sweet-evening.nightmare')!.level).toBe('lead');
  });
});

group('dreams', () => {
  it('matches whole words only', () => {
    expect(findSymbols('I was scared in the category room')).toEqual(['house']);
    expect(findSymbols('My TEETH fell out')).toEqual(['falling', 'teeth']);
  });
  it('always asks at least one question and never states a meaning', () => {
    const d = { id: '1', nightKey: start, text: 'nothing much', nightmare: false, lucid: false, symbols: [], createdAt: '', source: 'app' as const };
    const r = readDream(d, [d]);
    expect(r.questions.length).toBeGreaterThan(0); expect(r.questions.every((q) => q.endsWith('?'))).toBe(true);
  });
  it('counts what the dreamer recognised, once per dream', () => {
    const e = [ev(start, 'stress', '10:00'), ev(start, 'stress', '15:00'), ev(start, 'sweet', '21:00')];
    const d = { id: '1', nightKey: start, text: 'x', nightmare: false, lucid: false, symbols: [], createdAt: '', source: 'app' as const };
    expect(whatGetsIn([{ ...d, crumbs: [e[0].id, e[1].id] }, { ...d, crumbs: [e[0].id, e[2].id, 'gone'] }], e)).toEqual([{ kind: 'stress', times: 2 }, { kind: 'sweet', times: 1 }]);
  });
  it('points to help after four nightmares in four weeks', () => {
    const ns = [1, 5, 9, 13].map((i) => night(addDays(start, i), { nightmare: true }));
    expect(needsSupport(ns, addDays(start, 14), addDays)).toBe(true);
    expect(needsSupport(ns.slice(1), addDays(start, 14), addDays)).toBe(false);
  });
});
