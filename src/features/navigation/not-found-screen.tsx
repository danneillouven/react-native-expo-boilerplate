import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Screen } from '@/components/layout/screen';
import { useTheme } from '@/hooks/use-theme';

export function NotFoundScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.text }]}
      >
        Page not found
      </Text>
      <Text style={[styles.body, { color: colors.secondary }]}>
        This link no longer leads to a page.
      </Text>
      <Link href="/" replace style={[styles.link, { color: colors.accent }]}>
        Go home
      </Link>
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '700' },
  body: { fontSize: 17, lineHeight: 26 },
  link: {
    fontSize: 17,
    fontWeight: '600',
    minHeight: 48,
    paddingVertical: 12,
    textDecorationLine: 'underline',
  },
});
