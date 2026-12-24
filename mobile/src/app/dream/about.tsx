import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Chip, Close, Gap, goBack, Screen, T, TextButton, Thing, thud, Wrap } from '../../ui/kit';
import { SayIt } from '../../ui/Talk';
import { Table } from '../../ui/Table';
import { C } from '../../ui/theme';
import { because, connect } from '../../lib/connect';
import { labelOf } from '../../lib/kinds';
import { actions, useStore } from '../../lib/store';
import { dayKeyOf, nightOf, weekday } from '../../lib/time';
import type { Feeling } from '../../lib/types';

export const FEELINGS: [Feeling, string][] = [['calm', 'Calm'], ['happy', 'Happy'], ['strange', 'Strange'], ['sad', 'Sad'], ['anxious', 'Anxious'], ['scared', 'Scared']];

/** The second page. The dream is already safe; all of this is optional and kept as it is tapped. */
export default function About() {
  const p = useLocalSearchParams<{ id: string; then?: string; edit?: string }>(); const s = useStore(); const d = s.dreams.find((x) => x.id === p.id);
  if (!d) return <Screen place="bed"><Close label="Back" /><Gap /><T>This dream isn’t here any more.</T></Screen>;
  const day = s.events.filter((e) => dayKeyOf(e.at) === d.nightKey).sort((a, b) => a.at.localeCompare(b.at)); const crumbs = d.crumbs ?? []; const links = connect(d, s.events); const rest = day.filter((e) => !links.some((l) => l.event.id === e.id));
  const toggle = (id: string) => { thud(); actions.updateDream(d.id, { crumbs: crumbs.includes(id) ? crumbs.filter((x) => x !== id) : [...crumbs, id] }); };
  const name = d.nightKey === nightOf(new Date()) ? 'yesterday' : weekday(d.nightKey);
  const leave = () => (p.edit ? goBack() : p.then === 'back' ? router.back() : p.then === 'checkin' ? router.replace(`/checkin?night=${d.nightKey}`) : router.replace(`/dream/${d.id}`));
  // Not calling it a nightmare here is an answer too.
  const done = () => { if (s.nights.find((n) => n.key === d.nightKey)?.nightmare === undefined) actions.saveNight(d.nightKey, { nightmare: d.nightmare }); leave(); };
  return (
    <Screen place="bed" footer={<Button label={p.edit ? 'Done' : 'Next'} onPress={done} />}>
      <TextButton label="Back" onPress={() => (p.edit ? goBack() : router.replace(`/dream/new?id=${d.id}&back=1${p.then ? `&then=${p.then}` : ''}`))} /><Gap h={8} />
      <T look="title" style={{ fontSize: 34, lineHeight: 38 }}>{links.length ? 'Some of this looks familiar.' : day.length ? `Any crumbs from ${name} in it?` : `Was anything from ${name} in it?`}</T><Gap h={16} />
      {links.length ? <>
        <T soft>{links.some((l) => crumbs.includes(l.event.id)) ? 'Bitten means it was in your dream. Tap to change what’s wrong.' : 'Tap what was really in your dream.'}</T><Gap h={20} />
        {links.map((l) => { const on = crumbs.includes(l.event.id); return (
          <Pressable key={l.event.id} role="checkbox" aria-checked={on} aria-label={`${l.event.note ?? labelOf(l.event.kind)}. ${because(l, d.feeling)}`} onPress={() => toggle(l.event.id)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
            <Thing kind={l.event.kind} size={84} bites={on ? 2 : 0} />
            <View style={{ flex: 1 }}><T look="strong" color={on ? C.butter : undefined} style={{ fontSize: 19 }}>{l.event.note ?? labelOf(l.event.kind)}</T><T soft>{l.ago ? `${l.ago === 1 ? 'The day before' : `${l.ago} days before`}. ` : ''}{because(l, d.feeling)}</T></View>
          </Pressable>); })}
      </> : <><T soft>{day.length ? 'No words are in both. Take a bite out of what you recognise, even if it looked different.' : 'Say it, tap it, or go on if nothing fits.'}</T><Gap h={22} /></>}
      {day.length ? null : <><SayIt label={`Say what ${name} was like`} hint="The app looks for it in your dream." to={`/tell?day=${d.nightKey}&dream=${d.id}`} /><Gap h={26} /></>}
      {rest.length && links.length ? <><Gap h={8} /><T look="loud">Anything else from {name}?</T><Gap h={16} /></> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 22 }}>
        {rest.map((e) => { const on = crumbs.includes(e.id); return (
          <Pressable key={e.id} role="checkbox" aria-checked={on} aria-label={`${labelOf(e.kind)}${e.note ? `, ${e.note}` : ''}`} onPress={() => toggle(e.id)} style={({ pressed }) => ({ width: '33.33%', alignItems: 'center', paddingHorizontal: 5, transform: [{ scale: pressed ? 0.94 : 1 }] })}>
            <Thing kind={e.kind} size={98} bites={on ? 2 : 0} /><T look={on ? 'strong' : 'body'} color={on ? C.butter : undefined} style={{ textAlign: 'center', marginTop: 6 }} numberOfLines={3}>{e.note ?? labelOf(e.kind)}</T>
          </Pressable>); })}
      </View>
      {day.length ? <><Gap h={10} /><TextButton label="Something else" name="Something that isn’t here" onPress={() => router.push(`/log?day=${d.nightKey}&dream=${d.id}`)} /></> : <Table start={9} onPick={(k) => router.push(`/log?day=${d.nightKey}&dream=${d.id}&kind=${encodeURIComponent(k)}`)} />}
      <Gap h={34} /><T look="loud">How did it leave you?</T><Gap h={16} />
      <Wrap>{FEELINGS.map(([id, l]) => <Chip key={id} radio label={l} on={d.feeling === id} onPress={() => actions.updateDream(d.id, { feeling: d.feeling === id ? undefined : id })} />)}</Wrap>
      <Gap h={12} /><Wrap><Chip label="It was a nightmare" on={d.nightmare} onPress={() => actions.updateDream(d.id, { nightmare: !d.nightmare })} /><Chip label="I knew I was dreaming" on={d.lucid} onPress={() => actions.updateDream(d.id, { lucid: !d.lucid })} /></Wrap>
    </Screen>
  );
}
