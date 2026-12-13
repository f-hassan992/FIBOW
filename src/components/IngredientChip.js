// src/components/IngredientChip.js
// Tap-able ingredient pill (outlined, fills green when selected; soft green when removable)

import { Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius } from '../theme';

export default function IngredientChip({ label, selected = false, onPress, removable = false }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={removable ? `Remove ${label}` : label}
      style={({ pressed }) => [
        styles.chip,
        removable ? styles.removable : selected ? styles.selected : styles.unselected,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text style={[styles.text, { color: selected && !removable ? colors.white : colors.primary }]}>{label}</Text>
      {removable ? <Ionicons name="close" size={16} color={colors.primary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selected: { backgroundColor: colors.selected, borderColor: colors.selected },
  removable: { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  unselected: { backgroundColor: colors.surface, borderColor: colors.border },
  text: { fontFamily: fonts.bodyMedium, fontSize: 15 },
});
