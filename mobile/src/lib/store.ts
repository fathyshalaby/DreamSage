import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import type { DayEvent, DayKind, Dream, Night, Source, State, TestResult } from './types';
import { addDays, dayKeyOf, newId, nightOf } from './time';
import { exampleState } from './example';
import { findSymbols } from './dreams';
import { connect } from './connect';
import { APP } from './brand';
import { isKind, makeOwn } from './kinds';
import { planExperiment } from './patterns';

/** Things from the day that stand in the dream word for word. The dreamer can take them out again. */
const clear = (d: Pick<Dream, 'text' | 'nightKey' | 'feeling' | 'nightmare'>) => connect(d, state.events).filter((l) => l.why === 'same').map((l) => l.event.id);
const KEY = 'dreamsage.v1';
const OLD_KEY = 'nightcrumb.v1';
export const EMPTY: State = {
  onboarded: false, lens: 'dreams', bedtime: '23:00', waketime: '07:30', own: [], events: [], nights: [], dreams: [], closedDays: [], results: [],
  reminders: false, healthConnected: false, calendarConnected: false, googleCalendar: false, usingExample: false, ambient: 'auto', goals: [],
};
let state: State = EMPTY;
const subs = new Set<() => void>();
let writing: Promise<unknown> = Promise.resolve();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
  const snapshot = JSON.stringify(state);
  writing = writing.then(() => AsyncStorage.setItem(KEY, snapshot)).catch((e) => console.warn('Could not save', e));
}
const HANDOVER = 'dreamsage.handover';
const OLD_HANDOVER = 'nightcrumb.handover';
let arrived = false;
/** True when the landing page has already explained the idea and asked what they came for. */
export const cameFromSite = () => arrived;
let brought: string | undefined;
/** The dream someone wrote on the landing page, once. Goes straight to its crumbs. */
export const takeBrought = () => { const id = brought; brought = undefined; return id; };
export const getState = () => state;
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useStore = () => useSyncExternalStore(subscribe, getState, getState);
export async function hydrate() {
  try {
    const raw = await AsyncStorage.getItem(KEY) ?? await AsyncStorage.getItem(OLD_KEY);
    if (raw) state = { ...EMPTY, ...JSON.parse(raw) };
    // Only on the web: what someone wrote or tapped on the landing page, left in the same browser.
    const hand = await AsyncStorage.getItem(HANDOVER) ?? await AsyncStorage.getItem(OLD_HANDOVER);
    if (hand) {
      await AsyncStorage.removeItem(HANDOVER); await AsyncStorage.removeItem(OLD_HANDOVER); const h = JSON.parse(hand) as { lens?: unknown; suspect?: unknown; text?: unknown };
      if (!state.onboarded && (h.lens === 'sharp' || h.lens === 'dreams')) { state = { ...state, lens: h.lens }; arrived = true; }
      if (!state.onboarded && isKind(h.suspect)) state = { ...state, suspect: h.suspect };
      // They asked for the crumbs, not for questions about bedtime. Those have a usual answer, and live under You.
      if (typeof h.text === 'string' && h.text.trim()) { const draft = state.draft; brought = actions.saveDream({ nightKey: nightOf(new Date()), text: h.text.trim().slice(0, 5000) }); set({ onboarded: true, draft }); }
    }
  } catch (e) { console.warn('Could not read saved data', e); }
  subs.forEach((f) => f());
}

