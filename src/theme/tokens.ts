export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  primaryText: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  border: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  heart: string;
  skeleton: string;
  overlay: string;
  gradientHero: readonly [string, string, string];
  gradientButton: readonly [string, string];
  gradientSoft: readonly [string, string];
  glassBorder: string;
  glassBg: string;
}

export const lightColors: ThemeColors = {
  background: '#F3F8FF',
  surface: '#FFFFFF',
  surfaceElevated: '#EAF3FF',
  surfaceMuted: '#DCEBFF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  primary: '#2563EB',
  primaryLight: '#38BDF8',
  primaryText: '#FFFFFF',
  primarySoft: '#E0F2FE',
  accent: '#0284C7',
  accentSoft: '#E0F2FE',
  border: '#DCEAFE',
  danger: '#E11D48',
  dangerSoft: '#FFF1F2',
  success: '#059669',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  heart: '#F43F5E',
  skeleton: '#DBEAFE',
  overlay: 'rgba(15, 23, 42, 0.45)',
  gradientHero: ['#38BDF8', '#2563EB', '#1D4ED8'],
  gradientButton: ['#0EA5E9', '#2563EB'],
  gradientSoft: ['#E0F2FE', '#F3F8FF'],
  glassBorder: 'rgba(255, 255, 255, 0.45)',
  glassBg: 'rgba(255, 255, 255, 0.18)',
};

export const darkColors: ThemeColors = {
  background: '#070D19',
  surface: '#0F172A',
  surfaceElevated: '#16233D',
  surfaceMuted: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  primary: '#38BDF8',
  primaryLight: '#7DD3FC',
  primaryText: '#070D19',
  primarySoft: '#0C2A45',
  accent: '#60A5FA',
  accentSoft: '#13264A',
  border: '#1E3354',
  danger: '#FB7185',
  dangerSoft: '#2E121B',
  success: '#34D399',
  successSoft: '#0D2B22',
  warning: '#FBBF24',
  warningSoft: '#2D220B',
  heart: '#FB7185',
  skeleton: '#1A2A47',
  overlay: 'rgba(2, 6, 23, 0.72)',
  gradientHero: ['#0284C7', '#1E3A8A', '#0F172A'],
  gradientButton: ['#38BDF8', '#2563EB'],
  gradientSoft: ['#0F1D36', '#070D19'],
  glassBorder: 'rgba(125, 211, 252, 0.22)',
  glassBg: 'rgba(255, 255, 255, 0.09)',
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800' as const,
    letterSpacing: -0.7,
  },
  title: {
    fontSize: 23,
    lineHeight: 30,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
  },
  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  subheading: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  captionBold: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600' as const,
  },
  micro: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
  },
} as const;

export const touchTarget = {
  minSize: 48,
} as const;

export const shadows = {
  card: {
    shadowColor: '#1D4ED8',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  glow: {
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  subtle: {
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
} as const;

export interface AppTheme {
  isDark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  touchTarget: typeof touchTarget;
  shadows: typeof shadows;
}

export function createTheme(isDark: boolean): AppTheme {
  return {
    isDark,
    colors: isDark ? darkColors : lightColors,
    spacing,
    radii,
    typography,
    touchTarget,
    shadows,
  };
}
