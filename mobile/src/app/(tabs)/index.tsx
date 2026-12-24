import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, Gap, Shape, T, Wrap } from '../../ui/kit';
import { ShadowScene } from '../../ui/ShadowScene';
import { C } from '../../ui/theme';
import { KIND_ORDER, KINDS } from '../../lib/kinds';
import { actions, useStore } from '../../lib/store';
import { addDays, clock, dayKeyOf, weekday } from '../../lib/time';
import type { DayKind } from '../../lib/types';

export default function Today() {
  const s = useStore(); const i = useSafeAreaInsets();
  const [w, setW] = useState(390);
  const [undo, setUndo] = useState<{ id: string; kind: DayKind }>();
  const now = new Date(); const today = dayKeyOf(now); const last = addDays(today, -1);
  const events = s.events.filter((e) => dayKeyOf(e.at) === today).sort((a, b) => a.at.localeCompare(b.at));
  const night = s.nights.find((n) => n.key === last);
  const checkedIn = night?.quality !== undefined;
  const test = s.experiment?.plan.find((d) => d.key === today);
  const closed = s.closedDays.includes(today);
  const quick = KIND_ORDER.slice(0, 6);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.shade }} onLayout={(e) => setW(e.nativeEvent.layout.width)} contentContainerStyle={{ paddingBottom: 36 }}>
      <View>
        <ShadowScene dayKey={today} events={events} bedtime={s.bedtime} width={w} height={350 + i.top} top={i.top + 84} now={now} />
        <View style={{ position: 'absolute', top: i.top + 18, left: 22, right: 22 }}>
          <T look="title" color={C.ink}>{weekday(today)}</T>
          <T look="small" color={C.ink} style={{ marginTop: 2 }}>{events.length ? 'What you do by day leans into the night.' : 'Nothing logged yet. Tap something below.'}</T>
        </View>
      </View>

      <View style={{ paddingHorizontal: 22 }}>
        {!checkedIn ? (
          <View style={{ marginTop: 22 }}>
            <T look="dream">{s.lens === 'dreams' ? 'Did you dream last night?' : 'How did you wake up?'}</T>
            <Gap h={14} /><Button tone="belt" label={s.lens === 'dreams' ? 'Write it down' : 'Check in, 20 seconds'} onPress={() => router.push('/checkin')} />
          </View>
        ) : null}

        {test ? (
          <View style={{ marginTop: 26 }}>
            <T look="head">{test.avoid ? `Tonight’s test: skip ${KINDS[s.experiment!.kind].label.toLowerCase()}` : `Tonight’s test: have ${KINDS[s.experiment!.kind].label.toLowerCase()} as usual`}</T>
            <T look="small" color={C.haze}>Night {s.experiment!.plan.indexOf(test) + 1} of {s.experiment!.plan.length}</T>
          </View>
        ) : null}

        <Gap h={26} />
        <T look="head">What did you have or do?</T>
        <Gap h={12} />
        <Wrap>
          {quick.map((k) => <Chip key={k} kind={k} label={KINDS[k].label} onPress={() => setUndo({ id: actions.log(k), kind: k })} />)}
          <Chip label="More, or an earlier time" onPress={() => router.push('/log')} />
        </Wrap>
        {undo && s.events.some((e) => e.id === undo.id) ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }} aria-live="polite">
            <T style={{ flex: 1 }} color={C.sky}>{KINDS[undo.kind].label} logged just now.</T>
            <Pressable role="button" hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }} onPress={() => { actions.removeEvent(undo.id); setUndo(undefined); }}><T look="strong" color={C.lamp}>Undo</T></Pressable>
          </View>
        ) : null}

        {events.length ? <><Gap h={28} /><T look="head">So far today</T><Gap h={6} /></> : <Gap h={18} />}
        {events.map((e) => (
          <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 54 }}>
            <Shape kind={e.kind} size={26} />
            <View style={{ flex: 1 }}>
              <T>{KINDS[e.kind].label}</T>
              {e.note ? <T look="small" color={C.haze}>{e.note}</T> : null}
            </View>
            <T look="small" color={C.haze}>{clock(e.at)}</T>
            <Pressable role="button" aria-label={`Remove ${KINDS[e.kind].label} at ${clock(e.at)}`} hitSlop={12} onPress={() => actions.removeEvent(e.id)}><T look="small" color={C.lamp}>Remove</T></Pressable>
          </View>
        ))}
        <Gap h={14} />
        {closed ? <T color={C.haze}>Today is marked complete.</T> : <Button tone="quiet" label="That’s everything for today" onPress={() => actions.closeDay(today)} />}
        <T look="small" color={C.haze} style={{ marginTop: 10 }}>Marking a day complete lets us count “no coffee” as a real no.</T>
      </View>
    </ScrollView>
  );
}
