import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Close, Gap, On, Screen, Slice, T, TextButton } from '../../ui/kit';
import { Bed } from '../../ui/Bed';
import { DayList } from '../../ui/DayList';
import { SHARP, SLEPT } from '../../lib/kinds';
import { actions, useStore } from '../../lib/store';
import { clock, dayKeyOf, shortDay } from '../../lib/time';

export default function Day() {
  const { key } = useLocalSearchParams<{ key: string }>(); const s = useStore(); const [w, setW] = useState(340);
  if (!/^\d{4}-\d\d-\d\d$/.test(key)) return <Screen><Close label="Back" /><Gap /><T>That isn’t a day.</T></Screen>;
  const events = s.events.filter((e) => dayKeyOf(e.at) === key); const n = s.nights.find((x) => x.key === key); const dreams = s.dreams.filter((d) => d.nightKey === key); const closed = s.closedDays.includes(key);
  return (
    <Screen>
      <Close label="Back" /><Gap h={6} /><T look="title">{shortDay(key)}</T><Gap h={18} />
      {events.length ? <DayList events={events} /> : <T soft>Nothing on the table.</T>}
      <Gap h={12} />
      <Button quiet label="Add something" onPress={() => router.push(`/log?day=${key}`)} /><Gap h={8} />
      {closed ? <View><T soft>You said this day is complete.</T><TextButton label="It isn’t" onPress={() => actions.setClosed(key, false)} /></View> : <TextButton label="That’s everything for this day" onPress={() => actions.setClosed(key, true)} />}
      <Gap h={26} />
      <On place="bed" style={{ marginHorizontal: -22, paddingTop: 22, paddingBottom: 26 }}>
        <View onLayout={(e) => setW(e.nativeEvent.layout.width)}><Bed dayKey={key} events={events} bedtime={s.bedtime} width={w} /></View>
        <View style={{ paddingHorizontal: 22 }}>
          <Gap h={18} /><T look="loud">The night after</T><Gap h={12} />
          {n?.quality !== undefined ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Slice left={n.quality} size={60} />
              <View style={{ flex: 1 }}>
                <T>Slept: {SLEPT[n.quality - 1].toLowerCase()}{n.sharp ? `. Head: ${SHARP[n.sharp - 1].toLowerCase()}` : ''}{n.headache ? ', with a headache' : ''}.</T>
                {n.bedAt && n.wokeAt ? <T soft>{clock(n.bedAt)} to {clock(n.wokeAt)}</T> : null}{n.nightmare ? <T soft>You had a nightmare.</T> : null}
              </View>
            </View>
          ) : <T>No morning answer.</T>}
          <TextButton label={n?.quality !== undefined ? 'Change the answers' : 'Fill it in'} onPress={() => router.push(`/checkin?night=${key}${n?.quality !== undefined ? '&edit=1' : ''}`)} />
          {dreams.map((d) => <Pressable key={d.id} role="link" onPress={() => router.push(`/dream/${d.id}`)} style={{ paddingVertical: 14 }}><T look="dream" numberOfLines={3}>{d.text}</T></Pressable>)}
          <TextButton label="Write down a dream" onPress={() => router.push(`/dream/new?night=${key}`)} />
        </View>
      </On>
    </Screen>
  );
}
