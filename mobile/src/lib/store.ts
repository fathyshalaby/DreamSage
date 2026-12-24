import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import type { DayEvent, DayKind, Dream, Night, Source, State } from './types';
import { dayKeyOf, newId } from './time';
import { exampleState } from './example';
import { findSymbols } from './dreams';
import { planExperiment } from './patterns';

const KEY = 'dreamsage.v1';
export const EMPTY: State = {
  onboarded: false, lens: 'sharp', bedtime: '23:00', events: [], nights: [], dreams: [], closedDays: [],
  reminders: false, healthConnected: false, usingExample: false,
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
export const getState = () => state;
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useStore = () => useSyncExternalStore(subscribe, getState, getState);
export async function hydrate() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...JSON.parse(raw) };
  } catch (e) { console.warn('Could not read saved data', e); }
  subs.forEach((f) => f());
}

export const actions = {
  patch: set,
  log(kind: DayKind, at: Date = new Date(), note?: string, source: Source = 'app'): string {
    const id = newId();
    set({ events: [...state.events, { id, kind, at: at.toISOString(), note: note?.trim() || undefined, source }] });
    return id;
  },
  logOnce(id: string, kind: DayKind, at: Date, source: Source) {
    if (!state.events.some((e) => e.id === id)) set({ events: [...state.events, { id, kind, at: at.toISOString(), source }] });
  },
  removeEvent(id: string) { set({ events: state.events.filter((e) => e.id !== id) }); },
  saveNight(key: string, patch: Partial<Night>, source: Source = 'app') {
    const old = state.nights.find((n) => n.key === key);
    const next: Night = { ...(old ?? { key, source }), ...patch };
    set({ nights: [...state.nights.filter((n) => n.key !== key), next].sort((a, b) => a.key.localeCompare(b.key)) });
  },
  closeDay(key: string) { if (!state.closedDays.includes(key)) set({ closedDays: [...state.closedDays, key] }); },
  saveDream(d: Omit<Dream, 'id' | 'createdAt' | 'source'>): string {
    const id = newId();
    set({ dreams: [...state.dreams, { ...d, id, symbols: [...new Set([...d.symbols, ...findSymbols(d.text)])], createdAt: new Date().toISOString(), source: 'app' }] });
    const night = state.nights.find((n) => n.key === d.nightKey);
    actions.saveNight(d.nightKey, { recalled: true, nightmare: d.nightmare || !!night?.nightmare });
    return id;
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
  startExperiment(kind: DayKind) { set({ experiment: planExperiment(kind, dayKeyOf(new Date())) }); },
  stopExperiment() { set({ experiment: undefined }); },
  loadExample() { set({ ...exampleState(), usingExample: true, onboarded: true, experiment: undefined }); },
  /** Removes example records only. */
  clearExample() {
    set({
      events: state.events.filter((e) => e.source !== 'example'), nights: state.nights.filter((n) => n.source !== 'example'),
      dreams: state.dreams.filter((d) => d.source !== 'example'), closedDays: [], usingExample: false, experiment: undefined,
    });
  },
  /** Accepts a DreamSage backup file. Throws, and changes nothing, if it isn't one. */
  restore(json: string) {
    const d = JSON.parse(json);
    if (d?.app !== 'dreamsage' || !Array.isArray(d.data?.events) || !Array.isArray(d.data?.nights) || !Array.isArray(d.data?.dreams)) throw new Error('This isn’t a DreamSage backup.');
    set({ ...EMPTY, ...d.data, onboarded: true });
  },
  backup: () => JSON.stringify({ app: 'dreamsage', version: 1, data: state }, null, 2),
  async deleteEverything() { set({ ...EMPTY }); await writing; await AsyncStorage.removeItem(KEY); },
};
