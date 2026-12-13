import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { AuthUser, StoredSession } from './auth.types';

const ACCESS_TOKEN_KEY = 'lumora_auth_access_token';
const REFRESH_TOKEN_KEY = 'lumora_auth_refresh_token';
const USER_PROFILE_KEY = 'lumora_auth_user_profile';

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return null;
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

/**
 * Persists authentication tokens strictly in the native Keychain (iOS)
 * or Keystore (Android) via expo-secure-store. Falls back to browser
 * storage only when previewing on web where SecureStore is unavailable.
 */
export async function saveSecureSession(session: StoredSession): Promise<void> {
  await Promise.all([
    setItem(ACCESS_TOKEN_KEY, session.accessToken),
    setItem(REFRESH_TOKEN_KEY, session.refreshToken),
    setItem(USER_PROFILE_KEY, JSON.stringify(session.user)),
  ]);
}

export async function loadSecureSession(): Promise<StoredSession | null> {
  try {
    const [accessToken, refreshToken, rawUser] = await Promise.all([
      getItem(ACCESS_TOKEN_KEY),
      getItem(REFRESH_TOKEN_KEY),
      getItem(USER_PROFILE_KEY),
    ]);

    if (!accessToken || !rawUser) {
      return null;
    }

    const user = JSON.parse(rawUser) as AuthUser;
    return {
      accessToken,
      refreshToken: refreshToken ?? '',
      user,
    };
  } catch {
    return null;
  }
}

export async function clearSecureSession(): Promise<void> {
  await Promise.all([
    deleteItem(ACCESS_TOKEN_KEY),
    deleteItem(REFRESH_TOKEN_KEY),
    deleteItem(USER_PROFILE_KEY),
  ]);
}
