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

function usePulseStyle() {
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

  return useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));
}

export function BookSkeletonList({ count = 5 }: { count?: number }) {
  const theme = useAppTheme();
  const pulseStyle = usePulseStyle();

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
              padding: theme.spacing.sm + 2,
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

/**
 * Modern pulsing shimmer skeleton matching the Book Details screen layout.
 */
export function BookDetailsSkeleton({ isWide = false }: { isWide?: boolean }) {
  const theme = useAppTheme();
  const pulseStyle = usePulseStyle();

  return (
    <View
      style={[
        styles.detailsWrap,
        isWide && styles.detailsWide,
        { padding: theme.spacing.md, gap: theme.spacing.lg },
      ]}
    >
      {/* Hero Cover Card Skeleton */}
      <View
        style={[
          styles.heroSkeletonCard,
          isWide && styles.heroSkeletonWide,
          theme.shadows.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.xl,
            padding: theme.spacing.lg,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.heroCoverSkeleton,
            pulseStyle,
            {
              backgroundColor: theme.colors.skeleton,
              borderRadius: theme.radii.md,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.line,
            pulseStyle,
            {
              width: '74%',
              height: 24,
              marginTop: 18,
              backgroundColor: theme.colors.skeleton,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.line,
            pulseStyle,
            {
              width: '46%',
              height: 16,
              marginTop: 10,
              backgroundColor: theme.colors.skeleton,
            },
          ]}
        />
        <View style={styles.pillRow}>
          <Animated.View
            style={[
              styles.pillSkeleton,
              pulseStyle,
              { backgroundColor: theme.colors.skeleton },
            ]}
          />
          <Animated.View
            style={[
              styles.pillSkeleton,
              pulseStyle,
              { backgroundColor: theme.colors.skeleton, width: 92 },
            ]}
          />
        </View>
        <Animated.View
          style={[
            styles.ctaSkeleton,
            pulseStyle,
            {
              backgroundColor: theme.colors.skeleton,
              borderRadius: theme.radii.md + 2,
            },
          ]}
        />
      </View>

      {/* Right Column / Synopsis Skeleton */}
      <View style={[styles.rightCol, { gap: theme.spacing.lg }]}>
        <View
          style={[
            styles.sectionSkeletonCard,
            theme.shadows.subtle,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.xl,
              padding: theme.spacing.lg,
              gap: 12,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.line,
              pulseStyle,
              { width: '48%', height: 20, backgroundColor: theme.colors.skeleton },
            ]}
          />
          <Animated.View
            style={[
              styles.line,
              pulseStyle,
              { width: '100%', height: 14, backgroundColor: theme.colors.skeleton },
            ]}
          />
          <Animated.View
            style={[
              styles.line,
              pulseStyle,
              { width: '92%', height: 14, backgroundColor: theme.colors.skeleton },
            ]}
          />
          <Animated.View
            style={[
              styles.line,
              pulseStyle,
              { width: '76%', height: 14, backgroundColor: theme.colors.skeleton },
            ]}
          />
        </View>
      </View>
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
    width: 78,
    height: 116,
  },
  lines: {
    flex: 1,
    marginLeft: 14,
    gap: 10,
  },
  line: {
    borderRadius: 8,
  },
  detailsWrap: {
    flex: 1,
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
  },
  detailsWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroSkeletonCard: {
    borderWidth: 1,
    alignItems: 'center',
  },
  heroSkeletonWide: {
    width: 340,
  },
  heroCoverSkeleton: {
    width: 148,
    height: 218,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  pillSkeleton: {
    width: 78,
    height: 30,
    borderRadius: 999,
  },
  ctaSkeleton: {
    width: '100%',
    height: 52,
    marginTop: 20,
  },
  rightCol: {
    flex: 1,
  },
  sectionSkeletonCard: {
    borderWidth: 1,
  },
});
