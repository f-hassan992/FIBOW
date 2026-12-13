// src/components/TimeWheel.js
// iOS-style wheel with two columns: number (5, 10, 15...) and unit (min / hr)

import { useRef } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { colors, fonts, radius, shadow } from '../theme';
import { TIME_OPTIONS } from '../utils/ingredients';

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 5;
const UNITS = ['min', 'hr'];

function WheelColumn({ items, selectedIndex, onSelect }) {
  const scrollRef = useRef(null);

  // Snap to the nearest item when scrolling stops
  const handleScrollEnd = (event) => {
    const index = Math.round(event.nativeEvent.contentOffset.y / ITEM_HEIGHT);
    const safeIndex = Math.max(0, Math.min(items.length - 1, index));
    if (safeIndex !== selectedIndex) onSelect(safeIndex);
  };

  const scrollToIndex = (index, animated) => {
    scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated });
  };

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.column}
      contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * 2 }}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM_HEIGHT}
      decelerationRate="fast"
      onLayout={() => scrollToIndex(selectedIndex, false)}
      onMomentumScrollEnd={handleScrollEnd}
    >
      {items.map((item, index) => {
        const distance = Math.abs(index - selectedIndex);
        return (
          <Pressable
            key={item}
            style={styles.item}
            accessibilityRole="button"
            accessibilityLabel={String(item)}
            onPress={() => {
              scrollToIndex(index, true);
              onSelect(index);
            }}
          >
            <Text
              style={[
                styles.itemText,
                distance === 0 && styles.selectedText,
                { opacity: distance === 0 ? 1 : distance === 1 ? 0.45 : 0.2 },
              ]}
            >
              {item}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default function TimeWheel({ value, unit, onChange }) {
  const numbers = TIME_OPTIONS[unit];
  const numberIndex = Math.max(0, numbers.indexOf(value));

  const changeUnit = (index) => {
    const newUnit = UNITS[index];
    if (newUnit === unit) return;
    onChange({ value: newUnit === 'hr' ? 1 : 30, unit: newUnit });
  };

  return (
    <View style={styles.box}>
      <View style={styles.band} pointerEvents="none" />
      {/* key={unit} rebuilds the number column when the unit changes */}
      <WheelColumn key={unit} items={numbers} selectedIndex={numberIndex} onSelect={(i) => onChange({ value: numbers[i], unit })} />
      <WheelColumn items={UNITS} selectedIndex={UNITS.indexOf(unit)} onSelect={changeUnit} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: ITEM_HEIGHT * VISIBLE_ITEMS,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadow.card,
  },
  band: {
    position: 'absolute',
    left: 12,
    right: 12,
    top: ITEM_HEIGHT * 2,
    height: ITEM_HEIGHT,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  column: { width: 84, height: ITEM_HEIGHT * VISIBLE_ITEMS },
  item: { height: ITEM_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontFamily: fonts.bodySemiBold, fontSize: 19, color: colors.primary },
  selectedText: { fontSize: 24 },
});
