import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { useAppSelector } from '@/store/hooks';
import { createTheme, type AppTheme } from './tokens';

export function useAppTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const mode = useAppSelector((state) => state.theme.mode);

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  return useMemo(() => createTheme(isDark), [isDark]);
}
