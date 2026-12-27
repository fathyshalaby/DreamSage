import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { DayEvent } from '../lib/types';
import { COFFEE_HOURS, inline } from '../lib/kinds';
import { clock, hoursInto } from '../lib/time';
import { lump } from './art';
import { crumbColor } from './kit';
import { PILLOW } from './Pillow';
import { C, F } from './theme';

const FROM = 2; // 06:00, in hours after 04:00
export const bedHour = (bedtime: string) => { const [h, m] = bedtime.split(':').map(Number); return ((h + 20) % 24) + m / 60; };
export const bedScale = (bedtime: string, width: number) => { const bed = bedHour(bedtime); const px = width / (bed + 3.4 - FROM); return { bed, px, x: (h: number) => (Math.max(FROM + 0.5, h) - FROM) * px }; };

/** The last coffee of the day, if it can still be around at bedtime. */
export function coffeeInBed(dayKey: string, events: DayEvent[], bedtime: string) {
  return events.filter((e) => e.kind === 'coffee' && hoursInto(dayKey, e.at) + COFFEE_HOURS > bedHour(bedtime)).sort((a, b) => a.at.localeCompare(b.at)).pop();
}

const R = 8;
/** Where each crumb lies. Crumbs that fall in the same spot pile up. */
export function lieDown(dayKey: string, events: DayEvent[], bedtime: string, width: number, height: number) {
  const { x } = bedScale(bedtime, width); const floor = height - 28; const at: { e: DayEvent; x: number; y: number }[] = [];
  for (const e of [...events].sort((a, b) => a.at.localeCompare(b.at))) {
    const cx = Math.min(width - R - 2, x(hoursInto(dayKey, e.at))); const under = at.filter((p) => Math.abs(p.x - cx) < R * 1.7).length;
    at.push({ e, x: cx + (under % 2 ? 3 : 0), y: floor - R - under * R * 1.55 });
  }
  return at;
}

/**
 * The bed at the end of the day. Everything that happened left a crumb at its hour, and the pillow starts at bedtime.
 * Coffee trails crumbs for as long as it can last; for the rest nobody knows, so it only leaves the one.
 */
export function Bed({ dayKey, events, bedtime, width, height = 118, falling }: { dayKey: string; events: DayEvent[]; bedtime: string; width: number; height?: number; falling?: Set<string> }) {
  const { bed, px, x } = bedScale(bedtime, width); const floor = height - 28;
  const lying = lieDown(dayKey, events, bedtime, width, height).filter((p) => !falling?.has(p.e.id));
  const late = coffeeInBed(dayKey, events, bedtime);
  const ph = (height - 28) * 0.74; const py = floor - ph;
  const label = events.length ? `${events.map((e) => `${inline(e.kind)} at ${clock(e.at)}`).join(', ')}. Bedtime ${bedtime}.${late ? ` The ${clock(late.at)} coffee can still be around by then.` : ''}` : `Nothing here yet. Bedtime ${bedtime}.`;
  const hours = [8, 12, 16, 20].filter((h) => h - 4 < bed - 1.6);
  return (
    <View role="img" aria-label={label}>
      <Svg width={width} height={height}>
        <Path d={PILLOW} transform={`translate(${x(bed)} ${py}) scale(${(width - x(bed)) / 200} ${ph / 100})`} fill={C.milk} />
        <Rect x={0} y={floor} width={width} height={3} fill={C.milk} />
        {lying.map(({ e, x: left }, i) => e.kind === 'coffee' ? (
          <G key={`t${e.id}`}>{Array.from({ length: 12 }, (_, k) => { const cx = left + ((k + 1) / 12) * COFFEE_HOURS * px; return cx < width - 3 ? <Path key={k} d={lump(k + i)} transform={`translate(${cx} ${floor - 4 - (k % 3) * 2.5}) scale(${4.4 - k * 0.24})`} fill={crumbColor('coffee')} /> : null; })}</G>
        ) : null)}
        {lying.map((p, i) => <Path key={p.e.id} d={lump(i * 5 + 1)} transform={`translate(${p.x} ${p.y}) scale(${R})`} fill={crumbColor(p.e.kind)} stroke={C.crust} strokeWidth={0.12} />)}
        {hours.map((h) => <SvgText key={h} x={x(h - 4)} y={height - 6} fontSize={13.5} fontFamily={F.text} fill="#DCC5B8" textAnchor="middle">{`${h}:00`}</SvgText>)}
        <SvgText x={Math.min(x(bed) + 26, width - 50)} y={height - 6} fontSize={13.5} fontFamily={F.bold} fill={C.butter} textAnchor="middle">{bedtime}</SvgText>
      </Svg>
    </View>
  );
}
