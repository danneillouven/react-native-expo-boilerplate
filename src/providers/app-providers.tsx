import type { PropsWithChildren } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/use-theme';
import '@/config/env';
import { QueryProvider } from './query-provider';

export function AppProviders({ children }: PropsWithChildren) {
  const { isDark, colors } = useTheme();
  const base = isDark ? DarkTheme : DefaultTheme;
  return (
    <SafeAreaProvider>
      <ThemeProvider
        value={{
          ...base,
          colors: {
            ...base.colors,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            primary: colors.accent,
            border: colors.border,
          },
        }}
      >
        <QueryProvider>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          {children}
        </QueryProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
