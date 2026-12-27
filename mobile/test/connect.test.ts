import { describe as group, expect, it } from 'vitest';
import { readDay } from '../src/lib/tell';
import { because, connect, marked, threads } from '../src/lib/connect';
import { exampleState } from '../src/lib/example';
import { join } from '../src/lib/speech';
import { addDays, atTime } from '../src/lib/time';
import type { DayEvent, Dream } from '../src/lib/types';

const brief = (t: string, own: `own:${string}`[] = []) => readDay(t, own).map((f) => `${f.kind} ${f.time}${f.sure ? '' : '?'}`);
group('a day told in one go', () => {
  it('finds things and when they were', () => {
    expect(brief('Coffee at eight and another coffee at four. Went to the gym after work, then pizza for dinner and ice cream at half past nine')).toEqual(['coffee 08:00', 'coffee 16:00', 'workout 19:30', 'fastfood 19:30', 'sweet 21:30']);
  });
  it('reads clock times the way people say them', () => {
    expect(brief('Coffee at 16:10')).toEqual(['coffee 16:10']); expect(brief('coffee at 7')).toEqual(['coffee 07:00']); expect(brief('wine at 9')).toEqual(['alcohol 21:00']); expect(brief('coffee at 3 pm')).toEqual(['coffee 15:00']); expect(brief('two beers at 10 pm')).toEqual(['alcohol 22:00']);
  });
  it('marks a time nobody said as a guess', () => expect(brief('I had a coffee')).toEqual(['coffee 09:00?']));
  it('leaves out what did not happen', () => { expect(brief('No coffee today. I skipped the gym.')).toEqual([]); });
  it('keeps the rest of the day in their words', () => {
    const d = readDay('I met my sister at the zoo in the afternoon. I keep thinking about the exam on Friday.');
    expect(d.map((x) => x.kind)).toEqual(['did', 'mind']); expect(d[0]).toMatchObject({ time: '15:00', note: 'I met my sister at the zoo in the afternoon' });
  });
  it('understands German', () => { expect(brief('Kaffee um 16 Uhr, dann laufen und abends zwei Bier. Streit mit meiner Schwester.')).toEqual(['coffee 16:00', 'workout 16:00?', 'alcohol 19:30', 'did 19:30?']); expect(brief('Kaffee um halb vier')).toEqual(['coffee 15:30']); });
  it('knows what they added themselves', () => expect(brief('gluten at lunch', ['own:Gluten'])).toEqual(['own:Gluten 12:30']));
  it('survives nonsense', () => { for (const t of ['', '   ', '...', '99:99 at 88', 'um', '!!! ,,,']) expect(Array.isArray(readDay(t))).toBe(true); expect(readDay('um, okay')).toEqual([]); });
});

const day = '2026-03-10';
const ev = (kind: DayEvent['kind'], note?: string, ago = 0, t = '18:00'): DayEvent => ({ id: `${kind}${note}${ago}`, kind, note, at: atTime(addDays(day, -ago), t).toISOString(), source: 'app' });
const dream = (text: string, p: Partial<Dream> = {}): Dream => ({ id: 'd', nightKey: day, text, nightmare: false, lucid: false, symbols: [], createdAt: '', source: 'app', ...p });
group('a dream next to its day', () => {
  it('sees the same word in both', () => {
    const l = connect(dream('My sister was a bird'), [ev('did', 'Argued with my sister'), ev('coffee')]); expect(l).toHaveLength(1); expect(l[0].why).toBe('same'); expect(because(l[0])).toBe('“sister” is in both.');
  });
  it('sees the same subject in other words', () => {
    const l = connect(dream('I was late for a train and my old teacher was driving it'), [ev('mind', 'The report is due on Friday'), ev('screens', 'old school photos')]);
    expect(l.map((x) => x.why)).toEqual(['near', 'near']); expect(l.map((x) => x.about).sort()).toEqual(['being late', 'school']);
  });
  it('finds cake after cake, and nothing in the sea', () => { const l = connect(dream('straight through the sea, and everyone was eating cake'), [ev('sweet')]); expect(l).toHaveLength(1); expect(because(l[0])).toBe('There’s “cake” in the dream.'); });
  it('does not match small words, or days after the dream', () => { expect(connect(dream('I was in the room and then it was gone'), [ev('mind', 'I was in and then out')])).toEqual([]); expect(connect(dream('my sister'), [ev('did', 'saw my sister', -1)])).toEqual([]); });
  it('looks back a week for the same word only', () => { expect(connect(dream('a zoo with no animals'), [ev('did', 'the zoo', 6)])[0].ago).toBe(6); expect(connect(dream('a zoo'), [ev('did', 'the zoo', 9)])).toEqual([]); expect(connect(dream('my boss'), [ev('mind', 'the meeting', 5)])).toEqual([]); });
  it('pairs a hard day with a hard dream, and says no more than that', () => { const l = connect(dream('dark', { feeling: 'anxious' }), [ev('stress')]); expect(because(l[0], 'anxious')).toBe('A stressful day, and a dream that left you anxious.'); expect(connect(dream('dark', { feeling: 'calm' }), [ev('stress')])).toEqual([]); });
  it('never claims a cause', () => { for (const l of connect(dream('my boss lost my phone and my sister ate cake', { nightmare: true }), [ev('stress', 'a meeting'), ev('sweet'), ev('mind', 'call my sister')])) expect(because(l, 'scared')).not.toMatch(/because|cause|means|due to/i); });
  it('marks the words without losing a letter', () => { const t = 'My sister’s boat, and my SISTER again.'; const m = marked(t, connect(dream(t), [ev('did', 'my sister')])); expect(m.map((x) => x.text).join('')).toBe(t); expect(m.filter((x) => x.link)).toHaveLength(2); });
  it('counts how often a subject comes along', () => {
    const events: DayEvent[] = []; const dreams: Dream[] = [];
    for (let i = 0; i < 10; i++) { if (i < 4) events.push(ev('mind', 'the meeting', i)); dreams.push(dream(i < 3 || i === 9 ? 'my boss was there' : 'a field', { nightKey: addDays(day, -i) })); }
    expect(threads({ events, dreams })).toEqual([{ id: 'work', label: 'work', days: 4, into: 3, other: 6, otherInto: 1 }]);
  });
});

group('speech', () => {
  it('goes on after what is there, and ends a sentence at a pause', () => {
    expect(join('', 'i was at school')).toBe('I was at school'); expect(join('I was at school', 'nobody knew me')).toBe('I was at school. Nobody knew me'); expect(join('Yes.', 'then a boat')).toBe('Yes. Then a boat'); expect(join('Yes', '. No')).toBe('Yes. No'); expect(join('Yes', '')).toBe('Yes');
  });
});
group('the example', () => {
  it('shows mostly dreams that have something to do with their day, and some that don’t', () => { const s = exampleState(new Date(2026, 5, 15, 21)); expect(s.dreams.length).toBeGreaterThan(8); const n = s.dreams.filter((d) => d.crumbs?.length).length / s.dreams.length; expect(n).toBeGreaterThan(0.5); expect(n).toBeLessThan(1); for (const t of threads(s)) expect(t.into).toBeLessThan(t.days); });
});
