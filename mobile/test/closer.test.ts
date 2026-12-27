import { afterEach, describe as group, expect, it, vi } from 'vitest';
vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
import { going, isOpen, lookCloser, parcel, seenBy } from '../src/lib/closer';
import { exampleState } from '../src/lib/example';
import type { DayEvent, Dream } from '../src/lib/types';

const ev = (id: string, day: string, over: Partial<DayEvent> = {}): DayEvent => ({ id, kind: 'did', at: new Date(`${day}T18:00:00`).toISOString(), note: 'The flat went to someone else', source: 'app', ...over });
const dream: Dream = { id: 'd', nightKey: '2026-03-10', text: 'Every door was locked. I didn’t have the key.', nightmare: false, lucid: false, symbols: [], createdAt: '', source: 'app' };
const answer = (status: number, body: unknown) => vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })));
afterEach(() => vi.unstubAllGlobals());

group('what goes out with a dream', () => {
  it('takes the day and the week before, nearest first, and nothing else', () => {
    const g = going(dream, [ev('old', '2026-03-02'), ev('week', '2026-03-03'), ev('day', '2026-03-10'), ev('next', '2026-03-11')]);
    expect(g.map((x) => [x.event.id, x.ago])).toEqual([['day', 0], ['week', 7]]);
  });
  it('never sends anything that came from the phone’s health data', () => {
    expect(going(dream, [ev('h', '2026-03-10', { source: 'health', kind: 'workout' })])).toEqual([]);
  });
  it('sends no ids and no dates', () => {
    const p = JSON.stringify(parcel(dream, going(dream, [ev('secret-id', '2026-03-10', { kind: 'coffee', note: undefined })]), { quality: 2 }));
    expect(p).not.toContain('secret-id'); expect(p).not.toContain('2026'); expect(JSON.parse(p)).toEqual({ dream: dream.text, nightmare: false, slept: 2, items: [{ ago: 0, time: '18:00', what: 'Coffee' }] });
  });
  it('asks whether it is open without sending anything along', async () => {
    answer(200, { open: false }); expect(await isOpen()).toBe(false); expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0]).toHaveLength(1);
  });
});
group('what comes back', () => {
  const things = going(dream, [ev('a', '2026-03-10'), ev('b', '2026-03-09')]);
  it('ties links to the right things and drops numbers that don’t exist', async () => {
    answer(200, { thread: 't', question: 'q', care: false, links: [{ item: 2, words: 'door was locked', why: 'w' }, { item: 9, words: 'x', why: 'y' }] });
    expect(await lookCloser(dream, things)).toEqual({ thread: 't', question: 'q', care: false, links: [{ event: 'b', words: 'door was locked', why: 'w' }] });
  });
  it('knows its own troubles and never shows an unknown one', async () => {
    answer(503, { error: 'closed' }); expect(await lookCloser(dream, things)).toBe('closed'); answer(500, { error: 'server' }); expect(await lookCloser(dream, things)).toBe('unfinished');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('x'); })); expect(await lookCloser(dream, things)).toBe('offline');
  });
  it('marks the words, whatever kind of apostrophe they came with', () => {
    const l = seenBy({ ...dream, reading: { thread: '', question: 'q', care: false, links: [{ event: 'a', words: "didn't have the key", why: 'w' }, { event: 'gone', words: 'door', why: 'w' }] } }, [ev('a', '2026-03-10')]);
    expect(l).toHaveLength(1); expect(l[0].at[0].raw).toBe('didn’t have the key');
  });
  it('the example shows one, with words that are really in the dream', () => {
    for (const day of ['2026-06-18T21:40:00', '2026-12-25T10:00:00']) { const s = exampleState(new Date(day)); const d = s.dreams[s.dreams.length - 1]; const l = seenBy(d, s.events); expect(l).toHaveLength(2); expect(l.every((x) => x.at.length === 1)).toBe(true); }
  });
});
