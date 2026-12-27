import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Chip, Close, Field, Gap, goBack, Screen, T, TextButton, TimeField, Wrap } from '../ui/kit';
import { Table } from '../ui/Table';
import { inline, isKind, labelOf, needsWords } from '../lib/kinds';
import { actions, getState } from '../lib/store';
import { atTime, clock, dayKeyOf, PARTS, shortDay } from '../lib/time';
import type { DayKind } from '../lib/types';

/** Adds something at another time or on another day, or changes something that is already there. */
export default function Log() {
  const p = useLocalSearchParams<{ kind?: string; day?: string; id?: string; dream?: string }>();
  const [old] = useState(() => getState().events.find((e) => e.id === p.id)); const today = dayKeyOf(new Date());
  const day = old ? dayKeyOf(old.at) : p.day && /^\d{4}-\d\d-\d\d$/.test(p.day) && p.day < today ? p.day : today; const past = day !== today;
  const [kind, setKind] = useState<DayKind | undefined>(old?.kind ?? (isKind(p.kind) ? p.kind : undefined));
  const [swap, setSwap] = useState(false);
  const [time, setTime] = useState(old ? clock(old.at) : past ? '19:30' : clock(new Date())); const [exact, setExact] = useState(!past || !!old);
  const [note, setNote] = useState(old?.note ?? '');
  const [level, setLevel] = useState(old?.level ?? 3); const [minutes, setMinutes] = useState(String(old?.minutes ?? 30));
  const did = kind === 'did'; const mind = needsWords(kind); const choose = !kind || swap;
  if (p.id && !old) return <Screen><Close label="Back" /><Gap /><T>This isn’t on the table any more.</T></Screen>;
  const save = () => {
    const at = atTime(day, time);
    const extra = { ...(kind === 'stress' ? { level } : {}), ...(kind === 'screens' ? { minutes: Math.max(1, Math.min(600, Number(minutes) || 30)) } : {}) };
    if (old) actions.updateEvent(old.id, { kind: kind!, at: at.toISOString(), note: note.trim() || undefined, ...extra }); 
    else {
      const id = actions.log(kind!, at, note, 'app', extra); const d = getState().dreams.find((x) => x.id === p.dream);
      // Added from a dream, so it was in there.
      if (d) actions.updateDream(d.id, { crumbs: [...(d.crumbs ?? []), id] });
    }
    goBack();
  };
  return (
    <Screen footer={choose ? undefined : <Button label={old ? 'Save changes' : mind ? 'Add it' : `Add ${inline(kind)}`} disabled={mind && !note.trim()} onPress={save} />}>
      <Close label={old ? 'Cancel' : 'Close'} /><Gap h={6} />
      <T look="title">{choose ? 'What was it?' : did ? 'What did you do?' : mind ? 'What’s on your mind?' : labelOf(kind)}</T>
      {past ? <T soft style={{ marginTop: 4 }}>{shortDay(day)}</T> : null}
      <Gap h={22} />
      {choose ? <Table picked={kind} start={99} onPick={(k) => { setKind(k); setSwap(false); }} /> : (
        <View>
          {mind ? <><T soft>{did ? 'Things that mattered to you are the ones that turn up in dreams, the same night or up to a week later.' : 'Whatever you’re still turning over can show up in a dream. We’ll look for it in the morning.'}</T><Gap h={14} /></> : null}
          <Field autoFocus={mind && !old} multiline={mind} value={note} onChangeText={setNote} maxLength={140} aria-label={did ? 'What you did' : mind ? 'What’s on your mind' : 'A note'} placeholder={did ? 'Met my sister at the zoo' : mind ? 'The call I keep putting off' : 'A note, if it matters'} style={mind ? { minHeight: 96, textAlignVertical: 'top' } : undefined} />
          {kind === 'stress' ? <><Gap h={18} /><T look="strong">How strong was it?</T><Gap h={10} /><Wrap>{[1, 2, 3, 4, 5].map((n) => <Chip key={n} radio label={String(n)} on={level === n} onPress={() => setLevel(n)} />)}</Wrap><T look="small" soft>1 is a little tense. 5 is a day that stayed with you.</T></> : null}
          {kind === 'screens' ? <><Gap h={18} /><T look="strong">How long, roughly?</T><Gap h={10} /><Field value={minutes} onChangeText={setMinutes} keyboardType="number-pad" aria-label="Minutes of screen time" placeholder="30" /><T look="small" soft>Minutes, if you know. A guess is fine.</T></> : null}
          <Gap h={26} />
          {exact ? <TimeField label="When" value={time} onChange={setTime} /> : (<>
            <T look="strong">When, roughly?</T><Gap h={10} />
            <Wrap>{PARTS.map(([l, t]) => <Chip key={l} radio label={l} on={time === t} onPress={() => setTime(t)} />)}</Wrap><TextButton label="Set the exact time" onPress={() => setExact(true)} />
          </>)}
          <Gap h={14} /><TextButton label="It was something else" onPress={() => setSwap(true)} />
          {old ? <TextButton label="Take it off the table" onPress={() => { actions.removeEvent(old.id); if (router.canGoBack()) router.back(); else router.replace('/'); }} /> : null}
        </View>
      )}
    </Screen>
  );
}
