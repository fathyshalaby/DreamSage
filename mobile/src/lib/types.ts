export type Lens = 'sharp' | 'dreams';

export type BuiltinKind =
  | 'coffee' | 'alcohol' | 'sweet' | 'fastfood' | 'latemeal' | 'dairy'
  | 'workout' | 'nap' | 'stress' | 'screens' | 'calm' | 'mind' | 'did' | 'meeting' | 'lateevent';
/** People add their own suspects. The name they typed is part of the kind, so nothing has to be looked up. */
export type OwnKind = `own:${string}`;
export type DayKind = BuiltinKind | OwnKind;

export type Source = 'app' | 'widget' | 'health' | 'example' | 'calendar' | 'google';

export interface DayEvent { id: string; kind: DayKind; at: string; note?: string; source: Source; /** Stress from 1 (low) to 5 (high), when they logged it. */ level?: number; /** Minutes of screen time, when they logged it. */ minutes?: number }

export type Feeling = 'calm' | 'happy' | 'strange' | 'sad' | 'anxious' | 'scared';

/** One night, keyed by the date of the evening it started on (YYYY-MM-DD). */
export interface Night {
  key: string;
  bedAt?: string;
  wokeAt?: string;
  quality?: number;   // 1 (awful) to 5 (great)
  sharp?: number;     // 1 (foggy) to 5 (sharp)
  headache?: boolean;
  /** Did they wake up remembering a dream? Unanswered stays undefined. */
  recalled?: boolean;
  nightmare?: boolean;
  source: Source;
}

export interface Dream {
  id: string; nightKey: string; title?: string; text: string; feeling?: Feeling;
  nightmare: boolean; lucid: boolean; symbols: string[]; createdAt: string; source: Source;
  /** Things from the day before that the dreamer recognised in the dream. Event ids. */
  crumbs?: string[];
  /** What they wrote when the app asked them something. */
  answers?: { q: string; a: string }[];
  /** What an AI wrote about it, if the dreamer sent it one. Goes when the dream's words change. */
  reading?: Reading;
}
export interface Reading { thread: string; question: string; care: boolean; links: { event: string; words: string; why: string }[] }

export interface Experiment { id: string; exposure: string; startKey: string; plan: { key: string; avoid: boolean }[] }
export interface TestResult { id: string; label: string; endedKey: string; have: number; skip: number; diff: number; p: number; outcome: string; ready: boolean }

export interface State {
  onboarded: boolean;
  lens: Lens;
  bedtime: string; // HH:MM, usual bedtime
  waketime: string; // HH:MM, when the morning reminder comes
  /** What they already suspect. Shown first wherever suspects are listed. */
  suspect?: DayKind;
  /** Suspects they added themselves, newest last. */
  own: OwnKind[];
  events: DayEvent[];
  nights: Night[];
  dreams: Dream[];
  /** A dream being written. Saved on every keystroke, because people fall asleep halfway. */
  draft?: { text: string; nightKey: string };
  /** A day being told. Kept like the dream, until it is on the table. */
  telling?: { key: string; text: string };
  /** Days the user confirmed as fully logged, so "no coffee" means none, not "forgot". */
  closedDays: string[];
  experiment?: Experiment;
  results: TestResult[];
  reminders: boolean;
  healthConnected: boolean;
  calendarConnected: boolean;
  googleCalendar: boolean;
  usingExample: boolean;
  ambient?: 'auto' | 'dawn' | 'day' | 'night';
  goals?: string[];
  /** The language they speak in, when it isn't the phone's. */
  tongue?: string;
  /** They agreed that the phone's or browser's speech service may hear them. */
  voiceOut?: boolean;
  /** Turning speech into text on the phone itself didn't work here. */
  voiceHereFailed?: boolean;
}
