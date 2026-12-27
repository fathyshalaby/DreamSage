import { describe as group, expect, it } from 'vitest';
import { sampleCalendarEvents } from '../src/lib/calendarSample';

group('calendar', () => {
  it('builds sample meetings and late events without OAuth', () => {
    const events = sampleCalendarEvents(7, new Date(2026, 5, 15, 21));
    expect(events.some((e) => e.kind === 'meeting')).toBe(true);
    expect(events.some((e) => e.kind === 'lateevent')).toBe(true);
  });
});
