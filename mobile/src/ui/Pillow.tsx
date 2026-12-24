import React from 'react';
import { View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { crumbColor, Crumb } from './kit';
import type { DayKind } from '../lib/types';
import { C } from './theme';

/** On a 200 by 100 board, stretched to fit. Real pillows aren't straight. */
export const PILLOW = 'M8 8C40 2 160 0 200 4V100H6C12 78 2 60 5 40 6 26 0 16 8 8Z';
export const Pillow = ({ width, height }: { width: number; height: number }) => <Svg width={width} height={height} viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden><Path d={PILLOW} fill={C.milk} /></Svg>;

/** A bed for show: a sheet, a pillow at the end, and crumbs from these things. Not a timeline. */
export function Sheet({ height, pillow, things = [], line = 3, size = 17, style }: { height: number; pillow: number; things?: DayKind[]; line?: number; size?: number; style?: ViewStyle }) {
  return (
    <View aria-hidden style={[{ height, borderBottomWidth: line, borderColor: C.milk, backgroundColor: C.crust, overflow: 'hidden' }, style]}>
      <View style={{ position: 'absolute', right: 0, bottom: 0 }}><Pillow width={pillow} height={height * 0.72} /></View>
      {things.map((k, i) => { const left = 12 + (i * 58) / Math.max(1, things.length); return (
        <React.Fragment key={k}>
          <View style={{ position: 'absolute', left: `${left}%`, bottom: 0 }}><Crumb n={i * 5 + 1} size={size} color={crumbColor(k)} /></View>
          {k === 'coffee' ? Array.from({ length: 12 }, (_, j) => <View key={j} style={{ position: 'absolute', left: `${left + 5 + j * 2.4}%`, bottom: j % 3 === 1 ? 2 : 0 }}><Crumb n={j + 3} size={size * 0.52 * (1 - j / 15)} color={crumbColor(k)} /></View>) : null}
        </React.Fragment>); })}
    </View>
  );
}
