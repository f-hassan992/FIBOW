// src/components/PrimaryButton.js
// Reusable button: "action" (tomato), "outline" (blue border) or "ghost" (text only)

import { Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius } from '../theme';

export default function PrimaryButton({ title, highlight, onPress, variant = 'action', icon, disabled = false, style }) {
  const isAction = variant === 'action';
  const isOutline = variant === 'outline';
  const textColor = isAction ? colors.white : colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        isAction && styles.action,
        isOutline && styles.outline,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
      <Text style={[styles.text, { color: textColor }]}>
        {title}
        {highlight ? <Text style={{ color: isAction ? colors.accent : colors.action }}>{highlight}</Text> : null}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  action: {
    backgroundColor: colors.action,
    shadowColor: colors.action,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  outline: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: 'transparent',
  },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  text: { fontFamily: fonts.bodyBold, fontSize: 16 },
});
