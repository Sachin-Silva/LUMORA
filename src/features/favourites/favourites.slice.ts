import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { loadFavouritesFromStorage } from './favourites.storage';
import type {
  BookSummary,
  FavouriteBook,
  FavouritesPersistedData,
} from './favourites.types';

export interface FavouritesState extends FavouritesPersistedData {
  hydrated: boolean;
}

const initialState: FavouritesState = {
  items: {},
  order: [],
  hydrated: false,
};

export const hydrateFavourites = createAsyncThunk<FavouritesPersistedData>(
  'favourites/hydrate',
  async () => {
    return loadFavouritesFromStorage();
  }
);

interface SaveBookNotePayload {
  bookId: string;
  text: string;
  photoUri: string | null;
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavourite(state, action: PayloadAction<BookSummary>) {
      const book = action.payload;
      if (state.items[book.id]) {
        delete state.items[book.id];
        state.order = state.order.filter((id) => id !== book.id);
      } else {
        const entry: FavouriteBook = {
          ...book,
          addedAt: new Date().toISOString(),
        };
        state.items[book.id] = entry;
        state.order = [book.id, ...state.order];
      }
    },
    removeFavourite(state, action: PayloadAction<string>) {
      const bookId = action.payload;
      delete state.items[bookId];
      state.order = state.order.filter((id) => id !== bookId);
    },
    saveBookNote(state, action: PayloadAction<SaveBookNotePayload>) {
      const { bookId, text, photoUri } = action.payload;
      const existing = state.items[bookId];
      if (!existing) {
        return;
      }
      const trimmedText = text.trim();
      if (!trimmedText && !photoUri) {
        delete existing.note;
        return;
      }
      existing.note = {
        text: trimmedText,
        photoUri,
        updatedAt: new Date().toISOString(),
      };
    },
    removeBookNoteText(state, action: PayloadAction<string>) {
      const existing = state.items[action.payload];
      if (!existing?.note) {
        return;
      }
      if (!existing.note.photoUri) {
        delete existing.note;
      } else {
        existing.note = {
          ...existing.note,
          text: '',
          updatedAt: new Date().toISOString(),
        };
      }
    },
    removeBookNotePhoto(state, action: PayloadAction<string>) {
      const existing = state.items[action.payload];
      if (!existing?.note) {
        return;
      }
      if (!existing.note.text.trim()) {
        delete existing.note;
      } else {
        existing.note = {
          ...existing.note,
          photoUri: null,
          updatedAt: new Date().toISOString(),
        };
      }
    },
    clearBookNote(state, action: PayloadAction<string>) {
      const existing = state.items[action.payload];
      if (existing) {
        delete existing.note;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.order = action.payload.order;
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, (state) => {
        state.hydrated = true;
      });
  },
});

export const {
  toggleFavourite,
  removeFavourite,
  saveBookNote,
  removeBookNoteText,
  removeBookNotePhoto,
  clearBookNote,
} = favouritesSlice.actions;

export default favouritesSlice.reducer;
