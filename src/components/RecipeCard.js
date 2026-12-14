// src/components/RecipeCard.js
// One meal in the Meal Ideas list: photo, time, title, ingredients you have, cost and savings

import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, shadow } from '../theme';
import { calculateSavings, centsToDollars, formatMoney } from '../utils/savings';

export default function RecipeCard({ recipe, eatOutPrice, onPress, isBestMatch = false }) {
  const homeCost = centsToDollars(recipe.pricePerServing ?? 0);
  const { perMeal, savesMoney } = calculateSavings(eatOutPrice, homeCost, 1);
  const used = recipe.usedIngredientCount ?? 0;
  const total = used + (recipe.missedIngredientCount ?? 0);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${recipe.title}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.imageWrap}>
        {recipe.isQuickIdea && !recipe.image ? (
          <View style={styles.ideaTile}>
            <Ionicons name="sparkles" size={34} color={colors.primary} />
          </View>
        ) : (
          <Image source={{ uri: recipe.image }} style={styles.image} />
        )}
        <View style={styles.timeBadge}>
          <Ionicons name="time-outline" size={11} color={colors.primary} />
          <Text style={styles.timeText}>{recipe.readyInMinutes} min</Text>
        </View>
      </View>

      <View style={styles.info}>
        {recipe.isQuickIdea || isBestMatch ? (
          <View style={styles.bestBadge}>
            <Ionicons name="sparkles" size={11} color={colors.primary} />
            <Text style={styles.bestText}>{recipe.isQuickIdea ? 'FIBOW idea from your kitchen' : 'Closest to your kitchen'}</Text>
          </View>
        ) : null}
        <Text style={styles.title} numberOfLines={2}>{recipe.title}</Text>
        <Text style={styles.have}>Have {used} of {total} ingredients · {recipe.matchPercent}%</Text>
        <View style={styles.row}>
          <Text style={styles.price}>{formatMoney(homeCost)} / serving</Text>
          <View style={styles.saveBadge}>
            <Text style={styles.saveText}>
              {savesMoney ? 'Save' : 'Costs'} {formatMoney(perMeal)}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  imageWrap: { width: 104, height: 104, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.primarySoft },
  image: { width: '100%', height: '100%' },
  ideaTile: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.actionSoft },
  timeBadge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  timeText: { fontFamily: fonts.bodyBold, fontSize: 11, color: colors.primary },
  info: { flex: 1, gap: 6, paddingRight: 4 },
  title: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 22, color: colors.primary },
  have: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.primary },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  price: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  saveBadge: { backgroundColor: colors.actionSoft, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  saveText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.primary },
  bestBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accent,
    borderRadius: radius.sm,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  bestText: { fontFamily: fonts.bodyBold, fontSize: 10, color: colors.primary },
});
