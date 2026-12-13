import Feather from '@expo/vector-icons/Feather';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useAppDispatch } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';

interface ThemeToggleButtonProps {
  size?: number;
  iconSize?: number;
  testID?: string;
}

const TOGGLE_EASE = { duration: 240, easing: Easing.out(Easing.cubic) };

/**
 * Circular Light/Dark mode switcher with a smooth, non-bouncy icon rotation
 * and gentle press feedback.
 */
export function ThemeToggleButton({
  size = 44,
  iconSize = 18,
  testID,
}: ThemeToggleButtonProps) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const [hovered, setHovered] = useState(false);

  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const prevDarkRef = useRef(theme.isDark);

  useEffect(() => {
    if (prevDarkRef.current !== theme.isDark) {
      prevDarkRef.current = theme.isDark;
      rotation.set(-90);
      rotation.set(withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) }));
    }
  }, [rotation, theme.isDark]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  return (
    <Animated.View style={buttonAnimatedStyle}>
      <Pressable
        onPress={handlePress}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        onPressIn={() => {
          scale.set(withTiming(0.93, { duration: 100, easing: Easing.out(Easing.quad) }));
        }}
        onPressOut={() => {
          scale.set(withTiming(1, TOGGLE_EASE));
        }}
        accessibilityRole="button"
        accessibilityLabel={
          theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
        }
        testID={testID}
        style={[
          styles.button,
          theme.shadows.subtle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: hovered
              ? theme.colors.primarySoft
              : theme.colors.surface,
            borderColor: hovered ? theme.colors.primary : theme.colors.border,
          },
        ]}
      >
        <Animated.View style={iconAnimatedStyle}>
          <Feather
            name={theme.isDark ? 'sun' : 'moon'}
            size={iconSize}
            color={theme.colors.primary}
          />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
