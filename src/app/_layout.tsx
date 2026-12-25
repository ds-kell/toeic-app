import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { syncFeedbackSettings } from '@/lib/feedback';
import { initSpeech } from '@/lib/speech';
import { StoreProvider, useStore } from '@/lib/store';
import { syncWidgets } from '@/lib/widgetSync';
import { ThemeNameContext, useColors, useIsDark } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootStack() {
  const { ready, state } = useStore();
  const c = useColors();

  useEffect(() => {
    initSpeech();
  }, []);

  useEffect(() => {
    syncFeedbackSettings(state.settings);
  }, [state.settings]);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Widget từ khó + thông báo màn hình khoá (Android; nơi khác là no-op)
  useEffect(() => {
    if (ready) syncWidgets(state);
  }, [ready, state]);

  if (!ready) return null;

  const learn = { presentation: 'fullScreenModal' as const, headerShown: false, contentStyle: { backgroundColor: c.bg } };

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
      <Stack.Protected guard={state.onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="learn/flashcards" options={learn} />
        <Stack.Screen name="learn/quiz" options={learn} />
        <Stack.Screen name="learn/reading" options={learn} />
        <Stack.Screen name="learn/vocab" options={learn} />
        <Stack.Screen name="learn/lesson" options={learn} />
        <Stack.Screen name="learn/sentences" options={learn} />
        <Stack.Screen name="learn/listening" options={learn} />
        <Stack.Screen name="learn/exam" options={{ ...learn, gestureEnabled: false }} />
        <Stack.Screen name="learn/exam-result" options={learn} />
        <Stack.Screen name="learn/test" options={{ ...learn, gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!state.onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}

function ThemedApp() {
  const dark = useIsDark();
  const c = useColors();
  const base = dark ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, background: c.bg, card: c.bg, text: c.text, border: c.line, primary: c.primary },
  };
  return (
    <ThemeProvider value={theme}>
      <RootStack />
      <StatusBar style={dark ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

function WithThemeName({ children }: { children: ReactNode }) {
  return <ThemeNameContext value={useStore().state.settings.theme}>{children}</ThemeNameContext>;
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <WithThemeName>
        <ThemedApp />
      </WithThemeName>
    </StoreProvider>
  );
}
