// src/theme/typography.js
// Font names come from @expo-google-fonts (loaded in App.js)

export const fonts = {
  heading: 'Fraunces_500Medium',
  headingBold: 'Fraunces_600SemiBold',
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_500Medium',
  bodySemiBold: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
};

// Reusable text styles
export const typography = {
  h1: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 34 },
  h2: { fontFamily: fonts.heading, fontSize: 19, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 13 },
  caption: { fontFamily: fonts.body, fontSize: 12 },
  button: { fontFamily: fonts.bodyBold, fontSize: 16 },
};