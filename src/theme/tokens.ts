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
}

export const lightColors: ThemeColors = {
  background: '#FBF8F3',
  surface: '#FFFFFF',
  surfaceElevated: '#F3ECE1',
  surfaceMuted: '#EFE7DA',
  text: '#1D1916',
  textSecondary: '#5F564E',
  textMuted: '#8C8277',
  primary: '#B8502A',
  primaryText: '#FFFFFF',
  primarySoft: '#FCECE5',
  accent: '#2D5A4C',
  accentSoft: '#E4F0EC',
  border: '#E5DDD0',
  danger: '#C53030',
  dangerSoft: '#FDECEC',
  success: '#276749',
  successSoft: '#E6F4EC',
  warning: '#B7791F',
  warningSoft: '#FEF6E4',
  heart: '#D64550',
  skeleton: '#E8E0D4',
  overlay: 'rgba(29, 25, 22, 0.55)',
};

export const darkColors: ThemeColors = {
  background: '#111318',
  surface: '#1A1E26',
  surfaceElevated: '#232936',
  surfaceMuted: '#161A22',
  text: '#F5F2EB',
  textSecondary: '#B8B2A6',
  textMuted: '#807B72',
  primary: '#E0734B',
  primaryText: '#111318',
  primarySoft: '#2F1D17',
  accent: '#57A089',
  accentSoft: '#182924',
  border: '#2C3240',
  danger: '#F56565',
  dangerSoft: '#311B1D',
  success: '#48BB78',
  successSoft: '#162B20',
  warning: '#ECC94B',
  warningSoft: '#2E2816',
  heart: '#F25C66',
  skeleton: '#262C39',
  overlay: 'rgba(0, 0, 0, 0.7)',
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
  xl: 22,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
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
    letterSpacing: 0.4,
  },
} as const;

export const touchTarget = {
  minSize: 48,
} as const;

export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  subtle: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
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
