import type { DayKind } from '../lib/types';
/** Silhouettes in a 24 by 24 box, standing on y = 24 so they can cast a shadow from their feet. */
export const SHAPES: Record<DayKind, string> = {
  coffee: 'M3 9H17V17A6 7 0 0 1 11 24H9A6 7 0 0 1 3 17ZM17 11H18.8A3.9 3.9 0 0 1 18.8 18.8H16.6V16.4H18.8A1.5 1.5 0 0 0 18.8 13.4H17Z',
  alcohol: 'M7 3H17L16.3 9.5A4.4 4.4 0 0 1 13.1 13.7V21.4H16.5V24H7.5V21.4H10.9V13.7A4.4 4.4 0 0 1 7.7 9.5Z',
  sweet: 'M12 24L6.6 12.4H17.4ZM5.6 11.2A6.4 6.4 0 0 1 18.4 11.2Z',
  fastfood: 'M3 14A9 8.5 0 0 1 21 14ZM2.5 15.6H21.5V18.6H2.5ZM4 20.2H20V21.4A2.6 2.6 0 0 1 17.4 24H6.6A2.6 2.6 0 0 1 4 21.4Z',
  latemeal: 'M3 20A9 9.6 0 0 1 21 20ZM10.4 7.6A1.6 1.6 0 0 1 13.6 7.6V10H10.4ZM1.5 21.4H22.5V24H1.5Z',
  dairy: 'M9 3H15V8L17.6 12V22A2 2 0 0 1 15.6 24H8.4A2 2 0 0 1 6.4 22V12L9 8Z',
  workout: 'M12 10.4A7 7 0 0 1 17 22.3V24H7V22.3A7 7 0 0 1 12 10.4ZM7 12.4L8.2 4.6H15.8L17 12.4H14.4L13.6 7H10.4L9.6 12.4Z',
  nap: 'M3 13.4Q12 10.4 21 13.4Q23 18 21 23Q12 25.4 3 23Q1 18 3 13.4Z',
  stress: 'M14.4 2L4.6 15H11L9 24L19.6 10.6H13Z',
  screens: 'M7.4 3H16.6A2 2 0 0 1 18.6 5V22A2 2 0 0 1 16.6 24H7.4A2 2 0 0 1 5.4 22V5A2 2 0 0 1 7.4 3Z',
  calm: 'M8.6 12.6H15.4V24H8.6ZM12 2.6Q16 7.4 12 11Q8 7.4 12 2.6Z',
};
/** Where each silhouette's top sits, so a shadow ends exactly where its hours run out. */
export const TOPS: Record<DayKind, number> = { coffee: 9, alcohol: 3, sweet: 4.8, fastfood: 5.5, latemeal: 6, dairy: 3, workout: 4.6, nap: 12, stress: 2, screens: 3, calm: 2.6 };
