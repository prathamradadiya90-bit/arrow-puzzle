import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useWalletStore } from '../src/stores/walletStore';
import { useProgressionStore } from '../src/stores/progressionStore';
import { useSettingsStore } from '../src/stores/settingsStore';
import { useMissionStore } from '../src/stores/missionStore';
import { AdService } from '../src/services/ads/AdService';

export default function RootLayout() {
  const loadWallet = useWalletStore((state) => state.loadWallet);
  const loadProgression = useProgressionStore((state) => state.loadProgression);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const loadMissions = useMissionStore((state) => state.loadMissions);

  useEffect(() => {
    // Universal initialization on app start
    const init = async () => {
      await Promise.all([
        loadWallet(),
        loadProgression(),
        loadSettings(),
        loadMissions(),
        AdService.initialize(),
      ]);
    };
    init();
  }, []);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#101322' }}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            contentStyle: { backgroundColor: '#101322' },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="game" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="chapters" options={{ headerShown: false }} />
          <Stack.Screen name="levels" options={{ headerShown: false }} />
          <Stack.Screen name="missions" options={{ headerShown: false }} />
          <Stack.Screen name="creator" options={{ headerShown: false }} />
          <Stack.Screen name="enter-code" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="journey" options={{ headerShown: false }} />
          <Stack.Screen name="albums" options={{ headerShown: false }} />
          <Stack.Screen name="daily-pack" options={{ headerShown: false }} />
          <Stack.Screen name="rescue-select" options={{ headerShown: false }} />
          <Stack.Screen name="boss" options={{ headerShown: false }} />
        </Stack>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
