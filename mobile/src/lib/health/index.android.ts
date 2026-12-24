import type * as HC from 'react-native-health-connect';
import { mapHealth, type HealthResult } from './map';

export const healthName = 'Health Connect';
function load(): typeof HC | null { try { return require('react-native-health-connect'); } catch { return null; } }
export const healthAvailable = () => load() !== null;

export async function readHealth(days = 30): Promise<HealthResult> {
  const hc = load();
  if (!hc) throw new Error('Health Connect needs the installed app, not Expo Go.');
  if (!(await hc.initialize())) throw new Error('Install or update Health Connect from the Play Store, then try again.');
  const granted = await hc.requestPermission([
    { accessType: 'read', recordType: 'SleepSession' }, { accessType: 'read', recordType: 'ExerciseSession' }, { accessType: 'read', recordType: 'Nutrition' },
  ]);
  const may = (t: string) => granted.some((g) => 'recordType' in g && g.recordType === t);
  if (!granted.length) throw new Error('No access was given. You can turn it on in Health Connect.');
  const timeRangeFilter = { operator: 'after' as const, startTime: new Date(Date.now() - days * 864e5).toISOString() };
  const sleep = may('SleepSession') ? (await hc.readRecords('SleepSession', { timeRangeFilter })).records : [];
  const workouts = may('ExerciseSession') ? (await hc.readRecords('ExerciseSession', { timeRangeFilter })).records : [];
  const food = may('Nutrition') ? (await hc.readRecords('Nutrition', { timeRangeFilter })).records : [];
  return mapHealth({
    sleep: sleep.map((s) => ({ start: new Date(s.startTime), end: new Date(s.endTime) })),
    workouts: workouts.map((w) => new Date(w.startTime)),
    caffeineMg: food.flatMap((f) => (f.caffeine ? [{ at: new Date(f.startTime), mg: f.caffeine.inMilligrams }] : [])),
    sugarG: food.flatMap((f) => (f.sugar ? [{ at: new Date(f.startTime), g: f.sugar.inGrams }] : [])),
    drinks: [],
  });
}
