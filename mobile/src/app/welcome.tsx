import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Chip, Gap, Screen, T, TextButton, TimeField, Wrap } from '../ui/kit';
import { Glass } from '../ui/Ambient';
import { Wordmark } from '../ui/Wordmark';
import { SPACE, useAmbient } from '../ui/theme';
import { actions, useStore } from '../lib/store';
import { keepStorage } from '../lib/install';
import { setReminders } from '../lib/reminders';
import { healthAvailable, healthName } from '../lib/health';
import { calendarAvailable, calendarName, googleConfigured, readDeviceCalendar, readGoogleCalendar, sampleCalendarEvents } from '../lib/calendar';
import type { DayKind } from '../lib/types';

const GOALS: [string, string][] = [['dreams', 'Understand my dreams'], ['sleep', 'Sleep more restfully'], ['patterns', 'See what affects my nights']];
const TRIGGERS: [DayKind, string][] = [['sweet', 'Sweets'], ['coffee', 'Coffee'], ['lateevent', 'Late meetings'], ['stress', 'Stress'], ['workout', 'Workout'], ['screens', 'Screens']];

export default function Welcome() {
  const s = useStore(); const ambient = useAmbient();
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<string[]>(s.goals ?? []);
  const [triggers, setTriggers] = useState<DayKind[]>(s.suspect ? [s.suspect] : []);
  const [msg, setMsg] = useState('');
  const finish = (sample: boolean) => {
    keepStorage();
    if (sample) actions.loadExample();
    else actions.patch({ onboarded: true, goals, suspect: triggers[0], lens: s.lens });
    setTimeout(() => router.replace('/'), 0);
  };
  const next = () => setStep((n) => Math.min(4, n + 1));
  const back = () => setStep((n) => Math.max(0, n - 1));

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Wordmark height={28} color={ambient.ink} />
        <TextButton label="Skip" onPress={() => finish(false)} />
      </View>
      <Gap h={SPACE.md} />
      <View style={{ flexDirection: 'row', gap: SPACE.xs }}>{[0, 1, 2, 3, 4].map((n) => <View key={n} style={{ flex: 1, height: 4, borderRadius: 4, backgroundColor: n <= step ? ambient.accent : ambient.line }} />)}</View>
      <Gap h={SPACE.lg} />

      {step === 0 ? (
        <View style={{ gap: SPACE.md }}>
          <T look="title">See what last night left behind.</T>
          <T>Somnia compares your days with your nights and shows patterns from your own records.</T>
          <Glass>
            <T look="small" soft>Sample insight</T>
            <Gap h={SPACE.xs} />
            <T look="loud">Evening sweets go with more nightmares.</T>
            <Gap h={SPACE.xs} />
            <T>9 of 12 nights after evening sweets, against 3 of 22 without. They go together, which doesn’t mean one causes the other.</T>
          </Glass>
          <Glass>
            <T look="small" soft>Sample insight</T>
            <Gap h={SPACE.xs} />
            <T look="loud">Late coffee goes with worse sleep.</T>
            <Gap h={SPACE.xs} />
            <T>A made-up month is enough to see the pattern view. Your own nights replace it as soon as you start logging.</T>
          </Glass>
        </View>
      ) : null}

      {step === 1 ? (
        <View style={{ gap: SPACE.md }}>
          <T look="title">How do you want to use Somnia?</T>
          <T>You can switch anytime in You.</T>
          <Pressable role="button" aria-label="Dreamer mode" onPress={() => actions.patch({ lens: 'dreams' })}>
            <Glass style={{ borderColor: s.lens === 'dreams' ? ambient.accent : ambient.line }}>
              <T look="loud">Dreamer</T>
              <T>Dream journal, symbols, tone, and gentle reflections, with sleep and diet beside them.</T>
            </Glass>
          </Pressable>
          <Pressable role="button" aria-label="Performance mode" onPress={() => actions.patch({ lens: 'sharp' })}>
            <Glass style={{ borderColor: s.lens === 'sharp' ? ambient.accent : ambient.line }}>
              <T look="loud">Performance</T>
              <T>Sleep score, hours, caffeine cutoff, late meals, workouts, and late calendar meetings.</T>
            </Glass>
          </Pressable>
        </View>
      ) : null}

      {step === 2 ? (
        <View style={{ gap: SPACE.md }}>
          <T look="title">What are you hoping to notice?</T>
          <Wrap>{GOALS.map(([id, label]) => <Chip key={id} label={label} on={goals.includes(id)} onPress={() => setGoals((g) => g.includes(id) ? g.filter((x) => x !== id) : [...g, id])} />)}</Wrap>
          <T look="head">Usual triggers</T>
          <Wrap>{TRIGGERS.map(([kind, label]) => <Chip key={kind} label={label} on={triggers.includes(kind)} onPress={() => setTriggers((t) => t.includes(kind) ? t.filter((x) => x !== kind) : [...t, kind])} />)}</Wrap>
        </View>
      ) : null}

      {step === 3 ? (
        <View style={{ gap: SPACE.md }}>
          <T look="title">When is your night?</T>
          <TimeField big label="Bed" value={s.bedtime} onChange={(bedtime) => actions.patch({ bedtime })} />
          <TimeField big label="Up" value={s.waketime} onChange={(waketime) => actions.patch({ waketime })} />
          <Chip label={s.reminders ? 'Morning reminder on' : 'Gentle morning reminder'} on={s.reminders} onPress={() => { const on = !s.reminders; actions.patch({ reminders: on }); setReminders(on, s.bedtime, s.waketime).catch(() => {}); }} />
        </View>
      ) : null}

      {step === 4 ? (
        <View style={{ gap: SPACE.md }}>
          <T look="title">Connect sources, or start with a sample.</T>
          <T>Everything stays on this device unless you later add optional sync.</T>
          <Button quiet label={healthAvailable() ? `Connect ${healthName}` : `${healthName} needs the installed app`} disabled={!healthAvailable()} onPress={() => setMsg('Open You after setup to import health data.')} />
          <Button quiet label={calendarAvailable() ? `Connect ${calendarName}` : 'Import sample calendar events'} onPress={async () => {
            try {
              const events = calendarAvailable() ? await readDeviceCalendar() : sampleCalendarEvents();
              const n = actions.mergeCalendar(events, calendarAvailable() ? 'calendar' : 'example');
              setMsg(n ? `Added ${n} calendar signals.` : 'No calendar events found.');
            } catch (e) { setMsg(e instanceof Error ? e.message : 'Calendar could not be read.'); }
          }} />
          <Button quiet label={googleConfigured() ? 'Connect Google Calendar' : 'Use sample Google Calendar events'} onPress={async () => {
            try { const n = actions.mergeCalendar(await readGoogleCalendar(), googleConfigured() ? 'google' : 'example'); setMsg(`Added ${n} calendar signals.`); }
            catch (e) { setMsg(e instanceof Error ? e.message : 'Google Calendar could not be read.'); }
          }} />
          {msg ? <T aria-live="polite">{msg}</T> : null}
          <Button label="Explore with sample month" onPress={() => finish(true)} />
          <Button quiet label="Start fresh" onPress={() => finish(false)} />
        </View>
      ) : null}

      <Gap h={SPACE.lg} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {step > 0 ? <TextButton label="Back" onPress={back} /> : <View />}
        {step < 4 ? <Button label="Continue" onPress={next} /> : null}
      </View>
    </Screen>
  );
}
