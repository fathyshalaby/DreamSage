import { Platform, View } from 'react-native';
import { Close, Gap, On, Screen, T, Thing } from '../ui/kit';
import { APP } from '../lib/brand';
import { C, F } from '../ui/theme';
import { coffeeLine } from '../widgets/sync';
import { useStore } from '../lib/store';
import type { DayKind } from '../lib/types';

export default function Widgets() {
  const line = coffeeLine(useStore()); const ios = Platform.OS === 'ios'; const box = { borderRadius: 26, padding: 20, minHeight: 130, justifyContent: 'center' as const };
  return (
    <Screen>
      <Close label="Back" /><Gap h={6} /><T look="title">Widgets</T><Gap h={8} />
      <T>{ios ? `Hold an empty spot on your Home Screen, tap Edit, then Add Widget, and search for ${APP}. For the Lock Screen, hold it and tap Customise.` : `Hold an empty spot on your home screen, choose Widgets, and find ${APP}.`}</T><Gap h={28} />
      <View style={[box, { backgroundColor: C.milk }]}><View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>{(['coffee', 'sweet', 'fastfood', 'alcohol'] as DayKind[]).map((k) => <View key={k} style={{ backgroundColor: C.plate, borderRadius: 10, padding: 6 }}><Thing kind={k} size={46} bg={C.plate} /></View>)}</View></View>
      <Gap h={10} /><T look="strong">Table</T><T>{Platform.OS === 'android' ? 'One tap opens the right item, ready to save.' : 'One tap logs it. The app doesn’t even open.'}</T><Gap h={28} />
      <On place="bed" style={box}><T color={C.butter} style={{ fontFamily: F.loud, fontSize: 25, lineHeight: 29 }}>What did you dream?</T></On>
      <Gap h={10} /><T look="strong">Dream</T><T>{ios ? 'Works on the Lock Screen too. ' : ''}Opens a blank page before it fades.</T><Gap h={28} />
      <View style={[box, { backgroundColor: C.butter }]}><T look="loud">{line.headline}</T><T>{line.detail}</T></View>
      <Gap h={10} /><T look="strong">Coffee crumbs</T><T>How long your last cup may stay with you.</T>
    </Screen>
  );
}
