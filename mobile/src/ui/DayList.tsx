import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import type { DayEvent } from '../lib/types';
import { labelOf } from '../lib/kinds';
import { clock } from '../lib/time';
import { T, Thing } from './kit';

/** What happened, in order. Tapping something changes or removes it. */
export function DayList({ events }: { events: DayEvent[] }) {
  return (
    <View>
      {[...events].sort((a, b) => a.at.localeCompare(b.at)).map((e) => (
        <Pressable key={e.id} role="link" aria-label={`Change ${labelOf(e.kind)} at ${clock(e.at)}`} onPress={() => router.push(`/log?id=${e.id}`)}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, opacity: pressed ? 0.6 : 1 })}>
          <Thing kind={e.kind} size={36} bites={1} />
          <View style={{ flex: 1 }}><T>{labelOf(e.kind)}{e.level ? ` · ${e.level}/5` : ''}{e.minutes ? ` · ${e.minutes} min` : ''}</T>{e.note ? <T look="small" soft>{e.note}</T> : null}</View>
          <T soft style={{ fontVariant: ['tabular-nums'] }}>{clock(e.at)}</T>
        </Pressable>
      ))}
    </View>
  );
}
