// src/screens/KitchenScreen.js
// Screen 1 (Home / Search): tap ingredients, pick a time, then find meals

import { useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from 'react-native';
import ClockHeader from '../components/ClockHeader';
import IngredientChip from '../components/IngredientChip';
import TimeWheel from '../components/TimeWheel';
import PrimaryButton from '../components/PrimaryButton';
import { useKitchen } from '../context/KitchenContext';
import { INGREDIENT_GROUPS } from '../utils/ingredients';
import { formatMoney, getSavingsSummary, toMinutes } from '../utils/savings';
import { useBottomSpace, useTabBarOffset, TAB_BAR_HEIGHT } from '../utils/layout';
import { colors, fonts, spacing } from '../theme';

export default function KitchenScreen({ navigation }) {
  const { state, dispatch } = useKitchen();
  const [showOther, setShowOther] = useState(false);
  const [otherText, setOtherText] = useState('');
  const bottomSpace = useBottomSpace();
  const tabBarOffset = useTabBarOffset();

  const { selected, time } = state;
  const timeLabel = `${time.value} ${time.unit}`;

  // Add the user's own ingredients as an extra group
  const groups = state.customIngredients.length
    ? [...INGREDIENT_GROUPS, { group: 'Added by you', color: colors.actionSoft, items: state.customIngredients }]
    : INGREDIENT_GROUPS;

  const toggleIngredient = (name) => dispatch({ type: 'TOGGLE_INGREDIENT', payload: name });

  const addOther = () => {
    if (!otherText.trim()) return;
    dispatch({ type: 'ADD_CUSTOM_INGREDIENT', payload: otherText });
    setOtherText('');
    setShowOther(false);
  };

  // Send the search to the Meals tab
  const findMeals = () => {
    navigation.navigate('Meals', {
      screen: 'MealIdeas',
      params: { ingredients: selected, minutes: toMinutes(time.value, time.unit), timeLabel },
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomSpace + 70 }} showsVerticalScrollIndicator={false}>
        <ClockHeader
          title="What do you want to cook with?"
          subtitle="In a rush? We get it. But saving tastes better."
          badge={`${formatMoney(getSavingsSummary(state.cookedMeals).week)} saved this week`}
        />

        <View style={styles.body}>
          {/* Selected ingredients */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Cooking with</Text>
              <Text style={styles.count}>{selected.length} selected</Text>
            </View>
            <View style={styles.chips}>
              {selected.length === 0 ? (
                <Text style={styles.hint}>Tap the ingredients you have below.</Text>
              ) : (
                selected.map((name) => (
                  <IngredientChip key={name} label={name} selected removable onPress={() => toggleIngredient(name)} />
                ))
              )}
            </View>
          </View>

          {/* Ingredient groups */}
          {groups.map((group) => (
            <View key={group.group} style={styles.section}>
              <View style={styles.groupTitleRow}>
                <View style={[styles.dot, { backgroundColor: group.color }]} />
                <Text style={styles.sectionTitle}>{group.group}</Text>
              </View>
              <View style={styles.chips}>
                {group.items.map((name) => (
                  <IngredientChip key={name} label={name} selected={selected.includes(name)} onPress={() => toggleIngredient(name)} />
                ))}
              </View>
            </View>
          ))}

          {/* Optional typing for rare ingredients */}
          {showOther ? (
            <View style={styles.otherRow}>
              <TextInput
                value={otherText}
                onChangeText={setOtherText}
                placeholder="e.g. Mushrooms"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
                onSubmitEditing={addOther}
                returnKeyType="done"
                autoFocus
              />
              <PrimaryButton title="Add" onPress={addOther} style={styles.addButton} />
            </View>
          ) : (
            <Pressable onPress={() => setShowOther(true)} accessibilityRole="button" style={styles.otherLink}>
              <Text style={styles.otherLinkText}>+ Other ingredient</Text>
            </Pressable>
          )}

          {/* Time wheel */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Time I have</Text>
              <Text style={styles.count}>{timeLabel}</Text>
            </View>
            <TimeWheel value={time.value} unit={time.unit} onChange={(newTime) => dispatch({ type: 'SET_TIME', payload: newTime })} />
          </View>
        </View>
      </ScrollView>

      {/* Sticky action button above the tab bar */}
      <View style={[styles.footer, { bottom: tabBarOffset + TAB_BAR_HEIGHT + 12 }]}>
        <PrimaryButton
          title={selected.length ? 'Find meals · ' : 'Pick at least one ingredient'}
          highlight={selected.length ? timeLabel : null}
          icon="search"
          onPress={findMeals}
          disabled={selected.length === 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, gap: spacing.xxl },
  section: { gap: spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  groupTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  sectionTitle: { fontFamily: fonts.heading, fontSize: 19, color: colors.primary },
  count: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.action },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted },
  otherLink: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  otherLinkText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.action },
  otherRow: { flexDirection: 'row', gap: spacing.sm },
  input: {
    flex: 1,
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.primary,
  },
  addButton: { paddingHorizontal: 18 },
  footer: { position: 'absolute', left: spacing.xl, right: spacing.xl },
});
