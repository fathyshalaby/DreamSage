import { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Close, Column, Field, Gap, goBack, On, Page, Screen, T, TextButton } from '../../ui/kit';
import { CameFrom, DreamText, Helpline, HowSlept } from '../../ui/Reading';
import { useWide } from '../../ui/theme';
import { labelOf, needsWords } from '../../lib/kinds';
import { going, seenBy } from '../../lib/closer';
import { connect } from '../../lib/connect';
import { actions, useStore } from '../../lib/store';
import { dayKeyOf, shortDay } from '../../lib/time';
import { mentionsCrisis, readDream, symbol, whatGetsIn } from '../../lib/dreams';
import { FEELINGS } from './about';

export default function DreamPage() {
  const { id } = useLocalSearchParams<{ id: string }>(); const s = useStore(); const d = s.dreams.find((x) => x.id === id);
  const inset = useSafeAreaInsets(); const wide = useWide(); const [i, setI] = useState(0); const [sure, setSure] = useState(false);
  if (!d) return <Screen place="bed"><Close label="Back" /><Gap /><T>This dream isn’t here any more.</T></Screen>;
  const { questions: asks, recurring } = readDream(d, s.dreams); const read = d.reading; const questions = read ? [read.question, ...asks] : asks; const q = questions[i % questions.length]; const answers = d.answers ?? [];
  const write = (a: string) => actions.updateDream(d.id, { answers: [...answers.filter((x) => x.q !== q), ...(a ? [{ q, a }] : [])] });
  const links = connect(d, s.events); const seen = seenBy(d, s.events); const covered = new Set(seen.map((l) => l.event.id)); const maybe = links.filter((l) => !d.crumbs?.includes(l.event.id) && !covered.has(l.event.id)).slice(0, 3); const night = s.nights.find((n) => n.key === d.nightKey); const day = s.events.filter((e) => dayKeyOf(e.at) === d.nightKey);
  const crumbs = s.events.filter((e) => d.crumbs?.includes(e.id) && !covered.has(e.id)); const others = answers.filter((x) => x.q !== q);
  const about = [FEELINGS.find(([f]) => f === d.feeling)?.[1], d.nightmare && 'Nightmare', d.lucid && 'Knew I was dreaming'].filter(Boolean).join(', ');
  const times = new Map(whatGetsIn(s.dreams, s.events).map((x) => [x.kind, x.times]));
  const dream = (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Close label="Back" /><View style={{ flexDirection: 'row', gap: 22 }}><TextButton label="Edit" onPress={() => router.push(`/dream/new?id=${d.id}`)} /><TextButton label="Share" name="Share a card" onPress={() => router.push(`/share?dream=${d.id}`)} /></View></View>
      <Gap h={8} /><T soft>Night of {shortDay(d.nightKey)}{about ? `. ${about}` : ''}</T><Gap h={8} />
      {d.title ? <><T look="title" style={{ fontSize: wide ? 40 : 30, lineHeight: wide ? 46 : 34 }}>{d.title}</T><Gap h={10} /></> : null}
      <DreamText text={d.text || d.symbols.map((x) => symbol(x)?.label).join(', ')} links={[...links, ...seen]} style={{ fontSize: wide ? 36 : 27, lineHeight: wide ? 50 : 38 }} />
      {mentionsCrisis(d.text) || d.reading?.care ? <Helpline /> : null}
      <Gap h={22} />
      {crumbs.length ? <><T look="loud">What your day left in it</T><Gap h={16} /></> : null}
      {crumbs.map((e) => { const n = times.get(e.kind) ?? 1; return <View key={e.id}><CameFrom event={e} link={links.find((l) => l.event.id === e.id)} night={d.nightKey} feeling={d.feeling} />{n > 1 && !needsWords(e.kind) ? <T look="small" soft style={{ marginTop: -14, marginBottom: 16, marginLeft: 82 }}>{labelOf(e.kind)}, in {n} of your dreams so far.</T> : null}</View>; })}
      {maybe.length ? <><T look="loud" style={{ marginTop: crumbs.length ? 8 : 0 }}>{crumbs.length ? 'Maybe this too' : 'Could it be from this?'}</T><Gap h={16} />{maybe.map((l) => <CameFrom key={l.event.id} event={l.event} link={l} night={d.nightKey} feeling={d.feeling} onYes={() => actions.updateDream(d.id, { crumbs: [...(d.crumbs ?? []), l.event.id] })} />)}</> : null}
      {!day.length ? <View style={{ marginBottom: 10 }}><T>There’s nothing from the day before yet, so there’s nothing to look for in here.</T><TextButton label="Say what it was like" onPress={() => router.push(`/tell?day=${d.nightKey}&dream=${d.id}`)} /></View> : !crumbs.length && !maybe.length && !seen.length ? <T>Nothing from the week before stands out in this one. Dreams make things up too.</T> : null}
      {read ? (
        <View style={{ marginTop: 10, marginBottom: 10 }}>
          <T look="loud">What the AI sees in it</T><Gap h={4} />
          <T soft>{read.care && !read.thread && !seen.length ? 'It didn’t look for links this time.' : d.source === 'example' ? 'A made-up example of what it writes. It guesses, so keep what fits.' : 'Written by AI. It guesses, so keep what fits.'}</T><Gap h={14} />
          {read.thread ? <><T style={{ fontSize: 20, lineHeight: 30 }}>{read.thread}</T><Gap h={20} /></> : null}
          {seen.map((l) => <CameFrom key={l.event.id} event={l.event} link={l} night={d.nightKey} onYes={d.crumbs?.includes(l.event.id) ? undefined : () => actions.updateDream(d.id, { crumbs: [...(d.crumbs ?? []), l.event.id] })} />)}
          {!read.thread && !seen.length && !read.care ? <T>It didn’t find your week in this one. It did have a question for you.</T> : null}
          <TextButton label="Remove what the AI wrote" onPress={() => { setI(0); actions.updateDream(d.id, { reading: undefined }); }} />
        </View>
      ) : null}
      <TextButton label={d.crumbs?.length || about ? 'Change what was in it' : 'Were there crumbs from your day in it?'} name="Change how it felt and what was in it" onPress={() => router.push(`/dream/about?id=${d.id}&edit=1`)} />
      {!read && d.text && going(d, s.events).length ? (
        <View style={{ marginTop: 14, marginBottom: 14, gap: 10, alignItems: 'flex-start' }}>
          <Button quiet label="Let an AI look closer" onPress={() => router.push(`/dream/closer?id=${d.id}`)} />
          <T soft>It looks for links that don’t share a word. You see what would go out first.</T>
        </View>
      ) : null}
      {night?.quality !== undefined ? <View style={{ marginTop: 18, marginBottom: 8 }}><T look="loud">And the night itself</T><Gap h={14} /><HowSlept night={night} day={day} /></View> : null}
      {recurring.length ? <T soft style={{ marginTop: 8 }}>You’ve been here before: {recurring.map((x) => `${symbol(x.id)?.label.toLowerCase()} in ${x.times} dreams`).join(', ')}.</T> : null}
    </>
  );
  const question = (
    <>
      <T look="title" aria-level={2} aria-live="polite" style={wide ? { fontSize: 44, lineHeight: 49 } : { fontSize: 32, lineHeight: 36 }}>{q}</T><Gap h={18} />
      <Field key={q} multiline defaultValue={answers.find((x) => x.q === q)?.a ?? ''} onChangeText={write} aria-label={q} textAlignVertical="top" placeholder="Write as much or as little as you like" style={{ minHeight: 128, borderRadius: 4 }} />
      {questions.length > 1 ? <TextButton label="Ask me something else" onPress={() => setI(i + 1)} /> : <Gap h={12} />}
      <T look="small" soft style={{ marginTop: 6 }}>{read && q === read.question && d.source !== 'example' ? 'The AI wrote this one from your dream and your week. ' : ''}We ask instead of telling you what it means, because no symbol means the same thing to everyone.</T>
      {others.map((x) => <View key={x.q} style={{ marginTop: 22 }}><T soft>{x.q}</T><T style={{ marginTop: 4 }}>{x.a}</T></View>)}
      <Gap h={30} />
      {sure ? <View style={{ gap: 10 }}><T look="strong">Delete this dream for good?</T><Button danger label="Delete it" onPress={() => { actions.removeDream(d.id); goBack(); }} /><Button quiet label="Keep it" onPress={() => setSure(false)} /></View> : <TextButton label="Delete this dream" onPress={() => setSure(true)} />}
    </>
  );
  const pad = { paddingTop: inset.top + 18, paddingHorizontal: wide ? 56 : 22, paddingBottom: 26 };
  return (
    <Page place="bed">
      <View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}>
        <View style={{ flexGrow: 1, flexBasis: wide ? 0 : 'auto', ...pad }}><Column max={680}>{dream}</Column></View>
        <On place="butter" style={{ flexGrow: wide ? 1 : 0, flexBasis: wide ? 0 : 'auto', ...pad, paddingTop: wide ? 76 : 28, paddingBottom: Math.max(inset.bottom, 30) }}><Column max={620}>{question}</Column></On>
      </View>
    </Page>
  );
}
