import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';

import { authApi } from '@/features/auth/auth.api';
import authReducer from '@/features/auth/auth.slice';
import { booksApi } from '@/features/books/books.api';
import favouritesReducer, {
  clearBookNote,
  removeBookNotePhoto,
  removeBookNoteText,
  removeFavourite,
  saveBookNote,
  toggleFavourite,
} from '@/features/favourites/favourites.slice';
import { saveFavouritesToStorage } from '@/features/favourites/favourites.storage';
import themeReducer from '@/theme/theme.slice';

const favouritesPersistenceMiddleware = createListenerMiddleware();

favouritesPersistenceMiddleware.startListening({
  matcher: isAnyOf(
    toggleFavourite,
    removeFavourite,
    saveBookNote,
    removeBookNoteText,
    removeBookNotePhoto,
    clearBookNote
  ),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    await saveFavouritesToStorage({
      items: state.favourites.items,
      order: state.favourites.order,
    });
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
    [booksApi.reducerPath]: booksApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(favouritesPersistenceMiddleware.middleware)
      .concat(authApi.middleware, booksApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
