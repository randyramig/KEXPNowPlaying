import { Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { tokens } from '@/constants/tokens';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        WELCOME
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.background.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: tokens.colors.text.primary,
    fontSize: tokens.typography.size.display,
  },
});
