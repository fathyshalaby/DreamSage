import { beforeEach, describe as group, expect, it, vi } from 'vitest';
const disk = new Map<string, string>();
vi.mock('@react-native-async-storage/async-storage', () => ({ default: { getItem: async (k: string) => disk.get(k) ?? null, setItem: async (k: string, v: string) => { disk.set(k, v); }, removeItem: async (k: string) => { disk.delete(k); } } }));
import { actions, getState, hydrate, takeBrought } from '../src/lib/store';

beforeEach(async () => { await actions.deleteEverything(); disk.clear(); });

group('store', () => {
  it('keeps a nightmare answer in step with the dreams of that night', () => {
    const id = actions.saveDream({ nightKey: '2026-03-01', text: 'I fell' });
    expect(getState().nights[0].nightmare).toBeUndefined();
    actions.updateDream(id, { nightmare: true }); expect(getState().nights[0].nightmare).toBe(true);
    actions.updateDream(id, { nightmare: false }); expect(getState().nights[0].nightmare).toBe(false);
  });
  it('drops what the AI wrote when the words of the dream change, and only then', () => {
    const id = actions.saveDream({ nightKey: '2026-03-01', text: 'I fell' }); const reading = { thread: '', question: 'q', care: false, links: [] };
    actions.updateDream(id, { reading }); actions.updateDream(id, { feeling: 'sad', text: 'I fell' }); expect(getState().dreams[0].reading).toEqual(reading);
    actions.updateDream(id, { text: 'I flew' }); expect(getState().dreams[0].reading).toBeUndefined();
    actions.updateDream(id, { reading }); actions.updateDream(id, { nightKey: '2026-02-20' }); expect(getState().dreams[0].reading).toBeUndefined();
    actions.updateDream(id, { reading }); actions.removeReadings(); expect(getState().dreams[0].reading).toBeUndefined(); expect(getState().dreams).toHaveLength(1);
  });
  it('drops the draft once the dream is kept', () => {
    actions.patch({ draft: { text: 'I f', nightKey: '2026-03-01' } }); actions.saveDream({ nightKey: '2026-03-01', text: 'I fell' });
    expect(getState().draft).toBeUndefined();
  });
  it('treats the same own item in other capitals as one', () => {
    expect(actions.addOwn(' Gluten ')).toBe('own:Gluten'); expect(actions.addOwn('gluten')).toBe('own:Gluten'); expect(actions.addOwn('  ')).toBeUndefined();
    expect(getState().own).toHaveLength(1);
  });
  it('clearing the example keeps what the person added', () => {
    actions.loadExample(); const id = actions.log('sweet'); actions.clearExample();
    expect(getState().events.map((e) => e.id)).toEqual([id]); expect(getState().nights).toHaveLength(0); expect(getState().onboarded).toBe(true);
  });
  it('loads a sample week that is shorter than the sample month', () => {
    actions.loadSampleWeek();
    const week = getState();
    expect(week.usingExample).toBe(true); expect(week.nights.length).toBeGreaterThan(0); expect(week.nights.length).toBeLessThanOrEqual(8);
    expect(week.dreams.every((d) => d.title)).toBe(true);
    actions.loadExample();
    expect(getState().nights.length).toBeGreaterThan(week.nights.length);
  });
  it('keeps a dream title with the entry', () => {
    const id = actions.saveDream({ nightKey: '2026-03-01', title: ' The locked school ', text: 'Every door was locked.' });
    expect(getState().dreams.find((d) => d.id === id)?.title).toBe('The locked school');
  });
  it('stores a stress level and screen-time minutes', () => {
    actions.log('stress', new Date('2026-03-01T15:00:00'), 'Deadline', 'app', { level: 4 });
    actions.log('screens', new Date('2026-03-01T23:10:00'), undefined, 'app', { minutes: 45 });
    expect(getState().events.map((e) => [e.kind, e.level, e.minutes])).toEqual([['stress', 4, undefined], ['screens', undefined, 45]]);
  });
  it('reads its own backups and old ones, and refuses anything else without touching the data', () => {
    actions.log('coffee'); const mine = actions.backup(); const old = JSON.stringify({ app: 'dreamsage', data: { events: [], nights: [], dreams: [] } });
    expect(() => actions.restore('{"app":"other"}')).toThrow(); expect(getState().events).toHaveLength(1);
    actions.restore(old); expect(getState().events).toHaveLength(0); expect(getState().own).toEqual([]);
    actions.restore(mine); expect(getState().events).toHaveLength(1);
  });
  it('takes a dream from the landing page straight in, and only once', async () => {
    disk.set('nightcrumb.handover', JSON.stringify({ lens: 'dreams', text: ' Back at school ' })); await hydrate();
    const id = takeBrought(); expect(getState().dreams).toMatchObject([{ id, text: 'Back at school' }]); expect(getState()).toMatchObject({ onboarded: true, lens: 'dreams' });
    expect(takeBrought()).toBeUndefined(); expect(disk.has('nightcrumb.handover')).toBe(false);
  });
  it('takes a suspect from the landing page without skipping the start', async () => {
    disk.set('nightcrumb.handover', JSON.stringify({ lens: 'sharp', suspect: 'sweet' })); await hydrate(); expect(getState()).toMatchObject({ onboarded: false, suspect: 'sweet' }); expect(takeBrought()).toBeUndefined();
  });
  it('keeps the result when a test ends', () => {
    actions.startExperiment('coffee-late', '2026-03-01');
    actions.finishExperiment({ id: 'x', label: 'coffee after 2 pm', endedKey: '2026-03-29', have: 12, skip: 13, diff: -1, p: 0.01, outcome: 'sharp', ready: true });
    expect(getState().experiment).toBeUndefined(); expect(getState().results).toHaveLength(1);
  });
});
