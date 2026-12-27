import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Crumb, Field, Gap, Napkin, Screen, T, TextButton, Thing } from '../../ui/kit';
import { C, useWide } from '../../ui/theme';
import { inline } from '../../lib/kinds';
import { useStore } from '../../lib/store';
import { addDays, dayKeyOf, shortDay } from '../../lib/time';
import { connect, threads } from '../../lib/connect';
import { DreamText } from '../../ui/Reading';
import { needsSupport, symbol, whatGetsIn } from '../../lib/dreams';
import type { DayKind } from '../../lib/types';

const FEW = 6;
const inThem = (k: DayKind) => ({ mind: 'something on your mind', did: 'something you did', screens: 'something off your phone' } as Record<string, string>)[k] ?? inline(k);

export default function Dreams() {
  const s = useStore(); const wide = useWide(); const [q, setQ] = useState(''); const [all, setAll] = useState(false); const find = q.trim().toLowerCase();
  const list = [...s.dreams].filter((d) => !find || d.text.toLowerCase().includes(find) || (d.title ?? '').toLowerCase().includes(find) || d.symbols.some((x) => symbol(x)?.label.toLowerCase().includes(find))).sort((a, b) => b.nightKey.localeCompare(a.nightKey) || b.createdAt.localeCompare(a.createdAt));
  const counts = new Map<string, number>(); for (const d of s.dreams) for (const x of d.symbols) counts.set(x, (counts.get(x) ?? 0) + 1);
  const top = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 5); const inside = whatGetsIn(s.dreams, s.events).slice(0, 3);
  const follow = threads(s);
  const kindOf = new Map(s.events.map((e) => [e.id, e.kind]));
  const help = needsSupport(s.nights, dayKeyOf(new Date()), addDays) ? (
    <Napkin style={{ marginVertical: 22 }}>
      <T look="head">You’ve had several nightmares this month</T><Gap h={6} />
      <T>That’s worth telling a doctor. There are treatments for frequent nightmares that don’t involve medicine.</T>
      <TextButton label="Talk to someone now" onPress={() => Linking.openURL('https://findahelpline.com')} />
    </Napkin>
  ) : null;
  const seen = all || find ? list : list.slice(0, FEW);
  const dreams = (
    <View style={wide ? { flex: 1 } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <T look="title" style={wide ? { fontSize: 56, lineHeight: 64 } : undefined}>Dreams</T><Button label={s.draft ? 'Go on writing' : 'Write one'} onPress={() => router.push('/dream/new')} />
      </View>
      {s.draft ? <Pressable role="link" onPress={() => router.push('/dream/new')} style={{ marginTop: 18 }}><T look="strong" color={C.butter}>You stopped in the middle of this one</T><T look="dream" numberOfLines={2}>{s.draft.text}</T></Pressable> : null}
      {s.dreams.length ? null : <><Gap h={40} /><T look="dream" style={{ fontSize: 28, lineHeight: 40 }}>Your first dream goes here. Keep the phone by the bed and write before you get up, because dreams fade fast.</T>{help}</>}
      {find && !list.length ? <T style={{ marginTop: 22 }}>No dream has that in it.</T> : null}
      {seen.map((d, i) => { const kinds = [...new Set((d.crumbs ?? []).map((id) => kindOf.get(id)))].filter((k) => !!k).slice(0, 3); return (
        <View key={d.id}>
          <Pressable role="link" onPress={() => router.push(`/dream/${d.id}`)} style={({ pressed }) => ({ paddingTop: 18, paddingBottom: 22, borderBottomWidth: 3, borderColor: C.milk, opacity: pressed ? 0.6 : 1 })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46 }}>{d.nightmare ? <Crumb n={1} size={13} color="#E8506B" /> : null}<T look="small" soft style={{ flex: 1, fontSize: 16 }}>{shortDay(d.nightKey)}{d.nightmare ? ', a nightmare' : ''}{d.lucid ? ', lucid' : ''}</T>{kinds.map((k) => <Thing key={k} kind={k} size={44} bites={2} />)}</View>
            {d.title ? <T look="strong" style={{ fontSize: wide ? 28 : 22, marginBottom: 6 }}>{d.title}</T> : null}
            <DreamText lines={4} style={{ fontSize: wide ? 31 : 25, lineHeight: wide ? 42 : 34 }} text={d.text || d.symbols.map((x) => symbol(x)?.label).join(', ')} links={connect(d, s.events).filter((l) => d.crumbs?.includes(l.event.id))} />
          </Pressable>
          {i === 0 && !find ? help : null}
        </View>); })}
      {seen.length < list.length ? <><Gap h={14} /><TextButton label={`Show all ${list.length}`} onPress={() => setAll(true)} /></> : null}
    </View>
  );
  const side = (
    <View style={wide ? { width: 300, paddingTop: 16, gap: 40 } : { gap: 40, marginTop: inside.length || follow.length || top.length || s.dreams.length > 5 ? 44 : 0 }}>
      {inside.length ? <View style={{ gap: 20 }}><T look="loud">What gets in</T>
        {inside.map((x) => <View key={x.kind} style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}><Thing kind={x.kind} size={80} bites={2} /><View style={{ flex: 1, gap: 8 }}><View aria-hidden style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>{Array.from({ length: Math.min(x.times, 24) }, (_, i) => <Crumb key={i} n={i} size={13} color={C.butter} />)}</View><T>{x.times === 1 ? 'One dream' : `${x.times} dreams`} had {inThem(x.kind)} in {x.times === 1 ? 'it' : 'them'}</T></View></View>)}</View> : null}
      {follow.length ? <View style={{ gap: 14 }}><T look="loud">What follows you to bed</T>{follow.map((t) => <T key={t.id}>When {t.label} {/s$/.test(t.label) && t.id !== 'body' ? 'were' : 'was'} in your day, it was in your dream {t.into} of {t.days} times.{t.other ? ` When it wasn’t, ${t.otherInto} of ${t.other}.` : ''}</T>)}</View> : null}
      {top.length ? <View><T look="loud">What keeps coming back</T><Gap h={8} />{top.map(([id, n]) => <TextButton key={id} label={`${symbol(id)?.label}, ${n} times`} onPress={() => setQ(symbol(id)!.label)} />)}</View> : null}
      {s.dreams.length > 5 ? <View><T look="loud">Look for something</T><Gap h={14} /><Field value={q} onChangeText={setQ} placeholder="A word or a name" aria-label="Find a word in your dreams" />{q ? <TextButton label="Clear search" onPress={() => setQ('')} /> : null}</View> : null}
    </View>
  );
  // While searching on a phone, the box has to stay where the results are.
  return <Screen place="bed" max={wide ? 1168 : 720}>{wide ? <View style={{ flexDirection: 'row', gap: 88 }}>{dreams}{side}</View> : <>{q ? side : null}{q ? <Gap h={30} /> : null}{dreams}{q ? null : side}</>}</Screen>;
}
