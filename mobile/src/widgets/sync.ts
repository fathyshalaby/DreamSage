import { Platform } from 'react-native';
import type { State } from '../lib/types';
import { actions, getState } from '../lib/store';
import { clock, dayKeyOf } from '../lib/time';
import { KINDS } from '../lib/kinds';
import type { DayKind } from '../lib/types';
import type { DreamProps, QuickLogProps, ShadowProps } from './types';

interface W<T> { updateSnapshot(p: T): void; updateTimeline(e: { date: Date; props: T }[]): void; getTimeline(): Promise<{ date: Date; props: T }[]> }
interface Widgets { quick: W<QuickLogProps>; dream: W<DreamProps>; coffee: W<ShadowProps> }

/** Widgets are native code: absent in Expo Go and in the browser. */
function load(): Widgets | null {
  if (Platform.OS === 'web') return null;
  try {
    return { quick: require('./QuickLog').default, dream: require('./DreamCatch').default, coffee: require('./CoffeeShadow').default };
  } catch { return null; }
}

export function coffeeLine(s: Pick<State, 'events' | 'bedtime'>, now = new Date()): ShadowProps & { until?: Date } {
  const last = s.events.filter((e) => e.kind === 'coffee' && Date.parse(e.at) <= now.getTime()).sort((a, b) => a.at.localeCompare(b.at)).pop();
  const until = last && new Date(Date.parse(last.at) + KINDS.coffee.shadow * 3.6e6);
  if (!until || until <= now) return { headline: 'Coffee has faded', detail: 'Nothing left over from your last cup' };
  return { headline: `Coffee until ${clock(until)}`, detail: `You had it at ${clock(last!.at)}`, until };
}

export async function syncWidgets() {
  const w = load(); if (!w) return;
  try {
    if (Platform.OS === 'ios') {
      const now = Date.now();
      const current = (await w.quick.getTimeline()).filter((e) => new Date(e.date).getTime() <= now).pop();
      // The id is built from the tap itself, so collecting the same queue twice adds nothing.
      for (const t of current?.props.queue ?? []) actions.logOnce(`w-${t.kind}-${t.at}`, t.kind as DayKind, new Date(t.at), 'widget');
    }
    const s = getState(); const today = dayKeyOf(new Date());
    w.quick.updateSnapshot({ queue: [], today: s.events.filter((e) => dayKeyOf(e.at) === today).length });
    w.dream.updateSnapshot({ prompt: 'What did you dream?' });
    const line = coffeeLine(s); const { until, ...props } = line;
    if (Platform.OS === 'ios' && until) w.coffee.updateTimeline([{ date: new Date(), props }, { date: until, props: { headline: 'Coffee has faded', detail: 'Nothing left over from your last cup' } }]);
    else w.coffee.updateSnapshot(props);
  } catch (e) { console.warn('Widgets not updated', e); }
}
