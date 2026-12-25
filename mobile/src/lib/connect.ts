import type { DayEvent, Dream, Night, State } from './types';
import { addDays, dayKeyOf } from './time';
import { subject, subjectsOf, wordsOf } from './words';
import { labelOf } from './kinds';
import { findPatterns, says, type Pattern } from './patterns';

export interface Link {
  event: DayEvent;
  /** same: the same word is in both. near: both are about the same subject. mood: a hard day and a hard dream. read: an AI saw it. */
  why: 'same' | 'near' | 'mood' | 'read';
  /** 0 is the day right before the night. */
  ago: number;
  /** Where in the dream it shows. */
  at: { from: number; to: number; raw: string }[];
  about?: string;
}

/** What a thing on the table is called, for finding it in a dream. A drink called "coffee" is in a dream about coffee. */
const CALLED: Record<string, string> = {
  coffee: 'coffee espresso cappuccino kaffee', sweet: 'cake chocolate cookie sweet doughnut donut dessert kuchen torte schokolade', fastfood: 'burger pizza fries kebab pommes', alcohol: 'wine beer drunk wein bier',
  dairy: 'cheese milk kase milch', workout: 'gym training football fussball yoga', screens: 'phone handy', latemeal: 'dinner meal', nap: '', stress: '', calm: '', mind: '', did: '',
};
const HARD = ['scared', 'anxious', 'sad'];

/**
 * What a dream has in common with the days before it. It compares words and subjects and nothing more, so it can say
 * that something is in both, and never that one caused the other. The day before counts most. Things from the rest of
 * the week only count when the very same word is there, because pieces of a day also turn up five to seven nights later.
 */
