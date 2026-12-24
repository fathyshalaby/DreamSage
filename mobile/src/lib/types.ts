export type Lens = 'sharp' | 'dreams';

export type DayKind =
  | 'coffee' | 'alcohol' | 'sweet' | 'fastfood' | 'latemeal' | 'dairy'
  | 'workout' | 'nap' | 'stress' | 'screens' | 'calm';

export type Source = 'app' | 'widget' | 'health' | 'example';

export interface DayEvent { id: string; kind: DayKind; at: string; note?: string; source: Source }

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
  id: string; nightKey: string; text: string; feeling?: Feeling;
  nightmare: boolean; lucid: boolean; symbols: string[]; createdAt: string; source: Source;
}

export interface Experiment { id: string; kind: DayKind; startKey: string; plan: { key: string; avoid: boolean }[] }

export interface State {
  onboarded: boolean;
  lens: Lens;
  bedtime: string; // HH:MM, usual bedtime
  events: DayEvent[];
  nights: Night[];
  dreams: Dream[];
  /** Days the user confirmed as fully logged, so "no coffee" means none, not "forgot". */
  closedDays: string[];
  experiment?: Experiment;
  reminders: boolean;
  healthConnected: boolean;
  usingExample: boolean;
}
