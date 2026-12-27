import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { DayKind } from '../lib/types';
import { isOwn } from '../lib/kinds';
import { C, F, PlaceContext, SPACE, TYPE, useAmbient, usePlace, useWide, type Place } from './theme';
import { KindIcon, ownGlyph } from './icons';
import { Ambient, Glass } from './Ambient';

export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };
export const thud = () => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); };

type Look = 'title' | 'loud' | 'dream' | 'head' | 'body' | 'strong' | 'small';
export function T({ look = 'body', color, soft, style, ...p }: TextProps & { look?: Look; color?: string; soft?: boolean }) {
  const s = usePlace();
  return <Text maxFontSizeMultiplier={look === 'title' ? 1.3 : 1.7} {...(look === 'title' ? { role: 'heading' as const, 'aria-level': 1 } : look === 'head' || look === 'loud' ? { role: 'heading' as const, 'aria-level': 2 } : {})} {...p} style={[S[look], { color: color ?? (soft ? s.soft : s.ink) }, style]} />;
}

export const On = ({ place, style, children }: { place: Place; style?: ViewStyle; children: React.ReactNode }) => (
  <PlaceContext value={place}><View style={[{ flex: 1, backgroundColor: 'transparent' }, style]}>{children}</View></PlaceContext>
);

export const Column = ({ children, style, max = 620 }: { children: React.ReactNode; style?: ViewStyle; max?: number }) => <View style={[{ width: '100%', maxWidth: max, alignSelf: 'center' }, style]}>{children}</View>;

export function Page({ children, place = 'table' }: { children: React.ReactNode; place?: Place }) {
  const ambient = useAmbient();
  return (
    <On place={place} style={{ flex: 1 }}>
      <StatusBar style={ambient.dark ? 'light' : 'dark'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>{children}</ScrollView>
    </On>
  );
}
export function Top({ children, max = 620 }: { children: React.ReactNode; max?: number }) {
  const i = useSafeAreaInsets();
  return <Column max={max} style={{ paddingTop: i.top + SPACE.md, paddingHorizontal: SPACE.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>{children}</Column>;
}
export function Screen({ children, place = 'table', footer, max }: { children: React.ReactNode; place?: Place; footer?: React.ReactNode; max?: number }) {
  const i = useSafeAreaInsets(); const ambient = useAmbient();
  return (
    <On place={place} style={{ flex: 1 }}>
      <StatusBar style={ambient.dark || place === 'bed' ? 'light' : 'dark'} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: i.top + SPACE.md, paddingHorizontal: SPACE.md, paddingBottom: SPACE.xl }}><Column max={max}>{children}</Column></ScrollView>
      {footer ? <View style={{ paddingHorizontal: SPACE.md, paddingTop: SPACE.sm, paddingBottom: Math.max(i.bottom, SPACE.md) }}><Column max={max}>{footer}</Column></View> : null}
    </On>
  );
}

export function Button({ label, onPress, quiet, disabled, danger }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean; danger?: boolean }) {
  const s = usePlace(); const ambient = useAmbient();
  return (
    <Pressable role="button" aria-disabled={disabled} disabled={disabled} onPress={() => { thud(); onPress(); }}
      style={[S.button, quiet ? { borderWidth: 1, borderColor: ambient.line, backgroundColor: ambient.glass } : { backgroundColor: danger ? '#B45B78' : C.plum }, disabled && { opacity: 0.4 }]}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: F.bold, fontSize: TYPE.body, color: quiet ? s.ink : C.pearl, textAlign: 'center' }}>{label}</Text>
    </Pressable>
  );
}
export function TextButton({ label, onPress, color, name }: { label: string; onPress: () => void; color?: string; name?: string }) {
  return <Pressable role="button" aria-label={name} hitSlop={8} onPress={() => { tap(); onPress(); }} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><T look="strong" color={color} style={{ textDecorationLine: 'underline' }}>{label}</T></Pressable>;
}

