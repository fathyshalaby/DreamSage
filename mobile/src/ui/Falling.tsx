import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { Crumb } from './kit';

export interface Drop { id: string; from: { x: number; y: number }; to: { x: number; y: number }; color: string; n: number }

export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => { let on = true; AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (on) setStill(v); }).catch(() => {}); return () => { on = false; }; }, []);
  return still;
}

function One({ d, onLand }: { d: Drop; onLand: (id: string) => void }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const native = Platform.OS !== 'web';
    // Speeds up as it falls, then one small bounce.
    Animated.timing(t, { toValue: 1, duration: 520, easing: Easing.bounce, useNativeDriver: native }).start(() => onLand(d.id));
  }, [d.id, onLand, t]);
  const move = (a: number, b: number) => t.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  return (
    <Animated.View style={{ position: 'absolute', left: -9, top: -9, transform: [{ translateX: move(d.from.x, d.to.x) }, { translateY: move(d.from.y, d.to.y) }, { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '260deg'] }) }] }}>
      <Crumb n={d.n} size={18} color={d.color} />
    </Animated.View>
  );
}
/** Crumbs on their way from the table to the bed. */
export const Falling = ({ drops, onLand }: { drops: Drop[]; onLand: (id: string) => void }) => (
  <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: 'none', overflow: 'hidden' }]}>{drops.map((d) => <One key={d.id} d={d} onLand={onLand} />)}</View>
);
