// src/screens/ShoppingListScreen.js (temporary, replaced in Phase C)
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../theme';

export default function ShoppingListScreen() {
  return (
    <View style={styles.container}>
      <Text style={[typography.h1, { color: colors.primary }]}>Shopping List</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
});