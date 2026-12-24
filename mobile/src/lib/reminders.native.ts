import * as N from 'expo-notifications';
import { Platform } from 'react-native';
import { actions } from './store';
import { nightOf } from './time';

const MORNING = 'morning';

/** Two a day: a morning question that can be answered from the lock screen, and one at bedtime to close the day. */
export async function setReminders(on: boolean, bedtime: string, waketime = '07:30'): Promise<boolean> {
  await N.cancelAllScheduledNotificationsAsync();
  if (!on) return false;
  // eslint-disable-next-line import/namespace -- exported through a types file the rule doesn't follow
  if (Platform.OS === 'android') await N.setNotificationChannelAsync('daily', { name: 'Daily reminders', importance: N.AndroidImportance.DEFAULT });
  const { granted } = await N.requestPermissionsAsync();
  if (!granted) return false;
  await N.setNotificationCategoryAsync(MORNING, [
    { identifier: 'dream', buttonTitle: 'Write it here', textInput: { placeholder: 'I dreamt that', submitButtonTitle: 'Keep' }, options: { opensAppToForeground: false } },
    { identifier: 'none', buttonTitle: 'No dream', options: { opensAppToForeground: false } },
  ]);
  const [h, m] = bedtime.split(':').map(Number); const t = (h * 60 + m - 45 + 1440) % 1440;
  const [wh, wm] = waketime.split(':').map(Number);
  const daily = (hour: number, minute: number) => ({ type: N.SchedulableTriggerInputTypes.DAILY as const, hour, minute, channelId: 'daily' });
  await N.scheduleNotificationAsync({ content: { title: 'Did you dream?', body: 'Hold to write it down before it fades.', categoryIdentifier: MORNING, data: { url: '/checkin' } }, trigger: daily(wh, wm) });
  await N.scheduleNotificationAsync({ content: { title: 'Anything to add to today?', body: 'Coffee, sweets, a hard day. Then call it done.', data: { url: '/' } }, trigger: daily(Math.floor(t / 60), t % 60) });
  return true;
}

export function listenForReplies(): () => void {
  let last = '';
  const handle = (r: N.NotificationResponse | null) => {
    if (!r) return;
    const id = `${r.notification.request.identifier}-${r.notification.date}-${r.actionIdentifier}`;
    if (id === last) return; last = id;
    const nightKey = nightOf(new Date(r.notification.date));
    if (r.actionIdentifier === 'dream' && r.userText?.trim()) actions.saveDream({ nightKey, text: r.userText.trim() });
    if (r.actionIdentifier === 'none') actions.saveNight(nightKey, { recalled: false, nightmare: false });
    N.clearLastNotificationResponse();
  };
  handle(N.getLastNotificationResponse());
  const sub = N.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
