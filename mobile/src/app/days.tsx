import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Close, Crumb, Gap, Screen, Slice, T, TextButton } from '../ui/kit';
import { C } from '../ui/theme';
import { useStore } from '../lib/store';
import { addDays, dayKeyOf, prettyDay } from '../lib/time';

/** Weeks as rows. Each day shows the slice that was left the next morning and whether there was a nightmare. */
export default function Days() {
  const s = useStore(); const [weeks, setWeeks] = useState(5); const today = dayKeyOf(new Date());
  const [y, m, d] = today.split('-').map(Number); const dow = (new Date(y, m - 1, d, 12).getDay() + 6) % 7; const monday = addDays(today, -dow);
  const nights = new Map(s.nights.map((n) => [n.key, n])); const had = new Set(s.events.map((e) => dayKeyOf(e.at)));
  const name = (i: number) => new Date(2024, 0, 1 + i, 12).toLocaleDateString(undefined, { weekday: 'short' });
  const month = (k: string) => { const [a, b] = k.split('-').map(Number); return new Date(a, b - 1, 15).toLocaleDateString(undefined, { month: 'long' }); };
  return (
    <Screen max={720}>
      <Close label="Back" /><Gap h={6} /><T look="title">Your days</T><Gap h={6} />
      <T soft>Each slice shows how you slept that night. Tap a day to look at it, add to it or fix it.</T><Gap h={22} />
      <View aria-hidden style={{ flexDirection: 'row' }}>{Array.from({ length: 7 }, (_, i) => <T key={i} look="small" soft style={{ flex: 1, textAlign: 'center' }}>{name(i)}</T>)}</View>
      {Array.from({ length: weeks }, (_, w) => addDays(monday, -7 * w)).map((start, w) => { const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)); const named = w === 0 ? month(today) : month(days[3]); const before = w === 0 ? '' : w === 1 ? month(today) : month(addDays(days[3], 7)); return (
        <View key={start}>
          {named !== before ? <T look="loud" style={{ marginTop: w ? 20 : 14, marginBottom: 4 }}>{named}</T> : null}
          <View style={{ flexDirection: 'row' }}>
            {days.map((k) => { const n = nights.get(k); const future = k > today; const q = n?.quality; return (
              <Pressable key={k} role="link" disabled={future} aria-label={`${prettyDay(k)}${q ? `, slept ${q} of 5` : had.has(k) ? ', no morning answer' : ', empty'}${n?.nightmare ? ', nightmare' : ''}`} onPress={() => (k === today ? router.navigate('/') : router.push(`/day/${k}`))}
                style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingVertical: 7, opacity: future ? 0.3 : pressed ? 0.6 : 1 })}>
                <T look="small" style={k === today ? { fontFamily: 'AtkinsonHyperlegibleNext_700Bold', textDecorationLine: 'underline' } : undefined}>{Number(k.slice(8))}</T>
                <View style={{ height: 40, justifyContent: 'center' }}>{q ? <Slice left={q} size={36} /> : had.has(k) ? <Crumb n={3} size={9} color={C.crust} /> : null}</View>
                <View style={{ height: 11 }}>{n?.nightmare ? <Crumb n={1} size={11} color={C.jam} /> : null}</View>
              </Pressable>); })}
          </View>
        </View>); })}
      <Gap h={14} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Crumb n={1} size={12} color={C.jam} /><T look="small">Nightmare</T><View style={{ width: 12 }} /><Crumb n={3} size={9} color={C.crust} /><T look="small">Logged, no morning answer</T></View>
      <Gap h={10} /><TextButton label="Show earlier weeks" onPress={() => setWeeks(weeks + 6)} />
    </Screen>
  );
}
