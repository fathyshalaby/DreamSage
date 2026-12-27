import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Close, Column, Field, Gap, goBack, On, T, Thing, thud } from '../ui/kit';
import { Talk } from '../ui/Talk';
import { F, useWide } from '../ui/theme';
import { useVoice } from '../lib/voice';
import { labelOf, needsWords } from '../lib/kinds';
import { readDay, type Found } from '../lib/tell';
import { connect } from '../lib/connect';
import { actions, getState, useStore } from '../lib/store';
import { atTime, dayKeyOf, PARTS, weekday } from '../lib/time';

type Item = Found & { id: string };
const said = (f: Found) => { const part = PARTS.find(([, t]) => t === f.time)?.[0]; return f.sure ? part ?? f.time : `${part ?? f.time}?`; };

/** The whole day in one go, spoken or typed. What it understood is laid out while you talk, and nothing is saved until you say so. */
export default function Tell() {
  const p = useLocalSearchParams<{ day?: string; dream?: string }>(); const s = useStore(); const inset = useSafeAreaInsets(); const wide = useWide(); const today = dayKeyOf(new Date());
  const day = p.day && /^\d{4}-\d\d-\d\d$/.test(p.day) && p.day < today ? p.day : today; const now = day === today;
  const [text, setText] = useState(() => { const t = getState().telling; return t?.key === day ? t.text : ''; });
  const [flip, setFlip] = useState<Record<string, boolean>>({}); const [times, setTimes] = useState<Record<string, string>>({});
  const keep = (t: string) => { setText(t); actions.patch({ telling: t.trim() ? { key: day, text: t } : undefined }); };
  const voice = useVoice(text, keep);
  const events = s.events.filter((e) => dayKeyOf(e.at) === day); const seen = new Map<string, number>();
  const items = readDay(text, s.own).map((f): Item => { const k = `${f.kind}|${needsWords(f.kind) ? f.note : ''}`; const n = seen.get(k) ?? 0; seen.set(k, n + 1); const id = `${k}|${n}`; return times[id] ? { ...f, id, time: times[id], sure: true } : { ...f, id }; });
  const at = (f: Found) => { const d = atTime(day, f.time); return now && !f.sure && d > new Date() ? new Date() : d; };
  // Tapped this morning and told tonight is still one coffee.
  const there = (f: Item) => events.some((e) => e.kind === f.kind && (needsWords(f.kind) ? e.note === f.note : Math.abs(Date.parse(e.at) - at(f).getTime()) <= 45 * 6e4));
  const taken = (f: Item) => flip[f.id] ?? !there(f); const go = items.filter(taken);
  const later = (f: Item) => { const i = PARTS.findIndex(([, t]) => t === f.time); setTimes({ ...times, [f.id]: PARTS[(i + 1) % PARTS.length][1] }); };
  const save = () => {
    if (voice.on) voice.toggle();
    for (const f of go) actions.log(f.kind, at(f), f.note);
    actions.patch({ telling: undefined }); const d = getState().dreams.find((x) => x.id === p.dream);
    if (d) { const found = connect(d, getState().events).filter((l) => l.why === 'same').map((l) => l.event.id); actions.updateDream(d.id, { crumbs: [...new Set([...(d.crumbs ?? []), ...found])] }); }
    goBack();
  };
  return (
    <On place="table" style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          <Column max={wide ? 1168 : 680} style={{ flex: 1, paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: 24 }}>
            <Close label={text.trim() ? 'Save for later' : 'Close'} /><Gap h={6} />
            <T look="title" style={wide ? { fontSize: 56, lineHeight: 62 } : undefined}>{now ? 'How was your day?' : `How was ${weekday(day)}?`}</T><Gap h={8} />
            <T soft style={{ fontSize: 18, lineHeight: 26 }}>What you had, what you did, and what mattered to you. That last one is what dreams like best.</T>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 72 : 0, flex: wide ? 1 : undefined }}>
              <Field multiline grow={!wide} value={text} onChangeText={(t) => { voice.typed(t); keep(t); }} aria-label="Your day" textAlignVertical="top" placeholder={'Coffee at eight and again at four. Argued with my sister. Gym after work, then pizza.'}
                style={{ flex: wide ? 1.2 : undefined, minHeight: items.length ? 120 : 210, backgroundColor: 'transparent', borderColor: 'transparent', paddingHorizontal: 0, fontFamily: F.light, fontSize: 26, lineHeight: 37 }} />
              <View style={{ flex: wide ? 1 : undefined, paddingTop: 14 }} aria-live="polite">
                {items.length ? <><T look="loud">{items.length === 1 ? 'That’s one thing' : `That’s ${items.length} things`}</T><T soft>Tap a picture to leave it out, or a time to change it.</T><Gap h={12} /></> : null}
                {items.map((f) => { const on = taken(f); const big = needsWords(f.kind) ? f.note! : labelOf(f.kind); return (
                  <View key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 66 }}>
                    <Pressable role="checkbox" aria-checked={on} aria-label={`${big}, ${said(f)}`} onPress={() => { thud(); setFlip({ ...flip, [f.id]: !on }); }} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, opacity: on ? 1 : 0.45 }}>
                      <Thing kind={f.kind} size={54} bites={on ? 1 : 0} />
                      <View style={{ flex: 1 }}><T look="strong" style={{ textDecorationLine: on ? 'none' : 'line-through' }} numberOfLines={3}>{big}</T>{there(f) && !flip[f.id] ? <T look="small" soft>Already on the table</T> : f.note && f.note !== big ? <T look="small" soft numberOfLines={2}>{f.note}</T> : null}</View>
                    </Pressable>
                    <Pressable role="button" aria-label={`When: ${said(f)}. Change`} hitSlop={6} onPress={() => later(f)} style={{ minHeight: 48, justifyContent: 'center' }}><T style={{ textDecorationLine: 'underline' }}>{said(f)}</T></Pressable>
                  </View>); })}
              </View>
            </View>
          </Column>
        </ScrollView>
        <Column max={wide ? 1168 : 680} style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: Math.max(inset.bottom, 18), gap: 12 }}>
          <Talk voice={voice} idle={text.trim() ? 'Tap to say more.' : 'Tap and talk. It gets sorted as you go.'} typing="Type it the way you’d say it. It gets sorted as you go." />
          <Button disabled={!go.length} label={go.length ? `Put ${go.length === 1 ? 'it' : `${go.length} things`} on the table` : items.length ? 'Nothing picked' : 'Say or write something first'} onPress={save} />
        </Column>
      </KeyboardAvoidingView>
    </On>
  );
}
