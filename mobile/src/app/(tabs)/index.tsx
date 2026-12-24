import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, Gap, Napkin, On, Scale, T, TextButton, Wrap } from '../../ui/kit';
import { Bed, coffeeInBed } from '../../ui/Bed';
import { DayList } from '../../ui/DayList';
import { Falling } from '../../ui/Falling';
import { SayIt } from '../../ui/Talk';
import { Table } from '../../ui/Table';
import { useCrumbs } from '../../ui/useCrumbs';
import { C, useWide } from '../../ui/theme';
import { inline, labelOf, needsWords, SLEPT } from '../../lib/kinds';
import { exposureById } from '../../lib/patterns';
import { actions, getState, useStore } from '../../lib/store';
import { clock, dayKeyOf, nightOf, weekday } from '../../lib/time';
import type { DayKind } from '../../lib/types';

export default function Today() {
  const s = useStore(); const inset = useSafeAreaInsets(); const wide = useWide();
  const [w, setW] = useState(390); const [last, setLast] = useState<string>();
  const now = new Date(); const today = dayKeyOf(now); const night = nightOf(now); const high = wide ? 146 : 112;
  const { root, bed, drops, land, fall, falling } = useCrumbs(today, s.bedtime, high);
  const events = s.events.filter((e) => dayKeyOf(e.at) === today);
  const counts = new Map<DayKind, number>(); for (const e of events) if (!falling.has(e.id)) counts.set(e.kind, (counts.get(e.kind) ?? 0) + 1);
  const before = s.nights.find((n) => n.key === night); const slept = before?.quality !== undefined;
  // At 1 am the night isn't over yet, so there is nothing to ask.
  const morning = now.getHours() >= 4 && !(s.lens === 'dreams' ? before?.recalled !== undefined && slept : slept);
  const test = s.experiment?.plan.find((d) => d.key === today); const closed = s.closedDays.includes(today);
  const pick = (kind: DayKind, from?: { x: number; y: number }) => {
    if (needsWords(kind)) return router.push(`/log?kind=${kind}`);
    const id = actions.log(kind); setLast(id); fall(getState().events.filter((e) => dayKeyOf(e.at) === today), id, from);
  };
  const fresh = events.find((e) => e.id === last); const late = coffeeInBed(today, events, s.bedtime);
  const x = test && exposureById(s.experiment!.exposure);

  // By the evening the question has had its day, so it steps back.
  const ask = morning && now.getHours() >= 17 ? <TextButton label="Say how you slept last night" onPress={() => router.push('/checkin')} /> : morning ? (
    <Napkin style={{ marginTop: 16, maxWidth: 620 }}>
      {s.lens === 'dreams' && before?.recalled === undefined ? (<>
        <T look="loud">Did you dream?</T><Gap h={14} />
        <Wrap>
          <Chip label="Yes, let me tell you" onPress={() => router.push(`/dream/new?night=${night}&then=checkin`)} />
          <Chip label="Nothing left of it" onPress={() => { actions.saveNight(night, { recalled: false, nightmare: false }); router.push('/checkin'); }} />
        </Wrap>
      </>) : (<>
        <T look="loud">How did you sleep?</T><Gap h={8} />
        <Scale label="How did you sleep" words={SLEPT} onChange={(quality) => { actions.saveNight(night, { quality }); router.push('/checkin'); }} />
      </>)}
    </Napkin>
  ) : null;
  const plan = x ? (
    <Pressable role="link" onPress={() => router.push('/test')} style={{ marginTop: 20 }}>
      <T look="head">{test!.avoid ? `Skip ${x.label} today` : `Have ${x.label} today, as you normally would`}</T>
      <T soft>Day {s.experiment!.plan.indexOf(test!) + 1} of {s.experiment!.plan.length} of your test</T>
    </Pressable>
  ) : null;
  const done = closed ? <TextButton label="Today is complete. Open it again" onPress={() => actions.setClosed(today, false)} /> : <TextButton label={events.length ? 'That’s everything for today' : 'Nothing to log today'} onPress={() => { actions.setClosed(today, true); setLast(undefined); }} />;
  const table = (
    <View style={{ paddingTop: inset.top + (wide ? 26 : 18), paddingHorizontal: wide ? 56 : 22, paddingBottom: 30 }}>
      <View style={{ flexDirection: 'row', gap: 72 }}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: wide ? 'flex-start' : 'space-between', flexWrap: 'wrap', columnGap: 28 }}>
            <T look="title" style={wide ? { fontSize: 56, lineHeight: 64 } : undefined}>{weekday(today)}</T><TextButton label="Other days" onPress={() => router.push('/days')} />
          </View>
          {ask}{plan}<SayIt style={{ marginTop: 14 }} label={s.telling?.key === today ? 'Go on with your day' : 'Say how your day was'} hint="Or tap things as you have them." to="/tell" /><Gap h={wide ? 18 : 16} />
          <Table counts={counts} onPick={pick} start={wide ? 99 : 9} size={wide ? 122 : 104} across={wide ? 6 : 3} />
        </View>
        {wide ? <View style={{ width: 270, paddingTop: 18 }}><T look="head">On your table</T><Gap h={6} />{events.length ? <DayList events={events} /> : <T soft>Tap what you’ve had or done. Each one drops a crumb into tonight.</T>}</View> : null}
      </View>
      {!wide && events.length ? <><Gap h={26} /><T look="loud">On your table</T><Gap h={6} /><DayList events={events} /></> : null}
      {!wide ? <><Gap h={14} />{done}<T look="small" soft>Then we know that no coffee means none, and not that you forgot.</T></> : null}
    </View>
  );
  const says = late ? `Your ${clock(late.at)} coffee may still be in bed with you.` : events.length ? 'Nothing here is known to last until bedtime.' : 'Your bed is clean. Take a bite of something.';
  const status = (
    <View aria-live="polite" style={{ minHeight: 48, justifyContent: 'center', flexShrink: 1 }}>
      {fresh ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <T look={wide ? 'loud' : 'body'} color={wide ? C.butter : undefined} style={{ flexShrink: 1, flexGrow: wide ? 0 : 1 }} numberOfLines={1}>{labelOf(fresh.kind)}, {clock(fresh.at)}</T>
          <TextButton label="Undo" name={`Undo ${inline(fresh.kind)}`} onPress={() => { actions.removeEvent(fresh.id); setLast(undefined); }} />
          <TextButton label="Change" name={`Change ${inline(fresh.kind)}`} onPress={() => router.push(`/log?id=${fresh.id}`)} />
        </View>
      ) : <T look={wide ? 'loud' : 'body'} role={undefined} color={wide ? C.butter : undefined} numberOfLines={2}>{says}</T>}
    </View>
  );
  return (
    <View ref={root} collapsable={false} style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <On place="table" style={{ flex: 1 }}><ScrollView keyboardShouldPersistTaps="handled">{table}</ScrollView></On>
      <On place="bed">
        <View ref={bed} collapsable={false} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          <Bed dayKey={today} events={events} bedtime={s.bedtime} width={w} height={high} falling={falling} />
        </View>
        <View style={wide ? { paddingHorizontal: 56, paddingTop: 6, paddingBottom: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 40 } : { paddingHorizontal: 22 }}>{status}{wide ? done : null}</View>
      </On>
      <Falling drops={drops} onLand={land} />
    </View>
  );
}
