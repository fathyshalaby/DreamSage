import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { DayKind } from '../lib/types';
import { artOf, isOwn, labelOf } from '../lib/kinds';
import { ART, BITES, INK, lump, SLICE, SLICE_BITES, type Bite, type Mark } from './art';
import { C, F, PlaceContext, SURFACES, usePlace, useWide, type Place } from './theme';

export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };
export const thud = () => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); };

type Look = 'title' | 'loud' | 'dream' | 'head' | 'body' | 'strong' | 'small';
export function T({ look = 'body', color, soft, style, ...p }: TextProps & { look?: Look; color?: string; soft?: boolean }) {
  const s = usePlace();
  return <Text maxFontSizeMultiplier={look === 'title' ? 1.3 : 1.7} {...(look === 'title' ? { role: 'heading' as const, 'aria-level': 1 } : look === 'head' || look === 'loud' ? { role: 'heading' as const, 'aria-level': 2 } : {})} {...p} style={[S[look], { color: color ?? (soft ? s.soft : s.ink) }, style]} />;
}

export const On = ({ place, style, children }: { place: Place; style?: ViewStyle; children: React.ReactNode }) => (
  <PlaceContext value={place}><View {...(place === 'bed' ? { dataSet: { bed: '' } } : {})} style={[{ backgroundColor: SURFACES[place].bg }, style]}>{children}</View></PlaceContext>
);

/** Text columns stay readable on a wide window. */
export const Column = ({ children, style, max = 620 }: { children: React.ReactNode; style?: ViewStyle; max?: number }) => <View style={[{ width: '100%', maxWidth: max, alignSelf: 'center' }, style]}>{children}</View>;

/** A page made of full-width bands, for screens where the colours meet edge to edge. It scrolls only when it has to. */
export function Page({ children, place = 'table' }: { children: React.ReactNode; place?: Place }) {
  return (
    <On place={place} style={{ flex: 1 }}>
      <StatusBar style={place === 'bed' ? 'light' : 'dark'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>{children}</ScrollView>
    </On>
  );
}
/** The row at the top of a page: a way back, and whatever belongs on the right. */
export function Top({ children, max = 620 }: { children: React.ReactNode; max?: number }) {
  const i = useSafeAreaInsets();
  return <Column max={max} style={{ paddingTop: i.top + 18, paddingHorizontal: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>{children}</Column>;
}
export function Screen({ children, place = 'table', footer, max }: { children: React.ReactNode; place?: Place; footer?: React.ReactNode; max?: number }) {
  const i = useSafeAreaInsets();
  return (
    <On place={place} style={{ flex: 1 }}>
      <StatusBar style={place === 'bed' ? 'light' : 'dark'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: i.top + 18, paddingHorizontal: 22, paddingBottom: 44 }}><Column max={max}>{children}</Column></ScrollView>
      {footer ? <View style={{ paddingHorizontal: 22, paddingTop: 12, paddingBottom: Math.max(i.bottom, 18) }}><Column max={max}>{footer}</Column></View> : null}
    </On>
  );
}

/** A mouthful missing from the top right corner of whatever it is placed on. */
const Bitten = ({ size = 30, bg }: { size?: number; bg: string }) => (
  <Svg width={size} height={size} viewBox="54 -10 50 50" style={{ position: 'absolute', right: -3, top: -4, pointerEvents: 'none' }} aria-hidden>{circles(BITES[0], bg)}</Svg>
);
const circles = (b: Bite, bg: string) => b.map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill={bg} />);
const marks = (m: Mark[]) => m.map(([c, d, w], i) => (w
  ? <Path key={i} d={d} fill="none" stroke={INK[c]} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  : <Path key={i} d={d} fill={INK[c]} fillRule="evenodd" />));

export function Button({ label, onPress, quiet, disabled, danger }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean; danger?: boolean }) {
  const s = usePlace();
  return (
    <Pressable role="button" aria-disabled={disabled} disabled={disabled} onPress={() => { thud(); onPress(); }}
      style={[S.button, quiet ? { borderWidth: 2, borderColor: s.line } : { backgroundColor: danger ? C.jam : s.main }, disabled && { opacity: 0.4 }]}>
      {({ pressed }) => (<>
        <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: F.bold, fontSize: 17, color: quiet ? s.ink : danger ? C.milk : s.onMain, textAlign: 'center' }}>{label}</Text>
        {pressed && !quiet ? <Bitten bg={s.bg} /> : null}
      </>)}
    </Pressable>
  );
}
/** For small things in running text: Undo, Change, Show more. */
export function TextButton({ label, onPress, color, name }: { label: string; onPress: () => void; color?: string; name?: string }) {
  return <Pressable role="button" aria-label={name} hitSlop={8} onPress={() => { tap(); onPress(); }} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><T look="strong" color={color} style={{ textDecorationLine: 'underline' }}>{label}</T></Pressable>;
}

