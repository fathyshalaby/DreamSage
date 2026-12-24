import { useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AveriaSerifLibre_300Light } from '@expo-google-fonts/averia-serif-libre/300Light';
import { AveriaSerifLibre_400Regular } from '@expo-google-fonts/averia-serif-libre/400Regular';
import { AveriaSerifLibre_700Bold } from '@expo-google-fonts/averia-serif-libre/700Bold';
import { SchibstedGrotesk_400Regular } from '@expo-google-fonts/schibsted-grotesk/400Regular';
import { SchibstedGrotesk_500Medium } from '@expo-google-fonts/schibsted-grotesk/500Medium';
import { SchibstedGrotesk_700Bold } from '@expo-google-fonts/schibsted-grotesk/700Bold';
import { SchibstedGrotesk_800ExtraBold } from '@expo-google-fonts/schibsted-grotesk/800ExtraBold';
import { hydrate, subscribe, useStore } from '../lib/store';
import { listenForReplies } from '../lib/reminders';
import { syncWidgets } from '../widgets/sync';
import { C } from '../ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const [fonts, fontError] = useFonts({
    AveriaSerifLibre_300Light, AveriaSerifLibre_400Regular, AveriaSerifLibre_700Bold,
    SchibstedGrotesk_400Regular, SchibstedGrotesk_500Medium, SchibstedGrotesk_700Bold, SchibstedGrotesk_800ExtraBold,
  });
  const [loaded, setLoaded] = useState(false);
  const { onboarded } = useStore();
  useEffect(() => { hydrate().then(() => setLoaded(true)); }, []);
  const ready = loaded && (fonts || !!fontError);
  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    if (Platform.OS === 'web') return;
    syncWidgets();
    const replies = listenForReplies();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = subscribe(() => { clearTimeout(timer); timer = setTimeout(syncWidgets, 800); });
    const app = AppState.addEventListener('change', (s) => { if (s === 'active') syncWidgets(); });
    return () => { off(); replies(); app.remove(); clearTimeout(timer); };
  }, [ready]);
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.shade }} />;
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: C.ink, alignItems: 'center' }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 480, backgroundColor: C.shade }}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.shade } }}>
            <Stack.Protected guard={onboarded}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="checkin" options={{ presentation: 'modal' }} />
              <Stack.Screen name="log" options={{ presentation: 'modal' }} />
              <Stack.Screen name="dream/new" options={{ presentation: 'modal' }} />
              <Stack.Screen name="dream/[id]" />
              <Stack.Screen name="share" options={{ presentation: 'modal' }} />
              <Stack.Screen name="widgets" />
            </Stack.Protected>
            <Stack.Protected guard={!onboarded}><Stack.Screen name="welcome" /></Stack.Protected>
          </Stack>
        </View>
      </View>
    </SafeAreaProvider>
  );
}
