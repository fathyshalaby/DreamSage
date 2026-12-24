import { useState } from 'react';
import { Platform, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Chip, Gap, Screen, T, TimeField, Wrap } from '../../ui/kit';
import { C } from '../../ui/theme';
import { actions, useStore } from '../../lib/store';
import { healthAvailable, healthName, readHealth } from '../../lib/health';
import { setReminders } from '../../lib/reminders';
import { pickBackup, saveBackup } from '../../lib/files';

export default function You() {
  const s = useStore(); const [msg, setMsg] = useState<Record<string, string>>({}); const [sure, setSure] = useState(false); const [busy, setBusy] = useState(false);
  const say = (k: string, t: string) => setMsg((m) => ({ ...m, [k]: t }));
  const attempt = async (k: string, f: () => Promise<string | void>) => { try { say(k, (await f()) ?? ''); } catch (e) { say(k, e instanceof Error ? e.message : 'That didn’t work. Try again.'); } };
  const note = (k: string) => (msg[k] ? <T look="small" color={C.belt} aria-live="polite" style={{ marginTop: 8 }}>{msg[k]}</T> : null);
  const mobile = Platform.OS !== 'web';
  return (
    <Screen>
      <T look="title">You</T>
      {s.usingExample ? <View style={{ marginTop: 20, backgroundColor: C.lamp, borderRadius: 22, padding: 20, gap: 12 }}><T look="head" color={C.ink}>You’re looking at example data</T><T color={C.ink}>It’s invented. Clear it to start your own record. Anything you added yourself stays.</T><Button tone="ink" label="Clear example data" onPress={actions.clearExample} /></View> : null}
      <Gap h={30} /><T look="head">What matters most to you</T><Gap h={12} />
      <Wrap><Chip label="Understanding my dreams" on={s.lens === 'dreams'} onPress={() => actions.patch({ lens: 'dreams' })} /><Chip label="Being sharp in the morning" on={s.lens === 'sharp'} onPress={() => actions.patch({ lens: 'sharp' })} /></Wrap>
      <Gap h={26} /><TimeField label="Usual bedtime" value={s.bedtime} onChange={(bedtime) => { actions.patch({ bedtime }); if (s.reminders) setReminders(true, bedtime); }} />
      <Gap h={32} /><T look="head">Fill in the boring parts</T><Gap h={8} />
      <T color={C.sky}>Bring in sleep and workouts from {healthName}, plus caffeine, sugar and drinks if another app records them.</T><Gap h={12} />
      <Button label={busy ? 'Reading' : s.healthConnected ? 'Update from the last 30 days' : `Connect ${healthName}`} disabled={busy || !healthAvailable()} onPress={() => attempt('health', async () => {
        setBusy(true); try { const r = await readHealth(); const n = actions.mergeHealth(r.events, r.nights); actions.patch({ healthConnected: true }); return n ? `Brought in ${r.nights.length} nights and ${r.events.length} things from your days.` : 'Nothing found for the last 30 days. Check that DreamSage is allowed to read it.'; } finally { setBusy(false); }
      })} />
      {!healthAvailable() ? <T look="small" color={C.haze} style={{ marginTop: 8 }}>{mobile ? 'Needs the installed app. It isn’t available in Expo Go.' : 'Only works in the phone app. Browsers can’t read health data.'}</T> : null}{note('health')}
      <Gap h={32} /><Button tone="quiet" label="Add a widget" onPress={() => router.push('/widgets')} />
      <Gap h={22} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={{ flex: 1 }}><T look="strong">Two reminders a day</T><T look="small" color={C.haze}>Mornings to catch the dream, evenings to finish the day.</T></View>
        <Switch aria-label="Two reminders a day" disabled={!mobile} value={s.reminders} trackColor={{ true: C.belt, false: C.slate }} thumbColor={C.paper} onValueChange={(v) => attempt('rem', async () => { const on = await setReminders(v, s.bedtime); actions.patch({ reminders: on }); if (v && !on) return 'Allow notifications for DreamSage in your phone’s settings first.'; })} />
      </View>{note('rem')}
      <Gap h={36} /><T look="head">Your data</T><Gap h={8} />
      <T color={C.sky}>It lives on this {mobile ? 'phone' : 'browser'} and nowhere else. If you lose it, we can’t get it back, so keep a backup.</T><Gap h={14} />
      <View style={{ gap: 10 }}>
        <Button tone="quiet" label="Save a backup" onPress={() => attempt('data', () => saveBackup(actions.backup()))} />
        <Button tone="quiet" label="Restore a backup" onPress={() => attempt('data', async () => { const j = await pickBackup(); if (!j) return; actions.restore(j); return 'Restored.'; })} />
        <Button tone="quiet" label={sure ? 'Tap again to delete everything for good' : 'Delete everything'} onPress={() => { if (!sure) return setSure(true); setReminders(false, s.bedtime).catch(() => {}); actions.deleteEverything(); }} />
      </View>{note('data')}
      <Gap h={36} /><T look="head">What this is based on</T><Gap h={8} />
      <T look="small" color={C.haze}>Coffee’s nine-hour shadow comes from pooled trials (Gardiner 2023), though a later trial found no effect from a small cup four hours before bed. The other shadows are drawn for orientation. Research on food and nightmares is thin, which is why DreamSage compares your own nights. It isn’t a medical device and doesn’t diagnose, treat or prevent anything.</T>
    </Screen>
  );
}
