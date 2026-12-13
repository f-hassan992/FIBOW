// src/components/TitleCard.js
// Dark-blue title card with a small quarter-clock in the corner

import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts, radius, shadow } from '../theme';

// Quarter clock drawn once (top-right corner)
const R = 96;
const ticks = [];
for (let d = 90; d <= 180; d += 10) {
  const t = (d * Math.PI) / 180;
  const isMajor = d % 30 === 0;
  const f0 = isMajor ? 0.84 : 0.9;
  ticks.push({
    key: d,
    d: `M${120 + R * f0 * Math.cos(t)} ${R * f0 * Math.sin(t)} L${120 + R * 0.96 * Math.cos(t)} ${R * 0.96 * Math.sin(t)}`,
    width: isMajor ? 1.6 : 1,
    opacity: isMajor ? 0.6 : 0.3,
  });
}

export default function TitleCard({ title, subtitle, caption }) {
  return (
    <View style={styles.card}>
      <Svg width={120} height={120} style={styles.decor} pointerEvents="none">
        <Path d={`M120 ${R} A${R} ${R} 0 0 1 ${120 - R} 0`} stroke={colors.background} strokeWidth={1} opacity={0.3} fill="none" />
        <Path d={`M${120 - R * 0.7071} ${R * 0.7071} A${R} ${R} 0 0 1 ${120 - R} 0`} stroke={colors.accent} strokeWidth={3} strokeLinecap="round" fill="none" />
        {ticks.map((tick) => (
          <Path key={tick.key} d={tick.d} stroke={colors.background} strokeWidth={tick.width} opacity={tick.opacity} strokeLinecap="round" />
        ))}
      </Svg>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.header,
    borderRadius: radius.xl,
    padding: 20,
    gap: 4,
    overflow: 'hidden',
    ...shadow.card,
  },
  decor: { position: 'absolute', top: 0, right: 0 },
  title: { fontFamily: fonts.heading, fontSize: 28, color: colors.background, paddingRight: 70 },
  subtitle: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.background },
  caption: { fontFamily: fonts.body, fontSize: 13, color: colors.primarySoft },
});