export const actions = {
  patch: set,
  log(kind: DayKind, at: Date = new Date(), note?: string, source: Source = 'app', extra?: Pick<DayEvent, 'level' | 'minutes'>): string {
    const id = newId();
    set({ events: [...state.events, { id, kind, at: at.toISOString(), note: note?.trim() || undefined, source, ...(extra?.level ? { level: extra.level } : {}), ...(extra?.minutes ? { minutes: extra.minutes } : {}) }] });
    return id;
  },
  logOnce(id: string, kind: DayKind, at: Date, source: Source) {
    if (!state.events.some((e) => e.id === id)) set({ events: [...state.events, { id, kind, at: at.toISOString(), source }] });
  },
  updateEvent(id: string, patch: Partial<Pick<DayEvent, 'kind' | 'at' | 'note' | 'level' | 'minutes'>>) { set({ events: state.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) }); },
  removeEvent(id: string) { set({ events: state.events.filter((e) => e.id !== id) }); },
  saveNight(key: string, patch: Partial<Night>, source: Source = 'app') {
    const old = state.nights.find((n) => n.key === key);
    const next: Night = { ...(old ?? { key, source }), ...patch };
    set({ nights: [...state.nights.filter((n) => n.key !== key), next].sort((a, b) => a.key.localeCompare(b.key)) });
  },
  setClosed(key: string, on: boolean) { const rest = state.closedDays.filter((k) => k !== key); set({ closedDays: on ? [...rest, key] : rest }); },
  /** Adds something of their own to the table and returns its kind. The same name in other capitals is the same thing. */
  addOwn(name: string): DayKind | undefined {
    const k = makeOwn(name); if (!k) return undefined;
    const same = state.own.find((x) => x.toLowerCase() === k.toLowerCase()); if (same) return same;
    set({ own: [...state.own, k] }); return k;
  },
  /** Takes it off the table. Days that already have it keep it. */
  removeOwn(kind: DayKind) { set({ own: state.own.filter((k) => k !== kind), suspect: state.suspect === kind ? undefined : state.suspect }); },
  saveDream(d: Pick<Dream, 'nightKey' | 'text'> & Partial<Dream>): string {
    const id = newId();
    const title = d.title?.trim() || undefined;
    set({ dreams: [...state.dreams, { nightmare: false, lucid: false, ...d, title, id, symbols: d.symbols ?? findSymbols(`${title ?? ''} ${d.text}`), crumbs: d.crumbs ?? clear({ nightmare: false, ...d }), createdAt: new Date().toISOString(), source: 'app' }], draft: undefined });
    actions.saveNight(d.nightKey, { recalled: true, ...(d.nightmare ? { nightmare: true } : {}) });
    return id;
  },
  updateDream(id: string, patch: Partial<Omit<Dream, 'id' | 'source' | 'createdAt'>>) {
    const old = state.dreams.find((d) => d.id === id); if (!old) return;
    const next = { ...old, ...patch };
    // It was about these words and this week. With others it would no longer be true.
    if ((patch.text !== undefined && patch.text !== old.text) || (patch.nightKey && patch.nightKey !== old.nightKey)) next.reading = undefined;
    if (patch.text !== undefined && !patch.crumbs) { const before = clear(old); next.crumbs = [...new Set([...(old.crumbs ?? []), ...clear(next).filter((x) => !before.includes(x))])]; }
    set({ dreams: state.dreams.map((d) => (d.id === id ? next : d)) });
    if (patch.nightmare !== undefined || patch.nightKey) actions.saveNight(next.nightKey, { recalled: true, nightmare: state.dreams.some((d) => d.nightKey === next.nightKey && d.nightmare) });
  },
  removeDream(id: string) { set({ dreams: state.dreams.filter((d) => d.id !== id) }); },
  /** Adds records from Apple Health or Health Connect. Never overwrites something the user typed. */
  mergeHealth(events: Omit<DayEvent, 'source'>[], nights: Pick<Night, 'key' | 'bedAt' | 'wokeAt'>[]) {
    const have = new Set(state.events.map((e) => e.id));
    const fresh = events.filter((e) => !have.has(e.id)).map((e) => ({ ...e, source: 'health' as const }));
    const byKey = new Map(state.nights.map((n) => [n.key, n]));
    for (const n of nights) {
      const old = byKey.get(n.key);
      byKey.set(n.key, old ? { ...old, bedAt: old.bedAt ?? n.bedAt, wokeAt: old.wokeAt ?? n.wokeAt } : { ...n, source: 'health' });
    }
    set({ events: [...state.events, ...fresh], nights: [...byKey.values()].sort((a, b) => a.key.localeCompare(b.key)) });
    return fresh.length + nights.length;
  },
  startExperiment(exposure: string, startKey = dayKeyOf(new Date())) { set({ experiment: planExperiment(exposure, startKey) }); },
  /** Ends the test and keeps what it found. */
  finishExperiment(r: TestResult) { set({ experiment: undefined, results: [r, ...state.results.filter((x) => x.id !== r.id)] }); },
  loadExample() { set({ ...EMPTY, ...exampleState(), usingExample: true, onboarded: true, lens: state.lens, ambient: state.ambient, goals: state.goals }); },
  /** A shorter sample so a reviewer can try a week of days and dreams without waiting. Patterns still need more nights. */
  loadSampleWeek() {
    const full = exampleState(); const from = addDays(dayKeyOf(new Date()), -7);
    const events = full.events.filter((e) => dayKeyOf(e.at) >= from);
    const nights = full.nights.filter((n) => n.key >= from);
    const dreams = full.dreams.filter((d) => d.nightKey >= from);
    const closedDays = full.closedDays.filter((k) => k >= from);
    set({ ...EMPTY, events, nights, dreams, closedDays, usingExample: true, onboarded: true, lens: state.lens, ambient: state.ambient, goals: state.goals });
  },
  /** Removes example records only. */
  clearExample() {
    const events = state.events.filter((e) => e.source !== 'example'); const mine = new Set(events.map((e) => dayKeyOf(e.at)));
    set({ events, nights: state.nights.filter((n) => n.source !== 'example'), dreams: state.dreams.filter((d) => d.source !== 'example'),
      closedDays: state.closedDays.filter((k) => mine.has(k)), usingExample: false, experiment: undefined,
      onboarded: [...events, ...state.nights, ...state.dreams].some((x) => x.source !== 'example') });
  },
  /** Accepts a backup file, also one from before the app was renamed. Throws, and changes nothing, if it isn't one. */
  removeReadings() { set({ dreams: state.dreams.map((d) => (d.reading && d.source !== 'example' ? { ...d, reading: undefined } : d)) }); },
  restore(json: string) {
    const d = JSON.parse(json);
    if (!['nightcrumb', 'dreamsage', 'somnia'].includes(d?.app) || !Array.isArray(d.data?.events) || !Array.isArray(d.data?.nights) || !Array.isArray(d.data?.dreams)) throw new Error(`This isn’t a ${APP} backup.`);
    set({ ...EMPTY, ...d.data, experiment: d.data.experiment?.exposure ? d.data.experiment : undefined, onboarded: true });
  },
  backup: () => JSON.stringify({ app: 'somnia', version: 1, data: state }, null, 2),
  replayOnboarding() { set({ onboarded: false }); },
  mergeCalendar(events: Omit<DayEvent, 'source'>[], source: Source = 'calendar') {
    const have = new Set(state.events.map((e) => e.id));
    const fresh = events.filter((e) => !have.has(e.id)).map((e) => ({ ...e, source }));
    set({ events: [...state.events, ...fresh], calendarConnected: source === 'calendar' ? true : state.calendarConnected, googleCalendar: source === 'google' ? true : state.googleCalendar });
    return fresh.length;
  },
  async deleteEverything() { set({ ...EMPTY }); await writing; await AsyncStorage.removeItem(KEY); await AsyncStorage.removeItem(OLD_KEY); },
};
