import type { DayEvent, DayKind, Dream, Feeling, Night, State } from './types';
import { addDays, atTime, dayKeyOf } from './time';
import { findSymbols } from './dreams';
import { connect } from './connect';

/** Invented data for trying the app. Every record is marked `example` and is removed when real use starts. */
export function exampleState(now = new Date()): Pick<State, 'events' | 'nights' | 'dreams' | 'closedDays'> {
  let seed = 11;
  const r = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const today = dayKeyOf(now); const until = now.getTime();
  const events: DayEvent[] = []; const nights: Night[] = []; const dreams: Dream[] = []; const closedDays: string[] = [];
  const add = (key: string, kind: DayKind, hhmm: string, note?: string) =>
    events.push({ id: `x${events.length}`, kind, at: atTime(key, hhmm).toISOString(), note, source: 'example' });
  type Tale = [string, Feeling, DayKind, string];
  const good: Tale[] = [
    ['I was flying low over a lake at my grandmother’s place. The water was completely still.', 'calm', 'did', 'Looked at photos of my grandmother'],
    ['My sister and I found an extra room behind the kitchen. It was full of plants.', 'happy', 'mind', 'Call my sister back'],
    ['On a train with a friend from school. Nobody knew where it was going and nobody minded.', 'strange', 'did', 'Missed my train by a minute'],
  ];
  const bad: Tale[] = [
    ['I was being chased through my old school and every door was locked.', 'scared', 'mind', 'The exam on Friday'],
    ['Late for a flight. I kept running and the airport kept getting longer.', 'anxious', 'mind', 'Is the flight on Tuesday or Wednesday'],
    ['My teeth were falling out in the middle of a meeting and my boss kept talking.', 'anxious', 'stress', 'My boss moved the presentation'],
    ['The house was filling with water and I could not find my phone.', 'scared', 'did', 'Argued on the phone with the landlord'],
  ];
  const thoughts = ['Call my sister back', 'Is the flight on Tuesday or Wednesday', 'The flat viewing', 'What the dentist said'];
  for (let i = 34; i >= 1; i--) {
    const key = addDays(today, -i);
    closedDays.push(key);
    add(key, 'coffee', '08:30');
    const late = r() < 0.45; if (late) add(key, 'coffee', '16:10');
    const sweet = r() < 0.42; if (sweet) add(key, 'sweet', '21:40', i % 3 ? undefined : 'Ice cream on the sofa');
    const fast = r() < 0.25; if (fast) add(key, 'fastfood', '20:15');
    const gym = r() < 0.4; if (gym) add(key, 'workout', '18:00');
    const stress = r() < 0.3; if (stress) add(key, 'stress', '15:00', i % 2 ? 'Presentation moved to Friday' : undefined);
    if (r() < 0.35) add(key, 'mind', '20:40', thoughts[i % thoughts.length]);
    if (r() < 0.3) add(key, 'screens', '23:20');
    const noise = (r() - 0.5) * 1.3;
    const score = (x: number) => Math.max(1, Math.min(5, Math.round(x)));
    const quality = score(4.1 - (late ? 1.1 : 0) - (sweet ? 0.8 : 0) - (fast ? 0.3 : 0) + (gym ? 0.3 : 0) + noise);
    if (i % 2 === 0) add(key, 'meeting', '10:00', `${1 + (i % 4)} meetings`);
    if (i % 3 === 0) add(key, 'lateevent', '20:30', 'Late sample call');
    const sharp = score(4.2 - (late ? 1.5 : 0) - (sweet ? 0.4 : 0) + (gym ? 0.3 : 0) + (r() - 0.5) * 1.2);
    const nightmare = r() < (sweet ? 0.62 : 0.06) + (stress ? 0.1 : 0);
    const recalled = nightmare || r() < 0.4;
    // Last night is left open, so there is a morning to try out.
    if (i > 1) nights.push({
      key, quality, sharp, nightmare, recalled, headache: r() < (late ? 0.4 : 0.1), source: 'example',
      bedAt: atTime(key, late ? '23:55' : '23:10').toISOString(), wokeAt: atTime(addDays(key, 1), '07:05').toISOString(),
    });
    if (recalled && i > 1) {
      const set = nightmare ? bad : good; const [text, feeling, kind, note] = set[Math.floor(r() * set.length)]; 
      // Some dreams come from nowhere, and some days leave nothing behind.
      const other = [...good, ...bad][(i * 5) % (good.length + bad.length)]; if (i % 4 !== 1) add(key, kind, '19:10', note); else add(key, 'did', '19:10', other[3]);
     
      const title = text.split(/[.!?]/)[0].slice(0, 42);
      dreams.push({ id: `xd${i}`, nightKey: key, title, text, feeling, nightmare, lucid: i % 11 === 0, symbols: findSymbols(text), crumbs: connect({ text, nightKey: key, feeling, nightmare }, events).filter((l) => l.why === 'same').map((l) => l.event.id), createdAt: atTime(addDays(key, 1), '07:10').toISOString(), source: 'example' });
    }
  }
  // The newest dream shows what an AI would write. Made up like everything else here.
  const last = dreams[dreams.length - 1]; const its = events.filter((e) => dayKeyOf(e.at) === last?.nightKey);
  const train = its.find((e) => e.note === 'Missed my train by a minute'); const sister = its.find((e) => e.note === 'Call my sister back');
  if (train && sister && last.text.includes('nobody minded') && last.text.includes('a friend from school')) last.reading = {
    thread: 'During the day one minute mattered a lot. In the dream nobody looks at the clock, and that’s fine with everyone.', question: 'When were you last on your way somewhere without having to arrive?', care: false,
    links: [
      { event: train.id, words: 'nobody minded', why: 'may be the other side of it: this time nothing depended on being there.' },
      { event: sister.id, words: 'a friend from school', why: 'is also someone from long ago you could have called. The call may have come along as another person.' },
    ],
  };
  for (const [kind, t] of [['coffee', '08:20'], ['workout', '12:30'], ['coffee', '15:45'], ['fastfood', '20:10'], ['sweet', '21:30']] as const) if (atTime(today, t).getTime() <= until) add(today, kind, t);
  return { events, nights, dreams, closedDays };
}
