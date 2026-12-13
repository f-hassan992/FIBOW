// src/components/EmptyState.js
// Card for empty results, with optional action buttons passed as children

import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadow } from '../theme';

export default function EmptyState({ icon = 'bulb-outline', title, message, children }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <Ionicons name={icon} size={20} color={colors.action} />
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: 20,
    gap: 12,
    ...shadow.card,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.actionSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, fontFamily: fonts.heading, fontSize: 20, color: colors.primary },
  message: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.textMuted },
  actions: { gap: 10 },
});
