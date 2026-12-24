import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Chip, Close, Field, Gap, goBack, Screen, T, TimeField, Wrap } from '../ui/kit';
import { KIND_ORDER, KINDS } from '../lib/kinds';
import { actions } from '../lib/store';
import { atTime, clock, dayKeyOf } from '../lib/time';
import type { DayKind } from '../lib/types';
import { C } from '../ui/theme';

export default function Log() {
  const p = useLocalSearchParams<{ kind?: string }>();
  const [kind, setKind] = useState<DayKind | undefined>(p.kind && p.kind in KINDS ? (p.kind as DayKind) : undefined);
  const [time, setTime] = useState(clock(new Date())); const [note, setNote] = useState('');
  return (
    <Screen footer={<Button label={kind ? `Log ${KINDS[kind].label.toLowerCase()}` : 'Choose one first'} disabled={!kind} onPress={() => {
      const at = atTime(dayKeyOf(new Date()), time);
      actions.log(kind!, at, note); router.canGoBack() ? goBack() : router.replace('/');
    }} />}>
      <Close /><Gap h={10} />
      <T look="title">What did you have or do?</T><Gap />
      <Wrap>{KIND_ORDER.map((k) => <Chip key={k} kind={k} label={KINDS[k].label} on={kind === k} onPress={() => setKind(k)} />)}</Wrap>
      <Gap h={30} /><TimeField label="When" value={time} onChange={setTime} />
      <Gap h={22} /><T color={C.sky}>Anything worth remembering?</T><Gap h={8} />
      <Field value={note} onChangeText={setNote} placeholder="Two slices, on the sofa" maxLength={140} aria-label="Note" />
    </Screen>
  );
}
