import type { DayEvent } from './types';
import { dayKeyOf } from './time';
import { sampleCalendarEvents } from './calendarSample';

export const calendarName = 'Google Calendar';
export const calendarAvailable = () => false;
export const googleConfigured = () => Boolean(process.env.EXPO_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID?.trim());

type GoogleEvent = { id?: string; summary?: string; start?: { dateTime?: string; date?: string } };

function toDayEvents(events: GoogleEvent[]): Omit<DayEvent, 'source'>[] {
  const byDay = new Map<string, GoogleEvent[]>();
  for (const e of events) {
    const raw = e.start?.dateTime ?? e.start?.date;
    if (!raw) continue;
    const start = new Date(raw);
    const key = dayKeyOf(start);
    byDay.set(key, [...(byDay.get(key) ?? []), e]);
  }
  const out: Omit<DayEvent, 'source'>[] = [];
  for (const [key, list] of byDay) {
    const late = list.filter((e) => new Date(e.start?.dateTime ?? e.start?.date ?? '').getHours() >= 19);
    out.push({ id: `gcal-meet-${key}`, kind: 'meeting', at: new Date(`${key}T12:00:00`).toISOString(), note: `${list.length} ${list.length === 1 ? 'meeting' : 'meetings'} · Google Calendar` });
    if (late.length) out.push({ id: `gcal-late-${key}`, kind: 'lateevent', at: new Date(late[0].start?.dateTime ?? `${key}T20:00:00`).toISOString(), note: late.map((e) => e.summary || 'Evening event').slice(0, 3).join(', ') });
  }
  return out;
}

async function googleToken(): Promise<string> {
  const client = process.env.EXPO_PUBLIC_GOOGLE_CALENDAR_CLIENT_ID!.trim();
  const redirect = `${location.origin}${location.pathname}`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(client)}&redirect_uri=${encodeURIComponent(redirect)}&response_type=token&scope=${encodeURIComponent('https://www.googleapis.com/auth/calendar.readonly')}&prompt=consent`;
  const popup = window.open(url, 'somnia-google', 'width=480,height=640');
  if (!popup) throw new Error('Allow pop-ups to connect Google Calendar.');
  return new Promise((resolve, reject) => {
    const timer = setInterval(() => {
      try {
        if (popup.closed) { clearInterval(timer); reject(new Error('Google Calendar sign-in was closed.')); return; }
        const hash = popup.location.hash;
        if (hash.includes('access_token=')) {
          const token = new URLSearchParams(hash.slice(1)).get('access_token');
          popup.close(); clearInterval(timer);
          if (token) resolve(token); else reject(new Error('Google Calendar did not return a token.'));
        }
      } catch { /* Cross-origin until Google redirects back. */ }
    }, 400);
  });
}

export async function readDeviceCalendar(): Promise<Omit<DayEvent, 'source'>[]> {
  throw new Error('Device calendar needs the installed iPhone or Android app. On the web, connect Google Calendar or use sample events.');
}

export async function readGoogleCalendar(days = 30): Promise<Omit<DayEvent, 'source'>[]> {
  if (!googleConfigured()) return sampleCalendarEvents(days);
  const token = await googleToken();
  const end = new Date(); const start = new Date(end.getTime() - days * 86400000);
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(start.toISOString())}&timeMax=${encodeURIComponent(end.toISOString())}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Google Calendar could not be read.');
  const data = await res.json() as { items?: GoogleEvent[] };
  return toDayEvents(data.items ?? []);
}

export { sampleCalendarEvents };
