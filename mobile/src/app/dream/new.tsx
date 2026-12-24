import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { Button, Chip, Close, Field, Gap, Screen, T, Wrap } from '../../ui/kit';
import { C, F } from '../../ui/theme';
import { actions } from '../../lib/store';
import { addDays, dayKeyOf } from '../../lib/time';
import { findSymbols, SYMBOLS } from '../../lib/dreams';
import type { Feeling } from '../../lib/types';

const FEELINGS: [Feeling, string][] = [['calm', 'Calm'], ['happy', 'Happy'], ['strange', 'Strange'], ['sad', 'Sad'], ['anxious', 'Anxious'], ['scared', 'Scared']];

export default function NewDream() {
  const [text, setText] = useState(''); const [picked, setPicked] = useState<string[]>([]); const [all, setAll] = useState(false);
  const [feeling, setFeeling] = useState<Feeling>(); const [nightmare, setNightmare] = useState(false); const [lucid, setLucid] = useState(false);
  const found = useMemo(() => findSymbols(text), [text]);
  const on = new Set([...picked, ...found]);
  const can = text.trim().length > 0 || picked.length > 0;
  const list = all ? SYMBOLS : SYMBOLS.filter((s, i) => i < 9 || on.has(s.id));
  return (
    <Screen bg={C.belt} footer={<Button tone="ink" disabled={!can} label={can ? 'Keep this dream' : 'Write or tap something'} onPress={() => {
      const id = actions.saveDream({ nightKey: addDays(dayKeyOf(new Date()), -1), text: text.trim(), feeling, nightmare, lucid, symbols: picked });
      router.replace(`/dream/${id}`);
    }} />}>
      <Close color={C.ink} /><Gap h={8} />
      <T look="dream" color={C.ink} role="heading" style={{ fontSize: 32, lineHeight: 40 }}>What did you dream?</T><Gap h={14} />
      <Field dark multiline autoFocus value={text} onChangeText={setText} aria-label="Your dream" textAlignVertical="top"
        placeholder="Fragments are fine. Tap the microphone on your keyboard to say it instead." style={{ minHeight: 170, fontFamily: F.night, fontSize: 20, lineHeight: 29 }} />
      <Gap h={26} /><T look="head" color={C.ink}>Was any of this in it?</T><Gap h={12} />
      <Wrap>
        {list.map((s) => <Chip key={s.id} dark label={s.label} on={on.has(s.id)} onPress={() => setPicked((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : [...p, s.id]))} />)}
        {all ? null : <Chip dark label="Show more" onPress={() => setAll(true)} />}
      </Wrap>
      <Gap h={28} /><T look="head" color={C.ink}>How did it leave you feeling?</T><Gap h={12} />
      <Wrap>{FEELINGS.map(([id, l]) => <Chip key={id} dark label={l} on={feeling === id} onPress={() => setFeeling(id)} />)}</Wrap>
      <Gap h={28} />
      <Wrap><Chip dark label="It was a nightmare" on={nightmare} onPress={() => setNightmare(!nightmare)} /><Chip dark label="I knew I was dreaming" on={lucid} onPress={() => setLucid(!lucid)} /></Wrap>
    </Screen>
  );
}
