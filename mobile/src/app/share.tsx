import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, Close, Column, Gap, On, Page, Screen, T, Thing, Top, Wrap } from '../ui/kit';
import { Sheet } from '../ui/Pillow';
import { Wordmark } from '../ui/Wordmark';
import { C, F } from '../ui/theme';
import type { Card } from '../lib/card';
import { useStore } from '../lib/store';
import { readDream, symbol, whatGetsIn } from '../lib/dreams';
import { findPatterns, OUTCOMES } from '../lib/patterns';
import { shareCard } from '../lib/files';
import type { DayKind } from '../lib/types';

type Id = 'question' | 'you' | 'cast' | 'inside' | 'pattern';
const plural = (k: DayKind) => ({ mind: 'Whatever’s on my mind', stress: 'Stress', sweet: 'Sweets', coffee: 'Coffee', screens: 'My phone', fastfood: 'Fast food', latemeal: 'Late dinners', alcohol: 'Drinks', workout: 'Workouts', nap: 'Naps', dairy: 'Cheese', calm: 'My wind-down' } as Record<string, string>)[k] ?? k.slice(4);

/** The dream itself never goes on a card. Only the question, the count or the pattern does. */
export default function Share() {
  const inset = useSafeAreaInsets(); const { dream } = useLocalSearchParams<{ dream?: string }>(); const s = useStore(); const ref = useRef<ComponentRef<typeof View>>(null); const [msg, setMsg] = useState('');
  const d = s.dreams.find((x) => x.id === dream); const lead = useMemo(() => findPatterns(s, OUTCOMES[s.lens]).find((p) => p.level === 'lead'), [s]);
  const inside = whatGetsIn(s.dreams, s.events)[0]; const counts = new Map<string, number>(); for (const x of s.dreams) for (const y of x.symbols) counts.set(y, (counts.get(y) ?? 0) + 1); const cast = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const had = d ? [...new Set(s.events.filter((e) => d.crumbs?.includes(e.id)).map((e) => e.kind))].slice(0, 3) : [];
  const effect = lead && { nightmare: 'nightmares', headache: 'headaches', sharp: 'foggy mornings', quality: 'bad nights', hours: 'short nights' }[lead.outcome];
  const cards: Partial<Record<Id, [string, Card]>> = {
    ...(d ? { question: ['The question', { place: 'bed', lead: 'My dream left me with this', line: readDream(d, s.dreams).questions[0], sub: '', things: had }], you: ['They were in it', { place: 'bed', lead: '', line: 'You were in my dream last night. Ask me what you were doing.', sub: '', things: [] }] } as Partial<Record<Id, [string, Card]>> : {}),
    ...(inside && inside.times > 1 ? { inside: ['What gets in', { place: 'bed', lead: '', line: `${plural(inside.kind)} got into ${inside.times} of my dreams.`, sub: `${s.dreams.length} dreams`, things: [inside.kind] }] } as Partial<Record<Id, [string, Card]>> : {}),
    ...(cast.length > 1 ? { cast: ['What comes back', { place: 'bed', lead: 'Keeps turning up in my dreams', line: `${cast.map(([id]) => symbol(id)!.label).join('. ')}.`, sub: '', things: [] }] } as Partial<Record<Id, [string, Card]>> : {}),
    ...(lead ? { pattern: ['My pattern', { place: 'table', lead: '', line: lead.helps ? `I seem to do better with ${lead.exposure.label}.` : `My ${effect} have a suspect.`, sub: `${lead.nWith + lead.nWithout} nights`, things: [lead.exposure.kind] }] } as Partial<Record<Id, [string, Card]>> : {}),
  };
  const ids = Object.keys(cards) as Id[]; const [pick, setPick] = useState<Id>(d ? 'question' : 'pattern'); const id = cards[pick] ? pick : ids[0]; const c = id && cards[id]?.[1];
  if (!c) return <Screen><Close /><Gap /><T>There’s nothing to share yet. Cards appear once you’ve written a dream or found a pattern.</T></Screen>;
  const one = c.things.length === 1 && c.line.length <= 40; const type = c.line.length > 60 ? 27 : c.line.length > 40 ? 31 : 36;
  return (
    <Page place="butter">
      <Top><Close /></Top>
      <Column style={{ flex: 1, paddingHorizontal: 22, paddingBottom: Math.max(inset.bottom, 28) }}>
        <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 18 }}>
          <View ref={ref} collapsable={false} style={{ alignSelf: 'center', width: 300, height: 533, overflow: 'hidden' }}>
            <On place={c.place} style={{ flex: 1, padding: 24, paddingBottom: 0, justifyContent: 'space-between', overflow: 'hidden' }}>
              <View>{c.lead ? <T style={{ fontSize: 15, lineHeight: 20, marginBottom: 8 }}>{c.lead}</T> : null}<T maxFontSizeMultiplier={1} style={{ fontFamily: F.loud, fontSize: type, lineHeight: Math.round(type * 1.08), letterSpacing: -0.4 }}>{c.line}</T></View>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginRight: -14, marginBottom: one ? -13 : -5 }}>{c.things.map((k) => <Thing key={k} kind={k} size={one ? 210 : 92} bites={one ? 3 : 2} />)}</View>
            </On>
            <Sheet height={c.things.length ? 60 : 150} pillow={c.things.length ? 54 : 200} things={c.things} />
            <View style={{ backgroundColor: C.crust, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><Wordmark height={19} color={C.butter} bg={C.crust} /><T color={C.milk} maxFontSizeMultiplier={1} style={{ fontSize: 14, lineHeight: 19 }}>{c.sub}</T></View>
          </View>
        </View>
        {ids.length > 1 ? <Wrap style={{ justifyContent: 'center' }}>{ids.map((k) => <Chip key={k} radio label={cards[k]![0]} on={k === id} onPress={() => { setPick(k); setMsg(''); }} />)}</Wrap> : null}
        <T aria-live="polite" style={{ textAlign: 'center', marginVertical: 14, fontSize: 16 }}>{msg || 'Your dreams never go on a card.'}</T>
        <Button label="Share this card" onPress={async () => { try { setMsg(await shareCard(ref, c)); } catch { setMsg('The card couldn’t be made. Try again.'); } }} />
      </Column>
    </Page>
  );
}
