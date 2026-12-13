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
  primaryHover: string;
  primaryLight: string;
  primaryText: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  border: string;
  borderStrong: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  heart: string;
  skeleton: string;
  overlay: string;
}

export const lightColors: ThemeColors = {
  background: '#F7F9FC',
  surface: '#FFFFFF',
  surfaceElevated: '#F1F5FA',
  surfaceMuted: '#E6EDF6',
  text: '#0F172A',
  textSecondary: '#526074',
  textMuted: '#8B98AA',
  primary: '#1D63ED',
  primaryHover: '#1754CC',
  primaryLight: '#60A5FA',
  primaryText: '#FFFFFF',
  primarySoft: '#EEF4FF',
  accent: '#0E7490',
  accentSoft: '#ECFEFF',
  border: '#E5ECF4',
  borderStrong: '#CFD9E6',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
  success: '#15803D',
  successSoft: '#F0FDF4',
  warning: '#B45309',
  warningSoft: '#FFFBEB',
  heart: '#E11D48',
  skeleton: '#E6EDF6',
  overlay: 'rgba(15, 23, 42, 0.45)',
};

export const darkColors: ThemeColors = {
  background: '#0B0F17',
  surface: '#121824',
  surfaceElevated: '#1A2233',
  surfaceMuted: '#222C40',
  text: '#F3F6FA',
  textSecondary: '#9AA7BA',
  textMuted: '#64748B',
  primary: '#4C8DFF',
  primaryHover: '#6BA1FF',
  primaryLight: '#93C5FD',
  primaryText: '#FFFFFF',
  primarySoft: '#15233B',
  accent: '#38BDF8',
  accentSoft: '#102A3A',
  border: '#202A3D',
  borderStrong: '#303D56',
  danger: '#F87171',
  dangerSoft: '#2A1519',
  success: '#4ADE80',
  successSoft: '#11281B',
  warning: '#FBBF24',
  warningSoft: '#2B210D',
  heart: '#FB7185',
  skeleton: '#1D2638',
  overlay: 'rgba(2, 6, 23, 0.7)',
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
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.35,
  },
  heading: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
  },
  subheading: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600' as const,
    letterSpacing: -0.1,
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
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  subtle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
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
