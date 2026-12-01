/**
 * Arrow Escape — Flat Playful Minimalism Design System
 * Zero shadows, zero gradients, 4-point spacing grid, tabular numerals.
 */

export const LIGHT_PALETTE = {
  background: '#F7F6F2',
  surface: '#FFFFFF',
  surfaceSubtle: '#EFECE6',
  textPrimary: '#20231F',
  textSecondary: '#747870',
  primary: '#5268E8',
  success: '#32865B',
  error: '#D9574F',
  reward: '#F2BD57',
  divider: '#E4E5DF',
};

export const DARK_PALETTE = {
  background: '#151719',
  surface: '#202326',
  surfaceSubtle: '#282C30',
  textPrimary: '#F4F5F1',
  textSecondary: '#A3A8AD',
  primary: '#8294FF',
  success: '#65C18C',
  error: '#F17872',
  reward: '#EEC66D',
  divider: '#34383C',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
  hero: 48,
} as const;

export const RADII = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;

export const BORDER_WIDTHS = {
  hairline: 1,
  medium: 1.5,
  thick: 2,
} as const;

export const MOTION = {
  tap: 100,
  small: 180,
  screen: 240,
  escapeBase: 220,
  celebration: 500,
} as const;

const FONT_FAMILY = 'System';

export const TYPOGRAPHY = {
  display: {
    fontFamily: FONT_FAMILY,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  screenTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  sectionHeading: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.1,
  },
  body: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  buttonLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.1,
  },
  secondary: {
    fontFamily: FONT_FAMILY,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  caption: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600' as const,
    letterSpacing: 0.4,
  },
  counter: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums' as const],
  },
};
