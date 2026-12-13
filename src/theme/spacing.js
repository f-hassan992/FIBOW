// src/theme/spacing.js
// Spacing, corner radius and shadows (Box Model values)

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 24,
  pill: 999,
};

// Soft card shadow (iOS uses shadow*, Android uses elevation)
export const shadow = {
  card: {
    shadowColor: '#0E3B22',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
};
