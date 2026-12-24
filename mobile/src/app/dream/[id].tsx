import { useState } from 'react';
import { Linking, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Close, Gap, goBack, Screen, T } from '../../ui/kit';
import { ShadowScene } from '../../ui/ShadowScene';
import { C, F } from '../../ui/theme';
import { actions, useStore } from '../../lib/store';
import { dayKeyOf, prettyDay } from '../../lib/time';
import { mentionsCrisis, readDream, symbol } from '../../lib/dreams';

export default function DreamPage() {
  const { id } = useLocalSearchParams<{ id: string }>(); const s = useStore();
  const [w, setW] = useState(346); const [sure, setSure] = useState(false);
  const d = s.dreams.find((x) => x.id === id);
  if (!d) return <Screen><Close label="Back" /><Gap /><T>This dream isn’t here any more.</T></Screen>;
  const day = s.events.filter((e) => dayKeyOf(e.at) === d.nightKey);
  const r = readDream(d, day, s.nights.find((n) => n.key === d.nightKey), s.dreams);
  return (
    <Screen bg={C.belt}>
      <Close color={C.ink} label="Back" /><Gap h={6} />
      <T look="small" color={C.ink}>Night of {prettyDay(d.nightKey)}</T><Gap h={12} />
      <T look="dream" color={C.ink}>{d.text || d.symbols.map((x) => symbol(x)?.label).join(', ')}</T>
      {mentionsCrisis(d.text) ? (
        <View style={{ marginTop: 24, backgroundColor: C.paper, borderRadius: 18, padding: 18, gap: 10 }}>
          <T look="strong" color={C.ink}>If any of this is close to how you feel awake, please talk to someone today.</T>
          <T color={C.ink}>Trained people will listen, day or night. In an emergency, call your local emergency number.</T>
          <Button tone="ink" label="Find a helpline near you" onPress={() => Linking.openURL('https://findahelpline.com')} />
        </View>
      ) : null}
      <Gap h={34} />
      <T look="head" color={C.ink}>The day before it</T><Gap h={12} />
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ borderRadius: 18, overflow: 'hidden' }}><ShadowScene dayKey={d.nightKey} events={day} bedtime={s.bedtime} width={w} height={210} /></View>
      <Gap h={10} />
      <T color={C.ink}>{r.echoes.length ? `${r.echoes.join('. ')}. Does any of it turn up in the dream?` : 'You logged nothing that stands out. What was on your mind that evening?'}</T>
      <Gap h={34} />
      <T look="head" color={C.ink}>Questions to sit with</T><Gap h={8} />
      {r.questions.map((q) => <T key={q} color={C.ink} style={{ fontFamily: F.night, fontSize: 20, lineHeight: 28, marginTop: 10 }}>{q}</T>)}
      {r.recurring.length ? <><Gap h={34} /><T look="head" color={C.ink}>You’ve been here before</T><Gap h={6} />{r.recurring.map((x) => <T key={x.id} color={C.ink}>{symbol(x.id)?.label} in {x.times} of your dreams</T>)}</> : null}
      <Gap h={24} />
      <T look="small" color={C.ink}>No symbol means the same thing for everyone, so we ask instead of telling you what it means.</T>
      <Gap h={28} />
      <Button tone="ink" label="Make a card to share" onPress={() => router.push(`/share?dream=${d.id}`)} />
      <Gap h={14} />
      <Button tone="belt" label={sure ? 'Tap again to delete it for good' : 'Delete this dream'} onPress={() => { if (!sure) return setSure(true); actions.removeDream(d.id); goBack(); }} />
    </Screen>
  );
}