export function Chip({ label, on, onPress, radio }: { label: string; on?: boolean; onPress: () => void; radio?: boolean }) {
  const s = usePlace(); const ambient = useAmbient();
  return (
    <Pressable {...(radio ? { role: 'radio' as const, 'aria-checked': !!on } : { role: 'button' as const, 'aria-pressed': !!on })} onPress={() => { tap(); onPress(); }}
      style={[S.chip, { borderColor: on ? C.plum : ambient.line, backgroundColor: on ? C.plum : ambient.glass }]}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: on ? F.bold : F.text, fontSize: TYPE.body, color: on ? C.pearl : s.ink }}>{label}</Text>
    </Pressable>
  );
}
export const Wrap = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xs }, style]}>{children}</View>;

export function Thing({ kind, size = 56, bites = 0 }: { kind: DayKind; size?: number; bites?: number; bg?: string }) {
  const ambient = useAmbient();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: ambient.glass, borderWidth: 1, borderColor: ambient.line, opacity: bites ? 1 : 0.92 }} aria-hidden>
      {isOwn(kind) ? <Text style={{ fontFamily: F.display, fontSize: size * 0.36, color: ambient.ink }}>{ownGlyph(kind)}</Text> : <KindIcon kind={kind} size={size * 0.48} color={ambient.ink} />}
    </View>
  );
}

export const crumbColor = (_kind: DayKind) => C.rose;
export const Crumb = ({ size = 8, color }: { n?: number; size?: number; color: string }) => <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;

export function Slice({ left, size = 56 }: { left: number; size?: number }) {
  const ambient = useAmbient();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: ambient.glass, borderWidth: 1, borderColor: ambient.line }}>
      <Text style={{ fontFamily: F.display, fontSize: size * 0.36, color: ambient.ink }}>{left}</Text>
    </View>
  );
}
export function Scale({ value, onChange, words, label }: { value?: number; onChange: (n: number) => void; words: [string, string, string, string, string]; label: string }) {
  const s = usePlace();
  return (
    <View role="radiogroup" aria-label={label} style={{ flexDirection: 'row', gap: SPACE.xs }}>
      {words.map((w, i) => { const n = i + 1; const on = value === n; return (
        <Pressable key={n} role="radio" aria-checked={on} aria-label={`${w}, ${n} of 5`} onPress={() => { thud(); onChange(n); }} style={{ flex: 1, alignItems: 'center', paddingVertical: SPACE.xs }}>
          <View style={{ opacity: value && !on ? 0.45 : 1 }}><Slice left={n} size={48} /></View>
          <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={{ fontFamily: on ? F.bold : F.text, fontSize: TYPE.caption, color: s.ink, marginTop: SPACE.xs }}>{w}</Text>
        </Pressable>); })}
    </View>
  );
}

