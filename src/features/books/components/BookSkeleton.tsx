import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useAppTheme } from '@/theme/useAppTheme';

export function BookSkeletonList({ count = 5 }: { count?: number }) {
  const theme = useAppTheme();
  const pulse = useSharedValue(0.45);

  useEffect(() => {
    pulse.set(
      withRepeat(
        withTiming(1, { duration: 850, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  return (
    <View style={{ gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md }}>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.card,
            theme.shadows.subtle,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
              padding: theme.spacing.sm,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.cover,
              pulseStyle,
              {
                backgroundColor: theme.colors.skeleton,
                borderRadius: theme.radii.md,
              },
            ]}
          />
          <View style={styles.lines}>
            <Animated.View
              style={[
                styles.line,
                pulseStyle,
                { width: '82%', height: 18, backgroundColor: theme.colors.skeleton },
              ]}
            />
            <Animated.View
              style={[
                styles.line,
                pulseStyle,
                { width: '54%', height: 14, backgroundColor: theme.colors.skeleton },
              ]}
            />
            <Animated.View
              style={[
                styles.line,
                pulseStyle,
                {
                  width: '38%',
                  height: 24,
                  borderRadius: 99,
                  backgroundColor: theme.colors.skeleton,
                },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    alignItems: 'center',
  },
  cover: {
    width: 80,
    height: 118,
  },
  lines: {
    flex: 1,
    marginLeft: 14,
    gap: 10,
  },
  line: {
    borderRadius: 8,
  },
});
