// HealthMind AI — Typography System
// Clean, accessible typography with Big Text Mode support

import { TextStyle } from 'react-native';

export const FontFamilies = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
} as const;

// Base font sizes
const baseSizes = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 30,
  '3xl': 36,
  '4xl': 48,
  '5xl': 60,
};

// Big Text Mode multiplier
const BIG_TEXT_MULTIPLIER = 1.25;

export const getFontSize = (size: keyof typeof baseSizes, bigTextMode = false): number => {
  return bigTextMode ? Math.round(baseSizes[size] * BIG_TEXT_MULTIPLIER) : baseSizes[size];
};

export const Typography = {
  // Display - Hero text
  displayLarge: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.extraBold,
    fontSize: getFontSize('5xl', bigText),
    lineHeight: getFontSize('5xl', bigText) * 1.1,
    letterSpacing: -1.5,
  }),

  displayMedium: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.bold,
    fontSize: getFontSize('4xl', bigText),
    lineHeight: getFontSize('4xl', bigText) * 1.15,
    letterSpacing: -1,
  }),

  // Headings
  h1: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.bold,
    fontSize: getFontSize('3xl', bigText),
    lineHeight: getFontSize('3xl', bigText) * 1.2,
    letterSpacing: -0.5,
  }),

  h2: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.semiBold,
    fontSize: getFontSize('2xl', bigText),
    lineHeight: getFontSize('2xl', bigText) * 1.25,
    letterSpacing: -0.3,
  }),

  h3: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.semiBold,
    fontSize: getFontSize('xl', bigText),
    lineHeight: getFontSize('xl', bigText) * 1.3,
  }),

  h4: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.semiBold,
    fontSize: getFontSize('lg', bigText),
    lineHeight: getFontSize('lg', bigText) * 1.35,
  }),

  // Body
  bodyLarge: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.regular,
    fontSize: getFontSize('md', bigText),
    lineHeight: getFontSize('md', bigText) * 1.5,
  }),

  body: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.regular,
    fontSize: getFontSize('base', bigText),
    lineHeight: getFontSize('base', bigText) * 1.5,
  }),

  bodySmall: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.regular,
    fontSize: getFontSize('sm', bigText),
    lineHeight: getFontSize('sm', bigText) * 1.45,
  }),

  // Labels
  label: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.medium,
    fontSize: getFontSize('sm', bigText),
    lineHeight: getFontSize('sm', bigText) * 1.3,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  }),

  // Caption
  caption: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.regular,
    fontSize: getFontSize('xs', bigText),
    lineHeight: getFontSize('xs', bigText) * 1.4,
  }),

  // Numbers (for health scores, stats)
  number: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.bold,
    fontSize: getFontSize('4xl', bigText),
    lineHeight: getFontSize('4xl', bigText) * 1.1,
    letterSpacing: -1,
  }),

  numberSmall: (bigText = false): TextStyle => ({
    fontFamily: FontFamilies.semiBold,
    fontSize: getFontSize('2xl', bigText),
    lineHeight: getFontSize('2xl', bigText) * 1.2,
  }),
} as const;
