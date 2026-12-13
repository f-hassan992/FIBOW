// src/screens/SavingsScreen.js
// Screen 4: how much money the user saved today (with the date) and this week

import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TitleCard from '../components/TitleCard';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import { useKitchen } from '../context/KitchenContext';
import { formatLongDate, formatMoney, formatShortDate, formatTime, getSavingsSummary } from '../utils/savings';
import { useBottomSpace } from '../utils/layout';
import { colors, fonts, radius, shadow, spacing } from '../theme';

const BAR_MAX_HEIGHT = 90;

export default function SavingsScreen({ navigation }) {
  const { state } = useKitchen();
  const insets = useSafeAreaInsets();
  const bottomSpace = useBottomSpace();

  const summary = getSavingsSummary(state.cookedMeals);
  const highestDay = Math.max(...summary.days.map((day) => day.total), 1);

  const header = (
    <View style={styles.header}>
      <TitleCard title="My savings" subtitle="Every home meal counts" />

      {/* Today */}
      <View style={styles.todayCard}>
        <Text style={styles.todayLabel}>TODAY · {formatLongDate(new Date())}</Text>
        <Text style={styles.todayAmount}>{formatMoney(summary.today)}</Text>
        <Text style={styles.todayMeta}>
          {summary.todayCount} {summary.todayCount === 1 ? 'meal' : 'meals'} cooked at home today
        </Text>
      </View>

      {/* This week */}
      <View style={styles.weekCard}>
        <View style={styles.weekTop}>
          <View>
            <Text style={styles.weekLabel}>THIS WEEK · {summary.weekLabel}</Text>
            <Text style={styles.weekAmount}>{formatMoney(summary.week)}</Text>
          </View>
          <Text style={styles.weekMeta}>
            {summary.weekCount} {summary.weekCount === 1 ? 'meal' : 'meals'}
          </Text>
        </View>

        {/* Simple bar chart built with Flexbox */}
        <View style={styles.chart}>
          {summary.days.map((day) => (
            <View key={day.label} style={styles.barColumn}>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: Math.max(4, (day.total / highestDay) * BAR_MAX_HEIGHT) },
                    day.isToday ? styles.barToday : day.total > 0 ? styles.barFilled : styles.barEmpty,
                  ]}
                />
              </View>
              <Text style={[styles.barLabel, day.isToday && styles.barLabelToday]}>{day.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {state.cookedMeals.length ? <Text style={styles.historyTitle}>Meals you cooked</Text> : null}
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md, paddingBottom: bottomSpace }]}
      data={state.cookedMeals}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      renderItem={({ item }) => (
        <View style={styles.mealRow}>
          <View style={styles.mealIcon}>
            <Ionicons name="restaurant-outline" size={18} color={colors.action} />
          </View>
          <View style={styles.mealText}>
            <Text style={styles.mealTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.mealDate}>
              {formatShortDate(item.date)} · {formatTime(item.date)}
            </Text>
          </View>
          <Text style={styles.mealSaved}>+{formatMoney(item.saved)}</Text>
        </View>
      )}
      ListEmptyComponent={
        <EmptyState icon="wallet-outline" title="No savings yet" message="Cook a meal at home and tap “I cooked this!” to start saving.">
          <PrimaryButton title="Find a meal" icon="search" onPress={() => navigation.navigate('Kitchen')} />
        </EmptyState>
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.xl },
  header: { gap: spacing.md, marginBottom: spacing.md },

  todayCard: { backgroundColor: colors.header, borderRadius: radius.xl, padding: spacing.xl, gap: 4, ...shadow.card },
  todayLabel: { fontFamily: fonts.bodySemiBold, fontSize: 12, letterSpacing: 0.5, color: colors.accent },
  todayAmount: { fontFamily: fonts.headingBold, fontSize: 44, lineHeight: 50, color: colors.white },
  todayMeta: { fontFamily: fonts.body, fontSize: 14, color: colors.primarySoft },

  weekCard: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.lg, ...shadow.card },
  weekTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  weekLabel: { fontFamily: fonts.bodySemiBold, fontSize: 12, letterSpacing: 0.5, color: colors.textMuted },
  weekAmount: { fontFamily: fonts.headingBold, fontSize: 32, color: colors.primary },
  weekMeta: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: colors.action,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: 'hidden',
  },

  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  barColumn: { flex: 1, alignItems: 'center', gap: 6 },
  barTrack: { height: BAR_MAX_HEIGHT, justifyContent: 'flex-end' },
  bar: { width: 22, borderRadius: 8 },
  barEmpty: { backgroundColor: colors.divider },
  barFilled: { backgroundColor: colors.selected },
  barToday: { backgroundColor: colors.action },
  barLabel: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  barLabelToday: { fontFamily: fonts.bodyBold, color: colors.action },

  historyTitle: { marginTop: spacing.sm, fontFamily: fonts.heading, fontSize: 20, color: colors.primary },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow.card,
  },
  mealIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  mealText: { flex: 1, gap: 2 },
  mealTitle: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.primary },
  mealDate: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  mealSaved: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.action },
});
