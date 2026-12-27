import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';
import type { Lens } from '../lib/types';

/** Shared accents. Mode palettes live in AMBIENT. */
export const C = {
  pearl: '#F7F0EA',
  blush: '#F3D5DC',
  rose: '#E8B7C4',
  lavender: '#D9CDEA',
  plum: '#3B2454',
  indigo: '#1C1230',
  ink: '#3A2744',
  mist: 'rgba(255,255,255,0.58)',
  line: 'rgba(255,255,255,0.42)',
  gold: '#E7C39A',
  amber: '#E0A45A',
  slate: '#0E141C',
  // Legacy aliases so older drawings keep compiling.
  plate: '#F7F0EA',
  crust: '#3B2454',
  butter: '#E7C39A',
  milk: '#F7F0EA',
  jam: '#C46B86',
  toast: '#E7C39A',
  berry: '#E8B7C4',
};

export const SPACE = { xs: 8, sm: 16, md: 24, lg: 32, xl: 48 } as const;
export const TYPE = { display: 40, heading: 24, body: 16, caption: 13 } as const;
export const F = {
  display: 'Fraunces_500Medium',
  displaySoft: 'Fraunces_400Regular',
  text: 'Outfit_400Regular',
  bold: 'Outfit_600SemiBold',
  light: 'Outfit_300Light',
  loud: 'Fraunces_500Medium',
};

export type AmbientName = 'dawn' | 'day' | 'night';
export type AmbientMode = 'auto' | AmbientName;
export type Palette = { from: string; mid: string; to: string; ink: string; soft: string; glass: string; line: string; onGlass: string; accent: string; dark: boolean };

const DREAMER: Record<AmbientName, Palette> = {
  dawn: { from: '#F8D7C8', mid: '#F0C4D4', to: '#E4C7E8', ink: '#3D2438', soft: '#6A4558', glass: 'rgba(255,248,244,0.82)', line: 'rgba(255,255,255,0.7)', onGlass: '#3D2438', accent: '#C46B86', dark: false },
  day: { from: '#F6E4EC', mid: '#E7D8F0', to: '#D5D4F0', ink: '#3A2744', soft: '#5C4666', glass: 'rgba(255,255,255,0.8)', line: 'rgba(255,255,255,0.7)', onGlass: '#3A2744', accent: '#8B6AA8', dark: false },
  night: { from: '#3A2458', mid: '#24163A', to: '#12081C', ink: '#F7EEF4', soft: '#E4D4E0', glass: 'rgba(36,22,58,0.72)', line: 'rgba(255,255,255,0.22)', onGlass: '#F7EEF4', accent: '#E7C39A', dark: true },
};
const PERFORMANCE: Record<AmbientName, Palette> = {
  dawn: { from: '#1B2836', mid: '#15202C', to: '#0E141C', ink: '#E8EEF5', soft: '#C5D4E2', glass: 'rgba(18,28,40,0.78)', line: 'rgba(180,210,230,0.28)', onGlass: '#E8EEF5', accent: '#E0A45A', dark: true },
  day: { from: '#16202B', mid: '#101820', to: '#0B1016', ink: '#E8EEF5', soft: '#C5D4E2', glass: 'rgba(16,24,32,0.8)', line: 'rgba(140,180,220,0.28)', onGlass: '#E8EEF5', accent: '#7EA2D6', dark: true },
  night: { from: '#0C1218', mid: '#090D12', to: '#05070A', ink: '#F2F6FA', soft: '#C5D4E2', glass: 'rgba(9,13,18,0.84)', line: 'rgba(126,162,214,0.28)', onGlass: '#F2F6FA', accent: '#E0A45A', dark: true },
};

export function ambientNow(mode: AmbientMode = 'auto', hour = new Date().getHours()): AmbientName {
  if (mode !== 'auto') return mode;
  if (hour >= 5 && hour < 11) return 'dawn';
  if (hour >= 11 && hour < 18) return 'day';
  return 'night';
}
export const paletteFor = (lens: Lens, name: AmbientName): Palette => (lens === 'sharp' ? PERFORMANCE : DREAMER)[name];

export const SURFACES = {
  table: { bg: 'transparent', ink: C.ink, soft: '#6E5878', field: 'rgba(255,255,255,0.72)', line: C.plum, main: C.plum, onMain: C.pearl, loud: '#B45B78' },
  butter: { bg: 'transparent', ink: C.ink, soft: '#6E5878', field: 'rgba(255,255,255,0.72)', line: C.plum, main: C.plum, onMain: C.pearl, loud: C.plum },
  napkin: { bg: 'transparent', ink: C.ink, soft: '#6E5878', field: 'rgba(255,255,255,0.8)', line: C.plum, main: C.plum, onMain: C.pearl, loud: '#B45B78' },
  bed: { bg: 'transparent', ink: '#F7EEF4', soft: '#D7C4D4', field: 'rgba(255,255,255,0.12)', line: 'rgba(255,255,255,0.28)', main: C.gold, onMain: C.indigo, loud: C.gold },
};
export type Place = keyof typeof SURFACES;
export const PlaceContext = createContext<Place>('table');
export const AmbientContext = createContext<Palette>(DREAMER.day);
export const usePlace = () => {
  const place = SURFACES[useContext(PlaceContext)];
  const ambient = useContext(AmbientContext);
  return { ...place, ink: ambient.ink, soft: ambient.soft, bg: ambient.glass, main: ambient.accent };
};
export const useAmbient = () => useContext(AmbientContext);
export const useWide = () => useWindowDimensions().width >= 900;
