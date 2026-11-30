export const COLORS = {
  primary: '#635BDB',
  primaryLight: '#818CF8',
  primaryDark: '#4F46E5',
  secondary: '#38BDF8',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  darkBg: '#101322',
  darkCard: '#1A1F38',
  darkBorder: '#282E52',
  textLight: '#FFFFFF',
  textMuted: '#94A3B8',
  gold: '#FBBF24',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 9999,
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  glow: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 6,
  }),
};
