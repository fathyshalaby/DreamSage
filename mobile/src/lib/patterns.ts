import type { DayEvent, DayKind, Experiment, Lens, Night, State, TestResult } from './types';
import { addDays, dayKeyOf, hoursInto } from './time';
import { isOwn, labelOf } from './kinds';

export type Outcome = 'quality' | 'sharp' | 'nightmare' | 'headache' | 'hours';

export interface Exposure { id: string; kind: DayKind; label: string; test: (e: DayEvent) => boolean }

/** Hours are counted from 04:00, so 14:00 is hour 10. */
export const EXPOSURES: Exposure[] = [
  { id: 'coffee-late', kind: 'coffee', label: 'coffee after 2 pm', test: (e) => hoursInto(dayKeyOf(e.at), e.at) >= 10 },
  { id: 'alcohol', kind: 'alcohol', label: 'alcohol', test: () => true },
  { id: 'sweet-evening', kind: 'sweet', label: 'sweets in the evening', test: (e) => hoursInto(dayKeyOf(e.at), e.at) >= 14 },
  { id: 'fastfood', kind: 'fastfood', label: 'fast food', test: () => true },
  { id: 'latemeal', kind: 'latemeal', label: 'a late meal', test: () => true },
  { id: 'dairy-evening', kind: 'dairy', label: 'cheese or milk in the evening', test: (e) => hoursInto(dayKeyOf(e.at), e.at) >= 14 },
  { id: 'workout', kind: 'workout', label: 'a workout', test: () => true },
  { id: 'nap', kind: 'nap', label: 'a nap', test: () => true },
  { id: 'stress', kind: 'stress', label: 'a stressful day', test: () => true },
  { id: 'screens', kind: 'screens', label: 'your phone in bed', test: () => true },
  { id: 'calm', kind: 'calm', label: 'a wind-down', test: () => true },
  { id: 'meeting', kind: 'meeting', label: 'a day of meetings', test: () => true },
  { id: 'lateevent', kind: 'lateevent', label: 'a late evening event', test: () => true },
];
/** The comparison that belongs to a kind. Things on your mind are for dreams, not for statistics. */
export const exposureFor = (kind: DayKind): Exposure | undefined =>
  (isOwn(kind) ? { id: kind, kind, label: labelOf(kind), test: () => true } : EXPOSURES.find((x) => x.kind === kind));
export const exposureById = (id: string) => (id.startsWith('own:') ? exposureFor(id as DayKind) : EXPOSURES.find((x) => x.id === id));
/** Nobody can schedule stress, and an app shouldn't ask anyone to drink. */
export const canTest = (kind: DayKind) => !['stress', 'alcohol', 'mind', 'did'].includes(kind);

export type Level = 'gathering' | 'none' | 'maybe' | 'lead';

export interface Pattern {
  id: string; exposure: Exposure; outcome: Outcome;
  withMean: number; withoutMean: number; diff: number;
  nWith: number; nWithout: number; p: number; q: number;
  /** The nights themselves, so they can be drawn one by one. */
  a: number[]; b: number[];
  level: Level;
  /** true when the exposure goes with a better night */
  helps: boolean;
}

/** Below this many nights on either side we show progress, never a result. */
export const MIN_NIGHTS = 8;
/** Nothing is called a possible pattern before four weeks of nights, however strong it looks. */
export const MIN_TOTAL = 28;

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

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

