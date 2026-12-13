import Feather from '@expo/vector-icons/Feather';
import { type GestureResponderEvent, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { useAppTheme } from '@/theme/useAppTheme';

interface AnimatedHeartButtonProps {
  isFavourite: boolean;
  onPress: () => void;
  size?: number;
  accessibilityLabel?: string;
  testID?: string;
}

export function AnimatedHeartButton({
  isFavourite,
  onPress,
  size = 20,
  accessibilityLabel,
  testID,
}: AnimatedHeartButtonProps) {
  const theme = useAppTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = (event?: GestureResponderEvent) => {
    event?.stopPropagation?.();
    scale.set(
      withSequence(
        withSpring(1.32, { damping: 8, stiffness: 320 }),
        withSpring(0.92, { damping: 12, stiffness: 280 }),
        withSpring(1, { damping: 10, stiffness: 260 })
      )
    );
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ??
        (isFavourite ? 'Remove from favourites' : 'Add to favourites')
      }
      accessibilityState={{ selected: isFavourite }}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isFavourite
            ? theme.colors.dangerSoft
            : theme.colors.surfaceElevated,
          borderColor: isFavourite ? theme.colors.heart : theme.colors.border,
          borderRadius: theme.radii.pill,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Animated.View style={animatedStyle}>
        <Feather
          name="heart"
          size={size}
          color={isFavourite ? theme.colors.heart : theme.colors.textMuted}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
