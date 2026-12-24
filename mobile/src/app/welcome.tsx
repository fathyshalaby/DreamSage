import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Gap, Screen, T, TimeField, tap } from '../ui/kit';
import { ShadowScene } from '../ui/ShadowScene';
import { C } from '../ui/theme';
import { actions, useStore } from '../lib/store';
import { atTime, dayKeyOf } from '../lib/time';
import type { DayEvent, Lens } from '../lib/types';

const REASONS: [Lens, string, string][] = [
  ['dreams', 'I want to understand my dreams', 'We’ll ask about dreams first.'],
  ['sharp', 'I want to sleep well and be sharp', 'We’ll ask about your mornings first.'],
];

export default function Welcome() {
  const [w, setW] = useState(390); const [step, setStep] = useState(0); const [lens, setLens] = useState<Lens>(); const s = useStore(); const i = useSafeAreaInsets();
  const k = dayKeyOf(new Date());
  const demo: DayEvent[] = ([['coffee', '16:30'], ['fastfood', '19:40'], ['sweet', '21:30']] as const).map(([kind, t]) => ({ id: kind, kind, at: atTime(k, t).toISOString(), source: 'example' }));
  const finish = (to: '/' | '/dream/new') => { actions.patch({ onboarded: true, lens: lens! }); setTimeout(() => router.replace(to), 0); };
  if (step === 0) return (
    <Screen pad={false} footer={<View style={{ gap: 10 }}><Button label="Start" onPress={() => setStep(1)} /><Button tone="quiet" label="Look around with example data" onPress={() => { actions.loadExample(); setTimeout(() => router.replace('/'), 0); }} /></View>}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)}><ShadowScene dayKey={k} events={demo} bedtime="23:00" width={w} height={360 + i.top} top={i.top + 60} /></View>
      <View style={{ padding: 22, paddingTop: 28 }}>
        <T look="title" style={{ fontSize: 38, lineHeight: 41 }}>Your days cast shadows into your nights.</T><Gap h={14} />
        <T color={C.sky}>Tap what you eat, drink and do. Say how you slept and what you dreamt. DreamSage shows you which shadows are yours.</T>
      </View>
    </Screen>
  );
  return (
    <Screen footer={<View style={{ gap: 10 }}>
      <Button disabled={!lens} tone={lens === 'dreams' ? 'belt' : 'lamp'} label={!lens ? 'Choose one' : lens === 'dreams' ? 'Write down a dream' : 'Go to today'} onPress={() => finish(lens === 'dreams' ? '/dream/new' : '/')} />
      {lens === 'dreams' ? <Button tone="quiet" label="I can’t remember one right now" onPress={() => finish('/')} /> : null}
    </View>}>
      <T look="title">What brings you here?</T><Gap h={22} />
      <View role="radiogroup" style={{ gap: 12 }}>
        {REASONS.map(([id, title, sub]) => { const on = lens === id; return (
          <Pressable key={id} role="radio" aria-checked={on} onPress={() => { tap(); setLens(id); }} style={{ borderRadius: 22, padding: 20, backgroundColor: on ? (id === 'dreams' ? C.belt : C.lamp) : C.slate }}>
            <T look={id === 'dreams' ? 'dream' : 'head'} color={on ? C.ink : C.paper}>{title}</T><T look="small" color={on ? C.ink : C.sky} style={{ marginTop: 4 }}>{sub}</T>
          </Pressable>); })}
      </View>
      <Gap h={34} /><TimeField label="Usual bedtime" value={s.bedtime} onChange={(bedtime) => actions.patch({ bedtime })} />
      <Gap h={30} /><T look="small" color={C.haze}>Everything you write stays on this phone. There’s no account. DreamSage is for reflection and habits; it isn’t a medical device and doesn’t diagnose anything.</T>
    </Screen>
  );
}
