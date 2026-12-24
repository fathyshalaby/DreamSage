import React from 'react';
import { View } from 'react-native';
import { Crumb } from './kit';
import { C, usePlace } from './theme';

/** Four weeks as two rows of crumbs. `colors` says what each one was; the rest are still to come. */
export function Nights({ colors, of, label, empty }: { colors: string[]; of: number; label: string; empty?: string }) {
  const s = usePlace(); const none = empty ?? (s.bg === C.crust ? '#5C3323' : s.bg === C.butter ? '#E3B02B' : '#A9C6E2');
  return (
    <View role="img" aria-label={label} style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 9, maxWidth: 520 }}>
      {Array.from({ length: of }, (_, i) => <View key={i} style={{ width: `${100 / 14}%`, alignItems: 'center' }}><Crumb n={i + 2} size={19} color={colors[i] ?? none} /></View>)}
    </View>
  );
}
