import { Platform, View } from 'react-native';
import { Close, Gap, Screen, Shape, T } from '../ui/kit';
import { C, F } from '../ui/theme';
import { coffeeLine } from '../widgets/sync';
import { useStore } from '../lib/store';
import type { DayKind } from '../lib/types';

export default function Widgets() {
  const line = coffeeLine(useStore()); const box = { borderRadius: 26, padding: 18, minHeight: 130, justifyContent: 'center' as const };
  const ios = Platform.OS === 'ios';
  return (
    <Screen>
      <Close label="Back" /><Gap h={6} /><T look="title">Widgets</T><Gap h={8} />
      <T color={C.sky}>{ios ? 'Hold an empty spot on your Home Screen, tap Edit, then Add Widget, and search for DreamSage. For the Lock Screen, hold it and tap Customise.' : 'Hold an empty spot on your home screen, choose Widgets, and find DreamSage.'}</T>
      <Gap h={28} />
      <View style={[box, { backgroundColor: C.ink }]}><View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>{(['coffee', 'sweet', 'fastfood', 'alcohol'] as DayKind[]).map((k) => <Shape key={k} kind={k} size={34} />)}</View></View>
      <Gap h={10} /><T look="strong">Quick log</T><T color={C.sky}>{Platform.OS === 'android' ? 'One tap opens the right item, ready to save.' : 'One tap logs it. The app doesn’t even open.'}</T>
      <Gap h={28} />
      <View style={[box, { backgroundColor: C.belt }]}><T color={C.ink} style={{ fontFamily: F.night, fontSize: 26, lineHeight: 32 }}>What did you dream?</T></View>
      <Gap h={10} /><T look="strong">Catch a dream</T><T color={C.sky}>{ios ? 'Works on the Lock Screen too. ' : ''}Opens a blank page before the dream fades.</T>
      <Gap h={28} />
      <View style={[box, { backgroundColor: C.ink }]}><T look="head" color={C.lamp}>{line.headline}</T><T color={C.sky}>{line.detail}</T></View>
      <Gap h={10} /><T look="strong">Coffee shadow</T><T color={C.sky}>How long your last cup may still count.</T>
    </Screen>
  );
}
