import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ComponentProps } from 'react';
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
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const palette = {
    primary: {
      bg: theme.colors.primary,
      border: 'transparent',
      text: '#FFFFFF',
    },
    secondary: {
      bg: hovered ? theme.colors.surfaceMuted : theme.colors.primarySoft,
      border: hovered ? theme.colors.primary : theme.colors.border,
      text: theme.colors.primary,
    },
    outline: {
      bg: hovered ? theme.colors.surfaceElevated : theme.colors.surface,
      border: hovered ? theme.colors.primary : theme.colors.border,
      text: hovered ? theme.colors.primary : theme.colors.text,
    },
    ghost: {
      bg: hovered ? theme.colors.primarySoft : 'transparent',
      border: 'transparent',
      text: theme.colors.primary,
    },
    danger: {
      bg: theme.colors.dangerSoft,
      border: hovered ? theme.colors.danger : theme.colors.dangerSoft,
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
          { color: palette.text, fontWeight: '700', letterSpacing: 0.2 },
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
        onHoverIn={() => {
          if (isDisabled) return;
          setHovered(true);
          scale.set(withSpring(1.015, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(-2, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          scale.set(withSpring(1, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        onPressIn={() => {
          scale.set(withSpring(0.965, { damping: 14, stiffness: 380 }));
          translateY.set(withSpring(1, { damping: 14, stiffness: 380 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(hovered ? 1.015 : 1, { damping: 14, stiffness: 340 }));
          translateY.set(withSpring(hovered ? -2 : 0, { damping: 14, stiffness: 340 }));
        }}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        testID={testID}
        style={({ pressed }) => [
          styles.pressable,
          {
            borderRadius: theme.radii.md + 2,
            opacity: isDisabled ? 0.55 : pressed ? 0.94 : 1,
          },
        ]}
      >
        {variant === 'primary' ? (
          <LinearGradient
            colors={
              hovered
                ? [theme.colors.primaryLight, theme.colors.primary]
                : theme.colors.gradientButton
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.base,
              {
                borderRadius: theme.radii.md + 2,
                minHeight: 54,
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
                borderRadius: theme.radii.md + 2,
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
    borderWidth: 1.5,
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
