import type { DayEvent, DayKind, Dream, Feeling, Night, State } from './types';
import { addDays, atTime, dayKeyOf } from './time';
import { findSymbols } from './dreams';

/** Invented data for trying the app. Every record is marked `example` and is removed when real use starts. */
export function exampleState(now = new Date()): Pick<State, 'events' | 'nights' | 'dreams' | 'closedDays'> {
  let seed = 11;
  const r = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const today = dayKeyOf(now); const until = now.getTime();
  const events: DayEvent[] = []; const nights: Night[] = []; const dreams: Dream[] = []; const closedDays: string[] = [];
  const add = (key: string, kind: DayKind, hhmm: string, note?: string) =>
    events.push({ id: `x${events.length}`, kind, at: atTime(key, hhmm).toISOString(), note, source: 'example' });
  const good: [string, Feeling][] = [
    ['I was flying low over a lake at my grandmother’s place. The water was completely still.', 'calm'],
    ['My sister and I found an extra room behind the kitchen. It was full of plants.', 'happy'],
    ['On a train with a friend from school. Nobody knew where it was going and nobody minded.', 'strange'],
  ];
  const bad: [string, Feeling][] = [
    ['I was being chased through my old school and every door was locked.', 'scared'],
    ['Late for a flight. I kept running and the airport kept getting longer.', 'anxious'],
    ['My teeth were falling out in the middle of a meeting and my boss kept talking.', 'anxious'],
    ['The house was filling with water and I could not find my phone.', 'scared'],
  ];
  const thoughts = ['call my sister back', 'is the flight on Tuesday or Wednesday', 'the flat viewing', 'what the dentist said'];
  for (let i = 34; i >= 1; i--) {
    const key = addDays(today, -i);
    closedDays.push(key);
    add(key, 'coffee', '08:30');
    const late = r() < 0.45; if (late) add(key, 'coffee', '16:10');
    const sweet = r() < 0.42; if (sweet) add(key, 'sweet', '21:40', i % 3 ? undefined : 'ice cream on the sofa');
    const fast = r() < 0.25; if (fast) add(key, 'fastfood', '20:15');
    const gym = r() < 0.4; if (gym) add(key, 'workout', '18:00');
    const stress = r() < 0.3; if (stress) add(key, 'stress', '15:00', i % 2 ? 'presentation moved to Friday' : undefined);
    if (r() < 0.35) add(key, 'mind', '20:40', thoughts[i % thoughts.length]);
    if (r() < 0.3) add(key, 'screens', '23:20');
    const noise = (r() - 0.5) * 1.3;
    const score = (x: number) => Math.max(1, Math.min(5, Math.round(x)));
    const quality = score(4.1 - (late ? 1.1 : 0) - (sweet ? 0.8 : 0) - (fast ? 0.3 : 0) + (gym ? 0.3 : 0) + noise);
    const sharp = score(4.2 - (late ? 1.5 : 0) - (sweet ? 0.4 : 0) + (gym ? 0.3 : 0) + (r() - 0.5) * 1.2);
    const nightmare = r() < (sweet ? 0.62 : 0.06) + (stress ? 0.1 : 0);
    const recalled = nightmare || r() < 0.4;
    // Last night is left open, so there is a morning to try out.
    if (i > 1) nights.push({
      key, quality, sharp, nightmare, recalled, headache: r() < (late ? 0.4 : 0.1), source: 'example',
      bedAt: atTime(key, late ? '23:55' : '23:10').toISOString(), wokeAt: atTime(addDays(key, 1), '07:05').toISOString(),
    });
    if (recalled && i > 1) {
      const set = nightmare ? bad : good; const [text, feeling] = set[Math.floor(r() * set.length)];
      dreams.push({ id: `xd${i}`, nightKey: key, text, feeling, nightmare, lucid: false, symbols: findSymbols(text), crumbs: events.filter((e) => dayKeyOf(e.at) === key && ['mind', 'stress', 'sweet'].includes(e.kind)).slice(0, 1 + (i % 2)).map((e) => e.id), createdAt: atTime(addDays(key, 1), '07:10').toISOString(), source: 'example' });
    }
  }
  for (const [kind, t] of [['coffee', '08:20'], ['workout', '12:30'], ['coffee', '15:45'], ['fastfood', '20:10'], ['sweet', '21:30']] as const) if (atTime(today, t).getTime() <= until) add(today, kind, t);
  return { events, nights, dreams, closedDays };
}
