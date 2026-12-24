import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Column, Crumb, Gap, goBack, Halves, Page, Slice, Slices, T, TextButton, Thing, thud, TimeField, Top } from '../ui/kit';
import { Sheet } from '../ui/Pillow';
import { Bed } from '../ui/Bed';
import { CameFrom } from '../ui/Reading';
import { DayList } from '../ui/DayList';
import { Nights } from '../ui/Nights';
import { Table } from '../ui/Table';
import { C, useWide } from '../ui/theme';
import { connect } from '../lib/connect';
import { SHARP, SLEPT } from '../lib/kinds';
import { actions, getState, useStore } from '../lib/store';
import { MIN_TOTAL, usableNights } from '../lib/patterns';
import { addDays, atTime, clock, dayKeyOf, nightOf, shortDay, weekday } from '../lib/time';
import type { Lens, Night } from '../lib/types';

type Step = 'quality' | 'sharp' | 'headache' | 'recalled' | 'nightmare' | 'yesterday' | 'done';
const ORDER: Record<Lens, Step[]> = {
  sharp: ['quality', 'sharp', 'headache', 'recalled', 'nightmare', 'yesterday', 'done'],
  dreams: ['recalled', 'nightmare', 'quality', 'sharp', 'headache', 'yesterday', 'done'],
};
const skip = (step: Step, n?: Night) => step === 'nightmare' && n?.recalled !== true;

