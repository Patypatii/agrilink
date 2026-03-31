import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemeProvider as CustomThemeProvider, useTheme } from '@/context/theme-context';
import { isAuthenticated, isOnboarded } from '@/lib/auth';

import { 
  Inter_400Regular, 
  Inter_500Medium, 
  Inter_600SemiBold, 
  Inter_700Bold, 
  Inter_800ExtraBold 
} from '@expo-google-fonts/inter';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <CustomThemeProvider>
      <RootLayoutContent />
    </CustomThemeProvider>
  );
}

function RootLayoutContent() {
  const { colorScheme } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const [authChecked, setAuthChecked] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  useEffect(() => {
    if (!fontsLoaded) return;
    Promise.all([isAuthenticated(), isOnboarded()]).then(([authed, onboarded]) => {
      setAuthChecked(true);
      const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup';
      const inOnboarding = segments[0] === 'onboarding';

      if (!authed && !inAuthGroup) {
        router.replace('/login');
      } else if (authed && !onboarded && !inOnboarding) {
        router.replace('/onboarding');
      } else if (authed && onboarded && (inAuthGroup || inOnboarding)) {
        router.replace('/(tabs)');
      }
    });
  }, [fontsLoaded, segments]);

  if (!fontsLoaded || !authChecked) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="login"  options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* ── Detail screens (from design files) ─────────────────── */}
        <Stack.Screen name="ai-analysis"         options={{ title: 'AI Analysis',         headerShown: true }} />
        <Stack.Screen name="weather-alerts"       options={{ title: 'Weather Alerts',       headerShown: true }} />
        <Stack.Screen name="weather-alert-detail" options={{ title: 'Alert Details',        headerShown: true }} />
        <Stack.Screen name="health-lab"           options={{ title: 'Health Lab',           headerShown: true }} />
        <Stack.Screen name="financing"            options={{ title: 'Financing',            headerShown: true }} />
        <Stack.Screen name="loan-application"     options={{ title: 'Loan Application',     headerShown: true }} />
        <Stack.Screen name="credit-score"         options={{ title: 'Credit Score',         headerShown: true }} />
        <Stack.Screen name="financial-tips"       options={{ title: 'Financial Tips',       headerShown: true }} />
        <Stack.Screen name="trade-setup"          options={{ title: 'Trade Setup',          headerShown: true }} />
        <Stack.Screen name="trade-details"        options={{ title: 'Trade Details',        headerShown: true }} />
        <Stack.Screen name="trade-confirmation"   options={{ title: 'Trade Confirmation',   headerShown: true }} />
        <Stack.Screen name="trade-history"        options={{ title: 'Trade History',        headerShown: true }} />
        <Stack.Screen name="buyer-details"        options={{ title: 'Buyer Details',        headerShown: true }} />
        <Stack.Screen name="partner-details"      options={{ title: 'Partner Details',      headerShown: true }} />
        <Stack.Screen name="community-hub"        options={{ title: 'Community Hub',        headerShown: true }} />
        <Stack.Screen name="voice-assistant"      options={{ title: 'Voice Assistant',      headerShown: true }} />
        <Stack.Screen name="voice-history"        options={{ title: 'Voice History',        headerShown: true }} />
        <Stack.Screen name="record-field-note"    options={{ title: 'Record Field Note',    headerShown: true }} />
        <Stack.Screen name="confirm-field-note"   options={{ title: 'Confirm Field Note',   headerShown: true }} />
        <Stack.Screen name="farm-settings"        options={{ title: 'Farm Settings',        headerShown: true }} />
        <Stack.Screen name="offline-settings"     options={{ title: 'Offline Settings',     headerShown: true }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
