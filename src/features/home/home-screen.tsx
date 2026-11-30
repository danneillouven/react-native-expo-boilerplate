import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/layout/screen';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/theme/tokens';

export function HomeScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: colors.text }]}
      >
        Welcome to Expo
      </Text>
      <Text style={[styles.body, { color: colors.secondary }]}>
        Your next app starts here.
      </Text>
      <View style={[styles.note, { backgroundColor: colors.surface }]}>
        <Text style={[styles.heading, { color: colors.text }]}>
          Make it yours
        </Text>
        <Text style={[styles.body, { color: colors.secondary }]}>
          A small foundation, ready for your first feature.
        </Text>
      </View>
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 36, fontWeight: '700' },
  heading: { fontSize: 20, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 26 },
  note: {
    padding: spacing.large,
    gap: spacing.small,
    borderRadius: 16,
    marginTop: spacing.medium,
  },
});
