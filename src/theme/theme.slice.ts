import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { loadThemeMode, saveThemeMode } from './theme.storage';
import type { ThemeMode } from './tokens';

interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'system',
  hydrated: false,
};

export const hydrateTheme = createAsyncThunk('theme/hydrate', async () => {
  return loadThemeMode();
});

export const setPersistedThemeMode = createAsyncThunk(
  'theme/setPersistedMode',
  async (mode: ThemeMode) => {
    await saveThemeMode(mode);
    return mode;
  }
);

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateTheme.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateTheme.rejected, (state) => {
        state.hydrated = true;
      })
      .addCase(setPersistedThemeMode.fulfilled, (state, action) => {
        state.mode = action.payload;
      });
  },
});

export const { setThemeMode } = themeSlice.actions;
export default themeSlice.reducer;
