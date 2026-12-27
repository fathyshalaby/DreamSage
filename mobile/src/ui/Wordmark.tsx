import { Text, View } from 'react-native';
import { APP } from '../lib/brand';
import { F } from './theme';

export function Wordmark({ height = 28, color }: { height?: number; color: string; bg?: string; crumb?: string }) {
  return (
    <View role="img" aria-label={APP} style={{ alignSelf: 'flex-start' }}>
      <Text allowFontScaling={false} style={{ fontFamily: F.display, fontSize: height, lineHeight: height * 1.2, letterSpacing: 0.4, color }}>{APP}</Text>
    </View>
  );
}
