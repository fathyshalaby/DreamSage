import type { DayEvent } from './types';
import { addDays, atTime, dayKeyOf } from './time';

/** Made-up meetings so calendar patterns can be tried without OAuth or device access. */
export function sampleCalendarEvents(days = 30, now = new Date()): Omit<DayEvent, 'source'>[] {
  const today = dayKeyOf(now);
  const out: Omit<DayEvent, 'source'>[] = [];
  for (let i = days; i >= 1; i--) {
    const key = addDays(today, -i);
    const meetings = 1 + (i % 4);
    out.push({ id: `sample-meet-${key}`, kind: 'meeting', at: atTime(key, '10:00').toISOString(), note: `${meetings} sample meetings` });
    if (i % 3 === 0) out.push({ id: `sample-late-${key}`, kind: 'lateevent', at: atTime(key, '20:30').toISOString(), note: 'Late sample call' });
  }
  return out;
}
