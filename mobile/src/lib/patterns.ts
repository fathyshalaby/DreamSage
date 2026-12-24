import type { DayEvent, DayKind, Experiment, Lens, Night, State } from './types';
import { addDays, dayKeyOf, hoursInto } from './time';

export type Outcome = 'quality' | 'sharp' | 'nightmare' | 'headache' | 'hours';

export interface Exposure { id: string; kind: DayKind; label: string; test: (e: DayEvent) => boolean }

/** Hours are counted from 04:00, so 14:00 is hour 10. */
export const EXPOSURES: Exposure[] = [
  { id: 'coffee-late', kind: 'coffee', label: 'coffee after 2 pm', test: (e) => hoursInto(dayKeyOf(e.at), e.at) >= 10 },
  { id: 'alcohol', kind: 'alcohol', label: 'alcohol', test: () => true },
  { id: 'sweet-evening', kind: 'sweet', label: 'sweets in the evening', test: (e) => hoursInto(dayKeyOf(e.at), e.at) >= 14 },
  { id: 'fastfood', kind: 'fastfood', label: 'fast food', test: () => true },
  { id: 'latemeal', kind: 'latemeal', label: 'a late meal', test: () => true },
  { id: 'dairy-evening', kind: 'dairy', label: 'dairy in the evening', test: (e) => hoursInto(dayKeyOf(e.at), e.at) >= 14 },
  { id: 'workout', kind: 'workout', label: 'a workout', test: () => true },
  { id: 'nap', kind: 'nap', label: 'a nap', test: () => true },
  { id: 'stress', kind: 'stress', label: 'a stressful day', test: () => true },
  { id: 'screens', kind: 'screens', label: 'screens in bed', test: () => true },
  { id: 'calm', kind: 'calm', label: 'winding down', test: () => true },
];

export type Level = 'gathering' | 'none' | 'maybe' | 'lead';

export interface Pattern {
  id: string; exposure: Exposure; outcome: Outcome;
  withMean: number; withoutMean: number; diff: number;
  nWith: number; nWithout: number; p: number; q: number;
  level: Level;
  /** true when the exposure goes with a better night */
  helps: boolean;
}

/** Below this many nights on either side we show progress, never a result. */
export const MIN_NIGHTS = 8;
/** Nothing is called a possible pattern before four weeks of nights, however strong it looks. */
export const MIN_TOTAL = 28;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Two-sided permutation test on the difference in means. Makes no assumption about the shape of the data. */
export function permutationP(a: number[], b: number[], rounds = 2000, seed = 7): number {
  const all = [...a, ...b];
  const observed = Math.abs(mean(a) - mean(b));
  if (all.every((x) => x === all[0])) return 1;
  const next = rng(seed);
  let hits = 0;
  for (let r = 0; r < rounds; r++) {
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    if (Math.abs(mean(all.slice(0, a.length)) - mean(all.slice(a.length))) >= observed - 1e-9) hits++;
  }
  return (hits + 1) / (rounds + 1);
}

/** Benjamini-Hochberg: checking many triggers at once would otherwise throw up false alarms. */
export function adjust(ps: number[]): number[] {
  const order = ps.map((p, i) => [p, i] as const).sort((x, y) => x[0] - y[0]);
  const out = new Array<number>(ps.length);
  let floor = 1;
  for (let k = order.length - 1; k >= 0; k--) {
    floor = Math.min(floor, (order[k][0] * order.length) / (k + 1));
    out[order[k][1]] = floor;
  }
  return out;
}

const valueOf = (n: Night, o: Outcome): number | undefined => {
  switch (o) {
    case 'quality': return n.quality;
    case 'sharp': return n.sharp;
    case 'headache': return n.headache === undefined ? undefined : n.headache ? 1 : 0;
    case 'nightmare': return n.nightmare === undefined ? undefined : n.nightmare ? 1 : 0;
    case 'hours': return n.bedAt && n.wokeAt ? (Date.parse(n.wokeAt) - Date.parse(n.bedAt)) / 3.6e6 : undefined;
  }
};

export const OUTCOMES: Record<Lens, Outcome[]> = {
  sharp: ['sharp', 'quality', 'headache'],
  dreams: ['nightmare', 'quality'],
};

const HIGHER_IS_BETTER: Record<Outcome, boolean> = { quality: true, sharp: true, hours: true, nightmare: false, headache: false };

