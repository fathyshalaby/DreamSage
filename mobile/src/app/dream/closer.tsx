import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Close, Gap, goBack, Screen, T, TextButton, Thing, thud } from '../../ui/kit';
import { going, isOpen, lookCloser, SAYS, type Going, type Trouble } from '../../lib/closer';
import { labelOf, needsWords } from '../../lib/kinds';
import { healthName } from '../../lib/health';
import { actions, getState, useStore } from '../../lib/store';
import { clock, dayKeyOf, weekday } from '../../lib/time';
import { FEELINGS } from './about';

/** The only way out of the app for a dream. It shows everything that would go, and nothing goes until the button is tapped. */
export default function Closer() {
  const { id } = useLocalSearchParams<{ id: string }>(); const s = useStore(); const d = s.dreams.find((x) => x.id === id);
  const [open, setOpen] = useState<boolean | undefined | 'asking'>('asking'); const [kept, setKept] = useState<string[]>([]); const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false); const [trouble, setTrouble] = useState<Trouble>();
  useEffect(() => { isOpen().then(setOpen); }, []);
  if (!d) return <Screen place="bed"><Close label="Back" /><Gap /><T>This dream isn’t here any more.</T></Screen>;
  const things = going(d, s.events); const near = things.filter((g) => g.ago === 0); const far = things.filter((g) => g.ago > 0); const shown = all ? things : near.length ? near : far.slice(0, 5); const rest = things.length - shown.length;
  const night = s.nights.find((n) => n.key === d.nightKey); const feeling = FEELINGS.find(([f]) => f === d.feeling)?.[1];
  const held = s.events.some((e) => e.source === 'health');
  const also = [night?.quality ? `you slept ${['awfully', 'badly', 'okay', 'well', 'very well'][night.quality - 1]}` : '', feeling ? `the dream left you ${feeling.toLowerCase()}` : '', d.nightmare ? 'it was a nightmare' : ''].filter(Boolean);
  const send = async () => {
    setBusy(true); setTrouble(undefined); const r = await lookCloser(d, things.filter((g) => !kept.includes(g.event.id)), night); setBusy(false);
    if (typeof r === 'string') { setTrouble(r); if (r === 'closed') setOpen(false); return; }
    // The dream may have been changed or deleted while the AI was reading.
    if (getState().dreams.find((x) => x.id === d.id)?.text === d.text) actions.updateDream(d.id, { reading: r });
    goBack();
  };
  const shut = open === false; const lost = open === undefined;
  const row = ({ event: e, ago }: Going) => {
    const on = !kept.includes(e.id); const name = needsWords(e.kind) && e.note ? e.note : labelOf(e.kind); const when = `${ago === 0 ? 'That day' : weekday(dayKeyOf(e.at))}${needsWords(e.kind) ? '' : `, ${clock(e.at)}`}`;
    return (
      <Pressable key={e.id} role="checkbox" aria-checked={on} aria-label={`${name}, ${when}`} disabled={busy} onPress={() => { thud(); setKept(on ? [...kept, e.id] : kept.filter((x) => x !== e.id)); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, opacity: on ? 1 : 0.5 }}>
        <Thing kind={e.kind} size={46} bites={on ? 1 : 0} />
        <View style={{ flex: 1 }}><T look="strong" style={{ textDecorationLine: on ? 'none' : 'line-through' }}>{name}</T><T look="small" soft>{on ? `${when}${e.note && e.note !== name ? `. ${e.note}` : ''}` : 'Stays here'}</T></View>
      </Pressable>);
  };
  return (
    <Screen place="bed" footer={(
      <View style={{ gap: 10 }}>
        <T aria-live="polite" look={trouble || shut || busy ? 'strong' : 'body'}>{busy ? 'The AI is reading. This can take a minute.' : trouble ? SAYS[trouble] : shut ? SAYS.closed : lost ? 'You need to be online for this.' : 'This goes to Anthropic, an AI company in the United States.'}</T>
        {shut ? <Button label="Back to the dream" onPress={goBack} /> : <><Button disabled={busy || open === 'asking'} label={busy ? 'Reading' : lost ? 'Try again' : 'Send it to the AI'} onPress={lost ? () => { setOpen('asking'); isOpen().then(setOpen); } : send} /><Button quiet label="Keep it here" onPress={goBack} /></>}
      </View>)}>
      <Close label="Back" /><Gap h={8} />
      <T look="title" style={{ fontSize: 34, lineHeight: 38 }}>Let an AI look closer?</T><Gap h={14} />
      <T>It can see that a locked door in a dream is a bit like the flat you didn’t get. It guesses, and it can be wrong.</T>
      <Gap h={30} /><T look="loud">This is what goes out</T><Gap h={12} />
      <T look="dream" role={undefined} style={{ fontSize: 22, lineHeight: 32 }}>{d.text}</T><Gap h={14} />
      {things.length ? <T soft>Tap anything you’d rather keep here.</T> : null}<Gap h={6} />
      {shown.map(row)}
      {rest > 0 ? <TextButton label={`Show ${rest} more from the week before`} onPress={() => setAll(true)} /> : null}
      {also.length ? <T style={{ marginTop: 8 }}>And that {also.length > 1 ? `${also.slice(0, -1).join(', ')} and ${also[also.length - 1]}` : also[0]}.</T> : null}
      {held ? <T style={{ marginTop: 8 }}>Nothing from {healthName} goes out.</T> : null}
      <Gap h={30} /><T look="loud">What happens to it</T><Gap h={12} />
      <T>It goes through our server, which doesn’t save it, to Anthropic in the United States. Their AI, Claude, reads it.</T><Gap h={10} />
      <T>Anthropic deletes it within 30 days, or within two years if their safety check flags it. They don’t train their AI with it. Your name isn’t sent, unless it’s in the text.</T><Gap h={10} />
      <T>What it writes is saved only here, with your dream. For people over 18.</T>
    </Screen>
  );
}
