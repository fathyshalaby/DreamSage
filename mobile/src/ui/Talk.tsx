import { useState } from 'react';
import { Platform, Pressable, View, type ViewStyle } from 'react-native';
import { router, type Href } from 'expo-router';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { useStore } from '../lib/store';
import { TONGUES, tongue, tongueName, type Voice } from '../lib/voice';
import { lump } from './art';
import { Button, Chip, Crumb, Gap, Napkin, T, TextButton, thud, Wrap } from './kit';
import { C, usePlace } from './theme';

/** The crumb with a microphone in it, as a picture. */
export function MicCrumb({ size, on }: { size: number; on?: boolean }) {
  const s = usePlace();
  return (
    <Svg width={size} height={size} viewBox="-1.05 -1.05 2.1 2.1" aria-hidden>
      <Path d={lump(12)} transform="scale(1.06 1.14)" fill={on ? C.jam : s.main} />
      {on ? <Rect x={-0.26} y={-0.26} width={0.52} height={0.52} rx={0.08} fill={C.milk} />
        : <G fill="none" stroke={s.onMain} strokeWidth={0.12} strokeLinecap="round"><Rect x={-0.17} y={-0.56} width={0.34} height={0.62} rx={0.17} fill={s.onMain} stroke="none" /><Path d="M-.34 -.12a.34 .34 0 0 0 .68 0M0 .24V.5M-.2 .52H.2" /></G>}
    </Svg>
  );
}

/** The way to the page where a day is told. */
export const SayIt = ({ label, hint, to, style }: { label: string; hint: string; to: Href; style?: ViewStyle }) => (
  <Pressable role="link" aria-label={label} onPress={() => { thud(); router.push(to); }} style={({ pressed }) => [{ marginHorizontal: -4, flexDirection: 'row', alignItems: 'center', gap: 14, alignSelf: 'flex-start', opacity: pressed ? 0.6 : 1 }, style]}>
    <MicCrumb size={60} /><View style={{ flexShrink: 1 }}><T look="strong" style={{ fontSize: 19, textDecorationLine: 'underline' }}>{label}</T><T soft>{hint}</T></View>
  </Pressable>
);

const SPOTS = Array.from({ length: 11 }, (_, i) => { const a = -2.5 + i * 0.571; return [Math.cos(a), Math.sin(a), 9 + ((i * 5) % 4) * 1.6] as const; });
const SPILL = [C.butter, C.toast, '#E8506B'];
/** A big crumb to talk to. While it listens, every few words shake a smaller one loose. */
export function TalkButton({ voice, size = 68 }: { voice: Voice; size?: number }) {
  const s = usePlace(); const { on, heard } = voice; const box = size + 30; const bed = s.bg === C.crust;
  return (
    <Pressable role="button" aria-pressed={on} aria-label={on ? 'Stop listening' : 'Talk instead of typing'} onPress={() => { thud(); voice.toggle(); }} style={({ pressed }) => ({ width: box, height: box, margin: -12, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.93 : 1 }] })}>
      {on ? SPOTS.slice(0, Math.min(SPOTS.length, Math.ceil(heard / 2))).map(([x, y, r], i) => <View key={i} style={{ position: 'absolute', left: box / 2 + x * (size / 2 + 8) - r / 2, top: box / 2 + y * (size / 2 + 8) - r / 2 }}><Crumb n={i} size={r} color={bed || i % 3 !== 0 ? SPILL[i % 3] : C.crust} /></View>) : null}
      <MicCrumb size={size} on={on} />
    </Pressable>
  );
}

/** The crumb to talk to, and beside it whatever there is to say about it. Without a microphone, only `idle`. */
export function Talk({ voice, idle, typing }: { voice: Voice; idle: string; typing: string }) {
  const { tongue: chosen } = useStore(); const [pick, setPick] = useState(false); const lang = tongue(chosen).split('-')[0];
  if (!voice.can) return <T soft>{typing}</T>;
  if (voice.asking) return (
    <Napkin>
      <T look="head">{Platform.OS === 'web' ? 'Your browser may send your voice away' : 'Your phone needs help with this'}</T><Gap h={6} />
      <T>{Platform.OS === 'web' ? 'To turn speech into text, some browsers send the sound to the company that makes them, like Google for Chrome or Apple for Safari.' : `It can’t turn speech into text by itself, so its speech service has to listen, usually run by ${Platform.OS === 'ios' ? 'Apple' : 'Google'}.`} We never get it, and only the text is kept here.</T><Gap h={14} />
      <Wrap><Button label="That’s fine" onPress={voice.agree} /><Button quiet label="I’ll type" onPress={voice.refuse} /></Wrap>
    </Napkin>);
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 76 }}>
        <TalkButton voice={voice} />
        <View style={{ flex: 1 }}>
          <T aria-live="polite" look={voice.on ? 'strong' : 'body'}>{voice.problem ?? (voice.on ? 'Listening. Take your time, and tap when you’re done.' : idle)}</T>
          {voice.on || voice.problem || pick ? <TextButton label={pick ? 'Close' : tongueName(chosen)} name={pick ? 'Close languages' : `Listening in ${tongueName(chosen)}. Change language`} onPress={() => setPick(!pick)} /> : null}
        </View>
      </View>
      {pick ? <Wrap>{TONGUES.map(([id, l]) => <Chip key={id} radio label={l} on={id === lang} onPress={() => { voice.speak(id); setPick(false); }} />)}</Wrap> : null}
    </View>
  );
}
