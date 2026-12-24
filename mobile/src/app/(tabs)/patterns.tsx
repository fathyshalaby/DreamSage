import { useMemo } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Gap, Screen, Shape, T } from '../../ui/kit';
import { C } from '../../ui/theme';
import { actions, useStore } from '../../lib/store';
import { describe, experimentResult, findPatterns, MIN_NIGHTS, OUTCOMES, type Pattern } from '../../lib/patterns';
import { KINDS } from '../../lib/kinds';
import { dayKeyOf } from '../../lib/time';

function Bars({ p }: { p: Pattern }) {
  const rate = p.outcome === 'nightmare' || p.outcome === 'headache'; const max = rate ? 1 : 5;
  const row = (name: string, v: number, color: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 7 }}>
      <T look="small" color={C.sky} style={{ width: 62 }}>{name}</T>
      <View style={{ flex: 1, height: 14, borderRadius: 7, backgroundColor: C.ink }}><View style={{ width: `${Math.max(3, (v / max) * 100)}%`, height: 14, borderRadius: 7, backgroundColor: color }} /></View>
      <T look="small" style={{ width: 44, textAlign: 'right' }}>{rate ? `${Math.round(v * 100)}%` : v.toFixed(1)}</T>
    </View>
  );
  return <View aria-hidden>{row('With', p.withMean, C.belt)}{row('Without', p.withoutMean, C.haze)}</View>;
}

export default function Patterns() {
  const s = useStore();
  const all = useMemo(() => findPatterns(s, OUTCOMES[s.lens]), [s.events, s.nights, s.closedDays, s.lens]);
  const found = all.filter((p) => p.level === 'lead'); const maybe = all.filter((p) => p.level === 'maybe').slice(0, 3);
  const none = all.filter((p) => p.level === 'none').length;
  const seen = new Set<string>(); const gathering = all.filter((p) => p.level === 'gathering' && !seen.has(p.exposure.id) && seen.add(p.exposure.id)).slice(0, 5);
  const main = OUTCOMES[s.lens][0];
  const x = s.experiment; const res = x && experimentResult(x, s, main);
  const over = x && dayKeyOf(new Date()) > x.plan[x.plan.length - 1].key;
  const start = (p: Pattern) => (x ? null : <><Gap h={14} /><Button tone="quiet" label="Test it for four weeks" onPress={() => { actions.startExperiment(p.exposure.kind); router.navigate('/'); }} /></>);
  return (
    <Screen>
      <T look="title">Patterns</T><Gap h={8} />
      <T color={C.sky}>{all.length ? 'These are things that happen together. A test tells you whether one causes the other.' : `Log your days and check in each morning. Comparisons start at ${MIN_NIGHTS} nights with something and ${MIN_NIGHTS} without.`}</T>
      {x && res ? (
        <View style={{ marginTop: 26, backgroundColor: C.belt, borderRadius: 22, padding: 20 }}>
          <T look="head" color={C.ink}>Your test: {KINDS[x.kind].label.toLowerCase()}</T><Gap h={6} />
          <T color={C.ink}>{!res.ready ? `${res.have} nights with, ${res.skip} without so far. ${over ? 'Not enough nights followed the plan to say.' : 'We’ll compare when there are enough.'}`
            : !over ? 'Going well. The result opens when all four weeks are in, so an early swing doesn’t mislead you.'
            : res.p < 0.05 ? `Tested by you: it made a difference to your ${main === 'nightmare' ? 'nightmares' : 'mornings'}.` : 'Tested by you: no clear difference. You can probably stop worrying about it.'}</T>
          <Gap h={14} /><Button tone="ink" label={over ? 'Finish this test' : 'Stop this test'} onPress={actions.stopExperiment} />
        </View>
      ) : null}
      {found.length ? <><Gap h={32} /><T look="head" color={C.belt}>Possible patterns</T></> : null}
      {found.map((p, n) => { const d = describe(p); return (
        <View key={p.id} style={{ marginTop: 20 }}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}><Shape kind={p.exposure.kind} size={28} color={C.lamp} /><T look="head" style={{ flex: 1 }}>{d.headline}</T></View>
          <Gap h={6} /><Bars p={p} /><T look="small" color={C.haze} style={{ marginTop: 8 }}>{d.detail}</T>{found.findIndex((q) => q.exposure.id === p.exposure.id) === n ? start(p) : null}
        </View>); })}
      {maybe.length ? <><Gap h={34} /><T look="head">Worth watching</T>{maybe.map((p) => { const d = describe(p); return <View key={p.id} style={{ marginTop: 12 }}><T>{d.headline}</T><T look="small" color={C.haze}>{d.detail}</T></View>; })}</> : null}
      {none ? <><Gap h={34} /><T look="head">No clear link</T><T color={C.haze} style={{ marginTop: 6 }}>{none} other comparisons showed nothing solid. That’s useful too: most things we suspect turn out not to matter.</T></> : null}
      {gathering.length ? <><Gap h={34} /><T look="head">Not enough nights yet</T>{gathering.map((p) => { const d = describe(p); return <View key={p.id} style={{ marginTop: 12 }}><T>{d.headline}</T><T look="small" color={C.haze}>{d.detail}</T></View>; })}</> : null}
      {found.length ? <><Gap h={34} /><Button label="Make a card to share" onPress={() => router.push('/share')} /></> : null}
    </Screen>
  );
}
