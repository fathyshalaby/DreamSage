import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Chip, Close, Gap, goBack, Scale, Screen, T, TimeField, Wrap } from '../ui/kit';
import { C } from '../ui/theme';
import { actions, getState } from '../lib/store';
import { addDays, atTime, clock, dayKeyOf } from '../lib/time';

export default function CheckIn() {
  const s = getState(); const key = addDays(dayKeyOf(new Date()), -1); const old = s.nights.find((n) => n.key === key);
  const [quality, setQuality] = useState(old?.quality); const [sharp, setSharp] = useState(old?.sharp);
  const [headache, setHeadache] = useState(old?.headache); const [recalled, setRecalled] = useState(old?.recalled);
  const [nightmare, setNightmare] = useState(old?.nightmare);
  const fromHealth = !!old?.bedAt;
  const [bed, setBed] = useState(old?.bedAt ? clock(old.bedAt) : s.bedtime); const [woke, setWoke] = useState(old?.wokeAt ? clock(old.wokeAt) : '07:00');
  const [times, setTimes] = useState(fromHealth);
  const save = (thenDream: boolean) => {
    const from = atTime(key, bed); let to = atTime(addDays(key, 1), woke); if (to <= from) to = new Date(to.getTime() + 864e5);
    actions.saveNight(key, { quality, sharp, headache, recalled, nightmare: recalled === false ? false : nightmare, ...(times ? { bedAt: from.toISOString(), wokeAt: to.toISOString() } : {}) });
    thenDream ? router.replace('/dream/new') : goBack();
  };
  const yesNo = (v: boolean | undefined, set: (b: boolean) => void) => <Wrap><Chip label="Yes" on={v === true} onPress={() => set(true)} /><Chip label="No" on={v === false} onPress={() => set(false)} /></Wrap>;
  const dream = (
    <View>
      <T look="head">Do you remember a dream?</T><Gap h={12} />{yesNo(recalled, setRecalled)}
      {recalled ? <><Gap h={22} /><T look="head">Was it a nightmare?</T><Gap h={12} />{yesNo(nightmare, setNightmare)}</> : null}
    </View>
  );
  const body = (
    <View>
      <T look="head">How did you sleep?</T><Gap h={12} /><Scale label="How did you sleep" low="Badly" high="Deeply" value={quality} onChange={setQuality} />
      <Gap h={28} /><T look="head">And right now?</T><Gap h={12} /><Scale label="How do you feel now" low="Foggy" high="Sharp" value={sharp} onChange={setSharp} />
      <Gap h={28} /><T look="head">Any headache?</T><Gap h={12} />{yesNo(headache, setHeadache)}
    </View>
  );
  const wantsDream = recalled === true;
  return (
    <Screen footer={<View style={{ gap: 10 }}>
      <Button tone="belt" disabled={!quality} label={!quality ? 'Say how you slept first' : wantsDream ? 'Save and write the dream' : 'Save'} onPress={() => save(wantsDream)} />
      {wantsDream && quality ? <Button tone="quiet" label="Save without writing" onPress={() => save(false)} /> : null}
    </View>}>
      <Close /><Gap h={8} /><T look="title">Good morning</T><Gap h={26} />
      {s.lens === 'dreams' ? <>{dream}<Gap h={32} />{body}</> : <>{body}<Gap h={32} />{dream}</>}
      <Gap h={32} />
      {times ? (
        <View style={{ gap: 12 }}>
          <TimeField label="Went to sleep" value={bed} onChange={setBed} /><TimeField label="Woke up" value={woke} onChange={setWoke} />
          {fromHealth ? <T look="small" color={C.haze}>Filled in from your sleep data. Change it if it’s wrong.</T> : null}
        </View>
      ) : <Wrap><Chip label="Add sleep times" onPress={() => setTimes(true)} /></Wrap>}
    </Screen>
  );
}
