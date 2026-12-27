import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, Close, Column, Field, goBack, On, TextButton, Wrap } from '../../ui/kit';
import { Talk } from '../../ui/Talk';
import { F } from '../../ui/theme';
import { useVoice } from '../../lib/voice';
import { actions, getState } from '../../lib/store';
import { addDays, nightOf, weekday } from '../../lib/time';
import { findSymbols } from '../../lib/dreams';

const ok = (k?: string) => (k && /^\d{4}-\d\d-\d\d$/.test(k) ? k : undefined);

/** A blank page. Saved with every letter, because people fall asleep halfway. Everything else can wait until the next page. */
export default function Write() {
  const p = useLocalSearchParams<{ night?: string; then?: string; id?: string; back?: string }>(); const inset = useSafeAreaInsets();
  const [old] = useState(() => getState().dreams.find((d) => d.id === p.id));
  const [draft] = useState(() => (old ? undefined : getState().draft)); const last = nightOf(new Date());
  const [title, setTitle] = useState(old?.title ?? '');
  const [text, setText] = useState(old?.text ?? draft?.text ?? ''); const [night, setNight] = useState(old?.nightKey ?? (draft?.text ? draft.nightKey : ok(p.night) ?? last)); const [pick, setPick] = useState(false);
  const keep = (t: string, k = night) => { setText(t); if (!old) actions.patch({ draft: t.trim() ? { text: t, nightKey: k } : undefined }); };
  const voice = useVoice(text, (t) => keep(t));
  const day = night === last ? 'Last night' : `The night of ${weekday(night)}`;
  const next = () => {
    if (voice.on) voice.toggle();
    if (old) { actions.updateDream(old.id, { title: title.trim() || undefined, text: text.trim(), nightKey: night, symbols: findSymbols(`${title} ${text}`) }); return p.back ? router.replace(`/dream/about?id=${old.id}${p.then ? `&then=${p.then}` : ''}`) : goBack(); }
    const id = actions.saveDream({ nightKey: night, title: title.trim() || undefined, text: text.trim() }); router.replace(`/dream/about?id=${id}${p.then ? `&then=${p.then}` : ''}`);
  };
  return (
    <On place="bed" style={{ flex: 1 }}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Column max={680} style={{ flex: 1, paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: Math.max(inset.bottom, 18) }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Close label={p.back ? 'Close' : old ? 'Cancel' : text.trim() ? 'Save for later' : 'Close'} /><TextButton label={day} name={`${day}. Change night`} onPress={() => setPick(!pick)} /></View>
          {pick ? <Wrap style={{ marginVertical: 12 }}>{[0, 1, 2, 3, 4, 5, 6].map((i) => addDays(last, -i)).map((k, i) => <Chip key={k} radio label={i ? weekday(k) : 'Last night'} on={k === night} onPress={() => { setNight(k); setPick(false); keep(text, k); }} />)}</Wrap> : null}
          <Field value={title} onChangeText={setTitle} aria-label="Dream title" placeholder="A short title, if you have one" maxLength={80}
            style={{ backgroundColor: 'transparent', borderColor: 'transparent', paddingHorizontal: 0, fontFamily: F.bold, fontSize: 22, marginBottom: 8 }} />
          <Field multiline autoFocus value={text} onChangeText={(t) => { voice.typed(t); keep(t); }} aria-label="Your dream" textAlignVertical="top" placeholder="What did you dream? Say it or write it. One word is enough to start with."
            style={{ flex: 1, minHeight: 120, backgroundColor: 'transparent', borderColor: 'transparent', paddingHorizontal: 0, fontFamily: F.light, fontSize: 30, lineHeight: 42 }} />
          <View style={{ paddingTop: 12, gap: 12 }}><Talk voice={voice} idle={text.trim() ? 'Saved as you go. Tap to say more.' : 'Tap and talk, with your eyes shut if you like.'} typing={text.trim() ? 'Saved as you type.' : 'You can also speak: tap the microphone on your keyboard.'} /><Button disabled={!text.trim()} label={p.back ? 'Next' : old ? 'Save changes' : text.trim() ? 'Next' : 'Say or write something first'} onPress={next} /></View>
        </Column>
      </KeyboardAvoidingView>
    </On>
  );
}
