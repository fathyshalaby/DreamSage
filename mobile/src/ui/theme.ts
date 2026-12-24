import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';
import { INK } from './art';

/** Breakfast china, burnt toast, butter, milk and jam. */
export const C = { plate: INK.P, crust: INK.K, toast: INK.T, butter: INK.B, milk: INK.M, jam: INK.J, berry: '#FF8FA3' };
export const F = { loud: 'BowlbyOne_400Regular', text: 'AtkinsonHyperlegibleNext_400Regular', bold: 'AtkinsonHyperlegibleNext_700Bold', light: 'AtkinsonHyperlegibleNext_300Light' };

/** There are two places in the app: the table, where the day happens, and the bed, where the night does. */
export const SURFACES = {
  table: { bg: C.plate, ink: C.crust, soft: '#624437', field: C.milk, line: C.crust, main: C.crust, onMain: C.milk, loud: C.jam },
  butter: { bg: C.butter, ink: C.crust, soft: '#5B3A1C', field: C.milk, line: C.crust, main: C.crust, onMain: C.milk, loud: C.crust },
  /** Something on the table that needs an answer. */
  napkin: { bg: C.milk, ink: C.crust, soft: '#624437', field: C.plate, line: C.crust, main: C.crust, onMain: C.milk, loud: C.jam },
  bed: { bg: C.crust, ink: C.milk, soft: '#DCC5B8', field: '#4F2616', line: '#A07A67', main: C.butter, onMain: C.crust, loud: C.butter },
};
export type Place = keyof typeof SURFACES;
export const PlaceContext = createContext<Place>('table');
export const usePlace = () => SURFACES[useContext(PlaceContext)];
/** Room for a menu at the side and two columns. */
export const useWide = () => useWindowDimensions().width >= 900;
