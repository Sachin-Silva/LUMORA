import { useFocusEffect } from 'expo-router';
import type { ReactNode } from 'react';
import { useCallback } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useAppTheme } from '@/theme/useAppTheme';

export type ScreenTransitionVariant = 'tab' | 'slide' | 'fade';

interface ScreenTransitionProps {
  children: ReactNode;
  variant?: ScreenTransitionVariant;
}

const EASE_OUT = Easing.out(Easing.cubic);

/**
 * Smooth, non-bouncy cross-platform route transition wrapper.
 * - On Web, provides native-feeling fade/slide transitions where native-stack
 *   and bottom-tabs do not animate DOM route swaps.
 * - On iOS/Android, pairs seamlessly with native Stack animations and adds
 *   a gentle fade-glide when switching tabs.
 */
export function ScreenTransition({
  children,
  variant = 'fade',
}: ScreenTransitionProps) {
  const theme = useAppTheme();
  const isWeb = Platform.OS === 'web';

  // On native, Stack already animates 'slide' and 'fade' screens natively.
  const shouldAnimate = isWeb || variant === 'tab';

  const opacity = useSharedValue(shouldAnimate ? 0 : 1);
  const translateX = useSharedValue(shouldAnimate && variant === 'slide' ? 22 : 0);
  const translateY = useSharedValue(
    shouldAnimate && variant !== 'slide' ? (variant === 'tab' ? 6 : 10) : 0
  );

  useFocusEffect(
    useCallback(() => {
      if (!shouldAnimate) {
        opacity.set(1);
        translateX.set(0);
        translateY.set(0);
        return;
      }

      const duration = variant === 'tab' ? 210 : 250;
      opacity.set(variant === 'tab' ? 0.25 : 0);
      if (variant === 'slide') {
        translateX.set(22);
        translateX.set(withTiming(0, { duration, easing: EASE_OUT }));
      } else {
        translateY.set(variant === 'tab' ? 6 : 10);
        translateY.set(withTiming(0, { duration, easing: EASE_OUT }));
      }
      opacity.set(withTiming(1, { duration, easing: EASE_OUT }));
    }, [opacity, shouldAnimate, translateX, translateY, variant])
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Animated.View style={[styles.container, animatedStyle]}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
