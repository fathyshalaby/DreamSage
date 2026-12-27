import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, Gap, Scale, T, TextButton, Wrap } from '../../ui/kit';
import { Glass } from '../../ui/Ambient';
import { DayList } from '../../ui/DayList';
import { SayIt } from '../../ui/Talk';
import { Table } from '../../ui/Table';
import { SPACE, useAmbient, useWide } from '../../ui/theme';
import { SLEPT } from '../../lib/kinds';
import { findPatterns, OUTCOMES, says } from '../../lib/patterns';
import { actions, useStore } from '../../lib/store';
import { dayKeyOf, nightOf, weekday } from '../../lib/time';
import type { DayKind } from '../../lib/types';

export default function Today() {
  const s = useStore(); const inset = useSafeAreaInsets(); const wide = useWide(); const ambient = useAmbient();
  const [last, setLast] = useState<string>();
  const now = new Date(); const today = dayKeyOf(now); const night = nightOf(now);
  const events = s.events.filter((e) => dayKeyOf(e.at) === today);
  const counts = new Map<DayKind, number>(); for (const e of events) counts.set(e.kind, (counts.get(e.kind) ?? 0) + 1);
  const before = s.nights.find((n) => n.key === night);
  const hours = before?.bedAt && before?.wokeAt ? ((Date.parse(before.wokeAt) - Date.parse(before.bedAt)) / 3.6e6).toFixed(1) : undefined;
  const top = findPatterns(s, OUTCOMES[s.lens]).find((p) => p.level === 'lead' || p.level === 'maybe');
  const pick = (kind: DayKind) => { const id = actions.log(kind); setLast(id); };
  const dreamer = s.lens === 'dreams';

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: inset.top + SPACE.md, paddingHorizontal: wide ? SPACE.xl : SPACE.md, paddingBottom: SPACE.xl }}>
      <T look="small" soft>{dreamer ? 'Dreamer' : 'Performance'} · {weekday(today)}</T>
      <Gap h={SPACE.xs} />
      <T look="title">{dreamer ? (before?.quality ? `${before.quality} / 5` : 'Last night') : (before?.quality ? `${before.quality * 20}` : '—')}</T>
      <T look="head">{dreamer ? 'How rested you felt' : 'Sleep score'}</T>
      <Gap h={SPACE.sm} />
      <Glass>
        <T look="small" soft>{dreamer ? 'A gentle read of last night' : 'Last night at a glance'}</T>
        <Gap h={SPACE.xs} />
        <T>{hours ? `${hours} hours in bed` : 'Log this morning to see hours and restfulness.'}{before?.nightmare ? ' · a nightmare' : ''}{before?.recalled ? ' · a dream remembered' : ''}</T>
        {top ? <><Gap h={SPACE.sm} /><T look="strong">{says(top)}</T></> : null}
      </Glass>
      <Gap h={SPACE.md} />
      {before?.quality === undefined ? (
        <Glass>
          <T look="head">{dreamer ? 'Did you dream?' : 'How did you sleep?'}</T>
          <Gap h={SPACE.sm} />
          {dreamer ? (
            <Wrap>
              <Chip label="Yes, let me tell you" onPress={() => router.push(`/dream/new?night=${night}&then=checkin`)} />
              <Chip label="Nothing left of it" onPress={() => { actions.saveNight(night, { recalled: false, nightmare: false }); router.push('/checkin'); }} />
            </Wrap>
          ) : <Scale label="How did you sleep" words={SLEPT} onChange={(quality) => { actions.saveNight(night, { quality }); router.push('/checkin'); }} />}
        </Glass>
      ) : null}
      <Gap h={SPACE.md} />
      <SayIt label={s.telling?.key === today ? 'Go on with your day' : 'Say how your day was'} hint="Or tap things as you have them." to="/tell" />
      <Gap h={SPACE.md} />
      <T look="head">{dreamer ? 'Today’s traces' : 'Daytime triggers'}</T>
      <Gap h={SPACE.sm} />
      <Table counts={counts} onPick={pick} start={wide ? 99 : 9} size={64} across={wide ? 6 : 3} />
      <Gap h={SPACE.md} />
      <Glass>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T look="head">Logged today</T>
          <TextButton label="Other days" onPress={() => router.push('/days')} />
        </View>
        <Gap h={SPACE.sm} />
        {events.length ? <DayList events={events} /> : <T soft>Nothing logged yet. Calendar meetings appear here after you connect a source.</T>}
        {last ? <TextButton label="Undo last log" onPress={() => { actions.removeEvent(last); setLast(undefined); }} /> : null}
      </Glass>
      <Gap h={SPACE.md} />
      <Pressable onPress={() => actions.setClosed(today, !s.closedDays.includes(today))}>
        <T look="strong" color={ambient.accent}>{s.closedDays.includes(today) ? 'Today is complete. Open it again' : 'That’s everything for today'}</T>
      </Pressable>
    </ScrollView>
  );
}
