import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useAppTheme } from '@/theme/useAppTheme';

interface WaveHeaderProps {
  children: ReactNode;
  minHeight?: number;
}

/**
 * Radiant sky-blue gradient hero with soft layered translucent waves and
 * an organic cubic-Bezier S-curve transition into the white surface below.
 */
export function WaveHeader({ children, minHeight = 250 }: WaveHeaderProps) {
  const theme = useAppTheme();
  const drift = useSharedValue(0);

  useEffect(() => {
    drift.set(
      withRepeat(
        withTiming(-14, { duration: 4200, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [drift]);

  const driftStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drift.value }],
  }));

  return (
    <LinearGradient
      colors={theme.colors.gradientHero}
      start={{ x: 0.08, y: 0 }}
      end={{ x: 0.92, y: 1 }}
      style={[styles.container, { minHeight }]}
    >
      {/* Subtle layered organic silk waves inside the hero */}
      <Animated.View style={[styles.ambientWaveWrap, driftStyle]} pointerEvents="none">
        <Svg
          width="112%"
          height="140"
          viewBox="0 0 400 140"
          preserveAspectRatio="none"
        >
          <Path
            d="M0 48 C 75 8, 145 92, 235 56 C 305 28, 355 68, 400 42 L 400 140 L 0 140 Z"
            fill="rgba(255, 255, 255, 0.09)"
          />
          <Path
            d="M0 78 C 85 40, 175 112, 275 74 C 335 50, 372 78, 400 66 L 400 140 L 0 140 Z"
            fill="rgba(14, 165, 233, 0.22)"
          />
        </Svg>
      </Animated.View>

      {/* Foreground hero content */}
      <View style={styles.content}>{children}</View>

      {/* Razor-sharp S-curve white wave rising seamlessly into the sheet below */}
      <View style={styles.bottomWaveWrap} pointerEvents="none">
        <Svg
          width="100%"
          height="54"
          viewBox="0 0 375 54"
          preserveAspectRatio="none"
        >
          <Path
            d="M0 24 C 55 2, 118 32, 196 30 C 276 28, 330 4, 375 26 L 375 54 L 0 54 Z"
            fill={theme.colors.surface}
          />
        </Svg>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  ambientWaveWrap: {
    position: 'absolute',
    left: -12,
    right: -12,
    bottom: 14,
    height: 140,
  },
  content: {
    zIndex: 2,
    paddingBottom: 56,
  },
  bottomWaveWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -1,
    height: 54,
    zIndex: 3,
  },
});
