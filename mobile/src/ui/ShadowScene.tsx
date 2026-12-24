import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { DayEvent } from '../lib/types';
import { KINDS } from '../lib/kinds';
import { hoursInto } from '../lib/time';
import { SHAPES, TOPS } from './shapes';
import { C, F } from './theme';

const FROM = 2; const TO = 27.5; // 06:00 to 07:30, in hours after 04:00

/**
 * The day stands on the horizon and throws its shadow into the night.
 * Each silhouette sits at the hour it happened; the part of its shadow that crosses bedtime turns pink.
 */
export function ShadowScene({ dayKey, events, bedtime, width, height = 300, now, top = 0 }: {
  dayKey: string; events: DayEvent[]; bedtime: string; width: number; height?: number; now?: Date; top?: number;
}) {
  const [bh, bm] = bedtime.split(':').map(Number);
  const bed = ((bh + 20) % 24) + bm / 60;
  const px = width / (TO - FROM); const x = (h: number) => (h - FROM) * px;
  const ground = top + (height - top) * 0.52; const size = Math.min(34, width / 11);
  const sorted = [...events].sort((a, b) => a.at.localeCompare(b.at));
  const hours = sorted.map((e) => Math.max(FROM + 0.4, Math.min(TO - 1.6, hoursInto(dayKey, e.at))));
  // Things close together stand side by side instead of on top of each other.
  const lefts = hours.reduce<number[]>((done, h) => {
    const wanted = Math.max(x(h) - size / 2, done.length ? done[done.length - 1] + size * 0.82 : 4);
    return [...done, Math.max(4, Math.min(width - size - 4, wanted))];
  }, []);
  const items = sorted.map((e, i) => {
    const h = hours[i]; const left = lefts[i];
    const len = KINDS[e.kind].shadow * px; const drop = (height - ground) * [0.34, 0.52, 0.43][i % 3];
    const s = size / 24; const tall = 24 - TOPS[e.kind];
    return { e, body: `matrix(${s} 0 0 ${s} ${left} ${ground - size})`, shade: `matrix(${s} 0 ${-len / tall} ${-drop / tall} ${left + (len * 24) / tall} ${ground + (drop * 24) / tall})`, crosses: h + KINDS[e.kind].shadow > bed };
  });
  const crossing = items.filter((i) => i.crosses).map((i) => KINDS[i.e.kind].label.toLowerCase());
  const n = now ? hoursInto(dayKey, now) : undefined;
  const label = items.length ? `${items.length} things logged. ${crossing.length ? `Shadows reaching past bedtime: ${crossing.join(', ')}.` : 'No shadow reaches bedtime.'}` : 'Nothing logged yet.';
  return (
    <View role="img" aria-label={label}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8FA9C4" /><Stop offset="0.55" stopColor={C.sky} /><Stop offset="1" stopColor={C.belt} />
          </LinearGradient>
          <ClipPath id="day"><Rect x={0} y={ground} width={x(bed)} height={height - ground} /></ClipPath>
          <ClipPath id="night"><Rect x={x(bed)} y={ground} width={width - x(bed)} height={height - ground} /></ClipPath>
        </Defs>
        <Rect width={width} height={ground} fill="url(#sky)" />
        {n !== undefined && n > FROM && n < bed ? <Circle cx={x(n)} cy={ground - 14 - Math.sin(((n - FROM) / (bed - FROM)) * Math.PI) * (ground - top) * 0.5} r={11} fill={C.paper} /> : null}
        <Rect y={ground} width={width} height={height - ground} fill={C.slate} />
        <Rect x={x(bed)} y={ground} width={width - x(bed)} height={height - ground} fill={C.ink} />
        <G clipPath="url(#day)">{items.map((i) => <Path key={i.e.id} d={SHAPES[i.e.kind]} transform={i.shade} fill={C.ink} opacity={0.6} fillRule="evenodd" />)}</G>
        <G clipPath="url(#night)">{items.map((i) => <Path key={i.e.id} d={SHAPES[i.e.kind]} transform={i.shade} fill={C.belt} opacity={0.85} fillRule="evenodd" />)}</G>
        {items.map((i) => <Path key={i.e.id} d={SHAPES[i.e.kind]} transform={i.body} fill={C.ink} fillRule="evenodd" />)}
        <Line x1={x(bed)} x2={x(bed)} y1={ground - size - 16} y2={height} stroke={C.ink} strokeWidth={1.5} />
        {[8, 13, 18].map((h) => <SvgText key={h} x={x(h - 4)} y={height - 9} fontSize={12} fontFamily={F.day} fill={C.sky} textAnchor="middle">{`${h}:00`}</SvgText>)}
        <SvgText x={x(bed) + 6} y={height - 9} fontSize={12} fontFamily={F.dayMid} fill={C.belt}>{`${bedtime} bed`}</SvgText>
      </Svg>
    </View>
  );
}
