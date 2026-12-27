import type { DayEvent, Night } from '../types';
import { dateKey } from '../time';

export interface Span { start: Date; end: Date }
export type HealthEvent = Omit<DayEvent, 'source'>;
export interface HealthResult { events: HealthEvent[]; nights: Pick<Night, 'key' | 'bedAt' | 'wokeAt'>[] }

const H = 3.6e6;
/** Sleep belongs to the evening before it, even when it starts at 5 am. */
export const nightKeyOf = (start: Date) => dateKey(new Date(start.getTime() - 12 * H));

/** Trackers store sleep as many short stages. Join them, then split real nights from naps. */
export function mapSleep(spans: Span[]): HealthResult {
  const sorted = [...spans].filter((s) => s.end > s.start).sort((a, b) => a.start.getTime() - b.start.getTime());
  const blocks: Span[] = [];
  for (const s of sorted) {
    const last = blocks[blocks.length - 1];
    if (last && s.start.getTime() - last.end.getTime() <= 1.5 * H) last.end = new Date(Math.max(last.end.getTime(), s.end.getTime()));
    else blocks.push({ ...s });
  }
  const nights = new Map<string, Span>(); const events: HealthEvent[] = [];
  for (const b of blocks) {
    const hours = (b.end.getTime() - b.start.getTime()) / H; const from = b.start.getHours();
    if (hours >= 3) {
      const key = nightKeyOf(b.start); const old = nights.get(key);
      if (!old || b.end.getTime() - b.start.getTime() > old.end.getTime() - old.start.getTime()) nights.set(key, b);
    } else if (hours >= 0.25 && from >= 10 && from < 20) {
      events.push({ id: `h-nap-${b.start.getTime()}`, kind: 'nap', at: b.start.toISOString() });
    }
  }
  return { events, nights: [...nights].map(([key, s]) => ({ key, bedAt: s.start.toISOString(), wokeAt: s.end.toISOString() })) };
}

export interface Raw { sleep: Span[]; workouts: Date[]; caffeineMg: { at: Date; mg: number }[]; sugarG: { at: Date; g: number }[]; drinks: Date[] }

/** 40 mg is about half a cup of coffee; 20 g of sugar is about a small dessert. Smaller entries are ignored. */
export function mapHealth(r: Raw): HealthResult {
  const out = mapSleep(r.sleep);
  const push = (kind: HealthEvent['kind'], at: Date) => out.events.push({ id: `h-${kind}-${at.getTime()}`, kind, at: at.toISOString() });
  r.workouts.forEach((d) => push('workout', d));
  r.caffeineMg.filter((c) => c.mg >= 40).forEach((c) => push('coffee', c.at));
  r.sugarG.filter((s) => s.g >= 20).forEach((s) => push('sweet', s.at));
  r.drinks.forEach((d) => push('alcohol', d));
  return out;
}
