// src/screens/KitchenScreen.js (temporary, replaced in Phase C)
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../theme';

export default function KitchenScreen() {
  return (
    <View style={styles.container}>
      <Text style={[typography.h1, { color: colors.primary }]}>My Kitchen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
});