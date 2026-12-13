import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useAppTheme } from '@/theme/useAppTheme';

export type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  icon?: FeatherIconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const palette = {
    primary: {
      bg: theme.colors.primary,
      border: 'transparent',
      text: '#FFFFFF',
    },
    secondary: {
      bg: theme.colors.primarySoft,
      border: theme.colors.border,
      text: theme.colors.primary,
    },
    outline: {
      bg: theme.colors.surface,
      border: theme.colors.border,
      text: theme.colors.text,
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      text: theme.colors.primary,
    },
    danger: {
      bg: theme.colors.dangerSoft,
      border: theme.colors.dangerSoft,
      text: theme.colors.danger,
    },
  }[variant];

  const innerContent = loading ? (
    <ActivityIndicator size="small" color={palette.text} />
  ) : (
    <View style={styles.content}>
      {icon ? (
        <Feather
          name={icon}
          size={18}
          color={palette.text}
          style={{ marginRight: theme.spacing.xs }}
        />
      ) : null}
      <Text
        style={[
          theme.typography.bodyMedium,
          { color: palette.text, fontWeight: '700', letterSpacing: 0.1 },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  return (
    <Animated.View
      style={[
        animatedStyle,
        fullWidth && styles.fullWidth,
        variant === 'primary' && !isDisabled && theme.shadows.glow,
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.set(withSpring(0.97, { damping: 14, stiffness: 360 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(1, { damping: 14, stiffness: 360 }));
        }}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        testID={testID}
        style={({ pressed }) => [
          styles.pressable,
          {
            borderRadius: theme.radii.md,
            opacity: isDisabled ? 0.55 : pressed ? 0.92 : 1,
          },
        ]}
      >
        {variant === 'primary' ? (
          <LinearGradient
            colors={theme.colors.gradientButton}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.base,
              {
                borderRadius: theme.radii.md,
                minHeight: theme.touchTarget.minSize + 2,
                paddingHorizontal: theme.spacing.lg,
                borderWidth: 0,
              },
            ]}
          >
            {innerContent}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.base,
              {
                backgroundColor: palette.bg,
                borderColor: palette.border,
                borderRadius: theme.radii.md,
                minHeight: theme.touchTarget.minSize,
                paddingHorizontal: theme.spacing.lg,
              },
            ]}
          >
            {innerContent}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
    overflow: 'hidden',
  },
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    width: '100%',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
