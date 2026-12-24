import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Chip, Close, Gap, Screen, T, Wrap } from '../ui/kit';
import { ShadowScene } from '../ui/ShadowScene';
import { C, F } from '../ui/theme';
import { useStore } from '../lib/store';
import { readDream, symbol } from '../lib/dreams';
import { findPatterns, OUTCOMES } from '../lib/patterns';
import { dayKeyOf } from '../lib/time';
import { shareView } from '../lib/files';

type Card = 'question' | 'you' | 'month' | 'pattern';

export default function Share() {
  const { dream } = useLocalSearchParams<{ dream?: string }>(); const s = useStore(); const ref = useRef<ComponentRef<typeof View>>(null);
  const d = s.dreams.find((x) => x.id === dream); const [card, setCard] = useState<Card>(d ? 'question' : 'pattern'); const [msg, setMsg] = useState('');
  const top = useMemo(() => findPatterns(s, OUTCOMES[s.lens]).find((p) => p.level === 'lead'), [s]);
  const counts = new Map<string, number>(); for (const x of s.dreams) for (const y of x.symbols) counts.set(y, (counts.get(y) ?? 0) + 1);
  const cast = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const key = d?.nightKey ?? dayKeyOf(new Date()); const events = s.events.filter((e) => dayKeyOf(e.at) === key);
  const effect = top && { nightmare: 'nightmares', headache: 'headaches', sharp: 'foggy mornings', quality: 'bad nights', hours: 'short nights' }[top.outcome];
  // The dream itself never goes on a card. Only the question, the symbols or the pattern does.
  const line = card === 'question' && d ? readDream(d, [], undefined, s.dreams).questions[0]
    : card === 'you' ? 'You were in my dream last night.'
    : card === 'month' ? (cast.length ? cast.map(([id]) => symbol(id)!.label).join(', ') : 'No dreams yet')
    : top ? (top.helps ? `I seem to do better with ${top.exposure.label}.` : `My ${effect} have a suspect: ${top.exposure.label}.`) : 'I’m finding out what my days do to my nights.';
  const lead = { question: 'My dream asked me', you: '', month: 'Now showing in my dreams', pattern: '' }[card];
  const sub = { question: '', you: 'Ask me what you were doing.', month: `${s.dreams.length} dreams so far`, pattern: top ? `${top.nWith + top.nWithout} nights of my own data` : '' }[card];
  const options: [Card, string][] = [...(d ? [['question', 'The question'], ['you', 'You were in it']] as [Card, string][] : []), ['month', 'My dream cast'], ['pattern', 'My pattern']];
  return (
    <Screen footer={<Button label="Share" onPress={async () => { try { setMsg((await shareView(ref)) ?? ''); } catch { setMsg('The card couldn’t be made. Try again.'); } }} />}>
      <Close /><Gap h={8} />
      <View ref={ref} collapsable={false} style={{ alignSelf: 'center', width: 300, height: 533, borderRadius: 26, overflow: 'hidden', backgroundColor: C.belt }}>
        <View style={{ flex: 1, padding: 26, justifyContent: 'center' }}>
          {lead ? <T color={C.ink} style={{ marginBottom: 10 }}>{lead}</T> : null}
          <T color={C.ink} adjustsFontSizeToFit numberOfLines={7} style={{ fontFamily: F.nightBold, fontSize: 31, lineHeight: 38 }}>{line}</T>
          {sub ? <T color={C.ink} style={{ marginTop: 14 }}>{sub}</T> : null}
        </View>
        <ShadowScene dayKey={key} events={events} bedtime={s.bedtime} width={300} height={190} />
        <View style={{ backgroundColor: C.ink, paddingVertical: 12, paddingHorizontal: 26 }}><T look="strong">DreamSage</T></View>
      </View>
      <Gap h={18} /><Wrap style={{ justifyContent: 'center' }}>{options.map(([id, l]) => <Chip key={id} label={l} on={card === id} onPress={() => setCard(id)} />)}</Wrap>
      <T look="small" color={C.haze} style={{ textAlign: 'center', marginTop: 14 }}>{msg || 'What you wrote about the dream is never on the card.'}</T>
    </Screen>
  );
}
