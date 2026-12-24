import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Gap, On, Screen, T, TextButton, Thing } from '../../ui/kit';
import { CrumbPlot } from '../../ui/CrumbPlot';
import { Nights } from '../../ui/Nights';
import { C, useWide } from '../../ui/theme';
import { useStore } from '../../lib/store';
import { canTest, capital, exposureById, exposureFor, findPatterns, MIN_NIGHTS, MIN_TOTAL, OUTCOMES, says, usableNights, verdict, type Pattern } from '../../lib/patterns';
import { dayKeyOf, shortDay } from '../../lib/time';

const need = (p: Pattern) => { const a = Math.max(0, MIN_NIGHTS - p.nWith); const b = Math.max(0, MIN_NIGHTS - p.nWithout); return [a && `${a} more with`, b && `${b} more without`].filter(Boolean).join(' and '); };
const UNIT = { sharp: 'mornings', quality: 'nights', hours: 'nights', nightmare: 'nights', headache: 'mornings' };
const under = (p: Pattern) => {
  const count = `That’s ${p.nWith} ${UNIT[p.outcome]} against ${p.nWithout}.`;
  if (p.level === 'gathering') return `Each crumb is one night. ${capital(need(p))} and we can compare.`;
  if (p.level === 'maybe') return `${count} It could still be chance.`;
  if (p.level === 'none') return `${count} That’s worth knowing too.`;
  return `${count} They go together, which doesn’t mean one causes the other.`;
};

/** One comparison: the thing, what the nights say, and the nights themselves. */
function Full({ p, first, test }: { p: Pattern; first?: boolean; test: boolean }) {
  const wide = useWide();
  const words = <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginLeft: -8 }}><Thing kind={p.exposure.kind} size={wide ? 190 : 112} bites={2} /><T look="title" aria-level={first ? 1 : 2} style={wide ? { flex: 1, fontSize: 40, lineHeight: 45 } : { flex: 1, fontSize: 27, lineHeight: 31 }}>{says(p)}</T></View>;
  const go = test && canTest(p.exposure.kind) ? <Button label="Find out with a 28-day test" onPress={() => router.push(`/test?x=${encodeURIComponent(p.exposure.id)}`)} /> : null;
  if (wide) return <View style={{ flexDirection: 'row', gap: 72 }}><View style={{ flex: 1, gap: 20 }}>{words}<T>{under(p)}</T>{go ? <View style={{ alignSelf: 'flex-start' }}>{go}</View> : null}</View><View style={{ flex: 1, maxWidth: 520 }}><CrumbPlot p={p} /></View></View>;
  return <View style={{ gap: 18 }}>{words}<CrumbPlot p={p} /><T>{under(p)}</T>{go}</View>;
}
/** A comparison with nothing to say yet, which opens to show its nights. */
function Row({ p }: { p: Pattern }) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Pressable role="button" aria-expanded={open} onPress={() => setOpen(!open)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, opacity: pressed ? 0.6 : 1 })}>
        <Thing kind={p.exposure.kind} size={56} bites={1} /><View style={{ flex: 1 }}><T look="strong">{p.level === 'gathering' ? capital(p.exposure.label) : says(p)}</T><T look="small" soft>{p.level === 'gathering' ? `Needs ${need(p)}` : `${p.nWith} against ${p.nWithout} ${UNIT[p.outcome]}`}</T></View>
      </Pressable>
      {open ? <View style={{ paddingVertical: 14, maxWidth: 520 }}><CrumbPlot p={p} /></View> : null}
    </View>
  );
}