export function findPatterns(s: Pick<State, 'events' | 'nights' | 'closedDays'>, outcomes: Outcome[]): Pattern[] {
  const byDay = new Map<string, DayEvent[]>();
  for (const e of s.events) { const k = dayKeyOf(e.at); byDay.set(k, [...(byDay.get(k) ?? []), e]); }
  const closed = new Set(s.closedDays);
  // An empty day only counts as "without" once the user says the day is complete.
  const nights = s.nights.filter((n) => byDay.has(n.key) || closed.has(n.key));

  const raw: Omit<Pattern, 'q' | 'level'>[] = [];
  for (const exposure of EXPOSURES) {
    for (const outcome of outcomes) {
      const a: number[] = []; const b: number[] = [];
      for (const n of nights) {
        const v = valueOf(n, outcome);
        if (v === undefined) continue;
        const hit = (byDay.get(n.key) ?? []).some((e) => e.kind === exposure.kind && exposure.test(e));
        (hit ? a : b).push(v);
      }
      if (!a.length) continue;
      const enough = a.length >= MIN_NIGHTS && b.length >= MIN_NIGHTS;
      const withMean = mean(a); const withoutMean = b.length ? mean(b) : NaN;
      const diff = withMean - withoutMean;
      raw.push({
        id: `${exposure.id}.${outcome}`, exposure, outcome, withMean, withoutMean, diff,
        nWith: a.length, nWithout: b.length,
        p: enough ? permutationP(a, b) : 1,
        helps: HIGHER_IS_BETTER[outcome] ? diff > 0 : diff < 0,
      });
    }
  }
  const ready = raw.filter((r) => r.nWith >= MIN_NIGHTS && r.nWithout >= MIN_NIGHTS);
  const qs = adjust(ready.map((r) => r.p));
  return raw
    .map((r): Pattern => {
      const i = ready.indexOf(r);
      if (i < 0) return { ...r, q: 1, level: 'gathering' };
      return { ...r, q: qs[i], level: qs[i] < 0.1 && r.nWith + r.nWithout >= MIN_TOTAL ? 'lead' : r.p < 0.1 ? 'maybe' : 'none' };
    })
    .sort((x, y) => rank(x.level) - rank(y.level) || x.p - y.p || (y.nWith + y.nWithout) - (x.nWith + x.nWithout));
}
const rank = (l: Level) => ({ lead: 0, maybe: 1, none: 2, gathering: 3 })[l];

/**
 * Four weeks in random pairs: one "have it", one "skip it" per pair, so weekdays and moods even out.
 * Two weeks would miss most real effects of this size.
 */
export const TEST_PAIRS = 14;
export function planExperiment(kind: DayKind, startKey: string, random: () => number = Math.random): Experiment {
  const plan: Experiment['plan'] = [];
  for (let i = 0; i < TEST_PAIRS; i++) {
    const first = random() < 0.5;
    plan.push({ key: addDays(startKey, i * 2), avoid: first }, { key: addDays(startKey, i * 2 + 1), avoid: !first });
  }
  return { id: `${kind}-${startKey}`, kind, startKey, plan };
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
export function describe(p: Pattern): { headline: string; detail: string } {
  const x = p.exposure.label;
  const cap = x[0].toUpperCase() + x.slice(1);
  const nights = `${p.nWith} nights with, ${p.nWithout} without.`;
  if (p.level === 'gathering') {
    const need = Math.max(0, MIN_NIGHTS - p.nWith); const needB = Math.max(0, MIN_NIGHTS - p.nWithout);
    const parts = [need && `${need} more with`, needB && `${needB} more without`].filter(Boolean).join(' and ');
    return { headline: cap, detail: `Needs ${parts} before we compare.` };
  }
  const rate = p.outcome === 'nightmare' || p.outcome === 'headache';
  const noun = { nightmare: 'nightmares', headache: 'morning headaches', quality: 'sleep quality', sharp: 'morning sharpness', hours: 'hours asleep' }[p.outcome];
  if (p.level === 'none') return { headline: `${cap} and ${noun}: no clear link`, detail: nights };
  const headline = rate
    ? `${cap} goes with ${p.diff > 0 ? 'more' : 'fewer'} ${noun}`
    : `${cap} goes with ${p.diff > 0 ? 'better' : 'worse'} ${noun}`;
  const nums = rate
    ? `${pct(p.withMean)} of nights with it, ${pct(p.withoutMean)} without.`
    : `${p.withMean.toFixed(1)} out of 5 with it, ${p.withoutMean.toFixed(1)} without.`;
  return { headline, detail: `${nums} ${nights}` };
}

/** Compares nights by what the plan asked for, using only nights where the plan was followed. */
export function experimentResult(x: Experiment, s: Pick<State, 'events' | 'nights' | 'closedDays'>, outcome: Outcome) {
  const kinds = new Map<string, boolean>();
  for (const e of s.events) if (e.kind === x.kind) kinds.set(dayKeyOf(e.at), true);
  const logged = new Set([...s.closedDays, ...s.events.map((e) => dayKeyOf(e.at))]);
  const have: number[] = []; const skip: number[] = [];
  for (const d of x.plan) {
    const n = s.nights.find((k) => k.key === d.key); const v = n && valueOf(n, outcome);
    if (v === undefined || !logged.has(d.key) || !!kinds.get(d.key) === d.avoid) continue;
    (d.avoid ? skip : have).push(v);
  }
  const ready = have.length >= MIN_NIGHTS && skip.length >= MIN_NIGHTS;
  return { have: have.length, skip: skip.length, ready, diff: ready ? mean(have) - mean(skip) : 0, p: ready ? permutationP(have, skip) : 1 };
}
