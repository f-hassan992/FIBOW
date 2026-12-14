// src/screens/MealDetailsScreen.js
// Screen 3 (Details): photo, ingredients (have / missing), steps and the savings calculator

import { useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackButton from '../components/BackButton';
import SavingsCard from '../components/SavingsCard';
import PrimaryButton from '../components/PrimaryButton';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import useApiData from '../hooks/useApiData';
import { getRecipeDetails } from '../services/spoonacular';
import { useKitchen } from '../context/KitchenContext';
import { calculateSavings, centsToDollars, formatMoney } from '../utils/savings';
import { useBottomSpace } from '../utils/layout';
import { colors, fonts, radius, shadow, spacing } from '../theme';

export default function MealDetailsScreen({ navigation, route }) {
  const { recipe } = route.params;
  const { state, dispatch } = useKitchen();
  const insets = useSafeAreaInsets();
  const bottomSpace = useBottomSpace();
  const [message, setMessage] = useState('');

  // Steps usually arrive with the search results; the API is called again only if they are missing
  const hasSteps = (recipe.analyzedInstructions?.[0]?.steps ?? []).length > 0;
  const { data: details, loading, error, refetch } = useApiData(
    () => (hasSteps ? Promise.resolve(recipe) : getRecipeDetails(recipe.id)),
    [recipe.id]
  );
  const steps = details?.analyzedInstructions?.[0]?.steps ?? [];

  const used = recipe.usedIngredients ?? [];
  const missed = recipe.missedIngredients ?? [];
  const homeCost = centsToDollars(recipe.pricePerServing ?? 0);

  // Save this meal to the Savings screen
  const markCooked = () => {
    const { perMeal, savesMoney } = calculateSavings(state.eatOutPrice, homeCost, 1);
    dispatch({ type: 'MARK_COOKED', payload: { title: recipe.title, saved: perMeal } });
    setMessage(savesMoney ? `Nice! You saved ${formatMoney(perMeal)} on this meal.` : 'Logged. Cooking cost a little more this time.');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: bottomSpace }} showsVerticalScrollIndicator={false}>
      {/* Hero photo with a back button on top (position: absolute) */}
      <View style={styles.hero}>
        {recipe.isQuickIdea && !recipe.image ? (
          <View style={styles.ideaHero}>
            <Ionicons name="sparkles" size={64} color={colors.primary} />
            <Text style={styles.ideaHeroText}>Made from what you have</Text>
          </View>
        ) : (
          <Image source={{ uri: recipe.image }} style={styles.heroImage} />
        )}
        <BackButton onPress={() => navigation.goBack()} style={[styles.back, { top: insets.top + spacing.sm }]} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>{recipe.title}</Text>
          {recipe.sourceName ? <Text style={styles.source}>Recipe from {recipe.sourceName}</Text> : null}
        </View>

        {/* Quick facts */}
        <View style={styles.facts}>
          <Fact icon="time-outline" label="Time" value={`${recipe.readyInMinutes} min`} />
          <Fact icon="people-outline" label="Serves" value={String(recipe.servings ?? 1)} />
          <Fact icon="pricetag-outline" label="Per serving" value={formatMoney(homeCost)} />
        </View>

        {/* Ingredients */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Ingredients</Text>
            {missed.length ? (
              <View style={styles.missingBadge}>
                <Text style={styles.missingBadgeText}>{missed.length} missing</Text>
              </View>
            ) : null}
          </View>
          {used.map((item) => (
            <IngredientRow key={`u-${item.id}-${item.original}`} text={item.original} have />
          ))}
          {missed.map((item) => (
            <IngredientRow key={`m-${item.id}-${item.original}`} text={item.original} />
          ))}
        </View>

        {/* Steps (second API call) */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Steps</Text>
          {loading ? <LoadingView message="Loading steps..." /> : null}
          {error ? <ErrorView message={error} onRetry={refetch} /> : null}
          {!loading && !error && steps.length === 0 ? (
            <Text style={styles.muted}>No steps were provided for this recipe.</Text>
          ) : null}
          {steps.map((step) => (
            <View key={step.number} style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{step.number}</Text>
              </View>
              <Text style={styles.stepText}>{step.step}</Text>
            </View>
          ))}
        </View>

        <SavingsCard
          homeCost={homeCost}
          eatOutPrice={state.eatOutPrice}
          mealsPerWeek={state.mealsPerWeek}
          onChangePrice={(value) => dispatch({ type: 'SET_EAT_OUT_PRICE', payload: value })}
          onChangeMeals={(value) => dispatch({ type: 'SET_MEALS_PER_WEEK', payload: value })}
        />

        {message ? (
          <View style={styles.cookedBox}>
            <Text style={styles.message}>{message}</Text>
            <PrimaryButton title="See my savings" icon="wallet-outline" variant="outline" onPress={() => navigation.navigate('Savings')} />
          </View>
        ) : null}
        <PrimaryButton title="I cooked this!" icon="checkmark-circle-outline" onPress={markCooked} />
      </View>
    </ScrollView>
  );
}

// Small child components used only on this screen
function Fact({ icon, label, value }) {
  return (
    <View style={styles.fact}>
      <Ionicons name={icon} size={16} color={colors.primary} />
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

function IngredientRow({ text, have = false }) {
  return (
    <View style={styles.ingredientRow}>
      <View style={[styles.ingredientIcon, { backgroundColor: have ? colors.primarySoft : colors.missingSoft }]}>
        <Ionicons name={have ? 'checkmark' : 'close'} size={13} color={have ? colors.primary : colors.textMuted} />
      </View>
      <Text style={[styles.ingredientText, !have && styles.missingText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  hero: { height: 260, backgroundColor: colors.primarySoft },
  heroImage: { width: '100%', height: '100%' },
  ideaHero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.actionSoft },
  ideaHeroText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.primary },
  back: { position: 'absolute', left: spacing.lg },
  body: { padding: spacing.xl, gap: spacing.lg },
  titleBlock: { gap: 4 },
  title: { fontFamily: fonts.heading, fontSize: 28, lineHeight: 33, color: colors.primary },
  source: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  facts: { flexDirection: 'row', gap: spacing.sm },
  fact: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: 2, ...shadow.card },
  factLabel: { fontFamily: fonts.bodySemiBold, fontSize: 11, color: colors.textMuted },
  factValue: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.primary },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm, ...shadow.card },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontFamily: fonts.heading, fontSize: 20, color: colors.primary },
  missingBadge: { backgroundColor: colors.action, borderRadius: radius.sm, paddingHorizontal: 9, paddingVertical: 4 },
  missingBadgeText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.white },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 30 },
  ingredientIcon: { width: 22, height: 22, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  ingredientText: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.primary },
  missingText: { color: colors.textMuted },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  step: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  stepNumber: { width: 26, height: 26, borderRadius: 9, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.white },
  stepText: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.primary },
  cookedBox: { gap: spacing.sm },
  message: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.primary, textAlign: 'center' },
});
