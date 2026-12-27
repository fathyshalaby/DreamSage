import { Pressable, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { tap } from '../../ui/kit';
import { F, SPACE, useAmbient, useWide } from '../../ui/theme';
import { Wordmark } from '../../ui/Wordmark';
import { useStore } from '../../lib/store';

const NAMES: Record<string, string> = { index: 'Today', dreams: 'Dreams', patterns: 'Patterns', you: 'You' };

export default function TabsLayout() {
  const i = useSafeAreaInsets(); const wide = useWide(); const ambient = useAmbient(); const lens = useStore().lens;
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: ambient.to }, tabBarPosition: wide ? 'top' : 'bottom' }}
      tabBar={({ state, navigateToTab }) => (
        <BlurView intensity={32} tint={ambient.dark ? 'dark' : 'light'} style={wide ? { paddingTop: i.top, paddingHorizontal: SPACE.xl, borderBottomWidth: 1, borderColor: ambient.line, backgroundColor: ambient.glass } : { paddingBottom: Math.max(i.bottom, SPACE.xs), borderTopWidth: 1, borderColor: ambient.line, backgroundColor: ambient.glass }}>
          <View role="navigation" style={wide ? { height: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } : undefined}>
            {wide ? <View><Wordmark height={24} color={ambient.ink} /><Text style={{ fontFamily: F.text, fontSize: 13, color: ambient.soft }}>{lens === 'dreams' ? 'Dreamer' : 'Performance'}</Text></View> : null}
            <View role="tablist" style={{ flexDirection: 'row', gap: wide ? SPACE.lg : 0 }}>
              {state.routes.map((r) => {
                const on = state.index === state.routes.indexOf(r);
                return (
                  <Pressable key={r.key} role="tab" aria-selected={on} onPress={() => { tap(); navigateToTab(r.key); }} style={{ flex: wide ? undefined : 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' }}>
                    <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: on ? F.bold : F.text, fontSize: 16, color: on ? ambient.ink : ambient.soft }}>{NAMES[r.name]}</Text>
                    <View style={{ height: 8, marginTop: 4, width: 8, borderRadius: 4, backgroundColor: on ? ambient.accent : 'transparent' }} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        </BlurView>
      )}>
      <Tabs.Screen name="index" /><Tabs.Screen name="dreams" /><Tabs.Screen name="patterns" /><Tabs.Screen name="you" />
    </Tabs>
  );
}
