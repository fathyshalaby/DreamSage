import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { AmbientContext, ambientNow, paletteFor, useAmbient, type AmbientMode } from './theme';
import { useStore } from '../lib/store';

export function Ambient({ children }: { children: React.ReactNode }) {
  const s = useStore();
  const palette = paletteFor(s.lens, ambientNow((s.ambient ?? 'auto') as AmbientMode));
  return (
    <AmbientContext.Provider value={palette}>
      <View style={{ flex: 1, backgroundColor: palette.to }}>
        <LinearGradient colors={[palette.from, palette.mid, palette.to]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={StyleSheet.absoluteFill} />
        {children}
      </View>
    </AmbientContext.Provider>
  );
}

export function Glass({ children, style }: { children: React.ReactNode; style?: object }) {
  const palette = useAmbient();
  const frost = useMemo(() => ({ backgroundColor: palette.glass, borderColor: palette.line }), [palette]);
  return (
    <BlurView intensity={palette.dark ? 28 : 36} tint={palette.dark ? 'dark' : 'light'} style={[{ borderRadius: 24, overflow: 'hidden', borderWidth: 1, padding: 16 }, frost, style]}>
      {children}
    </BlurView>
  );
}
