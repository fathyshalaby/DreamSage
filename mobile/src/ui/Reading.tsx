import { Linking, View } from 'react-native';
import type { DayEvent, Dream, Night } from '../lib/types';
import { because, held, known, marked, type Link } from '../lib/connect';
import { labelOf, needsWords, SHARP, SLEPT } from '../lib/kinds';
import { MIN_TOTAL, usableNights } from '../lib/patterns';
import { useStore } from '../lib/store';
import { clock, dayKeyOf, nightOf, weekday } from '../lib/time';
import { Button, Gap, Napkin, Slice, T, TextButton, Thing } from './kit';
import { C } from './theme';
import type { TextStyle } from 'react-native';

/** A dream, with the words that were also in the day marked. */
export function DreamText({ text, links, style, lines }: { text: string; links: Link[]; style?: TextStyle; lines?: number }) {
  return <T look="dream" role={undefined} numberOfLines={lines} style={style}>{marked(text, links).map((m, i) => (m.link ? <T key={i} look="dream" color={C.butter} style={[style, { textDecorationLine: 'underline' }]}>{m.text}</T> : m.text))}</T>;
}

const when = (l: Pick<Link, 'event' | 'ago'>, night: string) => { const day = dayKeyOf(l.event.at); return `${l.ago === 0 ? (night === nightOf(new Date()) ? 'Yesterday' : 'That day') : l.ago === 1 ? 'The day before' : `${weekday(day)}, ${l.ago} days before`}${needsWords(l.event.kind) ? '' : `, ${clock(l.event.at)}`}`; };
/** One thing from the day and what it has to do with the dream. */
export function CameFrom({ link, event, night, feeling, onYes, size = 66 }: { link?: Link; event: DayEvent; night: string; feeling?: Dream['feeling']; onYes?: () => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 }}>
      <Thing kind={event.kind} size={size} bites={onYes ? 0 : 2} />
      <View style={{ flex: 1 }}>
        <T look="strong">{event.note ?? labelOf(event.kind)}</T><T look="small" soft style={{ fontSize: 16, lineHeight: 23 }}>{when({ event, ago: link?.ago ?? 0 }, night)}. {link ? because(link, feeling) : 'You recognised it.'}</T>
        {onYes ? <TextButton label="Yes, that was in it" name={`Yes, ${event.note ?? labelOf(event.kind)} was in it`} onPress={onYes} /> : null}
      </View>
    </View>
  );
}

/** How the night went, and what earlier nights say about the things that came before it. */
export function HowSlept({ night, day }: { night?: Night; day: DayEvent[] }) {
  const s = useStore(); if (night?.quality === undefined) return null;
  const lines = known(s, day).map((p) => held(p, night)); const left = MIN_TOTAL - usableNights(s);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
      <Slice left={night.quality} size={66} />
      <View style={{ flex: 1, paddingTop: 4 }}>
        <T look="strong">Slept: {SLEPT[night.quality - 1].toLowerCase()}{night.sharp ? `. Head: ${SHARP[night.sharp - 1].toLowerCase()}` : ''}{night.headache ? ', with a headache' : ''}.</T>
        {night.bedAt && night.wokeAt ? <T soft>{clock(night.bedAt)} to {clock(night.wokeAt)}</T> : null}{night.nightmare ? <T soft>You had a nightmare.</T> : null}
        {lines.map((l) => <T key={l} style={{ marginTop: 6 }}>{l}</T>)}
        {!lines.length && day.length ? <T soft style={{ marginTop: 6 }}>{left > 0 ? `It takes ${left} more ${left === 1 ? 'night' : 'nights'} to say whether your day had to do with it.` : 'Nothing from this day has made a clear difference to your nights so far.'}</T> : null}
      </View>
    </View>
  );
}

/** Where to find a person to talk to. */
export const Helpline = () => (
  <Napkin style={{ marginTop: 22 }}>
    <T look="strong">If any of this is close to how you feel awake, please talk to someone today.</T><Gap h={8} />
    <T>Trained people will listen, day or night. In an emergency, call your local emergency number.</T><Gap h={14} />
    <Button label="Find a helpline near you" onPress={() => Linking.openURL('https://findahelpline.com')} />
  </Napkin>
);
