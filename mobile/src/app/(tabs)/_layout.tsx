import { Pressable, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { T, tap } from '../../ui/kit';
import { C, F } from '../../ui/theme';

const NAMES: Record<string, string> = { index: 'Today', dreams: 'Dreams', patterns: 'Patterns', you: 'You' };

export default function TabsLayout() {
  const i = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.shade } }}
      tabBar={({ state, navigateToTab }) => (
        <View role="tablist" style={{ flexDirection: 'row', backgroundColor: C.ink, paddingBottom: Math.max(i.bottom, 8), paddingTop: 6 }}>
          {state.routes.map((r, n) => {
            const on = state.index === n;
            return (
              <Pressable key={r.key} role="tab" aria-selected={on} onPress={() => { tap(); navigateToTab(r.key); }}
                style={{ flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center' }}>
                <T maxFontSizeMultiplier={1.2} style={{ fontFamily: on ? F.dayBold : F.day, fontSize: 15.5 }} color={on ? C.belt : C.haze}>{NAMES[r.name]}</T>
              </Pressable>
            );
          })}
        </View>
      )}>
      <Tabs.Screen name="index" /><Tabs.Screen name="dreams" /><Tabs.Screen name="patterns" /><Tabs.Screen name="you" />
    </Tabs>
  );
}
