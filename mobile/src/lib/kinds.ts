import type { BuiltinKind, DayKind, OwnKind } from './types';

/**
 * Only coffee gets a trail of crumbs, because only coffee's staying power has been measured: pooled trials put
 * one coffee at 8.8 hours before bed (doi.org/10.1016/j.smrv.2023.101764), though a later trial found nothing at
 * 4 hours for 100 mg (doi.org/10.1093/sleep/zsae230).
 */
export const COFFEE_HOURS = 9;
export const KINDS: Record<BuiltinKind, { label: string }> = {
  coffee: { label: 'Coffee' }, sweet: { label: 'Sweets' }, fastfood: { label: 'Fast food' }, latemeal: { label: 'Late meal' },
  alcohol: { label: 'Alcohol' }, workout: { label: 'Workout' }, stress: { label: 'Stress' }, mind: { label: 'On my mind' },
  screens: { label: 'Phone in bed' }, dairy: { label: 'Cheese or milk' }, nap: { label: 'Nap' }, calm: { label: 'Wind-down' }, did: { label: 'Something I did' },
  meeting: { label: 'Meetings' }, lateevent: { label: 'Late evening event' },
};
export const KIND_ORDER = Object.keys(KINDS) as BuiltinKind[];

export const isOwn = (k: DayKind): k is OwnKind => k.startsWith('own:');
export const labelOf = (k: DayKind): string => (isOwn(k) ? k.slice(4) : KINDS[k]?.label ?? k);
/** The name inside a sentence. What people typed themselves keeps its capitals. */
export const inline = (k: DayKind) => (isOwn(k) ? k.slice(4) : labelOf(k).toLowerCase());
/** These say nothing without a few words. They are for dreams, and stay out of the statistics. */
export const needsWords = (k?: DayKind) => k === 'mind' || k === 'did';
export const artOf = (k: DayKind) => (isOwn(k) || k === 'meeting' || k === 'lateevent' ? 'own' : k);
export const makeOwn = (name: string): OwnKind | undefined => { const n = name.trim().replace(/\s+/g, ' ').slice(0, 24); return n ? `own:${n}` : undefined; };
export const isKind = (k: unknown): k is DayKind => typeof k === 'string' && (k in KINDS || (k.startsWith('own:') && k.length > 4));

/** What goes on the table first: their suspect, then what they log most, then the usual order. */
export function tableOrder(events: { kind: DayKind }[], own: OwnKind[], suspect?: DayKind): DayKind[] {
  const n = new Map<DayKind, number>(); for (const e of events) n.set(e.kind, (n.get(e.kind) ?? 0) + 1);
  const all: DayKind[] = [...KIND_ORDER, ...own]; const base = (k: DayKind) => all.indexOf(k);
  // Moves things only once there is a real habit to go by, so the table doesn't reshuffle in the first days.
  const often = (k: DayKind) => { const c = n.get(k) ?? 0; return c >= 5 ? c : 0; };
  return all.sort((a, b) => Number(b === suspect) - Number(a === suspect) || often(b) - often(a) || base(a) - base(b));
}

/** Five answers, from crumbs to a whole slice. */
export type Five = [string, string, string, string, string];
export const SLEPT: Five = ['Awful', 'Badly', 'Okay', 'Well', 'Great'];
export const SHARP: Five = ['Fog', 'Slow', 'Okay', 'Clear', 'Sharp'];
