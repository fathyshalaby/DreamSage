import { Platform } from 'react-native';
import type { DayEvent } from './types';
import { dayKeyOf } from './time';
import { sampleCalendarEvents } from './calendarSample';

export const calendarName = Platform.OS === 'ios' ? 'Apple Calendar' : Platform.OS === 'android' ? 'the phone calendar' : 'Google Calendar';
export const calendarAvailable = () => Platform.OS === 'ios' || Platform.OS === 'android';
export const googleConfigured = () => Boolean(process.env.EXPO_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID?.trim());

type CalEvent = { id?: string; title?: string | null; startDate?: string | Date; endDate?: string | Date };

function toDayEvents(events: CalEvent[], sourceNote: string): Omit<DayEvent, 'source'>[] {
  const byDay = new Map<string, CalEvent[]>();
  for (const e of events) {
    const start = e.startDate ? new Date(e.startDate) : undefined;
    if (!start || Number.isNaN(start.getTime())) continue;
    const key = dayKeyOf(start);
    byDay.set(key, [...(byDay.get(key) ?? []), e]);
  }
  const out: Omit<DayEvent, 'source'>[] = [];
  for (const [key, list] of byDay) {
    const late = list.filter((e) => new Date(e.startDate!).getHours() >= 19);
    out.push({ id: `cal-meet-${key}`, kind: 'meeting', at: new Date(`${key}T12:00:00`).toISOString(), note: `${list.length} ${list.length === 1 ? 'meeting' : 'meetings'} · ${sourceNote}` });
    if (late.length) out.push({ id: `cal-late-${key}`, kind: 'lateevent', at: new Date(late[0].startDate!).toISOString(), note: late.map((e) => e.title || 'Evening event').slice(0, 3).join(', ') });
  }
  return out;
}

export async function readDeviceCalendar(days = 30): Promise<Omit<DayEvent, 'source'>[]> {
  if (!calendarAvailable()) throw new Error('Device calendar needs the installed iPhone or Android app.');
  const Calendar = await import('expo-calendar');
  const perm = await Calendar.requestCalendarPermissions();
  if (perm.status !== 'granted') throw new Error('Calendar access was not allowed.');
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  const end = new Date(); const start = new Date(end.getTime() - days * 86400000);
  const events = await Calendar.listEvents(calendars.map((c) => c.id), start, end);
  return toDayEvents(events, calendarName);
}

export async function readGoogleCalendar(days = 30): Promise<Omit<DayEvent, 'source'>[]> {
  if (!googleConfigured()) return sampleCalendarEvents(days);
  throw new Error('Google Calendar sign-in is configured, but this copy still uses sample events until OAuth is completed in the browser.');
}

export { sampleCalendarEvents, toDayEvents };