export const valueOf = (n: Night, o: Outcome): number | undefined => {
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
  const own = [...new Set(s.events.map((e) => e.kind).filter(isOwn))].map((k) => exposureFor(k)!);
  for (const exposure of [...EXPOSURES, ...own]) {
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
        a, b, id: `${exposure.id}.${outcome}`, exposure, outcome, withMean, withoutMean, diff,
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
export function planExperiment(exposure: string, startKey: string, random: () => number = Math.random): Experiment {
  const plan: Experiment['plan'] = [];
  for (let i = 0; i < TEST_PAIRS; i++) {
    const first = random() < 0.5;
    plan.push({ key: addDays(startKey, i * 2), avoid: first }, { key: addDays(startKey, i * 2 + 1), avoid: !first });
  }
  return { id: `${exposure}-${startKey}`, exposure, startKey, plan };
}

export const capital = (x: string) => x[0].toUpperCase() + x.slice(1);
export const NOUN: Record<Outcome, string> = { nightmare: 'nightmares', headache: 'morning headaches', quality: 'sleep', sharp: 'mornings', hours: 'nights' };
const WORSE: Record<Outcome, [string, string]> = { nightmare: ['more', 'fewer'], headache: ['more', 'fewer'], quality: ['better', 'worse'], sharp: ['sharper', 'foggier'], hours: ['longer', 'shorter'] };
const SHORT: Record<string, [string, boolean, string, string]> = {
  'coffee-late': ['late coffee', false, 'After 2 pm', 'None after 2 pm'], 'sweet-evening': ['evening sweets', true, 'In the evening', 'None that evening'], 'dairy-evening': ['evening cheese or milk', false, 'In the evening', 'None that evening'],
  latemeal: ['late meals', true, 'With one', 'Without'], workout: ['workouts', true, 'With one', 'Without'], nap: ['naps', true, 'With one', 'Without'], stress: ['stressful days', true, 'After one', 'After a calm day'], screens: ['your phone in bed', false, 'With it', 'Without'], calm: ['a wind-down', false, 'With one', 'Without'],
};
/** What stands above the two columns of nights. */
export const sidesOf = (x: Exposure): [string, string] => { const s = SHORT[x.id]; return s ? [s[2], s[3]] : ['With', 'Without']; };
/** A comparison in one sentence, said as strongly as the nights allow and no stronger. */
export function says(p: Pattern): string {
  const [name, many] = SHORT[p.exposure.id] ?? [p.exposure.label, false]; const noun = NOUN[p.outcome]; const how = `${WORSE[p.outcome][p.diff > 0 ? 0 : 1]} ${noun}`;
  if (p.level === 'gathering') return `Too early to say about ${name}.`;
  if (p.level === 'none') return `${capital(name)} ${many ? 'make' : 'makes'} no difference you can see.`;
  if (p.level === 'maybe') return `${capital(name)} might go with ${how}.`;
  return `${capital(name)} ${many ? 'go' : 'goes'} with ${how}.`;
}

/** Compares nights by what the plan asked for, using only nights where the plan was followed. */
export function experimentResult(x: Experiment, s: Pick<State, 'events' | 'nights' | 'closedDays'>, outcome: Outcome) {
  const kinds = new Map<string, boolean>();
  const ex = exposureById(x.exposure);
  for (const e of s.events) if (e.kind === ex?.kind && ex.test(e)) kinds.set(dayKeyOf(e.at), true);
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

/** Nights that can take part in a comparison: a morning answer and a day that was logged. */
export function usableNights(s: Pick<State, 'events' | 'nights' | 'closedDays'>) {
  const logged = new Set([...s.closedDays, ...s.events.map((e) => dayKeyOf(e.at))]);
  return s.nights.filter((n) => (n.quality !== undefined || n.sharp !== undefined || n.nightmare !== undefined) && logged.has(n.key)).length;
}

/** What a finished test says, in a sentence. */
export function verdict(r: Pick<TestResult, 'ready' | 'p' | 'diff' | 'outcome' | 'have' | 'skip'>): string {
  if (!r.ready) return `Too few nights followed the plan to say anything: ${r.have} with and ${r.skip} without. You need ${MIN_NIGHTS} of each.`;
  if (r.p >= 0.05) return 'No clear difference. It may still matter a little, but probably not enough to worry about.';
  const o = r.outcome as Outcome;
  if (o === 'nightmare' || o === 'headache') return `It made a difference. You had ${NOUN[o]} on about ${Math.max(1, Math.round(Math.abs(r.diff) * 10))} ${r.diff > 0 ? 'more' : 'fewer'} nights in ten with it.`;
  return `It made a difference. Your ${NOUN[o]} came out ${Math.abs(r.diff).toFixed(1)} slices ${r.diff > 0 ? 'better' : 'worse'} out of five with it.`;
}
