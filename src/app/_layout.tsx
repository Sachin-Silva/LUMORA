import {
  DarkTheme,
  DefaultTheme,
  router,
  Stack,
  ThemeProvider,
  useSegments,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { hydrateAuthSession } from '@/features/auth/auth.slice';
import { hydrateFavourites } from '@/features/favourites/favourites.slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { store } from '@/store/store';
import { hydrateTheme } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';

if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync().catch(() => {});
}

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
  const isNative = Platform.OS !== 'web';
  const segments = useSegments();
  const prevDarkRef = useRef<boolean | null>(null);
  const themeVeilOpacity = useSharedValue(0);

  useEffect(() => {
    dispatch(hydrateAuthSession());
    dispatch(hydrateTheme());
    dispatch(hydrateFavourites());
  }, [dispatch]);

  useEffect(() => {
    if (isReady && isNative) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady, isNative]);

  // Ensure immediate, reliable route transition on Login and Logout across Web & Native
  useEffect(() => {
    if (!isReady) return;
    const topSegment = segments[0];
    const subSegment = segments[1];
    const onAuthScreen =
      topSegment === '(auth)' &&
      (subSegment === 'login' || subSegment === 'register');

    if (!isAuthenticated && !onAuthScreen) {
      router.replace('/login');
    } else if (isAuthenticated && (topSegment === '(auth)' || !topSegment)) {
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isReady, segments]);

  // Smooth global Light <-> Dark crossfade on every platform + CSS color transition on Web
  useEffect(() => {
    if (!isReady) return;
    if (prevDarkRef.current === null) {
      prevDarkRef.current = theme.isDark;
      return;
    }
    if (prevDarkRef.current === theme.isDark) return;
    prevDarkRef.current = theme.isDark;

    themeVeilOpacity.set(0.16);
    themeVeilOpacity.set(
      withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) })
    );

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const styleId = 'lumora-theme-transition';
      let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.textContent =
          '*, *::before, *::after { transition: background-color 240ms cubic-bezier(0.22, 1, 0.36, 1), color 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms cubic-bezier(0.22, 1, 0.36, 1), fill 240ms cubic-bezier(0.22, 1, 0.36, 1) !important; }';
        document.head.appendChild(styleEl);
      }
      const timer = setTimeout(() => {
        const existing = document.getElementById(styleId);
        if (existing?.parentNode) {
          existing.parentNode.removeChild(existing);
        }
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [isReady, theme.isDark, themeVeilOpacity]);

  const themeVeilStyle = useAnimatedStyle(() => ({
    opacity: themeVeilOpacity.value,
  }));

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
          ...(isNative ? { animation: 'fade', animationDuration: 240 } : {}),
        }}
      >
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen
            name="(tabs)"
            options={isNative ? { animation: 'fade', animationDuration: 260 } : undefined}
          />
          <Stack.Screen
            name="book/[id]"
            options={{
              headerShown: false,
              ...(isNative
                ? {
                    animation: 'slide_from_right',
                    animationDuration: 280,
                    gestureEnabled: true,
                    fullScreenGestureEnabled: true,
                  }
                : {}),
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen
            name="(auth)"
            options={isNative ? { animation: 'fade', animationDuration: 260 } : undefined}
          />
        </Stack.Protected>
      </Stack>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: theme.colors.background },
          themeVeilStyle,
        ]}
      />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <Provider store={store}>
          <RootNavigator />
        </Provider>
      </SafeAreaProvider>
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
