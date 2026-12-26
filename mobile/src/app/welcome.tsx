import React, { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Column, Gap, On, Page, Screen, T, TextButton, Thing, thud, TimeField, Top } from '../ui/kit';
import { Sheet } from '../ui/Pillow';
import { Bed } from '../ui/Bed';
import { Falling } from '../ui/Falling';
import { Table } from '../ui/Table';
import { useCrumbs } from '../ui/useCrumbs';
import { Wordmark } from '../ui/Wordmark';
import { C, useWide } from '../ui/theme';
import { inline, labelOf, needsWords } from '../lib/kinds';
import { pickBackup } from '../lib/files';
import { keepStorage } from '../lib/install';
import { actions, cameFromSite, useStore } from '../lib/store';
import { atTime, dayKeyOf } from '../lib/time';
import type { DayEvent, DayKind, Lens } from '../lib/types';

const DEMO: [DayKind, string][] = [['coffee', '16:10'], ['fastfood', '19:40'], ['sweet', '21:30']];
const SAY: Partial<Record<DayKind, string>> = {
  coffee: 'Coffee can last nine hours. That cup is coming to bed.',
  fastfood: 'Does a burger do anything to your night? Nobody can tell you yet.',
  sweet: 'Some people blame sweets for bad dreams. You can find out for yourself.',
};
function Bite({ onStart }: { onStart: () => void }) {
  const inset = useSafeAreaInsets(); const wide = useWide(); const k = dayKeyOf(new Date()); const [w, setW] = useState(390); const [events, setEvents] = useState<DayEvent[]>([]); const [last, setLast] = useState<DayKind>(); const [msg, setMsg] = useState('');
  const high = 118; const { root, bed, drops, land, fall, falling } = useCrumbs(k, '23:00', high);
  const bite = (kind: DayKind, t: string, from: { x: number; y: number }) => {
    if (events.some((e) => e.kind === kind)) return; thud();
    const next = [...events, { id: kind, kind, at: atTime(k, t).toISOString(), source: 'example' as const }]; setEvents(next); setLast(kind); fall(next, kind, from);
  };
  return (
    <View ref={root} collapsable={false} style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <On place="table" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}><Column max={1168} style={{ flex: 1, paddingTop: inset.top + 26, paddingHorizontal: 22 }}>
          <Wordmark height={27} color={C.crust} bg={C.plate} crumb={C.toast} />
          <T look="title" style={{ fontSize: wide ? 68 : 42, lineHeight: wide ? 73 : 46, marginTop: 20 }}>What you do by day turns up in your night.</T>
          <View style={{ flex: 1, minHeight: 28 }} />
          <T look="strong">{events.length === DEMO.length ? 'That’s all there is to it.' : events.length ? 'Go on, have another.' : 'Take a bite.'}</T><Gap h={14} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', maxWidth: 560, marginBottom: -7, marginHorizontal: -6 }}>
            {DEMO.map(([kind, t]) => <Pressable key={kind} role="button" aria-label={`Bite: ${labelOf(kind)} at ${t}`} onPress={(e) => bite(kind, t, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })} style={({ pressed }) => ({ alignItems: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] })}>
              <Thing kind={kind} size={wide ? 150 : 108} bites={events.some((e) => e.kind === kind) ? 2 : 0} /></Pressable>)}
          </View>
        </Column></ScrollView>
      </On>
      <On place="bed" style={{ paddingBottom: Math.max(inset.bottom, 18) }}>
        <View ref={bed} collapsable={false} onLayout={(e) => setW(e.nativeEvent.layout.width)}><Bed dayKey={k} events={events} bedtime="23:00" width={w} height={high} falling={falling} /></View>
        <Column max={1168} style={{ paddingHorizontal: 22, paddingTop: 8 }}>
          <View style={wide ? { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 40 } : { gap: 12 }}>
            <View style={{ minHeight: 56, justifyContent: 'center', flexShrink: 1 }}><T look={wide ? 'loud' : 'body'} role={undefined} color={wide ? C.butter : undefined} aria-live="polite">{last ? SAY[last] : 'This is your bed. It starts at eleven tonight.'}</T></View>
            <Button label="Set your own table" onPress={onStart} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: wide ? 'flex-start' : 'space-between', columnGap: 32, marginTop: 6 }}>
            <TextButton label="Load sample week" onPress={() => { actions.loadSampleWeek(); setTimeout(() => router.replace('/'), 0); }} />
            <TextButton label="Load sample month" onPress={() => { actions.loadExample(); setTimeout(() => router.replace('/'), 0); }} />
            <TextButton label="I have a backup" onPress={async () => { try { const j = await pickBackup(); if (j) { actions.restore(j); setTimeout(() => router.replace('/'), 0); } } catch (e) { setMsg(e instanceof Error ? e.message : 'That file couldn’t be read.'); } }} />
          </View>
          {msg ? <T aria-live="polite">{msg}</T> : null}
        </Column>
      </On>
      <Falling drops={drops} onLand={land} />
    </View>
  );
}

