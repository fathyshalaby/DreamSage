import { Linking, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Gap, Screen, T } from '../../ui/kit';
import { C, F } from '../../ui/theme';
import { useStore } from '../../lib/store';
import { addDays, dayKeyOf, prettyDay } from '../../lib/time';
import { needsSupport, symbol } from '../../lib/dreams';

export default function Dreams() {
  const s = useStore(); const list = [...s.dreams].sort((a, b) => b.nightKey.localeCompare(a.nightKey) || b.createdAt.localeCompare(a.createdAt));
  const counts = new Map<string, number>(); for (const d of s.dreams) for (const x of d.symbols) counts.set(x, (counts.get(x) ?? 0) + 1);
  const top = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return (
    <Screen>
      <T look="title">Dreams</T><Gap h={18} />
      <Button tone="belt" label="Write down a dream" onPress={() => router.push('/dream/new')} />
      {needsSupport(s.nights, dayKeyOf(new Date()), addDays) ? (
        <View style={{ marginTop: 24, backgroundColor: C.ink, borderRadius: 18, padding: 18, gap: 8 }}>
          <T look="strong">You’ve had a nightmare most weeks lately.</T>
          <T color={C.sky}>That’s worth telling a doctor. There are treatments for frequent nightmares that don’t involve medicine.</T>
          <Pressable role="link" style={{ minHeight: 44, justifyContent: 'center' }} onPress={() => Linking.openURL('https://findahelpline.com')}><T look="strong" color={C.lamp}>Talk to someone now</T></Pressable>
        </View>
      ) : null}
      {top.length ? (
        <><Gap h={30} /><T look="head">What keeps coming back</T><Gap h={10} />
          <T look="dream" color={C.belt}>{top.map(([id, n]) => `${symbol(id)?.label} (${n})`).join(', ')}</T></>
      ) : null}
      <Gap h={30} />
      {list.length === 0 ? <T color={C.sky}>Your first dream goes here. Keep the phone by the bed and write before you get up. Dreams fade fast.</T> : null}
      {list.map((d) => (
        <Pressable key={d.id} role="link" onPress={() => router.push(`/dream/${d.id}`)} style={({ pressed }) => ({ paddingVertical: 15, opacity: pressed ? 0.7 : 1 })}>
          <T look="small" color={d.nightmare ? C.belt : C.haze}>{prettyDay(d.nightKey)}{d.nightmare ? ', a nightmare' : ''}</T>
          <T numberOfLines={3} style={{ fontFamily: F.night, fontSize: 19.5, lineHeight: 28, marginTop: 3 }}>{d.text || d.symbols.map((x) => symbol(x)?.label).join(', ')}</T>
        </Pressable>
      ))}
    </Screen>
  );
}
