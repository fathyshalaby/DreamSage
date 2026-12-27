import React from 'react';
import { View } from 'react-native';
import { SHARP, SLEPT } from '../lib/kinds';
import { sidesOf, type Pattern } from '../lib/patterns';
import { Crumb, Slice, T } from './kit';
import { C } from './theme';

const pile = (n: number, color: string, size: number, seed: number) => <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 3, alignItems: 'center' }}>{Array.from({ length: n }, (_, i) => <Crumb key={i} n={i + seed} size={size} color={color} />)}</View>;

/** Every crumb is one night, so you can see how much there is to go on before you believe an average. */
export function CrumbPlot({ p }: { p: Pattern }) {
  const [withIt, without] = sidesOf(p.exposure); const rate = p.outcome === 'nightmare' || p.outcome === 'headache';
  const head = (indent: number) => <View style={{ flexDirection: 'row', gap: 10, paddingLeft: indent, paddingBottom: 6 }}><T look="strong" style={{ flex: 1, fontSize: 15, lineHeight: 20 }}>{withIt}</T><T look="strong" style={{ flex: 1, fontSize: 15, lineHeight: 20 }}>{without}</T></View>;
  if (rate) {
    const side = (v: number[]) => { const bad = v.filter(Boolean).length; return <View style={{ flex: 1, gap: 8, paddingBottom: 8 }}>{pile(bad, C.jam, 18, 1)}{pile(v.length - bad, C.milk, 18, 30)}<T look="small" style={{ marginTop: 8 }}>{bad} of {v.length} nights</T></View>; };
    return <View role="img" aria-label={`${withIt}: ${p.a.filter(Boolean).length} of ${p.nWith} nights. ${without}: ${p.b.filter(Boolean).length} of ${p.nWithout}.`}>{head(0)}<View style={{ flexDirection: 'row', gap: 10 }}>{side(p.a)}{side(p.b)}</View></View>;
  }
  const words = p.outcome === 'sharp' ? SHARP : SLEPT; const at = (xs: number[], v: number) => xs.filter((x) => Math.round(x) === v).length;
  return (
    <View role="img" aria-label={`${withIt}: ${words.map((w, i) => `${at(p.a, i + 1)} ${w}`).join(', ')}. ${without}: ${words.map((w, i) => `${at(p.b, i + 1)} ${w}`).join(', ')}.`}>
      {head(102)}
      {[5, 4, 3, 2, 1].map((v) => (
        <View key={v} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
          <Slice left={v} size={32} /><T look="small" numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ width: 50 }}>{words[v - 1]}</T>
          {pile(at(p.a, v), C.crust, 14, v * 7)}{pile(at(p.b, v), C.milk, 14, v * 9)}
        </View>
      ))}
    </View>
  );
}
