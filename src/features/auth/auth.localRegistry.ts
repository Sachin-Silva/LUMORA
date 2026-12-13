import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { AuthUser, StoredSession } from './auth.types';

const REGISTERED_USERS_KEY = 'lumora_registered_users_v1';
export const LOCAL_TOKEN_PREFIX = 'lumora_reg_';

export interface RegisteredAccountRecord extends AuthUser {
  password: string;
}

async function readRaw(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(REGISTERED_USERS_KEY)
        : null;
    }
    return await SecureStore.getItemAsync(REGISTERED_USERS_KEY);
  } catch {
    return null;
  }
}

async function writeRaw(value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(REGISTERED_USERS_KEY, value);
      }
      return;
    }
    await SecureStore.setItemAsync(REGISTERED_USERS_KEY, value);
  } catch {
    // Gracefully ignore write failures
  }
}

export async function loadRegisteredAccounts(): Promise<RegisteredAccountRecord[]> {
  const raw = await readRaw();
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RegisteredAccountRecord[]) : [];
  } catch {
    return [];
  }
}

/**
 * Stores accounts registered via DummyJSON POST /users/add locally in secure storage
 * so users can immediately sign in with the exact credentials they just created
 * (since DummyJSON simulates registration without persisting new accounts server-side).
 */
export async function saveRegisteredAccount(
  record: RegisteredAccountRecord
): Promise<void> {
  const existing = await loadRegisteredAccounts();
  const normalizedUsername = record.username.trim().toLowerCase();
  const filtered = existing.filter(
    (item) => item.username.trim().toLowerCase() !== normalizedUsername
  );
  filtered.push({
    ...record,
    username: record.username.trim(),
    email: record.email.trim(),
    firstName: record.firstName.trim(),
    lastName: record.lastName.trim(),
  });
  await writeRaw(JSON.stringify(filtered));
}

export async function authenticateRegisteredAccount(
  username: string,
  password: string
): Promise<StoredSession | null> {
  const normalized = username.trim().toLowerCase();
  const accounts = await loadRegisteredAccounts();
  const match = accounts.find(
    (acc) =>
      (acc.username.trim().toLowerCase() === normalized ||
        acc.email.trim().toLowerCase() === normalized) &&
      acc.password === password
  );

  if (!match) {
    return null;
  }

  return {
    accessToken: `${LOCAL_TOKEN_PREFIX}${match.id}_${Date.now()}`,
    refreshToken: `${LOCAL_TOKEN_PREFIX}refresh_${match.id}`,
    user: {
      id: match.id,
      username: match.username,
      email: match.email,
      firstName: match.firstName,
      lastName: match.lastName,
      image: match.image,
    },
  };
}

export async function updateRegisteredAccountProfile(
  username: string,
  updates: { firstName: string; lastName: string; email: string }
): Promise<void> {
  const accounts = await loadRegisteredAccounts();
  const normalized = username.trim().toLowerCase();
  const next = accounts.map((acc) =>
    acc.username.trim().toLowerCase() === normalized
      ? {
          ...acc,
          firstName: updates.firstName.trim(),
          lastName: updates.lastName.trim(),
          email: updates.email.trim(),
        }
      : acc
  );
  await writeRaw(JSON.stringify(next));
}
