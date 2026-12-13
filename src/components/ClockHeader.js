// src/components/ClockHeader.js
// Light header whose bottom is a half clock face (the FIBOW symbol)

import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Path, Circle, Text as SvgText } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';

const CLOCK_HEIGHT = 110;

export default function ClockHeader({ title, subtitle, badge }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Half-circle clock face: center on the top edge, a little narrower than the screen
  const cx = width / 2;
  const rx = width / 2 - 28;
  const ry = CLOCK_HEIGHT - 2;

  // Point on the clock at an angle (0 = 3 o'clock, 90 = 6, 180 = 9), scaled by f
  const point = (deg, f) => {
    const t = (deg * Math.PI) / 180;
    return [cx + rx * f * Math.cos(t), ry * f * Math.sin(t)];
  };

  const arc = (f, from, to) => {
    const [x0, y0] = point(from, f);
    const [x1, y1] = point(to, f);
    return `M${x0} ${y0} A${rx * f} ${ry * f} 0 0 1 ${x1} ${y1}`;
  };

  // Simple straight hand
  const hand = (deg, length) => {
    const [x, y] = point(deg, length);
    return `M${cx} 2 L${x} ${y}`;
  };

  const [sixX, sixY] = point(90, 0.82);

  return (
    <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
      <View style={styles.content}>
        <Text style={styles.wordmark}>— fibow —</Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {badge ? (
          <View style={styles.badge}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>

      <Svg width={width} height={CLOCK_HEIGHT} style={styles.clock}>
        {/* Cream clock face */}
        <Path d={`M${cx - rx} 0 A${rx} ${ry} 0 0 0 ${cx + rx} 0 Z`} fill={colors.background} />
        <Path d={arc(1, 0, 180)} stroke={colors.border} strokeWidth={1} fill="none" />
        {/* Lime accent from 6 to 9 */}
        <Path d={arc(0.985, 90, 180)} stroke={colors.accent} strokeWidth={6} strokeLinecap="round" fill="none" />
        <SvgText x={sixX} y={sixY + 4} fill={colors.action} fontSize={14} fontFamily={fonts.bodySemiBold} textAnchor="middle">
          6
        </SvgText>
        {/* Hands */}
        <Path d={hand(28, 0.42)} stroke={colors.primary} strokeWidth={3} strokeLinecap="round" />
        <Path d={hand(155, 0.62)} stroke={colors.primary} strokeWidth={3} strokeLinecap="round" />
        <Path d={hand(65, 0.75)} stroke={colors.selected} strokeWidth={2} strokeLinecap="round" />
        <Circle cx={cx} cy={2} r={6} fill={colors.selected} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.headerLight },
  content: { alignItems: 'center', paddingHorizontal: 24, gap: 8 },
  wordmark: { fontFamily: fonts.heading, fontSize: 20, color: colors.action },
  title: {
    fontFamily: fonts.headingBold,
    fontSize: 30,
    lineHeight: 35,
    color: colors.primary,
    textAlign: 'center',
    maxWidth: 320,
  },
  subtitle: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, textAlign: 'center' },
  badge: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.header,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 16,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  badgeText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.white },
  clock: { marginTop: 18 },
});