/** Whatever you choose has a bite taken out of it. */
export function Chip({ label, on, onPress, radio }: { label: string; on?: boolean; onPress: () => void; radio?: boolean }) {
  const s = usePlace(); const pick = s.bg === C.butter ? C.crust : C.butter;
  return (
    <Pressable {...(radio ? { role: 'radio' as const, 'aria-checked': !!on } : { role: 'button' as const, 'aria-pressed': !!on })} onPress={() => { tap(); onPress(); }}
      style={[S.chip, { borderColor: on ? pick : s.line }, on && { backgroundColor: pick }]}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: on ? F.bold : F.text, fontSize: 16, color: on ? (pick === C.butter ? C.crust : C.milk) : s.ink, paddingRight: on ? 5 : 0 }}>{label}</Text>
      {on ? <Bitten size={24} bg={s.bg} /> : null}
    </Pressable>
  );
}
export const Wrap = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }, style]}>{children}</View>;

/** One thing from the table, with up to three bites taken. */
export function Thing({ kind, size = 80, bites = 0, bg }: { kind: DayKind; size?: number; bites?: number; bg?: string }) {
  const s = usePlace(); const back = bg ?? s.bg; const dark = back === C.crust;
  return (
    <View style={{ width: size, height: size }} aria-hidden>
      {/* Burnt-toast brown would vanish in the bed, so there it turns to toast. */}
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {marks(ART[artOf(kind)].marks.map(([c, d, w]): Mark => [dark && c === 'K' ? 'T' : c, d, w]))}
        {BITES.slice(0, bites).map((b, i) => <G key={i}>{circles(b, back)}</G>)}
      </Svg>
      {isOwn(kind) ? <Text style={{ position: 'absolute', left: 0, right: 0, top: size * 0.47, textAlign: 'center', fontFamily: F.loud, fontSize: size * 0.24, lineHeight: size * 0.31, color: C.crust }}>{labelOf(kind)[0].toUpperCase()}</Text> : null}
    </View>
  );
}

/** Crumbs of brown things are drawn lighter, or nobody would find them in a dark bed. */
export const crumbColor = (kind: DayKind) => { const c = ART[artOf(kind)].crumb; return c === 'K' ? '#B4744A' : c === 'J' ? '#E8506B' : INK[c]; };
export const Crumb = ({ n = 0, size = 14, color }: { n?: number; size?: number; color: string }) => <Svg width={size} height={size} viewBox="-1.1 -1.1 2.2 2.2" aria-hidden><Path d={lump(n)} fill={color} /></Svg>;

export function Slice({ left, size = 56 }: { left: number; size?: number }) {
  const bg = usePlace().bg;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      {left > 1 ? marks(SLICE) : null}
      {left > 1 ? SLICE_BITES[left - 1].map((b, i) => <G key={i}>{circles(b, bg)}</G>) : null}
      {left <= 1 ? [[24, 86, 9], [43, 89, 6], [61, 83, 11], [80, 89, 5]].map(([x, y, r], i) => <Path key={i} d={lump(i + 2)} transform={`translate(${x} ${y}) scale(${r})`} fill={C.toast} />) : null}
    </Svg>
  );
}
/** How much of you is left this morning, in toast. No number is shown: this is how it felt, not a score. */
export function Scale({ value, onChange, words, label }: { value?: number; onChange: (n: number) => void; words: [string, string, string, string, string]; label: string }) {
  const s = usePlace();
  return (
    <View role="radiogroup" aria-label={label} style={{ flexDirection: 'row', marginHorizontal: -6 }}>
      {words.map((w, i) => { const n = i + 1; const on = value === n; return (
        <Pressable key={n} role="radio" aria-checked={on} aria-label={`${w}, ${n} of 5`} onPress={() => { thud(); onChange(n); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 8 }}>
          <View style={{ width: '100%', maxWidth: 76, aspectRatio: 1, alignItems: 'center', justifyContent: 'center', opacity: value && !on ? 0.45 : 1 }}><Slice left={n} size={58} /></View>
          <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={{ fontFamily: on ? F.bold : F.text, fontSize: 13.5, color: s.ink, marginTop: 4 }}>{w}</Text>
          <View style={{ height: 4, width: 34, marginTop: 5, borderRadius: 2, backgroundColor: on ? s.ink : 'transparent' }} />
        </Pressable>); })}
    </View>
  );
}

