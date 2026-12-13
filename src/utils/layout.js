// src/utils/layout.js
// Shared layout values for the floating tab bar

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_HEIGHT = 64;

// Distance from the bottom of the screen to the floating tab bar
export function useTabBarOffset() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, 12);
}

// Space screens leave at the bottom so content is not hidden behind the tab bar
export function useBottomSpace() {
  return useTabBarOffset() + TAB_BAR_HEIGHT + 24;
}