import { Pressable, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Crumb, tap } from '../../ui/kit';
import { Text } from 'react-native';
import { C, F, useWide } from '../../ui/theme';
import { Wordmark } from '../../ui/Wordmark';

const NAMES: Record<string, string> = { index: 'Today', dreams: 'Dreams', patterns: 'Patterns', you: 'You' };

export default function TabsLayout() {
  const i = useSafeAreaInsets(); const wide = useWide();
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.plate }, tabBarPosition: wide ? 'top' : 'bottom' }}
      tabBar={({ state, navigateToTab }) => (
        <View role="navigation" style={wide ? { height: 72 + i.top, paddingTop: i.top, backgroundColor: C.crust, paddingHorizontal: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } : { backgroundColor: C.crust, paddingBottom: Math.max(i.bottom, 6), paddingTop: 2 }}>
          {wide ? <View><Wordmark height={27} color={C.butter} bg={C.crust} /></View> : null}
          <View role="tablist" style={{ flexDirection: 'row', gap: wide ? 40 : 0 }}>
            {state.routes.map((r, n) => {
              const on = state.index === n;
              return (
                <Pressable key={r.key} role="tab" aria-selected={on} onPress={() => { tap(); navigateToTab(r.key); }} style={{ flex: wide ? undefined : 1, minHeight: 54, alignItems: 'center', justifyContent: 'center' }}>
                  <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: on ? F.bold : F.text, fontSize: wide ? 18 : 16, color: on ? C.butter : '#DCC5B8' }}>{NAMES[r.name]}</Text>
                  <View style={{ height: 9, marginTop: 1 }}>{on ? <Crumb n={n + 2} size={9} color={C.butter} /> : null}</View>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}>
      <Tabs.Screen name="index" /><Tabs.Screen name="dreams" /><Tabs.Screen name="patterns" /><Tabs.Screen name="you" />
    </Tabs>
  );
}
