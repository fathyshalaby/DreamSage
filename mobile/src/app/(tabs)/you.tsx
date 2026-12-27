import { useEffect, useState } from 'react';
import { Platform, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Chip, Gap, Napkin, Screen, T, TextButton, TimeField, Thing, Wrap } from '../../ui/kit';
import { Table } from '../../ui/Table';
import { C, SPACE } from '../../ui/theme';
import { APP } from '../../lib/brand';
import { labelOf, needsWords } from '../../lib/kinds';
import { actions, useStore } from '../../lib/store';
import { healthAvailable, healthName, readHealth } from '../../lib/health';
import { canInstall, install, installed, isAppleTouch, onInstallChange } from '../../lib/install';
import { setReminders } from '../../lib/reminders';
import { pickBackup, saveBackup } from '../../lib/files';
import { pullJournal, pushJournal, syncAvailable } from '../../lib/sync';
import { calendarAvailable, calendarName, googleConfigured, readDeviceCalendar, readGoogleCalendar, sampleCalendarEvents } from '../../lib/calendar';

const web = Platform.OS === 'web';

export default function You() {
  const s = useStore(); const [msg, setMsg] = useState<Record<string, string>>({}); const [sure, setSure] = useState(false); const [busy, setBusy] = useState(false); const [choose, setChoose] = useState(false); const [, again] = useState(0);
  useEffect(() => onInstallChange(() => again((n) => n + 1)), []);
  const ai = s.dreams.filter((d) => d.reading && d.source !== 'example').length;
  const say = (k: string, t: string) => setMsg((m) => ({ ...m, [k]: t }));
  const attempt = async (k: string, f: () => Promise<string | void>) => { try { say(k, (await f()) ?? ''); } catch (e) { say(k, e instanceof Error ? e.message : 'That didn’t work. Try again.'); } };
  const note = (k: string) => (msg[k] ? <T look="strong" aria-live="polite" style={{ marginTop: 10 }}>{msg[k]}</T> : null);
  const times = (p: { bedtime?: string; waketime?: string }) => { actions.patch(p); if (s.reminders) setReminders(true, p.bedtime ?? s.bedtime, p.waketime ?? s.waketime).catch(() => {}); };
  return (
    <Screen>
      <T look="title">You</T><Gap h={SPACE.md} />
      <T look="head">Mode</T><Gap h={SPACE.sm} />
      <Wrap>
        <Chip radio label="Dreamer" on={s.lens === 'dreams'} onPress={() => actions.patch({ lens: 'dreams' })} />
        <Chip radio label="Performance" on={s.lens === 'sharp'} onPress={() => actions.patch({ lens: 'sharp' })} />
      </Wrap>
      <Gap h={SPACE.xs} />
      <T soft>{s.lens === 'dreams' ? 'Dreamer leads with dreams, symbols, and tone.' : 'Performance leads with sleep score, hours, and daytime triggers.'}</T>
      <Gap h={SPACE.md} />
      <T look="head">Ambient light</T><Gap h={SPACE.sm} />
      <Wrap>{(['auto', 'dawn', 'day', 'night'] as const).map((mode) => <Chip key={mode} radio label={mode === 'auto' ? 'Follow the day' : mode[0].toUpperCase() + mode.slice(1)} on={(s.ambient ?? 'auto') === mode} onPress={() => actions.patch({ ambient: mode })} />)}</Wrap>
      <Gap h={SPACE.md} />
      <Button quiet label="Replay onboarding" onPress={() => { actions.replayOnboarding(); router.replace('/welcome'); }} />
      <Gap h={SPACE.lg} />
      {s.usingExample ? <Napkin style={{ marginBottom: 32 }}><T look="loud">This data is made up</T><Gap h={8} /><T>Clear it to start your own. Anything you added yourself stays.</T><Gap h={14} /><Button label="Clear the made-up data" onPress={actions.clearExample} /></Napkin> : (
        <Napkin style={{ marginBottom: 32 }}><T look="loud">Try the journal first</T><Gap h={8} /><T>Load a made-up week to log around, or a made-up month so the pattern view has enough nights to compare.</T><Gap h={14} /><View style={{ gap: 10 }}><Button quiet label="Load sample week" onPress={actions.loadSampleWeek} /><Button quiet label="Load sample month" onPress={actions.loadExample} /></View></Napkin>
      )}

      <T look="head">Your suspect</T><Gap h={12} />
      {choose ? <Table picked={s.suspect} only={(k) => !needsWords(k)} start={99} onPick={(suspect) => { actions.patch({ suspect }); setChoose(false); }} /> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>{s.suspect ? <Thing kind={s.suspect} size={56} /> : null}<View style={{ flex: 1 }}><T>{s.suspect ? labelOf(s.suspect) : 'You haven’t named one.'}</T><TextButton label={s.suspect ? 'Suspect something else' : 'Name one'} onPress={() => setChoose(true)} /></View></View>}
      {s.own.length ? <><Gap h={26} /><T look="head">Things you added</T>{s.own.map((k) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56 }}><Thing kind={k} size={40} /><T style={{ flex: 1 }}>{labelOf(k)}</T><TextButton label="Remove" name={`Remove ${labelOf(k)}`} onPress={() => actions.removeOwn(k)} /></View>)}<T look="small" soft>Removing one takes it off the table. Days that already have it keep it.</T></> : null}
      <Gap h={34} /><T look="head">Your night</T><Gap h={14} /><View style={{ gap: 14 }}><TimeField label="Bedtime" value={s.bedtime} onChange={(bedtime) => times({ bedtime })} /><TimeField label="Up at" value={s.waketime} onChange={(waketime) => times({ waketime })} /></View>

      {web ? (
        installed() ? null : <><Gap h={40} /><T look="head">Put it on your home screen</T><Gap h={8} /><T>{isAppleTouch() ? `In Safari, tap Share, then Add to Home Screen. Do it early: Safari can clear a site you haven’t opened for a week, but not one on your home screen. ${APP} starts empty there, so save a backup first and restore it.` : canInstall() ? 'It opens like an app and works without internet.' : 'Your browser’s menu has an Install or Add to home screen option. It then opens like an app and works without internet.'}</T>{canInstall() ? <><Gap h={14} /><Button quiet label={`Install ${APP}`} onPress={install} /></> : null}</>
      ) : (<>
        <Gap h={40} /><T look="head">Let your phone fill things in</T><Gap h={8} /><T>Sleep and workouts from {healthName}, plus caffeine, sugar and drinks if another app records them.</T><Gap h={14} />
        <Button quiet label={busy ? 'Reading' : s.healthConnected ? 'Update from the last 30 days' : `Connect ${healthName}`} disabled={busy || !healthAvailable()} onPress={() => attempt('health', async () => {
          setBusy(true); try { const r = await readHealth(); const n = actions.mergeHealth(r.events, r.nights); actions.patch({ healthConnected: true }); return n ? `Brought in ${r.nights.length} nights and ${r.events.length} things from your days.` : `Nothing found for the last 30 days. Check that ${APP} is allowed to read it.`; } finally { setBusy(false); }
        })} />
        {!healthAvailable() ? <T look="small" soft style={{ marginTop: 8 }}>Needs the installed app. It isn’t available in Expo Go.</T> : null}{note('health')}
        <Gap h={34} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}><View style={{ flex: 1 }}><T look="head">Two reminders a day</T><T>One when you wake up, to catch the dream. One before bed, to clear the table.</T></View>
          <Switch aria-label="Two reminders a day" value={s.reminders} trackColor={{ true: C.plum, false: '#C9B8C8' }} thumbColor={s.reminders ? C.gold : C.pearl} ios_backgroundColor="#C9B8C8" onValueChange={(v) => attempt('rem', async () => { const on = await setReminders(v, s.bedtime, s.waketime); actions.patch({ reminders: on }); if (v && !on) return `Allow notifications for ${APP} in your phone’s settings first.`; })} /></View>{note('rem')}
        <Gap h={34} /><T look="head">Widgets</T><T>Log a coffee without opening the app.</T><TextButton label="See the widgets" onPress={() => router.push('/widgets')} />
      </>)}

      <Gap h={SPACE.lg} /><T look="head">Sources</T><Gap h={SPACE.sm} />
      <T>Calendar meetings and late evening events can become daytime triggers. Without device access or Google keys, Somnia can load sample calendar events.</T>
      <Gap h={SPACE.sm} />
      <View style={{ gap: SPACE.xs }}>
        <Button quiet label={calendarAvailable() ? `Connect ${calendarName}` : 'Load sample calendar events'} onPress={() => attempt('cal', async () => {
          const events = calendarAvailable() ? await readDeviceCalendar() : sampleCalendarEvents();
          const n = actions.mergeCalendar(events, calendarAvailable() ? 'calendar' : 'example');
          return n ? `Added ${n} calendar signals.` : 'No new calendar events.';
        })} />
        <Button quiet label={googleConfigured() ? 'Connect Google Calendar' : 'Load sample Google Calendar events'} onPress={() => attempt('cal', async () => {
          const n = actions.mergeCalendar(await readGoogleCalendar(), googleConfigured() ? 'google' : 'example');
          return `Added ${n} calendar signals.`;
        })} />
      </View>{note('cal')}
      <Gap h={SPACE.lg} /><T look="head">Your data</T><Gap h={8} />
      <T>{web ? 'It’s saved in this browser and nowhere else unless you connect Supabase. If you clear your browsing data, it’s gone, and we can’t get it back. A backup also moves you to the phone app.' : 'It’s saved on this phone and nowhere else unless you connect Supabase. If you lose the phone, we can’t get it back, so keep a backup.'}</T><Gap h={10} />
      {syncAvailable() ? <><T>Cloud sync is available. Nothing is sent until you tap.</T><Gap h={10} /><View style={{ gap: 10 }}><Button quiet label="Upload this journal" onPress={() => attempt('sync', () => pushJournal())} /><Button quiet label="Download the synced journal" onPress={() => attempt('sync', () => pullJournal())} /></View>{note('sync')}<Gap h={10} /></> : <><T look="small" soft>This copy is running locally. Cloud sync stays off until a Supabase project is connected.</T><Gap h={10} /></>}
      <T>A dream only goes to an AI if you send it one. You’re asked every time, and you see what goes out.</T>{ai ? <TextButton label={ai === 1 ? 'Remove what the AI wrote about a dream' : `Remove what the AI wrote about ${ai} dreams`} onPress={actions.removeReadings} /> : null}<Gap h={16} />
      <View style={{ gap: 10 }}><Button quiet label="Save a backup" onPress={() => attempt('data', () => saveBackup(actions.backup()))} /><Button quiet label="Restore a backup" onPress={() => attempt('data', async () => { const j = await pickBackup(); if (!j) return; actions.restore(j); return 'Restored.'; })} /></View>{note('data')}<Gap h={8} />
      {s.voiceOut ? <><T soft style={{ marginTop: 10 }}>When you talk, {web ? 'your browser' : 'your phone'} may use its maker’s speech service to turn it into text. You allowed that.</T><TextButton label="Ask me again next time" onPress={() => actions.patch({ voiceOut: undefined, voiceHereFailed: undefined })} /></> : null}
      {sure ? <View style={{ gap: 10, marginTop: 10 }}><T look="strong">Every day, night and dream will be gone for good.</T><Button danger label="Delete everything" onPress={() => { setReminders(false, s.bedtime).catch(() => {}); actions.deleteEverything(); }} /><Button quiet label="Keep it" onPress={() => setSure(false)} /></View> : <TextButton label="Delete everything" onPress={() => setSure(true)} />}

      <Gap h={40} /><T look="head">What we know and don’t</T><Gap h={8} />
      <T soft>Coffee gets nine hours of crumbs because pooled trials found one cup can cut sleep when it’s drunk up to about nine hours before bed (Gardiner 2023). A later trial saw no effect from a small cup four hours before, so it varies. For everything else nobody has good numbers. Dreams pick up things that mattered to you, mostly in the first two nights and again after five to seven (Nielsen 2004, van Rijn 2015, Eichenlaub 2019), so {APP} looks a week back for the same words. A match means that something is in both. It doesn’t say why. Research on food and nightmares is thin, which is why {APP} compares your nights with each other and not with anyone else’s. It isn’t a medical device and doesn’t diagnose, treat or prevent anything.</T>
    </Screen>
  );
}
