import { Platform } from 'react-native';
import type { DayEvent, Dream, Night, Reading } from './types';
import type { Link } from './connect';
import { SITE } from './brand';
import { labelOf, needsWords } from './kinds';
import { addDays, clock, dayKeyOf } from './time';

/** One thing from the week that would go out with a dream. */
export interface Going { event: DayEvent; ago: number }

/** The day before the night and the week before it, nearest first. What came from Apple Health or Health Connect never leaves the phone. */
export function going(d: Pick<Dream, 'nightKey'>, events: DayEvent[]): Going[] {
  const days = new Map(Array.from({ length: 8 }, (_, i) => [addDays(d.nightKey, -i), i]));
  return events.flatMap((event) => { const ago = days.get(dayKeyOf(event.at)); return ago === undefined || event.source === 'health' ? [] : [{ event, ago }]; })
    .sort((a, b) => a.ago - b.ago || a.event.at.localeCompare(b.event.at)).slice(0, 120);
}
/** Exactly what is sent, and nothing else. No name, no date and no number that says who this is. */
export function parcel(d: Pick<Dream, 'text' | 'feeling' | 'nightmare'>, things: Going[], night?: Pick<Night, 'quality'>) {
  return {
    dream: d.text, feeling: d.feeling, nightmare: d.nightmare, slept: night?.quality,
    items: things.map(({ event: e, ago }) => ({ ago, time: needsWords(e.kind) ? undefined : clock(e.at), what: labelOf(e.kind), note: e.note?.trim() || undefined })),
  };
}

const at = `${Platform.OS === 'web' ? '' : SITE}/api/closer`;
export type Trouble = 'closed' | 'offline' | 'slow' | 'full' | 'long' | 'declined' | 'busy' | 'unfinished';
export const SAYS: Record<Trouble, string> = {
  closed: 'The AI isn’t open yet. Nothing was sent.',
  offline: 'That didn’t get through. Check your connection and try again.',
  slow: 'That’s a lot of dreams at once. Try again in ten minutes.',
  full: 'The AI has read as many dreams as it can today. Try again tomorrow.',
  long: 'This is too long to send. Leave out some of the things from your week, or shorten the dream.',
  declined: 'The AI didn’t want to read this one. That happens with violent or intimate dreams, and it says nothing about you.',
  busy: 'The AI is busy right now. Try again in a few minutes.',
  unfinished: 'The AI didn’t come back with anything usable. Try again.',
};
/** Asks whether the AI is open. Nothing about the person goes along. */
export async function isOpen(): Promise<boolean | undefined> {
  try { const r = await fetch(at); return r.ok ? (await r.json()).open === true : undefined; } catch { return undefined; }
}
/** Sends one dream, once. Only ever called from the button that says so. */
export async function lookCloser(d: Dream, things: Going[], night?: Night): Promise<Reading | Trouble> {
  const stop = new AbortController(); const timer = setTimeout(() => stop.abort(), 110e3);
  try {
    const r = await fetch(at, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(parcel(d, things, night)), signal: stop.signal });
    const b = await r.json().catch(() => undefined);
    if (!r.ok) return typeof b?.error === 'string' && b.error in SAYS ? (b.error as Trouble) : 'unfinished';
    return { thread: b.thread, question: b.question, care: b.care === true, links: b.links.flatMap((l: { item: number; words: string; why: string }) => { const g = things[l.item - 1]; return g ? [{ event: g.event.id, words: l.words, why: l.why }] : []; }) };
  } catch { return stop.signal.aborted ? 'busy' : 'offline'; } finally { clearTimeout(timer); }
}

const flat = (t: string) => t.toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”„]/g, '"');
/** What the AI found, in the same shape as what the app finds by itself. Things that were deleted since are left out. */
export function seenBy(d: Dream, events: DayEvent[]): Link[] {
  const things = new Map(going(d, events).map((g) => [g.event.id, g])); const text = flat(d.text);
  return (d.reading?.links ?? []).flatMap((l): Link[] => {
    const g = things.get(l.event); if (!g) return [];
    const from = text.indexOf(flat(l.words)); const to = from + l.words.length;
    return [{ event: g.event, ago: g.ago, why: 'read', about: `“${l.words}” ${l.why}`, at: from < 0 ? [] : [{ from, to, raw: d.text.slice(from, to) }] }];
  });
}
