// src/components/SavingsCard.js
// Dark savings calculator: tap a price and how often, the savings update instantly

import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fonts, radius, shadow } from '../theme';
import { calculateSavings, formatMoney } from '../utils/savings';
import { EAT_OUT_PRICES, MEALS_PER_WEEK } from '../utils/ingredients';

function ChoiceRow({ label, options, selected, format, onSelect }) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>
        {options.map((option) => {
          const isSelected = option === selected;
          return (
            <Pressable
              key={option}
              onPress={() => onSelect(option)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={[styles.choice, isSelected && styles.choiceSelected]}
            >
              <Text style={[styles.choiceText, isSelected && styles.choiceTextSelected]}>{format(option)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function SavingsCard({ homeCost, eatOutPrice, mealsPerWeek, onChangePrice, onChangeMeals }) {
  const { perMeal, weekly, monthly, savesMoney } = calculateSavings(eatOutPrice, homeCost, mealsPerWeek);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Savings calculator</Text>

      <ChoiceRow label="I usually pay for a meal out" options={EAT_OUT_PRICES} selected={eatOutPrice} format={(v) => `$${v}`} onSelect={onChangePrice} />
      <ChoiceRow label="How often I'd cook it" options={MEALS_PER_WEEK} selected={mealsPerWeek} format={(v) => `${v}× / week`} onSelect={onChangeMeals} />

      <View style={styles.result}>
        {savesMoney ? (
          <>
            <Text style={styles.label}>You save per meal</Text>
            <View style={styles.resultRow}>
              <Text style={styles.amount}>{formatMoney(perMeal)}</Text>
              <View style={styles.totals}>
                <Text style={styles.total}>{formatMoney(weekly)} / week</Text>
                <Text style={styles.label}>≈ {formatMoney(monthly)} / month</Text>
              </View>
            </View>
          </>
        ) : (
          <Text style={styles.costsMore}>Cooking this costs {formatMoney(perMeal)} more than eating out.</Text>
        )}
        <Text style={styles.note}>Home cost is an estimate: {formatMoney(homeCost)} per serving.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.header, borderRadius: 28, padding: 20, gap: 14, ...shadow.card },
  title: { fontFamily: fonts.heading, fontSize: 20, color: colors.background },
  group: { gap: 8 },
  label: { fontFamily: fonts.body, fontSize: 13, color: colors.primarySoft },
  choices: { flexDirection: 'row', gap: 8 },
  choice: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: '#24503A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceSelected: { backgroundColor: colors.white },
  choiceText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.white },
  choiceTextSelected: { fontFamily: fonts.bodyBold, color: colors.primary },
  result: { borderTopWidth: 1, borderTopColor: 'rgba(254,244,233,0.15)', paddingTop: 14, gap: 4 },
  resultRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  amount: { fontFamily: fonts.heading, fontSize: 42, lineHeight: 46, color: colors.accent },
  totals: { alignItems: 'flex-end', gap: 2 },
  total: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.white },
  costsMore: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.actionSoft },
  note: { marginTop: 6, fontFamily: fonts.body, fontSize: 11, color: colors.primarySoft, opacity: 0.8 },
});
