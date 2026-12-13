import { configureStore } from '@reduxjs/toolkit';

import { authApi } from '@/features/auth/auth.api';
import authReducer from '@/features/auth/auth.slice';
import themeReducer from '@/theme/theme.slice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
