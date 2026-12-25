import { useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AtkinsonHyperlegibleNext_300Light } from '@expo-google-fonts/atkinson-hyperlegible-next/300Light';
import { AtkinsonHyperlegibleNext_400Regular } from '@expo-google-fonts/atkinson-hyperlegible-next/400Regular';
import { AtkinsonHyperlegibleNext_700Bold } from '@expo-google-fonts/atkinson-hyperlegible-next/700Bold';
import { BowlbyOne_400Regular } from '@expo-google-fonts/bowlby-one/400Regular';
import { hydrate, subscribe, takeBrought, useStore } from '../lib/store';
import { keepStorage } from '../lib/install';
import { listenForReplies } from '../lib/reminders';
import { syncWidgets } from '../widgets/sync';
import { C } from '../ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [fonts, fontError] = useFonts({ AtkinsonHyperlegibleNext_300Light, AtkinsonHyperlegibleNext_400Regular, AtkinsonHyperlegibleNext_700Bold, BowlbyOne_400Regular });
  const [loaded, setLoaded] = useState(false);
  const { onboarded } = useStore();
  useEffect(() => { hydrate().then(() => setLoaded(true)); }, []);
  const ready = loaded && (fonts || !!fontError);
  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    if (Platform.OS === 'web') { const id = takeBrought(); if (id) { keepStorage(); setTimeout(() => router.push(`/dream/about?id=${id}`), 0); } return; }
    syncWidgets();
    const replies = listenForReplies();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = subscribe(() => { clearTimeout(timer); timer = setTimeout(syncWidgets, 800); });
    const app = AppState.addEventListener('change', (s) => { if (s === 'active') syncWidgets(); });
    return () => { off(); replies(); app.remove(); clearTimeout(timer); };
  }, [ready]);
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.plate }} />;
  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.plate } }}>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="checkin" /><Stack.Screen name="log" options={{ presentation: 'modal' }} />
          <Stack.Screen name="tell" /><Stack.Screen name="days" /><Stack.Screen name="day/[key]" /><Stack.Screen name="test" />
          <Stack.Screen name="dream/new" /><Stack.Screen name="dream/about" /><Stack.Screen name="dream/closer" /><Stack.Screen name="dream/[id]" />
          <Stack.Screen name="share" options={{ presentation: 'modal' }} /><Stack.Screen name="widgets" />
        </Stack.Protected>
        <Stack.Protected guard={!onboarded}><Stack.Screen name="welcome" /></Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
