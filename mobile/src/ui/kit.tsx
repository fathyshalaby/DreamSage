import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { router } from 'expo-router';
import type { DayKind } from '../lib/types';
import { SHAPES } from './shapes';
import { C, F } from './theme';

export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

type Look = 'title' | 'dream' | 'head' | 'body' | 'strong' | 'small';
export function T({ look = 'body', color = C.paper, style, ...p }: TextProps & { look?: Look; color?: string }) {
  return <Text maxFontSizeMultiplier={1.6} {...(look === 'title' ? { role: 'heading' as const } : {})} {...p} style={[S[look], { color }, style]} />;
}

export function Screen({ children, bg = C.shade, pad = true, footer }: { children: React.ReactNode; bg?: string; pad?: boolean; footer?: React.ReactNode }) {
  const i = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: pad ? i.top + 20 : 0, paddingHorizontal: pad ? 22 : 0, paddingBottom: 40 }}>{children}</ScrollView>
      {footer ? <View style={{ paddingHorizontal: 22, paddingTop: 12, paddingBottom: Math.max(i.bottom, 18), backgroundColor: bg }}>{footer}</View> : null}
    </View>
  );
}

export function Button({ label, onPress, tone = 'lamp', disabled }: { label: string; onPress: () => void; tone?: 'lamp' | 'belt' | 'quiet' | 'ink'; disabled?: boolean }) {
  const bg = { lamp: C.lamp, belt: C.belt, quiet: 'transparent', ink: C.ink }[tone];
  const fg = tone === 'quiet' ? C.sky : tone === 'ink' ? C.paper : C.ink;
  return (
    <Pressable role="button" aria-disabled={disabled} disabled={disabled} onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [S.button, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, tone === 'quiet' && { borderWidth: 1.5, borderColor: C.slate }]}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: F.dayBold, fontSize: 16.5, color: fg }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress, kind, dark }: { label: string; on?: boolean; onPress: () => void; kind?: DayKind; dark?: boolean }) {
  const fg = on ? C.ink : dark ? C.ink : C.paper;
  return (
    <Pressable role="button" aria-pressed={!!on} onPress={() => { tap(); onPress(); }}
      style={[S.chip, dark ? { backgroundColor: '#FFFFFF66' } : { backgroundColor: C.slate }, on && { backgroundColor: dark ? C.lamp : C.belt }]}>
      {kind ? <Shape kind={kind} size={19} color={on ? C.ink : C.lamp} /> : null}
      <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: F.dayMid, fontSize: 15, color: fg }}>{label}</Text>
    </Pressable>
  );
}
export const Wrap = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }, style]}>{children}</View>;

export const Shape = ({ kind, size = 24, color = C.lamp }: { kind: DayKind; size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><Path d={SHAPES[kind]} fill={color} fillRule="evenodd" /></Svg>
);

/** Five steps with a word at each end. No number is shown: this is how it felt, not a score. */
export function Scale({ value, onChange, low, high, label }: { value?: number; onChange: (n: number) => void; low: string; high: string; label: string }) {
  return (
    <View role="radiogroup" aria-label={label}>
      <View style={{ flexDirection: 'row', gap: 7 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} role="radio" aria-checked={value === n} aria-label={`${n} of 5, from ${low} to ${high}`} onPress={() => { tap(); onChange(n); }}
            style={{ flex: 1, height: 54, justifyContent: 'flex-end' }}>
            <View style={{ height: 16 + n * 7.6, borderRadius: 7, backgroundColor: value === n ? C.belt : value && n < value ? '#8A7C8E' : C.slate }} />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
        <T look="small" color={C.haze}>{low}</T><T look="small" color={C.haze}>{high}</T>
      </View>
    </View>
  );
}

export function TimeField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const step = (min: number) => {
    const [h, m] = value.split(':').map(Number); const t = (h * 60 + m + min + 1440) % 1440; tap();
    onChange(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  };
  const b = (txt: string, min: number, name: string) => (
    <Pressable role="button" aria-label={`${label}, ${name}`} onPress={() => step(min)} style={S.step}><Text style={{ color: C.paper, fontSize: 22, fontFamily: F.dayMid }}>{txt}</Text></Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <T style={{ flex: 1 }}>{label}</T>
      {b('−', -15, '15 minutes earlier')}
      <T look="strong" aria-live="polite" style={{ width: 70, textAlign: 'center', fontSize: 20, fontVariant: ['tabular-nums'] }}>{value}</T>
      {b('+', 15, '15 minutes later')}
    </View>
  );
}

export function Field({ dark, style, ...p }: TextInputProps & { dark?: boolean }) {
  const [f, setF] = useState(false);
  return <TextInput placeholderTextColor={dark ? '#5B5468' : C.haze} {...p} onFocus={() => setF(true)} onBlur={() => setF(false)}
    style={[S.field, dark ? { backgroundColor: '#FFFFFF73', color: C.ink } : { backgroundColor: C.ink, color: C.paper }, { borderColor: f ? (dark ? C.ink : C.lamp) : 'transparent' }, style]} />;
}

export const Gap = ({ h = 20 }: { h?: number }) => <View style={{ height: h }} />;
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
export const Close = ({ color = C.sky, label = 'Close' }: { color?: string; label?: string }) => (
  <Pressable role="button" onPress={goBack} hitSlop={14} style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}><T look="strong" color={color}>{label}</T></Pressable>
);

const S = StyleSheet.create({
  title: { fontFamily: F.dayHeavy, fontSize: 31, lineHeight: 35, letterSpacing: -0.7 },
  dream: { fontFamily: F.night, fontSize: 25, lineHeight: 34 },
  head: { fontFamily: F.dayBold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  body: { fontFamily: F.day, fontSize: 16.5, lineHeight: 24 },
  strong: { fontFamily: F.dayBold, fontSize: 16.5, lineHeight: 23 },
  small: { fontFamily: F.day, fontSize: 14, lineHeight: 20 },
  button: { minHeight: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 8 },
  step: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.slate, alignItems: 'center', justifyContent: 'center' },
  field: { borderRadius: 14, borderWidth: 2, padding: 15, fontFamily: F.day, fontSize: 16.5, minHeight: 52 },
});