/** One question at a time. Every answer is kept the moment it is given, so leaving halfway loses nothing. */
export default function CheckIn() {
  const wide = useWide(); const p = useLocalSearchParams<{ night?: string; edit?: string }>(); const s = useStore();
  const [key] = useState(() => (p.night && /^\d{4}-\d\d-\d\d$/.test(p.night) ? p.night : nightOf(new Date()))); const n = s.nights.find((x) => x.key === key);
  const order = ORDER[s.lens]; const last = key === nightOf(new Date());
  const [step, setStep] = useState<Step>(() => {
    if (p.edit) return order[0];
    const st = getState(); const m = st.nights.find((x) => x.key === key);
    return order.find((q) => q === 'done' || (q === 'yesterday' ? !st.closedDays.includes(key) : !skip(q, m) && m?.[q] === undefined)) ?? 'done';
  });
  const move = (by: 1 | -1, from = step) => {
    const m = getState().nights.find((x) => x.key === key); let i = order.indexOf(from) + by;
    while (order[i] && skip(order[i], m)) i += by;
    if (order[i]) setStep(order[i]); else goBack();
  };
  const answer = (patch: Partial<Night>) => { actions.saveNight(key, patch); const from = step; setTimeout(() => move(1, from), 260); };
  const asked = order.filter((q) => q !== 'done' && !skip(q, n)); const at = asked.indexOf(step);
  const day = s.events.filter((e) => dayKeyOf(e.at) === key);
  const line = (label: string, on: boolean, color: string, press: () => void, end?: boolean) => (
    <Pressable role="button" onPress={() => { thud(); press(); }} style={({ pressed }) => ({ flex: 1, minHeight: 104, maxHeight: 150, justifyContent: 'center', borderBottomWidth: end ? 0 : 3, borderColor: C.milk, opacity: pressed ? 0.6 : 1 })}>
      <Column max={wide ? 1168 : 620} style={{ paddingHorizontal: 22 }}><T look="loud" role="presentation" color={color} style={{ fontSize: 30, lineHeight: 36, textDecorationLine: on ? 'underline' : 'none' }}>{label}</T></Column>
    </Pressable>);

  const body: Record<Exclude<Step, 'done'>, [string, React.ReactNode]> = {
    quality: ['How did you sleep?', <Slices key="q" label="How did you sleep" words={SLEPT} value={n?.quality} onChange={(quality) => answer({ quality })} />],
    sharp: [last ? 'How’s your head right now?' : 'How was your head that morning?', <Slices key="s" label="How is your head" words={SHARP} value={n?.sharp} onChange={(sharp) => answer({ sharp })} />],
    headache: ['Any headache?', <Halves key="h" label="Any headache" value={n?.headache} onChange={(headache) => answer({ headache })} />],
    recalled: [last ? 'Did you dream?' : 'Do you remember a dream from that night?', (
      <View key="r" style={{ flex: 1 }}>
        <Sheet height={wide ? 170 : 130} pillow={wide ? 360 : 190} style={{ marginTop: 'auto' }} />
        {line('Yes, let me tell you', false, C.butter, () => { actions.saveNight(key, { recalled: true }); move(1, 'nightmare'); router.push(`/dream/new?night=${key}&then=back`); })}
        {line('Yes, but no time', n?.recalled === true, C.milk, () => answer({ recalled: true }))}
        {line('Nothing left of it', n?.recalled === false, C.milk, () => answer({ recalled: false, nightmare: false }), true)}
      </View>)],
    nightmare: ['Was it a nightmare?', <Halves key="n" label="Was it a nightmare" value={n?.nightmare} onChange={(nightmare) => answer({ nightmare })} />],
    yesterday: [last ? 'And yesterday?' : `And ${weekday(key)} itself?`, (
      <Column key="y" style={{ paddingHorizontal: 22, paddingBottom: 44 }}>
        {day.length ? <><T soft>This is what’s on the table. Is anything missing?</T><Gap h={10} /><DayList events={day} /></> : <T soft>Nothing was logged. Add what you remember, or say there was nothing.</T>}
        <Gap h={16} /><Button label={day.length ? 'That’s everything' : 'There was nothing'} onPress={() => { actions.setClosed(key, true); move(1); }} />
        <Gap h={10} /><Button quiet label={day.length ? 'Say what’s missing' : 'Say what it was like'} onPress={() => router.push(`/tell?day=${key}`)} />
        <Gap h={34} /><T look="loud">Or tap what you forgot</T><Gap h={16} /><Table onPick={(k) => router.push(`/log?day=${key}&kind=${encodeURIComponent(k)}`)} />
        <TextButton label="I can’t remember" onPress={() => move(1)} />
      </Column>)],
  };
  if (step === 'done') return <Done night={n} nightKey={key} />;
  const [title, content] = body[step];
  const bed = step === 'recalled'; const max = wide ? 1168 : 620;
  return (
    <Page place={bed ? 'bed' : 'table'}>
      <Top max={max}>
        <TextButton label={at > 0 ? 'Back' : 'Not now'} onPress={() => (at > 0 ? move(-1) : goBack())} />
        <View role="img" aria-label={`Question ${at + 1} of ${asked.length}`} style={{ flexDirection: 'row', gap: 7 }}>{asked.map((q, i) => <Crumb key={q} n={i} size={13} color={i <= at ? (bed ? C.milk : C.crust) : bed ? '#7A5647' : '#94B4D2'} />)}</View>
      </Top>
      <Column max={max} style={{ paddingHorizontal: 22, paddingTop: 8, paddingBottom: 18 }}>
        {last ? null : <T soft style={{ marginBottom: 4 }}>Night of {shortDay(key)}</T>}
        <T look="title" aria-live="polite" style={wide ? { fontSize: 56, lineHeight: 62 } : undefined}>{title}</T>
      </Column>
      {content}
    </Page>
  );
}