export default function Welcome() {
  const s = useStore(); const wide = useWide(); const inset = useSafeAreaInsets(); const { width } = useWindowDimensions(); const [step, setStep] = useState(cameFromSite() ? 2 : 0);
  const back = <TextButton label="Back" onPress={() => setStep(step - 1)} />;
  const finish = () => { keepStorage(); actions.patch({ onboarded: true }); setTimeout(() => router.replace('/'), 0); };
  if (step === 0) return <Bite onStart={() => setStep(1)} />;
  if (step === 1) {
    const half = (lens: Lens, title: string, sub: string, inside: React.ReactNode) => (
      <Pressable role="button" aria-label={title} onPress={() => { thud(); actions.patch({ lens }); setStep(2); }} style={({ pressed }) => ({ flex: 1, minHeight: 300, opacity: pressed ? 0.85 : 1 })}>
        <On place={lens === 'dreams' ? 'bed' : 'table'} style={{ flex: 1, overflow: 'hidden' }}>
          <View style={{ paddingHorizontal: wide ? 56 : 22, paddingTop: lens === 'sharp' || wide ? inset.top + (wide ? 110 : 74) : 34, gap: 8 }}>
            {lens === 'sharp' ? <T style={{ fontSize: 18 }}>What are you after?</T> : wide ? <View style={{ height: 25 }} /> : null}
            <T look="title" aria-level={2} style={wide ? { fontSize: 60, lineHeight: 66 } : undefined}>{title}</T><T style={{ fontSize: 18, lineHeight: 26 }}>{sub}</T>
          </View>
          {inside}
        </On>
      </Pressable>);
    return (
      <Page>
        <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
          {half('sharp', 'Better mornings', 'Find out what leaves you foggy.', <View style={{ position: 'absolute', right: 8, bottom: wide ? -24 : -14 }}><Thing kind="coffee" size={wide ? 400 : 220} bites={1} /></View>)}
          {half('dreams', 'My dreams', 'Catch them, and see what gets into them.', <Sheet height={wide ? 250 : 150} pillow={wide ? 380 : 210} things={['fastfood', 'sweet', 'latemeal']} style={{ position: 'absolute', left: 0, right: 0, bottom: wide ? 60 : 32 }} />)}
        </View>
        <View style={{ position: 'absolute', left: wide ? 56 : 22, top: inset.top + 18 }}>{back}</View>
      </Page>
    );
  }
  if (step === 2) return (
    <Screen>{cameFromSite() ? <Gap h={20} /> : back}<Gap h={18} /><T look="title">What do you suspect?</T><Gap h={8} /><T soft>{s.lens === 'dreams' ? 'Is there something you think stirs up your dreams?' : 'Is there something you think costs you sleep?'} We’ll put it first and tell you when the nights back you up, or don’t.</T><Gap h={26} />
      <Table picked={s.suspect} start={9} only={(k) => !needsWords(k)} onPick={(suspect) => { actions.patch({ suspect }); setTimeout(() => setStep(3), 280); }} /><Gap h={12} />
      {s.suspect && cameFromSite() ? <><Button label={`Go on with ${inline(s.suspect)}`} onPress={() => setStep(3)} /><Gap h={12} /></> : null}
      <Button quiet label="I have no idea yet" onPress={() => { actions.patch({ suspect: undefined }); setStep(3); }} />
    </Screen>
  );
  const [bh, bm, uh, um] = [...s.bedtime.split(':'), ...s.waketime.split(':')].map(Number); const mins = ((uh * 60 + um - bh * 60 - bm + 1440) % 1440) || 1440; const h = Math.floor(mins / 60);
  const long = `${h} ${h === 1 ? 'hour' : 'hours'}${mins % 60 ? ` ${mins % 60} minutes` : ''}`;
  return (
    <Page>
      <Top>{back}</Top>
      <Column style={{ flex: 1, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 26 }}>
        <T look="title">When is your night?</T><Gap h={8} /><T soft>Roughly is fine.</T><Gap h={28} />
        <View style={{ gap: 26 }}><TimeField big label="Bed" value={s.bedtime} onChange={(bedtime) => actions.patch({ bedtime })} /><TimeField big label="Up" value={s.waketime} onChange={(waketime) => actions.patch({ waketime })} /></View>
        <View style={{ flex: 1, minHeight: 30 }} />
        <T look="small" soft style={{ fontSize: 16, lineHeight: 23 }}>There’s no account, and what you enter stays on this device. If turning your voice into text needs outside help, or you want an AI to read a dream, we ask you first. This is for curiosity and habits. It isn’t a medical device and doesn’t diagnose anything.</T>
      </Column>
      <On place="bed">
        {/* The pillow is as wide as the night is long. */}
        <Sheet height={150} pillow={Math.round(Math.min(width * 0.85, (mins / 60) * (width / 19)))} />
        <Column style={{ paddingHorizontal: 22, paddingTop: 18, paddingBottom: Math.max(inset.bottom, 28), gap: 18 }}><T aria-live="polite" style={{ fontSize: 18 }}>{long} in bed. That’s your pillow.</T><Button label="Start" onPress={finish} /></Column>
      </On>
    </Page>
  );
}
