import { useColorScheme } from 'react-native';
import { colors } from '@/theme/tokens';

export function useTheme() {
  const isDark = useColorScheme() === 'dark';
  return { isDark, colors: colors[isDark ? 'dark' : 'light'] };
}