export function connect(d: Pick<Dream, 'text' | 'nightKey' | 'feeling' | 'nightmare'>, events: DayEvent[]): Link[] {
  const dream = wordsOf(d.text); const oldest = addDays(d.nightKey, -7); const links: Link[] = [];
  for (const event of events) {
    const key = dayKeyOf(event.at); if (key > d.nightKey || key < oldest) continue;
    let ago = 0; while (addDays(d.nightKey, -ago) > key) ago++;
    const mine = new Set([...wordsOf(event.note ?? ''), ...wordsOf(event.kind.startsWith('own:') ? labelOf(event.kind) : '')].map((w) => w.root));
    const called = new Set((CALLED[event.kind] ?? '').split(' ').filter(Boolean));
    const at = (ws: typeof dream) => ws.map(({ from, to, raw }) => ({ from, to, raw }));
    // Coffee is on most tables every day, so its bare name only counts for the day before.
    const same = dream.filter((w) => mine.has(w.root) || (ago === 0 && called.has(w.root)));
    if (same.length) { links.push({ event, ago, why: 'same', at: at(same) }); continue; }
    if (ago > 1) continue;
    const topics = new Set([...mine].flatMap(subjectsOf)); const near = dream.filter((w) => subjectsOf(w.root).some((x) => topics.has(x)));
    if (near.length) { const id = subjectsOf(near[0].root).find((x) => topics.has(x))!; links.push({ event, ago, why: 'near', at: at(near.filter((w) => subjectsOf(w.root).includes(id))), about: subject(id)!.label }); continue; }
    if (ago === 0 && event.kind === 'stress' && (d.nightmare || HARD.includes(d.feeling ?? ''))) links.push({ event, ago, why: 'mood', at: [] });
  }
  const rank = { same: 0, near: 1, mood: 2, read: 3 };
  links.sort((a, b) => rank[a.why] - rank[b.why] || a.ago - b.ago || b.at.length - a.at.length);
  // One coffee is enough: the same thing on several days is told once, from the closest day.
  const seen = new Set<string>(); return links.filter((l) => { const k = `${l.event.kind}|${(l.event.note ?? '').toLowerCase()}`; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
}

/** Why the app thinks something belongs to a dream, in words. */
export function because(l: Link, feeling?: Dream['feeling']): string {
  const raw = [...new Set(l.at.map((x) => x.raw.toLowerCase()))].slice(0, 2).map((x) => `“${x}”`).join(' and ');
  if (l.why === 'same') return l.event.note || l.event.kind.startsWith('own:') ? `${raw} ${raw.includes(' and ') ? 'are' : 'is'} in both.` : `There’s ${raw} in the dream.`;
  if (l.why === 'read') return l.about ?? '';
  if (l.why === 'near') return `${raw} in the dream. Both are about ${l.about}.`;
  return `A stressful day, and a dream that left you ${feeling && HARD.includes(feeling) ? feeling : 'shaken'}.`;
}

/** The dream cut into pieces, so that what came from the day can be marked. */
export function marked(text: string, links: Link[]): { text: string; link?: Link }[] {
  const spots = links.flatMap((link) => link.at.map((a) => ({ ...a, link }))).sort((a, b) => a.from - b.from); const out: { text: string; link?: Link }[] = []; let i = 0;
  for (const s of spots) { if (s.from < i) continue; if (s.from > i) out.push({ text: text.slice(i, s.from) }); out.push({ text: text.slice(s.from, s.to), link: s.link }); i = s.to; }
  if (i < text.length) out.push({ text: text.slice(i) });
  return out;
}

/** What the nights so far say about the things on this day. Only what has passed the usual tests. */
export function known(s: Pick<State, 'events' | 'nights' | 'closedDays'>, day: DayEvent[]): Pattern[] {
  if (!day.length) return [];
  const best = new Map<string, Pattern>();
  for (const p of findPatterns(s, ['quality', 'sharp', 'nightmare'])) if (p.level === 'lead' && !best.has(p.exposure.id) && day.some((e) => e.kind === p.exposure.kind && p.exposure.test(e))) best.set(p.exposure.id, p);
  return [...best.values()].slice(0, 2);
}
/** Whether a known pattern held on this one night. A pattern is a tendency, so it often doesn't. */
export function held(p: Pattern, n: Night): string {
  const v = p.outcome === 'nightmare' ? (n.nightmare === undefined ? undefined : Number(n.nightmare)) : n[p.outcome as 'quality' | 'sharp']; const mid = (p.withMean + p.withoutMean) / 2;
  const line = says(p).replace(/\.$/, ' for you.');
  if (v === undefined || p.outcome === 'nightmare' && !v && p.withMean < 0.5) return line;
  return `${line} ${(v > mid) === (p.withMean > mid) ? 'This night fits.' : 'Not this time.'}`;
}

/** Subjects that were in the day, and how often they were also in that night's dream, next to nights when they weren't in the day. Counts only. */
export interface Thread { id: string; label: string; days: number; into: number; other: number; otherInto: number }
export function threads(s: Pick<State, 'events' | 'dreams'>): Thread[] {
  const about = (t: string) => new Set(wordsOf(t).flatMap((w) => subjectsOf(w.root))); const day = new Map<string, Set<string>>();
  for (const e of s.events) if (e.note) { const k = dayKeyOf(e.at); const set = day.get(k) ?? new Set<string>(); about(e.note).forEach((x) => set.add(x)); day.set(k, set); }
  const nights = new Map<string, Set<string>>(); for (const d of s.dreams) { const set = nights.get(d.nightKey) ?? new Set<string>(); about(d.text).forEach((x) => set.add(x)); nights.set(d.nightKey, set); }
  const out = new Map<string, Thread>();
  for (const [k, dream] of nights) for (const id of new Set([...nights.values(), ...day.values()].flatMap((x) => [...x]))) {
    const t = out.get(id) ?? { id, label: subject(id)!.label, days: 0, into: 0, other: 0, otherInto: 0 };
    if (day.get(k)?.has(id)) { t.days++; if (dream.has(id)) t.into++; } else { t.other++; if (dream.has(id)) t.otherInto++; }
    out.set(id, t);
  }
  return [...out.values()].filter((t) => t.days >= 3 && t.into >= 2).sort((a, b) => b.into / b.days - a.into / a.days || b.into - a.into).slice(0, 3);
}