export function Slices({ value, onChange, words, label }: { value?: number; onChange: (n: number) => void; words: [string, string, string, string, string]; label: string }) {
  const wide = useWide();
  return (
    <View role="radiogroup" aria-label={label} style={wide ? { flex: 1, flexDirection: 'row', alignItems: 'center', width: '100%', maxWidth: 1100, alignSelf: 'center', paddingBottom: SPACE.xl } : { flex: 1, paddingBottom: SPACE.sm }}>
      {[5, 4, 3, 2, 1].map((n) => { const on = value === n; return (
        <Pressable key={n} role="radio" aria-checked={on} aria-label={`${words[n - 1]}, ${n} of 5`} onPress={() => { thud(); onChange(n); }}
          style={({ pressed }) => ({ flex: 1, minHeight: 88, flexDirection: wide ? 'column' : 'row', alignItems: 'center', gap: SPACE.md, paddingHorizontal: wide ? SPACE.xs : SPACE.md, opacity: value && !on ? 0.4 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <Slice left={n} size={wide ? 88 : 64} /><T look="loud" role="presentation">{words[n - 1]}</T>
        </Pressable>); })}
    </View>
  );
}
export function Halves({ value, onChange, label }: { value?: boolean; onChange: (v: boolean) => void; label: string }) {
  const wide = useWide();
  return (
    <View role="radiogroup" aria-label={label} style={{ flex: 1, flexDirection: wide ? 'row' : 'column', gap: SPACE.sm, padding: SPACE.md }}>
      {[false, true].map((v) => (
        <Pressable key={String(v)} role="radio" aria-checked={value === v} aria-label={v ? 'Yes' : 'No'} onPress={() => { thud(); onChange(v); }}
          style={({ pressed }) => ({ flex: 1, minHeight: 120, justifyContent: 'center', paddingHorizontal: SPACE.lg, borderRadius: 24, backgroundColor: v ? C.plum : 'rgba(255,255,255,0.55)', opacity: pressed ? 0.8 : 1 })}>
          <Text maxFontSizeMultiplier={1.1} style={{ fontFamily: F.display, fontSize: wide ? 64 : 48, color: v ? C.pearl : C.plum, textDecorationLine: value === v ? 'underline' : 'none' }}>{v ? 'Yes' : 'No'}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function TimeField({ value, onChange, label, big }: { value: string; onChange: (v: string) => void; label: string; big?: boolean }) {
  const s = usePlace(); const ambient = useAmbient();
  const step = (min: number) => {
    const [h, m] = value.split(':').map(Number); const t = (h * 60 + m + min + 1440) % 1440; tap();
    onChange(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  };
  const b = (txt: string, min: number, name: string) => (
    <Pressable role="button" aria-label={`${label}, ${name}`} onPress={() => step(min)} style={[S.step, { borderColor: ambient.line, backgroundColor: ambient.glass }]}><Text style={{ color: s.ink, fontSize: 22, lineHeight: 26, fontFamily: F.bold }}>{txt}</Text></Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACE.xs }}>
      <T look="strong" style={{ flex: 1 }}>{label}</T>
      {b('−', -15, '15 minutes earlier')}
      <T aria-live="polite" maxFontSizeMultiplier={1.1} style={{ width: big ? 132 : 82, textAlign: 'center', fontFamily: F.display, fontSize: big ? 32 : 20, lineHeight: big ? 40 : 28 }}>{value}</T>
      {b('+', 15, '15 minutes later')}
    </View>
  );
}

export function Field({ style, grow, ...p }: TextInputProps & { grow?: boolean }) {
  const [f, setF] = useState(false); const me = useRef<React.ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web' || !p.multiline) return; const el = me.current as unknown as HTMLTextAreaElement | null; if (!el) return;
    if (grow) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; } else if (document.activeElement !== el) el.scrollTop = el.scrollHeight;
  }, [p.value, p.multiline, grow]);
  const s = usePlace(); const ambient = useAmbient();
  return <TextInput ref={me} placeholderTextColor={s.soft} selectionColor={C.rose} {...p} onFocus={(e) => { setF(true); p.onFocus?.(e); }} onBlur={(e) => { setF(false); p.onBlur?.(e); }}
    style={[S.field, { backgroundColor: ambient.glass, color: s.ink, borderColor: f ? C.plum : ambient.line }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object), style]} />;
}

export const Gap = ({ h = SPACE.md }: { h?: number }) => <View style={{ height: h }} />;
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
export const Close = ({ label = 'Close', onPress = goBack }: { label?: string; onPress?: () => void }) => <TextButton label={label} onPress={onPress} />;
export const Napkin = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <PlaceContext value="napkin"><Glass style={style}>{children}</Glass></PlaceContext>
);

export { Ambient, Glass };

const S = StyleSheet.create({
  title: { fontFamily: F.display, fontSize: TYPE.display, lineHeight: 48, letterSpacing: -0.4 },
  loud: { fontFamily: F.display, fontSize: TYPE.heading, lineHeight: 32 },
  dream: { fontFamily: F.displaySoft, fontSize: TYPE.heading, lineHeight: 32 },
  head: { fontFamily: F.bold, fontSize: TYPE.heading, lineHeight: 32 },
  body: { fontFamily: F.text, fontSize: TYPE.body, lineHeight: 24 },
  strong: { fontFamily: F.bold, fontSize: TYPE.body, lineHeight: 24 },
  small: { fontFamily: F.text, fontSize: TYPE.caption, lineHeight: 16 },
  button: { minHeight: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.md, paddingVertical: SPACE.sm },
  chip: { minHeight: 44, borderRadius: 16, borderWidth: 1, paddingHorizontal: SPACE.sm, justifyContent: 'center' },
  step: { width: 48, height: 48, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  field: { borderRadius: 16, borderWidth: 1, padding: SPACE.sm, fontFamily: F.text, fontSize: TYPE.body, lineHeight: 24, minHeight: 48 },
});
