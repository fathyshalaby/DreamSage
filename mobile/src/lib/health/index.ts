import type { HealthResult } from './map';
export const healthName = 'your phone’s health app';
export const healthAvailable = () => false;
export async function readHealth(_days = 30): Promise<HealthResult> {
  throw new Error('Health data needs the installed iPhone or Android app.');
}
