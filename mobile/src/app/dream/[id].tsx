import { useState } from 'react';
import { Linking, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Close, Column, Field, Gap, goBack, Napkin, On, Page, Screen, T, TextButton, Thing } from '../../ui/kit';
import { useWide } from '../../ui/theme';
import { labelOf } from '../../lib/kinds';
import { actions, useStore } from '../../lib/store';
import { shortDay } from '../../lib/time';
import { mentionsCrisis, readDream, symbol, whatGetsIn } from '../../lib/dreams';
import { FEELINGS } from './about';

export default function DreamPage() {
  const { id } = useLocalSearchParams<{ id: string }>(); const s = useStore(); const d = s.dreams.find((x) => x.id === id);
  const inset = useSafeAreaInsets(); const wide = useWide(); const [i, setI] = useState(0); const [sure, setSure] = useState(false);
  if (!d) return <Screen place="bed"><Close label="Back" /><Gap /><T>This dream isn’t here any more.</T></Screen>;
  const { questions, recurring } = readDream(d, s.dreams); const q = questions[i % questions.length]; const answers = d.answers ?? [];
  const write = (a: string) => actions.updateDream(d.id, { answers: [...answers.filter((x) => x.q !== q), ...(a ? [{ q, a }] : [])] });
  const crumbs = s.events.filter((e) => d.crumbs?.includes(e.id)); const others = answers.filter((x) => x.q !== q);
  const about = [FEELINGS.find(([f]) => f === d.feeling)?.[1], d.nightmare && 'Nightmare', d.lucid && 'Knew I was dreaming'].filter(Boolean).join(', ');
  const times = new Map(whatGetsIn(s.dreams, s.events).map((x) => [x.kind, x.times]));
  const dream = (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Close label="Back" /><View style={{ flexDirection: 'row', gap: 22 }}><TextButton label="Edit" onPress={() => router.push(`/dream/new?id=${d.id}`)} /><TextButton label="Share" name="Share a card" onPress={() => router.push(`/share?dream=${d.id}`)} /></View></View>
      <Gap h={8} /><T soft>Night of {shortDay(d.nightKey)}{about ? `. ${about}` : ''}</T><Gap h={8} />
      <T look="dream" role="heading" aria-level={1} style={{ fontSize: wide ? 36 : 27, lineHeight: wide ? 50 : 38 }}>{d.text || d.symbols.map((x) => symbol(x)?.label).join(', ')}</T>
      {mentionsCrisis(d.text) ? (
        <Napkin style={{ marginTop: 22 }}>
          <T look="strong">If any of this is close to how you feel awake, please talk to someone today.</T><Gap h={8} />
          <T>Trained people will listen, day or night. In an emergency, call your local emergency number.</T><Gap h={14} />
          <Button label="Find a helpline near you" onPress={() => Linking.openURL('https://findahelpline.com')} />
        </Napkin>
      ) : null}
      <Gap h={22} />
      {crumbs.map((e) => { const n = times.get(e.kind) ?? 1; return <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 }}><Thing kind={e.kind} size={58} bites={2} /><View style={{ flex: 1 }}><T>{e.note ?? labelOf(e.kind)}</T>{n > 1 ? <T look="small" soft>{e.note ? `${labelOf(e.kind)}, in` : 'In'} {n} of your dreams</T> : null}</View></View>; })}
      <TextButton label={crumbs.length || about ? 'Change what was in it' : 'Were there crumbs from your day in it?'} name="Change how it felt and what was in it" onPress={() => router.push(`/dream/about?id=${d.id}&edit=1`)} />
      {recurring.length ? <T soft style={{ marginTop: 8 }}>You’ve been here before: {recurring.map((x) => `${symbol(x.id)?.label.toLowerCase()} in ${x.times} dreams`).join(', ')}.</T> : null}
    </>
  );
  const question = (
    <>
      <T look="title" aria-level={2} aria-live="polite" style={wide ? { fontSize: 44, lineHeight: 49 } : { fontSize: 32, lineHeight: 36 }}>{q}</T><Gap h={18} />
      <Field key={q} multiline defaultValue={answers.find((x) => x.q === q)?.a ?? ''} onChangeText={write} aria-label={q} textAlignVertical="top" placeholder="Write as much or as little as you like" style={{ minHeight: 128, borderRadius: 4 }} />
      {questions.length > 1 ? <TextButton label="Ask me something else" onPress={() => setI(i + 1)} /> : <Gap h={12} />}
      <T look="small" soft style={{ marginTop: 6 }}>We ask instead of telling you what it means, because no symbol means the same thing to everyone.</T>
      {others.map((x) => <View key={x.q} style={{ marginTop: 22 }}><T soft>{x.q}</T><T style={{ marginTop: 4 }}>{x.a}</T></View>)}
      <Gap h={30} />
      {sure ? <View style={{ gap: 10 }}><T look="strong">Delete this dream for good?</T><Button danger label="Delete it" onPress={() => { actions.removeDream(d.id); goBack(); }} /><Button quiet label="Keep it" onPress={() => setSure(false)} /></View> : <TextButton label="Delete this dream" onPress={() => setSure(true)} />}
    </>
  );
  const pad = { paddingTop: inset.top + 18, paddingHorizontal: wide ? 56 : 22, paddingBottom: 26 };
  return (
    <Page place="bed">
      <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
        <View style={{ flexGrow: 1, flexBasis: wide ? 0 : 'auto', ...pad }}><Column max={680}>{dream}</Column></View>
        <On place="butter" style={{ flexGrow: wide ? 1 : 0, flexBasis: wide ? 0 : 'auto', ...pad, paddingTop: wide ? 76 : 28, paddingBottom: Math.max(inset.bottom, 30) }}><Column max={620}>{question}</Column></On>
      </View>
    </Page>
  );
}
