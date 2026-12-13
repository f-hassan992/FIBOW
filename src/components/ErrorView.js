// src/components/ErrorView.js
// Friendly error message with a "Try again" button

import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import { colors, fonts, radius, shadow } from '../theme';

export default function ErrorView({ message, onRetry }) {
  return (
    <View style={styles.card}>
      <Ionicons name="cloud-offline-outline" size={32} color={colors.action} />
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? <PrimaryButton title="Try again" variant="outline" icon="refresh" onPress={onRetry} style={styles.button} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    ...shadow.card,
  },
  title: { fontFamily: fonts.heading, fontSize: 20, color: colors.primary },
  message: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  button: { marginTop: 8, alignSelf: 'stretch' },
});
