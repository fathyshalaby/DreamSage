import type * as HK from '@kingstinct/react-native-healthkit';
import { mapHealth, type HealthResult } from './map';

export const healthName = 'Apple Health';
/** Missing in Expo Go, where only Expo's own native code is present. */
function load(): typeof HK | null { try { return require('@kingstinct/react-native-healthkit'); } catch { return null; } }
export const healthAvailable = () => { try { return !!load()?.isHealthDataAvailable(); } catch { return false; } };

export async function readHealth(days = 30): Promise<HealthResult> {
  const hk = load();
  if (!hk) throw new Error('Apple Health needs the installed app, not Expo Go.');
  await hk.requestAuthorization({
    toRead: [
      'HKCategoryTypeIdentifierSleepAnalysis', 'HKWorkoutTypeIdentifier', 'HKQuantityTypeIdentifierDietaryCaffeine',
      'HKQuantityTypeIdentifierDietarySugar', 'HKQuantityTypeIdentifierNumberOfAlcoholicBeverages',
    ],
  });
  const date = { startDate: new Date(Date.now() - days * 864e5), endDate: new Date() };
  const opts = { limit: 0, filter: { date } };
  const [sleep, workouts, caffeine, sugar, drinks] = await Promise.all([
    hk.queryCategorySamples('HKCategoryTypeIdentifierSleepAnalysis', opts),
    hk.queryWorkoutSamples(opts),
    hk.queryQuantitySamples('HKQuantityTypeIdentifierDietaryCaffeine', { ...opts, unit: 'mg' }),
    hk.queryQuantitySamples('HKQuantityTypeIdentifierDietarySugar', { ...opts, unit: 'g' }),
    hk.queryQuantitySamples('HKQuantityTypeIdentifierNumberOfAlcoholicBeverages', opts),
  ]);
  return mapHealth({
    // 0 is "in bed" and 2 is "awake"; everything else is a kind of sleep.
    sleep: sleep.filter((s) => s.value !== 0 && s.value !== 2).map((s) => ({ start: new Date(s.startDate), end: new Date(s.endDate) })),
    workouts: workouts.map((w) => new Date(w.startDate)),
    caffeineMg: caffeine.map((c) => ({ at: new Date(c.startDate), mg: c.quantity })),
    sugarG: sugar.map((s) => ({ at: new Date(s.startDate), g: s.quantity })),
    drinks: drinks.map((d) => new Date(d.startDate)),
  });
}