export default function Patterns() {
  const s = useStore(); const wide = useWide(); const [more, setMore] = useState(false);
  const all = useMemo(() => findPatterns(s, OUTCOMES[s.lens]), [s.events, s.nights, s.closedDays, s.lens]); // eslint-disable-line react-hooks/exhaustive-deps -- the other fields don't change the result
  const have = Math.min(MIN_TOTAL, usableNights(s)); const ex = s.suspect && exposureFor(s.suspect); const mine = ex && all.filter((p) => p.exposure.id === ex.id);
  const suspect = mine?.find((p) => p.level === 'lead') ?? mine?.find((p) => p.outcome === OUTCOMES[s.lens][0]);
  // What the nights say comes first. The suspect leads, whatever came of it.
  const leads = [suspect, ...all.filter((p) => p.level === 'lead' && p !== suspect)].filter((p) => !!p).filter((p, i, xs) => xs.findIndex((y) => y.exposure.id === p.exposure.id) === i); const rest = all.filter((p) => !leads.includes(p));
  const x = s.experiment; const tx = x && exposureById(x.exposure); const over = x && dayKeyOf(new Date()) > x.plan[x.plan.length - 1].key;
  return (
    <Screen max={wide ? 1168 : 680}>
      {x && tx ? (
        <Pressable role="link" onPress={() => router.push('/test')} style={{ marginBottom: 34, marginHorizontal: -22, marginTop: -4 }}>
          <On place="butter" style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 22 }}><Thing kind={tx.kind} size={84} bites={over ? 3 : 1} /><View style={{ flex: 1 }}><T look="loud">{over ? 'Your test is done.' : `Testing ${tx.label}`}</T><T style={{ textDecorationLine: 'underline' }}>{over ? 'Open the result' : 'See today and the plan'}</T></View></On>
        </Pressable>
      ) : null}
      {have < MIN_TOTAL ? <View style={{ marginBottom: 44 }}><T look="title">{have ? `${have} ${have === 1 ? 'night' : 'nights'} in. ${MIN_TOTAL - have} to go.` : 'Nothing to see yet.'}</T><Gap h={18} /><Nights colors={Array(have).fill(C.crust)} of={MIN_TOTAL} label={`${have} of ${MIN_TOTAL} nights`} /><Gap h={14} /><T>{have ? '' : 'Log your day and answer in the morning. '}Nothing is called a pattern before there are {MIN_TOTAL} nights, however strong it looks.</T></View> : null}
      <View style={{ gap: wide ? 80 : 56 }}>{leads.map((p, i) => <Full key={p.id} p={p} first={i === 0 && have >= MIN_TOTAL} test={!x} />)}</View>
      {!suspect ? <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center', marginTop: leads.length ? 40 : 0 }}>{s.suspect && ex ? <Thing kind={s.suspect} size={76} /> : null}<View style={{ flex: 1 }}><T>{s.suspect && ex ? `Your suspect is ${ex.label}. Log it when it happens and it shows up here.` : 'You haven’t named a suspect.'}</T>{s.suspect && ex ? null : <TextButton label="Name one" onPress={() => router.navigate('/you')} />}</View></View> : null}
      {leads.some((p) => p.level === 'lead') ? <><Gap h={14} /><TextButton label="Share a card" onPress={() => router.push('/share')} /></> : null}
      {rest.length ? <View style={{ maxWidth: 680 }}><Gap h={46} /><T look="loud">Everything else</T><Gap h={8} />{(more ? rest : rest.slice(0, 4)).map((p) => <Row key={p.id} p={p} />)}{!more && rest.length > 4 ? <TextButton label={`Show ${rest.length - 4} more`} onPress={() => setMore(true)} /> : null}</View> : null}
      {s.results.length ? <View style={{ maxWidth: 680 }}><Gap h={46} /><T look="loud">Tests you finished</T>{s.results.map((r) => <View key={r.id} style={{ marginTop: 16 }}><T look="strong">{capital(r.label)}</T><T>{verdict(r)}</T><T look="small" soft>Ended {shortDay(r.endedKey)}</T></View>)}</View> : null}
      {!x ? <><Gap h={30} /><TextButton label="Test something else on yourself" onPress={() => router.push('/test')} /></> : null}
    </Screen>
  );
}
