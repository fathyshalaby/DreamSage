import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { actions, useStore } from '../lib/store';
import { labelOf, tableOrder } from '../lib/kinds';
import type { DayKind } from '../lib/types';
import { Button, Field, Gap, T, TextButton, Thing, thud } from './kit';

/** Everything you can have or do, laid out to be bitten. */
export function Table({ onPick, counts, picked, only, start = 6, size = 82, across = 3 }: {
  onPick: (k: DayKind, from?: { x: number; y: number }) => void; counts?: Map<DayKind, number>; picked?: DayKind; only?: (k: DayKind) => boolean; start?: number; size?: number; across?: number;
}) {
  const s = useStore(); const [all, setAll] = useState(false); const [adding, setAdding] = useState(false); const [name, setName] = useState('');
  const list = tableOrder(s.events, s.own, s.suspect).filter((k) => !only || only(k)); const shown = all ? list : list.filter((k, i) => i < start || k === picked || counts?.get(k));
  const add = () => { const k = actions.addOwn(name); if (!k) return; setName(''); setAdding(false); onPick(k); };
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4, rowGap: 16 }}>
        {shown.map((k) => { const n = counts?.get(k) ?? (picked === k ? 1 : 0); return (
          <Pressable key={k} role="button" aria-label={n && counts ? `${labelOf(k)}, ${n} so far` : labelOf(k)} aria-pressed={picked ? picked === k : undefined}
            onPress={(e) => { thud(); onPick(k, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }); }}
            style={({ pressed }) => ({ width: `${100 / across}%`, maxWidth: 190, alignItems: 'center', paddingHorizontal: 4, opacity: picked && picked !== k ? 0.5 : 1, transform: [{ scale: pressed ? 0.93 : 1 }] })}>
            <Thing kind={k} size={size} bites={Math.min(3, n)} />
            <T style={{ marginTop: 5, textAlign: 'center' }} numberOfLines={2} maxFontSizeMultiplier={1.3}>{labelOf(k)}</T>
          </Pressable>); })}
      </View>
      <Gap h={10} />
      {!all && list.length > shown.length ? <TextButton label="Show everything" onPress={() => setAll(true)} /> : adding ? (
        <View style={{ gap: 10, maxWidth: 440 }}>
          <Field autoFocus value={name} onChangeText={setName} maxLength={24} placeholder="Gluten, gaming, Mum called" aria-label="Name of your own item" onSubmitEditing={add} returnKeyType="done" />
          <Button label={name.trim() ? `Add ${name.trim()}` : 'Type a name first'} disabled={!name.trim()} onPress={add} />
        </View>
      ) : <TextButton label="Add your own" onPress={() => setAdding(true)} />}
    </View>
  );
}
