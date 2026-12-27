import { useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { router, Stack, ThemeProvider, DefaultTheme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Fraunces_400Regular } from '@expo-google-fonts/fraunces/400Regular';
import { Fraunces_500Medium } from '@expo-google-fonts/fraunces/500Medium';
import { Outfit_300Light } from '@expo-google-fonts/outfit/300Light';
import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { hydrate, subscribe, takeBrought, useStore } from '../lib/store';
import { keepStorage } from '../lib/install';
import { listenForReplies } from '../lib/reminders';
import { syncWidgets } from '../widgets/sync';
import { Ambient } from '../ui/Ambient';
import { C } from '../ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [fonts, fontError] = useFonts({ Fraunces_400Regular, Fraunces_500Medium, Outfit_300Light, Outfit_400Regular, Outfit_600SemiBold });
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
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.indigo }} />;
  return (
    <SafeAreaProvider>
      <Ambient>
        <ThemeProvider value={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: 'transparent', card: 'transparent' } }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
          <Stack.Protected guard={onboarded}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="checkin" /><Stack.Screen name="log" options={{ presentation: 'modal' }} />
            <Stack.Screen name="tell" /><Stack.Screen name="days" /><Stack.Screen name="day/[key]" /><Stack.Screen name="test" />
            <Stack.Screen name="dream/new" /><Stack.Screen name="dream/about" /><Stack.Screen name="dream/closer" /><Stack.Screen name="dream/[id]" />
            <Stack.Screen name="share" options={{ presentation: 'modal' }} /><Stack.Screen name="widgets" />
          </Stack.Protected>
          <Stack.Protected guard={!onboarded}><Stack.Screen name="welcome" /></Stack.Protected>
        </Stack>
        </ThemeProvider>
      </Ambient>
    </SafeAreaProvider>
  );
}
