import * as SecureStore from 'expo-secure-store';

import type { AuthUser, StoredSession } from './auth.types';

const ACCESS_TOKEN_KEY = 'lumora_auth_access_token';
const REFRESH_TOKEN_KEY = 'lumora_auth_refresh_token';
const USER_PROFILE_KEY = 'lumora_auth_user_profile';

/**
 * Persists authentication tokens strictly in the native Keychain (iOS)
 * or Keystore (Android) via expo-secure-store.
 */
export async function saveSecureSession(session: StoredSession): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, session.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refreshToken),
    SecureStore.setItemAsync(USER_PROFILE_KEY, JSON.stringify(session.user)),
  ]);
}

export async function loadSecureSession(): Promise<StoredSession | null> {
  try {
    const [accessToken, refreshToken, rawUser] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.getItemAsync(USER_PROFILE_KEY),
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
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_PROFILE_KEY),
  ]);
}
