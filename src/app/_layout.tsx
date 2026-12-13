import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';

import { hydrateAuthSession } from '@/features/auth/auth.slice';
import { hydrateFavourites } from '@/features/favourites/favourites.slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { store } from '@/store/store';
import { hydrateTheme } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const authHydrated = useAppSelector((state) => state.auth.hydrated);
  const themeHydrated = useAppSelector((state) => state.theme.hydrated);
  const favouritesHydrated = useAppSelector((state) => state.favourites.hydrated);
  const isAuthenticated = useAppSelector(
    (state) => Boolean(state.auth.accessToken && state.auth.user)
  );

  const isReady = authHydrated && themeHydrated && favouritesHydrated;

  useEffect(() => {
    dispatch(hydrateAuthSession());
    dispatch(hydrateTheme());
    dispatch(hydrateFavourites());
  }, [dispatch]);

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  const navigationTheme = useMemo(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.primary,
      },
    };
  }, [theme]);

  if (!isReady) {
    return (
      <View style={[styles.bootScreen, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          animationDuration: 240,
        }}
      >
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen
            name="(tabs)"
            options={{
              animation: 'fade',
              animationDuration: 260,
            }}
          />
          <Stack.Screen
            name="book/[id]"
            options={{
              headerShown: false,
              animation: 'slide_from_right',
              animationDuration: 280,
              gestureEnabled: true,
              fullScreenGestureEnabled: true,
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen
            name="(auth)"
            options={{
              animation: 'fade',
              animationDuration: 260,
            }}
          />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <RootNavigator />
      </Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  bootScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
