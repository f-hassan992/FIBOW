// src/components/LoadingView.js
// Spinner shown while the API request is running

import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, fonts } from '../theme';

export default function LoadingView({ message = 'Finding meals for you...' }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.action} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 48, alignItems: 'center', gap: 12 },
  text: { fontFamily: fonts.body, fontSize: 15, color: colors.textMuted },
});
