import type { DayKind } from './types';

/**
 * How far each thing's shadow reaches in the picture, in hours.
 * Only coffee's length comes from research: pooled trials put one coffee at 8.8 hours before bed
 * (doi.org/10.1016/j.smrv.2023.101764), though a later trial found nothing at 4 hours for 100 mg
 * (doi.org/10.1093/sleep/zsae230). The others are drawn for orientation and the app says so.
 */
export const KINDS: Record<DayKind, { label: string; past: string; shadow: number; evidence: boolean }> = {
  coffee: { label: 'Coffee', past: 'Had coffee', shadow: 9, evidence: true },
  alcohol: { label: 'Alcohol', past: 'Had a drink', shadow: 4, evidence: false },
  sweet: { label: 'Something sweet', past: 'Ate something sweet', shadow: 3, evidence: false },
  fastfood: { label: 'Fast food', past: 'Ate fast food', shadow: 4, evidence: false },
  latemeal: { label: 'Late meal', past: 'Ate late', shadow: 3, evidence: false },
  dairy: { label: 'Dairy', past: 'Had dairy', shadow: 3, evidence: false },
  workout: { label: 'Workout', past: 'Worked out', shadow: 2, evidence: false },
  nap: { label: 'Nap', past: 'Took a nap', shadow: 4, evidence: false },
  stress: { label: 'Stressful moment', past: 'Had a stressful moment', shadow: 6, evidence: false },
  screens: { label: 'Screens in bed', past: 'Used screens in bed', shadow: 1.5, evidence: false },
  calm: { label: 'Wound down', past: 'Wound down', shadow: 1, evidence: false },
};
export const KIND_ORDER: DayKind[] = ['coffee', 'sweet', 'fastfood', 'latemeal', 'alcohol', 'dairy', 'workout', 'stress', 'nap', 'screens', 'calm'];