/** The five answers as a page of their own: tap the slice that looks like you. */
export function Slices({ value, onChange, words, label }: { value?: number; onChange: (n: number) => void; words: [string, string, string, string, string]; label: string }) {
  const wide = useWide();
  return (
    <View role="radiogroup" aria-label={label} style={wide ? { flex: 1, flexDirection: 'row', alignItems: 'center', width: '100%', maxWidth: 1100, alignSelf: 'center', paddingBottom: 60 } : { flex: 1, paddingBottom: 14 }}>
      {[5, 4, 3, 2, 1].map((n) => { const on = value === n; return (
        <Pressable key={n} role="radio" aria-checked={on} aria-label={`${words[n - 1]}, ${n} of 5`} onPress={() => { thud(); onChange(n); }}
          style={({ pressed }) => ({ flex: 1, minHeight: 104, flexDirection: wide ? 'column' : 'row', alignItems: 'center', gap: wide ? 18 : 26, paddingHorizontal: wide ? 6 : 22, opacity: value && !on ? 0.4 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <Slice left={n} size={wide ? 170 : 108} /><T look="loud" role="presentation" maxFontSizeMultiplier={1.2} style={{ fontSize: 33, lineHeight: 40 }}>{words[n - 1]}</T>
        </Pressable>); })}
    </View>
  );
}
/** Yes and no as two halves of the screen, big enough to hit with your eyes shut. */
export function Halves({ value, onChange, label }: { value?: boolean; onChange: (v: boolean) => void; label: string }) {
  const wide = useWide();
  return (
    <View role="radiogroup" aria-label={label} style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
      {[false, true].map((v) => (
        <Pressable key={String(v)} role="radio" aria-checked={value === v} aria-label={v ? 'Yes' : 'No'} onPress={() => { thud(); onChange(v); }}
          style={({ pressed }) => ({ flex: 1, minHeight: 180, justifyContent: 'center', paddingHorizontal: wide ? 56 : 22, backgroundColor: v ? C.jam : C.butter, opacity: pressed ? 0.8 : 1 })}>
          <Text maxFontSizeMultiplier={1.1} style={{ fontFamily: F.loud, fontSize: wide ? 190 : 122, lineHeight: wide ? 220 : 146, letterSpacing: -2, color: v ? C.milk : C.crust, textDecorationLine: value === v ? 'underline' : 'none' }}>{v ? 'Yes' : 'No'}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function TimeField({ value, onChange, label, big }: { value: string; onChange: (v: string) => void; label: string; big?: boolean }) {
  const s = usePlace();
  const step = (min: number) => {
    const [h, m] = value.split(':').map(Number); const t = (h * 60 + m + min + 1440) % 1440; tap();
    onChange(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  };
  const b = (txt: string, min: number, name: string) => (
    <Pressable role="button" aria-label={`${label}, ${name}`} onPress={() => step(min)} style={[S.step, { borderColor: s.line }]}><Text style={{ color: s.ink, fontSize: 22, lineHeight: 26, fontFamily: F.bold }}>{txt}</Text></Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
      <T look="strong" style={{ flex: 1 }}>{label}</T>
      {b('−', -15, '15 minutes earlier')}
      <T aria-live="polite" maxFontSizeMultiplier={1.1} style={{ width: big ? 132 : 82, textAlign: 'center', fontFamily: F.loud, fontSize: big ? 36 : 21, lineHeight: big ? 44 : 28 }}>{value}</T>
      {b('+', 15, '15 minutes later')}
    </View>
  );
}

/** `grow`: as tall as what is in it, and it keeps the newest line in sight while someone is talking. */
export function Field({ style, grow, ...p }: TextInputProps & { grow?: boolean }) {
  const [f, setF] = useState(false); const me = useRef<React.ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web' || !p.multiline) return; const el = me.current as unknown as HTMLTextAreaElement | null; if (!el) return;
    if (grow) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; } else if (document.activeElement !== el) el.scrollTop = el.scrollHeight;
  }, [p.value, p.multiline, grow]);
 const s = usePlace();
  return <TextInput ref={me} placeholderTextColor={s.soft} selectionColor={C.toast} {...p} onFocus={(e) => { setF(true); p.onFocus?.(e); }} onBlur={(e) => { setF(false); p.onBlur?.(e); }}
    style={[S.field, { backgroundColor: s.field, color: s.ink, borderColor: f ? s.main : s.field }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object), style]} />;
}

export const Gap = ({ h = 20 }: { h?: number }) => <View style={{ height: h }} />;
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
export const Close = ({ label = 'Close', onPress = goBack }: { label?: string; onPress?: () => void }) => <TextButton label={label} onPress={onPress} />;
/** Something that needs an answer: a white napkin on the table. */
export const Napkin = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <PlaceContext value="napkin"><View style={[{ backgroundColor: C.milk, padding: 20, borderRadius: 4 }, style]}>{children}</View></PlaceContext>
);

const S = StyleSheet.create({
  title: { fontFamily: F.loud, fontSize: 38, lineHeight: 42, letterSpacing: -0.4 },
  loud: { fontFamily: F.loud, fontSize: 23, lineHeight: 28 },
  dream: { fontFamily: F.light, fontSize: 25, lineHeight: 36 },
  head: { fontFamily: F.bold, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: F.text, fontSize: 17, lineHeight: 25 },
  strong: { fontFamily: F.bold, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: F.text, fontSize: 15, lineHeight: 21 },
  button: { minHeight: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 12 },
  chip: { minHeight: 46, borderRadius: 10, borderWidth: 2, paddingHorizontal: 14, justifyContent: 'center' },
  step: { width: 48, height: 48, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  field: { borderRadius: 10, borderWidth: 3, padding: 14, fontFamily: F.text, fontSize: 17, lineHeight: 25, minHeight: 54 },
});
