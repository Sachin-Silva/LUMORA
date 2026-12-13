import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ThemeMode } from './tokens';

const THEME_STORAGE_KEY = 'lumora_theme_mode_v1';

export async function loadThemeMode(): Promise<ThemeMode> {
  try {
    const raw = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
    return 'system';
  } catch {
    return 'system';
  }
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage write errors gracefully
  }
}
