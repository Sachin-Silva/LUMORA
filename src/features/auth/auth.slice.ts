import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import {
  LOCAL_TOKEN_PREFIX,
  updateRegisteredAccountProfile,
} from './auth.localRegistry';
import {
  clearSecureSession,
  loadSecureSession,
  saveSecureSession,
} from './auth.storage';
import type { AuthUser, StoredSession } from './auth.types';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  hydrated: boolean;
  registrationNotice: string | null;
  isReturningUser: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  hydrated: false,
  registrationNotice: null,
  isReturningUser: false,
};

export const hydrateAuthSession = createAsyncThunk<StoredSession | null>(
  'auth/hydrateSession',
  async () => {
    const stored = await loadSecureSession();
    if (!stored) {
      return null;
    }

    // Locally-registered accounts created via simulated DummyJSON /users/add
    // persist cleanly in SecureStore without hitting /auth/me.
    if (stored.accessToken.startsWith(LOCAL_TOKEN_PREFIX)) {
      return stored;
    }

    // Attempt to verify/refresh the user profile from DummyJSON while allowing
    // offline restart resilience if the device temporarily lacks connectivity.
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const response = await fetch('https://dummyjson.com/auth/me', {
        headers: { Authorization: `Bearer ${stored.accessToken}` },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (response.ok) {
        const freshUser = (await response.json()) as AuthUser;
        const refreshedSession: StoredSession = {
          ...stored,
          user: {
            id: freshUser.id,
            username: freshUser.username,
            email: freshUser.email,
            firstName: freshUser.firstName,
            lastName: freshUser.lastName,
            image: freshUser.image,
          },
        };
        await saveSecureSession(refreshedSession);
        return refreshedSession;
      }
      if (response.status === 401) {
        await clearSecureSession();
        return null;
      }
    } catch {
      // Network unavailable — preserve verified stored session for offline startup
    }

    return stored;
  }
);

export const persistAuthSession = createAsyncThunk<StoredSession, StoredSession>(
  'auth/persistSession',
  async (session) => {
    await saveSecureSession(session);
    return session;
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await clearSecureSession();
});

export interface UpdateProfilePayload {
  firstName: string;
  lastName: string;
  email: string;
}

export const updateUserProfile = createAsyncThunk<
  AuthUser | null,
  UpdateProfilePayload
>('auth/updateProfile', async (updates) => {
  const stored = await loadSecureSession();
  if (!stored) {
    return null;
  }

  const updatedUser: AuthUser = {
    ...stored.user,
    firstName: updates.firstName.trim(),
    lastName: updates.lastName.trim(),
    email: updates.email.trim(),
  };

  await saveSecureSession({
    ...stored,
    user: updatedUser,
  });

  if (stored.accessToken.startsWith(LOCAL_TOKEN_PREFIX)) {
    await updateRegisteredAccountProfile(updatedUser.username, updates);
  }

  return updatedUser;
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setRegistrationNotice(state, action: PayloadAction<string | null>) {
      state.registrationNotice = action.payload;
      if (action.payload) {
        state.isReturningUser = true;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuthSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
        } else {
          state.user = null;
          state.accessToken = null;
        }
        state.hydrated = true;
      })
      .addCase(hydrateAuthSession.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.hydrated = true;
      })
      .addCase(persistAuthSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.registrationNotice = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isReturningUser = true;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
        }
      });
  },
});

export const { setRegistrationNotice } = authSlice.actions;
export default authSlice.reducer;
