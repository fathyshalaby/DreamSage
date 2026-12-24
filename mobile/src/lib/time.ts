const pad = (n: number) => String(n).padStart(2, '0');
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** A day runs 04:00 to 04:00, so a 1 am snack counts towards the evening it belongs to. */
export const DAY_START = 4;
export const dayKeyOf = (at: string | Date) => {
  const d = new Date(at);
  d.setHours(d.getHours() - DAY_START);
  return dateKey(d);
};
export const addDays = (key: string, n: number) => {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + n, 12));
};
export const atTime = (key: string, hhmm: string) => {
  const [y, m, d] = key.split('-').map(Number);
  const [h, min] = hhmm.split(':').map(Number);
  return new Date(y, m - 1, d + (h < DAY_START ? 1 : 0), h, min);
};
/** The night someone means when they wake up and write. At 3 am that is the night they are still in. */
export const nightOf = (now: Date) => (now.getHours() < DAY_START ? dayKeyOf(now) : addDays(dayKeyOf(now), -1));
/** Hours since the 04:00 start of the day `key`. */
export const hoursInto = (key: string, at: string | Date) =>
  (new Date(at).getTime() - atTime(key, '04:00').getTime()) / 3.6e6;
export const clock = (at: string | Date) => { const d = new Date(at); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const prettyDay = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
};
export const weekday = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12).toLocaleDateString(undefined, { weekday: 'long' });
};
export const shortDay = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
};
/** Rough times for a day that has passed. Nobody remembers minutes. */
export const PARTS: [string, string][] = [['Morning', '09:00'], ['Afternoon', '15:00'], ['Evening', '19:30'], ['Late', '22:30']];
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
