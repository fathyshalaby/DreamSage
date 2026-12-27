import { useCallback, useRef, useState, type ComponentRef } from 'react';
import type { View } from 'react-native';
import type { DayEvent } from '../lib/types';
import { lieDown } from './Bed';
import { useStill, type Drop } from './Falling';
import { crumbColor } from './kit';

/** Measures the bed and sends a crumb to the exact place where it will lie. */
export function useCrumbs(dayKey: string, bedtime: string, height: number) {
  const root = useRef<ComponentRef<typeof View>>(null); const bed = useRef<ComponentRef<typeof View>>(null);
  const [drops, setDrops] = useState<Drop[]>([]); const still = useStill();
  const land = useCallback((id: string) => setDrops((d) => d.filter((x) => x.id !== id)), []);
  const fall = (events: DayEvent[], id: string, from?: { x: number; y: number }) => {
    if (still || !from) return;
    // Screen readers and keyboards press without a position.
    if (!from.x && !from.y) return;
    root.current?.measureInWindow((rx, ry) => bed.current?.measureInWindow((bx, by, w) => {
      const lie = lieDown(dayKey, events, bedtime, w, height).find((p) => p.e.id === id); if (!lie) return;
      setDrops((d) => [...d, { id, from: { x: from.x - rx, y: from.y - ry }, to: { x: bx - rx + lie.x, y: by - ry + lie.y }, color: crumbColor(lie.e.kind), n: d.length + events.length }]);
    }));
  };
  return { root, bed, drops, land, fall, falling: new Set(drops.map((d) => d.id)) };
}
