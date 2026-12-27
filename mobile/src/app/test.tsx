import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, Close, Column, Crumb, Gap, goBack, Napkin, Page, Screen, T, TextButton, Thing, Top, Wrap } from '../ui/kit';
import { Nights } from '../ui/Nights';
import { Table } from '../ui/Table';
import { C, useWide } from '../ui/theme';
import { actions, useStore } from '../lib/store';
import { canTest, capital, exposureById, exposureFor, experimentResult, NOUN, OUTCOMES, verdict } from '../lib/patterns';
import { addDays, dayKeyOf, weekday } from '../lib/time';

const COUNTS: Record<string, string> = {
  'coffee-late': 'Your morning cup is fine every day.', 'sweet-evening': 'Sweets before 6 pm are fine every day.', 'dairy-evening': 'Before 6 pm it’s fine every day.',
};

function Running() {
  const wide = useWide(); const inset = useSafeAreaInsets();
  const s = useStore(); const x = s.experiment!; const ex = exposureById(x.exposure)!; const today = dayKeyOf(new Date()); const last = x.plan[x.plan.length - 1].key; const over = today > last; const [sure, setSure] = useState(false);
  const outcome = OUTCOMES[s.lens][0]; const r = experimentResult(x, s, outcome); const result = { id: x.id, label: ex.label, endedKey: today, outcome, ...r };
  const now = x.plan.findIndex((d) => d.key === today);
  const said = over ? 'Here’s what you found.' : now < 0 ? `Starts ${x.startKey === addDays(today, 1) ? 'tomorrow' : weekday(x.startKey)}.` : x.plan[now].avoid ? 'Skip it today.' : 'Have it today.';
  return (
    <Page place="butter">
      <Top max={wide ? 1168 : 620}><Close label="Back" /></Top>
      <Column max={wide ? 1168 : 620} style={{ flex: 1, paddingHorizontal: 22, paddingBottom: Math.max(inset.bottom, 30) }}>
        <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column', gap: wide ? 60 : 18 }}>
          <View style={{ flex: wide ? 1 : undefined, gap: 18 }}>
            <T look="title" adjustsFontSizeToFit style={{ fontSize: over ? 48 : wide ? 110 : 70, lineHeight: over ? 52 : wide ? 116 : 76, letterSpacing: -1 }}>{said}</T>
            {over ? <View style={{ gap: 10 }}><T style={{ fontSize: 21, lineHeight: 30 }}>{verdict(result)}</T><T>Based on {r.have} nights with {ex.label} and {r.skip} without.</T></View>
              : <T style={{ fontSize: 20, lineHeight: 29 }}>{now >= 0 && x.plan[now].avoid ? `No ${ex.label}.` : `${capital(ex.label)}, as you normally would.`} {COUNTS[x.exposure] ?? ''}</T>}
          </View>
          <View style={{ flex: wide ? undefined : 1, justifyContent: 'flex-end', marginLeft: -14, minHeight: 200 }}><Thing kind={ex.kind} size={wide ? 340 : 200} bites={over ? 3 : now >= 0 && !x.plan[now].avoid ? 1 : 0} /></View>
        </View>
        <Gap h={18} />
        <Nights of={x.plan.length} colors={x.plan.filter((d) => d.key <= today).map((d) => (d.avoid ? C.milk : C.crust))} label={`${r.have} nights with and ${r.skip} nights without followed the plan so far`} />
        <Gap h={14} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Crumb n={2} size={17} color={C.crust} /><T look="small">Have it</T><View style={{ width: 8 }} /><Crumb n={4} size={17} color={C.milk} /><T look="small">Skip it</T></View>
        <Gap h={10} />
        {over ? <Button label="Keep this result" onPress={() => { actions.finishExperiment(result); goBack(); }} /> : <>
          <T>{now < 0 ? 'Day' : `Day ${now + 1} of`} {now < 0 ? '1 is on its way.' : `${x.plan.length}.`} Tomorrow stays a secret, so you can’t plan around it.</T>
          {sure ? <View style={{ gap: 10, marginTop: 14 }}><T look="strong">Stop now? What you have so far is kept, but it probably won’t be enough for an answer.</T><Button danger label="Stop the test" onPress={() => { actions.finishExperiment(result); goBack(); }} /><Button quiet label="Keep going" onPress={() => setSure(false)} /></View> : <TextButton label="Stop this test" onPress={() => setSure(true)} />}
        </>}
      </Column>
    </Page>
  );
}

export default function Test() {
  const p = useLocalSearchParams<{ x?: string }>(); const s = useStore(); const [id, setId] = useState(p.x && exposureById(p.x) && canTest(exposureById(p.x)!.kind) ? p.x : undefined); const today = dayKeyOf(new Date()); const [start, setStart] = useState(today);
  if (s.experiment) return <Running />;
  const ex = id ? exposureById(id) : undefined;
  if (!ex) return (
    <Screen><Close label="Back" /><Gap h={8} /><T look="title">What do you want to test?</T><Gap h={8} /><T soft>Pick something you can have or leave. Stress and alcohol aren’t here: nobody can schedule stress, and we won’t ask you to drink.</T><Gap h={26} />
      <Table start={99} only={(k) => canTest(k) && !!exposureFor(k)} onPick={(k) => setId(exposureFor(k)!.id)} /></Screen>
  );
  return (
    <Screen footer={<Button label="Start the test" onPress={() => { actions.startExperiment(ex.id, start); if (router.canGoBack()) router.dismissTo('/'); else router.replace('/'); }} />}>
      <TextButton label="Back" onPress={() => (p.x ? goBack() : setId(undefined))} /><Gap h={8} />
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}><Thing kind={ex.kind} size={84} bites={1} /><T look="title" style={{ flex: 1 }}>Test {ex.label}</T></View><Gap h={22} />
      <T>It takes 28 days. Each day the app tells you to have it or skip it: 14 of each, drawn at random in pairs, so weekends and moods even out. You log and answer in the morning as usual.</T>
      {COUNTS[ex.id] ? <><Gap h={14} /><T look="strong">{COUNTS[ex.id]}</T></> : null}
      <Gap h={14} /><T>At the end we compare your {NOUN[OUTCOMES[s.lens][0]]}. A missed day doesn’t ruin it. It just doesn’t count.</T>
      <Gap h={28} /><T look="head">When do you start?</T><Gap h={12} /><Wrap><Chip radio label="Today" on={start === today} onPress={() => setStart(today)} /><Chip radio label="Tomorrow" on={start !== today} onPress={() => setStart(addDays(today, 1))} /></Wrap>
      <Gap h={30} /><Napkin><T look="strong">Only test what’s safe to change.</T><Gap h={4} /><T>Never skip or add medicine for this. If you have an allergy, are pregnant, or eating is a difficult subject for you, pick something else or talk to a doctor first.</T></Napkin>
    </Screen>
  );
}
