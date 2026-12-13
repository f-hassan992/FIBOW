// src/screens/ShoppingListScreen.js
// Screen 4 (Optional): missing ingredients to buy + weekly savings summary

import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TitleCard from '../components/TitleCard';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import { useKitchen } from '../context/KitchenContext';
import { formatMoney } from '../utils/savings';
import { useBottomSpace } from '../utils/layout';
import { colors, fonts, radius, shadow, spacing } from '../theme';

export default function ShoppingListScreen({ navigation }) {
  const { state, dispatch } = useKitchen();
  const insets = useSafeAreaInsets();
  const bottomSpace = useBottomSpace();
  const toBuy = state.shoppingList.filter((item) => !item.done).length;

  const header = (
    <View style={styles.header}>
      <TitleCard title="Shopping list" subtitle="Only what you're missing" caption={`${toBuy} to buy`} />
      <View style={styles.stats}>
        <View style={[styles.stat, styles.statDark]}>
          <Text style={styles.statLabelLight}>MEALS COOKED</Text>
          <Text style={styles.statValueLight}>{state.cookedCount}</Text>
        </View>
        <View style={[styles.stat, styles.statSoft]}>
          <Text style={styles.statLabel}>SAVED THIS WEEK</Text>
          <Text style={styles.statValue}>{formatMoney(state.totalSaved)}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md, paddingBottom: bottomSpace }]}
      data={state.shoppingList}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => dispatch({ type: 'TOGGLE_LIST_ITEM', payload: item.id })}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.done }}
          style={({ pressed }) => [styles.item, pressed && { opacity: 0.85 }]}
        >
          <View style={[styles.checkbox, item.done && styles.checkboxDone]}>
            {item.done ? <Ionicons name="checkmark" size={15} color={colors.white} /> : null}
          </View>
          <View style={styles.itemText}>
            <Text style={[styles.itemName, item.done && styles.itemNameDone]}>{item.name}</Text>
            <Text style={styles.itemFor}>For {item.recipeTitle}</Text>
          </View>
        </Pressable>
      )}
      ListEmptyComponent={
        <EmptyState icon="cart-outline" title="Your list is empty" message="Missing ingredients from a recipe will show up here.">
          <PrimaryButton title="Find meals" variant="outline" onPress={() => navigation.navigate('Kitchen')} />
        </EmptyState>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl },
  header: { gap: spacing.md, marginBottom: spacing.lg },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, borderRadius: radius.lg, padding: spacing.lg, gap: 4 },
  statDark: { backgroundColor: colors.primary },
  statSoft: { backgroundColor: colors.actionSoft },
  statLabelLight: { fontFamily: fonts.bodySemiBold, fontSize: 11, color: colors.accent },
  statValueLight: { fontFamily: fonts.heading, fontSize: 30, color: colors.white },
  statLabel: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.primary },
  statValue: { fontFamily: fonts.heading, fontSize: 30, color: colors.primary },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  itemText: { flex: 1, gap: 2 },
  itemName: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.primary },
  itemNameDone: { textDecorationLine: 'line-through', color: colors.textMuted },
  itemFor: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
});