function Done({ night, nightKey }: { night?: Night; nightKey: string }) {
  const s = useStore(); const inset = useSafeAreaInsets(); const [w, setW] = useState(340); const have = Math.min(MIN_TOTAL, usableNights(s)); const left = MIN_TOTAL - have;
  const day = s.events.filter((e) => dayKeyOf(e.at) === nightKey);
  const [open, setOpen] = useState(false);
  const [bed, setBed] = useState(night?.bedAt ? clock(night.bedAt) : s.bedtime); const [woke, setWoke] = useState(night?.wokeAt ? clock(night.wokeAt) : s.waketime);
  const saveTimes = () => { const a = atTime(nightKey, bed); let b = atTime(addDays(nightKey, 1), woke); if (b <= a) b = new Date(b.getTime() + 864e5); actions.saveNight(nightKey, { bedAt: a.toISOString(), wokeAt: b.toISOString() }); setOpen(false); };
  // Only looks back a few days: nobody remembers a morning from last week.
  const missed = [1, 2, 3].map((i) => addDays(nightOf(new Date()), -i)).find((k) => s.nights.find((n) => n.key === k)?.quality === undefined && s.events.some((e) => dayKeyOf(e.at) === k));
  const things = [...new Map([...day].sort((a, b) => a.at.localeCompare(b.at)).map((e) => [e.kind, e])).values()].sort((a, b) => a.at.localeCompare(b.at)).slice(-4);
  const dream = s.dreams.filter((d) => d.nightKey === nightKey).pop(); const links = dream ? connect(dream, s.events).filter((l) => dream.crumbs?.includes(l.event.id)).slice(0, 2) : [];
  const q = night?.quality; const how = ['awfully', 'badly', 'okay', 'well', 'great'][(q ?? 3) - 1];
  return (
    <Page place="bed">
      <Column max={680} style={{ flex: 1, paddingTop: inset.top + 34, paddingHorizontal: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>{q ? <Slice left={q} size={140} /> : null}<T look="title" style={{ flex: 1 }}>{q ? `You slept ${how}.` : 'That was your night.'}</T></View><Gap h={18} />
        <T style={{ fontSize: 18, lineHeight: 26 }}>{things.length ? `Here’s what you took to bed. One night can’t tell you ${(q ?? 3) > 3 ? 'whether any of it helped' : 'which of these did it, if any'}.` : 'You took nothing to bed that we know of.'}</T>
        {dream ? <View style={{ marginTop: 22 }}>{links.length ? <><T look="loud">And it got into your dream.</T><Gap h={14} />{links.map((l) => <CameFrom key={l.event.id} event={l.event} link={l} night={nightKey} feeling={dream.feeling} size={56} />)}</> : null}<TextButton label="See your dream next to your day" onPress={() => router.push(`/dream/${dream.id}`)} /></View> : null}
        <View style={{ flex: 1, minHeight: 26 }} />
        <View style={{ flexDirection: 'row', gap: 16, paddingRight: 60 }}>{things.map((e) => <View key={e.id} style={{ alignItems: 'center' }}><Thing kind={e.kind} size={66} bites={1} /><T look="small" soft style={{ marginTop: 4 }}>{clock(e.at)}</T></View>)}</View>
      </Column>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)}><Bed dayKey={nightKey} events={day} bedtime={s.bedtime} width={w} height={124} /></View>
      <Column max={680} style={{ paddingHorizontal: 22, paddingTop: 16, paddingBottom: Math.max(inset.bottom, 26), gap: 14 }}>
        {left > 0 ? <><T look="loud" color={C.butter}>{have === 1 ? 'One night' : `${have} nights`} in. {left} to go.</T><Nights colors={Array(have).fill(C.butter)} of={MIN_TOTAL} label={`${have} of ${MIN_TOTAL} nights`} /></>
          : <Pressable role="link" onPress={() => router.replace('/patterns')}><T look="loud" color={C.butter} style={{ textDecorationLine: 'underline' }}>You have enough nights to compare.</T></Pressable>}
        <View>
          {open ? <View style={{ gap: 12 }}><TimeField label="Fell asleep" value={bed} onChange={setBed} /><TimeField label="Woke up" value={woke} onChange={setWoke} /><Button quiet label="Save times" onPress={saveTimes} /></View>
            : <TextButton label={night?.bedAt && night.wokeAt ? `Slept ${clock(night.bedAt)} to ${clock(night.wokeAt)}. Change` : 'Add sleep times'} onPress={() => setOpen(true)} />}
          {missed ? <TextButton label={`Fill in the morning after ${weekday(missed)}`} onPress={() => router.replace(`/checkin?night=${missed}`)} /> : null}
        </View>
        <Button label="Done" onPress={() => (router.canGoBack() ? router.dismissTo('/') : router.replace('/'))} />
      </Column>
    </Page>
  );
}
