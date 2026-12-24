import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { APP } from '../lib/brand';
import { Crumb } from './kit';
import { F } from './theme';

/** The name with a nibble out of its last letter, and the crumb it left. The letter has to stay readable. */
export function Wordmark({ height = 30, color, bg, crumb = color }: { height?: number; color: string; bg: string; crumb?: string }) {
  return (
    <View role="img" aria-label={APP} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'flex-end' }}>
      <View>
        <Text allowFontScaling={false} style={{ fontFamily: F.loud, fontSize: height, lineHeight: height * 1.2, letterSpacing: -height * 0.02, color }}>{APP}</Text>
        <Svg width={height * 0.42} height={height * 0.42} viewBox="0 0 40 40" style={{ position: 'absolute', right: -height * 0.17, top: height * 0.38 }}>{[[25, 15, 11], [15, 21, 4], [20, 26, 4], [27, 28, 4], [14, 13, 4]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill={bg} />)}</Svg>
      </View>
      <View style={{ marginLeft: height * 0.1, marginBottom: height * 0.22 }}><Crumb n={4} size={height * 0.26} color={crumb} /></View>
    </View>
  );
}
